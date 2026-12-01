// Shared helpers for the monthly-site-report scripts. No dependencies beyond Node 18+.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, execSync } from "node:child_process";
import { join, resolve } from "node:path";

export function args() {
  const [repo = ".", month = previousMonth()] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  if (!/^\d{4}-\d{2}$/.test(month)) fail(`Month must look like 2026-11, got "${month}"`);
  return { repo: resolve(repo), month, flags: new Set(process.argv.slice(2).filter((a) => a.startsWith("--"))) };
}

export function previousMonth(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - 1, 1));
  return d.toISOString().slice(0, 7);
}

export function monthBefore(month) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

// Month boundaries in IST, because the clients and their traffic are in India.
export function monthRange(month) {
  const [y, m] = month.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1) - 5.5 * 3600e3);
  const end = new Date(Date.UTC(y, m, 1) - 5.5 * 3600e3);
  return { start, end };
}

export function loadConfig(repo) {
  const file = join(repo, "reports", "report.config.json");
  if (!existsSync(file)) fail(`No ${file}. Create it from the skill's assets/report.config.example.json.`);
  return JSON.parse(readFileSync(file, "utf8"));
}

export const reportDir = (repo, month) => {
  const dir = join(repo, "reports", month);
  mkdirSync(dir, { recursive: true });
  return dir;
};

export const readJson = (file, fallback = null) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback);
export const writeJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

// npm-installed CLIs (vercel) are .cmd shims on Windows and need a shell; everything else runs
// without one, so arguments with | & % or spaces reach the program untouched.
const NEEDS_SHELL = new Set(["vercel", "npx", "npm", "pnpm"]);
export function run(cmd, cmdArgs, opts = {}) {
  const options = { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"], ...opts };
  if (process.platform === "win32" && NEEDS_SHELL.has(cmd)) {
    return execSync([cmd, ...cmdArgs.map((a) => `"${String(a).replace(/"/g, '\\"')}"`)].join(" "), options);
  }
  return execFileSync(cmd, cmdArgs, options);
}

export const median = (values) => {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
};

export const round = (v, d = 1) => (v == null ? null : Math.round(v * 10 ** d) / 10 ** d);

export function fail(message) {
  console.error(message);
  process.exit(1);
}
