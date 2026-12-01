'use strict';

const assert=require('node:assert/strict'),test=require('node:test'),crypto=require('node:crypto');
const {fresh,AREAS,select,areaOf,visible,epoch,counters,geometryFor,tick,model,pairVisible,referenceVisible,
  probe,load,fixtures,file,deferred,pdb,read,plain,styles,shapeSnapshot,geometrySnapshot,viewState,moveView,sameView,atomAt}=require('./support.cjs');
const digest=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const records=h=>digest(read(h,'({baseRecord,mutantRecord,structureRecords,wtRaw,wtFmt,mutRaw,mutFmt})'));
const seqFields=h=>Object.fromEntries(['dna','protein','fastaWT','fastaMut','mutPreset','mutPos','mutFrom','mutTo','pdbWT','pdbMut'].map(id=>[id,h.element(id).value]));
const liveTimers=h=>[...h.timers.values()].filter(t=>t.repeat);
const navRoundtrip=(h,back)=>{for(const area of ['sequence','comparison','function',back])select(h,area);};

test.before(async()=>{const h=await fresh();console.log('V0.2a.1 lifecycle sources:',JSON.stringify(h.hashes));});

test('entry requires an explicit area; real ancestor panels, navigation ARIA and focus select only one area without creating empty viewers',async()=>{
  const h=await fresh();
  assert.equal(h.read('activeWorkArea'),null);assert.equal(h.viewers.length,0);
  assert.equal(h.element('workAreaIntro').hidden,false);
  for(const [area,[panel,nav,heading]]of Object.entries(AREAS)){
    assert.equal(h.element(panel).hidden,true,area);assert.equal(h.element(nav).getAttribute('aria-pressed'),'false');
    assert.equal(h.element(nav).getAttribute('aria-controls'),panel);
    assert.equal(h.element(panel).getAttribute('aria-labelledby'),heading);
  }
  assert.equal(areaOf(h.element('dna')),'sequence');assert.equal(areaOf(h.element('fastaMut')),'sequence');
  assert.equal(areaOf(h.element('fileWT')),'comparison');assert.equal(areaOf(h.element('viewerMut')),'comparison');
  assert.equal(areaOf(h.element('proteinFade')),'function');assert.equal(areaOf(h.element('btnLoadComplex')),'function');
  const before=records(h),revision=epoch(h);
  for(const [area,[panel,nav,heading]]of Object.entries(AREAS)){
    await h.fire(nav);assert.equal(h.read('activeWorkArea'),area);assert.equal(h.element('workAreaIntro').hidden,true);
    for(const [other,[otherPanel,otherNav]]of Object.entries(AREAS)){
      assert.equal(h.element(otherPanel).hidden,other!==area);assert.equal(h.element(otherNav).getAttribute('aria-pressed'),String(other===area));
    }
    assert.equal(h.context.document.activeElement,h.element(heading));assert.equal(visible(h.element(panel)),true);
    assert.equal(h.viewers.length,0);assert.equal(records(h),before);assert.deepEqual(epoch(h),revision);
  }
});

