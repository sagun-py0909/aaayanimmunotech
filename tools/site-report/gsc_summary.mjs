// Summarise a Google Search Console "Performance on Search" export.
//
//   node gsc_summary.mjs <repo> <YYYY-MM>
//
// Reads  <repo>/reports/<YYYY-MM>/search-console/*.csv  (the unzipped export, date range "Last 3 months")
// Writes <repo>/reports/<YYYY-MM>/summary.json
// Tracked searches come from report.config.json → "trackedQueries"; keep that list stable month to month.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { args, loadConfig, reportDir, round, writeJson, fail } from "./lib.mjs";

const { repo, month } = args();
const config = loadConfig(repo);
const dir = reportDir(repo, month);
const exportDir = join(dir, "search-console");
if (!existsSync(join(exportDir, "Chart.csv"))) fail(`No Search Console export in ${exportDir}. Unzip the export there first.`);

function readCsv(name) {
  const file = join(exportDir, name);
  if (!existsSync(file)) return [];
  const text = readFileSync(file, "utf8").replace(/^﻿/, "").trim();
  const [header, ...lines] = text.split(/\r?\n/);
  const cols = header.split(",");
  return lines.map((line) => {
    const cells = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g).slice(0, cols.length).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));
    return Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
  });
}

const num = (v) => Number(String(v).replace(/[%,]/g, ""));
const totals = (rows) => {
  const clicks = rows.reduce((s, r) => s + num(r.Clicks), 0);
  const impressions = rows.reduce((s, r) => s + num(r.Impressions), 0);
  const weighted = rows.reduce((s, r) => s + num(r.Position) * num(r.Impressions), 0);
  return { clicks, impressions, ctrPct: impressions ? round((clicks / impressions) * 100, 2) : 0, avgPosition: impressions ? round(weighted / impressions) : null };
};

const daily = readCsv("Chart.csv");
const byMonth = {};
for (const row of daily) (byMonth[row.Date.slice(0, 7)] ??= []).push(row);
const months = Object.fromEntries(Object.entries(byMonth).map(([m, rows]) => [m, { days: rows.length, ...totals(rows) }]));

// Weekly totals for the trend chart (weeks starting Monday).
const weeks = {};
for (const row of daily) {
  const d = new Date(`${row.Date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const key = d.toISOString().slice(0, 10);
  const w = (weeks[key] ??= { week: key, clicks: 0, impressions: 0 });
  w.clicks += num(row.Clicks);
  w.impressions += num(row.Impressions);
}

const queries = readCsv("Queries.csv").map((r) => ({ query: r["Top queries"], clicks: num(r.Clicks), impressions: num(r.Impressions), position: num(r.Position) }));
const band = (lo, hi) => queries.filter((q) => q.position >= lo && q.position <= hi).length;

// Sites reachable at both apex and www get listed twice; merge pages by path.
const pages = {};
for (const r of readCsv("Pages.csv")) {
  let path;
  try { path = new URL(r["Top pages"]).pathname; } catch { path = r["Top pages"]; }
  const p = (pages[path] ??= { path, clicks: 0, impressions: 0 });
  p.clicks += num(r.Clicks);
  p.impressions += num(r.Impressions);
}

const tracked = (config.trackedQueries ?? []).map((q) => queries.find((r) => r.query.toLowerCase() === q.toLowerCase()) ?? { query: q, clicks: 0, impressions: 0, position: null });

const summary = {
  month,
  source: "Google Search Console, Performance on Search, web, last 3 months",
  range: { from: daily[0]?.Date, to: daily.at(-1)?.Date },
  threeMonthTotal: totals(daily),
  byMonth: months,
  weekly: Object.values(weeks),
  queries: { total: queries.length, top10: band(0, 10), positions11to20: band(10.01, 20), beyond20: band(20.01, Infinity) },
  nearPageOne: queries.filter((q) => q.position > 7 && q.position <= 20).sort((a, b) => b.impressions - a.impressions).slice(0, 10),
  tracked,
  topPages: Object.values(pages).sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 15),
  devices: readCsv("Devices.csv").map((r) => ({ device: r.Device, clicks: num(r.Clicks), impressions: num(r.Impressions), position: num(r.Position) })),
  countriesTop5: readCsv("Countries.csv").slice(0, 5).map((r) => ({ country: r.Country, clicks: num(r.Clicks), impressions: num(r.Impressions) })),
};

writeJson(join(dir, "summary.json"), summary);
console.log(`Wrote ${join(dir, "summary.json")}`);
for (const [m, t] of Object.entries(months)) console.log(`  ${m}: ${t.clicks} clicks, ${t.impressions} impressions, position ${t.avgPosition} (${t.days} days)`);
