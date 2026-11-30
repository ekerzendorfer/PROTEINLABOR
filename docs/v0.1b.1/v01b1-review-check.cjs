const assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto'),path=require('path');
const auditArgs=process.argv.slice(2);
if(auditArgs.length<2||auditArgs.length>3){
 console.error('Usage: node v01b1-review-check.cjs <candidate.html> <3Dmol-min.js> [results.json]');
 process.exit(2);
}
const auditHtmlPath=path.resolve(auditArgs[0]),auditBuildPath=path.resolve(auditArgs[1]);
const auditResultPath=auditArgs[2]?path.resolve(auditArgs[2]):null;
if(auditResultPath===auditHtmlPath||auditResultPath===auditBuildPath)throw Error('Results must not overwrite an input file.');
const {makeHarness,wt,mut,file,deferred,html}=require('./v01b1-review-harness.cjs')(auditHtmlPath,auditBuildPath);
const results=[];
const e=(h,id)=>h.elements.get(id);
async function test(name,fn){try{const detail=await fn();results.push({name,status:'PASS',detail});}catch(error){results.push({name,status:'FAIL',error:error.stack});}}
async function edit(h,id,value){e(h,id).value=value;await h.fire(id,'input');}
async function validProtein(h,seq='MSHH'){await edit(h,'protein',seq);await h.fire('btnMakeFASTA');}
async function customMutation(h,pos='3',from='H',to='P'){e(h,'mutPreset').value='custom';await h.fire('mutPreset','change');await edit(h,'mutPos',pos);await edit(h,'mutFrom',from);await edit(h,'mutTo',to);await h.fire('btnApplyMutation');}
async function load(h,side,text){e(h,'file'+side).files=[file(side+'.pdb',text)];await h.fire('btnLoad'+side);}
function noModels(h){assert.equal(h.read('wtRaw'),null);assert.equal(h.read('mutRaw'),null);assert.equal(h.read('baseRecord'),null);assert.equal(h.read('mutantRecord'),null);assert.equal(e(h,'btnCopyWT').disabled,true);assert.equal(e(h,'btnCopyMut').disabled,true);assert.equal(e(h,'btnShotWT').disabled,true);assert.equal(e(h,'btnOverlay').disabled,true);assert(h.viewers.every(v=>v.models.length===0));}
(async()=>{
await test('Boot without 3D; own storage only; clear DNA does not erase independent reference',async()=>{
 const h=makeHarness({storage:{dna:'FOREIGN',protein:'MAX',fastaWT:'>foreign\nXXX','chemki.other.test':'KEEP'}});delete h.context.$3Dmol;h.boot();assert.equal(h.viewers.length,0);assert.equal(h.read('baseRecord.kind'),'reference');assert.equal(h.read('baseRecord.seq.length'),260);assert.equal(e(h,'dna').value,'');await h.fire('btnClearDNA');assert.equal(h.read('baseRecord.kind'),'reference');await h.fire('btnCopyWTSeq');assert.equal(h.copied[0].length,260);assert.equal(h.store.get('dna'),'FOREIGN');assert.equal(h.store.get('fastaWT'),'>foreign\nXXX');return {viewers:h.viewers.length,source:h.read('baseRecord.kind')};
});
await test('Immediate DNA/protein/FASTA invalidation clears records/raw/viewers/exports',async()=>{
 for(const input of ['dna','protein','fastaWT']){const h=makeHarness();h.boot();await h.fire('btnApplyMutation');await load(h,'WT',wt);await load(h,'Mut',mut);await h.fire('btnOverlay');await edit(h,input,input==='dna'?'ATG NAA':'INVALID');noModels(h);assert.equal(e(h,input).value,input==='dna'?'ATG NAA':'INVALID');}return {inputs:3};
});
await test('Mutation fields and presets invalidate mutant immediately; standalone WT remains',async()=>{
 for(const input of ['mutPos','mutFrom','mutTo','mutPreset']){const h=makeHarness();h.boot();await h.fire('btnApplyMutation');await load(h,'WT',wt);await load(h,'Mut',mut);if(input==='mutPreset'){e(h,input).value='custom';await h.fire(input,'change')}else await edit(h,input,'2');assert.equal(h.read('mutantRecord'),null);assert.equal(h.read('mutRaw'),null);assert.equal(e(h,'fastaMut').value,'');assert.equal(e(h,'btnCopyMut').disabled,true);assert.equal(h.read('wtRaw'),wt);}return {inputs:4};
});
await test('Mutation change clears an active overlay as well as right model',async()=>{const h=makeHarness();h.boot();await h.fire('btnApplyMutation');await load(h,'WT',wt);await load(h,'Mut',mut);await h.fire('btnOverlay');await edit(h,'mutTo','A');assert.equal(h.read('wtRaw'),null);assert.equal(h.read('mutRaw'),null);assert.equal(h.read('overlayActive'),false);assert(h.viewers.every(v=>v.models.length===0));return {};});
await test('Late file responses after input/reset/defaults are discarded',async()=>{
 for(const side of ['WT','Mut'])for(const action of ['input','reset','defaults']){const h=makeHarness();h.boot();await h.fire('btnApplyMutation');const pending=deferred();e(h,'file'+side).files=[{name:'old.pdb',text:()=>pending.promise}];const request=h.fire('btnLoad'+side);if(action==='input')await edit(h,'protein','ACDE');else await h.fire(action==='reset'?'btnResetAll':'btnLoadDefaults');pending.resolve(wt);await request;assert.equal(h.read(side==='WT'?'wtRaw':'mutRaw'),null);assert.equal(e(h,side==='WT'?'btnShotWT':'btnShotMut').disabled,true);assert(h.viewers.every(v=>v.models.length===0));}return {combinations:6};
});
await test('Latest request per slot wins; late remote response or error cannot overwrite input feedback',async()=>{
 const h=makeHarness();h.boot();const a=deferred(),b=deferred();e(h,'fileWT').files=[{name:'old.pdb',text:()=>a.promise}];const pa=h.fire('btnLoadWT');e(h,'fileWT').files=[{name:'new.pdb',text:()=>b.promise}];const pb=h.fire('btnLoadWT');b.resolve(mut);await pb;a.resolve(wt);await pa;assert.equal(h.read('wtRaw'),mut);assert.match(e(h,'modelStatusWT').textContent,/new\.pdb/);
 e(h,'fileWT').files=[];const remote=h.fire('btnLoadWT');await edit(h,'protein','ACDE');h.requests[0].resolve({ok:true,text:async()=>wt});await remote;assert.equal(h.read('wtRaw'),null);
 const remoteError=h.fire('btnLoadWT');await edit(h,'protein','AAAA');const alertsBefore=h.alerts.length;h.requests[1].reject(Error('old failure'));await remoteError;assert.equal(h.alerts.length,alertsBefore);return {};
});
await test('Late clipboard success/failure after sequence or mutation edit cannot restore status/fallback',async()=>{
 for(const side of ['WT','Mut'])for(const outcome of ['success','error']){const h=makeHarness();h.boot();await h.fire('btnApplyMutation');let resolve,reject;h.context.navigator.clipboard.writeText=()=>new Promise((a,b)=>{resolve=a;reject=b});const p=h.fire(side==='WT'?'btnCopyWT':'btnCopyMut');await edit(h,side==='WT'?'protein':'mutTo',side==='WT'?'ACDE':'A');const id=side==='WT'?'fastaStatus':'mutationStatus',status=e(h,id).textContent;if(outcome==='success')resolve();else reject(Error('denied'));await p;assert.equal(e(h,id).textContent,status);assert.equal(e(h,'manualCopy'+side).hidden,true);assert.equal(e(h,'copyFallback'+side).value,'');}return {combinations:4};
});
await test('Clipboard fallback contains only current validated output and clears on edit',async()=>{const h=makeHarness();h.boot();await validProtein(h);h.context.navigator.clipboard.writeText=async()=>{throw Error('denied')};await h.fire('btnCopyWTSeq');assert.equal(e(h,'manualCopyWT').hidden,false);assert.equal(e(h,'copyFallbackWT').value,'MSHH');await edit(h,'protein','MA');assert.equal(e(h,'manualCopyWT').hidden,true);assert.equal(e(h,'copyFallbackWT').value,'');return {};});
await test('Storage getter/read/write failures preserve a working in-memory session',async()=>{
 for(const mode of ['getter','read','write']){const h=makeHarness({storageReadError:mode==='read',storageWriteError:mode==='write'});if(mode==='getter')Object.defineProperty(h.context,'localStorage',{get(){throw Error('SecurityError')}});h.boot();await validProtein(h);await customMutation(h);assert.equal(h.read('baseRecord.seq'),'MSHH');assert.equal(h.read('mutantRecord.seq'),'MSPH');await h.fire('btnCopyMutSeq');assert.equal(h.copied.at(-1),'MSPH');assert.match(e(h,'storageNotice').textContent,/Speichern/);}return {modes:3};
});
await test('Targeted reset leaves all generic and foreign keys byte-identical',async()=>{const seeds={dna:'D',protein:'P',fastaWT:'F',fastaMut:'M',pdbWT:'W',pdbMut:'U','chemki.other.test':'KEEP'};const h=makeHarness({storage:seeds});h.boot();await validProtein(h);await customMutation(h);await h.fire('btnResetAll');for(const [key,value]of Object.entries(seeds))assert.equal(h.store.get(key),value);assert.equal(h.read('baseRecord.kind'),'reference');assert.equal(h.read('mutantRecord'),null);return {foreignKeys:Object.keys(seeds).length};});
await test('Valid workspace restore revalidates source and never restores models/mutant',async()=>{
 for(const kind of ['protein','fasta','dna','reference']){const h=makeHarness();h.boot();if(kind==='protein')await validProtein(h);if(kind==='fasta'){await edit(h,'fastaWT','>myProtein\nMSHH');await h.fire('btnUseFASTA');}if(kind==='dna'){await h.fire('btnDNAExample');await h.fire('btnTranslate');}const seq=h.read('baseRecord.seq'),saved=h.store.get('chemki.proteinlab.v01b1.workspace');const restored=makeHarness({storage:{'chemki.proteinlab.v01b1.workspace':saved}});restored.boot();assert.equal(restored.read('baseRecord.kind'),kind);assert.equal(restored.read('baseRecord.seq'),seq);assert.equal(restored.read('mutantRecord'),null);assert.equal(restored.viewers.length,0);assert.equal(e(restored,'btnCopyWT').disabled,false);}return {kinds:4};
});
await test('Corrupt, mismatched or invalid stored records do not become valid output',async()=>{
 const h=makeHarness();h.boot();const valid=JSON.parse(h.store.get('chemki.proteinlab.v01b1.workspace'));
 for(const text of ['{',JSON.stringify({...valid,schema:2}),JSON.stringify({...valid,protein:'MAX'}),JSON.stringify({...valid,fastaWT:'>a\nMA\n>b\nPP'}),JSON.stringify({...valid,base:{...valid.base,seq:'AAAA'}})]){const restored=makeHarness({storage:{'chemki.proteinlab.v01b1.workspace':text}});restored.boot();const base=restored.read('baseRecord');if(base)assert.equal(base.kind,'reference');else assert.equal(e(restored,'btnCopyWT').disabled,true);assert.equal(restored.read('mutantRecord'),null);}return {cases:5};
});
await test('No fallback from invalid FASTA to stale protein; preset never overrides custom mode',async()=>{const h=makeHarness();h.boot();await edit(h,'fastaWT','>a\nMA\n>b\nPP');await h.fire('btnUseFASTA');assert.equal(h.read('baseRecord'),null);assert.equal(e(h,'protein').value,'');await h.fire('btnUseWT');e(h,'mutPos').value='1';e(h,'mutTo').value='A';e(h,'mutPreset').value='H94N';await h.fire('mutPreset','change');await h.fire('btnApplyMutation');assert.equal(h.read('mutantRecord.label'),'H94N');return {};});
await test('R2: recovered 3D availability removes the obsolete unavailable notice',async()=>{
 const h=makeHarness();h.boot();const library=h.context.$3Dmol;delete h.context.$3Dmol;await h.fire('btnLoadWT');assert.match(e(h,'viewerNotice').textContent,/3D ist derzeit nicht verfügbar/);h.context.$3Dmol=library;await load(h,'WT',wt);assert.equal(h.read('wtRaw'),wt);assert.equal(h.viewers[0].models.length,1);assert.doesNotMatch(e(h,'viewerNotice').textContent,/3D ist derzeit nicht verfügbar/);return {notice:e(h,'viewerNotice').textContent};
});
await test('R1: replacing the right model exits the old overlay and restores the separate WT',async()=>{
 const h=makeHarness();h.boot();await load(h,'WT',wt);await load(h,'Mut',mut);await h.fire('btnOverlay');assert.equal(h.viewers[0].models[1].selectedAtoms({atom:'CA'})[0].x,100);await load(h,'Mut',wt);assert.equal(h.read('overlayActive'),false);assert.equal(h.viewers[0].models.length,1);assert.equal(h.viewers[0].models[0].selectedAtoms({atom:'CA'})[0].x,0);assert.equal(h.viewers[1].models[0].selectedAtoms({atom:'CA'})[0].x,0);assert.doesNotMatch(e(h,'modelStatusWT').textContent,/rechts geladenes Modell rot/);return {leftModels:h.viewers[0].models.length,leftStatus:e(h,'modelStatusWT').textContent};
});
await test('R3: a superseded copy failure cannot overwrite the newer success or show its old format',async()=>{
 const h=makeHarness();h.boot();const requests=[];h.context.navigator.clipboard.writeText=text=>new Promise((resolve,reject)=>requests.push({text,resolve,reject}));const first=h.fire('btnCopyWT'),second=h.fire('btnCopyWTSeq');requests[1].resolve();await second;const statusAfterSecond=e(h,'fastaStatus').textContent;requests[0].reject(Error('older failure'));await first;assert.equal(e(h,'fastaStatus').textContent,statusAfterSecond);assert.equal(e(h,'manualCopyWT').hidden,true);assert.equal(e(h,'copyFallbackWT').value,'');return {status:e(h,'fastaStatus').textContent};
});
await test('R4: structure invalidation removes the old general success status',async()=>{
 const h=makeHarness();h.boot();await load(h,'WT',wt);const previous=e(h,'status').textContent;await edit(h,'protein','ACDE');assert.equal(h.read('wtRaw'),null);assert.notEqual(e(h,'status').textContent,previous);assert.doesNotMatch(e(h,'status').textContent,/Ausgangsstruktur geladen/);return {status:e(h,'status').textContent,modelStatus:e(h,'modelStatusWT').textContent};
});
const report={appSha256:crypto.createHash('sha256').update(html).digest('hex'),buildSha256:crypto.createHash('sha256').update(fs.readFileSync(auditBuildPath)).digest('hex'),tests:results};
if(auditResultPath)fs.writeFileSync(auditResultPath,JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));if(results.some(r=>r.status==='FAIL'))process.exitCode=1;
})();