test('a late hidden import is retained without an error, rendered once on opening, and never constructs a zero-sized viewer',async()=>{
  const h=await fresh();select(h,'sequence');await probe(h);select(h,'comparison');
  const pending=deferred();h.element('fileWT').files=[{name:'late-acde.pdb',size:100,text:()=>pending.promise}];
  await h.fire('fileWT','change');const loading=h.fire('btnLoadWT'),revision=epoch(h);
  select(h,'sequence');assert.deepEqual(epoch(h),revision);pending.resolve(fixtures.acdePdb);await loading;
  assert.equal(h.read('structureRecords.wt.text'),fixtures.acdePdb);assert.equal(h.read('renderDeferred.wt'),true);
  assert.equal(h.read('structureRendered.wt'),false);assert.equal(h.viewers.length,0);
  assert.doesNotMatch(h.element('modelStatusWT').textContent,/fehlgeschlagen|nicht verfügbar/i);
  assert.equal(h.element('btnShotWT').disabled,true);
  h.setBox('viewerWT',0,420);select(h,'comparison');assert.equal(h.viewers.length,0);assert.equal(h.read('renderDeferred.wt'),true);
  h.setBox('viewerWT',640,0);select(h,'comparison');assert.equal(h.viewers.length,0);
  h.setBox('viewerWT',640,420);select(h,'comparison');
  const v=model(h),built=counters(v);assert.equal(h.viewers.length,1);assert.equal(model(h,'mut'),null);
  assert.equal(built.addModel,1);assert.equal(built.render,1);assert.equal(h.read('renderDeferred.wt'),false);assert.equal(h.read('structureRendered.wt'),true);
  assert.ok(geometryFor(h)[0].vertices>0);const camera=moveView(v),geometry=geometryFor(h);
  navRoundtrip(h,'comparison');assert.equal(model(h),v);assert.equal(counters(v).addModel,built.addModel);assert.equal(counters(v).render,built.render);
  assert.equal(counters(v).zoomTo,built.zoomTo);assert.deepEqual(geometryFor(h),geometry);sameView(v.getView(),camera);assert.deepEqual(epoch(h),revision);
  assert.ok(h.creationBoxes.every(box=>box.connected&&box.width>0&&box.height>0));
});

test('navigation preserves sequence provenance, sources, models, marked residues, raw overlay and both cameras without refitting',async()=>{
  const h=await fresh();await pairVisible(h);await h.edit('hlResi','2');await h.fire('btnHighlight');
  for(const withOverlay of [false,true]){
    if(withOverlay)await h.fire('btnOverlay');
    const viewers=[model(h),model(h,'mut')],models=viewers.map(v=>[...v.models]);
    const camera=viewers.map(moveView),before=records(h),fields=seqFields(h),revision=epoch(h);
    const geoms=[geometryFor(h),geometryFor(h,'mut')],stylesBefore=viewers.map(v=>digest(v.selectedAtoms({}).map(a=>a.style)));
    const counts=viewers.map(counters);assert.equal(h.read('overlayActive'),withOverlay);
    navRoundtrip(h,'comparison');
    assert.equal(records(h),before);assert.deepEqual(seqFields(h),fields);assert.deepEqual(epoch(h),revision);assert.equal(h.read('overlayActive'),withOverlay);
    viewers.forEach((v,i)=>{assert.equal(model(h,i?'mut':'wt'),v);assert.deepEqual(v.models,models[i]);sameView(v.getView(),camera[i]);
      assert.equal(digest(v.selectedAtoms({}).map(a=>a.style)),stylesBefore[i]);
      for(const field of ['addModel','render','zoomTo'])assert.equal(counters(v)[field],counts[i][field],field);});
    assert.deepEqual([geometryFor(h),geometryFor(h,'mut')],geoms);assert.equal(h.viewers.length,2);
  }
});

test('a reference completed while hidden is built once directly with its final curated AZM and Zn representation',async()=>{
  const h=await fresh();select(h,'function');const loading=h.fire('btnLoadComplex'),request=h.requests.at(-1),revision=epoch(h);
  select(h,'sequence');request.respond(pdb);await loading;
  assert.equal(h.read('inComplexContext()'),true);assert.ok(h.read('structureRecords.wt.reference'));
  assert.equal(h.read('renderDeferred.wt'),true);assert.equal(h.viewers.length,0);assert.deepEqual(epoch(h),revision);
  assert.equal(h.element('viewerWT').parentElement,h.element('complexViewerHost'));
  assert.doesNotMatch(h.element('complexStatus').textContent,/fehlgeschlagen|nicht verfügbar/i);
  select(h,'function');const v=model(h);assert.equal(counters(v).addModel,1);assert.equal(counters(v).render,1);
  assert.equal(h.read('structureRendered.wt'),true);assert.equal(h.read('renderDeferred.wt'),false);assert.equal(model(h,'mut'),null);
  const ligand=v.selectedAtoms({chain:'A',resi:701,resn:'AZM'});assert.equal(ligand.length,13);
  assert.ok(ligand.every(atom=>atom.style.stick&&atom.style.sphere));
  const zinc=atomAt(v,{chain:'A',resi:301,resn:'ZN',atom:'ZN'});assert.equal(zinc.style.sphere.color,'#7c3aed');
  assert.ok(v.selectedAtoms({resn:'AZM'}).filter(a=>a.resi!==701).every(a=>Object.keys(a.style).length===0));
  assert.ok(geometryFor(h)[0].vertices>0);const before=counters(v);navRoundtrip(h,'function');
  assert.equal(counters(v).addModel,before.addModel);assert.equal(counters(v).render,before.render);assert.equal(counters(v).zoomTo,before.zoomTo);
});

