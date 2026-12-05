'use strict';

// Reuse the approved DOM/lifecycle and actual pinned 3Dmol CPU-render harness.
// Only this version's support injects Web Crypto and controls pair responses.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const previous = require('../v0.2a.2/support.cjs');

const root = path.resolve(__dirname, '../..');
const candidate = path.resolve(process.env.PROTEINLAB_HTML || path.join(root, 'versions/v0.2b.1/index.html'));
const dataRoot = path.join(root, 'data/ca2-h94n-v1');
const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const clone = value => JSON.parse(JSON.stringify(value));
const ids = atoms => Array.from(atoms, atom => atom.index).sort((a, b) => a - b);
const atomKey = atom => [String(atom.chain || '').trim(), atom.resi, String(atom.icode || '').trim(), atom.resn, atom.atom].join('|');
const coordinateKey = atom => [atom.x, atom.y, atom.z].map(value => Number(value).toFixed(3)).join('|');
const atomVisible = atom => Object.values(atom.style || {}).some(style => style && !style.hidden);
const sideViewer = (h, side) => h.read(side === 'wt' ? 'vWT' : 'vMut');
const sideRecord = (h, side) => h.read('structureRecords.' + side);

function fixtures() {
  return {
    manifest: JSON.parse(fs.readFileSync(path.join(dataRoot, 'manifest.json'), 'utf8')),
    '3HS4': fs.readFileSync(path.join(dataRoot, '3HS4.pdb'), 'utf8'),
    '2H4N': fs.readFileSync(path.join(dataRoot, '2H4N.pdb'), 'utf8')
  };
}

async function freshH94N(options = {}) {
  const h = await previous.fresh({htmlPath: candidate, geometry: true, ...options});
  h.context.crypto = crypto.webcrypto;
  return h;
}

function respond(request, text, {status = 200} = {}) {
  const buffer = Buffer.from(text, 'utf8');
  request.resolve({
    ok: status >= 200 && status < 300, status,
    headers: {get: name => String(name).toLowerCase() === 'content-length' ? String(buffer.length) : null},
    text: async () => text,
    json: async () => JSON.parse(text),
    arrayBuffer: async () => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
  });
}

async function startPair(h, {direct = false} = {}) {
  const first = h.requests.length;
  h.element('btnLoadH94NPair').focus();
  const pending = direct ? h.call('loadH94NPair') : h.fire('btnLoadH94NPair');
  // The sources are requested before they can be answered. The microtask turn
  // also accommodates an async precondition without assuming response order.
  await Promise.resolve();
  await Promise.resolve();
  const requests = h.requests.slice(first);
  const find = entry => requests.find(request => String(request.url).endsWith('/' + entry + '.pdb'));
  assert.equal(requests.length, 2, 'The embedded manifest requires exactly two pinned PDB requests.');
  assert.ok(find('3HS4') && find('2H4N'), 'Both structures must be prepared before either can replace a view.');
  return {pending, requests, wt: find('3HS4'), h94n: find('2H4N')};
}

async function completePair(h, options = {}) {
  const source = fixtures();
  const loading = await startPair(h, options);
  respond(loading.wt, source['3HS4']);
  respond(loading.h94n, source['2H4N']);
  await loading.pending;
  assert.equal(sideRecord(h, 'wt')?.curated?.entry, '3HS4', h.element('h94nPairStatus').textContent);
  assert.equal(sideRecord(h, 'mut')?.curated?.entry, '2H4N', h.element('h94nPairStatus').textContent);
  return loading;
}

function sequenceState(h) {
  return {
    records: previous.read(h, '({baseRecord,mutantRecord,baseRevision,mutantRevision,draftKind})'),
    guide: previous.guide(h),
    inputs: Object.fromEntries(['dna', 'protein', 'fastaWT', 'fastaMut', 'mutPreset', 'mutPos', 'mutFrom', 'mutTo', ...Object.values(previous.fields)]
      .map(id => [id, h.element(id).value])),
    storage: [...h.store]
  };
}

function sceneState(h) {
  return {
    records: ['wt', 'mut'].map(side => sideRecord(h, side)),
    recordDigest: sha256(JSON.stringify(previous.read(h, '({structureRecords,wtRaw,wtFmt,mutRaw,mutFmt})'))),
    rendered: previous.read(h, 'structureRendered'),
    deferred: previous.read(h, 'renderDeferred'),
    complex: previous.viewState(h),
    overlay: h.read('overlayActive'),
    coupling: h.element('sync').value,
    timer: h.read('syncTimer'),
    models: h.viewers.map(viewer => [...viewer.models]),
    views: h.viewers.map(viewer => viewer.getView()),
    geometry: h.viewers.map(viewer => viewer.models.map(model => previous.geometrySnapshot(model.renderedMolObj))),
    counts: previous.inspectCounts(h),
    wtHost: h.element('viewerWT').parentElement.id
  };
}

