'use strict';

const path = require('node:path');
const assert = require('node:assert/strict');
const b2 = require('../v0.2b.2/support.cjs');

const candidate = path.resolve(process.env.PROTEINLAB_HTML || path.join(__dirname, '../../versions/v0.2b.3/index.html'));
const PREFIX = 'chemki.proteinlab.v02b3.';
const guideKey = PREFIX + 'h94nLearning';
const guideFields = {
  prediction: 'h94nPrediction', localObservation: 'h94nLocalObservation',
  globalObservation: 'h94nGlobalObservation', conclusion: 'h94nConclusion'
};
const EMPTY_GUIDE = {active: false, step: 0, prediction: '', localObservation: '', globalObservation: '', conclusion: ''};
const guideNotes = {
  prediction: 'Vermutung: Eine andere Seitenkette könnte die lokale Umgebung beeinflussen.',
  localObservation: 'Beobachtung: Histidin hat einen Ring, Asparagin eine Amidgruppe.',
  globalObservation: 'Beobachtung: Die beiden dargestellten Rückgrate liegen ähnlich.',
  conclusion: 'Begründung: Ähnliche Gerüste beweisen weder gleiche Aktivität noch gleiche AZM-Affinität.'
};
const freshGuide = options => b2.freshFit({htmlPath: candidate, ...options});
const guideState = h => b2.plain(h.read('h94nGuideState'));
async function enterGuideNotes(h, values = guideNotes) {
  for (const [key, id] of Object.entries(guideFields)) await h.edit(id, values[key]);
}
function assertGuideNotes(h, expected = guideNotes) {
  for (const [key, id] of Object.entries(guideFields)) {
    assert.equal(guideState(h)[key], expected[key], key + ' state');
    assert.equal(h.element(id).value, expected[key], key + ' input');
  }
}
function moleculeSnapshot(h) {
  const viewers = ['vWT', 'vMut', 'vH94NFit'].map(name => h.read(name));
  return {
    records: ['wt', 'mut'].map(side => b2.sideRecord(h, side)),
    data: b2.sha256(JSON.stringify(b2.read(h, '({baseRecord,mutantRecord,baseRevision,mutantRevision,draftKind,structureRecords,wtRaw,wtFmt,mutRaw,mutFmt,structureEpoch,structureRendered,renderDeferred})'))),
    sequenceInputs: Object.fromEntries(['dna', 'protein', 'fastaWT', 'fastaMut', 'mutPreset', 'mutPos', 'mutFrom', 'mutTo'].map(id => [id, h.element(id).value])),
    ca2Guide: b2.guide(h),
    storageExceptGuide: [...h.store].filter(([key]) => key !== guideKey),
    fit: b2.fitState(h),
    fitData: b2.sha256(JSON.stringify(b2.fitState(h))),
    viewerObjects: viewers,
    models: viewers.map(viewer => viewer ? [...viewer.models] : []),
    views: viewers.map(viewer => viewer ? viewer.getView() : null),
    slabs: viewers.map(viewer => viewer ? viewer.getSlab() : null),
    geometry: viewers.map(viewer => viewer ? viewer.models.map(model => b2.geometrySnapshot(model.renderedMolObj)) : []),
    counts: viewers.map(viewer => viewer ? b2.counters(viewer) : null),
    sceneControls: Object.fromEntries(['sync', 'style', 'color', 'hlResi', 'h94nFitShow'].map(id => [id, h.element(id).value])),
    syncTimer: h.read('syncTimer'),
    requests: h.requests.length,
    createdViewers: h.viewers.length
  };
}
function assertMoleculesUnchanged(h, before, {allowAreaResize = false} = {}) {
  const after = moleculeSnapshot(h);
  for (let side = 0; side < 2; side++) assert.equal(after.records[side], before.records[side], 'Source record identity');
  assert.equal(after.fit, before.fit, 'The same overlay state is retained.');
  for (let index = 0; index < after.viewerObjects.length; index++) {
    assert.equal(after.viewerObjects[index], before.viewerObjects[index], 'Viewer identity');
    assert.equal(after.models[index].length, before.models[index].length);
    after.models[index].forEach((model, number) => assert.equal(model, before.models[index][number], 'Model identity'));
  }
  for (const key of ['data', 'sequenceInputs', 'ca2Guide', 'storageExceptGuide', 'fitData', 'views', 'slabs', 'geometry', 'sceneControls', 'syncTimer', 'requests', 'createdViewers'])
    assert.deepEqual(after[key], before[key], key + ' is unchanged by learning navigation.');
  for (let i = 0; i < before.counts.length; i++) {
    if (!before.counts[i]) continue;
    for (const counter of allowAreaResize ? ['addModel', 'zoomTo'] : ['addModel', 'render', 'zoomTo', 'resize'])
      assert.equal(after.counts[i][counter], before.counts[i][counter], counter + ' is not invoked by learning navigation.');
  }
}

module.exports = {
  ...b2, candidate, PREFIX, guideKey, guideFields, EMPTY_GUIDE, guideNotes,
  freshGuide, guideState, enterGuideNotes, assertGuideNotes, moleculeSnapshot, assertMoleculesUnchanged
};
