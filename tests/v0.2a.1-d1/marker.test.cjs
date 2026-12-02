'use strict';

const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),test=require('node:test');
const {fresh,freshParent,candidate,parent,EXPECTED_PARENT,modes,styles,levels,configure,marked,atomStyles,assertMarker,
  select,referenceVisible,model,geometryFor,epoch,counters,viewState,read,plain,probe,load,fixtures,moveView,sameView,
  colorBuffers,assertFaded,protectedStyles,shapeSnapshot}=require('./support.cjs');
const digest=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const molecularState=h=>digest(read(h,'({baseRecord,mutantRecord,structureRecords,wtRaw,wtFmt,mutRaw,mutFmt})'));

test.before(async()=>{const h=await fresh();console.log('D1 sources:',JSON.stringify(h.hashes));});

test('without a marker, all six mode/style combinations preserve the parent geometry, colors, shapes and camera; only approved script literals differ',async()=>{
  const scripts=html=>[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>match[1]).join('\n');
  const original=scripts(fs.readFileSync(parent,'utf8'));let changed=scripts(fs.readFileSync(candidate,'utf8'));
  for(const [from,to]of [['chemki.proteinlab.v02a1d1.','chemki.proteinlab.v02a1.'],["reference:'#65a30d'","reference:'#c65a0a'"],['Hellgrün: P00918','Orange: P00918'],['Hellgrün markiert und herangezoomt.','Orange markiert und herangezoomt.']]){
    assert.equal(changed.split(from).length,2,'Exactly one approved script literal: '+from);changed=changed.replace(from,to);
  }
  assert.ok(changed===original,'Scientific, camera, resize and navigation JavaScript stays unchanged');
  for(const mode of modes)for(const style of styles){
    const h=await fresh(),p=await freshParent();await configure(h,{mode,style});await configure(p,{mode,style});
    assert.deepEqual(geometryFor(h),geometryFor(p));assert.deepEqual(atomStyles(h),atomStyles(p));
    assert.deepEqual(shapeSnapshot(model(h)),shapeSnapshot(model(p)));assert.deepEqual(viewState(h),viewState(p));sameView(model(h).getView(),model(p).getView());
    assert.ok(h.store.size>0);assert.ok([...h.store.keys()].every(key=>key.startsWith('chemki.proteinlab.v02a1d1.')));
    assert.match(h.html,/V0\.2a\.1-D1/);assert.match(h.html,/Referenzrest: hellgrün/);
  }
});

test('H94 is the approved green in all three representations at 0/45/80 percent, including its coordinating donor N; unrelated atom styles match the parent',async()=>{
  for(const style of styles){
    const h=await fresh(),p=await freshParent();await configure(h,{style,marker:94});await configure(p,{style,marker:94});
    for(const percent of levels){
      await h.edit('proteinFade',String(percent));await p.edit('proteinFade',String(percent));
      const observed=assertMarker(h,percent);console.log('D1 marker vertices:',JSON.stringify({style,...observed}));
      assert.equal(geometryFor(h)[0].geometry,geometryFor(p)[0].geometry,'Reference color cannot alter molecular geometry');
      assert.notEqual(geometryFor(h)[0].appearance,geometryFor(p)[0].appearance,'The approved visual change must reach the render arrays');
      assert.deepEqual(atomStyles(h,atom=>!marked(atom)),atomStyles(p,atom=>!marked(atom)),'Only the chosen reference residue changes color');
      for(const [,atomStyle]of atomStyles(p,marked))for(const layer of Object.values(atomStyle))assert.equal(layer.color,EXPECTED_PARENT[percent]);
      assert.deepEqual(protectedStyles(h),protectedStyles(p));assert.deepEqual(shapeSnapshot(model(h)),shapeSnapshot(model(p)));
      assert.deepEqual(viewState(h),viewState(p));sameView(model(h).getView(),model(p).getView());
    }
  }
});

test('all visible protein layers fade uniformly while AZM, Zn, connection bodies, model identity and camera remain unchanged in full and pocket modes',async()=>{
  for(const mode of modes)for(const style of styles){
    const h=await fresh(),v=await configure(h,{mode,style,marker:94}),originalModel=v.getModel(0),camera=moveView(v);
    const colors=colorBuffers(h,{classify:true}),geometry=geometryFor(h),shapes=shapeSnapshot(v),protectedBefore=protectedStyles(h),palette=plain(h.library.elementColors.Jmol);
    const state=viewState(h);delete state.proteinFade;
    for(const percent of [45,80]){
      await h.edit('proteinFade',String(percent));assertMarker(h,percent);
      assertFaded(colorBuffers(h),colors,percent);
      assert.equal(geometryFor(h)[0].geometry,geometry[0].geometry);assert.equal(v.getModel(0),originalModel);assert.equal(v.getNumModels(),1);
      assert.deepEqual(shapeSnapshot(v),shapes);assert.deepEqual(protectedStyles(h),protectedBefore);assert.deepEqual(plain(h.library.elementColors.Jmol),palette);
      const after=viewState(h);delete after.proteinFade;assert.deepEqual(after,state);sameView(v.getView(),camera);
    }
    await h.fire('btnResetProteinFade');assertMarker(h,0);assert.deepEqual(geometryFor(h),geometry);sameView(v.getView(),camera);
  }
});

