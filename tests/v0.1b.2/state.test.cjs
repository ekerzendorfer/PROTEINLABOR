'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {fresh,probe,pickFile,load,pair,data,read,modelX,fixtures,file,deferred,PREFIX}=require('./support.cjs');
test.before(async()=>{const h=await fresh();console.log('b.2 state sources:',JSON.stringify(h.hashes));});

test('sequence-only swap preserves both records and headers, reverses direction, and roundtrips',async()=>{
  const h=await fresh({libraryAvailable:false});await probe(h);
  const before=data(h);assert.equal(h.element('btnSwapWTMut').disabled,false);
  await h.fire('btnSwapWTMut');
  assert.equal(h.read('baseRecord.seq'),'APDE');assert.equal(h.read('baseRecord.kind'),'mutation');
  assert.equal(h.read('mutantRecord.seq'),'ACDE');assert.equal(h.read('mutantRecord.kind'),'fasta');
  assert.equal(h.read('mutantRecord.baseSeq'),'APDE');assert.equal(h.read('mutantRecord.label'),'P2C');
  assert.deepEqual(read(h,'baseRecord.origin'),{parentSeq:'ACDE',parentHeader:'Probe',pos:2,from:'C',to:'P'});
  assert.equal(h.element('fastaWT').value,'>Probe_MUT_C2P\nAPDE');assert.equal(h.element('fastaMut').value,'>Probe\nACDE');
  assert.equal(h.element('mutPreset').value,'custom');assert.equal(h.element('mutFrom').value,'P');assert.equal(h.element('mutTo').value,'C');
  for(const id of ['btnCopyWT','btnCopyWTSeq','btnCopyMut','btnCopyMutSeq'])await h.fire(id);
  assert.deepEqual(h.copied,['>Probe_MUT_C2P\nAPDE','APDE','>Probe\nACDE','ACDE']);
  await h.fire('btnSwapWTMut');assert.deepEqual(data(h),before);
});

test('DNA provenance and exact original DNA input return with a double swap',async()=>{
  const h=await fresh();await probe(h,{dna:true});const before=data(h),dna=h.element('dna').value;
  await h.fire('btnSwapWTMut');assert.equal(h.element('dna').value,'');assert.equal(h.element('translationDetails').hidden,true);
  assert.equal(h.read('mutantRecord.kind'),'dna');assert.equal(h.read('mutantRecord.dnaText'),dna);
  await h.fire('btnSwapWTMut');assert.deepEqual(data(h),before);assert.equal(h.element('dna').value,dna);
  assert.equal(h.element('translationDetails').hidden,false);assert.equal(h.call('verifiedBase').seq,'ACDE');
});

test('structures, selected chains, source metadata, raw data and models follow the swapped sequences',async()=>{
  const h=await fresh();await pair(h);const before=data(h);
  assert.equal(modelX(h,'wt'),0);assert.equal(modelX(h,'mut'),100);
  await h.fire('btnOverlay');await h.edit('sync','wt_to_mut','change');h.element('hlResi').value='2';
  assert.equal(h.read('overlayActive'),false,'Camera coupling restores the separate models after a raw overlay');assert.ok(h.timers.size>0);
  await h.fire('btnSwapWTMut');
  assert.deepEqual(read(h,'structureRecords.wt'),before.structures.mut);assert.deepEqual(read(h,'structureRecords.mut'),before.structures.wt);
  assert.equal(modelX(h,'wt'),100);assert.equal(modelX(h,'mut'),0);
  for(const id of ['modelDataWT','modelDataMut'])assert.equal(h.element(id).dataset.assignment,'exact');
  for(const id of ['fileWT','fileMut'])assert.equal(h.element(id).files.length,0);
  for(const id of ['pdbWT','pdbMut','hlResi'])assert.equal(h.element(id).value,'');
  assert.equal(h.read('overlayActive'),false);assert.equal(h.element('sync').value,'off');assert.equal(h.timers.size,0);
  await h.fire('btnSwapWTMut');assert.deepEqual(data(h),before);assert.equal(modelX(h,'wt'),0);assert.equal(modelX(h,'mut'),100);
});

