'use strict';

const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const app=path.resolve(process.env.PROTEINLAB_HTML||path.join(root,'versions/v0.2a.1/index.html'));
const build=path.resolve(process.env.PROTEINLAB_3DMOL||path.join(root,'../protein-audit/3Dmol-3.0.0-pinned.js'));
const fixture=path.join(root,'tests/v0.1b.3/fixtures/3HS4.pdb');
const baseline=path.join(root,'versions/v0.1b.3-c1/index.html');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pinnedBuild='a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053';
const pinnedPDB='318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb';
if(hash(build)!==pinnedBuild||hash(fixture)!==pinnedPDB)throw Error('The renderer or reference fixture differs from its fixed verified hash');
const historicalFiles=[];
function collect(file){if(fs.statSync(file).isDirectory())for(const name of fs.readdirSync(file).sort())collect(path.join(file,name));else historicalFiles.push(file);}
for(const name of ['tests/core.test.cjs','tests/load-app.cjs','tests/v0.1b.2','tests/v0.1b.3','tests/v0.1b.3-c1','tests/v0.1b.4'])collect(path.join(root,name));
const beforeHistorical=Object.fromEntries(historicalFiles.map(file=>[path.relative(root,file),hash(file)]));
const sources={app:{path:path.relative(root,app),sha256:hash(app)},baseline:{path:path.relative(root,baseline),sha256:hash(baseline)},
  parser:{path:path.basename(build),sha256:hash(build)},reference:{path:path.relative(root,fixture),sha256:hash(fixture)}};
const preload=path.join(__dirname,'legacy-preload.cjs');
const suites=[
  {name:'lifecycle',files:['tests/v0.2a.1/lifecycle.test.cjs'],expected:11,adapt:false},
  {name:'continuity',files:['tests/v0.1b.3-c1/continuity.test.cjs'],expected:10,adapt:true},
  {name:'geometry',files:['tests/v0.1b.3-c1/geometry.test.cjs'],expected:7,adapt:true},
  {name:'legacy',files:['tests/core.test.cjs','tests/v0.1b.2/imports.test.cjs','tests/v0.1b.2/state.test.cjs','tests/v0.1b.2/camera.test.cjs'],expected:45,adapt:true},
  {name:'fade',files:['tests/v0.1b.4/fade.test.cjs'],expected:8,adapt:true}
];
const report={status:'RUNNING',startedAt:new Date().toISOString(),node:process.version,sources,suites:[],
  historicalAdaptations:[
    'Only the new tests/v0.2a.1 directory is written; every earlier test and report is hash-checked before/after.',
    'All suites execute the V0.2a.1 application via PROTEINLAB_HTML. Only the B4 zero-percent oracle intentionally loads its fixed C1 baseline.',
    'The historical harness receives DOM ancestry and simulated hidden/positive box dimensions before boot. Its UI adapter selects the actual panel owning a control; after a sequence action it returns to the preceding 3D panel for historical immediate model assertions.',
    'The historical storage namespace expectation becomes chemki.proteinlab.v02a1.',
    'Exactly two PNG expectations are changed in memory: the comparison WT export is disabled for a reference; the reference export uses btnShotPocket. Both routes and visibility are independently tested in the new lifecycle suite.'
  ],
  limits:[
    'Actual pinned GLModel parsing/styles/cache, GLViewer render traversal/camera transforms and GLShape geometry run on CPU; RGB arrays, geometry and material state are checked.',
    'The new harness reconstructs actual DOM parentage, move operations, hidden ancestors and positive/zero boxes. It does not execute CSS layout or real browser focus/accessibility behavior.',
    'Viewer resize is a recorded boundary with injected errors; real GPU/canvas resize behavior and pixel output remain live-browser checks.',
    'The focused hidden-clear case runs the pinned clear/removeAllModels/removeAllSurfaces/show path through renderer.render and confirms an empty final scene submission. It does not claim a GPU pixel comparison.',
    'Transport, storage, clipboard, timers, labels and PNG bytes are simulated. No live RCSB request, browser process, native slider gesture or real PNG image is tested.'
  ]};
for(const suite of suites){
  const args=[...(suite.adapt?['--require',preload]:[]),'--test','--test-reporter=tap',...suite.files.map(file=>path.join(root,file))];
  const run=spawnSync(process.execPath,args,{cwd:root,env:{...process.env,PROTEINLAB_HTML:app,PROTEINLAB_3DMOL:build},encoding:'utf8',timeout:120000,maxBuffer:16*1024*1024});
  const output=(run.stdout||'')+(run.stderr||'');
  fs.writeFileSync(path.join(__dirname,suite.name+'-results.tap'),output);
  const counts=Object.fromEntries([...output.matchAll(/^# (tests|suites|pass|fail|cancelled|skipped|todo) (\d+)$/gm)].map(m=>[m[1],Number(m[2])]));
  const cases=[...output.matchAll(/^(ok|not ok) (\d+) - (.+)$/gm)].map(m=>({name:m[3],status:m[1]==='ok'?'PASS':'FAIL'}));
  const entry={name:suite.name,status:run.status===0&&counts.tests===suite.expected&&counts.pass===suite.expected?'PASS':'FAIL',expected:suite.expected,exitCode:run.status,error:run.error?.message||null,counts,cases};
  report.suites.push(entry);console.log(JSON.stringify({name:entry.name,status:entry.status,counts}));
}
report.finishedAt=new Date().toISOString();
report.sourcesUnchanged=hash(app)===sources.app.sha256&&hash(baseline)===sources.baseline.sha256&&hash(build)===sources.parser.sha256&&hash(fixture)===sources.reference.sha256;
report.historicalFilesUnchanged=historicalFiles.every(file=>hash(file)===beforeHistorical[path.relative(root,file)]);
report.historicalFileCount=historicalFiles.length;report.historicalSourceHashes=beforeHistorical;
report.counts={tests:0,pass:0,fail:0};for(const suite of report.suites)for(const key of Object.keys(report.counts))report.counts[key]+=suite.counts[key]||0;
report.status=report.sourcesUnchanged&&report.historicalFilesUnchanged&&report.suites.every(s=>s.status==='PASS')?'PASS':'FAIL';
fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,counts:report.counts,app:sources.app,sourcesUnchanged:report.sourcesUnchanged,historicalFilesUnchanged:report.historicalFilesUnchanged}));
if(report.status!=='PASS')process.exitCode=1;
