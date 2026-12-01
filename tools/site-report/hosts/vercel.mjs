// Vercel: runtime logs through the Vercel CLI (`vercel logs`), deploys through `vercel api`.
// Retention is short (about 1 hour on Hobby, about 1 day on Pro), so errors must be captured
// continuously — see assets/vercel-error-capture.yml — and cannot be pulled for a past month.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { run } from "../lib.mjs";

// In CI there is no `vercel login`; the CLI takes the token from VERCEL_TOKEN.
const auth = () => (process.env.VERCEL_TOKEN ? ["--token", process.env.VERCEL_TOKEN] : []);

function linked(repo, host) {
  const file = join(repo, ".vercel", "project.json");
  const local = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  return { projectId: host.projectId ?? local.projectId, teamId: host.teamId ?? local.orgId };
}

export function errors(host, { start, end }, repo) {
  const out = run("vercel", ["logs", "--since", start.toISOString(), "--until", end.toISOString(), "--json", "-n", "10000", ...auth()], { cwd: repo });
  return out
    .split(/\r?\n/)
    .filter((line) => line.startsWith("{"))
    .map((line) => JSON.parse(line))
    .filter((e) => e.level === "error" || e.level === "fatal" || (e.responseStatusCode ?? 0) >= 500)
    .map((e) => ({
      id: `vercel:${e.id}`,
      ts: new Date(e.timestamp).toISOString(),
      host: "vercel",
      level: e.level,
      status: e.responseStatusCode ?? null,
      method: e.requestMethod ?? null,
      path: e.requestPath ?? null,
      message: (e.message || (e.logs ?? []).map((l) => l.message).join(" ") || `HTTP ${e.responseStatusCode}`).slice(0, 500),
    }));
}

export function deploys(host, { start, end }, repo) {
  const { projectId, teamId } = linked(repo, host);
  if (!projectId) return [];
  const query = `projectId=${projectId}&target=production&since=${start.getTime()}&until=${end.getTime()}&limit=100${teamId ? `&teamId=${teamId}` : ""}`;
  const res = JSON.parse(run("vercel", ["api", `/v6/deployments?${query}`, "--raw", ...auth()], { cwd: repo }));
  return (res.deployments ?? []).map((d) => ({
    id: d.uid,
    host: "vercel",
    createdAt: new Date(d.createdAt).toISOString(),
    state: d.state ?? d.readyState,
    commit: d.meta?.githubCommitSha ?? null,
  }));
}
