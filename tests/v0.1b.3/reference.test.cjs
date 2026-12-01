'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  fresh,openReference,requestReference,viewer,viewState,styles,plain,read,pdb,expected,expectedMapping,
  atomAt,lineEndpoints,sameView,moveView,transformPdb,pdbInfo,residueKey,atomKey,
  distance,visible,probe,load,pair,fixtures,data,file,deferred
} = require('./support.cjs');

const referenceControls = ['btnShowPocket','btnShowFullComplex','btnZoomLigand',
  'btnToggleContacts','btnToggleHBonds','btnToggleCoordination','btnClearDrawings',
  'pocketRadius','pocketStyle','referencePos','btnMapReference','btnClearReference'];
const proteinKeys = atoms => [...new Set(atoms.filter(a => !a.hetflag).map(residueKey))].sort();
const expectedKeys = radius => expected.contactZone[String(radius)].map(residueKey).sort();
const feedback = h => ['complexStatus','modelStatusWT','status'].map(id => h.element(id).textContent).join('\n');
const displayedProtein = h => viewer(h).selectedAtoms({hetflag:false}).filter(visible);
const normalizedPair = pair => pair.map(atomKey).sort().join('|');

test.before(async () => {
  const h=await fresh();
  console.log('b.3 reference sources:',JSON.stringify(h.hashes));
});

test('curated reference shows one A701 ligand and visible A301 zinc with exact final styles', async () => {
  const h = await fresh(), base = read(h,'baseRecord');
  const v = await openReference(h);
  assert.deepEqual(read(h,'baseRecord'),base,'Opening a reference cannot replace the input sequence');
  assert.equal(h.read('structureRecords.wt.source.id'),'3HS4');
  assert.ok(h.read('structureRecords.wt.reference'),'Reference validation metadata is retained');
  assert.equal(h.call('associationFor','wt').status,'reference');
  assert.equal(viewState(h).mode,'full');
  const ligand=v.selectedAtoms({chain:'A',resi:701,resn:'AZM'});
  assert.equal(ligand.length,13);
  assert.ok(ligand.every(atom=>atom.style.stick && atom.style.sphere),'A late generic HETATM style must not remove ligand spheres');
  const zinc=v.selectedAtoms({chain:'A',resi:301,resn:'ZN',atom:'ZN'});
  assert.equal(zinc.length,1);
  assert.equal(zinc[0].elem,'Zn','Use the actual pinned parser spelling');
  assert.ok(zinc[0].style.sphere && visible(zinc[0]),'Zinc must survive the final style pass');
  assert.equal(v.selectedAtoms({resn:'AZM'}).length,39,'The real fixture contains all three AZM molecules');
  assert.ok(v.selectedAtoms({resn:'AZM'}).filter(a=>a.resi!==701).every(a=>!visible(a)), 'Other AZMs are outside this curated active-site view');
  assert.equal(proteinKeys(displayedProtein(h)).length,257);
  assert.match(h.element('complexInfo').textContent,/AZM[\s\S]*701/);
  assert.match(h.element('complexInfo').textContent,/(?:Zn|ZN|Zink)[\s\S]*301/);
  for (const id of ['btnSwapWTMut','btnOverlay','sync','style','color','btnHighlight']) assert.equal(h.element(id).disabled,true,id);
});

test('full and pocket modes select the same A701 reference, with independently known 6- and 4-Angstrom residues', async () => {
  const h=await fresh(); const v=await openReference(h);
  await h.fire('btnShowPocket');
  assert.equal(viewState(h).mode,'pocket');
  assert.deepEqual(proteinKeys(displayedProtein(h)),expectedKeys(6));
  await h.edit('pocketRadius','4');
  assert.deepEqual(proteinKeys(displayedProtein(h)),expectedKeys(4));
  assert.equal(viewState(h).radius,4);
  await h.fire('btnShowFullComplex');
  assert.equal(viewState(h).mode,'full');
  assert.equal(proteinKeys(displayedProtein(h)).length,257);
  await h.edit('pocketRadius','6');
  await h.edit('pocketStyle','stick','change');
  assert.equal(viewState(h).mode,'full','Editing a future pocket option cannot switch out of the full view');
  assert.equal(proteinKeys(displayedProtein(h)).length,257);
  await h.fire('btnShowPocket');
  assert.deepEqual(proteinKeys(displayedProtein(h)),expectedKeys(6));
  assert.ok(v.selectedAtoms({resn:'AZM',resi:701}).every(a=>a.style.stick&&a.style.sphere));
  assert.ok(visible(atomAt(v,{chain:'A',resi:301,resn:'ZN',atom:'ZN'})));
  const zoomBefore=v.calls.filter(call=>call[0]==='zoomTo').length;
  await h.fire('btnZoomLigand');
  const zooms=v.calls.filter(call=>call[0]==='zoomTo');
  assert.equal(zooms.length,zoomBefore+1);
  const zoomAtoms=v.selectedAtoms(zooms.at(-1)[1]);
  assert.equal(zoomAtoms.length,14,'The labelled AZM-and-Zn zoom selects the chosen ligand plus its zinc');
  assert.equal(zoomAtoms.filter(a=>a.chain==='A' && a.resi===701 && a.resn==='AZM').length,13);
  assert.equal(zoomAtoms.filter(a=>a.chain==='A' && a.resi===301 && a.resn==='ZN').length,1);
});

