'use strict';

const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const app=path.resolve(process.env.PROTEINLAB_HTML||path.join(root,'versions/v0.1b.4/index.html'));
const baseline=path.join(root,'versions/v0.1b.3-c1/index.html');
const build=path.resolve(process.env.PROTEINLAB_3DMOL||path.join(root,'../protein-audit/3Dmol-3.0.0-pinned.js'));
const fixture=path.join(root,'tests/v0.1b.3/fixtures/3HS4.pdb');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const sources={app:{path:path.relative(root,app),sha256:hash(app)},baseline:{path:path.relative(root,baseline),sha256:hash(baseline)},parser:{path:path.basename(build),sha256:hash(build)},reference:{path:path.relative(root,fixture),sha256:hash(fixture)}};
const startedAt=new Date().toISOString();
const args=['--test','--test-reporter=tap',path.join(__dirname,'fade.test.cjs')];
const run=spawnSync(process.execPath,args,{cwd:root,env:{...process.env,PROTEINLAB_HTML:app,PROTEINLAB_3DMOL:build},encoding:'utf8',maxBuffer:8*1024*1024});
const counts=Object.fromEntries([...run.stdout.matchAll(/^# (tests|suites|pass|fail|cancelled|skipped|todo) (\d+)$/gm)].map(match=>[match[1],Number(match[2])]));
const cases=[...run.stdout.matchAll(/^(ok|not ok) (\d+) - (.+)$/gm)].map(match=>({number:Number(match[2]),name:match[3],status:match[1]==='ok'?'PASS':'FAIL'}));
const vertexPartitions=[...run.stdout.matchAll(/^# RGB vertex partition: (.+)$/gm)].map(match=>JSON.parse(match[1]));
const sourcesUnchanged=hash(app)===sources.app.sha256&&hash(baseline)===sources.baseline.sha256&&hash(build)===sources.parser.sha256&&hash(fixture)===sources.reference.sha256;
const report={status:run.status===0&&counts.tests===8&&counts.pass===8&&sourcesUnchanged?'PASS':'FAIL',startedAt,finishedAt:new Date().toISOString(),node:process.version,exitCode:run.status,sources,sourcesUnchanged,counts,cases,vertexPartitions,
  coverage:{zeroPercentEquivalence:'2 modes × 3 representations × overlays off/on = 12 comparisons against C1',fades:'5, 40 and 80 percent in 6 mode/representation combinations, followed by reset to zero',colorTolerance:'At most 1/255 plus 0.000002 per decoded protein RGB channel; protected RGB channels are exact',protected:'AZM A701, Zn A301, rendered connection geometry/color/materials, camera, model identity, sequence data, global Jmol palette'},
  limits:['The actual pinned GLViewer render traversal, GLModel/GLShape geometry, RGB arrays, materials and camera methods run on CPU.','The harness simulates supported-imposter capability, DOM events, viewport/GPU output, text sprites, clipboard, storage and transport.','No browser process, GPU pixel/shader execution, native slider dragging/keyboard interaction or actual PNG content is claimed.']};
fs.writeFileSync(path.join(__dirname,'results.tap'),run.stdout+(run.stderr?'\n# STDERR\n'+run.stderr.split('\n').map(line=>'# '+line).join('\n'):''));
fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,sources,counts,vertexPartitions,cases},null,2));
if(report.status!=='PASS'){console.error(run.stdout);if(run.stderr)console.error(run.stderr);process.exitCode=1;}
