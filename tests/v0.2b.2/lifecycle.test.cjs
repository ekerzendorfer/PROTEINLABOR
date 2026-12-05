'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  freshFit, pairForFit, fitState, fitViewer, oracle, closeEnough, transformOracle,
  originalState, assertOriginalsUnchanged, overlayAtoms, overlayVisibleAtoms, modelSphereVertices,
  sideRecord, sideViewer, ids, atomKey, read, moveView, tick, sameView,
  fixtures, respond, startPair, completePair, load
} = require('./support.cjs');

const buttonIds = ['btnH94NFitFull', 'btnH94NFit94', 'h94nFitShow', 'btnShotH94NFit'];
const roleColors = ['#1d6e9d', '#bc4e1f'];

function assertOpen(h) {
  assert.equal(h.element('h94nFitPanel').hidden, false);
  assert.equal(h.element('btnFitH94N').getAttribute('aria-expanded'), 'true');
  assert.equal(h.call('h94nFitStateCurrent'), true);
  assert.equal(fitState(h).rendered, true);
  assert.ok(fitViewer(h));
  assert.equal(fitViewer(h).models.length, 2);
  assert.ok(buttonIds.every(id => !h.element(id).disabled));
  assert.equal(fitState(h).result.count, 257);
  closeEnough(fitState(h).result.rmsd, oracle().result.rmsdAngstrom);
  assert.match(h.element('h94nFitResult').textContent, /Cα-RMSD.*0,293.*257.*4–260/);
}

function assertClosed(h, formerViewer) {
  assert.equal(fitState(h), null);
  assert.equal(fitViewer(h), null);
  assert.equal(h.element('h94nFitPanel').hidden, true);
  assert.equal(h.element('btnFitH94N').getAttribute('aria-expanded'), 'false');
  assert.equal(h.element('h94nFitResult').textContent, '');
  assert.ok(buttonIds.every(id => h.element(id).disabled));
  if (formerViewer) {
    assert.equal(formerViewer.destroyed, true);
    assert.equal(formerViewer.calls.filter(call => call[0] === 'destroy').length, 1);
    assert.equal(formerViewer.models.length, 0, 'Closing releases the copied models.');
  }
}

function assertAllowed(h, show = 'both') {
  for (const [index, side] of ['wt', 'mut'].entries()) {
    const expected = show === 'both' || show === side ? Array.from(sideRecord(h, side).curated.allIndices).sort((a, b) => a - b) : [];
    assert.deepEqual(ids(overlayVisibleAtoms(h, index)), expected,
      'Model ' + index + ' exposes only the intended reviewed atoms for ' + show + '.');
  }
}

function verifyCopies(h) {
  const viewer = fitViewer(h);
  for (const [index, side] of ['wt', 'mut'].entries()) {
    const source = sideViewer(h, side).selectedAtoms({model: 0}), copied = overlayAtoms(h, index);
    assert.equal(copied.length, source.length);
    assert.notEqual(viewer.getModel(index), sideViewer(h, side).getModel(0));
    for (let i = 0; i < source.length; i++) {
      assert.notEqual(copied[i], source[i], 'The display uses independent atom objects.');
      assert.equal(atomKey(copied[i]), atomKey(source[i]));
      assert.equal(copied[i].index, source[i].index);
      for (const property of ['bonds', 'bondOrder', 'ss', 'ssbegin', 'ssend'])
        assert.deepEqual(copied[i][property], source[i][property], property + ' survives the rigid display transform.');
      const expected = index === 0 ? [source[i].x, source[i].y, source[i].z] : transformOracle(source[i]);
      for (const [axis, name] of ['x', 'y', 'z'].entries()) closeEnough(copied[i][name], expected[axis], 1e-8, side + ' ' + atomKey(source[i]) + ' ' + name);
    }
    assert.equal(viewer.getModel(index).getNumFrames(), 1, 'The transformed display is one frame, not an animation.');
  }
}

function verifyRoleSphereGeometry(h) {
  for (const [index, side] of ['wt', 'mut'].entries()) {
    const curated = sideRecord(h, side).curated;
    const residue = curated.residues.find(item => item.referencePosition === 94);
    const sphereIds = new Set([...residue.atomIndices, ...curated.ligandIndices, ...curated.zincIndices]);
    const atoms = overlayAtoms(h, index), expected = atoms.filter(atom => sphereIds.has(atom.index));
    const vertices = modelSphereVertices(fitViewer(h).getModel(index));
    const key = atom => [atom.x, atom.y, atom.z].map(value => value.toFixed(3)).join('|');
    assert.deepEqual([...new Set(vertices.map(key))].sort(), [...new Set(expected.map(key))].sort(),
      'Real sphere geometry contains only residue 94, the selected AZM and the selected zinc.');
    for (const atom of expected) {
      const color = atom.elem.toUpperCase() === 'ZN' ? '#7c3aed' : atom.elem === 'C' ? roleColors[index] : null;
      if (!color) continue;
      const rgb = [1, 3, 5].map(start => parseInt(color.slice(start, start + 2), 16) / 255);
      const drawn = vertices.filter(vertex => Math.hypot(vertex.x - atom.x, vertex.y - atom.y, vertex.z - atom.z) < 0.0001);
      assert.equal(drawn.length, 4);
      assert.ok(drawn.every(vertex => vertex.rgb.every((channel, i) => Math.abs(channel - rgb[i]) < 0.000001)),
        atomKey(atom) + ' has the intended role or zinc color in generated geometry.');
    }
  }
}