test('pocket styles preserve combined cartoon/stick, explicit polar markers and intentional ball-and-stick', async () => {
  const h=await fresh(); const v=await openReference(h);
  await h.fire('btnShowPocket');
  for (const mode of ['both','stick','cartoon']) {
    await h.edit('pocketStyle',mode,'change');
    assert.deepEqual(proteinKeys(displayedProtein(h)),expectedKeys(6),mode);
    const protein=displayedProtein(h);
    if(mode==='both')assert.ok(protein.some(a=>a.style.cartoon && a.style.stick),'Cartoon and Stick must coexist, not overwrite each other');
    if(mode==='both'){
      assert.ok(protein.some(a=>a.style.sphere),'Polar atom markers must be present');
      assert.ok(protein.filter(a=>a.style.sphere).every(a=>['O','N','S'].includes(a.elem)), 'byres must not reintroduce carbon spheres');
    }
    if(mode==='stick')assert.ok(protein.every(a=>a.style.stick && a.style.sphere),'The explicit Ball&Stick option intentionally includes all displayed protein atoms');
    assert.ok(v.selectedAtoms({resn:'AZM',resi:701}).every(a=>a.style.stick&&a.style.sphere));
    assert.ok(visible(atomAt(v,{chain:'A',resi:301,resn:'ZN',atom:'ZN'})));
  }
  for(const radius of [2,2.5])for(const mode of ['cartoon','both','stick']){
    await h.edit('pocketRadius',String(radius));
    await h.edit('pocketStyle',mode,'change');
    // The independently enumerated 4-Angstrom list contains every possible
    // member of these smaller pockets. Its minimum distance is above 2.5 A.
    const expectedSmall=expected.contactZone['4'].filter(r=>r.minDistance<=radius).map(residueKey).sort();
    assert.deepEqual(proteinKeys(displayedProtein(h)),expectedSmall,`${radius} A/${mode}: inner chemistry zone cannot extend beyond the selected outer radius`);
  }
});

test('contact highlighting really switches off and on while preserving the actual fitted camera', async () => {
  for(const mode of ['full','pocket']) {
    const h=await fresh(); const v=await openReference(h);
    if(mode==='pocket')await h.fire('btnShowPocket');
    const baseline=styles(h),position=moveView(v);
    await h.fire('btnToggleContacts');
    assert.equal(viewState(h).contacts,true);
    const emphasized=styles(h);
    assert.notDeepEqual(emphasized,baseline,'AN must visibly alter atom styles');
    sameView(v.getView(),position);
    await h.fire('btnToggleContacts');
    assert.equal(viewState(h).contacts,false);
    assert.deepEqual(styles(h),baseline,'AUS must restore the actual atom styles');
    sameView(v.getView(),position);
    await h.fire('btnToggleContacts');
    assert.deepEqual(styles(h),emphasized,'Second AN must reconstruct the same contact emphasis');
    sameView(v.getView(),position);
  }
});

