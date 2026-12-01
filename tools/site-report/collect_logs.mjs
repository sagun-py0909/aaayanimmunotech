// Pull error events from every host in report.config.json and append them to
// <repo>/reports/logs/<YYYY-MM>.jsonl (one event per line, de-duplicated by id).
//
//   node collect_logs.mjs <repo> <YYYY-MM>        whole month (hosts with long retention: CloudWatch)
//   node collect_logs.mjs <repo> --recent=70m     last 70 minutes (hourly job for Vercel)
//   node collect_logs.mjs <repo> --recent=8d      last 8 days (weekly job for Render)
//
// A host that fails (no credentials, CLI missing) is reported and skipped; the others still run.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { args, loadConfig, monthRange } from "./lib.mjs";
import { hostErrors } from "./hosts/index.mjs";

const { repo, month, flags } = args();
const config = loadConfig(repo);
const recent = [...flags].find((f) => f.startsWith("--recent="))?.split("=")[1];
const only = [...flags].find((f) => f.startsWith("--host="))?.split("=")[1];

let range;
if (recent) {
  const m = recent.match(/^(\d+)([mhd])$/);
  if (!m) throw new Error("--recent takes e.g. 70m, 2h or 8d");
  const ms = Number(m[1]) * { m: 60e3, h: 3600e3, d: 86400e3 }[m[2]];
  range = { start: new Date(Date.now() - ms), end: new Date() };
} else {
  range = monthRange(month);
}

const logDir = join(repo, "reports", "logs");
mkdirSync(logDir, { recursive: true });
// Remember when capture began, so a report never implies "0 errors" for a period nobody was watching.
const coverageFile = join(logDir, "coverage.json");
if (!existsSync(coverageFile)) writeFileSync(coverageFile, `${JSON.stringify({ startedAt: range.start.toISOString() }, null, 2)}\n`);
const seen = new Map();
const idsFor = (m) => {
  if (!seen.has(m)) {
    const file = join(logDir, `${m}.jsonl`);
    seen.set(m, new Set(existsSync(file) ? readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l).id) : []));
  }
  return seen.get(m);
};

let added = 0;
for (const host of config.hosts ?? []) {
  if (only && host.type !== only) continue;
  try {
    const events = await hostErrors(host, range, repo);
    for (const e of events) {
      const m = e.ts.slice(0, 7);
      const ids = idsFor(m);
      if (ids.has(e.id)) continue;
      ids.add(e.id);
      appendFileSync(join(logDir, `${m}.jsonl`), `${JSON.stringify(e)}\n`);
      added++;
    }
    console.log(`${host.type}: ${events.length} error events in range`);
  } catch (error) {
    console.error(`${host.type}: skipped — ${String(error.message ?? error).split("\n")[0]}`);
  }
}
console.log(`${added} new events saved to ${logDir}`);
