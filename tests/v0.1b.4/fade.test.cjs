'use strict';

const assert=require('node:assert/strict'),test=require('node:test');
const {fresh,freshBaseline,openReference,requestReference,viewer,viewState,styles,plain,read,
  currentGeometry,shapeSnapshot,sameView,moveView,visibleResidueIds,
  colorBuffers,assertFaded,configure,opaqueMaterials,protectedStyles,unchangedState,
  probe,load,fixtures}=require('./support.cjs');
const modes=['full','pocket'],representations=['cartoon','both','stick'];
const zero=h=>{
  assert.equal(viewState(h).proteinFade,0);assert.equal(h.element('proteinFade').value,'0');
  assert.equal(h.element('proteinFadeValue').textContent,'0 %');
};
test.before(async()=>{const h=await fresh();console.log('b.4 fade sources:',JSON.stringify(h.hashes));});

test('zero percent exactly preserves C1 geometry/color buffers and styles in every mode/style with and without overlays',async()=>{
  for(const mode of modes)for(const style of representations)for(const overlays of [false,true]){
    const reference=await freshBaseline(),h=await fresh();
    await configure(reference,{mode,style,overlays});await configure(h,{mode,style,overlays});
    zero(h);assert.deepEqual(currentGeometry(h),currentGeometry(reference),`${mode}/${style}/overlays=${overlays}`);
    assert.deepEqual(styles(h),styles(reference));assert.deepEqual(shapeSnapshot(viewer(h)),shapeSnapshot(viewer(reference)));
    assert.deepEqual(opaqueMaterials(h),opaqueMaterials(reference));
    assert.deepEqual(unchangedState(h),viewState(reference));sameView(viewer(h).getView(),viewer(reference).getView());
  }
});

test('all actual protein vertex colors whiten uniformly at 5/40/80 percent; ligand, zinc, geometry, shapes and camera remain unchanged',async()=>{
  for(const mode of modes)for(const style of representations){
    const h=await fresh(),v=await configure(h,{mode,style,overlays:true});
    const model=v.getModel(0),camera=moveView(v),geometry=currentGeometry(h),colors=colorBuffers(h,{classify:true});
    const shapes=shapeSnapshot(v),protectedBefore=protectedStyles(h),state=unchangedState(h),residues=visibleResidueIds(h),palette=plain(h.library.elementColors.Jmol);
    assert.ok(colors.counts.protein>0&&colors.counts.ligand>0&&colors.counts.zinc===4);
    console.log('RGB vertex partition:',JSON.stringify({mode,style,...colors.counts,...colors.classification}));
    for(const percent of [5,40,80]){
      await h.edit('proteinFade',String(percent));
      assert.equal(viewState(h).proteinFade,percent);assert.equal(h.element('proteinFadeValue').textContent,percent+' %');
      assert.equal(v.getModel(0),model);assert.equal(v.getNumModels(),1);
      assert.equal(currentGeometry(h).geometry,geometry.geometry,'Fading must not alter topology, positions, normals or radii');
      assertFaded(colorBuffers(h),colors,percent);
      assert.deepEqual(shapeSnapshot(v),shapes);assert.deepEqual(protectedStyles(h),protectedBefore);
      assert.deepEqual(plain(h.library.elementColors.Jmol),palette,'Global Jmol palette must remain byte-equivalent');
      assert.deepEqual(unchangedState(h),state);assert.deepEqual(visibleResidueIds(h),residues);sameView(v.getView(),camera);
      assert.ok(v.labels.some(label=>label.text==='Proteinfarben aufgehellt: '+percent+' %'));
    }
    await h.fire('btnResetProteinFade');zero(h);
    assert.deepEqual(currentGeometry(h),geometry);assert.deepEqual(shapeSnapshot(v),shapes);sameView(v.getView(),camera);
    assert.ok(!v.labels.some(label=>label.text.startsWith('Proteinfarben aufgehellt:')));
  }
});

test('range placement, native attributes and input events synchronize percentage output without changing sequence data',async()=>{
  const h=await fresh(),slider=h.element('proteinFade');zero(h);
  for(const [name,value]of Object.entries({type:'range',min:'0',max:'80',step:'5','aria-describedby':'proteinFadeHint'}))assert.equal(slider.getAttribute(name),value);
  assert.equal(h.element('proteinFadeValue').getAttribute('for'),'proteinFade');
  const ids=[];const visit=node=>{if(node.id)ids.push(node.id);for(const child of node.children||[])visit(child);};visit(h.domRoot);
  assert.ok(ids.indexOf('pocketStyle')<ids.indexOf('proteinFade')&&ids.indexOf('proteinFade')<ids.indexOf('pocketRadius'));
  assert.equal(slider.disabled,true);assert.equal(h.element('btnResetProteinFade').disabled,true);
  await probe(h);const sequence=read(h,'({baseRecord,mutantRecord})');const v=await openReference(h),camera=moveView(v);
  assert.equal(slider.disabled,false);assert.equal(h.element('btnResetProteinFade').disabled,false);
  for(const percent of [5,50,80,0]){
    await h.edit('proteinFade',String(percent));assert.equal(viewState(h).proteinFade,percent);
    assert.equal(h.element('proteinFadeValue').textContent,percent+' %');assert.match(slider.getAttribute('aria-valuetext'),new RegExp('^'+percent+' Prozent'));
    assert.deepEqual(read(h,'({baseRecord,mutantRecord})'),sequence);sameView(v.getView(),camera);
  }
});

