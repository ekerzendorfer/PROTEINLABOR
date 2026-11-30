// Read-only audit: execute the actual PROTEINLABOR inline script in a disposable VM.
// Storage, clipboard, downloads, timers and fetch are in-memory mocks. No browser is used.
const fs = require('fs'), vm = require('vm'), path = require('path');
const auditArgs = process.argv.slice(2);
if (auditArgs.length < 2 || auditArgs.length > 3) {
  console.error('Usage: node technical-repro.cjs <index.html> <3Dmol-min.js> [results.json]');
  process.exit(2);
}
const auditHtmlPath = path.resolve(auditArgs[0]);
const auditBuildPath = path.resolve(auditArgs[1]);
const auditResultPath = auditArgs[2] ? path.resolve(auditArgs[2]) : null;
if (auditResultPath === auditHtmlPath || auditResultPath === auditBuildPath) {
  throw new Error('The result file must differ from both input files.');
}
global.window = global;
global.navigator = {userAgent:'node-audit'};
global.document = {readyState:'loading', addEventListener(){}, querySelectorAll(){return []}};
const real3Dmol = require(auditBuildPath);
const html = fs.readFileSync(auditHtmlPath,'utf8');
const source = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const DEFAULTS'));
const clone = x => JSON.parse(JSON.stringify(x));
function makeHarness({storage={}, storageReadError=false, storageWriteError=false}={}) {
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],{id:m[1],value:'',textContent:'',style:{},className:'',files:[],listeners:new Map(),addEventListener(type,fn){const xs=this.listeners.get(type)||[];xs.push(fn);this.listeners.set(type,xs);}}]));
  for(const [id,value] of Object.entries({mode:'sek1',mutPreset:'H64P',style:'cartoon',color:'spectrum',sync:'off',pocketRadius:'6',pocketStyle:'cartoon'}))elements.get(id).value=value;
  const store=new Map(Object.entries(storage)), alerts=[], copied=[], downloads=[], opened=[], intervals=new Map(), viewers=[],requests=[];
  let boot, timerId=0,reloads=0;
  class Viewer {
    constructor(){this.models=[];this.calls=[];this.shapes=[];this.view=[0,0,0,0,0,0,1,0];}
    clear(){this.calls.push(['clear']);this.models=[];this.shapes=[];}
    addModel(text,format){const model=new real3Dmol.GLModel(this.models.length,{});model.addMolData(text,format);this.models.push(model);this.calls.push(['addModel',text,format]);return model;}
    getNumModels(){return this.models.length;}
    getModels(){return this.models;}
    selectedAtoms(sel={}){let models=this.models;if(sel.model!==undefined)models=[this.models[sel.model]].filter(Boolean);const selected={...sel};delete selected.model;return models.flatMap(m=>m.selectedAtoms(selected));}
    setStyle(sel,style){this.calls.push(['setStyle',clone(sel),clone(style)]);let models=this.models;if(sel.model!==undefined)models=[this.models[sel.model]].filter(Boolean);const selected={...sel};delete selected.model;models.forEach(m=>m.setStyle(selected,style));}
    zoomTo(sel){this.calls.push(['zoomTo',sel&&clone(sel)]);}
    render(){this.calls.push(['render']);}
    setView(v){this.view=[...v];this.calls.push(['setView',clone(v)]);}
    getView(){return [...this.view];}
    removeAllShapes(){this.shapes=[];this.calls.push(['removeAllShapes']);}
    removeAllLabels(){this.calls.push(['removeAllLabels']);}
    addLine(x){this.shapes.push(clone(x));this.calls.push(['addLine',clone(x)]);}
    pngURI(){return 'data:image/png;base64,AAAA';}
  }
  const context=vm.createContext({
    document:{getElementById:id=>elements.get(id)||null,addEventListener(type,fn){if(type==='DOMContentLoaded')boot=fn;},createElement(){return {click(){downloads.push({href:this.href,name:this.download});},remove(){}};},body:{appendChild(){}}},
    localStorage:{getItem(k){if(storageReadError)throw Error('SecurityError: storage blocked');return store.has(k)?store.get(k):null;},setItem(k,v){if(storageWriteError)throw Error('QuotaExceededError');store.set(k,String(v));},removeItem(k){store.delete(k)},clear(){store.clear()}},
    navigator:{clipboard:{async writeText(t){copied.push(t)}}},
    window:{open:(...args)=>opened.push(args)},location:{reload(){reloads++}},
    $3Dmol:{...real3Dmol,createViewer(){const v=new Viewer();viewers.push(v);return v}},
    alert:m=>alerts.push(String(m)),confirm:()=>true,console:{log(){},error(){},warn(){}},
    setInterval(fn,delay){const id=++timerId;intervals.set(id,{fn,delay});return id;},clearInterval:id=>intervals.delete(id),
    fetch(url){return new Promise((resolve,reject)=>requests.push({url,resolve,reject}));}
  });
  vm.runInContext(source,context,{filename:'PROTEINLABOR/index.html'});
  const read=expr=>vm.runInContext(expr,context);
  const fire=async(id,type='click')=>{for(const fn of elements.get(id).listeners.get(type)||[])await fn();};
  return {context,elements,store,alerts,copied,downloads,opened,intervals,viewers,requests,read,fire,boot:()=>boot(),get reloads(){return reloads}};
}
function atom(serial,resi,chain,x,y,z,{elem='C',name='CA',resn='ALA',record='ATOM  ',icode=' ',b=20}={}){
 return record+String(serial).padStart(5)+' '+name.padStart(4)+' '+resn.padStart(3)+' '+chain+String(resi).padStart(4)+icode+'   '+x.toFixed(3).padStart(8)+y.toFixed(3).padStart(8)+z.toFixed(3).padStart(8)+'  1.00'+b.toFixed(2).padStart(6)+'          '+elem.padStart(2)+'  \n';
}
const points=[[0,0,0],[4,0,0],[4,4,0]],wt=points.map((p,i)=>atom(i+1,i+1,'A',...p)).join('')+'END\n',mut=points.map(([x,y,z],i)=>atom(i+1,i+1,'A',100-y,-50+x,7+z)).join('')+'END\n';
const file=(name,text)=>({name,async text(){return text}});
function deferred(){let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}
async function run(){const out={};
 {
  const h=makeHarness();h.boot();out.translation=Object.fromEntries(['ATG NAA GCT','ATG TAA GCT','ATGG','AUG GCU'].map(s=>[s,h.read('translateDNA('+JSON.stringify(s)+')')]));
  const demo=h.read('translateDNA(DEFAULTS.dnaExample)'),reference=h.read('DEFAULTS.seqWT');out.demo={dnaLength:h.read('DEFAULTS.dnaExample.length'),translated:demo,referencePrefix:reference.slice(0,demo.length),isReferencePrefix:reference.startsWith(demo),firstDifference:[...demo].findIndex((c,i)=>reference[i]!==c)+1};
  out.fasta={multi:h.read('parseFASTA(">first\\nMHH\\n>second\\nMHP")'),cleaned:h.read('makeFASTA("CA2_WT","ACD-?BZX*U")'),unvalidated:h.read('parseFASTA(">foo\\nACD-*X?123")')};
  out.mutation={decimal:h.read('applyMutationToSeq("AAAA",2.5,"","P")'),invalidTarget:h.read('makeFASTA("MUT",applyMutationToSeq("MSHH",2,"S","Z").mutated)'),stopTarget:h.read('applyMutationToSeq("MSHH",2,"S","*")'),unchangedTarget:h.read('applyMutationToSeq("MSHH",2,"S","S")'),insertMany:h.read('applyMutationToSeq("MSHH",2,"S","PP")')};
 }
 {
  const h=makeHarness();h.boot();await h.fire('btnApplyMutation');h.elements.get('fileWT').files=[file('reference.pdb',wt)];h.elements.get('fileMut').files=[file('prediction.pdb',mut)];await h.fire('btnLoadWT');await h.fire('btnLoadMut');
  const oldMut=h.elements.get('fastaMut').value;h.elements.get('protein').value='ACDE';await h.fire('btnMakeFASTA');out.staleOnNewSequence={wtFasta:h.elements.get('fastaWT').value,mutantUnchanged:h.elements.get('fastaMut').value===oldMut,loadedWTUnchanged:h.read('wtRaw')===wt,loadedMutantUnchanged:h.read('mutRaw')===mut,status:h.elements.get('status').textContent};
  h.elements.get('mutPos').value='999';h.elements.get('mutTo').value='A';await h.fire('btnApplyMutation');await h.fire('btnCopyMut');out.staleOnFailedMutation={alert:h.alerts.at(-1),mutantStillOld:h.elements.get('fastaMut').value===oldMut,copyStillOld:h.copied.at(-1)===oldMut};
  const beforeWT=h.elements.get('fastaWT').value,beforeMut=h.elements.get('fastaMut').value;await h.fire('btnSwapWTMut');out.swap={fastaSwapped:h.elements.get('fastaWT').value===beforeMut&&h.elements.get('fastaMut').value===beforeWT,protein:h.elements.get('protein').value,rawWTStillOriginal:h.read('wtRaw')===wt,rawMutStillOriginal:h.read('mutRaw')===mut,status:h.elements.get('status').textContent};
  await h.fire('btnLoadDefaults');out.defaults={oldMutantRetained:h.elements.get('fastaMut').value===beforeWT,customPos:h.elements.get('mutPos').value,customTo:h.elements.get('mutTo').value,modelsWT:h.viewers[0].models.length,modelsMut:h.viewers[1].models.length,mutRawRetained:h.read('mutRaw')===mut};
 }
 {
  const h=makeHarness();h.boot();h.elements.get('mutPos').value='1';h.elements.get('mutTo').value='A';h.elements.get('mutPreset').value='H94N';await h.fire('mutPreset','change');await h.fire('btnApplyMutation');out.customOverridesPreset={chosenPreset:'H94N',fastaHeader:h.elements.get('fastaMut').value.split('\n')[0],status:h.elements.get('status').textContent};
 }
 {
  const h=makeHarness();h.boot();h.elements.get('fileWT').files=[file('arbitrary.pdb',wt)];await h.fire('btnLoadWT');h.elements.get('fileMut').files=[file('arbitrary-transformed.pdb',mut)];await h.fire('btnLoadMut');await h.fire('btnOverlay');
  const models=h.viewers[0].models,aa=models[0].selectedAtoms({atom:'CA'}),bb=models[1].selectedAtoms({atom:'CA'});const rmsd=Math.sqrt(aa.reduce((s,a,i)=>s+(a.x-bb[i].x)**2+(a.y-bb[i].y)**2+(a.z-bb[i].z)**2,0)/aa.length);
  out.overlay={models:models.length,rmsdUnfitted:rmsd,rawCoordinatesUnchanged:aa.every((a,i)=>a.x===points[i][0]&&a.y===points[i][1])&&bb.every((b,i)=>b.x===100-points[i][1]&&b.y===-50+points[i][0]),status:h.elements.get('status').textContent};
  h.elements.get('color').value='chain';await h.fire('color','change');out.overlayStyleChange={modelColors:models.map(m=>m.selectedAtoms({})[0].style),stillTwoModels:h.viewers[0].models.length===2};
 }
 {
  const h=makeHarness();h.boot();h.elements.get('fileWT').files=[file('two-chains.pdb',atom(1,64,'A',0,0,0)+atom(2,64,'B',20,0,0)+atom(3,64,'A',2,0,0,{icode:'A'})+'END\n')];await h.fire('btnLoadWT');out.highlight={selected:h.viewers[0].selectedAtoms({}).map(a=>({chain:a.chain,resi:a.resi,icode:a.icode,style:a.style})),status:h.elements.get('status').textContent};
 }
 {
  const h=makeHarness();h.boot();const a=deferred(),b=deferred();h.elements.get('pdbWT').value='AAAA';h.elements.get('fileWT').files=[{name:'old.pdb',text:()=>a.promise}];const first=h.fire('btnLoadWT');h.elements.get('pdbWT').value='BBBB';h.elements.get('fileWT').files=[{name:'new.pdb',text:()=>b.promise}];const second=h.fire('btnLoadWT');b.resolve(mut);await second;a.resolve(wt);await first;
  out.race={lastRequestedFile:h.elements.get('fileWT').files[0].name,rawMatchesOlderFile:h.read('wtRaw')===wt,inputPdbId:h.elements.get('pdbWT').value,storedPdbId:h.store.get('pdbWT'),status:h.elements.get('status').textContent};
 }
 {
  const h=makeHarness();h.boot();h.elements.get('fileWT').files=[file('not-a-structure.txt','THIS IS NOT A STRUCTURE')];await h.fire('btnLoadWT');out.invalidStructure={models:h.viewers[0].models.length,atoms:h.viewers[0].selectedAtoms({}).length,raw:h.read('wtRaw'),status:h.elements.get('status').textContent,alerts:h.alerts};
 }
 {
  const h=makeHarness({storage:{'chemki.other.test':'KEEP',dna:'FOREIGN'}});h.boot();const before=[...h.store.keys()];await h.fire('btnResetAll');out.storageReset={keysBefore:before,keysAfter:[...h.store.keys()],foreignDeleted:!h.store.has('chemki.other.test'),reloads:h.reloads};
  const blocked=makeHarness({storageReadError:true});try{blocked.boot()}catch(e){out.storageReadFailure={error:e.message,status:blocked.elements.get('status').textContent,wtField:blocked.elements.get('fastaWT').value}};
  const quota=makeHarness({storageWriteError:true});try{quota.boot()}catch(e){out.storageWriteFailure={error:e.message,status:quota.elements.get('status').textContent}}
 }
 {
  const h=makeHarness();h.boot();h.elements.get('fileWT').files=[file('reference.pdb',wt)];await h.fire('btnLoadWT');h.elements.get('sync').value='wt_to_mut';await h.fire('sync','change');await h.fire('btnHighlight');await h.fire('btnHighlight');out.sync={afterRepeatedSetup:h.intervals.size};h.elements.get('sync').value='off';await h.fire('sync','change');out.sync.afterOff=h.intervals.size;
  const callsBefore=h.viewers[0].calls.length;await h.fire('btnToggleContacts');const callsAfterOn=h.viewers[0].calls.length;await h.fire('btnToggleContacts');out.contactToggle={newStyleCallsOn:h.viewers[0].calls.slice(callsBefore,callsAfterOn).filter(c=>c[0]==='setStyle').length,newStyleCallsOff:h.viewers[0].calls.slice(callsAfterOn).filter(c=>c[0]==='setStyle').length,status:h.elements.get('status').textContent};
 }
 out.library={source:'https://3dmol.csb.pitt.edu/build/3Dmol-min.js',banner:fs.readFileSync(auditBuildPath,'utf8').slice(0,190),colors:[]};
 for(const scheme of ['bfactor','residue'])for(const b of [0,20,90]){const c=real3Dmol.getColorFromStyle({elem:'C',color:0xcccccc,b},{colorscheme:scheme});out.library.colors.push({scheme,b,rgb:[c.r,c.g,c.b]});}
 if (auditResultPath) fs.writeFileSync(auditResultPath,JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports={makeHarness,atom,wt,mut,file,real3Dmol};
