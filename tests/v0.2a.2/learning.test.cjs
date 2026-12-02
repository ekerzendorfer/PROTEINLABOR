'use strict';

const fs=require('node:fs'),assert=require('node:assert/strict'),test=require('node:test');
const {fresh,freshParent,candidate,parent,guide,fields,EMPTY,records,notes,enterNotes,inspectCounts,sameModels,
  select,areaOf,visible,epoch,counters,geometryFor,model,pairVisible,referenceVisible,probe,load,fixtures,pdb,read,plain,shapeSnapshot,viewState,moveView,sameView,assertMarker,atomStyles,protectedStyles,deferred}=require('./support.cjs');

const PREFIX='chemki.proteinlab.v02a2.';
const guideKey=PREFIX+'learning';
const controlIds=['btnGuideOverview','btnGuideInvestigate'];
const noRedraw=(after,before)=>after.forEach((value,i)=>{for(const key of ['addModel','render','zoomTo'])assert.equal(value[key],before[i][key],key);});
const assertNoteValues=(h,expected)=>{for(const [key,id]of Object.entries(fields)){assert.equal(guide(h)[key],expected[key]);assert.equal(h.element(id).value,expected[key]);}};

test('learning is opt-in; task navigation changes no sources, requests, models or camera, and molecular functions plus D1 layout remain unchanged',async()=>{
  const h=await fresh(),p=await freshParent();
  const functions=['drawComplexView','renderComplexView','changeComplexView','validate3HS4Reference','complexResidueMapping','complexPocketResidues','complexDistance','resetComplexViewState','ensureComplexModel','wireComplexUI','selectWorkArea','renderStructure','renderPair','clearStructures','syncReferenceLayout','ensureViewer','setupSync','readStructurePDB','readStructureFile','installStructure','loadComparisonStructure','structureInputChanged','chooseChain','exitComplex','loadDefaults','persistWorkspace','restoreFromStorage','translateDNA','normalizeProtein','parseFASTA','applyMutationToSeq','blendProteinHexWithWhite','validateProteinFade','copyToClipboard'];
  for(const name of functions)assert.equal(h.read(name+'.toString()'),p.read(name+'.toString()'),name+' is unchanged');
  const source=fs.readFileSync(candidate,'utf8'),base=fs.readFileSync(parent,'utf8');
  const d1css=base.match(/    \/\* Let the reference view[\s\S]*?(?=    @media \(max-width: 900px\))/)[0];
  assert.ok(source.includes(d1css),'The approved D1 sizing block is unchanged');
  assert.equal(areaOf(h.element('ca2Guide')),'function');assert.equal(h.element('ca2Guide').parentElement,h.element('station5'));
  assert.equal(h.element('ca2GuidePanel').hidden,true);assert.equal(h.element('btnCA2Guide').getAttribute('aria-expanded'),'false');assert.deepEqual(guide(h),EMPTY);
  assert.equal(h.read('activeWorkArea'),null);assert.equal(h.requests.length,0);assert.equal(h.viewers.length,0);
  const before=records(h),revision=epoch(h);select(h,'function');await h.fire('btnCA2Guide');
  assert.equal(h.element('ca2GuidePanel').hidden,false);assert.equal(h.element('btnCA2Guide').getAttribute('aria-expanded'),'true');
  for(let step=0;step<4;step++){
    assert.equal(guide(h).step,step);assert.equal(h.element('btnGuidePrev').disabled,step===0);assert.equal(h.element('btnGuideNext').disabled,step===3);
    for(let i=0;i<4;i++)assert.equal(h.element('guideStep'+i).hidden,i!==step);
    await h.fire('btnGuideNext');
  }
  assert.equal(guide(h).step,3);for(let i=0;i<4;i++)await h.fire('btnGuidePrev');assert.equal(guide(h).step,0);
  await h.fire('btnCA2Guide');assert.equal(h.element('ca2GuidePanel').hidden,true);
  assert.equal(records(h),before);assert.deepEqual(epoch(h),revision);assert.equal(h.requests.length,0);assert.equal(h.viewers.length,0);
  for(const id of controlIds)assert.equal(h.element(id).disabled,true);
  assert.equal(h.element('btnLoadComplex').disabled,false,'Free explicit reference loading remains available');
});