test('reference navigation preserves fade, marker, connection geometry and camera; the comparison context link restores the actual scene',async()=>{
  const h=await fresh(),v=await referenceVisible(h);
  await h.fire('btnShowPocket');await h.edit('pocketStyle','both','change');await h.edit('proteinFade','50');
  await h.fire('btnToggleContacts');await h.fire('btnToggleHBonds');await h.fire('btnToggleCoordination');
  await h.edit('referencePos','94');await h.fire('btnMapReference');
  const camera=moveView(v),geometry=geometryFor(h),shapes=shapeSnapshot(v),state=viewState(h),before=records(h),revision=epoch(h),count=counters(v);
  select(h,'sequence');select(h,'comparison');
  assert.equal(h.element('complexMovedNotice').hidden,false);assert.equal(h.element('btnShotWT').disabled,true);assert.equal(h.element('btnShotPocket').disabled,true);
  await h.fire('showFunctionFromComparison');assert.equal(h.read('activeWorkArea'),'function');
  assert.equal(h.element('viewerWT').parentElement,h.element('complexViewerHost'));assert.equal(h.element('btnShotPocket').disabled,false);
  assert.equal(h.element('btnShotWT').disabled,true);assert.deepEqual(viewState(h),state);assert.equal(records(h),before);assert.deepEqual(epoch(h),revision);
  assert.deepEqual(geometryFor(h),geometry);assert.deepEqual(shapeSnapshot(v),shapes);sameView(v.getView(),camera);
  assert.equal(counters(v).render,count.render);assert.equal(counters(v).addModel,count.addModel);assert.equal(counters(v).zoomTo,count.zoomTo);
  assert.equal(h.element('proteinFadeValue').textContent,'50 %');assert.equal(h.viewers.length,1);
});

test('reset and replacement invalidate deferred work, while navigation alone never invalidates a current request',async()=>{
  for(const action of ['btnLoadDefaults','btnResetAll']){
    const h=await fresh();select(h,'sequence');await probe(h);await load(h,'wt','deferred.pdb',fixtures.acdePdb);
    assert.equal(h.read('renderDeferred.wt'),true);const old=epoch(h);await h.fire(action);
    assert.ok(epoch(h).wt>old.wt);assert.equal(h.read('structureRecords.wt'),null);assert.equal(h.read('renderDeferred.wt'),false);
    select(h,'comparison');assert.equal(h.viewers.length,0);assert.equal(h.element('btnShotWT').disabled,true);
  }
  const h=await fresh();select(h,'sequence');await probe(h);
  await load(h,'wt','old-deferred.pdb',fixtures.acdePdb);await load(h,'wt','new-deferred.pdb',fixtures.apdePdb);
  assert.equal(h.viewers.length,0);select(h,'comparison');assert.equal(counters(model(h)).addModel,1);
  assert.equal(h.read('structureRecords.wt.source.name'),'new-deferred.pdb');assert.equal(model(h).selectedAtoms({atom:'CA'})[0].x,100);
  select(h,'function');const oldLoad=h.fire('btnLoadComplex'),request=h.requests.at(-1);
  select(h,'sequence');await h.fire('btnResetAll');const after=records(h),revision=epoch(h);
  request.respond(pdb);await oldLoad;select(h,'function');
  assert.equal(records(h),after);assert.deepEqual(epoch(h),revision);assert.equal(h.read('structureRecords.wt'),null);assert.equal(h.read('renderDeferred.wt'),false);
  assert.equal(model(h).getNumModels(),0);
});

