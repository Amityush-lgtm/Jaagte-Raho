// Copies Stryker's JSON report to ../reports/mutation-before.json with a small summary.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../reports/mutation/mutation.json');
const out = resolve(here, process.argv[2] ?? '../../reports/mutation-before.json');

const report = JSON.parse(readFileSync(src, 'utf8'));
const perFile = {};
let killed = 0, survived = 0, noCov = 0, timeout = 0, total = 0;
for (const [file, data] of Object.entries(report.files)) {
  const s = { killed: 0, survived: 0, noCoverage: 0, timeout: 0, total: 0 };
  for (const m of data.mutants) {
    s.total++;
    if (m.status === 'Killed') s.killed++;
    else if (m.status === 'Survived') s.survived++;
    else if (m.status === 'NoCoverage') s.noCoverage++;
    else if (m.status === 'Timeout') s.timeout++;
  }
  const detected = s.killed + s.timeout;
  const valid = detected + s.survived + s.noCoverage;
  s.score = valid ? detected / valid : 0;
  perFile[file] = s;
  killed += s.killed; survived += s.survived; noCov += s.noCoverage; timeout += s.timeout; total += s.total;
}
const valid = killed + timeout + survived + noCov;
const summary = {
  measuredAt: new Date().toISOString(),
  mutationScore: valid ? (killed + timeout) / valid : 0,
  killed, timeout, survived, noCoverage: noCov, total,
  perFile,
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ summary, report }, null, 2));
console.log(`baseline mutation score: ${(summary.mutationScore * 100).toFixed(1)}% (${survived} survived, ${noCov} no coverage) → ${out}`);
