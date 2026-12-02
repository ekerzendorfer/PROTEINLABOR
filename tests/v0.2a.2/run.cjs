'use strict';

const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const app=path.resolve(process.env.PROTEINLAB_HTML||path.join(root,'versions/v0.2a.2/index.html'));
const parent=path.join(root,'versions/v0.2a.1-d1/index.html');
const build=path.resolve(process.env.PROTEINLAB_3DMOL||path.join(root,'../protein-audit/3Dmol-3.0.0-pinned.js'));
const fixture=path.join(root,'tests/v0.1b.3/fixtures/3HS4.pdb');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pinnedBuild='a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053';
const pinnedParent='de86643f7f94157c5eeb70f23ca482250028605a1ed55fb40ebb8e1fed3050ba';
const pinnedFixture='318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb';
if(hash(build)!==pinnedBuild||hash(parent)!==pinnedParent||hash(fixture)!==pinnedFixture)throw Error('The approved D1 parent, pinned renderer or reference fixture changed');
const historical=[];
function collect(file){if(fs.statSync(file).isDirectory())for(const name of fs.readdirSync(file).sort())collect(path.join(file,name));else historical.push(file);}
for(const name of ['tests/core.test.cjs','tests/load-app.cjs','tests/v0.1b.2','tests/v0.1b.3','tests/v0.1b.3-c1','tests/v0.1b.4','tests/v0.2a.1','tests/v0.2a.1-d1'])collect(path.join(root,name));
const oldHashes=Object.fromEntries(historical.map(file=>[path.relative(root,file),hash(file)]));
const sources={app:{path:path.relative(root,app),sha256:hash(app)},parent:{path:path.relative(root,parent),sha256:hash(parent)},renderer:{path:path.basename(build),sha256:hash(build)},fixture:{path:path.relative(root,fixture),sha256:hash(fixture)}};
const startedAt=new Date().toISOString();
const run=spawnSync(process.execPath,['--test','--test-reporter=tap',path.join(__dirname,'learning.test.cjs')],{
  cwd:root,env:{...process.env,PROTEINLAB_HTML:app,PROTEINLAB_3DMOL:build},encoding:'utf8',timeout:60000,maxBuffer:8*1024*1024});
const output=(run.stdout||'')+(run.stderr||'');
const counts=Object.fromEntries([...output.matchAll(/^# (tests|suites|pass|fail|cancelled|skipped|todo) (\d+)$/gm)].map(m=>[m[1],Number(m[2])]));
const cases=[...output.matchAll(/^(ok|not ok) (\d+) - (.+)$/gm)].map(m=>({name:m[3],status:m[1]==='ok'?'PASS':'FAIL'}));
const markerEvidence=[...output.matchAll(/^# A2 actual marker: (.+)$/gm)].map(m=>JSON.parse(m[1].replace(/\\#/g,'#')));
const sourcesUnchanged=hash(app)===sources.app.sha256&&hash(parent)===sources.parent.sha256&&hash(build)===sources.renderer.sha256&&hash(fixture)===sources.fixture.sha256;
const historicalFilesUnchanged=historical.every(file=>hash(file)===oldHashes[path.relative(root,file)]);
const report={status:run.status===0&&counts.tests===6&&counts.pass===6&&markerEvidence.length===1&&sourcesUnchanged&&historicalFilesUnchanged?'PASS':'FAIL',
  startedAt,finishedAt:new Date().toISOString(),node:process.version,exitCode:run.status,error:run.error?.message||null,sources,counts,cases,markerEvidence,sourcesUnchanged,historicalFilesUnchanged,historicalFileCount:historical.length,
  scope:{
    unchangedCore:'34 selected scientific, renderer, camera, lifecycle, import and sequence functions are byte-identical to approved D1; the complete D1 desktop-height CSS block is retained.',
    navigation:'Learning opt-in, previous/next, collapse and work-area roundtrips preserve sources, requests, models, real geometry, connection bodies and camera state without refit.',
    explicitViews:'Investigation and overview match the actual D1 CPU geometry, atom styles, protected colors, connection bodies and camera fit obtained through existing controls. The input fields remain synchronized.',
    lifecycle:'Missing source, unavailable WebGL construction, hidden load completion and late response after reset are separately exercised.',
    notes:'Local state, schema-checked restoration, length bounds, literal text, clipboard success/fallback and stale response guards. Reference exit/reload/import preserve notes; explicit guide/workspace resets have distinct scopes.',
    namespace:'chemki.proteinlab.v02a2.',storageKey:'learning',storageSchema:1,
    historicalSuites:'No broad 81-group rerun. Existing helpers are reused unchanged; this directory layout.html belongs to separate browser QA and is neither executed nor modified by this suite.'},
  limits:[
    'Actual pinned CPU render traversal, molecular geometry, RGB arrays, atom styles, materials, model identity and camera methods are checked.',
    'DOM ancestry, element visibility, input events, localStorage, transport, clipboard and text sprites are simulated. No real CSS heights or mobile layout are measured here.',
    'WebGL-unavailable behavior is tested by a deliberately failing viewer constructor. Actual GPU creation, resizing, pixels and native input gestures remain real-browser checks.',
    'Clipboard tickets suppress obsolete success/fallback UI; the platform cannot cancel an already requested clipboard write. Clipboard permission and OS behavior are not tested.',
    'No real PNG image/label pixels or pedagogical correctness of individual student answers are asserted.'
  ]};
fs.writeFileSync(path.join(__dirname,'results.tap'),output);
fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,counts,sources,markerEvidence,sourcesUnchanged,historicalFilesUnchanged,historicalFileCount:historical.length},null,2));
if(report.status!=='PASS'){console.error(output);process.exitCode=1;}
