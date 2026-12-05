'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(process.env.PROTEINLAB_HTML || path.join(root, 'versions/v0.2b.2/index.html'), 'utf8');
const start = html.indexOf('function computeRigidFit(reference, moving) {');
const end = html.indexOf('function h94nCAPairs() {', start);
assert.ok(start > 0 && end > start);
const context = vm.createContext({});
vm.runInContext(html.slice(start, end), context, {filename: 'candidate-rigid-fit.js'});
const fit = (reference, moving) => context.computeRigidFit(reference, moving);
const point = xyz => ({x:xyz[0],y:xyz[1],z:xyz[2]});
const transform = (p, r) => context.transformFitPoint(p, r);
const near = (a,b,tol=1e-8) => assert.ok(Number.isFinite(a) && Math.abs(a-b) < tol, `${a} differs from ${b} by ${Math.abs(a-b)}`);
const det = r => r[0][0]*(r[1][1]*r[2][2]-r[1][2]*r[2][1])-r[0][1]*(r[1][0]*r[2][2]-r[1][2]*r[2][0])+r[0][2]*(r[1][0]*r[2][1]-r[1][1]*r[2][0]);
const dot = (a,b) => a.reduce((sum,v,i)=>sum+v*b[i],0);
const proper = r => {
  near(det(r),1,1e-12);
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) near(dot(r[i],r[j]),Number(i===j),1e-12);
};
const sample = [[0,0,0],[4,0,0],[0,2,0],[0,0,1],[1,1,3]].map(point);

test('all 257 pairs, proper rotation, translation and every residual agree with independent NumPy-SVD oracle',()=>{
  const oracle=JSON.parse(fs.readFileSync(path.join(root,'docs/v0.2b.2/science/numeric-oracle.json'),'utf8'));
  const reference=oracle.pairs.map(p=>point(p.reference.xyz)), moving=oracle.pairs.map(p=>point(p.moving.xyz));
  const before=JSON.stringify({reference,moving}), result=fit(reference,moving), expected=oracle.result;
  assert.equal(result.count,257);
  near(result.rmsd,expected.rmsdAngstrom);
  proper(result.rotation);
  result.rotation.forEach((row,i)=>row.forEach((x,j)=>near(x,expected.rotationRowsForColumnVectors[i][j],1e-12)));
  result.translation.forEach((x,i)=>near(x,expected.translationAngstrom[i],1e-10));
  result.residuals.forEach((x,i)=>near(x,oracle.pairs[i].distanceAngstrom));
  moving.forEach((p,i)=>transform(p,result).forEach((x,k)=>near(x,oracle.pairs[i].transformedMovingXYZ[k])));
  near(result.residuals[94-4],expected.position94DistanceAngstrom);
  near(result.residuals[252-4],expected.maximumDistanceAngstrom);
  assert.equal(JSON.stringify({reference,moving}),before,'The fit must not mutate input coordinates.');
});

test('known rotation and translation, identity, 180-degree rotation and inverse use original coordinates',()=>{
  for (const reference of [sample, sample.map(p=>({x:-p.y+13,y:p.x-8,z:p.z+4})), sample.map(p=>({x:p.x-5,y:-p.y+7,z:-p.z+2}))]) {
    const result=fit(reference,sample); proper(result.rotation); near(result.rmsd,0,1e-12);
    sample.forEach((p,i)=>transform(p,result).forEach((v,k)=>near(v,[reference[i].x,reference[i].y,reference[i].z][k],1e-12)));
    const inverse=fit(sample,reference); proper(inverse.rotation);
    reference.forEach((p,i)=>transform(p,inverse).forEach((v,k)=>near(v,[sample[i].x,sample[i].y,sample[i].z][k],1e-12)));
  }
});

test('a noncollinear three-point plane permits a unique rigid rotation',()=>{
  const moving=sample.slice(0,3), reference=moving.map(p=>({x:p.z+3,y:p.x-2,z:p.y+8}));
  const result=fit(reference,moving); proper(result.rotation); near(result.rmsd,0,1e-12);
});

test('reflection remains a proper rotation with positive residual, and scaling is not fitted away',()=>{
  const reflected=sample.map(p=>({x:-p.x,y:p.y,z:p.z}));
  const mirror=fit(reflected,sample); proper(mirror.rotation); assert.ok(mirror.rmsd>0.1);
  const scaled=sample.map(p=>({x:2*p.x,y:2*p.y,z:2*p.z}));
  const rescaled=fit(scaled,sample); proper(rescaled.rotation); assert.ok(rescaled.rmsd>1);
});

test('invalid, degenerate and nonunique pairings are rejected instead of displaying a false zero',()=>{
  const bad=[
    [sample.slice(0,2),sample.slice(0,2)],
    [sample,sample.slice(1)],
    [null,sample],
    [sample,[...sample.slice(0,-1),{x:NaN,y:0,z:0}]],
    [sample,[...sample.slice(0,-1),{x:Infinity,y:0,z:0}]],
    [sample,[...sample.slice(0,-1),{x:'1',y:0,z:0}]],
    [[[0,0,0],[1,0,0],[2,0,0]].map(point),[[0,0,0],[1,0,0],[2,0,0]].map(point)],
    [Array.from({length:3},()=>({x:1,y:2,z:3})),Array.from({length:3},()=>({x:1,y:2,z:3}))]
  ];
  for (const [r,m] of bad) assert.throws(()=>fit(r,m));
  const tetra=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(point);
  assert.throws(()=>fit(tetra.map(p=>({x:-p.x,y:p.y,z:p.z})),tetra),/eindeutige/,'An isotropic reflected tetrahedron has no unique best proper rotation.');
});
