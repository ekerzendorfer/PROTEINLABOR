'use strict';

const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const sha256=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const cases=[
  {name:'negative-control-b2',app:path.join(root,'versions/v0.1b.2/index.html'),expectedPass:0,expectedFail:4,expectedStatus:1},
  {name:'positive-control-b3',app:path.resolve(process.env.PROTEINLAB_HTML||path.join(root,'versions/v0.1b.3/index.html')),expectedPass:4,expectedFail:0,expectedStatus:0}
];
const report={checkedAt:new Date().toISOString(),purpose:'The same four version-independent end-state checks fail on b.2 for the known defects and pass on b.3.',
  countedSeparately:true,note:'These controls overlap the main reference suite and are not added to its total of 59 groups.',results:[]};
for(const item of cases){
  const hash=sha256(item.app);
  const result=spawnSync(process.execPath,['--test','--test-reporter=tap',path.join(__dirname,'regression-controls.cjs')],{
    cwd:root,env:{...process.env,PROTEINLAB_HTML:item.app},encoding:'utf8',timeout:30000,maxBuffer:2*1024*1024});
  const output=(result.stdout||'')+(result.stderr||'');
  fs.writeFileSync(path.join(__dirname,item.name+'.tap'),output);
  const count=label=>Number(output.match(new RegExp('^# '+label+' (\\d+)$','m'))?.[1]||0);
  const row={name:item.name,app:path.relative(root,item.app),sha256:hash,status:result.status,total:count('tests'),passed:count('pass'),failed:count('fail')};
  row.expectedOutcomeObserved=result.status===item.expectedStatus&&row.total===4&&row.passed===item.expectedPass&&row.failed===item.expectedFail&&sha256(item.app)===hash;
  report.results.push(row);process.stdout.write(JSON.stringify(row)+'\n');
}
report.ok=report.results.every(item=>item.expectedOutcomeObserved);
fs.writeFileSync(path.join(__dirname,'comparison-results.json'),JSON.stringify(report,null,2)+'\n');
process.exitCode=report.ok?0:1;