test('a retained fade applies to subsequently enabled contacts/marker/donor atoms and survives representation/mode changes',async()=>{
  const h=await fresh(),reference=await freshBaseline();
  await configure(h,{style:'both'});await configure(reference,{style:'both'});
  await h.edit('proteinFade','40');
  for(const app of [h,reference]){
    await app.fire('btnToggleContacts');await app.fire('btnToggleHBonds');await app.fire('btnToggleCoordination');
    await app.edit('referencePos','94');await app.fire('btnMapReference');
  }
  assert.equal(currentGeometry(h).geometry,currentGeometry(reference).geometry);
  assertFaded(colorBuffers(h),colorBuffers(reference,{classify:true}),40);
  for(const app of [h,reference]){await app.fire('btnShowPocket');await app.edit('pocketStyle','stick','change');}
  assert.equal(viewState(h).proteinFade,40);assert.equal(viewState(h).mode,'pocket');
  assert.equal(currentGeometry(h).geometry,currentGeometry(reference).geometry);
  assertFaded(colorBuffers(h),colorBuffers(reference,{classify:true}),40);
  assert.deepEqual(shapeSnapshot(viewer(h)),shapeSnapshot(viewer(reference)));
});

test('invalid values preserve the last valid state and geometry rather than silently clamping or corrupting the range',async()=>{
  const h=await fresh(),v=await configure(h,{style:'both',overlays:true});await h.edit('proteinFade','50');
  const geometry=currentGeometry(h),state=viewState(h),camera=moveView(v);
  for(const value of ['', ' ', '-5', '85', '7', '2.5', 'NaN', 'Infinity']){
    assert.throws(()=>h.call('validateProteinFade',value),/5-%-Schritten/);
    await h.edit('proteinFade',value);
    assert.deepEqual(viewState(h),state);assert.equal(h.element('proteinFade').value,'50');assert.equal(h.element('proteinFadeValue').textContent,'50 %');
    assert.deepEqual(currentGeometry(h),geometry);assert.equal(h.read('structureRendered.wt'),true);assert.equal(h.element('proteinFade').disabled,false);sameView(v.getView(),camera);
  }
});

test('reset, exit, a new reference and a replacement comparison source restore zero with correct enabled state',async()=>{
  for(const action of ['resetFade','defaults','resetAll','exit','newReference','comparison']){
    const h=await fresh(),v=await configure(h,{mode:'pocket',style:'both',overlays:true});
    const original=currentGeometry(h),state=unchangedState(h),camera=moveView(v);await h.edit('proteinFade','80');
    if(action==='newReference')await openReference(h);
    else if(action==='comparison')await load(h,'wt','replacement.pdb',fixtures.acdePdb);
    else await h.fire({resetFade:'btnResetProteinFade',defaults:'btnLoadDefaults',resetAll:'btnResetAll',exit:'btnExitComplex'}[action]);
    zero(h);assert.equal(h.element('proteinFade').disabled,!['resetFade','newReference'].includes(action));
    assert.equal(h.element('btnResetProteinFade').disabled,h.element('proteinFade').disabled);
    if(action==='resetFade'){
      assert.deepEqual(currentGeometry(h),original);assert.deepEqual(unchangedState(h),state);sameView(v.getView(),camera);
    }
  }
});

test('renderer failure rolls back the percentage, disables the controls, and a successful reference reload restores zero',async()=>{
  const h=await fresh(),v=await openReference(h);await h.edit('proteinFade','50');
  const source=read(h,'structureRecords.wt.source'),render=v.render;
  v.render=()=>{throw Error('TEST_FADE_RENDER_FAILURE');};await h.edit('proteinFade','80');
  assert.equal(viewState(h).proteinFade,50);assert.equal(h.element('proteinFade').value,'50');assert.equal(h.element('proteinFadeValue').textContent,'50 %');
  assert.deepEqual(read(h,'structureRecords.wt.source'),source);assert.equal(h.read('structureRendered.wt'),false);
  for(const id of ['proteinFade','btnResetProteinFade','btnShotWT','btnShotPocket'])assert.equal(h.element(id).disabled,true);
  assert.match(h.element('complexStatus').textContent,/TEST_FADE_RENDER_FAILURE/);
  v.render=render;await openReference(h);zero(h);assert.equal(h.element('proteinFade').disabled,false);
  const unavailable=await fresh();unavailable.context.$3Dmol.createViewer=()=>{throw Error('TEST_NO_RENDERER');};
  await requestReference(unavailable);zero(unavailable);assert.equal(unavailable.element('proteinFade').disabled,true);assert.equal(unavailable.element('btnResetProteinFade').disabled,true);
});

test('an empty two-angstrom pocket changes no molecular color or geometry when the fade moves to eighty percent',async()=>{
  const h=await fresh(),v=await openReference(h);await h.fire('btnShowPocket');await h.edit('pocketRadius','2');
  assert.equal(visibleResidueIds(h).length,0);
  const before=currentGeometry(h),colors=colorBuffers(h,{classify:true}),camera=moveView(v);
  assert.equal(colors.counts.protein,0);await h.edit('proteinFade','80');
  assert.deepEqual(currentGeometry(h),before);assertFaded(colorBuffers(h),colors,80,{requireProtein:false});sameView(v.getView(),camera);
});
