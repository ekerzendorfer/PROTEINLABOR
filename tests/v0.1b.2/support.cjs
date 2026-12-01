'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {createHarness,file,deferred,DEFAULT_HTML}=require('./harness.cjs');
const {fixtures}=require('./fixtures.cjs');
const htmlPath=process.env.PROTEINLAB_HTML||DEFAULT_HTML;
// Every case in one process reads exactly the same application snapshot.
const htmlSource=fs.readFileSync(htmlPath,'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const read=(h,expression)=>plain(h.read(expression));
const PREFIX='chemki.proteinlab.v01b2.';

async function fresh(options={}){const h=createHarness({htmlPath,htmlSource,...options});await h.boot();return h;}
async function probe(h,{dna=false}={}){
  if(dna){await h.edit('dna',' gct TGT GAT gaa TAA ');await h.fire('btnTranslate');}
  else{await h.edit('fastaWT','>Probe\nACDE');await h.fire('btnUseFASTA');}
  assert.equal(h.read('baseRecord.seq'),'ACDE');
  await h.edit('mutPreset','custom','change');
  for(const [id,value]of Object.entries({mutPos:'2',mutFrom:'C',mutTo:'P'}))await h.edit(id,value);
  await h.fire('btnApplyMutation');assert.equal(h.read('mutantRecord.seq'),'APDE');
}
async function pickFile(h,side,name,text){
  const suffix=side==='wt'?'WT':'Mut';
  h.element('file'+suffix).files=[file(name,text)];
  await h.fire('file'+suffix,'change');
}
async function load(h,side,name,text){
  await pickFile(h,side,name,text);await h.fire(side==='wt'?'btnLoadWT':'btnLoadMut');
  assert.equal(h.read(`structureRecords.${side}?.text`),text,'Fixture import failed: '+h.element(side==='wt'?'modelStatusWT':'modelStatusMut').textContent);
}
async function pair(h){
  await probe(h);await load(h,'wt','probe-acde.pdb',fixtures.acdePdb);await load(h,'mut','probe-apde.pdb',fixtures.apdePdb);
}
function data(h){return read(h,'({base:baseRecord,variant:mutantRecord,structures:structureRecords,wtRaw,mutRaw})');}
function modelX(h,side){const viewer=h.read(side==='wt'?'vWT':'vMut');return viewer.selectedAtoms({atom:'CA'})[0]?.x;}
module.exports={fresh,probe,pickFile,load,pair,data,read,plain,modelX,fixtures,file,deferred,PREFIX};
