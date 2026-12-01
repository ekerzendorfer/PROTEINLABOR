'use strict';

// Reuse exactly the same geometry criterion for the historical negative
// control and C1. These overlapping scenarios are evidence, not extra groups
// added to the 62-test acceptance count.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const before=JSON.parse(fs.readFileSync(path.join(__dirname,'geometry-diagnostic-b3.json'),'utf8'));
const after=JSON.parse(fs.readFileSync(path.join(__dirname,'geometry-diagnostic-c1.json'),'utf8'));
const key=entry=>`${entry.mode}/${entry.contacts}/${entry.coordination}`;
assert.equal(before.appSha256,'26732a6e115d3e8af5d7997566f053a072e725e05c8d998c4ffbe5b6985c58b0');
assert.equal(before.rendererSha256,after.rendererSha256);
assert.equal(before.results.length,8);assert.equal(after.results.length,8);
const cases=before.results.map(old=>{
  const updated=after.results.find(entry=>key(entry)===key(old));assert.ok(updated);
  const verdict=entry=>new Set(entry.samples.map(sample=>sample.geometry)).size===3;
  assert.equal(verdict(updated),true,'All three representations must generate different real molecular geometry: '+key(old));
  assert.ok(old.samples.every(s=>s.cacheReplaced),'The original failure is not caused by a stale render-object cache');
  return {mode:old.mode,contacts:old.contacts,coordination:old.coordination,
    originalDistinctGeometries:old.uniqueGeometries,correctedDistinctGeometries:updated.uniqueGeometries,
    originalPassed:verdict(old),correctedPassed:verdict(updated),
    originalVertexCounts:old.samples.map(s=>s.vertices),correctedVertexCounts:updated.samples.map(s=>s.vertices)};
});
const report={
  method:'Identical criterion applied to actual pinned 3Dmol vertex/normal/index-buffer hashes: the three selected protein representations must produce three distinct molecular geometries. Camera/mode checks are in geometry.test.cjs.',
  originalSha256:before.appSha256,correctedSha256:after.appSha256,rendererSha256:after.rendererSha256,
  detectedOriginalFailures:cases.filter(c=>!c.originalPassed).length,
  correctedCases:cases.filter(c=>c.correctedPassed).length,
  cacheInvalidationWasAlreadyWorking:before.results.every(entry=>entry.samples.every(sample=>sample.cacheReplaced)),
  addedToAcceptanceCount:false,cases
};
assert.equal(report.detectedOriginalFailures,6);assert.equal(report.correctedCases,8);
fs.writeFileSync(path.join(__dirname,'geometry-comparison.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({detectedOriginalFailures:report.detectedOriginalFailures,correctedCases:report.correctedCases,correctedSha256:report.correctedSha256}));