test('one-sided structures clear obsolete import errors from the empty side after swap and reverse swap',async()=>{
  const emptyStatus={wt:'Ausgangsstruktur noch nicht geladen.',mut:'Struktur der Vergleichsvariante noch nicht geladen.'};
  for(const loadedSide of ['wt','mut']){
    const h=await fresh();await probe(h);
    const suffix=loadedSide==='wt'?'WT':'Mut';
    const text=loadedSide==='wt'?fixtures.acdePdb:fixtures.apdePdb;
    await load(h,loadedSide,'retained.pdb',text);const before=data(h);
    await pickFile(h,loadedSide,'failed-followup.pdb','');await h.fire('btnLoad'+suffix);
    assert.match(h.element('modelStatus'+suffix).textContent,/Import nicht übernommen/);
    assert.deepEqual(data(h),before,'The failed import must preserve the one valid structure');
    for(let turn=0;turn<2;turn++){
      await h.fire('btnSwapWTMut');
      const emptySide=turn===0?loadedSide:(loadedSide==='wt'?'mut':'wt');
      const filledSide=emptySide==='wt'?'mut':'wt',emptySuffix=emptySide==='wt'?'WT':'Mut';
      assert.equal(h.read(`structureRecords.${emptySide}`),null);
      assert.equal(h.read(`structureRendered.${emptySide}`),false);
      assert.equal(h.element('modelStatus'+emptySuffix).textContent,emptyStatus[emptySide]);
      assert.equal(h.read(emptySide==='wt'?'vWT':'vMut').getNumModels(),0);
      assert.equal(h.read(`structureRecords.${filledSide}.text`),text);
      assert.equal(h.read(`structureRecords.${filledSide}.source.name`),'retained.pdb');
      assert.doesNotMatch(h.element('modelStatus'+(filledSide==='wt'?'WT':'Mut')).textContent,/Import nicht übernommen|nicht verfügbar/);
    }
    assert.deepEqual(data(h),before,'The reverse swap must restore the original complete datasets');
  }
});

test('explicit chain selection changes assignment and survives role swaps as structure metadata',async()=>{
  const h=await fresh();await probe(h);await load(h,'wt','two-chains.pdb',fixtures.differentChainsPdb);
  assert.equal(h.read('structureRecords.wt.selectedChain'),0);assert.equal(h.element('modelDataWT').dataset.assignment,'exact');
  await h.edit('chainWT','1','change');assert.equal(h.read('structureRecords.wt.selectedChain'),1);
  assert.equal(h.element('modelDataWT').dataset.assignment,'unmatched');
  await h.fire('btnSwapWTMut');assert.equal(h.read('structureRecords.mut.selectedChain'),1);
  assert.equal(h.element('chainMut').value,'1');assert.equal(h.element('modelDataMut').dataset.assignment,'unmatched');
});

test('a swapped mutation base restores only itself and its validated inverse choice, never old outputs or models',async()=>{
  const h=await fresh();await pair(h);await h.fire('btnSwapWTMut');
  const saved=h.store.get(PREFIX+'workspace'),record=JSON.parse(saved);
  assert.equal(record.schema,2);assert.equal(record.base.kind,'mutation');
  assert.ok(!('structureRecords'in record)&&!('mutantRecord'in record));
  const restored=await fresh({storage:{[PREFIX+'workspace']:saved}});
  assert.equal(restored.read('baseRecord.seq'),'APDE');assert.equal(restored.read('baseRecord.header'),'Probe_MUT_C2P');
  assert.deepEqual(read(restored,'baseRecord.origin'),record.base.origin);
  assert.equal(restored.element('mutPreset').value,'custom');assert.equal(restored.element('mutFrom').value,'P');assert.equal(restored.element('mutTo').value,'C');
  assert.equal(restored.read('mutantRecord'),null);assert.deepEqual(read(restored,'structureRecords'),{wt:null,mut:null});
  assert.equal(restored.element('fastaMut').value,'');assert.equal(restored.viewers.length,0);
  await restored.fire('btnApplyMutation');assert.equal(restored.read('mutantRecord.seq'),'ACDE');
  assert.equal(restored.element('fastaMut').value,'>Probe_MUT_C2P_MUT_P2C\nACDE');
});

test('corrupt mutation provenance cannot be restored as a trusted mutation; b.1 and generic storage stay separate',async()=>{
  const h=await fresh();await probe(h);await h.fire('btnSwapWTMut');const saved=JSON.parse(h.store.get(PREFIX+'workspace'));
  saved.base.origin.from='A';
  const restored=await fresh({storage:{[PREFIX+'workspace']:JSON.stringify(saved)}});
  assert.equal(restored.read('baseRecord'),null);assert.equal(restored.element('btnCopyWT').disabled,true);
  const foreign={'chemki.proteinlab.v01b1.workspace':JSON.stringify(saved),protein:'ACDE',fastaWT:'>legacy\nACDE'};
  const clean=await fresh({storage:foreign});assert.equal(clean.read('baseRecord.kind'),'reference');assert.equal(clean.read('baseRecord.seq.length'),260);
  for(const [key,value]of Object.entries(foreign))assert.equal(clean.store.get(key),value);
});