test('fitting opens only on request in its own viewer and preserves original records, models, cameras, clipping and coupling', async () => {
  const h = await freshFit();
  assertClosed(h);
  assert.equal(h.viewers.length, 0);
  assert.equal(h.element('btnFitH94N').disabled, true);
  assert.throws(() => h.call('openH94NFit'), /Strukturvergleich|Vergleichspaar|Paar/);
  assert.equal(h.requests.length, 0);
  await pairForFit(h);
  await h.fire('btnShowH94N94');
  await h.edit('sync', 'wt_to_mut', 'change');
  moveView(sideViewer(h, 'wt'));
  tick(h);
  const before = originalState(h), previousViewers = h.viewers.length;
  await h.fire('btnFitH94N');
  assertOpen(h);
  assert.equal(h.viewers.length, previousViewers + 1);
  assert.equal(fitState(h).wtRecord, sideRecord(h, 'wt'));
  assert.equal(fitState(h).mutRecord, sideRecord(h, 'mut'));
  assert.equal(fitState(h).mode, 'full');
  assert.equal(fitState(h).show, 'both');
  assertOriginalsUnchanged(h, before);
  const overlay = fitViewer(h), fittedCamera = moveView(overlay);
  tick(h);
  sameView(overlay.getView(), fittedCamera, 'Original-view coupling never drives the fitted overlay.');
  assertOriginalsUnchanged(h, before);
});

test('both display models are independent rigid copies with unchanged chemistry and only curated atoms in real CPU geometry', async () => {
  const h = await freshFit();
  await pairForFit(h, {notes: false});
  const before = originalState(h);
  await h.fire('btnFitH94N');
  assertOpen(h);
  verifyCopies(h);
  assertAllowed(h);
  verifyRoleSphereGeometry(h);
  const viewer = fitViewer(h), models = [...viewer.models], result = fitState(h).result;
  await h.fire('btnH94NFit94');
  assert.equal(fitState(h).mode, 'site');
  const zoom = viewer.calls.filter(call => call[0] === 'zoomTo').at(-1)[1];
  for (const [index, side] of ['wt', 'mut'].entries()) {
    const curated = sideRecord(h, side).curated, residue = curated.residues.find(item => item.referencePosition === 94);
    const expected = [...residue.atomIndices, ...curated.ligandIndices, ...curated.zincIndices].sort((a, b) => a - b);
    assert.deepEqual(ids(viewer.getModel(index).selectedAtoms(zoom)), expected, 'The local fit is explicit for each model, without an extra Zn or AZM.');
  }
  verifyRoleSphereGeometry(h);
  const camera = moveView(viewer);
  for (const show of ['wt', 'mut', 'both']) {
    await h.edit('h94nFitShow', show, 'change');
    assert.equal(fitState(h).show, show);
    assertAllowed(h, show);
    sameView(viewer.getView(), camera, 'Source visibility preserves the selected orientation and zoom.');
    assert.equal(fitState(h).result, result);
    viewer.models.forEach((model, index) => assert.equal(model, models[index], 'View controls must not reparse or transform a model again.'));
  }
  await h.fire('btnH94NFitFull');
  assert.equal(fitState(h).mode, 'full');
  assert.equal(fitState(h).result, result);
  assertAllowed(h);
  verifyCopies(h);
  assertOriginalsUnchanged(h, before);
});

