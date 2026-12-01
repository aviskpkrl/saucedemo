#!/usr/bin/env node
/**
 * Turns Playwright's JSON report into a Markdown summary.
 * Used for the GitHub Actions job summary and for docs/TEST_EXECUTION_REPORT.md.
 *
 *   node scripts/report-summary.mjs [path/to/results.json]
 */
import { readFileSync, existsSync } from 'node:fs';

const file = process.argv[2] ?? 'test-results/results.json';
if (!existsSync(file)) {
  console.log(`_No results file at \`${file}\` - did the run start?_`);
  process.exit(0);
}

const report = JSON.parse(readFileSync(file, 'utf8'));
const rows = [];

const walk = (suite, titles = []) => {
  const path = suite.title ? [...titles, suite.title] : titles;
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests) {
      const last = t.results.at(-1) ?? {};
      rows.push({
        project: t.projectName,
        file: spec.file,
        title: [...path.slice(1), spec.title].join(' › '),
        status: t.status, // expected | unexpected | flaky | skipped
        retries: Math.max(0, t.results.length - 1),
        duration: t.results.reduce((s, r) => s + (r.duration ?? 0), 0),
        error: last.error?.message?.split('\n')[0] ?? '',
      });
    }
  }
  for (const child of suite.suites ?? []) walk(child, path);
};
report.suites.forEach((s) => walk(s));

const by = (k) => rows.filter((r) => r.status === k).length;
const icon = { expected: '✅', unexpected: '❌', flaky: '⚠️', skipped: '⏭️' };
const s = report.stats ?? {};

const out = [];
out.push('## Playwright results', '');
out.push(`| Total | ✅ Passed | ❌ Failed | ⚠️ Flaky | ⏭️ Skipped | Duration |`);
out.push(`|---|---|---|---|---|---|`);
out.push(
  `| ${rows.length} | ${by('expected')} | ${by('unexpected')} | ${by('flaky')} | ${by('skipped')} | ${((s.duration ?? 0) / 1000).toFixed(1)}s |`,
);
out.push('');

const projects = [...new Set(rows.map((r) => r.project))].sort();
out.push(
  '### By project',
  '',
  '| Project | Passed | Failed | Flaky | Skipped |',
  '|---|---|---|---|---|',
);
for (const p of projects) {
  const pr = rows.filter((r) => r.project === p);
  const c = (k) => pr.filter((r) => r.status === k).length;
  out.push(`| ${p} | ${c('expected')} | ${c('unexpected')} | ${c('flaky')} | ${c('skipped')} |`);
}
out.push('');

const problems = rows.filter((r) => r.status === 'unexpected' || r.status === 'flaky');
if (problems.length) {
  out.push('### Failures & flakes', '', '| | Project | Test | Error |', '|---|---|---|---|');
  for (const r of problems) {
    out.push(
      `| ${icon[r.status]} | ${r.project} | ${r.title} | ${r.error.replace(/\|/g, '\\|')} |`,
    );
  }
  out.push('');
}

console.log(out.join('\n'));