test('mapping, sequence provenance, both models, marker, fade, source and camera survive navigation without rebuilding or refitting',async()=>{
  const h=await fresh(),p=await freshParent();select(h,'sequence');await probe(h);select(h,'comparison');await load(h,'mut','probe-apde.pdb',fixtures.apdePdb);
  const v=await configure(h,{mode:'pocket',style:'both',marker:94,percent:45});await configure(p,{marker:94});
  for(const position of [1,94,126,260])assert.deepEqual(plain(h.call('complexResidueMapping',position)),plain(p.call('complexResidueMapping',position)));
  const mappingFeedback=h.element('referenceMappingStatus').textContent;
  const legend=h.html.match(/<div class="complexLegend">([\s\S]*?)<\/div>/)?.[1]||'';
  assert.match(mappingFeedback,/Hellgrün markiert und herangezoomt\./);assert.match(legend,/Referenzrest: hellgrün/);
  assert.doesNotMatch(mappingFeedback+'\n'+legend,/orange/i);assert.ok(v.labels.some(label=>label.text==='Hellgrün: P00918 H94 → A HIS94'));
  const right=model(h,'mut'),models=[v.getModel(0),right.getModel(0)],cameras=[moveView(v),moveView(right)],before=molecularState(h),revision=epoch(h),state=viewState(h);
  const geoms=[geometryFor(h),geometryFor(h,'mut')],shapes=shapeSnapshot(v),counts=[counters(v),counters(right)];
  for(const area of ['sequence','comparison','function'])select(h,area);
  assert.equal(molecularState(h),before);assert.deepEqual(epoch(h),revision);assert.deepEqual(viewState(h),state);
  assert.deepEqual([geometryFor(h),geometryFor(h,'mut')],geoms);assert.deepEqual(shapeSnapshot(v),shapes);assert.equal(h.viewers.length,2);
  for(const [i,viewer]of [v,right].entries()){
    assert.equal(viewer.getModel(0),models[i]);sameView(viewer.getView(),cameras[i]);
    for(const field of ['addModel','render','zoomTo'])assert.equal(counters(viewer)[field],counts[i][field],field);
  }
  assertMarker(h,45);assert.equal(h.element('proteinFadeValue').textContent,'45 %');assert.equal(h.element('btnShotPocket').disabled,false);
  assert.equal(h.element('referenceMappingStatus').textContent,mappingFeedback,'Navigation retains the consistent green mapping feedback');
});

test('clearing the marker preserves the camera and restores the unmarked parent appearance; remapping keeps the parent’s explicit residue fit',async()=>{
  for(const style of styles){
    const h=await fresh(),p=await freshParent(),v=await configure(h,{mode:'pocket',style,marker:94,percent:45});await configure(p,{mode:'pocket',style,percent:45});
    const markedGeometry=geometryFor(h),markedStyles=atomStyles(h),camera=moveView(v),originalModel=v.getModel(0),count=counters(v);
    await h.fire('btnClearReference');assert.equal(viewState(h).referencePosition,null);assert.equal(h.element('referencePos').value,'');
    assert.deepEqual(geometryFor(h),geometryFor(p));assert.deepEqual(atomStyles(h),atomStyles(p));assert.deepEqual(shapeSnapshot(v),shapeSnapshot(model(p)));
    assert.ok(!v.labels.some(label=>label.text.startsWith('Hellgrün:')));assert.equal(viewState(h).proteinFade,45);sameView(v.getView(),camera);
    assert.equal(counters(v).zoomTo,count.zoomTo,'Clearing the reference does not refit');
    model(p).setView(camera);await p.edit('referencePos','94');await p.fire('btnMapReference');
    await h.edit('referencePos','94');await h.fire('btnMapReference');assertMarker(h,45);
    assert.deepEqual(geometryFor(h),markedGeometry);assert.deepEqual(atomStyles(h),markedStyles);assert.equal(v.getModel(0),originalModel);sameView(v.getView(),model(p).getView());
    assert.equal(counters(v).addModel,count.addModel);assert.equal(counters(v).zoomTo,count.zoomTo+1,'Showing a reference position explicitly fits that residue, as in the parent');
  }
});

test('Reset, defaults and a new reference clear the marker and fade and restore the unmarked default scene',async()=>{
  const p=await freshParent();await configure(p,{overlays:false});
  for(const action of ['btnResetAll','btnLoadDefaults','newReference']){
    const h=await fresh();await configure(h,{mode:'pocket',style:'stick',marker:94,percent:80});
    if(action==='newReference')await referenceVisible(h);
    else{
      await h.fire(action);assert.equal(h.read('structureRecords.wt'),null);assert.equal(model(h).getNumModels(),0);
      assert.equal(h.element('proteinFade').disabled,true);assert.equal(h.element('btnShotPocket').disabled,true);
    }
    assert.deepEqual(viewState(h),viewState(p));assert.equal(h.element('referencePos').value,'');assert.equal(h.element('proteinFadeValue').textContent,'0 %');
    if(action!=='newReference')await referenceVisible(h);
    assert.deepEqual(geometryFor(h),geometryFor(p));assert.deepEqual(atomStyles(h),atomStyles(p));assert.deepEqual(shapeSnapshot(model(h)),shapeSnapshot(model(p)));
    assert.ok(!model(h).labels.some(label=>label.text.startsWith('Hellgrün:')));assert.equal(h.element('proteinFade').disabled,false);
  }
});
