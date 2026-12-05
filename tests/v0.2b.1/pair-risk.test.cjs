'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  freshH94N, fixtures, clone, ids, sha256,
  respond, startPair, completePair, sequenceState, sceneState, assertSceneUnchanged,
  sideViewer, sideRecord, expectedGroups, assertCuratedSelection, assertSphereGeometry,
  sphereVertices, loadedFixture, pairVisible, referenceVisible, load,
  enterNotes, inspectCounts, read, geometrySnapshot, tick, sameView, moveView
} = require('./support.cjs');

async function forceClick(h, id) {
  const element = h.element(id);
  for (const listener of element.listeners.get('click') || [])
    await listener({type: 'click', target: element, currentTarget: element, preventDefault() {}});
}

async function ownWork(h) {
  await pairVisible(h);
  await h.fire('navFunction');
  await h.fire('btnCA2Guide');
  await enterNotes(h);
  await h.fire('navComparison');
}

function assertPairReady(h) {
  assert.equal(sideRecord(h, 'wt').curated.entry, '3HS4');
  assert.equal(sideRecord(h, 'mut').curated.entry, '2H4N');
  assert.deepEqual(read(h, 'structureRendered'), {wt: true, mut: true});
  assert.equal(h.element('viewerWT').parentElement.id, 'viewerWTHome');
  assert.equal(h.element('btnShowH94N94').disabled, false);
  assert.equal(h.element('sync').disabled, false);
}

test('the immutable prepared pair commits together and preserves independent sequence work and learning notes', async () => {
  const source = fixtures(), h = await freshH94N();
  assert.equal(h.requests.length, 0, 'Startup does not fetch a reference pair.');
  assert.equal(Boolean(h.element('manualStructureSources').open), false);
  assert.deepEqual(read(h, 'H94N_MANIFEST'), source.manifest, 'The embedded manifest matches the independently curated data.');
  for (const key of ['wt', 'h94n']) {
    const spec = source.manifest.structures[key];
    assert.equal(sha256(source[spec.pdbId]), spec.sha256);
    assert.equal(Buffer.byteLength(source[spec.pdbId]), spec.bytes);
  }
  await ownWork(h);
  const before = sceneState(h), sequences = sequenceState(h);
  const loading = await startPair(h);
  for (const request of loading.requests) assert.match(String(request.url), /^https:\/\/raw\.githubusercontent\.com\/ekerzendorfer\/PROTEINLABOR\/[a-f0-9]{40}\/data\/ca2-h94n-v1\/(3HS4|2H4N)\.pdb$/);
  respond(loading.wt, source['3HS4']);
  await Promise.resolve();
  assertSceneUnchanged(h, before);
  respond(loading.h94n, source['2H4N']);
  await loading.pending;
  assertPairReady(h);
  assert.deepEqual(sequenceState(h), sequences, 'The prepared example never replaces the user\'s ACDE/APDE sequences or notes.');
  for (const [side, entry] of [['wt', '3HS4'], ['mut', '2H4N']]) {
    const record = sideRecord(h, side), suffix = side === 'wt' ? 'WT' : 'Mut';
    assert.equal(record.text, source[entry], 'The complete original PDB source is retained.');
    assert.equal(record.context, 'comparison');
    assert.equal(record.selectedChain, 0);
    assert.equal(h.element('chain' + suffix).disabled, true, 'The reviewed chain cannot be changed through the general selector.');
    assert.match(h.element('modelData' + suffix).textContent, new RegExp(entry));
    assert.match(h.element('modelData' + suffix).textContent, /P00918|Referenz/);
    assert.notEqual(h.element('modelData' + suffix).dataset.assignment, 'exact', 'A curated reference is not an exact match to the unrelated user sequence.');
    assertCuratedSelection(h, side);
  }
});

