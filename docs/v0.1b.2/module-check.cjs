/* Reproducible scientific-reference checks for the b.2 import module.
   Uses a real parser and independently supplied repository fixtures.
   Does not mutate application files or claim a fold/structure-quality test.

   node docs/v0.1b.2/module-check.cjs --3dmol /data/3Dmol-min.js \
     --pdb /data/3HS4.pdb --cif /data/3HS4.cif --fasta /data/P00918.fasta

   Equivalent environment variables: THREEDMOL_JS, STRUCTURE_PDB,
   STRUCTURE_CIF, REFERENCE_FASTA. Optional --output /path/report.json;
   default output: docs/v0.1b.2/module-check-results.json. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const options={};
for(let i=2;i<process.argv.length;i+=2){
  const flag=process.argv[i],value=process.argv[i+1];
  if(!['--3dmol','--pdb','--cif','--fasta','--output'].includes(flag)||!value){
    throw new Error('Usage: module-check.cjs --3dmol FILE --pdb FILE --cif FILE --fasta FILE [--output FILE]');
  }
  options[flag.slice(2)]=value;
}
function input(flag,environment){
  const value=options[flag]||process.env[environment];
  if(!value)throw new Error('Missing --'+flag+' or environment variable '+environment);
  const file=path.resolve(value);
  if(!fs.statSync(file).isFile())throw new Error('Input is not a file: '+file);
  return file;
}
const repo=path.resolve(__dirname,'../..');
const build=input('3dmol','THREEDMOL_JS'),pdbFile=input('pdb','STRUCTURE_PDB'),
  cifFile=input('cif','STRUCTURE_CIF'),fastaFile=input('fasta','REFERENCE_FASTA');
const output=path.resolve(options.output||process.env.STRUCTURE_CHECK_OUTPUT||path.join(__dirname,'module-check-results.json'));
global.window=global;global.navigator={userAgent:'scientific-parser-check'};
global.document={readyState:'loading',addEventListener(){},querySelectorAll(){return[]}};
const D=require(build);
const modulePath=path.join(__dirname,'structure-validation.js');
const context=vm.createContext({$3Dmol:D});
vm.runInContext(fs.readFileSync(modulePath,'utf8'),context);
const inspect=(text,format='pdb')=>JSON.parse(JSON.stringify(context.inspectStructureText(text,format)));
const {fixtures,chain,pdb,cif}=require(path.join(repo,'tests/v0.1b.2/fixtures.cjs'));
const results=[];
function test(name,fn){try{fn();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});}}
const accepts=['acdePdb','apdePdb','acdeCif','apdeCif','differentChainsPdb','identicalChainsPdb',
  'differentChainsCif','identicalChainsCif','incompletePdb','insertionPdb','unknownPdb','unknownCif'];
for(const name of accepts)test(name,()=>{
  const r=inspect(fixtures[name],name.endsWith('Cif')?'cif':'pdb');
  assert.ok(r.atomCount>0);assert.ok(r.chains.length>0);
  if(name.startsWith('unknown')){assert.equal(r.chains[0].sequence,'AXDE');assert.equal(r.chains[0].canonical,false);}
  else assert.equal(r.chains[0].sequence,name.startsWith('apde')?'APDE':name==='incompletePdb'?'ACD':'ACDE');
});
for(const [name,text] of Object.entries(fixtures).filter(([name])=>!accepts.includes(name)))
  test('reject '+name,()=>assert.throws(()=>inspect(text,name.endsWith('Cif')?'cif':'pdb')));
test('PDB insertion keeps 2 and 2A separate',()=>{
  const r=inspect(fixtures.insertionPdb).chains[0].residues;
  assert.deepEqual(r.map(x=>[x.resi,x.icode]),[[1,''],[2,''],[2,'A'],[3,'']]);
});
const atoms=chain('ACDE');
test('missing CA residue remains in sequence',()=>{
  const r=inspect(pdb(atoms.filter(a=>!(a.resi===2&&a.name==='CA'))));
  assert.equal(r.chains[0].sequence,'ACDE');assert.equal(r.chains[0].residues.length,4);
  assert.ok(r.warnings.some(w=>w.includes('ohne Cα')));
});
test('CA-only trace is explicitly limited',()=>{
  const r=inspect(pdb(atoms.filter(a=>a.name==='CA')));
  assert.equal(r.atomCount,4);assert.equal(r.chains[0].sequence,'ACDE');
  assert.ok(r.warnings.some(w=>w.includes('Cα-Modell')));
});
test('calcium named CA is not a protein trace',()=>assert.throws(()=>inspect(pdb(atoms.filter(a=>a.name==='CA').map(a=>({...a,elem:'Ca'}))))));
for(const format of ['pdb','cif']){
  const serialize=format==='pdb'?pdb:cif;
  test(format+' preserves modified residue as X',()=>{
    const r=inspect(serialize(atoms.map(a=>a.resi===2?{...a,resn:'MSE',record:'HETATM'}:a)),format);
    assert.equal(r.chains[0].sequence,'AXDE');assert.equal(r.chains[0].canonical,false);
  });
  test(format+' rejects nucleotide-only ATOM data',()=>assert.throws(()=>inspect(serialize(atoms.map(a=>({...a,resn:'DA'}))),format)));
  test(format+' rejects HETATM-only free amino acid',()=>assert.throws(()=>inspect(serialize(atoms.map(a=>({...a,record:'HETATM'}))),format)));
  const alternatives=atoms.flatMap(a=>a.resi!==2?[a]:[{...a,altloc:'A'},{...a,altloc:'B',x:a.x+0.2}]);
  test(format+' alternate locations count residue once',()=>{
    const r=inspect(serialize(alternatives),format);
    assert.equal(r.chains[0].sequence,'ACDE');assert.equal(r.chains[0].residues.length,4);
  });
  test(format+' conflicting altloc residues prevent exact identity',()=>{
    const r=inspect(serialize(alternatives.map(a=>a.altloc==='B'?{...a,resn:'GLY'}:a)),format);
    assert.equal(r.chains[0].sequence,'AXDE');assert.equal(r.chains[0].canonical,false);
  });
}
test('CIF recognizes quoted method and semicolon metadata',()=>{
  const text=fixtures.acdeCif.replace('#\nloop_','#\n_exptl.method \'X-RAY DIFFRACTION\'\n_struct.title\n;\nMetadata including fake MODEL 2 words\n;\nloop_');
  const r=inspect(text,'mmcif');assert.equal(r.format,'cif');assert.equal(r.method,'X-RAY DIFFRACTION');
});
test('CIF multiple data blocks explicitly rejected',()=>assert.throws(()=>inspect(fixtures.acdeCif+'\ndata_second\n_entry.id SECOND\n','cif')));
test('10 MiB boundary accepted',()=>{
  const text=fixtures.acdePdb.padEnd(10*1024*1024,' ');
  assert.equal(inspect(text).chains[0].sequence,'ACDE');
});
test('over 10 MiB rejected',()=>assert.throws(()=>inspect(fixtures.acdePdb.padEnd(10*1024*1024+1,' '))));
const wt=fs.readFileSync(fastaFile,'utf8').split(/\r?\n/).filter(s=>!s.startsWith('>')).join('').trim();
const realStructures={};
for(const format of ['pdb','cif'])test('real 3HS4 '+format+' against independent P00918',()=>{
  const r=inspect(fs.readFileSync(format==='pdb'?pdbFile:cifFile,'utf8'),format);
  assert.equal(r.chains.length,1);assert.equal(r.chains[0].id,'A');
  assert.equal(r.chains[0].sequence.length,257);assert.equal(r.chains[0].sequence,wt.slice(3));
  assert.equal(r.chains[0].canonical,true);assert.equal(r.method,'X-RAY DIFFRACTION');
  assert.notEqual(r.chains[0].sequence,wt);
  realStructures[format]={atoms:r.atomCount,residues:r.chains[0].residues.length,first:r.chains[0].residues[0],last:r.chains[0].residues.at(-1),warnings:r.warnings};
});
const hash=(file,alg='sha256',encoding='hex')=>crypto.createHash(alg).update(fs.readFileSync(file)).digest(encoding);
const report={moduleSHA256:hash(modulePath),parserSHA256:hash(build),parserSRI:'sha256-'+hash(build,'sha256','base64'),
  sourceFiles:{pdb:{name:path.basename(pdbFile),sha256:hash(pdbFile)},
    cif:{name:path.basename(cifFile),sha256:hash(cifFile)},
    fasta:{name:path.basename(fastaFile),sha256:hash(fastaFile)}},
  passed:results.filter(x=>x.pass).length,failed:results.filter(x=>!x.pass).length,realStructures,results};
fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({...report,results:results.filter(x=>!x.pass)},null,2));
if(report.failed)process.exitCode=1;
