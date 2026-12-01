// Turn a month of saved error events into reports/<YYYY-MM>/errors.json.
//
//   node error_summary.mjs <repo> <YYYY-MM>
//
// Groups events into "issues" by signature (status + route + message with numbers and ids stripped).
// An issue counts as resolved when it was not seen in the last 72 hours of the month, and its
// "time to resolve" is first seen → last seen. That is a proxy — the true fix time is in git_activity.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { args, median, monthRange, readJson, reportDir, round, writeJson } from "./lib.mjs";

const { repo, month } = args();
const dir = reportDir(repo, month);
const file = join(repo, "reports", "logs", `${month}.jsonl`);
const coverage = readJson(join(repo, "reports", "logs", "coverage.json"), {});
const { start, end } = monthRange(month);

const events = existsSync(file) ? readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)) : [];

const signature = (e) => {
  const route = (e.path ?? "").replace(/\/[0-9a-f-]{8,}|\/\d+/gi, "/:id");
  const msg = (e.message ?? "").replace(/\b[0-9a-f]{8,}\b|\d+/gi, "#").replace(/\s+/g, " ").slice(0, 120);
  return `${e.status ?? e.level} ${route} ${msg}`.trim();
};

const issues = {};
for (const e of events) {
  const key = signature(e);
  const i = (issues[key] ??= { signature: key, host: e.host, status: e.status, path: e.path, sample: e.message, count: 0, firstSeen: e.ts, lastSeen: e.ts });
  i.count++;
  if (e.ts < i.firstSeen) i.firstSeen = e.ts;
  if (e.ts > i.lastSeen) i.lastSeen = e.ts;
}
const cutoff = new Date(end.getTime() - 72 * 3600e3).toISOString();
const list = Object.values(issues)
  .map((i) => ({ ...i, resolved: i.lastSeen < cutoff, hoursLive: round((new Date(i.lastSeen) - new Date(i.firstSeen)) / 3600e3) }))
  .sort((a, b) => b.count - a.count);

const byDay = {};
for (let t = start.getTime(); t < end.getTime(); t += 86400e3) byDay[new Date(t + 5.5 * 3600e3).toISOString().slice(0, 10)] = 0;
for (const e of events) {
  const day = new Date(new Date(e.ts).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
  if (day in byDay) byDay[day]++;
}

const captureStart = coverage.startedAt ?? events[0]?.ts ?? null;
const result = {
  month,
  // false when capture began after this month ended (or never began): the report must not claim zero errors.
  tracked: Boolean(captureStart && new Date(captureStart) < end),
  // Hosts with short log retention only have data from when capture started; say so in the report.
  captureStartedAt: captureStart,
  totalEvents: events.length,
  serverErrors5xx: events.filter((e) => (e.status ?? 0) >= 500).length,
  appErrors: events.filter((e) => !(e.status >= 500)).length,
  byHost: Object.fromEntries([...new Set(events.map((e) => e.host))].map((h) => [h, events.filter((e) => e.host === h).length])),
  byDay: Object.entries(byDay).map(([day, count]) => ({ day, count })),
  issues: list.slice(0, 20),
  issueCount: list.length,
  resolvedCount: list.filter((i) => i.resolved).length,
  medianHoursToResolve: median(list.filter((i) => i.resolved).map((i) => i.hoursLive)),
};
writeJson(join(dir, "errors.json"), result);
console.log(`Wrote ${join(dir, "errors.json")}: ${result.totalEvents} events, ${result.issueCount} distinct issues, ${result.resolvedCount} resolved`);