test('navigation preserves the fitted view; PNG uses its annotated canvas; close destroys it and reopening starts from original coordinates', async () => {
  const h = await freshFit();
  await pairForFit(h);
  const before = originalState(h);
  await h.fire('btnFitH94N');
  await h.fire('btnH94NFit94');
  await h.edit('h94nFitShow', 'mut', 'change');
  const viewer = fitViewer(h), state = fitState(h), models = [...viewer.models], camera = moveView(viewer);
  const builds = viewer.calls.filter(call => call[0] === 'addModel').length;
  await h.fire('navSequence');
  assert.equal(fitViewer(h), viewer);
  assert.ok(buttonIds.every(id => h.element(id).disabled), 'Hidden view actions cannot export or manipulate an unseen fit.');
  await h.fire('navFunction');
  await h.fire('navComparison');
  assertOpen(h);
  assert.equal(fitViewer(h), viewer);
  assert.equal(fitState(h), state);
  assert.equal(state.mode, 'site');
  assert.equal(state.show, 'mut');
  sameView(viewer.getView(), camera);
  assert.equal(viewer.calls.filter(call => call[0] === 'addModel').length, builds);
  viewer.models.forEach((model, index) => assert.equal(model, models[index]));
  assert.ok(viewer.labels.some(label => /257/.test(label.text) && /RMSD/.test(label.text)), 'The fitted PNG has a numerical-method legend inside the viewer.');
  assert.ok(viewer.labels.some(label => /Nur 2H4N.*ASN94/.test(label.text)));
  const previousDownloads = h.downloads.length;
  viewer.pngURI = () => 'data:image/png;base64,UkVWSUVXRUQtT1ZFUkxBWQ==';
  await h.fire('btnShotH94NFit');
  assert.equal(h.downloads.length, previousDownloads + 1);
  assert.equal(h.downloads.at(-1).href, 'data:image/png;base64,UkVWSUVXRUQtT1ZFUkxBWQ==');
  assert.match(h.downloads.at(-1).name, /CA2.*H94N.*\.png$/i);
  assertOriginalsUnchanged(h, before);
  await h.fire('btnCloseH94NFit');
  assertClosed(h, viewer);
  assert.equal(h.context.document.activeElement, h.element('btnFitH94N'));
  assertOriginalsUnchanged(h, before);
  await h.fire('btnFitH94N');
  assertOpen(h);
  assert.notEqual(fitViewer(h), viewer);
  assert.equal(fitState(h).mode, 'full');
  assert.equal(fitState(h).show, 'both');
  verifyCopies(h);
  assertOriginalsUnchanged(h, before);
});

test('source commits and resets close obsolete fitted viewers, while a failed pair download preserves a valid overlay', async t => {
  const source = fixtures();
  for (const name of ['new curated pair', 'manual right import', 'independent complex', 'workspace reset']) await t.test(name, async () => {
    const h = await freshFit();
    await pairForFit(h, {notes: false});
    await h.fire('btnFitH94N');
    const viewer = fitViewer(h);
    if (name === 'new curated pair') await completePair(h);
    else if (name === 'manual right import') await load(h, 'mut', 'manual-apde.pdb', require('../v0.1b.2/fixtures.cjs').fixtures.apdePdb);
    else if (name === 'independent complex') {
      const pending = h.fire('btnLoadComplex');
      respond(h.requests.at(-1), source['3HS4']);
      await pending;
    } else await h.fire('btnResetAll');
    assertClosed(h, viewer);
    const count = h.downloads.length;
    await h.fire('btnShotH94NFit');
    assert.equal(h.downloads.length, count);
  });
  const h = await freshFit();
  await pairForFit(h);
  await h.fire('btnFitH94N');
  const before = originalState(h), viewer = fitViewer(h), state = fitState(h), camera = moveView(viewer);
  const loading = await startPair(h);
  respond(loading.wt, source['3HS4']);
  respond(loading.h94n, source['2H4N'], {status: 503});
  await loading.pending;
  assert.equal(fitViewer(h), viewer);
  assert.equal(fitState(h), state);
  sameView(viewer.getView(), camera);
  assertOpen(h);
  assertOriginalsUnchanged(h, before);
});

test('overlay creation, coordinate transfer and rendering failures retain the numerical result and all original work', async t => {
  for (const fault of ['viewer creation', 'empty coordinate result', 'rendering']) await t.test(fault, async () => {
    const h = await freshFit();
    await pairForFit(h);
    const before = originalState(h), create = h.context.$3Dmol.createViewer;
    let failedViewer;
    h.context.$3Dmol.createViewer = (container, ...args) => {
      if (container.id !== 'viewerH94NFit') return create(container, ...args);
      if (fault === 'viewer creation') throw Error('TEST_FIT_WEBGL_UNAVAILABLE');
      const viewer = failedViewer = create(container, ...args);
      if (fault === 'rendering') viewer.render = () => {throw Error('TEST_FIT_RENDER_FAILURE');};
      if (fault === 'empty coordinate result') {
        const addModel = viewer.addModel;
        viewer.addModel = function(...values) {
          const model = addModel.apply(this, values);
          if (this.models.length === 2) model.setCoordinates = () => [];
          return model;
        };
      }
      return viewer;
    };
    await h.fire('btnFitH94N');
    assert.equal(h.element('h94nFitPanel').hidden, false);
    assert.equal(fitViewer(h), null);
    assert.equal(fitState(h).rendered, false);
    closeEnough(fitState(h).result.rmsd, oracle().result.rmsdAngstrom);
    assert.match(h.element('h94nFitResult').textContent, /Cα-RMSD.*0,293.*257/);
    assert.match(h.element('h94nFitStatus').textContent, /berechnet.*3D.*nicht verfügbar/);
    assert.ok(buttonIds.every(id => h.element(id).disabled));
    assert.equal(h.element('btnFitH94N').disabled, false, 'A failed display leaves an explicit retry available.');
    if (failedViewer) assert.equal(failedViewer.destroyed, true);
    assertOriginalsUnchanged(h, before);
    h.context.$3Dmol.createViewer = create;
    await h.fire('btnFitH94N');
    assertOpen(h);
    verifyCopies(h);
    assertOriginalsUnchanged(h, before);
  });
});
