'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {fresh,probe,pickFile,load,pair,data,read,plain,modelX,fixtures,file,deferred}=require('./support.cjs');
const {chain,pdb,cif}=require('./fixtures.cjs');
test.before(async()=>{const h=await fresh();console.log('b.2 import sources:',JSON.stringify(h.hashes));});

test('real PDB/mmCIF inspection preserves four explicit residues and source data without requiring a viewer',async()=>{
  const h=await fresh();h.context.$3Dmol.createViewer=()=>{throw Error('Viewer must not be required for inspection');};
  for(const [name,text,format]of [['test.pdb',fixtures.acdePdb,'pdb'],['test.ENT',fixtures.acdePdb,'pdb'],['test.cif',fixtures.acdeCif,'cif'],['test.mmCIF',fixtures.acdeCif,'cif']]){
    const loaded=await h.call('readStructureFile',file(name,text));
    assert.equal(loaded.format,format);assert.equal(loaded.text,text);
    assert.deepEqual(plain(loaded.source),{type:'file',name,id:''});
    assert.equal(loaded.inspection.atomCount,16);assert.equal(loaded.inspection.chains.length,1);
    assert.deepEqual(plain(loaded.inspection.chains[0]),{id:'A',sequence:'ACDE',canonical:true,residues:[
      {resn:'ALA',resi:1,icode:'',letter:'A'},{resn:'CYS',resi:2,icode:'',letter:'C'},
      {resn:'ASP',resi:3,icode:'',letter:'D'},{resn:'GLU',resi:4,icode:'',letter:'E'}
    ]});
  }
  assert.equal(h.viewers.length,0);
});

test('empty/noncoordinate/nonprotein/invalid-coordinate files are rejected instead of becoming successful empty models',async()=>{
  const h=await fresh();
  for(const format of ['pdb','cif']){
    for(const text of [fixtures.empty,' \n\t',fixtures.nonCoordinates,fixtures.htmlError,
      fixtures[format==='pdb'?'nonProteinPdb':'nonProteinCif'],fixtures[format==='pdb'?'nonfinitePdb':'nonfiniteCif']]){
      assert.throws(()=>h.call('inspectStructureText',text,format),/Strukturimport/);
    }
    const make=format==='pdb'?pdb:cif;
    for(const invalid of ['?',null,'12oops',Infinity]){
      const atoms=chain('ACDE');atoms[1].x=invalid;
      assert.throws(()=>h.call('inspectStructureText',make(atoms),format),/Strukturimport/);
    }
  }
  const zero=chain('A');zero[1].x=zero[1].y=zero[1].z=0;
  assert.equal(h.call('inspectStructureText',pdb(zero),'pdb').chains[0].sequence,'A','Zero coordinates are finite and must not be treated as missing');
  for(const atoms of [chain('A').map(atom=>({...atom,record:'HETATM'})),chain('A').map(atom=>({...atom,resn:'DA'})),chain('A').filter(atom=>atom.name==='CA').map(atom=>({...atom,elem:'CA'}))]){
    assert.throws(()=>h.call('inspectStructureText',pdb(atoms),'pdb'),/Strukturimport/);
  }
});

test('size and filename policy reject early and independently check the actual UTF-8 payload',async()=>{
  const h=await fresh(),limit=10*1024*1024;let reads=0;
  const selected={name:'too-large.pdb',size:limit+1,async text(){reads++;return fixtures.acdePdb;}};
  await assert.rejects(h.call('readStructureFile',selected),/10 MiB/);assert.equal(reads,0);
  selected.size=limit;await h.call('readStructureFile',selected);assert.equal(reads,1);
  for(const name of ['test.txt','test.pdb.exe','test'])await assert.rejects(h.call('readStructureFile',file(name,fixtures.acdePdb)),/PDB|CIF/);
  assert.throws(()=>h.call('inspectStructureText','ä'.repeat(limit/2+1),'pdb'),/10 MiB/);
});

test('multiple or unfinished models and CIF blocks are rejected before parser flattening can hide them',async()=>{
  const h=await fresh();
  assert.throws(()=>h.call('inspectStructureText',fixtures.multipleModelsPdb,'pdb'),/Modell/);
  assert.throws(()=>h.call('inspectStructureText',fixtures.multipleModelsCif,'cif'),/Modell/);
  assert.throws(()=>h.call('inspectStructureText',pdb(chain('ACDE'),{models:true}).replace('ENDMDL\n',''),'pdb'),/Modell|MODEL/);
  assert.throws(()=>h.call('inspectStructureText',fixtures.acdePdb+fixtures.apdePdb,'pdb'),/Modell|Atom/);
  assert.throws(()=>h.call('inspectStructureText',fixtures.acdeCif+'\ndata_second\n'+fixtures.acdeCif.split('\n').slice(1).join('\n'),'cif'),/Datenbl/);
});