function assertSceneUnchanged(h, before, {counts = true} = {}) {
  for (const [i, side] of ['wt', 'mut'].entries()) assert.equal(sideRecord(h, side), before.records[i], side + ' retains its source record.');
  const after = sceneState(h);
  for (const key of ['recordDigest', 'rendered', 'deferred', 'complex', 'overlay', 'coupling', 'timer', 'views', 'geometry', 'wtHost'])
    assert.deepEqual(after[key], before[key], key + ' is unchanged.');
  assert.equal(previous.sameModels(h, before.models), true, 'Existing models retain their identity.');
  if (counts) assert.deepEqual(after.counts, before.counts, 'The uncommitted pair has not redrawn or refitted a model.');
}

function expectedGroups(h, side) {
  const entry = side === 'wt' ? '3HS4' : '2H4N';
  const ligandResi = side === 'wt' ? 701 : 264;
  const zincResi = side === 'wt' ? 301 : 262;
  const atoms = sideViewer(h, side).selectedAtoms({model: 0});
  const protein = atoms.filter(atom => !atom.hetflag && atom.chain === 'A');
  const ligand = atoms.filter(atom => atom.hetflag && atom.chain === 'A' && atom.resi === ligandResi && atom.resn === 'AZM');
  const zinc = atoms.filter(atom => atom.hetflag && atom.chain === 'A' && atom.resi === zincResi && atom.resn === 'ZN' && atom.atom === 'ZN');
  return {entry, atoms, protein, ligand, zinc, allowed: [...protein, ...ligand, ...zinc]};
}

function assertCuratedSelection(h, side) {
  const record = sideRecord(h, side), expected = expectedGroups(h, side), curated = record.curated;
  assert.equal(expected.protein.length, side === 'wt' ? 2049 : 2046);
  assert.equal(expected.ligand.length, 13);
  assert.equal(expected.zinc.length, 1);
  assert.deepEqual(Array.from(curated.proteinIndices).sort((a, b) => a - b), ids(expected.protein));
  assert.deepEqual(Array.from(curated.ligandIndices).sort((a, b) => a - b), ids(expected.ligand));
  assert.deepEqual(Array.from(curated.zincIndices).sort((a, b) => a - b), ids(expected.zinc));
  assert.deepEqual(Array.from(curated.allIndices).sort((a, b) => a - b), ids(expected.allowed));
  assert.deepEqual(ids(expected.atoms.filter(atomVisible)), ids(expected.allowed), 'Only the reviewed protein, AZM and catalytic zinc receive visible styles.');
  const selected = sideViewer(h, side).selectedAtoms(h.call('comparisonSelection', side));
  assert.deepEqual(ids(selected), ids(expected.allowed), 'The common fit selection excludes all other ligands, metals and solvent.');
  assert.equal(expected.zinc[0].style.sphere.color, '#7c3aed');
  for (const atom of expected.ligand) assert.ok(atom.style.stick && atom.style.sphere, 'The chosen AZM remains recognizable as ball-and-stick.');
  return expected;
}

function sphereVertices(viewer) {
  const vertices = [];
  const walk = node => {
    if (node?.geometry && node.material?.constructor.name === 'SphereImposterMaterial') {
      for (const group of node.geometry.geometryGroups || []) {
        for (let i = 0; i < group.vertices; i++) vertices.push({
          x: group.vertexArray[i * 3], y: group.vertexArray[i * 3 + 1], z: group.vertexArray[i * 3 + 2],
          rgb: Array.from(group.colorArray.slice(i * 3, i * 3 + 3))
        });
      }
    }
    for (const child of node?.children || []) walk(child);
  };
  walk(viewer.getModel(0).renderedMolObj);
  return vertices;
}

function assertSphereGeometry(h, side) {
  const expected = expectedGroups(h, side), vertices = sphereVertices(sideViewer(h, side));
  assert.deepEqual([...new Set(vertices.map(coordinateKey))].sort(), [...new Set(expected.allowed.map(coordinateKey))].sort(),
    'Actual generated sphere centres must correspond exactly to the allowed atoms.');
  const zinc = expected.zinc[0], zincVertices = vertices.filter(vertex => Math.hypot(vertex.x - zinc.x, vertex.y - zinc.y, vertex.z - zinc.z) < 0.0001);
  const color = [0x7c, 0x3a, 0xed].map(value => value / 255);
  assert.equal(zincVertices.length, 4, 'The catalytic zinc produces the four expected sphere-imposter vertices.');
  assert.ok(zincVertices.every(vertex => vertex.rgb.every((value, i) => Math.abs(value - color[i]) < 0.000001)));
}

function loadedFixture(h, entry) {
  const data = fixtures(), text = data[entry];
  return {text, format: 'pdb', source: {type: 'pdb', name: 'RCSB/PDB ' + entry, id: entry}, inspection: h.call('inspectStructureText', text, 'pdb')};
}

module.exports = {
  ...previous, root, candidate, dataRoot, sha256, clone, ids, atomKey, coordinateKey, atomVisible,
  fixtures, freshH94N, respond, startPair, completePair, sequenceState, sceneState, assertSceneUnchanged,
  sideViewer, sideRecord, expectedGroups, assertCuratedSelection, sphereVertices, assertSphereGeometry, loadedFixture
};
