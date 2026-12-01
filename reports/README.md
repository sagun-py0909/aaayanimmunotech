# Monthly website reports

Made with the `monthly-site-report` Claude skill. Ask Claude for "the monthly report" and it runs the
whole routine; the scripts in `tools/site-report/` are the same ones the skill uses.

```
reports/
  report.config.json        client name, hosts, tracked searches, page labels, email reviewer
  logs/<YYYY-MM>.jsonl      server errors, saved hourly by .github/workflows/vercel-error-capture.yml
  logs/coverage.json        when error capture started (1 Dec 2026)
  <YYYY-MM>/
    search-console/         raw Search Console export (Performance → Search results → Last 3 months → Export)
    summary.json            traffic and rankings     ← tools/site-report/gsc_summary.mjs
    git.json                work shipped, fix speed  ← tools/site-report/git_activity.mjs
    errors.json             server errors            ← tools/site-report/error_summary.mjs
    insights.json           the report's words (written by Claude from the data)
    *.pdf                   the client report        ← tools/site-report/build_report.mjs
```

By hand, for month `2026-12`:

```
node tools/site-report/gsc_summary.mjs . 2026-12
node tools/site-report/git_activity.mjs . 2026-12
node tools/site-report/error_summary.mjs . 2026-12
node tools/site-report/build_report.mjs . 2026-12
```

Keep `trackedQueries` stable: add searches, don't swap them, so positions compare month to month.
Error capture needs the `VERCEL_TOKEN` repository secret; without it the hourly job fails and the
report leaves the errors section out.