test('failed source downloads, changed bytes and unavailable integrity checking preserve a previous complex scene', async () => {
  const source = fixtures(), h = await freshH94N();
  await ownWork(h);
  const viewer = await referenceVisible(h);
  await h.edit('proteinFade', '45');
  await h.edit('referencePos', '94');
  await h.fire('btnMapReference');
  moveView(viewer);
  await h.fire('navComparison');
  for (const scenario of ['left-http', 'right-http', 'changed-bytes']) {
    const before = sceneState(h), sequences = sequenceState(h);
    const loading = await startPair(h);
    respond(loading.wt, source['3HS4'], {status: scenario === 'left-http' ? 503 : 200});
    respond(loading.h94n, source['2H4N'] + (scenario === 'changed-bytes' ? '\n' : ''), {status: scenario === 'right-http' ? 404 : 200});
    await loading.pending;
    assertSceneUnchanged(h, before);
    assert.deepEqual(sequenceState(h), sequences);
    assert.equal(h.read('inComplexContext()'), true);
    assert.ok(h.element('h94nPairStatus').textContent.trim(), 'The failed import gives a visible explanation.');
  }
  const before = sceneState(h), sequences = sequenceState(h), first = h.requests.length;
  delete h.context.crypto;
  const pending = h.fire('btnLoadH94NPair');
  await Promise.resolve();
  await Promise.resolve();
  for (const request of h.requests.slice(first)) respond(request, String(request.url).endsWith('/3HS4.pdb') ? source['3HS4'] : source['2H4N']);
  await pending;
  assertSceneUnchanged(h, before);
  assert.deepEqual(sequenceState(h), sequences);
  assert.match(h.element('h94nPairStatus').textContent, /Hash|SHA|Integrität|Prüfsumme|Krypt|crypto|sicher|Browser/i);
});

test('the pure curator verifies the true H94N sequence and the skipped author number without weakening generic sequence assignment', async () => {
  const source = fixtures(), h = await freshH94N({geometry: false});
  for (const [key, entry, role, count, residueName] of [
    ['wt', '3HS4', 'reference', 2049, 'HIS'],
    ['h94n', '2H4N', 'H94N', 2046, 'ASN']
  ]) {
    const loaded = loadedFixture(h, entry);
    const result = h.call('validateCuratedStructure', loaded, clone(source.manifest.structures[key]), role);
    const curated = result.curated;
    assert.equal(curated.entry, entry);
    assert.equal(curated.role, role);
    assert.equal(curated.proteinIndices.length, count);
    assert.equal(curated.allIndices.length, count + 14);
    assert.equal(curated.residues.length, 257);
    for (const [referencePosition, resi] of [[4, 4], [94, 94], [125, 125], [126, 127], [260, 261]]) {
      const match = curated.residues.filter(residue => residue.referencePosition === referencePosition);
      assert.equal(match.length, 1, entry + ' has one mapped residue for position ' + referencePosition);
      assert.equal(match[0].resi, resi);
      assert.equal(match[0].icode, '');
      assert.ok(match[0].atomIndices.length > 0);
      if (referencePosition === 94) assert.equal(match[0].resn, residueName);
    }
    assert.ok(!curated.residues.some(residue => residue.referencePosition < 4 || residue.resi === 126));
    assert.equal(h.call('assessStructure', loaded.inspection, source.manifest.reference.sequence, 0).status, 'unmatched');
  }
  const mutate = change => {
    const text = source['2H4N'].split('\n').map(change).filter(line => line !== null).join('\n');
    return {text, format: 'pdb', source: {type: 'pdb', name: 'RCSB/PDB 2H4N', id: '2H4N'}, inspection: h.call('inspectStructureText', text, 'pdb')};
  };
  const isResidue = (line, resi) => /^(ATOM  |HETATM)/.test(line) && line.slice(21, 22) === 'A' && Number(line.slice(22, 26)) === resi;
  const cases = [
    ['wrong residue at 94', line => isResidue(line, 94) && line.startsWith('ATOM  ') ? line.slice(0, 17) + 'HIS' + line.slice(20) : line],
    ['wrong author mapping at 126', line => isResidue(line, 127) && line.startsWith('ATOM  ') ? line.slice(0, 22) + ' 126' + line.slice(26) : line],
    ['missing catalytic zinc while the extra zinc remains', line => isResidue(line, 262) && line.slice(17, 20).trim() === 'ZN' ? null : line]
  ];
  for (const [name, change] of cases) assert.throws(() => h.call('validateCuratedStructure', mutate(change), clone(source.manifest.structures.h94n), 'H94N'), undefined, name);
  assert.equal(h.viewers.length, 0, 'Pure curation does not create or alter a scene.');
  assert.equal(h.requests.length, 0);
});

