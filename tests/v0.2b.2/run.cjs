'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const app = path.resolve(process.env.PROTEINLAB_HTML || path.join(root, 'versions/v0.2b.2/index.html'));
const renderer = path.resolve(process.env.PROTEINLAB_3DMOL || path.join(root, '../protein-audit/3Dmol-3.0.0-pinned.js'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pinnedRenderer = 'a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053';
if (hash(renderer) !== pinnedRenderer) throw Error('The established pinned 3Dmol test dependency has changed.');

// Reuse the B1 suite against this candidate without invoking its report writer.
// Every new *.test.cjs is discovered, including the independent math suite.
const testFiles = [path.join(root, 'tests/v0.2b.1/pair-risk.test.cjs'),
  ...fs.readdirSync(__dirname).filter(name => name.endsWith('.test.cjs')).sort().map(name => path.join(__dirname, name))];
const sourceFiles = new Set([app, renderer, __filename, ...[
  'data/ca2-h94n-v1/manifest.json', 'data/ca2-h94n-v1/3HS4.pdb', 'data/ca2-h94n-v1/2H4N.pdb',
  'docs/v0.2b.2/science/numeric-oracle.json', 'docs/v0.2b.2/science/ca2_h94n_fit.py'
].map(file => path.join(root, file))]);
function includeTestSources(file) {
  if (sourceFiles.has(file)) return;
  sourceFiles.add(file);
  for (const match of fs.readFileSync(file, 'utf8').matchAll(/\brequire(?:\.resolve)?\(['"](\.[^'"]+)['"]\)/g)) {
    const dependency = require.resolve(path.resolve(path.dirname(file), match[1]));
    includeTestSources(dependency);
  }
}
testFiles.forEach(includeTestSources);
const files = [...sourceFiles].sort();
const sources = files.map(file => ({path: path.relative(root, file), sha256: hash(file)}));
const historicalReportFiles = ['results.json', 'results.tap'].map(name => path.join(root, 'tests/v0.2b.1', name));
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
const oracle = JSON.parse(fs.readFileSync(path.join(root, 'docs/v0.2b.2/science/numeric-oracle.json'), 'utf8'));
const report = {
  status: run.status === 0 && counts.tests === 30 && counts.pass === 30 && counts.fail === 0 &&
    counts.cancelled === 0 && counts.skipped === 0 && counts.todo === 0 && sourcesUnchanged && historicalReportsUnchanged ? 'PASS' : 'FAIL',
  node: process.version, exitCode: run.status, error: run.error?.message || null,
  testFiles: testFiles.map(file => path.relative(root, file)),
  sources, sourcesUnchanged, historicalReports, historicalReportsUnchanged, counts,
  groups: [...output.matchAll(/^(ok|not ok) \d+ - (.+)$/gm)].map(match => ({status: match[1] === 'ok' ? 'PASS' : 'FAIL', name: match[2]})),
  independentOracle: {
    method: 'NumPy-SVD; moving 2H4N to reference 3HS4; proper rigid rotation plus translation.',
    selection: 'All 257 corresponding C-alpha atoms at P00918 positions 4–260, including position 94; blank/A altlocs; unweighted; no scaling or trimming.',
    pairCount: oracle.result.pairCount, rmsdAngstrom: oracle.result.rmsdAngstrom,
    toleranceAngstrom: 1e-8,
    checks: 'The application fit, every C-alpha residual and every transformed moving display atom agree with the independent oracle.'
  },
  scope: {
    mathematics: 'Five tests compare the independent SVD result and synthetic identity, rotations, inverse, plane, mirror, scaling, invalid and degenerate cases.',
    lifecycle: 'Twelve tests, including seven nested cases, cover explicit opening, separate views, navigation, PNG source, close/reopen, invalidation and recoverable display failures.',
    display: 'Real 3Dmol parsing and coordinate transfer preserve atom identities, bonds and secondary structure; generated CPU sphere geometry confirms selected residues, AZM, zinc and role colors.',
    preservation: 'Original source records, atom coordinates, models, geometry, cameras, clipping, coupling, sequence work and notes survive overlay operations unchanged.',
    regression: 'Thirteen unmodified B1 tests recheck curated source integrity, atomic pair commits, stale requests, selections, mappings and the existing interaction controls on this B2 candidate.'
  },
  limits: [
    'DOM, focus, network responses, localStorage and viewport/GPU output are simulated; hashing uses actual Node Web Crypto.',
    'The pinned 3Dmol parser, public setCoordinates method, camera methods, render traversal and generated CPU geometry are exercised.',
    'The harness observes destroy calls and releases its model objects; actual browser event-listener/GPU disposal, CORS, physical layout, gestures and PNG pixels require separate browser or author checks.',
    'A rigid C-alpha coordinate comparison does not measure enzyme activity, ligand affinity or the isolated causal effect of the mutation.',
    'Only the focused B1 regression and the new B2 tests run here; historical source files and their reports remain unchanged.'
  ]
};
fs.writeFileSync(path.join(__dirname, 'results.tap'), output);
fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({status: report.status, counts, sourcesUnchanged, historicalReportsUnchanged,
  app: sources.find(source => source.path === path.relative(root, app)),
  independentOracle: report.independentOracle}, null, 2));
if (report.status !== 'PASS') {console.error(output); process.exitCode = 1;}