test('camera sync pauses while the comparison is hidden and resumes its existing relative zoom without a new fit or interval',async()=>{
  const h=await fresh();await pairVisible(h);const left=model(h),right=model(h,'mut');await h.edit('sync','wt_to_mut','change');
  assert.equal(liveTimers(h).length,1);const timer=h.read('syncTimer'),initialDistance=right.getPerceivedDistance();
  left.zoom(2);tick(h);assert.ok(Math.abs(right.getPerceivedDistance()-initialDistance/2)<1e-8);
  const before=right.getView(),counts=[counters(left),counters(right)],revision=epoch(h);
  select(h,'sequence');left.zoom(1.5);tick(h);tick(h);sameView(right.getView(),before,'Hidden follower does not move');
  assert.equal(h.element('sync').value,'wt_to_mut');assert.equal(h.read('syncTimer'),timer);assert.equal(liveTimers(h).length,1);
  select(h,'comparison');assert.equal(counters(left).zoomTo,counts[0].zoomTo);assert.equal(counters(right).zoomTo,counts[1].zoomTo);
  tick(h);assert.ok(Math.abs(right.getPerceivedDistance()-initialDistance/3)<1e-8);sameView(right.getView().slice(0,3),before.slice(0,3),'Own centre retained');
  assert.deepEqual(epoch(h),revision);assert.equal(h.read('syncTimer'),timer);assert.equal(liveTimers(h).length,1);
});

test('PNG controls follow the visible scene and context, with independent comparison and reference export routes',async()=>{
  const h=await fresh();await pairVisible(h);
  for(const id of ['btnShotWT','btnShotMut']){assert.equal(areaOf(h.element(id)),'comparison');assert.equal(h.element(id).disabled,false);await h.fire(id);}
  assert.equal(h.downloads.length,2);assert.equal(h.element('btnShotPocket').disabled,true);
  select(h,'sequence');for(const id of ['btnShotWT','btnShotMut','btnShotPocket'])assert.equal(h.element(id).disabled,true);
  const count=h.downloads.length;for(const id of ['btnShotWT','btnShotMut','btnShotPocket'])await h.fire(id);assert.equal(h.downloads.length,count);
  await referenceVisible(h);assert.equal(h.element('btnShotWT').disabled,true);assert.equal(h.element('btnShotMut').disabled,true);assert.equal(h.element('btnShotPocket').disabled,false);
  await h.fire('btnShotPocket');assert.match(h.downloads.at(-1).name,/3HS4/);
  select(h,'comparison');assert.equal(h.element('btnShotWT').disabled,true);assert.equal(h.element('btnShotPocket').disabled,true);assert.equal(h.element('btnShotMut').disabled,false);
  await h.fire('btnShotMut');assert.match(h.downloads.at(-1).name,/Vergleich/);
  assert.ok(h.downloads.every(download=>download.href==='data:image/png;base64,AAAA'));
});

test('resize and render failures retain validated sources and disable only the affected scene and exports',async()=>{
  const h=await fresh();await pairVisible(h);const left=model(h),right=model(h,'mut'),before=records(h),rightGeometry=geometryFor(h,'mut');
  select(h,'sequence');const resize=left.resize;left.resize=()=>{throw Error('TEST_LEFT_RESIZE');};select(h,'comparison');
  assert.equal(records(h),before);assert.equal(h.read('structureRendered.wt'),false);assert.equal(h.read('structureRendered.mut'),true);
  assert.equal(h.element('btnShotWT').disabled,true);assert.equal(h.element('btnShotMut').disabled,false);
  assert.match(h.element('modelStatusWT').textContent,/TEST_LEFT_RESIZE/);assert.deepEqual(geometryFor(h,'mut'),rightGeometry);
  assert.equal(model(h,'mut'),right);left.resize=resize;await load(h,'wt','recovered.pdb',fixtures.acdePdb);assert.equal(h.read('structureRendered.wt'),true);
  select(h,'sequence');await load(h,'mut','new-hidden.pdb',fixtures.apdePdb);const retained=records(h),leftGeometry=geometryFor(h),render=right.render;
  right.render=()=>{throw Error('TEST_RIGHT_RENDER');};select(h,'comparison');
  assert.equal(records(h),retained);assert.equal(h.read('structureRendered.wt'),true);assert.equal(h.read('structureRendered.mut'),false);
  assert.equal(h.element('btnShotWT').disabled,false);assert.equal(h.element('btnShotMut').disabled,true);
  assert.match(h.element('modelStatusMut').textContent,/TEST_RIGHT_RENDER/);assert.deepEqual(geometryFor(h),leftGeometry);
  assert.equal(h.element('btnCopyWT').disabled,false);assert.equal(h.element('btnCopyMut').disabled,false);right.render=render;
});