test('actual geometry excludes extra components; reviewed residue 94 and local cameras survive style and color changes', async () => {
  const h = await freshH94N();
  await h.edit('protein', '');
  assert.equal(h.read('baseRecord'), null, 'The example can start without a verified user sequence.');
  await h.fire('navComparison');
  await completePair(h);
  const sequences = sequenceState(h);
  for (const style of ['cartoon', 'stick', 'sphere', 'line']) {
    await h.edit('style', style, 'change');
    for (const side of ['wt', 'mut']) {
      assertCuratedSelection(h, side);
      assert.ok(geometrySnapshot(sideViewer(h, side).getModel(0).renderedMolObj).vertices > 0);
      if (style === 'sphere') assertSphereGeometry(h, side);
    }
  }
  await h.fire('btnShowH94N94');
  for (const side of ['wt', 'mut']) {
    const viewer = sideViewer(h, side), curated = sideRecord(h, side).curated;
    const residue = curated.residues.find(value => value.referencePosition === 94);
    const expectedName = side === 'wt' ? 'HIS' : 'ASN';
    const selected = viewer.selectedAtoms({model: 0, index: residue.atomIndices});
    assert.equal(selected.length, side === 'wt' ? 10 : 8);
    assert.ok(selected.every(atom => atom.chain === 'A' && atom.resi === 94 && atom.resn === expectedName));
    const green = viewer.selectedAtoms({model: 0}).filter(atom => Object.values(atom.style || {}).some(style => style.color === '#65a30d'));
    assert.deepEqual(ids(green), ids(selected), 'Only the reviewed HIS94/ASN94 atoms are highlighted.');
    const zoom = viewer.calls.filter(call => call[0] === 'zoomTo').at(-1)[1];
    assert.deepEqual(ids(viewer.selectedAtoms(zoom)), [...residue.atomIndices, ...curated.ligandIndices, ...curated.zincIndices].sort((a, b) => a - b));
    const vertices = sphereVertices(viewer), expectedColor = [0x65, 0xa3, 0x0d].map(value => value / 255);
    for (const atom of selected) {
      const drawn = vertices.filter(vertex => Math.hypot(vertex.x - atom.x, vertex.y - atom.y, vertex.z - atom.z) < 0.0001);
      assert.equal(drawn.length, 4, 'A highlighted atom has actual sphere geometry.');
      assert.ok(drawn.every(vertex => vertex.rgb.every((value, i) => Math.abs(value - expectedColor[i]) < 0.000001)));
    }
    assertCuratedSelection(h, side);
  }
  const localViews = Object.fromEntries(['wt', 'mut'].map(side => [side, moveView(sideViewer(h, side))]));
  for (const [id, value] of [['style', 'sphere'], ['color', 'white']]) {
    await h.edit(id, value, 'change');
    for (const side of ['wt', 'mut']) {
      const viewer = sideViewer(h, side), residue = sideRecord(h, side).curated.residues.find(item => item.referencePosition === 94);
      sameView(viewer.getView(), localViews[side], 'A ' + id + ' change retains the rotated local view of ' + side + '.');
      const green = viewer.selectedAtoms({model: 0}).filter(atom => Object.values(atom.style || {}).some(style => style.color === '#65a30d'));
      assert.deepEqual(ids(green), Array.from(residue.atomIndices).sort((a, b) => a - b));
      assertCuratedSelection(h, side);
    }
  }
  await h.fire('btnH94NFull');
  for (const side of ['wt', 'mut']) {
    const viewer = sideViewer(h, side);
    assertCuratedSelection(h, side);
    assert.ok(!viewer.selectedAtoms({}).some(atom => Object.values(atom.style || {}).some(style => style.color === '#65a30d')));
    const zoom = viewer.calls.filter(call => call[0] === 'zoomTo').at(-1)[1];
    assert.deepEqual(ids(viewer.selectedAtoms(zoom)), ids(expectedGroups(h, side).allowed));
  }
  assert.deepEqual(sequenceState(h), sequences);
});

