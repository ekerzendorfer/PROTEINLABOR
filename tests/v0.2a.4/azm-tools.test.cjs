'use strict';

// Targeted AZM clipboard/link checks. Reuse the established application harness
// unchanged; browser focus, clipboard permissions and native navigation remain
// simulated. One populated scene checks continuity, not renderer correctness.
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const {
  fresh, guide, fields, EMPTY, records, notes, enterNotes, inspectCounts,
  sameModels, visible, epoch, pairVisible, referenceVisible, viewState, deferred
} = require('../v0.2a.2/support.cjs');

const candidate = path.resolve(process.env.PROTEINLAB_HTML || path.join(__dirname, '../../versions/v0.2a.4/index.html'));
const SMILES = 'CC(=O)Nc1nnc(s1)S(=O)(=O)N';
const PREFIX = 'chemki.proteinlab.v02a4.';
const freshAZM = options => fresh({htmlPath: candidate, geometry: false, ...options});

async function openAZMStep(h) {
  await h.fire('navFunction');
  if (!guide(h).active) await h.fire('btnCA2Guide');
  while (guide(h).step > 1) await h.fire('btnGuidePrev');
  while (guide(h).step < 1) await h.fire('btnGuideNext');
  assert.equal(visible(h.element('azmSmiles')), true, 'The separate SMILES input is reachable in step 2.');
}

function beginCopy(h) {
  h.element('btnCopyAZMSmiles').focus();
  return h.fire('btnCopyAZMSmiles');
}

function workspace(h) {
  return {
    records: records(h), epoch: epoch(h), guide: guide(h), state: viewState(h),
    values: Object.fromEntries(['dna', 'protein', 'fastaWT', 'fastaMut', ...Object.values(fields)]
      .map(id => [id, h.element(id).value])),
    storage: [...h.store], models: h.viewers.map(viewer => [...viewer.models]),
    views: h.viewers.map(viewer => viewer.getView()), counts: inspectCounts(h),
    requests: h.requests.length, opened: h.opened.length, downloads: h.downloads.length
  };
}

function assertWorkspaceUnchanged(h, before) {
  assert.equal(records(h), before.records, 'Copying must preserve source and sequence records.');
  assert.deepEqual(epoch(h), before.epoch, 'Copying must not invalidate either structure.');
  assert.deepEqual(guide(h), before.guide, 'Copying must preserve the learning step and all notes.');
  assert.deepEqual(viewState(h), before.state, 'Copying must preserve molecular display settings.');
  for (const [id, value] of Object.entries(before.values)) assert.equal(h.element(id).value, value, id + ' is unchanged.');
  assert.deepEqual([...h.store], before.storage, 'Copying must not write workspace storage.');
  assert.equal(sameModels(h, before.models), true, 'Both existing models retain their identity.');
  assert.deepEqual(h.viewers.map(viewer => viewer.getView()), before.views, 'Camera views are unchanged.');
  assert.deepEqual(inspectCounts(h), before.counts, 'The clipboard action does not redraw or refit models.');
  assert.equal(h.requests.length, before.requests, 'The clipboard action starts no data request.');
  assert.equal(h.opened.length, before.opened, 'The clipboard action opens no external application.');
  assert.equal(h.downloads.length, before.downloads, 'The clipboard action starts no download.');
}