test('nine complete O/N distance lines connect A701 to exactly the independently verified protein atoms', async () => {
  const h=await fresh();const v=await openReference(h);const camera=moveView(v);
  await h.fire('btnToggleHBonds');
  assert.equal(viewState(h).onContacts,true);
  assert.equal(v.shapes.length,9);
  const pairs=lineEndpoints(v);
  const expectedPairs=expected.polarDistancePairs.map(pair=>normalizedPair([pair.ligand,pair.protein])).sort();
  assert.deepEqual(pairs.map(normalizedPair).sort(),expectedPairs);
  pairs.forEach(([a,b])=>assert.ok(distance(a,b)<=3.5));
  assert.match(feedback(h),/9/);
  assert.match(feedback(h),/kein[\s\S]*Wasserstoffbr|Nähe allein/i);
  sameView(v.getView(),camera);
  await h.fire('btnToggleHBonds');
  assert.equal(v.shapes.length,0);assert.equal(viewState(h).onContacts,false);
  await h.fire('btnToggleHBonds');
  assert.equal(v.shapes.length,9);assert.equal(viewState(h).onContacts,true);
  await h.fire('btnClearDrawings');
  assert.equal(v.shapes.length,0);assert.equal(viewState(h).onContacts,false);
  await h.fire('btnToggleHBonds');
  assert.equal(v.shapes.length,9,'The first click after clear must restore lines');
  sameView(v.getView(),camera);
});

test('four explicit zinc coordination links have the verified atoms/distances and remain independent of O/N lines', async () => {
  const h=await fresh();const v=await openReference(h);const camera=moveView(v);
  await h.fire('btnToggleCoordination');
  assert.equal(viewState(h).coordination,true);assert.equal(v.shapes.length,4);
  const pairs=lineEndpoints(v);
  const expectedPairs=expected.coordination.map(pair=>normalizedPair([pair.from,pair.to])).sort();
  assert.deepEqual(pairs.map(normalizedPair).sort(),expectedPairs);
  for(const pair of expected.coordination){
    const from=atomAt(v,pair.from),to=atomAt(v,pair.to);
    assert.ok(Math.abs(distance(from,to)-pair.distance)<1e-8,'Fixed-file coordination distance');
  }
  sameView(v.getView(),camera);
  await h.fire('btnToggleHBonds');assert.equal(v.shapes.length,13);
  await h.fire('btnToggleHBonds');assert.equal(v.shapes.length,4,'Turning off O/N must preserve Zn coordination');
  await h.fire('btnToggleHBonds');assert.equal(v.shapes.length,13);
  await h.fire('btnToggleCoordination');assert.equal(v.shapes.length,9,'Turning off Zn must preserve O/N');
  await h.fire('btnToggleCoordination');assert.equal(v.shapes.length,13);
  await h.fire('btnClearDrawings');
  assert.equal(v.shapes.length,0);
  assert.equal(viewState(h).coordination,false);assert.equal(viewState(h).onContacts,false);
  await h.fire('btnToggleCoordination');assert.equal(v.shapes.length,4);
  sameView(v.getView(),camera);
});

test('invalid radius input keeps the last valid scene and reports a useful error in both modes', async () => {
  for(const mode of ['full','pocket']) {
    const h=await fresh();const v=await openReference(h);
    if(mode==='pocket')await h.fire('btnShowPocket');
    const before=styles(h),state=viewState(h),camera=moveView(v);
    for(const input of ['', '0', '-1', '1.9', '15.1', 'NaN', 'Infinity']){
      await h.edit('pocketRadius',input);
      assert.equal(viewState(h).radius,state.radius,input);
      assert.equal(viewState(h).mode,state.mode,input);
      assert.deepEqual(styles(h),before,input);
      sameView(v.getView(),camera,input);
      assert.match(h.element('complexStatus').textContent,/2[\s\S]*15|Radius[\s\S]*gültig/i,'A local radius error must replace stale success text');
    }
    await h.edit('pocketRadius','2');assert.equal(viewState(h).radius,2);
    await h.edit('pocketRadius','15');assert.equal(viewState(h).radius,15);
    assert.equal(viewState(h).mode,state.mode);
  }
});

