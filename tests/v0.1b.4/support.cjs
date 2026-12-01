'use strict';

const path=require('node:path');
const assert=require('node:assert/strict');
const prior=require('../v0.1b.3-c1/support.cjs');
const candidate=process.env.PROTEINLAB_HTML||path.resolve(__dirname,'../../versions/v0.1b.4/index.html');
const baseline=path.resolve(__dirname,'../../versions/v0.1b.3-c1/index.html');
const fresh=options=>prior.freshGeometry({htmlPath:candidate,...options});
const freshBaseline=options=>prior.freshGeometry({htmlPath:baseline,...options});

function category(atom){
  if(!atom.hetflag)return 'protein';
  if(atom.chain==='A'&&atom.resi===701&&atom.resn==='AZM')return 'ligand';
  if(atom.chain==='A'&&atom.resi===301&&atom.resn==='ZN')return 'zinc';
  throw Error('Unexpected visible nonprotein atom: '+prior.atomKey(atom));
}
function squaredDistance(a,b){return (a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;}
function meshes(object){
  const found=[];
  const visit=node=>{if(node.geometry)found.push(node);for(const child of node.children||[])visit(child);};
  visit(object);return found;
}

// Test-only classification of actual CPU-generated render vertices. No
// application color helper is called. Cartoon vertices are all protein in
// this fixed representation. Sphere impostors sit on the exact atom center.
// Stick impostor vertices sit on atoms, bond midpoints or the nearby offsets
// of multiple bonds. Their nearest visible stick-atom family must be clear.
function colorBuffers(h,{classify=false}={}){
  const v=prior.viewer(h),atoms=v.selectedAtoms({}).filter(prior.visible);
  const sphereAtoms=atoms.filter(atom=>atom.style.sphere&&!atom.style.sphere.hidden);
  const stickAtoms=atoms.filter(atom=>atom.style.stick&&!atom.style.stick.hidden);
  const cache=new Map(),parts=[],counts={protein:0,ligand:0,zinc:0};
  let maxStickOffset=0,minStickFamilyMargin=Infinity;
  function resolve(material,point){
    if(material==='MeshDoubleLambertMaterial')return 'protein';
    const key=material+'|'+[point.x,point.y,point.z].join('|');
    if(cache.has(key))return cache.get(key);
    let result;
    if(material==='SphereImposterMaterial'){
      const matches=sphereAtoms.filter(atom=>squaredDistance(atom,point)<2.5e-9);
      assert.equal(matches.length,1,'Sphere vertices must identify one visible atom');
      result=category(matches[0]);
    }else if(material==='StickImposterMaterial'){
      const family={protein:Infinity,ligand:Infinity,zinc:Infinity};
      for(const atom of stickAtoms){const kind=category(atom);family[kind]=Math.min(family[kind],squaredDistance(atom,point));}
      const nearest=Object.entries(family).sort((a,b)=>a[1]-b[1]);
      const offset=Math.sqrt(nearest[0][1]),margin=Math.sqrt(nearest[1][1])-offset;
      assert.ok(offset<1.2,'Stick vertex is not near an atom or a normal half-bond');
      assert.ok(margin>0.15,'Stick vertex cannot be assigned unambiguously to protein vs protected atoms');
      maxStickOffset=Math.max(maxStickOffset,offset);minStickFamilyMargin=Math.min(minStickFamilyMargin,margin);
      result=nearest[0][0];
    }else throw Error('Unsupported render material in independent color check: '+material);
    cache.set(key,result);return result;
  }
  for(const mesh of meshes(v.getModel(0).renderedMolObj)){
    const material=mesh.material.constructor.name;
    for(const group of mesh.geometry.geometryGroups||[]){
      const entry={material,opacity:mesh.material.opacity,transparent:mesh.material.transparent,
        vertices:group.vertices,colors:Float32Array.from(group.colorArray.slice(0,group.vertices*3))};
      if(classify){
        entry.families=[];
        for(let i=0;i<group.vertices;i++){
          const point={x:group.vertexArray[3*i],y:group.vertexArray[3*i+1],z:group.vertexArray[3*i+2]};
          const family=resolve(material,point);entry.families.push(family);counts[family]++;
        }
      }
      parts.push(entry);
    }
  }
  return {parts,counts,classification:{maxStickOffset,minStickFamilyMargin:Number.isFinite(minStickFamilyMargin)?minStickFamilyMargin:null}};
}

function assertFaded(actual,original,percent,{requireProtein=true}={}){
  assert.equal(actual.parts.length,original.parts.length);
  const tolerance=1/255+2e-6; // one 8-bit channel for source quantization/interpolation
  let changedProteinVertices=0,proteinVertices=0,protectedVertices=0;
  for(let m=0;m<original.parts.length;m++){
    const before=original.parts[m],after=actual.parts[m];
    assert.equal(after.material,before.material);assert.equal(after.vertices,before.vertices);
    assert.equal(after.opacity,1);assert.equal(after.transparent,false);
    for(let i=0;i<before.vertices;i++){
      const protein=before.families[i]==='protein';let changed=false;
      if(protein)proteinVertices++;else protectedVertices++;
      for(let channel=0;channel<3;channel++){
        const index=i*3+channel,rawBase=before.colors[index],rawValue=after.colors[index];
        // The pinned StickImposter shader decodes RGB with abs(vColor).
        // Negative color components carry billboard orientation, not a
        // negative light/color value. Preserve that metadata independently.
        const packed=before.material==='StickImposterMaterial';
        if(packed)assert.equal(Math.sign(rawValue),Math.sign(rawBase),'Stick billboard color-sign metadata changed');
        const base=packed?Math.abs(rawBase):rawBase,value=packed?Math.abs(rawValue):rawValue;
        const expected=protein?base+(1-base)*percent/100:base;
        assert.ok(Math.abs(value-expected)<=(protein?tolerance:0),`${before.material}/${before.families[i]} vertex ${i} channel ${channel}: ${value} vs ${expected}`);
        if(Math.abs(value-base)>1e-6)changed=true;
      }
      if(protein&&changed)changedProteinVertices++;
    }
  }
  assert.ok(protectedVertices>0,'Protected AZM/Zn render vertices were actually checked');
  if(requireProtein)assert.ok(proteinVertices>0,'Protein render vertices were actually checked');
  if(percent>0)assert.equal(changedProteinVertices,proteinVertices,'Every visible protein vertex must change toward white');
  return {proteinVertices,protectedVertices,changedProteinVertices};
}

async function configure(h,{mode='full',style='cartoon',overlays=false}={}){
  const v=await prior.openReference(h);
  if(mode==='pocket')await h.fire('btnShowPocket');
  await h.edit('pocketStyle',style,'change');
  if(overlays){
    await h.fire('btnToggleContacts');await h.fire('btnToggleHBonds');await h.fire('btnToggleCoordination');
    await h.edit('referencePos','94');await h.fire('btnMapReference');
  }
  return v;
}

const opaqueMaterials=h=>meshes(prior.viewer(h).getModel(0).renderedMolObj).map(mesh=>({material:mesh.material.constructor.name,opacity:mesh.material.opacity,transparent:mesh.material.transparent}));
const shapeSnapshot=v=>prior.shapeSnapshot(v).map((entry,index)=>({...entry,materials:meshes(v.shapes[index].renderedShapeObj).map(mesh=>({material:mesh.material.constructor.name,opacity:mesh.material.opacity,transparent:mesh.material.transparent}))}));
const protectedStyles=h=>prior.plain(prior.viewer(h).selectedAtoms({}).filter(atom=>atom.hetflag&&prior.visible(atom)).map(atom=>[prior.atomKey(atom),atom.style]));
const unchangedState=h=>{const state=prior.viewState(h);delete state.proteinFade;return state;};
module.exports={...prior,fresh,freshBaseline,candidate,baseline,colorBuffers,assertFaded,configure,opaqueMaterials,shapeSnapshot,protectedStyles,unchangedState};