test('defaults and Reset clear structures, inputs, render controls and mutant; Reset preserves unrelated storage',async()=>{
  for(const button of ['btnLoadDefaults','btnResetAll']){
    const seed={protein:'FOREIGN',[PREFIX+'unknown-future-key']:'KEEP','chemki.proteinlab.v01b1.workspace':'KEEP_B1'};
    const h=await fresh({storage:seed});await pair(h);await h.fire('btnOverlay');await h.edit('sync','wt_to_mut','change');
    for(const [id,value]of Object.entries({style:'stick',color:'chain',pocketRadius:'12',pocketStyle:'stick',hlResi:'2',pdbWT:'3HS4',pdbMut:'1ABC'}))h.element(id).value=value;
    await h.fire(button);
    assert.equal(h.read('baseRecord.kind'),'reference');assert.equal(h.read('baseRecord.seq.length'),260);assert.equal(h.read('mutantRecord'),null);
    assert.deepEqual(read(h,'structureRecords'),{wt:null,mut:null});assert.equal(h.read('wtRaw'),null);assert.equal(h.read('mutRaw'),null);
    assert.ok(h.viewers.every(viewer=>viewer.models.length===0));assert.equal(h.timers.size,0);
    for(const id of ['dna','fastaMut','mutPos','mutFrom','mutTo','pdbWT','pdbMut','hlResi'])assert.equal(h.element(id).value,'',button+': '+id);
    for(const id of ['fileWT','fileMut'])assert.equal(h.element(id).files.length,0);
    for(const [id,value]of Object.entries({mutPreset:'H64P',style:'cartoon',color:'spectrum',pocketRadius:'6',pocketStyle:'cartoon',sync:'off'}))assert.equal(h.element(id).value,value);
    for(const id of ['btnSwapWTMut','btnOverlay','sync','btnShotWT','btnShotMut','btnExitComplex'])assert.equal(h.element(id).disabled,true);
    for(const [key,value]of Object.entries(seed))assert.equal(h.store.get(key),value);
    assert.equal(h.storageCalls.some(call=>call.operation==='clear'),false);
    assert.ok(h.storageCalls.every(call=>!call.key||call.key.startsWith(PREFIX)));
  }
});

test('complex context blocks swap/pair controls; leaving it keeps both sequences and the right structure',async()=>{
  const h=await fresh();await pair(h);const before=data(h);
  const loaded=await h.call('readStructureFile',file('synthetic-reference.pdb',fixtures.acdePdb));
  h.call('installStructure','wt',loaded,'complex');
  assert.equal(h.call('associationFor','wt').status,'reference');
  for(const id of ['btnSwapWTMut','btnOverlay','sync','style','color','btnHighlight'])assert.equal(h.element(id).disabled,true);
  const complex=data(h);assert.throws(()=>h.call('swapVariants'),/Komplexansicht/);assert.deepEqual(data(h),complex);
  await h.fire('btnExitComplex');
  assert.deepEqual(read(h,'baseRecord'),before.base);assert.deepEqual(read(h,'mutantRecord'),before.variant);
  assert.equal(h.read('structureRecords.wt'),null);assert.deepEqual(read(h,'structureRecords.mut'),before.structures.mut);
  assert.equal(modelX(h,'mut'),100);assert.equal(h.element('btnSwapWTMut').disabled,false);assert.equal(h.element('btnOverlay').disabled,true);
});

test('late clipboard responses after swap cannot restore feedback or copy fallback for the former role',async()=>{
  for(const side of ['WT','Mut'])for(const failure of [false,true]){
    const h=await fresh();await probe(h);const pending=deferred();h.context.navigator.clipboard.writeText=()=>pending.promise;
    const copying=h.fire('btnCopy'+side);await h.fire('btnSwapWTMut');
    const statusId=side==='WT'?'fastaStatus':'mutationStatus',status=h.element(statusId).textContent;
    if(failure)pending.reject(Error('old permission failure'));else pending.resolve();await copying;
    assert.equal(h.element(statusId).textContent,status);assert.equal(h.element('manualCopy'+side).hidden,true);assert.equal(h.element('copyFallback'+side).value,'');
  }
});

test('creating a new inverse mutation after swap keeps the current left structure and removes the former right structure',async()=>{
  const h=await fresh();await pair(h);await h.fire('btnSwapWTMut');const left=read(h,'structureRecords.wt');
  await h.fire('btnApplyMutation');
  assert.equal(h.read('mutantRecord.seq'),'ACDE');assert.equal(h.read('mutantRecord.label'),'P2C');
  assert.deepEqual(read(h,'mutantRecord.origin'),{parentSeq:'APDE',parentHeader:'Probe_MUT_C2P',pos:2,from:'P',to:'C'});
  assert.deepEqual(read(h,'structureRecords.wt'),left);assert.equal(h.read('structureRecords.mut'),null);assert.equal(modelX(h,'wt'),100);
});

test('file responses after swap, defaults, Reset or source edit cannot replace the state established meanwhile',async()=>{
  for(const side of ['wt','mut'])for(const action of ['swap','defaults','reset','source']){
    const h=await fresh();await pair(h);const pending=deferred(),suffix=side==='wt'?'WT':'Mut';
    h.element('file'+suffix).files=[{name:'late.pdb',size:10,text:()=>pending.promise}];
    await h.fire('file'+suffix,'change');const loading=h.fire('btnLoad'+suffix);
    if(action==='source')await h.edit('pdb'+suffix,'1ABC');
    else await h.fire({swap:'btnSwapWTMut',defaults:'btnLoadDefaults',reset:'btnResetAll'}[action]);
    const after=data(h),status=h.element('modelStatus'+suffix).textContent;
    pending.resolve(fixtures.apdePdb);await loading;
    assert.deepEqual(data(h),after,side+'/'+action);assert.equal(h.element('modelStatus'+suffix).textContent,status,side+'/'+action);
  }
});
