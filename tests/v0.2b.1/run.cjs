'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const app = path.resolve(process.env.PROTEINLAB_HTML || path.join(root, 'versions/v0.2b.1/index.html'));
const renderer = path.resolve(process.env.PROTEINLAB_3DMOL || path.join(root, '../protein-audit/3Dmol-3.0.0-pinned.js'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pinnedRenderer = 'a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053';
if (hash(renderer) !== pinnedRenderer) throw Error('The established pinned 3Dmol test dependency has changed.');
const files = [app, renderer, ...[
  'data/ca2-h94n-v1/manifest.json', 'data/ca2-h94n-v1/3HS4.pdb', 'data/ca2-h94n-v1/2H4N.pdb',
  'tests/v0.2b.1/support.cjs', 'tests/v0.2b.1/pair-risk.test.cjs'
].map(file => path.join(root, file))];
const sources = files.map(file => ({path: path.relative(root, file), sha256: hash(file)}));
const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', path.join(__dirname, 'pair-risk.test.cjs')], {
  cwd: root, env: {...process.env, PROTEINLAB_HTML: app, PROTEINLAB_3DMOL: renderer},
  encoding: 'utf8', timeout: 60000, maxBuffer: 8 * 1024 * 1024
});
const output = (run.stdout || '') + (run.stderr || '');
const counts = Object.fromEntries([...output.matchAll(/^# (tests|suites|pass|fail|cancelled|skipped|todo) (\d+)$/gm)]
  .map(match => [match[1], Number(match[2])]));
const sourcesUnchanged = files.every((file, index) => hash(file) === sources[index].sha256);
const report = {
  status: run.status === 0 && counts.tests === 13 && counts.pass === 13 && counts.fail === 0 &&
    counts.cancelled === 0 && counts.skipped === 0 && sourcesUnchanged ? 'PASS' : 'FAIL',
  node: process.version, exitCode: run.status, error: run.error?.message || null,
  sources, sourcesUnchanged, counts,
  groups: [...output.matchAll(/^(ok|not ok) \d+ - (.+)$/gm)].map(match => ({status: match[1] === 'ok' ? 'PASS' : 'FAIL', name: match[2]})),
  scope: {
    sources: 'Embedded manifest equality, byte counts, SHA-256 integrity and immutable data URLs; original PDB text retained.',
    transaction: 'Both source records commit together; download/hash failures retain prior scenes, metadata, source records and cameras.',
    curation: 'Real 3Dmol parsing, fixed atom groups, 257 residues per structure, HIS94/ASN94, author numbering 125/127/261 and semantic negative controls.',
    geometry: 'Actual CPU render traversal and sphere centres/RGB arrays exclude additional AZM, zinc, glycerol and water.',
    interaction: 'Curated camera-fit selections, both coupling directions, area navigation, guarded overlay/swap/chain controls, independent sequence and note state.',
    lifecycle: 'Late responses after reset, source/sequence changes, imports and complex loading; repeated competing pair requests; hidden completion and one-viewer WebGL construction failure.'
  },
  limits: [
    'DOM, focus, network responses, localStorage and viewport/GPU output are simulated; hashing uses actual Node Web Crypto.',
    'The pinned 3Dmol model parser, render traversal, generated CPU geometry and camera methods are exercised, without a new broad renderer regression suite.',
    'Real-browser CORS, network availability, GPU pixels, device gestures, physical viewport layout and PNG export are separate browser/author checks.',
    'No structure fitting, RMSD calculation, enzyme activity or binding-affinity prediction is implemented or validated by these tests.',
    'Historical suites and application files are reused without modification; these tests do not replace their accepted evidence.'
  ]
};
fs.writeFileSync(path.join(__dirname, 'results.tap'), output);
fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({status: report.status, counts, sourcesUnchanged, sources}, null, 2));
if (report.status !== 'PASS') {console.error(output); process.exitCode = 1;}