test('AZM is a visible readonly neutral SMILES with an explicit, safe MOLLAB-PRO link and isolated version storage', async () => {
  const previousKey = 'chemki.proteinlab.v02a3.learning';
  const previousNotes = JSON.stringify({schema: 1, active: true, step: 3, ...notes});
  const h = await freshAZM({storage: {[previousKey]: previousNotes, 'unrelated.application.key': 'retain'}});
  assert.deepEqual(guide(h), EMPTY, 'The candidate does not silently reuse the accepted version\'s notes.');
  assert.equal(h.requests.length, 0, 'Startup does not fetch an AZM molecule or a structure.');
  assert.equal(h.opened.length, 0, 'Startup does not open MOLLAB-PRO.');
  assert.equal(h.copied.length, 0, 'Startup does not write to the clipboard.');
  await openAZMStep(h);

  const input = h.element('azmSmiles');
  assert.equal(input.tagName, 'INPUT');
  assert.equal(input.readOnly, true);
  assert.equal(input.value, SMILES);
  assert.equal(h.read('AZM_SMILES'), SMILES);
  assert.notEqual(input, h.element('protein'));
  assert.notEqual(input, h.element('guideReport'));
  const link = h.element('openAZMMolLab');
  assert.equal(link.tagName, 'A');
  const url = new URL(link.getAttribute('href'));
  assert.equal(url.origin, 'https://ekerzendorfer.github.io');
  assert.equal(url.pathname, '/MOLLAB_PRO/');
  assert.equal(url.hash, '');
  assert.deepEqual([...url.searchParams.keys()].sort(), ['name', 'smiles', 'source']);
  assert.equal(url.searchParams.get('smiles'), SMILES, 'Percent-encoding round-trips the exact neutral SMILES.');
  assert.equal(url.searchParams.get('name'), 'Acetazolamid (AZM)');
  assert.equal(url.searchParams.get('source'), 'proteinlabor');
  assert.equal(link.getAttribute('target'), '_blank');
  const rel = new Set((link.getAttribute('rel') || '').split(/\s+/));
  assert.ok(rel.has('noopener') && rel.has('noreferrer'), 'The external page receives no opener connection.');
  assert.equal(link.getAttribute('onclick'), null, 'The destination is a normal static anchor.');
  assert.equal(h.element('azmCopyStatus').getAttribute('role'), 'status');
  assert.equal(h.element('azmCopyStatus').getAttribute('aria-live'), 'polite');

  await enterNotes(h);
  assert.equal(h.store.get(previousKey), previousNotes, 'The accepted version\'s saved notes are preserved.');
  assert.equal(h.store.get('unrelated.application.key'), 'retain');
  assert.equal(JSON.parse(h.store.get(PREFIX + 'learning')).hypothesis, notes.hypothesis);
  const before = workspace(h);
  await h.fire('openAZMMolLab');
  assertWorkspaceUnchanged(h, before);
  assert.equal(h.copied.length, 0, 'Opening the external link does not also request clipboard access.');
  assert.equal(h.viewers.length, 0, 'Reading the AZM introduction does not automatically load a model.');
});

test('copying the exact AZM SMILES preserves notes, sequences, loaded models, cameras and the separate learning-note status', async () => {
  const h = await freshAZM({geometry: true});
  await pairVisible(h);
  await referenceVisible(h);
  await openAZMStep(h);
  await enterNotes(h);
  await h.edit('proteinFade', '45');
  await h.edit('referencePos', '94');
  await h.fire('btnMapReference');
  h.viewers.forEach((viewer, index) => {
    const camera = viewer.getView();
    camera[0] += 3 + index;
    camera[3] -= 7 + index;
    viewer.setView(camera);
  });
  assert.ok(h.viewers.length >= 2 && h.viewers.every(viewer => viewer.models.length > 0), 'Continuity is checked with populated molecular views.');
  await h.fire('btnGuideCopy');
  const noteStatus = h.element('guideNoteStatus').textContent;
  const before = workspace(h);
  const previousCopies = h.copied.length;
  await beginCopy(h);
  assert.equal(h.copied.length, previousCopies + 1);
  assert.equal(h.copied.at(-1), SMILES);
  assert.match(h.element('azmCopyStatus').textContent, /kopiert/i);
  assert.equal(h.element('guideNoteStatus').textContent, noteStatus, 'AZM feedback does not replace learning-note feedback.');
  assert.equal(h.context.document.activeElement, h.element('btnCopyAZMSmiles'), 'Successful copying keeps the current focus.');
  assert.equal(Boolean(h.element('azmSmiles').selected), false);
  assertWorkspaceUnchanged(h, before);
});

for (const unavailable of [false, true]) {
  test((unavailable ? 'an unavailable clipboard' : 'a rejected clipboard request') + ' selects only the dedicated AZM input and explains manual copying', async () => {
    const h = await freshAZM();
    await openAZMStep(h);
    await enterNotes(h);
    await h.fire('btnGuideCopy');
    const noteStatus = h.element('guideNoteStatus').textContent;
    const before = workspace(h);
    if (unavailable) delete h.context.navigator.clipboard;
    else h.context.navigator.clipboard.writeText = async () => {throw Error('TEST_CLIPBOARD_BLOCKED');};
    await beginCopy(h);
    assert.equal(h.element('azmSmiles').value, SMILES);
    assert.equal(h.element('azmSmiles').selected, true);
    assert.equal(h.context.document.activeElement, h.element('azmSmiles'));
    assert.equal(Boolean(h.element('protein').selected), false);
    assert.equal(Boolean(h.element('guideReport').selected), false);
    assert.match(h.element('azmCopyStatus').textContent, /Strg\+C/);
    assert.match(h.element('azmCopyStatus').textContent, /⌘C/);
    assert.match(h.element('azmCopyStatus').textContent, /markiert/i);
    assert.doesNotMatch(h.element('azmCopyStatus').textContent, /SMILES.*kopiert\./i);
    assert.equal(h.element('guideNoteStatus').textContent, noteStatus);
    assertWorkspaceUnchanged(h, before);
  });
}