test('camera coupling uses the curated fit, navigation preserves it, and overlay, swap and chain changes are guarded', async () => {
  const h = await freshH94N();
  await ownWork(h);
  await completePair(h);
  for (const mode of ['wt_to_mut', 'mut_to_wt']) {
    await h.edit('sync', mode, 'change');
    for (const side of ['wt', 'mut']) {
      const viewer = sideViewer(h, side), zoom = viewer.calls.filter(call => call[0] === 'zoomTo').at(-1)[1];
      assert.deepEqual(ids(viewer.selectedAtoms(zoom)), ids(expectedGroups(h, side).allowed), 'Coupling never fits excluded atoms.');
    }
    const source = sideViewer(h, mode === 'wt_to_mut' ? 'wt' : 'mut');
    const target = sideViewer(h, mode === 'wt_to_mut' ? 'mut' : 'wt');
    const centre = target.getView().slice(0, 3), camera = moveView(source);
    tick(h);
    const paired = target.getView();
    assert.deepEqual(paired.slice(0, 3), centre, 'The second structure keeps its own centre.');
    assert.deepEqual(paired.slice(4), camera.slice(4));
    assert.ok(paired.every(Number.isFinite) && target.getPerceivedDistance() > 0);
  }
  const beforeNavigation = sceneState(h);
  await h.fire('navSequence');
  tick(h);
  await h.fire('navFunction');
  tick(h);
  await h.fire('navComparison');
  assertSceneUnchanged(h, beforeNavigation, {counts: false});
  const afterCounts = inspectCounts(h);
  for (const [index, counts] of afterCounts.entries()) for (const key of ['addModel', 'render', 'zoomTo'])
    assert.equal(counts[key], beforeNavigation.counts[index][key], 'Navigation preserves ' + key + '.');
  assert.equal(h.element('btnOverlay').disabled, true);
  assert.equal(h.element('btnSwapWTMut').disabled, true);
  const beforeGuard = sceneState(h), sequences = sequenceState(h);
  await forceClick(h, 'btnOverlay');
  assert.throws(() => h.call('swapVariants'), /kurati|Referenz|Vergleich|vorbereitet/i);
  for (const side of ['wt', 'mut']) {
    const suffix = side === 'wt' ? 'WT' : 'Mut', element = h.element('chain' + suffix), value = element.value;
    element.value = '';
    h.call('chooseChain', side);
    element.value = value;
    assert.equal(sideRecord(h, side).selectedChain, 0);
  }
  assertSceneUnchanged(h, beforeGuard);
  assert.deepEqual(sequenceState(h), sequences);
  await load(h, 'mut', 'manual-apde.pdb', require('../v0.1b.2/fixtures.cjs').fixtures.apdePdb);
  assert.equal(sideRecord(h, 'wt').curated.entry, '3HS4');
  assert.equal(sideRecord(h, 'mut').curated, undefined);
  assert.equal(h.element('btnShowH94N94').disabled, true, 'A mixed pair is not presented as the prepared pair.');
  assert.equal(h.element('btnOverlay').disabled, true, 'A remaining curated record still protects against raw overlay.');
  assert.equal(h.element('btnSwapWTMut').disabled, true);
});

