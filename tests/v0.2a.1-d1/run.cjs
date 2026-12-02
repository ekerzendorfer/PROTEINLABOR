'use strict';

const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const app=path.resolve(process.env.PROTEINLAB_HTML||path.join(root,'versions/v0.2a.1-d1/index.html'));
const parent=path.join(root,'versions/v0.2a.1/index.html');
const build=path.resolve(process.env.PROTEINLAB_3DMOL||path.join(root,'../protein-audit/3Dmol-3.0.0-pinned.js'));
const fixture=path.join(root,'tests/v0.1b.3/fixtures/3HS4.pdb');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pinnedBuild='a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053';
const pinnedParent='8e40156b6ffbaa386bc9f1350138b78f41701ab3c4dfb10fe77126de15d664a0';
const pinnedFixture='318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb';
if(hash(build)!==pinnedBuild||hash(parent)!==pinnedParent||hash(fixture)!==pinnedFixture)throw Error('The parent, pinned renderer or reference fixture changed');
const historical=[];
function collect(file){if(fs.statSync(file).isDirectory())for(const name of fs.readdirSync(file).sort())collect(path.join(file,name));else historical.push(file);}
for(const name of ['tests/core.test.cjs','tests/load-app.cjs','tests/v0.1b.2','tests/v0.1b.3','tests/v0.1b.3-c1','tests/v0.1b.4','tests/v0.2a.1'])collect(path.join(root,name));
const oldHashes=Object.fromEntries(historical.map(file=>[path.relative(root,file),hash(file)]));
const sources={app:{path:path.relative(root,app),sha256:hash(app)},parent:{path:path.relative(root,parent),sha256:hash(parent)},
  renderer:{path:path.basename(build),sha256:hash(build)},fixture:{path:path.relative(root,fixture),sha256:hash(fixture)}};
const startedAt=new Date().toISOString();
const run=spawnSync(process.execPath,['--test','--test-reporter=tap',path.join(__dirname,'marker.test.cjs')],{
  cwd:root,env:{...process.env,PROTEINLAB_HTML:app,PROTEINLAB_3DMOL:build},encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});
const output=(run.stdout||'')+(run.stderr||'');
const counts=Object.fromEntries([...output.matchAll(/^# (tests|suites|pass|fail|cancelled|skipped|todo) (\d+)$/gm)].map(m=>[m[1],Number(m[2])]));
const cases=[...output.matchAll(/^(ok|not ok) (\d+) - (.+)$/gm)].map(m=>({name:m[3],status:m[1]==='ok'?'PASS':'FAIL'}));
// Node's TAP reporter escapes a literal # even inside logged JSON strings.
const markerEvidence=[...output.matchAll(/^# D1 marker vertices: (.+)$/gm)].map(m=>JSON.parse(m[1].replace(/\\#/g,'#')));
const sourcesUnchanged=hash(app)===sources.app.sha256&&hash(parent)===sources.parent.sha256&&hash(build)===sources.renderer.sha256&&hash(fixture)===sources.fixture.sha256;
const historicalFilesUnchanged=historical.every(file=>hash(file)===oldHashes[path.relative(root,file)]);
const report={status:run.status===0&&counts.tests===6&&counts.pass===6&&markerEvidence.length===9&&sourcesUnchanged&&historicalFilesUnchanged?'PASS':'FAIL',
  startedAt,finishedAt:new Date().toISOString(),node:process.version,exitCode:run.status,error:run.error?.message||null,sources,counts,cases,markerEvidence,sourcesUnchanged,historicalFilesUnchanged,historicalFileCount:historical.length,
  scope:{marker:'#65a30d',markerRGB:{0:'#65a30d',45:'#aacc7a',80:'#e0edcf'},namespace:'chemki.proteinlab.v02a1d1.',
    unchangedParentComparison:'Full and pocket × three styles without a marker; marked D1 comparisons preserve all non-H94 atom styles and molecular geometry.',
    fading:'Full and pocket × three styles at 45/80 percent, compared vertex-by-vertex against that D1 scene at zero.',
    protected:'AZM A701, Zn A301, connection geometry/colors/materials, model identity, global palette, mapping, sources and cameras.',
    historicalSuites:'No broad 81-group rerun; historical helpers are reused unchanged.'},
  limits:[
    'Actual pinned CPU render traversal, molecular geometry, RGB arrays, atom styles, materials, model identity and camera methods are checked.',
    'DOM ancestry/visibility and input events are simulated; no real CSS dimensions, desktop column heights or mobile layout are measured here.',
    'Resize is a stubbed boundary; GPU pixels, actual WebGL resize, native input gestures and real PNG image/label pixels remain browser checks.',
    'The reference PNG label is checked as renderer label input. Text sprites, storage, transport, clipboard and PNG bytes are simulated.',
    'Clearing the reference retains the camera; explicitly showing a reference position performs the unchanged parent residue fit.'
  ]};
fs.writeFileSync(path.join(__dirname,'results.tap'),output);
fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,counts,sources,markerEvidence,sourcesUnchanged,historicalFilesUnchanged},null,2));
if(report.status!=='PASS'){console.error(output);process.exitCode=1;}