test('a late clipboard failure after a focus change explains manual copying without taking the focus back', async () => {
  const h = await freshAZM();
  await openAZMStep(h);
  const pending = deferred();
  h.context.navigator.clipboard.writeText = () => pending.promise;
  const copying = beginCopy(h);
  h.element('guideHypothesis').focus();
  pending.reject(Error('TEST_LATE_PERMISSION_REJECTION'));
  await copying;
  assert.equal(h.context.document.activeElement, h.element('guideHypothesis'));
  assert.equal(Boolean(h.element('azmSmiles').selected), false);
  assert.match(h.element('azmCopyStatus').textContent, /[Mm]arkiere/);
  assert.match(h.element('azmCopyStatus').textContent, /Strg\+C.*⌘C/);
  assert.doesNotMatch(h.element('azmCopyStatus').textContent, /ist markiert/);
});

const transitions = [
  ['work-area round trip', async h => {await h.fire('navSequence'); await h.fire('navFunction');}],
  ['next step and back', async h => {await h.fire('btnGuideNext'); await h.fire('btnGuidePrev');}],
  ['previous step and back', async h => {await h.fire('btnGuidePrev'); await h.fire('btnGuideNext');}],
  ['collapse and reopen', async h => {await h.fire('btnCA2Guide'); await h.fire('btnCA2Guide');}],
  ['guide restart and return', async h => {await h.fire('btnGuideReset'); await openAZMStep(h);}],
  ['workspace reset and return', async h => {await h.fire('btnResetAll'); await openAZMStep(h);}],
  ['default reload and return', async h => {await h.fire('btnLoadDefaults'); await openAZMStep(h);}],
  ['external MOLLAB-PRO link', async h => {h.element('openAZMMolLab').focus(); await h.fire('openAZMMolLab');}],
  ['editing a learning note', async h => {h.element('guideHypothesis').focus(); await h.edit('guideHypothesis', 'Neue eigene Vermutung.');}]
];

test('obsolete clipboard responses cannot restore feedback or focus after navigation, restart, external handoff or a new note', async t => {
  for (const [name, transition] of transitions) {
    for (const outcome of ['resolve', 'reject']) {
      await t.test(name + ': late ' + outcome, async () => {
        const h = await freshAZM();
        await openAZMStep(h);
        await enterNotes(h);
        const pending = deferred();
        h.context.navigator.clipboard.writeText = () => pending.promise;
        const copying = beginCopy(h);
        await transition(h);
        assert.equal(h.element('azmCopyStatus').textContent, '', 'Leaving the action clears its obsolete feedback.');
        const focus = h.context.document.activeElement;
        const before = workspace(h);
        const noteStatus = h.element('guideNoteStatus').textContent;
        h.element('azmSmiles').selected = false;
        if (outcome === 'resolve') pending.resolve();
        else pending.reject(Error('TEST_OBSOLETE_CLIPBOARD_REQUEST'));
        await copying;
        assert.equal(h.context.document.activeElement, focus, 'An obsolete clipboard request must never take focus back.');
        assert.equal(h.element('azmSmiles').selected, false);
        assert.equal(h.element('azmCopyStatus').textContent, '', 'An obsolete request must not announce success or a fallback.');
        assert.equal(h.element('guideNoteStatus').textContent, noteStatus);
        assertWorkspaceUnchanged(h, before);
      });
    }
  }
});

test('an older clipboard request cannot overwrite the result of a newer AZM copy', async () => {
  const h = await freshAZM();
  await openAZMStep(h);
  const pending = deferred();
  h.context.navigator.clipboard.writeText = () => pending.promise;
  const oldCopy = beginCopy(h);
  h.context.navigator.clipboard.writeText = async text => {h.copied.push(text);};
  await beginCopy(h);
  const success = h.element('azmCopyStatus').textContent;
  assert.match(success, /kopiert/i);
  pending.reject(Error('TEST_OLDER_REQUEST_REJECTED'));
  await oldCopy;
  assert.equal(h.element('azmCopyStatus').textContent, success);
  assert.equal(h.context.document.activeElement, h.element('btnCopyAZMSmiles'));
  assert.equal(Boolean(h.element('azmSmiles').selected), false);
  assert.equal(h.copied.at(-1), SMILES);
});
