'use strict';

// Four version-independent acceptance checks are deliberately run against both
// b.2 and b.3. On b.2 all four must fail for the documented rendering defects;
// on b.3 all four must pass. These overlap the main suite and are not added to
// its independent group count.
const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {fresh,openReference,viewer,styles,visible,residueKey,expected}=require('./support.cjs');
const styleDigest=h=>crypto.createHash('sha256').update(JSON.stringify(styles(h))).digest('hex');

test('visible zinc and ligand spheres survive the final full-view style',async()=>{
  const h=await fresh(),v=await openReference(h);
  const zinc=v.selectedAtoms({chain:'A',resn:'ZN',resi:301,atom:'ZN'});
  assert.equal(zinc.length,1);
  assert.ok(zinc[0].style.sphere && visible(zinc[0]),'Zinc sphere is absent or overwritten');
  assert.ok(v.selectedAtoms({chain:'A',resn:'AZM',resi:701}).every(a=>a.style.stick&&a.style.sphere),'AZM ball-and-stick is overwritten');
});

test('six-Angstrom pocket contains exactly the nineteen A701-adjacent protein residues',async()=>{
  const h=await fresh(),v=await openReference(h);
  await h.fire('btnShowPocket');
  const keys=[...new Set(v.selectedAtoms({hetflag:false}).filter(visible).map(residueKey))].sort();
  assert.deepEqual(keys,expected.contactZone['6'].map(residueKey).sort());
});

test('contact emphasis off restores the original atom styles',async()=>{
  const h=await fresh();await openReference(h);
  const before=styleDigest(h);
  await h.fire('btnToggleContacts');assert.notEqual(styleDigest(h),before);
  await h.fire('btnToggleContacts');assert.equal(styleDigest(h),before,'Contact emphasis remains in the actual atom styles after switching off');
});

test('the first O/N click after clearing lines recreates the geometry',async()=>{
  const h=await fresh(),v=await openReference(h);
  await h.fire('btnToggleHBonds');assert.ok(v.shapes.length>0);
  await h.fire('btnClearDrawings');assert.equal(v.shapes.length,0);
  await h.fire('btnToggleHBonds');assert.ok(v.shapes.length>0,'Cleared state must not leave the switch falsely on');
});