test('missing or altered curated identities are rejected before replacing the current valid source', async () => {
  const cases={
    missingActiveLigand:transformPdb(pdb,line=>{const a=pdbInfo(line);return a.resn==='AZM'&&a.resi===701?null:line;}),
    missingZinc:transformPdb(pdb,line=>pdbInfo(line).resn==='ZN'?null:line),
    incorrectLigandNumber:transformPdb(pdb,line=>{const a=pdbInfo(line);return a.resn==='AZM'&&a.resi===701?line.slice(0,22)+' 704'+line.slice(26):line;}),
    missingPartner:transformPdb(pdb,line=>{const a=pdbInfo(line);return a.resn==='HIS'&&a.resi===94&&a.atom==='NE2'?null:line;}),
    alteredSequence:transformPdb(pdb,line=>{const a=pdbInfo(line);return a.record==='ATOM'&&a.resi===4?line.slice(0,17)+'ALA'+line.slice(20):line;}),
    changedNumbering:transformPdb(pdb,line=>{const a=pdbInfo(line);return a.record==='ATOM'&&a.resi===127?line.slice(0,22)+' 126'+line.slice(26):line;}),
    missingLinkRecords:pdb.split('\n').filter(line=>!line.startsWith('LINK  ')).join('\n'),
    invalidCoordinationGeometry:transformPdb(pdb,line=>pdbInfo(line).resn==='ZN'?line.slice(0,30)+(Number(line.slice(30,38))+10).toFixed(3).padStart(8)+line.slice(38):line)
  };
  const h=await fresh();await pair(h);
  const before=data(h),scene=styles(h),camera=viewer(h).getView();
  for(const [label,text]of Object.entries(cases)){
    await requestReference(h,text);
    assert.deepEqual(data(h),before,label+': prior record retained');
    assert.deepEqual(styles(h),scene,label+': prior rendered model retained');
    sameView(viewer(h).getView(),camera,label);
    assert.match(feedback(h),/nicht übernommen|nicht gültig|Referenzprüfung|Referenzimport/i,label);
    assert.equal(h.read('inComplexContext()'),false,label);
  }
});

test('reference mapping is context-specific and reports missing, normal, numbering-gap and terminal positions', async () => {
  const h=await fresh();await openReference(h);
  assert.equal(expectedMapping.mapping.length,260);
  for(const entry of expectedMapping.mapping){
    const mapped=plain(h.call('complexResidueMapping',entry.sequencePosition));
    assert.equal(mapped.sequencePosition,entry.sequencePosition);
    assert.equal(mapped.letter,entry.residue);
    assert.equal(mapped.resn,entry.resn);
    assert.equal(mapped.chain,entry.chain);
    assert.equal(mapped.resi,entry.authorResidue);
    assert.equal(mapped.authorResidue,entry.authorResidue);
    assert.equal(mapped.icode,entry.insertionCode);
    assert.equal(mapped.modeled,entry.authorResidue!==null);
  }
  // Expected identifiers are fixed from P00918 and the mmCIF polymer mapping,
  // not generated by applying the application's mapping formula.
  const checks=[
    [1,'M',null],[2,'S',null],[3,'H',null],[4,'H',4],
    [64,'H',64],[94,'H',94],[125,'T',125],[126,'K',127],[260,'K',261]
  ];
  for(const [pos,letter,pdbNumber]of checks){
    await h.edit('referencePos',String(pos));await h.fire('btnMapReference');
    const text=h.element('referenceMappingStatus').textContent;
    assert.match(text,new RegExp('P00918[\\s\\S]*'+pos+'\\b'),`Reference identifier ${pos}: ${text}`);
    if(pdbNumber===null){
      assert.match(text,/nicht modelliert|keine[\s\S]*Koordinaten|ohne[\s\S]*Koordinaten/i);
      assert.equal(viewState(h).referencePosition,null,'A missing position cannot retain an old highlight');
    }else{
      assert.match(text,new RegExp('3HS4[\\s\\S]*'+pdbNumber+'\\b'),`Structure identifier ${pos}: ${text}`);
      const selected=viewer(h).selectedAtoms({chain:'A',resi:pdbNumber});
      assert.ok(selected.length>0);
      assert.equal(viewState(h).referencePosition,pos);
      assert.ok(selected.some(a=>a.style.stick || a.style.sphere),'Mapped residue is visibly emphasized');
    }
    const actual=h.call('complexResidueMapping',pos);
    assert.ok(JSON.stringify(actual).includes(letter),`Residue identity ${pos}/${letter}`);
  }
  for(const invalid of ['','0','261','1.5','NaN']){
    await h.edit('referencePos',invalid);await h.fire('btnMapReference');
    assert.match(h.element('referenceMappingStatus').textContent,/1[\s\S]*260|ganze|gültig/i,invalid);
  }
  await h.edit('referencePos','2');await h.fire('btnMapReference');
  assert.equal(viewState(h).referencePosition,null,'A later missing coordinate position clears the old terminal-residue marker');
  await h.fire('btnClearReference');assert.equal(viewState(h).referencePosition,null);
  await h.fire('btnExitComplex');
  assert.throws(()=>h.call('complexResidueMapping',126),/3HS4|Referenz|Komplex/);
  for(const id of ['referencePos','btnMapReference','btnClearReference'])assert.equal(h.element(id).disabled,true,id);
});

