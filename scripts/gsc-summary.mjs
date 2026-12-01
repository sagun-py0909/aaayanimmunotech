// Summarise a Google Search Console "Performance on Search" export into reports/<month>/summary.json,
// so each monthly report can be compared with the last one field for field.
//
//   node scripts/gsc-summary.mjs reports/2026-11
//
// The folder must hold the unzipped export in a `search-console/` subfolder (Chart.csv, Queries.csv, …),
// exported with the date range set to "Last 3 months".
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: node scripts/gsc-summary.mjs reports/<YYYY-MM>");
  process.exit(1);
}
const month = dir.replace(/\\/g, "/").split("/").filter(Boolean).at(-1); // "2026-11"

// Searches we are actively pushing onto page 1, and price searches whose listing we are rewording.
// Keep this list stable month to month so the positions stay comparable; add, don't swap.
const TRACKED = [
  "cold plunge tub",
  "hbot chamber price",
  "cryotherapy machine price in india",
  "cryotherapy chamber cost in india",
  "red light therapy panel india",
  "sensory deprivation tank mumbai",
  "red light therapy hyderabad",
  "hard shell vs. soft shell hyperbaric chamber",
  "cold plunge india",
  "hyperbaric oxygen chamber price",
  "hbot machine cost",
  "hyperbaric oxygen therapy machine price",
  "aaayan",
];

function readCsv(name) {
  const text = readFileSync(join(dir, "search-console", name), "utf8").replace(/^﻿/, "").trim();
  const [header, ...lines] = text.split(/\r?\n/);
  const cols = header.split(",");
  return lines.map((line) => {
    const cells = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g).slice(0, cols.length).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));
    return Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
  });
}

const num = (v) => Number(String(v).replace(/[%,]/g, ""));
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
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

const queries = readCsv("Queries.csv").map((r) => ({ query: r["Top queries"], clicks: num(r.Clicks), impressions: num(r.Impressions), position: num(r.Position) }));
const band = (lo, hi) => queries.filter((q) => q.position >= lo && q.position <= hi).length;

// The site is reachable at apex and www; until December 2026 GSC listed both. Merge them by path.
const pages = {};
for (const r of readCsv("Pages.csv")) {
  const path = new URL(r["Top pages"]).pathname;
  const p = (pages[path] ??= { path, clicks: 0, impressions: 0 });
  p.clicks += num(r.Clicks);
  p.impressions += num(r.Impressions);
}

const summary = {
  month,
  source: "Google Search Console, Performance on Search, web, last 3 months",
  range: { from: daily[0].Date, to: daily.at(-1).Date },
  threeMonthTotal: totals(daily),
  byMonth: months,
  queries: { total: queries.length, top10: band(0, 10), positions11to20: band(10.01, 20), beyond20: band(20.01, Infinity) },
  tracked: TRACKED.map((q) => queries.find((r) => r.query === q) ?? { query: q, clicks: 0, impressions: 0, position: null }),
  topPages: Object.values(pages).sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 15),
  devices: readCsv("Devices.csv").map((r) => ({ device: r.Device, clicks: num(r.Clicks), impressions: num(r.Impressions), position: num(r.Position) })),
  countriesTop5: readCsv("Countries.csv").slice(0, 5).map((r) => ({ country: r.Country, clicks: num(r.Clicks), impressions: num(r.Impressions) })),
};

writeFileSync(join(dir, "summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
console.log(`Wrote ${join(dir, "summary.json")}`);
for (const [m, t] of Object.entries(months)) console.log(`${m}: ${t.clicks} clicks, ${t.impressions} impressions, pos ${t.avgPosition} (${t.days} days)`);