test('sequence validation, mutation and FASTA copying remain available without any WebGL library',async()=>{
  const h=await fresh({libraryAvailable:false});await h.fire('navSequence');await probe(h);
  assert.equal(h.read('baseRecord.seq'),'ACDE');assert.equal(h.read('mutantRecord.seq'),'APDE');
  for(const id of ['btnCopyWT','btnCopyMut'])await h.fire(id);
  assert.deepEqual(h.copied,['>Probe\nACDE','>Probe_MUT_C2P\nAPDE']);
  select(h,'comparison');select(h,'function');select(h,'sequence');assert.equal(h.viewers.length,0);
  await h.edit('mutTo','Z');await h.fire('btnApplyMutation');assert.equal(h.read('mutantRecord'),null);assert.equal(h.element('btnCopyMut').disabled,true);
  await h.edit('mutTo','P');await h.fire('btnApplyMutation');assert.equal(h.read('mutantRecord.seq'),'APDE');assert.equal(h.element('btnCopyMut').disabled,false);
  for(const id of ['btnShotWT','btnShotMut','btnShotPocket'])assert.equal(h.element(id).disabled,true);
});

test('the pinned clear/show path submits an empty scene after hidden Reset or sequence invalidation, so a model is not merely removed from an internal array',async()=>{
  for(const action of ['reset','sequence']){
    const h=await fresh();await pairVisible(h);const viewers=[model(h),model(h,'mut')];
    for(const v of viewers){
      const real=h.library.GLViewer.prototype;v.drawSubmissions=[];
      // Exercise the real pinned clear -> show -> renderer.render calls.
      // Only GPU rasterization and projection-matrix output are simulated.
      v.scene={children:[v.modelGroup],fog:{near:0,far:1}};
      v.camera.position=new h.library.Vector3(0,0,150);v.camera.updateProjectionMatrix=()=>{};
      v.fov=20;v.ASPECT=640/420;v.fogStart=0;v.fogEnd=1;v.linkedViewers=[];v._viewer=v;
      v.pendingSurfaceMaterials=new Set();
      for(const name of ['removeAllSurfaces','removeAllModels','disposeUnusedSurfaceMaterials','cancelInteractiveRender','setSlabAndFog'])v[name]=real[name];
      v.renderer.render=scene=>v.drawSubmissions.push(plain(geometrySnapshot(scene)));
      v.show=function(...args){this.calls.push(['show']);return real.show.apply(this,args);};
      v.clear=function(){this.calls.push(['clear']);return real.clear.call(this);};
      v.show();assert.ok(v.drawSubmissions.at(-1).vertices>0,'Positive control: a molecular scene was submitted before hiding');
    }
    select(h,'sequence');assert.equal(visible(h.element('viewerWT')),false);assert.equal(visible(h.element('viewerMut')),false);
    if(action==='reset')await h.fire('btnResetAll');else await h.edit('protein','ACDF');
    assert.deepEqual(read(h,'structureRecords'),{wt:null,mut:null});
    for(const v of viewers){
      assert.equal(v.models.length,0);assert.equal(v.drawSubmissions.at(-1).vertices,0,'The final submitted scene is blank');
      assert.equal(v.drawSubmissions.at(-1).meshes.length,0,'No old geometry is still submitted');
    }
    select(h,'comparison');
    for(const v of viewers){assert.equal(v.drawSubmissions.at(-1).vertices,0);assert.equal(v.getNumModels(),0);}
    assert.equal(h.element('btnShotWT').disabled,true);assert.equal(h.element('btnShotMut').disabled,true);
  }
});
