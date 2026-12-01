'use strict';

// Regression of the author-reported disappearing follower view. These tests
// execute the application's UI handlers and the pinned 3Dmol 3.0.0 camera and
// fit methods. Only show()/WebGL drawing is stubbed; this is not a pixel test.
const assert = require('node:assert/strict');
const test = require('node:test');
const {fresh, pair, load, fixtures} = require('./support.cjs');

function close(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < 1e-8, `${message}: ${actual} != ${expected}`);
}
function closeArray(actual, expected, message) {
  assert.equal(actual.length, expected.length, message);
  actual.forEach((value, i) => close(value, expected[i], `${message}[${i}]`));
}
function recurring(h) { return [...h.timers.values()].filter(timer => timer.repeat); }
function tick(h) { for (const timer of recurring(h)) timer.fn(); }
function coordinates(viewer) { return viewer.selectedAtoms({}).map(({x,y,z}) => [x,y,z]); }

async function cameraPair() {
  const h = await fresh();
  const create = h.context.$3Dmol.createViewer;
  const real = h.library.GLViewer.prototype;
  h.context.$3Dmol.createViewer = container => {
    const viewer = create(container);
    viewer.config = {};
    viewer.CAMERA_Z = container.id === 'viewerWT' ? 150 : 300;
    viewer.camera = {fov: 20};
    viewer.modelGroup = {position: new h.library.Vector3(0,0,0)};
    viewer.rotationGroup = {
      position: new h.library.Vector3(0,0,0),
      quaternion: new h.library.Quaternion(0,0,0,1)
    };
    viewer.show = () => { viewer.calls.push(['show']); };
    viewer.getAtomsFromSel = selection => viewer.selectedAtoms(selection);
    for (const name of ['getView','setView','zoomTo','zoom','adjustZoomToLimits',
      'getPerceivedDistance','setPerceivedDistance','getSlab','setSlab']) {
      assert.equal(typeof real[name], 'function', `Pinned 3Dmol method ${name}`);
      viewer[name] = real[name];
    }
    return viewer;
  };
  await pair(h);
  return h;
}

test.before(async () => {
  const h = await fresh();
  console.log('b.2 camera sources:', JSON.stringify(h.hashes));
});

test('real pinned camera API proves full-view copying loses the translated fixture centre', async () => {
  const h = await cameraPair(), left = h.read('vWT'), right = h.read('vMut');
  const original = right.getView(), source = left.getView();
  close(original[0] - source[0], -100, 'fixture centres differ by 100 Angstrom');
  right.setView(source);
  close(right.getView()[0] - original[0], 100, 'legacy assignment moves follower off centre');
  // This is a positive control documenting the old defect, not an expectation
  // that the application should continue using that assignment.
});

for (const mode of ['wt_to_mut', 'mut_to_wt']) {
  test(`${mode}: rotation and relative zoom preserve the follower's own fitted centre`, async () => {
    const h = await cameraPair();
    const source = h.read(mode === 'wt_to_mut' ? 'vWT' : 'vMut');
    const target = h.read(mode === 'wt_to_mut' ? 'vMut' : 'vWT');
    const atoms = coordinates(target);
    await h.edit('sync', mode, 'change');
    const targetInitial = target.getView(), targetDistance = target.getPerceivedDistance();
    const targetSlab = target.getSlab();
    const sourceDistance = source.getPerceivedDistance();
    assert.equal(recurring(h).length, 1);
    const moved = source.getView();
    moved.splice(4,4,0,Math.sin(Math.PI/8),0,Math.cos(Math.PI/8));
    source.setView(moved);
    source.zoom(2);
    tick(h);
    closeArray(target.getView().slice(0,3), targetInitial.slice(0,3), 'own centre retained');
    closeArray(target.getView().slice(4,8), source.getView().slice(4,8), 'rotation follows');
    close(target.getPerceivedDistance(), targetDistance / 2, 'twofold relative zoom');
    close(source.getPerceivedDistance(), sourceDistance / 2, 'source is not rewritten');
    assert.deepEqual(coordinates(target), atoms, 'raw atomic coordinates stay unchanged');
    assert.deepEqual(target.getSlab(), targetSlab, 'target keeps its own fitted clipping range');
    source.zoom(0.25);
    tick(h);
    close(target.getPerceivedDistance(), targetDistance * 2, 'zooming out uses the original baseline');
    closeArray(target.getView().slice(0,3), targetInitial.slice(0,3), 'centre survives zoom out');
  });
}