test('notes, task position, both models and molecular state survive task changes, collapse and work-area roundtrips without refitting',async()=>{
  const h=await fresh();await pairVisible(h);const v=await referenceVisible(h),right=model(h,'mut');
  await h.fire('btnCA2Guide');await enterNotes(h);await h.fire('btnGuideNext');await h.fire('btnGuideNext');await h.fire('btnGuideInvestigate');
  const cameras=[moveView(v),moveView(right)],before=records(h),revision=epoch(h),state=viewState(h),geoms=[geometryFor(h),geometryFor(h,'mut')],shapes=shapeSnapshot(v);
  const originalModels=h.viewers.map(viewer=>[...viewer.models]),counts=inspectCounts(h),requests=h.requests.length;
  await h.fire('btnGuidePrev');await h.fire('btnGuideNext');await h.fire('btnCA2Guide');await h.fire('btnCA2Guide');
  select(h,'sequence');select(h,'comparison');assert.ok(controlIds.every(id=>h.element(id).disabled));select(h,'function');
  assertNoteValues(h,notes);assert.equal(guide(h).step,2);assert.equal(guide(h).active,true);assert.ok(controlIds.every(id=>!h.element(id).disabled));
  assert.equal(records(h),before);assert.deepEqual(epoch(h),revision);assert.deepEqual(viewState(h),state);assert.equal(h.requests.length,requests);assert.ok(sameModels(h,originalModels));
  assert.deepEqual([geometryFor(h),geometryFor(h,'mut')],geoms);assert.deepEqual(shapeSnapshot(v),shapes);noRedraw(inspectCounts(h),counts);
  sameView(v.getView(),cameras[0]);sameView(right.getView(),cameras[1]);assertMarker(h,45);
  const report=h.element('guideReport').value;for(const value of Object.values(notes))assert.ok(report.includes(value));
});

test('explicit learning presets match real D1 CPU geometry, colors, connections and fit while synchronizing fields and preserving data',async()=>{
  const h=await fresh(),p=await freshParent(),v=await referenceVisible(h),pv=await referenceVisible(p);
  await h.fire('btnCA2Guide');await enterNotes(h);await h.fire('btnGuideNext');await h.fire('btnGuideNext');const before=records(h),requestCount=h.requests.length,originalModel=v.getModel(0),start=counters(v);
  await h.edit('pocketRadius','9');await h.edit('pocketStyle','stick','change');await h.edit('proteinFade','80');await h.fire('btnToggleContacts');await h.fire('btnToggleHBonds');
  await h.fire('btnGuideInvestigate');
  await p.edit('pocketRadius','6');await p.edit('pocketStyle','both','change');await p.edit('proteinFade','45');await p.edit('referencePos','94');await p.fire('btnMapReference');await p.fire('btnToggleCoordination');await p.fire('btnShowPocket');
  const expected={mode:'pocket',radius:6,style:'both',proteinFade:45,contacts:false,onContacts:false,coordination:true,referencePosition:94};
  assert.deepEqual(viewState(h),expected);assert.deepEqual(viewState(h),viewState(p));
  assert.equal(h.element('pocketRadius').value,'6');assert.equal(h.element('pocketStyle').value,'both');assert.equal(h.element('referencePos').value,'94');assert.equal(h.element('proteinFade').value,'45');
  assert.equal(h.element('btnToggleCoordination').getAttribute('aria-pressed'),'true');assert.equal(h.element('btnToggleHBonds').getAttribute('aria-pressed'),'false');assert.equal(h.element('btnToggleContacts').getAttribute('aria-pressed'),'false');
  const evidence=assertMarker(h,45);console.log('A2 actual marker:',JSON.stringify(evidence));
  assert.deepEqual(geometryFor(h),geometryFor(p));assert.deepEqual(atomStyles(h),atomStyles(p));assert.deepEqual(protectedStyles(h),protectedStyles(p));assert.deepEqual(shapeSnapshot(v),shapeSnapshot(pv));sameView(v.getView(),pv.getView());
  assert.ok(geometryFor(h)[0].vertices>0);assert.equal(v.getModel(0),originalModel);assert.equal(counters(v).addModel,start.addModel);assert.equal(counters(v).zoomTo,start.zoomTo+1);
  await h.fire('btnGuidePrev');await h.fire('btnGuidePrev');await h.fire('btnGuideOverview');await p.edit('pocketStyle','cartoon','change');await p.fire('btnResetProteinFade');await p.fire('btnClearReference');await p.fire('btnClearDrawings');await p.fire('btnShowFullComplex');
  assert.deepEqual(viewState(h),{...expected,mode:'full',style:'cartoon',proteinFade:0,referencePosition:null,coordination:false});assert.deepEqual(geometryFor(h),geometryFor(p));assert.deepEqual(atomStyles(h),atomStyles(p));sameView(v.getView(),pv.getView());
  assert.equal(h.element('referencePos').value,'');assert.equal(h.element('pocketStyle').value,'cartoon');assert.equal(h.element('proteinFade').value,'0');
  assert.equal(records(h),before);assert.equal(h.requests.length,requestCount);assertNoteValues(h,notes);assert.equal(v.getModel(0),originalModel);assert.equal(counters(v).zoomTo,start.zoomTo+2);
});

