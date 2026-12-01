// Build the client PDF from the month's data files.
//
//   node build_report.mjs <repo> <YYYY-MM>
//
// Reads reports/<YYYY-MM>/{summary.json, git.json, errors.json, insights.json} (+ last month's summary.json
// for ranking movement) and writes reports/<YYYY-MM>/report.html and <client>-website-report-<YYYY-MM>.pdf
// using headless Chrome or Edge. Every number in the PDF comes from those files; insights.json holds the
// words (headline, highlights, next steps) and is written by Claude after reading the data.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { args, fail, loadConfig, monthBefore, readJson, reportDir, run } from "./lib.mjs";

const { repo, month } = args();
const config = loadConfig(repo);
const dir = reportDir(repo, month);
const summary = readJson(join(dir, "summary.json"));
const git = readJson(join(dir, "git.json"));
const errorsFile = readJson(join(dir, "errors.json"));
// A month before error capture began has no error data at all — leave the section out rather than show "0".
const errors = errorsFile?.tracked === false ? null : errorsFile;
const insights = readJson(join(dir, "insights.json"), {});
const lastSummary = readJson(join(repo, "reports", monthBefore(month), "summary.json"));
if (!summary && !git && !errors) fail(`Nothing to report in ${dir}: run gsc_summary, git_activity and error_summary first.`);

const C = { primary: config.brand?.primary ?? "#1f4e8c", accent: config.brand?.accent ?? "#c5a059", grey: "#c9c6bf", ink: "#1d1b18", soft: "#6b665e", good: "#2e7d4f", bad: "#b3261e", grid: "#e7e4de" };
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const fmt = (n) => (n == null ? "–" : Number(n).toLocaleString("en-IN"));
const monthName = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const prevMonth = monthBefore(month);
const now = summary?.byMonth?.[month];
const before = summary?.byMonth?.[prevMonth];
const pct = (a, b) => (a != null && b ? Math.round((a / b - 1) * 100) : null);