test('PDB insertion codes remain separate residues; unsupported mmCIF insertion codes are explicitly rejected',async()=>{
  const h=await fresh(),inspection=h.call('inspectStructureText',fixtures.insertionPdb,'pdb');
  assert.equal(inspection.chains[0].sequence,'ACDE');
  assert.deepEqual(plain(inspection.chains[0].residues.map(residue=>[residue.resi,residue.icode])),[[1,''],[2,''],[2,'A'],[3,'']]);
  assert.throws(()=>h.call('inspectStructureText',fixtures.insertionCif,'cif'),/Insertionscode/);
});

test('missing CA, CA-only traces and alternative locations preserve residue counts with limitations made explicit',async()=>{
  const h=await fresh(),atoms=chain('ACDE');
  for(const format of ['pdb','cif']){
    const make=format==='pdb'?pdb:cif;
    const noCA=h.call('inspectStructureText',make(atoms.filter(atom=>!(atom.resi===2&&atom.name==='CA'))),format);
    assert.equal(noCA.chains[0].sequence,'ACDE');assert.equal(noCA.atomCount,15);assert.ok(noCA.warnings.length>0);
    const trace=h.call('inspectStructureText',make(atoms.filter(atom=>atom.name==='CA')),format);
    assert.equal(trace.chains[0].sequence,'ACDE');assert.equal(trace.atomCount,4);assert.ok(trace.warnings.length>0);
    const alternate=atoms.flatMap(atom=>atom.resi===2?[{...atom,altloc:'A'},{...atom,altloc:'B',x:atom.x+0.25}]:[atom]);
    const alt=h.call('inspectStructureText',make(alternate),format);
    assert.equal(alt.chains[0].sequence,'ACDE');assert.equal(alt.chains[0].residues.length,4);assert.ok(alt.warnings.length>0);
    assert.equal(alt.atomCount,format==='pdb'?16:20);
  }
});

test('unknown and modified residues are represented as X and prevent exact canonical matching',async()=>{
  const h=await fresh();
  for(const format of ['pdb','cif']){
    const make=format==='pdb'?pdb:cif;
    for(const [resn,record]of [['UNK','ATOM'],['MSE','ATOM'],['MSE','HETATM']]){
      const atoms=chain('ACDE').map(atom=>atom.resi===2?{...atom,resn,record}:atom);
      const inspection=h.call('inspectStructureText',make(atoms),format);
      assert.equal(inspection.chains[0].sequence,'AXDE');assert.equal(inspection.chains[0].canonical,false);
      assert.equal(h.call('assessStructure',inspection,'ACDE',0).status,'unmatched');
      assert.equal(h.call('assessStructure',inspection,'AXDE',0).status,'unmatched');
    }
  }
});

test('exact, unmatched, unassigned and ambiguous chain states depend on full explicit chain identity',async()=>{
  const h=await fresh();
  const exact=h.call('inspectStructureText',fixtures.acdePdb,'pdb');
  assert.equal(h.call('assessStructure',exact,'ACDE',0).status,'exact');
  assert.equal(h.call('assessStructure',exact,'APDE',0).status,'unmatched');
  assert.equal(h.call('assessStructure',exact,null,0).status,'unassigned');
  const incomplete=h.call('inspectStructureText',fixtures.incompletePdb,'pdb');
  assert.equal(h.call('assessStructure',incomplete,'ACDE',0).status,'unmatched');
  for(const [format,different,identical]of [['pdb',fixtures.differentChainsPdb,fixtures.identicalChainsPdb],['cif',fixtures.differentChainsCif,fixtures.identicalChainsCif]]){
    const distinct=h.call('inspectStructureText',different,format);
    assert.deepEqual(plain(distinct.chains.map(c=>[c.id,c.sequence])),[['A','ACDE'],['B','WYGA']]);
    assert.equal(h.call('initialChain',distinct,'WYGA'),1);assert.equal(h.call('initialChain',distinct,'APDE'),null);
    const duplicate=h.call('inspectStructureText',identical,format);
    assert.equal(h.call('initialChain',duplicate,'ACDE'),null);
    assert.equal(h.call('assessStructure',duplicate,'ACDE',null).status,'ambiguous');
    assert.equal(h.call('assessStructure',duplicate,'ACDE',1).status,'exact');
  }
});