test('missing or unavailable 3D is never treated as a scene; hidden completion and late responses obey existing lifecycle and reset guards',async()=>{
  const h=await fresh();select(h,'function');await h.fire('btnCA2Guide');await enterNotes(h);
  for(const id of controlIds){assert.equal(h.element(id).disabled,true);await h.fire(id);}assert.equal(h.viewers.length,0);assert.equal(h.requests.length,0);
  const before=records(h);h.call('applyCA2GuideView','investigate');assert.equal(records(h),before);assert.match(h.element('complexStatus').textContent,/sichtbar laden/);
  h.context.$3Dmol.createViewer=()=>{throw Error('TEST_NO_WEBGL_CONTEXT');};
  const loading=h.fire('btnLoadComplex');h.requests.at(-1).respond(pdb);await loading;
  assert.equal(h.read('inComplexContext()'),true);assert.ok(h.read('structureRecords.wt.reference'));assert.equal(h.read('structureRendered.wt'),false);
  assert.ok(controlIds.every(id=>h.element(id).disabled));assert.match(h.element('guideViewStatus').textContent,/nicht sichtbar/);assertNoteValues(h,notes);
  for(let i=0;i<3;i++)await h.fire('btnGuideNext');assert.equal(guide(h).step,3);assert.equal(h.element('guideExplanation').disabled,false);assert.doesNotMatch(h.element('guideNoteStatus').textContent,/bestanden|korrekt|erfolgreich/i);
  const hidden=await fresh();select(hidden,'function');await hidden.fire('btnCA2Guide');await enterNotes(hidden);const pending=hidden.fire('btnLoadComplex'),request=hidden.requests.at(-1);
  select(hidden,'sequence');request.respond(pdb);await pending;assert.equal(hidden.read('renderDeferred.wt'),true);assert.equal(hidden.viewers.length,0);assert.ok(controlIds.every(id=>hidden.element(id).disabled));
  select(hidden,'function');assert.equal(hidden.read('structureRendered.wt'),true);assert.equal(hidden.viewers.length,1);assert.ok(controlIds.every(id=>!hidden.element(id).disabled));assertNoteValues(hidden,notes);
  const late=await fresh();select(late,'function');await late.fire('btnCA2Guide');await enterNotes(late);const old=late.fire('btnLoadComplex'),oldRequest=late.requests.at(-1);
  await late.fire('btnResetAll');const after=records(late),revision=epoch(late);oldRequest.respond(pdb);await old;
  assert.equal(records(late),after);assert.deepEqual(epoch(late),revision);assert.deepEqual(guide(late),EMPTY);assert.equal(late.read('structureRecords.wt'),null);assert.equal(late.viewers.length,0);
});

test('guide-only restart preserves molecular work; reference reload, exit and imports preserve notes, while explicit whole-workspace resets clear them',async()=>{
  const h=await fresh();const v=await referenceVisible(h);await h.fire('btnCA2Guide');await enterNotes(h);await h.fire('btnGuideNext');await h.fire('btnGuideNext');await h.fire('btnGuideInvestigate');
  const before=records(h),revision=epoch(h),state=viewState(h),geoms=geometryFor(h),camera=moveView(v),counts=counters(v);
  h.context.confirm=()=>false;await h.fire('btnGuideReset');assertNoteValues(h,notes);assert.equal(guide(h).step,2);
  h.context.confirm=()=>true;h.element('guideScience').open=true;h.element('guideNotes').open=true;await h.fire('btnGuideReset');
  assert.deepEqual(guide(h),{...EMPTY,active:true});assert.equal(h.element('guideScience').open,false);assert.equal(h.element('guideNotes').open,false);
  for(const id of Object.values(fields))assert.equal(h.element(id).value,'');assert.equal(records(h),before);assert.deepEqual(epoch(h),revision);assert.deepEqual(viewState(h),state);assert.deepEqual(geometryFor(h),geoms);sameView(v.getView(),camera);noRedraw([counters(v)],[counts]);
  await enterNotes(h);await referenceVisible(h);assertNoteValues(h,notes);await h.fire('btnExitComplex');assertNoteValues(h,notes);
  select(h,'comparison');await load(h,'wt','free-import.pdb',fixtures.acdePdb);assertNoteValues(h,notes);assert.equal(h.read('structureRecords.wt.context'),'comparison');
  for(const action of ['btnLoadDefaults','btnResetAll']){
    await enterNotes(h);h.store.set('unrelated.application.key','retain');await h.fire(action);
    assert.deepEqual(guide(h),EMPTY);assert.equal(h.store.has(guideKey),false);assert.equal(h.store.get('unrelated.application.key'),'retain');assert.equal(h.read('structureRecords.wt'),null);
  }
});