test('late pair responses cannot override a reset, new input, manual import or independent complex load', async t => {
  const source = fixtures();
  const actions = [
    ['reset', async h => {await h.fire('btnResetAll');}],
    ['new structure input', async h => {await h.edit('pdbMut', '1ABC');}],
    ['new sequence input', async h => {await h.edit('protein', 'ACDF');}],
    ['manual structure import', async h => {await load(h, 'wt', 'new-acde.pdb', require('../v0.1b.2/fixtures.cjs').fixtures.acdePdb);}],
    ['independent complex load', async h => {
      const pending = h.fire('btnLoadComplex');
      respond(h.requests.at(-1), source['3HS4']);
      await pending;
    }]
  ];
  for (const [name, action] of actions) await t.test(name, async () => {
    const h = await freshH94N();
    await pairVisible(h);
    const loading = await startPair(h);
    await action(h);
    const before = sceneState(h), sequences = sequenceState(h), focus = h.context.document.activeElement;
    respond(loading.wt, source['3HS4']);
    respond(loading.h94n, source['2H4N']);
    await loading.pending;
    assertSceneUnchanged(h, before);
    assert.deepEqual(sequenceState(h), sequences);
    assert.equal(h.context.document.activeElement, focus);
  });
});

test('the newest request wins in both directions, including when a newer pair request fails', async () => {
  const source = fixtures(), h = await freshH94N();
  await pairVisible(h);
  const older = await startPair(h), newer = await startPair(h, {direct: true});
  respond(newer.h94n, source['2H4N']);
  respond(newer.wt, source['3HS4']);
  await newer.pending;
  const committed = sceneState(h);
  respond(older.wt, source['3HS4']);
  respond(older.h94n, source['2H4N']);
  await older.pending;
  assertSceneUnchanged(h, committed);
  const oldest = await startPair(h), failed = await startPair(h, {direct: true});
  respond(failed.wt, source['3HS4']);
  respond(failed.h94n, source['2H4N'], {status: 503});
  await failed.pending;
  respond(oldest.wt, source['3HS4']);
  respond(oldest.h94n, source['2H4N']);
  await oldest.pending;
  assertSceneUnchanged(h, committed);

  await h.edit('pdbWT', '3HS4');
  const oldManual = h.fire('btnLoadWT'), manualRequest = h.requests.at(-1);
  await completePair(h);
  const newerPair = sceneState(h);
  respond(manualRequest, source['3HS4']);
  await oldManual;
  assertSceneUnchanged(h, newerPair);
});

test('hidden completion preserves navigation and defers both viewers; one unavailable viewer never becomes a fully visible pair', async () => {
  const source = fixtures(), hidden = await freshH94N();
  await hidden.fire('navComparison');
  const loading = await startPair(hidden);
  await hidden.fire('navSequence');
  const focus = hidden.context.document.activeElement;
  respond(loading.wt, source['3HS4']);
  respond(loading.h94n, source['2H4N']);
  await loading.pending;
  assert.equal(hidden.read('activeWorkArea'), 'sequence');
  assert.equal(hidden.context.document.activeElement, focus);
  assert.equal(hidden.viewers.length, 0, 'A hidden comparison must not construct either viewer.');
  assert.deepEqual(read(hidden, 'structureRendered'), {wt: false, mut: false});
  assert.deepEqual(read(hidden, 'renderDeferred'), {wt: true, mut: true});
  await hidden.fire('navComparison');
  assertPairReady(hidden);
  for (const side of ['wt', 'mut']) assertCuratedSelection(hidden, side);

  const failed = await freshH94N();
  const create = failed.context.$3Dmol.createViewer;
  failed.context.$3Dmol.createViewer = container => {
    if (container.id === 'viewerMut') throw Error('TEST_RIGHT_WEBGL_UNAVAILABLE');
    return create(container);
  };
  await failed.fire('navComparison');
  await completePair(failed);
  assert.deepEqual(read(failed, 'structureRendered'), {wt: true, mut: false});
  assert.equal(failed.element('btnShowH94N94').disabled, true);
  assert.equal(failed.element('sync').disabled, true);
  assert.match(failed.element('modelStatusMut').textContent, /nicht verfügbar|fehlgeschlagen/i);
  assert.ok(sideRecord(failed, 'wt').curated && sideRecord(failed, 'mut').curated, 'Both validated data cards remain available after a drawing failure.');
  failed.context.$3Dmol.createViewer = create;
  await completePair(failed);
  assertPairReady(failed);
});
