// What was shipped in a month and how fast fixes reached production.
//
//   node git_activity.mjs <repo> <YYYY-MM>
//
// Writes reports/<YYYY-MM>/git.json with:
//   commits (fix / feature / other, by message), lines changed, active days
//   production deploys (from the hosts in report.config.json that expose them)
//   fix lead time: each fix commit → the first production deploy at or after it
//   GitHub issues and pull requests (via `gh`, when the repo is on GitHub and gh is signed in):
//   opened / closed in the month and median hours from open to close
import { join } from "node:path";
import { args, loadConfig, median, monthRange, reportDir, round, run, writeJson } from "./lib.mjs";
import { hostDeploys } from "./hosts/index.mjs";

const { repo, month } = args();
const config = loadConfig(repo);
const range = monthRange(month);
const dir = reportDir(repo, month);

const FIX = /\b(fix(e[sd])?|bug|hotfix|repair|broken|crash|error|patch|revert|restore|404|500)\b/i;
const FEATURE = /\b(add(s|ed)?|build|create|new|implement|feat|introduce|launch|rebuild)\b/i;
const kind = (subject) => (FIX.test(subject) ? "fix" : FEATURE.test(subject) ? "feature" : "other");

const log = run("git", ["-C", repo, "log", "--no-merges", `--since=${range.start.toISOString()}`, `--until=${range.end.toISOString()}`, "--format=@@%H|%cI|%s", "--shortstat"]);
const commits = [];
for (const block of log.split("@@").filter((b) => b.trim())) {
  const [head, ...rest] = block.trim().split(/\r?\n/);
  const [sha, date, ...subject] = head.split("|");
  const stat = rest.join(" ");
  commits.push({
    sha: sha.slice(0, 7),
    date,
    subject: subject.join("|"),
    kind: kind(subject.join("|")),
    insertions: Number(stat.match(/(\d+) insertion/)?.[1] ?? 0),
    deletions: Number(stat.match(/(\d+) deletion/)?.[1] ?? 0),
  });
}

let deploys = [];
const deployNotes = [];
for (const host of config.hosts ?? []) {
  try {
    deploys.push(...(await hostDeploys(host, range, repo)));
  } catch (error) {
    deployNotes.push(`${host.type}: ${String(error.message ?? error).split("\n")[0]}`);
  }
}
deploys = deploys.filter((d) => !d.state || /ready|live|succeeded/i.test(d.state)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

// Fix lead time needs the deploy after the commit, which may fall early next month: look 14 days ahead.
let laterDeploys = [];
for (const host of config.hosts ?? []) {
  try {
    laterDeploys.push(...(await hostDeploys(host, { start: range.start, end: new Date(range.end.getTime() + 14 * 86400e3) }, repo)));
  } catch { /* already noted */ }
}
laterDeploys = laterDeploys.filter((d) => !d.state || /ready|live|succeeded/i.test(d.state)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
const fixes = commits
  .filter((c) => c.kind === "fix")
  .map((c) => {
    const deploy = laterDeploys.find((d) => d.createdAt >= c.date);
    return { ...c, deployedAt: deploy?.createdAt ?? null, hoursToProduction: deploy ? round((new Date(deploy.createdAt) - new Date(c.date)) / 3600e3) : null };
  });

function gh(kindName, fields, search) {
  try {
    return JSON.parse(run("gh", [kindName, "list", "--repo", ghRepo, "--state", "all", "--limit", "500", "--search", search, "--json", fields], { cwd: repo }));
  } catch {
    return null;
  }
}
let ghRepo = null;
try {
  ghRepo = run("gh", ["repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner"], { cwd: repo }).trim();
} catch { /* not a GitHub repo or gh not signed in */ }

const day = (d) => d.toISOString().slice(0, 10);
const lastDay = day(new Date(range.end.getTime() - 1));
let issues = null;
let pulls = null;
if (ghRepo) {
  const opened = gh("issue", "number,title,createdAt,closedAt,labels", `created:${day(range.start)}..${lastDay}`) ?? [];
  const closed = gh("issue", "number,title,createdAt,closedAt,labels", `closed:${day(range.start)}..${lastDay}`) ?? [];
  const hours = (i) => (new Date(i.closedAt) - new Date(i.createdAt)) / 3600e3;
  issues = {
    opened: opened.length,
    closed: closed.length,
    stillOpen: opened.filter((i) => !i.closedAt).length,
    medianHoursToClose: round(median(closed.map(hours))),
    closedList: closed.map((i) => ({ number: i.number, title: i.title, hoursToClose: round(hours(i)), labels: i.labels.map((l) => l.name) })),
  };
  const merged = gh("pr", "number,title,createdAt,mergedAt", `merged:${day(range.start)}..${lastDay}`) ?? [];
  pulls = { merged: merged.length, medianHoursToMerge: round(median(merged.map((p) => (new Date(p.mergedAt) - new Date(p.createdAt)) / 3600e3))) };
}

const result = {
  month,
  repo: ghRepo,
  commits: {
    total: commits.length,
    fix: commits.filter((c) => c.kind === "fix").length,
    feature: commits.filter((c) => c.kind === "feature").length,
    other: commits.filter((c) => c.kind === "other").length,
    insertions: commits.reduce((s, c) => s + c.insertions, 0),
    deletions: commits.reduce((s, c) => s + c.deletions, 0),
    activeDays: new Set(commits.map((c) => c.date.slice(0, 10))).size,
    list: commits,
  },
  deploys: { production: deploys.length, list: deploys, notes: deployNotes },
  fixes: { list: fixes, medianHoursToProduction: median(fixes.map((f) => f.hoursToProduction)) },
  issues,
  pulls,
};
writeJson(join(dir, "git.json"), result);
console.log(`Wrote ${join(dir, "git.json")}: ${result.commits.total} commits (${result.commits.fix} fixes), ${result.deploys.production} production deploys${ghRepo ? `, ${issues.closed} issues closed` : ""}`);
if (deployNotes.length) console.log(`  deploy lookups skipped: ${deployNotes.join("; ")}`);