test('right-side import and chain choice preserve the complete left reference state', async () => {
  const h=await fresh();await probe(h);const v=await openReference(h);
  await h.fire('btnShowPocket');await h.fire('btnToggleContacts');
  await h.fire('btnToggleHBonds');await h.fire('btnToggleCoordination');
  await h.edit('referencePos','126');await h.fire('btnMapReference');
  const before=read(h,'structureRecords.wt'),scene=styles(h),shapes=plain(v.shapes),state=viewState(h),camera=moveView(v);
  await load(h,'mut','two-chains.pdb',fixtures.differentChainsPdb);
  await h.edit('chainMut','1','change');
  assert.deepEqual(read(h,'structureRecords.wt'),before);
  assert.deepEqual(viewState(h),state);
  assert.deepEqual(styles(h),scene);assert.deepEqual(plain(v.shapes),shapes);
  sameView(v.getView(),camera);
});

test('exit, left replacement, defaults and Reset clear reference state, shapes and context-only controls', async () => {
  for(const action of ['exit','left-import','defaults','reset']) {
    const h=await fresh();await pair(h);const right=read(h,'structureRecords.mut');
    const v=await openReference(h);
    await h.fire('btnShowPocket');await h.fire('btnToggleContacts');
    await h.fire('btnToggleHBonds');await h.fire('btnToggleCoordination');
    await h.edit('referencePos','126');await h.fire('btnMapReference');
    if(action==='left-import')await load(h,'wt','replacement.pdb',fixtures.acdePdb);
    else await h.fire({exit:'btnExitComplex',defaults:'btnLoadDefaults',reset:'btnResetAll'}[action]);
    assert.equal(h.read('inComplexContext()'),false,action);
    const state=viewState(h);
    assert.equal(state.contacts,false,action);assert.equal(state.onContacts,false,action);
    assert.equal(state.coordination,false,action);assert.equal(state.referencePosition,null,action);
    assert.equal(v.shapes.length,0,action);
    for(const id of referenceControls)assert.equal(h.element(id).disabled,true,action+'/'+id);
    if(['exit','left-import'].includes(action))assert.deepEqual(read(h,'structureRecords.mut'),right);
  }
});

test('late reference loads cannot override reset, edited source or a newer left import', async () => {
  for(const action of ['defaults','source-edit','left-import']){
    const h=await fresh();await pair(h);
    const pending=h.fire('btnLoadComplex'),request=h.requests.at(-1);
    if(action==='defaults')await h.fire('btnLoadDefaults');
    if(action==='source-edit')await h.edit('pdbWT','1ABC');
    if(action==='left-import')await load(h,'wt','newer.pdb',fixtures.apdePdb);
    const before=data(h),state=viewState(h),message=feedback(h),scene=styles(h);
    request.respond(pdb);await pending;
    assert.deepEqual(data(h),before,action);assert.deepEqual(viewState(h),state,action);
    assert.deepEqual(styles(h),scene,action);assert.equal(feedback(h),message,action);
  }
});

test('failed reference redraw keeps the validated source but disables all drawing-dependent exports', async () => {
  const h=await fresh();const v=await openReference(h);const record=read(h,'structureRecords.wt');
  const render=v.render;v.render=()=>{throw Error('TEST_REFERENCE_RENDER_FAILURE');};
  await h.fire('btnToggleContacts');
  assert.deepEqual(read(h,'structureRecords.wt'),record);
  assert.equal(h.read('structureRendered.wt'),false);
  for(const id of ['btnShotWT','btnShotPocket',...referenceControls])assert.equal(h.element(id).disabled,true,id);
  assert.equal(h.element('btnCopyWT').disabled,false,'Sequence work remains usable');
  assert.match(feedback(h),/TEST_REFERENCE_RENDER_FAILURE|Darstellung|Anzeige/i);
  v.render=render;
  await requestReference(h);
  assert.equal(h.read('structureRendered.wt'),true);
});

test('PNG handlers export the current selected reference without changing molecular data, overlays or view', async () => {
  const h=await fresh();const v=await openReference(h);
  await h.fire('btnShowPocket');await h.fire('btnToggleCoordination');
  const scene=styles(h),lines=plain(v.shapes),before=data(h),camera=moveView(v);
  for(const id of ['btnShotWT','btnShotPocket']){
    await h.fire(id);
    assert.equal(h.downloads.at(-1).href,'data:image/png;base64,AAAA','Simulated PNG is routed to download');
    assert.match(h.downloads.at(-1).name,/\.png$/i);
    assert.deepEqual(styles(h),scene);assert.deepEqual(plain(v.shapes),lines);assert.deepEqual(data(h),before);
    sameView(v.getView(),camera);
  }
});