test('differently sized structures retain their individual zoom scale', async () => {
  const h = await cameraPair();
  const larger = fixtures.apdePdb.split('\n').map(line => {
    if (!/^(ATOM  |HETATM)/.test(line)) return line;
    return line.slice(0,30) + [30,38,46]
      .map(start => (Number(line.slice(start,start+8))*3).toFixed(3).padStart(8))
      .join('') + line.slice(54);
  }).join('\n');
  await load(h, 'mut', 'three-times-size.pdb', larger);
  const left = h.read('vWT'), right = h.read('vMut');
  await h.edit('sync', 'wt_to_mut', 'change');
  const leftDistance = left.getPerceivedDistance(), rightDistance = right.getPerceivedDistance();
  assert.ok(rightDistance > leftDistance * 2, 'fixture has materially different fitted size');
  const rightCentre = right.getView().slice(0,3);
  left.zoom(2); tick(h);
  close(right.getPerceivedDistance(), rightDistance/2, 'larger target also doubles its apparent size');
  close(left.getPerceivedDistance(), leftDistance/2, 'source retains its own scale');
  closeArray(right.getView().slice(0,3), rightCentre, 'large target remains centred');
});

test('activation repairs an off-centre view and coupling off preserves the current views', async () => {
  const h = await cameraPair(), left = h.read('vWT'), right = h.read('vMut');
  const centered = right.getView().slice(0,3);
  right.setView(left.getView());
  await h.edit('sync', 'wt_to_mut', 'change');
  tick(h);
  closeArray(right.getView().slice(0,3), centered, 'activation fits each structure independently');
  const before = [left.getView(), right.getView()];
  await h.edit('sync', 'off', 'change');
  assert.equal(recurring(h).length, 0);
  assert.deepEqual([left.getView(), right.getView()], before, 'off does not reset or move views');
  left.zoom(2);
  tick(h);
  closeArray(right.getView(), before[1], 'off leaves the other side independently operable');
});

test('changing the driving side refits safely and keeps exactly one live interval', async () => {
  const h = await cameraPair(), left = h.read('vWT'), right = h.read('vMut');
  await h.edit('sync', 'wt_to_mut', 'change');
  left.zoom(2); tick(h);
  await h.edit('sync', 'mut_to_wt', 'change');
  assert.equal(recurring(h).length, 1);
  const leftCentre = left.getView().slice(0,3), leftDistance = left.getPerceivedDistance();
  right.zoom(1.5); tick(h);
  closeArray(left.getView().slice(0,3), leftCentre, 'reverse follower keeps its centre');
  close(left.getPerceivedDistance(), leftDistance/1.5, 'reverse zoom follows the new source');
});

test('raw overlay stops coupling and enabling coupling restores two separately fitted models', async () => {
  const h = await cameraPair();
  await h.edit('sync', 'wt_to_mut', 'change');
  await h.fire('btnOverlay');
  assert.equal(h.element('sync').value, 'off');
  assert.equal(recurring(h).length, 0);
  assert.equal(h.read('vWT').getNumModels(), 2);
  await h.edit('sync', 'mut_to_wt', 'change');
  assert.equal(h.read('overlayActive'), false);
  assert.equal(h.read('vWT').getNumModels(), 1);
  assert.equal(h.read('vMut').getNumModels(), 1);
  assert.equal(recurring(h).length, 1);
  tick(h);
  close(h.read('vMut').getView()[0] - h.read('vWT').getView()[0], -100, 'separate centred coordinates');
});

test('swapping, replacement import and CA2 restart cancel the old camera interval', async () => {
  for (const action of ['swap','replace','defaults']) {
    const h = await cameraPair();
    await h.edit('sync', 'wt_to_mut', 'change');
    assert.equal(recurring(h).length, 1);
    if (action === 'swap') await h.fire('btnSwapWTMut');
    if (action === 'replace') await load(h, 'mut', 'replacement.pdb', fixtures.apdePdb);
    if (action === 'defaults') await h.fire('btnLoadDefaults');
    assert.equal(h.element('sync').value, 'off', action);
    assert.equal(recurring(h).length, 0, action);
  }
});

test('an invalid source camera cannot poison the follower or silently keep coupling active', async () => {
  for (const invalid of ['view','distance']) {
    const h = await cameraPair(), source = h.read('vWT'), target = h.read('vMut');
    await h.edit('sync', 'wt_to_mut', 'change');
    tick(h);
    const valid = target.getView();
    if (invalid === 'view') source.getView = () => [0,0,0,0,NaN,0,0,1];
    else source.getPerceivedDistance = () => NaN;
    tick(h);
    closeArray(target.getView(), valid, 'last valid follower view retained');
    assert.equal(h.element('sync').value, 'off', 'invalid camera stops coupling');
    assert.equal(recurring(h).length, 0);
    assert.ok(target.getView().every(Number.isFinite));
  }
});
