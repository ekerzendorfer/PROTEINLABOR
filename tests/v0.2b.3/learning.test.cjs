'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  freshGuide, guideState, guideFields, guideKey, EMPTY_GUIDE, guideNotes,
  enterGuideNotes, assertGuideNotes, moleculeSnapshot, assertMoleculesUnchanged,
  select, areaOf, visible, pairForFit, completePair, fitState, fitViewer, sideViewer,
  moveView, sameView, read, fixtures, respond, load, deferred, guide: ca2Guide,
  enterNotes: enterCA2Notes, probe
} = require('./support.cjs');
const manualFixture = require('../v0.1b.2/fixtures.cjs').fixtures.apdePdb;

async function openGuide(h) {
  select(h, 'comparison');
  await h.fire('btnH94NGuide');
  assert.equal(guideState(h).active, true);
}
const assertNoAutomaticResult = report => {
  assert.doesNotMatch(report, /0[,.]293|0[,.]293418|257\s*(?:Atom|Cα|Paare)/,
    'A report of student notes must not silently insert the fitted result.');
};

test('the mutation guide is opt-in and its four steps never load, fit or construct a molecular view', async () => {
  const h = await freshGuide();
  assert.deepEqual(guideState(h), EMPTY_GUIDE);
  assert.equal(h.element('h94nGuidePanel').hidden, true);
  assert.equal(h.element('btnH94NGuide').getAttribute('aria-expanded'), 'false');
  assert.equal(areaOf(h.element('h94nGuidePanel')), 'comparison');
  assert.equal(h.read('activeWorkArea'), null);
  const before = moleculeSnapshot(h);
  await openGuide(h);
  assert.equal(h.element('h94nGuidePanel').hidden, false);
  assert.equal(h.element('btnH94NGuide').getAttribute('aria-expanded'), 'true');
  for (let step = 0; step < 4; step++) {
    assert.equal(guideState(h).step, step);
    assert.equal(h.element('btnH94NGuidePrev').disabled, step === 0);
    assert.equal(h.element('btnH94NGuideNext').disabled, step === 3);
    for (let i = 0; i < 4; i++) assert.equal(h.element('h94nGuideStep' + i).hidden, i !== step);
    if (step === 1 || step === 2) {
      await h.fire('btnH94NGuideTools');
      assert.equal(h.context.document.activeElement, h.element('btnLoadH94NPair'));
    }
    await h.fire('btnH94NGuideNext');
  }
  assert.equal(guideState(h).step, 3);
  for (let i = 0; i < 4; i++) await h.fire('btnH94NGuidePrev');
  assert.equal(guideState(h).step, 0);
  await h.fire('btnH94NGuide');
  assert.equal(h.element('h94nGuidePanel').hidden, true);
  assertMoleculesUnchanged(h, before);
  assert.equal(h.requests.length, 0);
  assert.equal(h.viewers.length, 0);
  assert.equal(fitState(h), null);
});

test('learning steps and the tools/return path preserve the real original and fitted models, cameras, data and older notes', async () => {
  const h = await freshGuide();
  await pairForFit(h);
  await h.fire('btnFitH94N');
  await h.fire('btnH94NFit94');
  await h.edit('h94nFitShow', 'mut', 'change');
  const overlay = fitViewer(h), overlayCamera = moveView(overlay);
  moveView(sideViewer(h, 'wt')); moveView(sideViewer(h, 'mut'));
  const before = moleculeSnapshot(h);
  await h.fire('btnH94NGuide');
  await enterGuideNotes(h);
  await h.fire('btnH94NGuideNext');
  await h.fire('btnH94NGuideNext');
  await h.fire('btnH94NGuideTools');
  assert.equal(h.context.document.activeElement, h.element('h94nFitHeading'));
  assertMoleculesUnchanged(h, before);
  await h.fire('btnH94NGuideReturn');
  assert.equal(guideState(h).active, true);
  assert.equal(guideState(h).step, 2);
  assert.equal(h.context.document.activeElement, h.element('h94nGlobalObservation'));
  await h.fire('btnH94NGuidePrev');
  await h.fire('btnH94NGuideNext');
  await h.fire('btnH94NGuide');
  await h.fire('btnH94NGuide');
  assertGuideNotes(h);
  assertMoleculesUnchanged(h, before);
  sameView(overlay.getView(), overlayCamera);
  assert.equal(fitViewer(h), overlay);
  await h.fire('navSequence');
  await h.fire('navFunction');
  await h.fire('navComparison');
  assertGuideNotes(h);
  assertMoleculesUnchanged(h, before, {allowAreaResize: true});
});