// ---------- charts (plain SVG, sized for A4 at 96 dpi) ----------
function weeklyChart(rows) {
  if (!rows?.length) return "";
  const w = 700, h = 210, left = 10, base = 170, bw = (w - left) / rows.length;
  const max = Math.max(...rows.map((r) => r.clicks), 1);
  const bars = rows.map((r, i) => {
    const bh = (r.clicks / max) * 130, x = left + i * bw + bw * 0.18, inMonth = r.week.slice(0, 7) === month;
    const label = new Date(`${r.week}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
    return `<rect x="${x}" y="${base - bh}" width="${bw * 0.64}" height="${bh}" rx="2" fill="${inMonth ? C.primary : C.grey}"/>
      <text x="${x + bw * 0.32}" y="${base - bh - 5}" text-anchor="middle" font-size="11" fill="${C.ink}">${r.clicks}</text>
      <text x="${x + bw * 0.32}" y="${base + 16}" text-anchor="middle" font-size="10" fill="${C.soft}">${label}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%"><line x1="${left}" x2="${w}" y1="${base}" y2="${base}" stroke="${C.grid}"/>${bars.join("")}
    <text x="${left}" y="${h - 4}" font-size="10" fill="${C.soft}">Visits from Google per week · ${monthName(month)} in colour</text></svg>`;
}

function rankingChart(tracked, previous) {
  const rows = (tracked ?? []).filter((t) => t.position != null).slice(0, 12);
  if (!rows.length) return "";
  const prev = new Map((previous ?? []).map((t) => [t.query, t.position]));
  const w = 700, rowH = 24, top = 26, h = top + rows.length * rowH + 10, x0 = 290, x1 = 640;
  const x = (p) => x0 + ((Math.min(p, 30) - 1) / 29) * (x1 - x0);
  const body = rows.map((r, i) => {
    const y = top + i * rowH + 12, was = prev.get(r.query), better = was != null && r.position < was;
    const move = was != null ? `<line x1="${x(was)}" x2="${x(r.position)}" y1="${y}" y2="${y}" stroke="${better ? C.good : C.bad}" stroke-width="2"/><circle cx="${x(was)}" cy="${y}" r="3" fill="${C.grey}"/>` : "";
    const delta = was != null ? `<tspan fill="${better ? C.good : C.bad}"> ${better ? "▲" : "▼"} ${Math.abs(was - r.position).toFixed(1)}</tspan>` : "";
    return `<text x="0" y="${y + 4}" font-size="11" fill="${C.ink}">${esc(r.query.slice(0, 42))}</text>
      <line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${C.grid}"/>${move}
      <circle cx="${x(r.position)}" cy="${y}" r="5.5" fill="${r.position <= 10 ? C.good : C.primary}"/>
      <text x="${x1 + 10}" y="${y + 4}" font-size="11" fill="${C.ink}">${r.position.toFixed(1)}${delta}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%">
    <rect x="${x(1) - 6}" y="${top - 6}" width="${x(10.5) - x(1) + 6}" height="${rows.length * rowH + 4}" fill="${C.good}" opacity="0.08"/>
    <line x1="${x(10.5)}" x2="${x(10.5)}" y1="${top - 6}" y2="${h - 6}" stroke="${C.soft}" stroke-dasharray="4 3"/>
    <text x="${x(5.5)}" y="14" text-anchor="middle" font-size="10" fill="${C.soft}">Page 1</text>
    <text x="${x(20)}" y="14" text-anchor="middle" font-size="10" fill="${C.soft}">Page 2–3</text>${body.join("")}</svg>`;
}

function hbars(rows, label, value, max = Math.max(...rows.map(value), 1)) {
  const w = 700, rowH = 24, h = rows.length * rowH + 4, x0 = 250, bw = 380;
  return `<svg viewBox="0 0 ${w} ${h}" width="100%">${rows.map((r, i) => {
    const y = i * rowH, len = (value(r) / max) * bw;
    return `<text x="0" y="${y + 15}" font-size="11" fill="${C.ink}">${esc(label(r))}</text>
      <rect x="${x0}" y="${y + 4}" width="${Math.max(len, 1)}" height="15" rx="2" fill="${i === 0 ? C.primary : C.grey}"/>
      <text x="${x0 + len + 8}" y="${y + 15}" font-size="11" fill="${C.ink}">${fmt(value(r))}</text>`;
  }).join("")}</svg>`;
}

function errorsChart(byDay) {
  if (!byDay?.length) return "";
  const w = 700, h = 120, base = 95, bw = w / byDay.length, max = Math.max(...byDay.map((d) => d.count), 1);
  return `<svg viewBox="0 0 ${w} ${h}" width="100%"><line x1="0" x2="${w}" y1="${base}" y2="${base}" stroke="${C.grid}"/>${byDay.map((d, i) => {
    const bh = (d.count / max) * 80;
    return `${d.count ? `<rect x="${i * bw + 1}" y="${base - bh}" width="${bw - 2}" height="${bh}" fill="${C.bad}" opacity="0.75"/>` : ""}${i % 5 === 0 ? `<text x="${i * bw + bw / 2}" y="${base + 14}" text-anchor="middle" font-size="9" fill="${C.soft}">${Number(d.day.slice(8))}</text>` : ""}`;
  }).join("")}<text x="0" y="${h - 2}" font-size="10" fill="${C.soft}">Errors per day</text></svg>`;
}

function workSentence() {
  const parts = [];
  if (git.commits.total) parts.push(`${git.commits.total} changes (${git.commits.feature} new features, ${git.commits.fix} fixes, ${git.commits.other} improvements) over ${git.commits.activeDays} working days`);
  if (git.deploys.production) parts.push(`${git.deploys.production} releases to the live site`);
  if (git.issues?.closed) parts.push(`${git.issues.closed} reported issues closed${git.issues.medianHoursToClose != null ? ` (median ${Math.round(git.issues.medianHoursToClose)} h from report to fix)` : ""}`);
  return parts.length ? `<p>${parts.join("; ")}.</p>` : "";
}

// Friendly page names: config.pageLabels maps a path to a label; otherwise tidy the path.
const pageLabel = (path) => config.pageLabels?.[path] ?? (path === "/" ? "Homepage" : path.replace(/\.html$/, "").replace(/^\//, "").replace(/[-_/]+/g, " ").replace(/^\w/, (c) => c.toUpperCase()));

// ---------- page ----------
const tiles = [
  now && { label: "Visits from Google", value: fmt(now.clicks), delta: pct(now.clicks, before?.clicks), sub: before ? `vs ${fmt(before.clicks)} in ${monthName(prevMonth).split(" ")[0]}` : "" },
  now && { label: "Times shown on Google", value: fmt(now.impressions), delta: pct(now.impressions, before?.impressions), sub: before ? `vs ${fmt(before.impressions)}` : "" },
  summary && { label: "Searches on page 1", value: fmt(summary.queries.top10), sub: `of ${fmt(summary.queries.total)} searches`, delta: lastSummary ? pct(summary.queries.top10, lastSummary.queries.top10) : null },
  errors && { label: "Server errors", value: fmt(errors.totalEvents), sub: errors.captureStartedAt && errors.captureStartedAt.slice(0, 7) === month ? `tracked from ${errors.captureStartedAt.slice(0, 10)}` : `${errors.resolvedCount} of ${errors.issueCount} issues resolved`, invert: true },
  git && (git.commits.total
    ? { label: "Changes made", value: fmt(git.commits.total), sub: `${git.commits.feature} new features · ${git.commits.fix} fixes${git.deploys.production ? ` · ${git.deploys.production} releases` : ""}` }
    : git.deploys.production ? { label: "Releases to the live site", value: fmt(git.deploys.production), sub: "production deploys" } : null),
  git?.fixes?.medianHoursToProduction != null && { label: "Fix to live", value: `${Math.round(git.fixes.medianHoursToProduction)} h`, sub: "median, commit to production" },
].filter(Boolean);

const tileHtml = tiles.map((t) => `<div class="tile"><div class="l">${esc(t.label)}</div><div class="v">${t.value}</div><div class="s">${t.delta != null ? `<b style="color:${(t.delta >= 0) !== !!t.invert ? C.good : C.bad}">${t.delta >= 0 ? "+" : ""}${t.delta}%</b> ` : ""}${esc(t.sub)}</div></div>`).join("");
const list = (items) => (items?.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : "");
const issuesTable = errors?.issues?.length
  ? `<table><tr><th>Issue</th><th>Times</th><th>First seen</th><th>Status</th></tr>${errors.issues.slice(0, 6).map((i) => `<tr><td>${esc((i.status ? `${i.status} ` : "") + (i.path ?? "") + " " + (i.sample ?? "").slice(0, 70))}</td><td>${i.count}</td><td>${i.firstSeen.slice(0, 10)}</td><td>${i.resolved ? `Resolved in ${i.hoursLive} h` : "Open"}</td></tr>`).join("")}</table>`
  : `<p class="muted">No server errors recorded${errors?.captureStartedAt ? ` since ${errors.captureStartedAt.slice(0, 10)}` : ""}.</p>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(config.client)} — ${monthName(month)}</title><style>
  @page { size: A4; margin: 14mm 14mm 16mm; }
  * { box-sizing: border-box; } body { font: 12px/1.45 "Segoe UI", Inter, Helvetica, Arial, sans-serif; color: ${C.ink}; margin: 0; }
  header { border-bottom: 3px solid ${C.primary}; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: end; }
  h1 { font-size: 22px; margin: 0; } h2 { font-size: 14px; margin: 18px 0 6px; color: ${C.primary}; text-transform: uppercase; letter-spacing: .06em; }
  .muted, header .meta { color: ${C.soft}; } .headline { font-size: 15px; font-weight: 600; margin: 4px 0 12px; }
  .tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .tile { background: #f4f2ee; border-radius: 6px; padding: 9px 11px; border-left: 3px solid ${C.accent}; }
  .tile .l { color: ${C.soft}; font-size: 11px; } .tile .v { font-size: 24px; font-weight: 600; margin: 2px 0; } .tile .s { font-size: 10.5px; color: ${C.soft}; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; } ul { margin: 4px 0; padding-left: 18px; } li { margin: 2px 0; }
  table { width: 100%; border-collapse: collapse; font-size: 10.5px; } th, td { text-align: left; padding: 4px 6px; border-bottom: 1px solid ${C.grid}; } th { color: ${C.soft}; font-weight: 500; }
  .page-break { break-before: page; } footer { margin-top: 14px; font-size: 9.5px; color: ${C.soft}; }
</style></head><body>
<header><div><div class="meta">${esc(config.client)} · ${esc(config.site)}</div><h1>Website report — ${monthName(month)}</h1></div><div class="meta">Prepared ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</div></header>
${insights.headline ? `<div class="headline">${esc(insights.headline)}</div>` : ""}
<div class="tiles">${tileHtml}</div>
${summary ? `<h2>Visits from Google</h2>${weeklyChart(summary.weekly)}` : ""}
<div class="cols"><div>${insights.highlights?.length ? `<h2>What went well</h2>${list(insights.highlights)}` : ""}</div><div>${insights.watch?.length ? `<h2>Needs attention</h2>${list(insights.watch)}` : ""}</div></div>
<div class="page-break"></div>
${summary?.tracked?.length ? `<h2>Key searches — Google position</h2>${rankingChart(summary.tracked, lastSummary?.tracked)}<p class="muted">Average position over the last 3 months. Green dot = page 1.${lastSummary ? " Line shows the move since last month's report." : ""}</p>` : ""}
${summary?.topPages?.length ? `<h2>Top pages</h2>${hbars(summary.topPages.slice(0, 7), (r) => pageLabel(r.path), (r) => r.clicks)}` : ""}
${errors ? `<h2>Site health</h2>${errorsChart(errors.byDay)}${issuesTable}` : ""}
${git && (git.commits.total || git.deploys.production || insights.shipped?.length) ? `<h2>Work released</h2>${workSentence()}${list(insights.shipped)}` : ""}
${insights.nextSteps?.length ? `<h2>Next month</h2>${list(insights.nextSteps)}` : ""}
<footer>Sources: Google Search Console${errors ? ", server logs (" + Object.keys(errors.byHost ?? {}).concat((config.hosts ?? []).map((h) => h.type)).filter((v, i, a) => a.indexOf(v) === i).join(", ") + ")" : ""}${git ? ", git history" + (git.repo ? " and GitHub" : "") : ""}.</footer>
</body></html>`;

const htmlFile = join(dir, "report.html");
writeFileSync(htmlFile, html);

const slug = (config.client ?? "site").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pdf = join(dir, `${slug}-website-report-${month}.pdf`);
const browsers = [
  config.browserPath,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const browser = browsers.find((b) => existsSync(b));
if (!browser) fail(`HTML written to ${htmlFile}, but no Chrome/Edge found for the PDF. Set "browserPath" in report.config.json.`);
run(browser, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${pdf}`, pathToFileURL(htmlFile).href]);
console.log(`Wrote ${pdf}`);