test('failed imports keep the prior record/model/source intact and the new selected filename does not relabel old data',async()=>{
  const h=await fresh();await pair(h);
  for(const side of ['wt','mut']){
    const suffix=side==='wt'?'WT':'Mut',before=data(h),x=modelX(h,side),card=h.element('modelData'+suffix).textContent;
    await pickFile(h,side,'empty.pdb','');
    assert.equal(h.element('modelData'+suffix).textContent,card);
    await h.fire('btnLoad'+suffix);assert.deepEqual(data(h),before);assert.equal(modelX(h,side),x);
    assert.match(h.element('modelStatus'+suffix).textContent,/nicht übernommen/);
    assert.equal(h.element('modelData'+suffix).textContent,card);
  }
});

test('the latest file request wins and late network bodies/errors cannot overwrite a source edit',async()=>{
  const h=await fresh();await probe(h);const old=deferred();
  h.element('fileWT').files=[{name:'old.pdb',size:10,text:()=>old.promise}];await h.fire('fileWT','change');const first=h.fire('btnLoadWT');
  await load(h,'wt','new.pdb',fixtures.apdePdb);const current=data(h),status=h.element('modelStatusWT').textContent;
  old.resolve(fixtures.acdePdb);await first;assert.deepEqual(data(h),current);assert.equal(h.element('modelStatusWT').textContent,status);
  await h.edit('pdbWT','3HS4');const body=deferred(),bodyRequested=deferred(),remote=h.fire('btnLoadWT');
  h.requests.at(-1).resolve({ok:true,status:200,text(){bodyRequested.resolve();return body.promise;}});await bodyRequested.promise;
  await h.edit('pdbWT','1ABC');const afterEdit=data(h),editedStatus=h.element('modelStatusWT').textContent;
  body.resolve(fixtures.acdePdb);await remote;assert.deepEqual(data(h),afterEdit);assert.equal(h.element('modelStatusWT').textContent,editedStatus);
  const failing=h.fire('btnLoadWT');await h.edit('pdbWT','2ABC');const feedback=h.element('modelStatusWT').textContent;
  h.requests.at(-1).reject(Error('obsolete network error'));await failing;assert.equal(h.element('modelStatusWT').textContent,feedback);
});

test('PDB source metadata is normalized and preserved while invalid IDs fail before network use',async()=>{
  const h=await fresh();
  for(const id of ['','0000','../../x','3HS4.pdb','ABCDE'])await assert.rejects(h.call('readStructurePDB',id),/PDB-ID/);
  assert.equal(h.requests.length,0);
  const pending=h.call('readStructurePDB',' 3hs4 ');assert.equal(h.requests[0].url,'https://files.rcsb.org/download/3HS4.pdb');
  h.requests[0].respond(fixtures.acdePdb);const result=await pending;
  assert.deepEqual(plain(result.source),{type:'pdb',name:'RCSB/PDB 3HS4',id:'3HS4'});assert.equal(result.inspection.chains[0].sequence,'ACDE');
});

test('normal PDB residues are actually highlighted in the real parsed atom model',async()=>{
  const h=await fresh();await pair(h);await h.edit('hlResi','2');await h.fire('btnHighlight');
  for(const side of ['wt','mut']){
    const atoms=h.read(side==='wt'?'vWT':'vMut').selectedAtoms({chain:'A',resi:2});
    assert.equal(atoms.length,4);assert.ok(atoms.every(atom=>atom.style?.stick?.color==='magenta'),'The parsed atoms were not selected for '+side);
  }
});

test('renderer failure keeps validated data but disables drawing-dependent exports until a successful rerender',async()=>{
  for(const control of ['style','color']){
    const h=await fresh();await pair(h);const before=data(h),viewer=h.read('vWT'),render=viewer.render;
    viewer.render=()=>{throw Error('TEST_RENDER_FAILURE');};
    await h.edit(control,control==='style'?'stick':'chain','change');
    assert.deepEqual(data(h),before);assert.equal(h.read('structureRendered.wt'),false);
    assert.match(h.element('modelStatusWT').textContent,/nicht verfügbar/);
    for(const id of ['btnShotWT','btnOverlay','sync'])assert.equal(h.element(id).disabled,true,control+': '+id);
    assert.equal(h.element('btnCopyWT').disabled,false);
    viewer.render=render;await h.edit(control,control==='style'?'cartoon':'spectrum','change');
    assert.equal(h.read('structureRendered.wt'),true);
    for(const id of ['btnShotWT','btnOverlay','sync'])assert.equal(h.element(id).disabled,false,control+': '+id);
  }
});