test('the report remains bound to the curated CA2/H94N case and contains only the four student notes, without automatic numerical answers', async () => {
  const h = await freshGuide();
  await openGuide(h);
  const empty = h.call('h94nGuideReport');
  assert.match(empty, /3HS4/);
  assert.match(empty, /2H4N/);
  assertNoAutomaticResult(empty);
  assert.equal(h.element('btnH94NGuideCopy').disabled, true);
  await enterGuideNotes(h);
  const report = h.call('h94nGuideReport');
  assert.ok(report.split('\n').length >= 8, 'The protocol contains real line breaks.');
  assert.equal(report.includes('\\n'), false, 'Generated separators must not be literal backslash-n text.');
  assert.equal(h.element('h94nGuideReport').readOnly, true);
  assert.equal(h.element('h94nGuideReport').value, report);
  for (const note of Object.values(guideNotes)) assert.ok(report.includes(note));
  assert.equal(h.element('btnH94NGuideCopy').disabled, false);
  assertNoAutomaticResult(report);
  await completePair(h);
  await h.fire('btnFitH94N');
  assert.equal(h.call('h94nGuideReport'), report, 'A computed overlay does not fill the student conclusion or report.');
  assertGuideNotes(h);
  assert.doesNotMatch(h.element('h94nGuideNoteStatus').textContent, /bestanden|richtig|korrekt|bewertet/i);
});

test('valid learning state restores independently of molecular data and old version storage, with no silent scene reconstruction', async () => {
  const h = await freshGuide();
  select(h, 'sequence'); await probe(h);
  select(h, 'function'); await h.fire('btnCA2Guide'); await enterCA2Notes(h);
  await h.fire('btnGuideNext');
  const oldNotes = ca2Guide(h), base = read(h, 'baseRecord');
  await openGuide(h); await enterGuideNotes(h);
  await h.fire('btnH94NGuideNext'); await h.fire('btnH94NGuideNext');
  const saved = JSON.parse(h.store.get(guideKey));
  assert.equal(saved.schema, 1);
  assert.equal(saved.caseId, 'ca2-h94n-v1');
  assert.equal(saved.active, true);
  assert.equal(saved.step, 2);
  const restored = await freshGuide({storage: Object.fromEntries(h.store)});
  assert.deepEqual(guideState(restored), guideState(h));
  assertGuideNotes(restored);
  assert.deepEqual(ca2Guide(restored), oldNotes, 'Both learning states survive the workspace restore order.');
  assert.deepEqual(read(restored, 'baseRecord'), base, 'The independent sequence retains its validated origin.');
  assert.equal(restored.requests.length, 0);
  assert.equal(restored.viewers.length, 0);
  assert.deepEqual(read(restored, 'structureRecords'), {wt: null, mut: null});
  assert.equal(fitState(restored), null);
  assert.match(restored.element('h94nGuideContext').textContent, /laden|nicht.*geladen/i);
  const restoreNotice = restored.element('h94nGuideNoteStatus').textContent;
  assert.match(restoreNotice, /wiederhergestellt/);
  assert.match(restoreNotice, /erneut laden/);
  await restored.fire('navComparison');
  assert.equal(restored.element('h94nGuideNoteStatus').textContent, restoreNotice,
    'Opening the comparison area must not clear the restore notice before the student can read it.');
  assert.equal(visible(restored.element('h94nGuideNoteStatus')), true);
  assertGuideNotes(restored);
  assert.equal(restored.requests.length, 0);
  assert.equal(restored.viewers.length, 0);
  const oldKey = 'chemki.proteinlab.v02b2.h94nLearning';
  const foreign = await freshGuide({storage: {[oldKey]: JSON.stringify(saved), 'unrelated.application.key': 'retain'}});
  assert.deepEqual(guideState(foreign), EMPTY_GUIDE);
  assert.equal(foreign.store.get(oldKey), JSON.stringify(saved));
  assert.equal(foreign.store.get('unrelated.application.key'), 'retain');
});

test('malformed, foreign-case and overlength stored notes are rejected atomically instead of partially restored', async () => {
  const saved = {schema: 1, caseId: 'ca2-h94n-v1', ...EMPTY_GUIDE, ...guideNotes, active: true, step: 2};
  const missing = {...saved}; delete missing.globalObservation;
  const variants = [
    '{broken', 'null', '[]', JSON.stringify({...saved, schema: 2}),
    JSON.stringify({...saved, caseId: 'another-pair'}), JSON.stringify({...saved, caseId: undefined}),
    JSON.stringify({...saved, active: 1}), JSON.stringify({...saved, step: -1}),
    JSON.stringify({...saved, step: 4}), JSON.stringify({...saved, step: 1.5}),
    JSON.stringify({...saved, prediction: 'x'.repeat(2001)}),
    JSON.stringify({...saved, localObservation: null}), JSON.stringify({...saved, conclusion: 42}), JSON.stringify(missing)
  ];
  for (const value of variants) {
    const h = await freshGuide({storage: {[guideKey]: value}});
    assert.deepEqual(guideState(h), EMPTY_GUIDE, 'Invalid data is not partially restored: ' + value.slice(0, 100));
    for (const id of Object.values(guideFields)) assert.equal(h.element(id).value, '');
    assert.match(h.element('h94nGuideNoteStatus').textContent, /nicht.*(?:gelesen|wiederhergestellt)|ungültig|ungültige|verworfen/i);
    assert.equal(h.requests.length, 0);
    assert.equal(h.viewers.length, 0);
  }
});