test('validated notes persist without a scene; malformed storage, storage failures, literal text and clipboard races have safe visible fallbacks',async()=>{
  const h=await fresh();select(h,'function');await h.fire('btnCA2Guide');await enterNotes(h);await h.fire('btnGuideNext');await h.fire('btnGuideNext');
  const saved=JSON.parse(h.store.get(guideKey));assert.equal(saved.schema,1);assert.equal(saved.step,2);
  const restored=await fresh({storage:Object.fromEntries(h.store)});assert.deepEqual(guide(restored),guide(h));assertNoteValues(restored,notes);assert.equal(restored.viewers.length,0);assert.equal(restored.requests.length,0);assert.equal(restored.read('structureRecords.wt'),null);
  assert.match(restored.element('guideNoteStatus').textContent,/Struktur.*erneut laden/);assert.ok(controlIds.every(id=>restored.element(id).disabled));
  for(const bad of ['{broken',JSON.stringify({...saved,schema:2}),JSON.stringify({...saved,active:1}),JSON.stringify({...saved,step:4}),JSON.stringify({...saved,step:1.5}),JSON.stringify({...saved,hypothesis:'x'.repeat(2001)}),JSON.stringify({...saved,observation:null})]){
    const invalid=await fresh({storage:{[guideKey]:bad}});assert.deepEqual(guide(invalid),EMPTY);assert.match(invalid.element('guideNoteStatus').textContent,/nicht gelesen/);assert.equal(invalid.requests.length,0);
  }
  const literal='<img src=x onerror="globalThis.__A2_INJECTED=1"> & </textarea><script>globalThis.__A2_INJECTED=2</script>';
  await h.edit('guideHypothesis',literal);assert.equal(guide(h).hypothesis,literal);assert.ok(h.element('guideReport').value.includes(literal));assert.equal(h.read('typeof __A2_INJECTED'),'undefined');
  const unsafe=await fresh({storage:Object.fromEntries(h.store)});assert.equal(guide(unsafe).hypothesis,literal);assert.equal(unsafe.element('guideHypothesis').value,literal);assert.equal(unsafe.read('typeof __A2_INJECTED'),'undefined');
  const guideSource=fs.readFileSync(candidate,'utf8').split('/* V0.2a.2: learning navigation')[1].split('document.addEventListener("DOMContentLoaded"')[0];assert.doesNotMatch(guideSource,/innerHTML|eval\s*\(|new Function/);
  await h.edit('guideHypothesis','L'.repeat(2100));assert.equal(guide(h).hypothesis.length,2000);assert.equal(JSON.parse(h.store.get(guideKey)).hypothesis.length,2000);
  h.context.localStorage.setItem=()=>{throw Error('TEST_STORAGE_BLOCKED');};await h.edit('guideObservation','Nur für diesen Tab gespeichert.');
  assert.equal(JSON.parse(h.call('LS.get','learning')).observation,'Nur für diesen Tab gespeichert.');assert.match(h.element('storageNotice').textContent,/Dauerhaftes Speichern.*nicht verfügbar/);
  await enterNotes(h);h.element('guideNotes').open=true;const report=h.call('ca2GuideReport');await h.fire('btnGuideCopy');assert.equal(h.copied.at(-1),report);assert.match(h.element('guideNoteStatus').textContent,/kopiert/);
  h.context.navigator.clipboard.writeText=async()=>{throw Error('TEST_CLIPBOARD_BLOCKED');};await h.fire('btnGuideCopy');
  assert.equal(h.element('guideReport').value,report);assert.equal(h.element('guideReport').readOnly,true);assert.equal(h.element('guideReport').selected,true);assert.match(h.element('guideNoteStatus').textContent,/Strg\+C/);
  for(const outcome of ['resolve','reject']){
    const pending=deferred();h.context.navigator.clipboard.writeText=()=>pending.promise;
    const copy=h.fire('btnGuideCopy');await h.edit('guideObservation','Neue Beobachtung '+outcome);const current=h.element('guideReport').value;h.element('guideReport').selected=false;
    if(outcome==='resolve')pending.resolve();else pending.reject(Error('TEST_LATE_CLIPBOARD'));
    await copy;assert.equal(h.element('guideReport').value,current);assert.equal(h.element('guideReport').selected,false);assert.equal(h.element('guideNoteStatus').textContent,'');
  }
  const pending=deferred();h.context.navigator.clipboard.writeText=()=>pending.promise;const copying=h.fire('btnGuideCopy');await h.fire('btnGuideReset');const afterReset=h.element('guideReport').value;
  pending.reject(Error('TEST_RESET_DURING_COPY'));await copying;assert.equal(h.element('guideReport').value,afterReset);assert.deepEqual(guide(h),{...EMPTY,active:true});assert.equal(h.element('guideNoteStatus').textContent,'');
});
