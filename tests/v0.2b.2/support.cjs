'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const b1 = require('../v0.2b.1/support.cjs');

const candidate = path.resolve(process.env.PROTEINLAB_HTML || path.join(__dirname, '../../versions/v0.2b.2/index.html'));
const oraclePath = path.resolve(__dirname, '../../docs/v0.2b.2/science/numeric-oracle.json');
let oracleCache;
const oracle = () => oracleCache ??= JSON.parse(fs.readFileSync(oraclePath, 'utf8'));
const fitState = h => h.read('h94nFitState');
const fitViewer = h => h.read('vH94NFit');

async function freshFit(options = {}) {
  const h = await b1.freshH94N({htmlPath: candidate, ...options});
  if (h.context.$3Dmol) {
    const create = h.context.$3Dmol.createViewer;
    h.context.$3Dmol.createViewer = (container, ...args) => {
      if (typeof container === 'string') container = h.element(container.replace(/^#/, ''));
      const viewer = create(container, ...args);
      if (container.id === 'viewerH94NFit') {
        // The historical harness has no browser event listeners/GPU context.
        // Observe destroy() while retaining its real CPU-geometry cleanup path.
        viewer.destroyed = false;
        viewer.isDestroyed = () => viewer.destroyed;
        viewer.destroy = () => {
          if (viewer.destroyed) return viewer;
          viewer.calls.push(['destroy']);
          viewer.clear();
          viewer.removeAllLabels();
          viewer.destroyed = true;
          return viewer;
        };
      }
      return viewer;
    };
  }
  return h;
}

async function pairForFit(h, {notes = true} = {}) {
  await b1.pairVisible(h);
  if (notes) {
    await h.fire('navFunction');
    await h.fire('btnCA2Guide');
    await b1.enterNotes(h);
  }
  await h.fire('navComparison');
  await b1.completePair(h);
}

function originalState(h) {
  const viewers = ['wt', 'mut'].map(side => b1.sideViewer(h, side));
  return {
    sequence: b1.sequenceState(h), records: ['wt', 'mut'].map(side => b1.sideRecord(h, side)),
    recordsHash: b1.sha256(JSON.stringify(b1.read(h, '({structureRecords,wtRaw,wtFmt,mutRaw,mutFmt})'))),
    rendered: b1.read(h, 'structureRendered'), deferred: b1.read(h, 'renderDeferred'),
    models: viewers.map(viewer => [...viewer.models]),
    views: viewers.map(viewer => viewer.getView()),
    slabs: viewers.map(viewer => viewer.getSlab()),
    geometry: viewers.map(viewer => viewer.models.map(model => b1.geometrySnapshot(model.renderedMolObj))),
    fittedCalls: viewers.map(viewer => viewer.calls.filter(call => ['addModel', 'zoomTo'].includes(call[0]))),
    sync: h.element('sync').value, timer: h.read('syncTimer'),
    style: h.element('style').value, color: h.element('color').value, marker: h.element('hlResi').value,
    cards: ['modelDataWT', 'modelDataMut'].map(id => h.element(id).textContent)
  };
}

function assertOriginalsUnchanged(h, before) {
  const current = originalState(h);
  for (const [index, side] of ['wt', 'mut'].entries()) {
    assert.equal(b1.sideRecord(h, side), before.records[index], side + ' retains the identical original record.');
    const models = b1.sideViewer(h, side).models;
    assert.equal(models.length, before.models[index].length);
    models.forEach((model, number) => assert.equal(model, before.models[index][number], 'Original models are never rebuilt for the overlay.'));
  }
  for (const key of ['sequence', 'recordsHash', 'rendered', 'deferred', 'views', 'slabs', 'geometry', 'fittedCalls', 'sync', 'timer', 'style', 'color', 'marker', 'cards'])
    assert.deepEqual(current[key], before[key], key + ' of the two independent views is unchanged.');
}

function closeEnough(actual, expected, tolerance = 1e-8, label = 'Numerical value') {
  assert.ok(Number.isFinite(actual), label + ' must be finite.');
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: ${actual} versus ${expected} (tolerance ${tolerance}).`);
}

function transformOracle(atom) {
  const result = oracle().result;
  const matrix = result.rotationRowsForColumnVectors, translation = result.translationAngstrom;
  return matrix.map((row, i) => row[0] * atom.x + row[1] * atom.y + row[2] * atom.z + translation[i]);
}

function overlayAtoms(h, modelIndex) {
  return fitViewer(h).selectedAtoms({model: modelIndex});
}

function overlayVisibleAtoms(h, modelIndex) {
  const model = fitViewer(h).getModel(modelIndex);
  return model.hidden ? [] : overlayAtoms(h, modelIndex).filter(b1.atomVisible);
}

function modelSphereVertices(model) {
  const vertices = [];
  const walk = node => {
    if (!node || node.visible === false) return;
    if (node.geometry && node.material?.constructor.name === 'SphereImposterMaterial') {
      for (const group of node.geometry.geometryGroups || []) for (let i = 0; i < group.vertices; i++) vertices.push({
        x: group.vertexArray[i * 3], y: group.vertexArray[i * 3 + 1], z: group.vertexArray[i * 3 + 2],
        rgb: Array.from(group.colorArray.slice(i * 3, i * 3 + 3))
      });
    }
    for (const child of node.children || []) walk(child);
  };
  walk(model.renderedMolObj);
  return vertices;
}

module.exports = {
  ...b1, candidate, oraclePath, oracle, fitState, fitViewer, freshFit, pairForFit,
  originalState, assertOriginalsUnchanged, closeEnough, transformOracle,
  overlayAtoms, overlayVisibleAtoms, modelSphereVertices
};