test('notes enforce their own limits, remain literal text and remain usable when persistent storage is blocked', async () => {
  const h = await freshGuide(); await openGuide(h);
  const literal = '<img src=x onerror="globalThis.__B3_INJECTED=1"> & </textarea><script>globalThis.__B3_INJECTED=2</script>';
  for (const [key, id] of Object.entries(guideFields)) {
    await h.edit(id, 'L'.repeat(2100));
    assert.equal(guideState(h)[key].length, 2000);
    assert.equal(JSON.parse(h.store.get(guideKey))[key].length, 2000);
    await h.edit(id, literal);
    assert.equal(guideState(h)[key], literal);
  }
  assert.ok(h.element('h94nGuideReport').value.includes(literal));
  assert.equal(h.read('typeof __B3_INJECTED'), 'undefined');
  const restored = await freshGuide({storage: Object.fromEntries(h.store)});
  assertGuideNotes(restored, Object.fromEntries(Object.keys(guideFields).map(key => [key, literal])));
  assert.equal(restored.read('typeof __B3_INJECTED'), 'undefined');
  h.context.localStorage.setItem = () => {throw Error('TEST_STORAGE_BLOCKED');};
  await h.edit('h94nConclusion', 'Meine Notiz bleibt in diesem Tab.');
  assert.equal(guideState(h).conclusion, 'Meine Notiz bleibt in diesem Tab.');
  assert.equal(JSON.parse(h.call('LS.get', 'h94nLearning')).conclusion, 'Meine Notiz bleibt in diesem Tab.');
  assert.match(h.element('storageNotice').textContent, /Dauerhaftes Speichern.*nicht verfügbar/);
  assert.ok(h.element('h94nGuideReport').value.includes('Meine Notiz bleibt in diesem Tab.'));
});

test('context follows actual curated records, while changed input fields, manual sources and the function reference never rebind or erase learning notes', async () => {
  const h = await freshGuide(); await openGuide(h); await enterGuideNotes(h);
  await h.fire('btnH94NGuideNext'); await completePair(h);
  const state = guideState(h), report = h.call('h94nGuideReport');
  assert.equal(h.call('hasH94NPair'), true);
  const pairedContext = h.element('h94nGuideContext').textContent;
  await h.edit('pdbMut', '1ABC');
  assert.equal(h.call('hasH94NPair'), true, 'An edited input has not replaced the loaded source.');
  assert.equal(h.element('h94nGuideContext').textContent, pairedContext);
  await load(h, 'mut', 'manual-apde.pdb', manualFixture);
  assert.equal(h.call('hasH94NPair'), false);
  assert.notEqual(h.element('h94nGuideContext').textContent, pairedContext);
  assert.deepEqual(guideState(h), state);
  assert.equal(h.call('h94nGuideReport'), report);
  await h.fire('navFunction');
  const loading = h.fire('btnLoadComplex'); respond(h.requests.at(-1), fixtures()['3HS4']); await loading;
  assert.equal(h.call('hasH94NPair'), false);
  assert.equal(h.element('h94nFunctionNotice').hidden, false, 'The function area explains why it is not the H94N pair.');
  assert.deepEqual(guideState(h), state);
  assert.equal(h.call('h94nGuideReport'), report);
  await h.fire('navComparison'); await completePair(h);
  assert.equal(h.call('hasH94NPair'), true);
  assert.equal(h.element('h94nFunctionNotice').hidden, true);
  assert.deepEqual(guideState(h), state);
  assert.equal(h.call('h94nGuideReport'), report);
});

