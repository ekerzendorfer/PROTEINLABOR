'use strict';
// Four targeted regression checks. Uses the repository's isolated DOM/Viewer
// harness, actual application source, actual 3Dmol parser, and local fixtures.
// No network requests or external storage mutations occur.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const [buildArg, complexArg, resultArg] = process.argv.slice(2);
if (!buildArg || !complexArg) {
  console.error('Usage: node docs/v0.1b.2/code-review-recheck.cjs <3Dmol-build.js> <3HS4.pdb> [results.json]');
  process.exit(2);
}
const repo = path.resolve(__dirname, '../..'), build = path.resolve(buildArg);
process.env.PROTEINLAB_HTML = path.join(repo, 'versions/v0.1b.2/index.html');
process.env.PROTEINLAB_3DMOL = build;
const {fresh, pair, read} = require(path.join(repo, 'tests/v0.1b.2/support.cjs'));
const complex = fs.readFileSync(path.resolve(complexArg), 'utf8');
const results = [];
let hashes;
async function paired() { const h = await fresh(); hashes = h.hashes; await pair(h); return h; }
function disabled(h, ...ids) { for (const id of ids) assert.equal(h.element(id).disabled, true, id + ' must be disabled'); }
function snapshot(h) { return read(h, '({wt:structureRecords.wt,mut:structureRecords.mut})'); }
async function check(name, run) {
  try { const evidence = await run(); results.push({name, status:'PASS', evidence}); }
  catch (error) { results.push({name, status:'FAIL', error:error.stack}); }
}
(async () => {
  await check('Regular PDB residue marking changes actual parsed atom styles', async () => {
    const h = await paired();
    await h.edit('hlResi', '2'); await h.fire('btnHighlight');
    const evidence = [];
    for (const side of ['wt', 'mut']) {
      const viewer = h.read(side === 'wt' ? 'vWT' : 'vMut');
      const atoms = viewer.selectedAtoms({chain:'A', resi:2});
      assert.ok(atoms.length > 0);
      assert.ok(atoms.every(atom => atom.style?.stick?.color === 'magenta'));
      assert.ok(atoms.every(atom => atom.style?.sphere?.color === 'magenta'));
      evidence.push({side, selectedAtoms:atoms.length, parserIcodes:[...new Set(atoms.map(atom => atom.icode))]});
    }
    return evidence;
  });
  await check('Style/color and early viewer failures preserve data and immediately disable unavailable exports', async () => {
    const evidence = [];
    for (const control of ['style','color']) {
      const h = await paired(), before = snapshot(h);
      h.read("vWT.addModel = () => { throw new Error('injected addModel failure'); }");
      await h.edit(control, control === 'style' ? 'line' : 'white', 'change');
      assert.deepEqual(snapshot(h), before);
      assert.equal(h.read('structureRendered.wt'), false);
      assert.equal(h.read('vWT.models.length'), 0);
      assert.match(h.element('modelStatusWT').textContent, /3D-Anzeige derzeit nicht verfügbar/);
      disabled(h, 'btnShotWT', 'btnOverlay', 'sync');
      evidence.push({control, rendered:false, pngDisabled:true, message:h.element('modelStatusWT').textContent});
    }
    const h = await paired(), before = snapshot(h);
    delete h.context.$3Dmol;
    await h.fire('style', 'change');
    assert.deepEqual(snapshot(h), before);
    assert.deepEqual(read(h, 'structureRendered'), {wt:false, mut:false});
    disabled(h, 'btnShotWT', 'btnShotMut', 'btnOverlay', 'sync');
    assert.match(h.element('viewerNotice').textContent, /3D ist derzeit nicht verfügbar/);
    evidence.push({control:'ensureViewers early failure', rendered:{wt:false, mut:false}, exportsDisabled:true});
    return evidence;
  });
  await check('Complex styling failure reports retained new validated data after import commit', async () => {
    const h = await paired();
    h.read("globalThis.originalStyle = vWT.setStyle; vWT.setStyle = function(selection, style) { if (selection.hetflag === false) throw new Error('injected complex style failure'); return originalStyle.call(this, selection, style); }");
    const request = h.fire('btnLoadComplex');
    assert.equal(h.requests.length, 1);
    h.requests[0].respond(complex);
    await request;
    assert.equal(h.read('structureRecords.wt.context'), 'complex');
    assert.equal(h.read('structureRecords.wt.source.id'), '3HS4');
    assert.equal(h.read('structureRecords.wt.text'), complex);
    assert.equal(h.read('structureRendered.wt'), false);
    assert.equal(h.read('vWT.models.length'), 0);
    const message = h.element('modelStatusWT').textContent;
    assert.match(message, /geprüft und übernommen/);
    assert.match(message, /3D-Darstellung ist fehlgeschlagen/);
    assert.doesNotMatch(message, /Referenzimport nicht übernommen|bisherige Strukturquelle bleibt/);
    disabled(h, 'btnShotWT', 'btnShotPocket', 'btnOverlay', 'sync');
    assert.equal(h.element('btnExitComplex').disabled, false);
    return {source:h.read('structureRecords.wt.source.name'), retainedAtoms:h.read('structureRecords.wt.inspection.atomCount'), rendered:false, message};
  });
  await check('Overlay rendering failure clears display flags and blocks PNG while preserving both source records', async () => {
    const h = await paired(), before = snapshot(h);
    h.read("globalThis.originalRender = vWT.render; vWT.render = function() { if (this.models.length === 2) throw new Error('injected overlay render failure'); return originalRender.call(this); }");
    await h.fire('btnOverlay');
    assert.deepEqual(snapshot(h), before);
    assert.equal(h.read('overlayActive'), false);
    assert.equal(h.read('structureRendered.wt'), false);
    assert.equal(h.read('vWT.models.length'), 0);
    disabled(h, 'btnShotWT', 'btnOverlay', 'sync');
    assert.equal(h.element('btnShotMut').disabled, false);
    const message = h.element('modelStatusWT').textContent;
    assert.match(message, /Anzeige ist fehlgeschlagen/);
    assert.match(message, /Strukturquellen bleiben/);
    return {overlayActive:false, rendered:false, pngDisabled:true, rightPngAvailable:true, message};
  });
  const report = {
    scope:'Four targeted V0.1b.2 code-review regressions; no full-suite or browser result',
    appSha256:hashes?.app, buildSha256:hashes?.build,
    complexSha256:crypto.createHash('sha256').update(complex).digest('hex'),
    tests:results
  };
  if (resultArg) fs.writeFileSync(path.resolve(resultArg), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if (results.some(result => result.status !== 'PASS')) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
