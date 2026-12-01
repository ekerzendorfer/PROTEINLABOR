'use strict';

const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const html=path.resolve(process.env.PROTEINLAB_HTML||path.join(root,'versions/v0.1b.3/index.html'));
const build=path.resolve(process.env.PROTEINLAB_3DMOL||path.join(root,'../protein-audit/3Dmol-3.0.0-pinned.js'));
const sha256=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pinnedBuild='a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053';
const pinnedPDB='318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb';
if(sha256(build)!==pinnedBuild)throw Error('3Dmol build hash does not match the application’s verified version');
if(sha256(path.join(__dirname,'fixtures/3HS4.pdb'))!==pinnedPDB)throw Error('Fixed RCSB fixture was changed');
const before=sha256(html);
const env={...process.env,PROTEINLAB_HTML:html,PROTEINLAB_3DMOL:build};
const suites=[
  {name:'reference',args:['--test','--test-reporter=tap',path.join(__dirname,'reference.test.cjs')],expected:14},
  {name:'legacy',args:['--require',path.join(__dirname,'legacy-preload.cjs'),'--test','--test-reporter=tap',
    path.join(root,'tests/core.test.cjs'),
    path.join(root,'tests/v0.1b.2/imports.test.cjs'),
    path.join(root,'tests/v0.1b.2/state.test.cjs'),
    path.join(root,'tests/v0.1b.2/camera.test.cjs')],expected:45}
];
const report={
  testedAt:new Date().toISOString(),app:path.relative(root,html),appSha256:before,
  renderer:{name:'3Dmol.js',version:'3.0.0',sha256:pinnedBuild},
  fixture:{source:'https://files.rcsb.org/download/3HS4.pdb',sha256:pinnedPDB},
  method:'Actual application UI handlers plus actual pinned 3Dmol parser, selections, styles and camera/fitting methods. DOM, WebGL drawing, labels, transport and PNG bytes simulated.',
  legacyAdaptation:'Historical test files unchanged; only the exported expected storage PREFIX is set to chemki.proteinlab.v01b3. by legacy-preload.cjs.',
  suites:[],limitations:[
    'No real GPU/WebGL rasterization or pixel comparison.',
    'PNG test verifies export routing and scene preservation; it does not inspect a real rendered image.',
    'Data transport is simulated with a fixed official RCSB fixture; live network access is not tested.',
    'Manual author acceptance remains required before main publication.'
  ]
};
for(const suite of suites){
  const result=spawnSync(process.execPath,suite.args,{cwd:root,env,encoding:'utf8',timeout:120000,maxBuffer:16*1024*1024});
  const output=(result.stdout||'')+(result.stderr||'');
  const count=label=>Number(output.match(new RegExp('^# '+label+' (\\d+)$','m'))?.[1]||0);
  const entry={name:suite.name,status:result.status,total:count('tests'),passed:count('pass'),failed:count('fail'),expected:suite.expected,error:result.error?.message||null};
  report.suites.push(entry);
  fs.writeFileSync(path.join(__dirname,suite.name+'-results.tap'),output);
  process.stdout.write(JSON.stringify(entry)+'\n');
}
report.total=report.suites.reduce((sum,s)=>sum+s.total,0);
report.passed=report.suites.reduce((sum,s)=>sum+s.passed,0);
report.failed=report.suites.reduce((sum,s)=>sum+s.failed,0);
report.appUnchangedDuringRun=sha256(html)===before;
report.ok=report.appUnchangedDuringRun&&report.suites.every(s=>s.status===0&&s.total===s.expected&&s.failed===0&&!s.error);
fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify(report,null,2)+'\n');
process.stdout.write(JSON.stringify({ok:report.ok,total:report.total,passed:report.passed,failed:report.failed,appSha256:before})+'\n');
process.exitCode=report.ok?0:1;
