// AWS: CloudWatch Logs (filter-log-events) for apps that ship logs there, and SSM Run Command for
// apps on EC2 that write log files to disk. Uses the AWS CLI with whatever profile/credentials are
// already configured on this machine; nothing is stored by the skill.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { run } from "../lib.mjs";

const statusOf = (text) => Number(text.match(/\s(5\d\d)\s/)?.[1] ?? 0) || null;

// host: { type: "aws-cloudwatch", region, logGroups: ["/aws/lambda/api"], filterPattern?: "?ERROR ?Error ?Exception ?\" 5\"" }
export function cloudwatchErrors(host, { start, end }) {
  const events = [];
  for (const group of host.logGroups ?? []) {
    const res = JSON.parse(
      run("aws", [
        "logs", "filter-log-events",
        "--log-group-name", group,
        "--start-time", String(start.getTime()),
        "--end-time", String(end.getTime()),
        "--filter-pattern", host.filterPattern ?? "?ERROR ?Error ?Exception ?FATAL",
        "--max-items", String(host.maxItems ?? 5000),
        "--region", host.region,
        ...(host.profile ? ["--profile", host.profile] : []),
        "--output", "json",
      ]),
    );
    for (const e of res.events ?? []) {
      events.push({
        id: `cloudwatch:${e.eventId}`,
        ts: new Date(e.timestamp).toISOString(),
        host: "aws-cloudwatch",
        level: "error",
        status: statusOf(e.message),
        method: null,
        path: e.message.match(/"(?:GET|POST|PUT|PATCH|DELETE) (\S+)/)?.[1] ?? null,
        message: `${group}: ${e.message}`.slice(0, 500),
      });
    }
  }
  return events;
}

// host: { type: "aws-ssm", region, instanceIds: ["i-..."], logPaths: ["/var/log/nginx/error.log", "/var/log/app/*.log"] }
// Runs a read-only grep on the instances. get-command-invocation returns at most ~24 KB of output,
// so only the last `maxLines` matching lines per instance come back; set host.s3Bucket for more.
export function ssmErrors(host, { start, end }) {
  const maxLines = host.maxLines ?? 400;
  const command = `grep -hiE "error|exception|fatal|\\" 5[0-9][0-9] " ${host.logPaths.join(" ")} 2>/dev/null | tail -n ${maxLines}`;
  const dir = mkdtempSync(join(tmpdir(), "ssm-"));
  const input = join(dir, "send.json");
  writeFileSync(input, JSON.stringify({ InstanceIds: host.instanceIds, DocumentName: "AWS-RunShellScript", Comment: "monthly-site-report: read error lines", Parameters: { commands: [command] }, ...(host.s3Bucket ? { OutputS3BucketName: host.s3Bucket } : {}) }));
  const common = ["--region", host.region, ...(host.profile ? ["--profile", host.profile] : []), "--output", "json"];
  const sent = JSON.parse(run("aws", ["ssm", "send-command", "--cli-input-json", `file://${input}`, ...common]));
  const commandId = sent.Command.CommandId;

  const events = [];
  for (const instance of host.instanceIds) {
    let result;
    for (let attempt = 0; attempt < 30; attempt++) {
      try {
        result = JSON.parse(run("aws", ["ssm", "get-command-invocation", "--command-id", commandId, "--instance-id", instance, ...common]));
        if (!["Pending", "InProgress", "Delayed"].includes(result.Status)) break;
      } catch { /* invocation not registered yet */ }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 2000);
    }
    const lines = (result?.StandardOutputContent ?? "").split(/\r?\n/).filter(Boolean);
    lines.forEach((line, i) => {
      const ts = parseTimestamp(line);
      if (ts && (ts < start || ts >= end)) return;
      events.push({
        id: `ssm:${instance}:${ts?.toISOString() ?? "nots"}:${i}:${line.length}`,
        ts: (ts ?? end).toISOString(),
        host: "aws-ssm",
        level: "error",
        status: statusOf(line),
        method: null,
        path: line.match(/"(?:GET|POST|PUT|PATCH|DELETE) (\S+)/)?.[1] ?? null,
        message: `${instance}: ${line}`.slice(0, 500),
      });
    });
  }
  return events;
}

// ISO timestamps, nginx error log "2026/11/03 10:22:01" and access log "03/Nov/2026:10:22:01 +0530".
function parseTimestamp(line) {
  const iso = line.match(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?/);
  if (iso) return new Date(iso[0].replace(" ", "T"));
  const nginx = line.match(/(\d{4})\/(\d{2})\/(\d{2}) (\d{2}:\d{2}:\d{2})/);
  if (nginx) return new Date(`${nginx[1]}-${nginx[2]}-${nginx[3]}T${nginx[4]}Z`);
  const access = line.match(/(\d{2})\/(\w{3})\/(\d{4}):(\d{2}:\d{2}:\d{2}) ([+-]\d{4})/);
  if (access) return new Date(`${access[2]} ${access[1]} ${access[3]} ${access[4]} GMT${access[5]}`);
  return null;
}
