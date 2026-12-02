'use strict';

const path=require('node:path'),assert=require('node:assert/strict');
const lifecycle=require('../v0.2a.1/support.cjs');
const fade=require('../v0.1b.4/support.cjs');
const candidate=path.resolve(process.env.PROTEINLAB_HTML||path.join(__dirname,'../../versions/v0.2a.1-d1/index.html'));
const parent=path.resolve(__dirname,'../../versions/v0.2a.1/index.html');
const MARKER='#65a30d';
// Approved D1 color mixed with white, independently specified as exact
// 8-bit channel values. No application color helper is called by the oracle.
const EXPECTED_MARKER=Object.freeze({0:'#65a30d',45:'#aacc7a',80:'#e0edcf'});
const EXPECTED_PARENT=Object.freeze({0:'#c65a0a',45:'#e0a478',80:'#f4dece'});
const fresh=options=>lifecycle.fresh({htmlPath:candidate,...options});
const freshParent=options=>lifecycle.fresh({htmlPath:parent,...options});
const modes=['full','pocket'],styles=['cartoon','both','stick'],levels=[0,45,80];

async function configure(h,{mode='full',style='cartoon',marker=null,overlays=true,percent=0}={}){
  const viewer=await lifecycle.referenceVisible(h);
  if(mode==='pocket')await h.fire('btnShowPocket');
  await h.edit('pocketStyle',style,'change');
  if(overlays){await h.fire('btnToggleContacts');await h.fire('btnToggleHBonds');await h.fire('btnToggleCoordination');}
  if(marker!==null){await h.edit('referencePos',String(marker));await h.fire('btnMapReference');}
  if(percent!==0)await h.edit('proteinFade',String(percent));
  return viewer;
}
function marked(atom){return !atom.hetflag&&atom.chain==='A'&&atom.resi===94&&atom.resn==='HIS';}
function atomStyles(h,predicate=()=>true){return lifecycle.plain(lifecycle.model(h).selectedAtoms({}).filter(predicate).map(atom=>[lifecycle.atomKey(atom),atom.style]));}
function vertices(h){
  const result=[];
  const visit=node=>{
    if(node.geometry){const material=node.material.constructor.name;
      for(const group of node.geometry.geometryGroups||[])for(let i=0;i<group.vertices;i++){
        const colors=Array.from(group.colorArray.slice(i*3,i*3+3));
        result.push({material,position:Array.from(group.vertexArray.slice(i*3,i*3+3)),
          rgb:material==='StickImposterMaterial'?colors.map(Math.abs):colors});
      }
    }
    for(const child of node.children||[])visit(child);
  };
  visit(lifecycle.model(h).getModel(0).renderedMolObj);return result;
}
const rgb=hex=>[1,3,5].map(start=>parseInt(hex.slice(start,start+2),16)/255);
const sameColor=(actual,expected)=>actual.every((channel,index)=>Math.abs(channel-expected[index])<1e-6);
function assertMarker(h,percent){
  const viewer=lifecycle.model(h),atoms=viewer.selectedAtoms({chain:'A',resi:94,resn:'HIS'}),hex=EXPECTED_MARKER[percent],color=rgb(hex);
  assert.ok(atoms.length>0);
  for(const atom of atoms)for(const style of Object.values(atom.style))assert.equal(style.color,hex,atom.atom+' must keep the reference color through every protein layer');
  const built=vertices(h),colored=built.filter(vertex=>sameColor(vertex.rgb,color));
  assert.ok(colored.length>0,'The new marker must reach actual generated RGB vertices');
  const donor=atoms.find(atom=>atom.atom==='NE2');assert.ok(donor?.style.sphere,'The coordinating H94 donor N has its own sphere layer');
  const donorVertices=built.filter(vertex=>vertex.material==='SphereImposterMaterial'&&Math.hypot(vertex.position[0]-donor.x,vertex.position[1]-donor.y,vertex.position[2]-donor.z)<5e-5);
  assert.equal(donorVertices.length,4,'The real donor sphere has four impostor vertices');
  assert.ok(donorVertices.every(vertex=>sameColor(vertex.rgb,color)),'Every donor vertex has the exact independently expected faded marker color');
  assert.ok(viewer.labels.some(label=>label.text==='Hellgrün: P00918 H94 → A HIS94'));
  assert.ok(!viewer.labels.some(label=>label.text.startsWith('Orange:')));
  return {percent,atomCount:atoms.length,markerVertices:colored.length,donorVertices:donorVertices.length,color:hex};
}

module.exports={...lifecycle,candidate,parent,MARKER,EXPECTED_MARKER,EXPECTED_PARENT,fresh,freshParent,modes,styles,levels,configure,marked,atomStyles,vertices,rgb,sameColor,assertMarker,
  colorBuffers:fade.colorBuffers,assertFaded:fade.assertFaded,protectedStyles:fade.protectedStyles,shapeSnapshot:fade.shapeSnapshot};
