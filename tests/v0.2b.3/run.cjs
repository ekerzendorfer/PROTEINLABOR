'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const app = path.resolve(process.env.PROTEINLAB_HTML || path.join(root, 'versions/v0.2b.3/index.html'));
const renderer = path.resolve(process.env.PROTEINLAB_3DMOL || path.join(root, '../protein-audit/3Dmol-3.0.0-pinned.js'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pinnedRenderer = 'a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053';
if (hash(renderer) !== pinnedRenderer) throw Error('The established pinned 3Dmol test dependency has changed.');

// Invoke historical test files directly. Their runners and report writers are
// deliberately not executed, so every older source and report stays untouched.
const historicalTests = [
  'tests/v0.2b.1/pair-risk.test.cjs',
  'tests/v0.2b.2/math.test.cjs',
  'tests/v0.2b.2/lifecycle.test.cjs'
].map(file => path.join(root, file));
const testFiles = [...historicalTests,
  ...fs.readdirSync(__dirname).filter(name => name.endsWith('.test.cjs')).sort().map(name => path.join(__dirname, name))];
const sourceFiles = new Set([app, renderer, __filename, ...[
  'data/ca2-h94n-v1/manifest.json', 'data/ca2-h94n-v1/3HS4.pdb', 'data/ca2-h94n-v1/2H4N.pdb',
  'docs/v0.2b.2/science/numeric-oracle.json', 'docs/v0.2b.2/science/ca2_h94n_fit.py'
].map(file => path.join(root, file))]);
function includeTestSources(file) {
  if (sourceFiles.has(file)) return;
  sourceFiles.add(file);
  for (const match of fs.readFileSync(file, 'utf8').matchAll(/\brequire(?:\.resolve)?\(['"](\.[^'"]+)['"]\)/g)) {
    includeTestSources(require.resolve(path.resolve(path.dirname(file), match[1])));
  }
}
testFiles.forEach(includeTestSources);
const files = [...sourceFiles].sort();
const sources = files.map(file => ({path: path.relative(root, file), sha256: hash(file)}));
const historicalReportFiles = ['v0.2b.1', 'v0.2b.2'].flatMap(version => ['results.json', 'results.tap'].map(name => path.join(root, 'tests', version, name)));
const historicalReports = historicalReportFiles.map(file => ({path: path.relative(root, file), sha256: hash(file)}));
const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...testFiles], {
  cwd: root, env: {...process.env, PROTEINLAB_HTML: app, PROTEINLAB_3DMOL: renderer},
  encoding: 'utf8', timeout: 60000, maxBuffer: 8 * 1024 * 1024
});
const output = (run.stdout || '') + (run.stderr || '');
const counts = Object.fromEntries([...output.matchAll(/^# (tests|suites|pass|fail|cancelled|skipped|todo) (\d+)$/gm)]
  .map(match => [match[1], Number(match[2])]));
const sourcesUnchanged = files.every((file, index) => hash(file) === sources[index].sha256);
const historicalReportsUnchanged = historicalReportFiles.every((file, index) => hash(file) === historicalReports[index].sha256);
const expectedTests = 40;
const report = {
  status: run.status === 0 && counts.tests === expectedTests && counts.pass === expectedTests && counts.fail === 0 &&
    counts.cancelled === 0 && counts.skipped === 0 && counts.todo === 0 && sourcesUnchanged && historicalReportsUnchanged ? 'PASS' : 'FAIL',
  node: process.version, exitCode: run.status, error: run.error?.message || null,
  testFiles: testFiles.map(file => path.relative(root, file)),
  sources, sourcesUnchanged, historicalReports, historicalReportsUnchanged, counts,
  groups: [...output.matchAll(/^(ok|not ok) \d+ - (.+)$/gm)].map(match => ({status: match[1] === 'ok' ? 'PASS' : 'FAIL', name: match[2]})),
  scope: {
    mutationLearning: 'Ten focused test groups check opt-in navigation, tools/return, fixed case reports, restoration, validation, literal text and storage fallback, actual-record context, isolated reset, defaults and clipboard lifecycle.',
    statePreservation: 'Learning navigation preserves exact source/model/viewer identities, original and fitted coordinates/CPU geometry, cameras and clipping, fitting state, sequences and older CA2 notes; no implicit network call, fitting or new viewer is allowed.',
    sourceBinding: 'The report always refers to the curated 3HS4/2H4N case. Input edits cannot impersonate loaded records; manual imports and the independent function reference retain notes without relabelling them.',
    clipboard: 'Real line breaks survive the complete report copy. Immediate failure offers a read-only manual-copy fallback. Eighteen delayed success/failure scenarios exercise edits, task navigation, guide/disclosure collapse, work areas, source replacement, guide reset, sequence defaults and full reset.',
    regression: 'All 30 historical B1/B2 tests run unmodified against this B3 candidate, including the independent NumPy-SVD oracle, real pinned 3Dmol CPU geometry and camera preservation.'
  },
  limits: [
    'DOM, focus, network responses, localStorage and viewport/GPU output are simulated; the pinned 3Dmol parser, camera operations, coordinate transfer and CPU geometry are real.',
    'Successful simulated focus or clipboard behavior does not prove browser permission prompts, actual tab order, scrolling, screen-reader output or visual readability.',
    'Physical layout, gestures, genuine WebGL rendering and PNG pixels require separate browser or author checks.',
    'Student text is preserved literally; these tests do not grade the scientific quality of a student hypothesis or conclusion.',
    'A rigid C-alpha structure comparison measures neither enzyme activity nor ligand affinity and does not isolate a causal mutation effect.',
    'Only this version\'s results.json and results.tap are written; historical test files, source fixtures and reports are read-only.'
  ]
};
fs.writeFileSync(path.join(__dirname, 'results.tap'), output);
fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({status: report.status, counts, sourcesUnchanged, historicalReportsUnchanged,
  app: sources.find(source => source.path === path.relative(root, app))}, null, 2));
if (report.status !== 'PASS') {console.error(output); process.exitCode = 1;}