test('guide-only reset is confirmed and isolated; sequence defaults retain mutation notes, whereas whole-workspace reset clears both learning paths', async () => {
  const h = await freshGuide(); await pairForFit(h); await h.fire('btnFitH94N');
  await h.fire('btnH94NGuide'); await enterGuideNotes(h); await h.fire('btnH94NGuideNext');
  const before = moleculeSnapshot(h), oldNotes = ca2Guide(h);
  h.context.confirm = () => false; await h.fire('btnH94NGuideReset');
  assertGuideNotes(h); assert.equal(guideState(h).step, 1); assertMoleculesUnchanged(h, before);
  h.context.confirm = () => true; await h.fire('btnH94NGuideReset');
  assert.deepEqual(guideState(h), {...EMPTY_GUIDE, active: true});
  for (const id of Object.values(guideFields)) assert.equal(h.element(id).value, '');
  assert.deepEqual(ca2Guide(h), oldNotes);
  assertMoleculesUnchanged(h, before);
  await enterGuideNotes(h); await h.fire('btnH94NGuideNext');
  const retained = guideState(h);
  await h.fire('btnLoadDefaults');
  assert.deepEqual(guideState(h), retained, 'Starting the sequence example does not erase notes about the fixed structure pair.');
  assertGuideNotes(h);
  assert.equal(JSON.parse(h.store.get(guideKey)).prediction, guideNotes.prediction);
  h.store.set('unrelated.application.key', 'retain');
  h.context.confirm = () => false; await h.fire('btnResetAll');
  assert.deepEqual(guideState(h), retained);
  h.context.confirm = () => true; await h.fire('btnResetAll');
  assert.deepEqual(guideState(h), EMPTY_GUIDE);
  assert.equal(h.store.has(guideKey), false);
  assert.deepEqual(ca2Guide(h), {active: false, step: 0, hypothesis: '', observation: '', explanation: ''});
  assert.equal(h.store.get('unrelated.application.key'), 'retain');
});

test('clipboard copies the complete literal report and offers a focused read-only fallback for an immediate failure', async () => {
  const h = await freshGuide(); await openGuide(h); await enterGuideNotes(h);
  h.element('h94nGuideNotes').open = true;
  const report = h.call('h94nGuideReport');
  await h.fire('btnH94NGuideCopy');
  assert.equal(h.copied.at(-1), report);
  assert.deepEqual(h.copied.at(-1).split('\n'), report.split('\n'));
  assert.match(h.element('h94nGuideNoteStatus').textContent, /kopiert/);
  h.context.navigator.clipboard.writeText = async () => {throw Error('TEST_CLIPBOARD_BLOCKED');};
  await h.fire('btnH94NGuideCopy');
  assert.equal(h.element('h94nGuideReport').value, report);
  assert.equal(h.element('h94nGuideReport').readOnly, true);
  assert.equal(h.element('h94nGuideReport').selected, true);
  assert.equal(h.context.document.activeElement, h.element('h94nGuideReport'));
  assert.match(h.element('h94nGuideNoteStatus').textContent, /Strg\+C|⌘C/);
});

test('late clipboard success or failure cannot replace current feedback, select old text or steal focus after edits, navigation, collapse, source changes or resets', async () => {
  const changes = {
    edit: h => h.edit('h94nPrediction', 'Neue Vermutung nach dem Kopierauftrag.'),
    step: h => h.fire('btnH94NGuideNext'),
    collapse: h => h.fire('btnH94NGuide'),
    disclosure: async h => {h.element('h94nGuideNotes').open = false; await h.fire('h94nGuideNotes', 'toggle');},
    area: h => h.fire('navSequence'),
    source: h => load(h, 'mut', 'new-manual-source.pdb', manualFixture),
    reset: h => h.fire('btnH94NGuideReset'),
    defaults: h => h.fire('btnLoadDefaults'),
    workspace: h => h.fire('btnResetAll')
  };
  for (const outcome of ['resolve', 'reject']) for (const [change, mutate] of Object.entries(changes)) {
    const h = await freshGuide(); await openGuide(h); await enterGuideNotes(h);
    h.element('h94nGuideNotes').open = true;
    const pending = deferred(); h.context.navigator.clipboard.writeText = () => pending.promise;
    const copying = h.fire('btnH94NGuideCopy');
    await mutate(h);
    h.element('h94nGuideReport').selected = false;
    const current = {
      report: h.element('h94nGuideReport').value, status: h.element('h94nGuideNoteStatus').textContent,
      focus: h.context.document.activeElement, open: h.element('h94nGuideNotes').open,
      notes: guideState(h)
    };
    if (outcome === 'resolve') pending.resolve(); else pending.reject(Error('TEST_LATE_CLIPBOARD'));
    await copying;
    assert.equal(h.element('h94nGuideReport').value, current.report, change + '/' + outcome + ' report');
    assert.equal(h.element('h94nGuideNoteStatus').textContent, current.status, change + '/' + outcome + ' feedback');
    assert.equal(h.element('h94nGuideReport').selected, false, change + '/' + outcome + ' selection');
    assert.equal(h.context.document.activeElement, current.focus, change + '/' + outcome + ' focus');
    assert.equal(h.element('h94nGuideNotes').open, current.open, change + '/' + outcome + ' disclosure');
    assert.deepEqual(guideState(h), current.notes, change + '/' + outcome + ' notes');
  }
});
