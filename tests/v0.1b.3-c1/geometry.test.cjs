'use strict';

const assert=require('node:assert/strict');
const test=require('node:test');
const {
  fresh,openReference,requestReference,viewer,viewState,styles,plain,read,
  expected,atomAt,atomKey,residueKey,coordinate,distance,visible,sameView,moveView,
  currentGeometry,geometrySnapshot,visibleResidueIds,shapeSnapshot,
  probe,pair,load,fixtures
}=require('./support.cjs');

const representations=['cartoon','both','stick'];
const zincSpec={chain:'A',resi:301,resn:'ZN',atom:'ZN'};
const expectedPocket=radius=>expected.contactZone['6'].filter(r=>r.minDistance<=radius).map(residueKey).sort();
const ligandStyles=v=>plain(v.selectedAtoms({chain:'A',resi:701,resn:'AZM'}).map(a=>[a.atom,a.style]));
const colors={zinc:'#7c3aed',on:'#0f766e',reference:'#c65a0a'};
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const close=(actual,wanted,tolerance=1e-7,message='Numerical value')=>assert.ok(Math.abs(actual-wanted)<=tolerance,`${message}: ${actual} vs ${wanted}`);

function meshes(object){
  const found=[];
  const walk=node=>{if(node.geometry)found.push(node);for(const child of node.children||[])walk(child);};
  walk(object);return found;
}
function vertices(object,material){
  return meshes(object).filter(m=>!material||m.material.constructor.name===material).flatMap(m=>
    m.geometry.geometryGroups.flatMap(group=>Array.from({length:group.vertices},(_,i)=>({
      position:{x:group.vertexArray[3*i],y:group.vertexArray[3*i+1],z:group.vertexArray[3*i+2]},
      color:Array.from(group.colorArray.slice(3*i,3*i+3))
    }))));
}
function assertColor(actual,hex,message){actual.forEach((value,i)=>close(value,rgb(hex)[i],1e-6,message));}
function assertProteinStyles(h,style){
  const protein=viewer(h).selectedAtoms({hetflag:false}).filter(visible);
  assert.ok(protein.length>0);
  for(const atom of protein){
    assert.equal(Boolean(atom.style.cartoon),style!=='stick',`${style}: cartoon at ${atomKey(atom)}`);
    assert.equal(Boolean(atom.style.stick),style!=='cartoon',`${style}: sticks at ${atomKey(atom)}`);
    if(style==='stick')assert.ok(atom.style.sphere,`Ball-and-stick sphere at ${atomKey(atom)}`);
  }
}
function assertModelGroup(v){
  const expectedObjects=[...v.models.map(m=>m.renderedMolObj),...v.shapes.map(s=>s.renderedShapeObj)].filter(Boolean);
  assert.equal(v.modelGroup.children.length,expectedObjects.length,'No obsolete model/shape objects remain in the render group');
  for(const object of expectedObjects)assert.ok(v.modelGroup.children.includes(object));
}

test('all three representations build distinct full-view geometry while mode, ligand and camera stay unchanged',async()=>{
  for(const contacts of [false,true])for(const coordination of [false,true]){
    const h=await fresh(),v=await openReference(h),ligand=ligandStyles(v);
    if(contacts)await h.fire('btnToggleContacts');
    if(coordination)await h.fire('btnToggleCoordination');
    const camera=moveView(v),geometries=[];
    for(const style of representations){
      const old=v.getModel(0).renderedMolObj;
      await h.edit('pocketStyle',style,'change');
      assert.equal(viewState(h).mode,'full');
      assert.equal(visibleResidueIds(h).length,257);
      assertProteinStyles(h,style);
      assert.deepEqual(ligandStyles(v),ligand);
      sameView(v.getView(),camera);
      const model=v.getModel(0),built=model.renderedMolObj,snapshot=currentGeometry(h);
      assert.notEqual(built,old,'A changed representation rebuilds the actual molecular render object');
      assert.ok(snapshot.vertices>0&&snapshot.faceIndices>0);
      assert.ok(!v.modelGroup.children.includes(old),'The previous render object is detached');
      assertModelGroup(v);
      v.render();
      assert.equal(model.renderedMolObj,built,'An unchanged render reuses the valid actual GLModel cache');
      assert.deepEqual(currentGeometry(h),snapshot);
      geometries.push(snapshot.geometry);
    }
    assert.equal(new Set(geometries).size,3,`Full-view geometry must differ with contacts=${contacts}, zinc=${coordination}`);
  }
});

test('all three pocket representations remain distinct with overlays and obey both normal and empty radius boundaries',async()=>{
  for(const radius of [6,4])for(const contacts of [false,true])for(const coordination of [false,true]){
    const h=await fresh(),v=await openReference(h);
    await h.fire('btnShowPocket');await h.edit('pocketRadius',String(radius));
    if(contacts)await h.fire('btnToggleContacts');
    if(coordination)await h.fire('btnToggleCoordination');
    const camera=moveView(v),geometries=[];
    for(const style of representations){
      await h.edit('pocketStyle',style,'change');
      assert.equal(viewState(h).mode,'pocket');
      assert.deepEqual(visibleResidueIds(h),expectedPocket(radius));
      assertProteinStyles(h,style);
      sameView(v.getView(),camera);
      geometries.push(currentGeometry(h).geometry);
    }
    assert.equal(new Set(geometries).size,3,`Pocket ${radius} Å, contacts=${contacts}, zinc=${coordination}`);
  }
  // With no protein inside the chosen radius all styles correctly leave only
  // the constant ligand/Zn geometry. This is not a style-change failure.
  const h=await fresh(),v=await openReference(h);await h.fire('btnShowPocket');
  for(const radius of [2,2.5]){
    await h.edit('pocketRadius',String(radius));
    const camera=moveView(v),geometries=[];
    for(const style of representations){
      await h.edit('pocketStyle',style,'change');
      assert.deepEqual(visibleResidueIds(h),expectedPocket(radius));
      assert.equal(visibleResidueIds(h).length,0);
      sameView(v.getView(),camera);geometries.push(currentGeometry(h).geometry);
    }
    assert.equal(new Set(geometries).size,1,'Empty pocket cannot leak protein atoms from a larger inner zone');
  }
});

test('contact highlighting changes actual geometry/color buffers and ON/OFF/ON restores each selected representation',async()=>{
  for(const mode of ['full','pocket'])for(const style of representations){
    const h=await fresh(),v=await openReference(h);
    if(mode==='pocket')await h.fire('btnShowPocket');
    await h.edit('pocketStyle',style,'change');
    const camera=moveView(v),before=currentGeometry(h),beforeStyles=styles(h);
    await h.fire('btnToggleContacts');
    const on=currentGeometry(h),onStyles=styles(h);
    assert.notEqual(on.appearance,before.appearance,`${mode}/${style}: highlight must reach real render buffers`);
    assertProteinStyles(h,style);sameView(v.getView(),camera);
    await h.fire('btnToggleContacts');
    assert.deepEqual(currentGeometry(h),before);assert.deepEqual(styles(h),beforeStyles);
    sameView(v.getView(),camera);
    await h.fire('btnToggleContacts');
    assert.deepEqual(currentGeometry(h),on);assert.deepEqual(styles(h),onStyles);
    assert.equal(viewState(h).mode,mode);sameView(v.getView(),camera);
  }
});

function projection(point,start,end){
  const delta={x:end.x-start.x,y:end.y-start.y,z:end.z-start.z};
  const length2=delta.x**2+delta.y**2+delta.z**2;
  const t=((point.x-start.x)*delta.x+(point.y-start.y)*delta.y+(point.z-start.z)*delta.z)/length2;
  const projected={x:start.x+delta.x*t,y:start.y+delta.y*t,z:start.z+delta.z*t};
  return {t,error:distance(point,projected)};
}
function segmentDistance(point,start,end){
  const t=Math.max(0,Math.min(1,projection(point,start,end).t));
  return distance(point,{x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t,z:start.z+(end.z-start.z)*t});
}
function assertConnectionShape(v,shape,oracle,{segments,color,radius}){
  const connections=oracle.map(p=>({start:coordinate(atomAt(v,p.from||p.ligand)),end:coordinate(atomAt(v,p.to||p.protein)),distance:p.distance}));
  assert.equal(shape.testCylinders.length,connections.length*segments);
  const buckets=connections.map(()=>[]);
  for(const cylinder of shape.testCylinders){
    close(cylinder.radius,radius);assert.equal(cylinder.color,color);
    const matches=connections.map((connection,i)=>({i,a:projection(cylinder.start,connection.start,connection.end),b:projection(cylinder.end,connection.start,connection.end)}))
      .filter(({a,b})=>a.error<1e-8&&b.error<1e-8&&a.t>=-1e-8&&b.t<=1+1e-8&&b.t>a.t);
    assert.equal(matches.length,1,'Every mesh segment belongs to exactly one independently expected atom pair');
    buckets[matches[0].i].push(matches[0]);
  }
  buckets.forEach((bucket,i)=>{
    assert.equal(bucket.length,segments);bucket.sort((a,b)=>a.a.t-b.a.t);
    close(bucket[0].a.t,0,1e-8,'First segment begins at the first atom center');
    close(bucket.at(-1).b.t,1,1e-8,'Last segment reaches the second atom center');
    bucket.forEach((part,j)=>{if(j)assert.ok(part.a.t>bucket[j-1].b.t,'Dashed segments retain visible gaps');});
    close(distance(connections[i].start,connections[i].end),connections[i].distance,1e-9,'Scientific pair length is unchanged');
  });
  const built=geometrySnapshot(shape.renderedShapeObj),actualVertices=vertices(shape.renderedShapeObj);
  assert.ok(built.vertices>0&&built.faceIndices>0,'Connections have actual triangle mesh geometry');
  assert.equal(built.meshes.every(m=>m.lineIndices===0),true,'Mesh cylinders do not depend on native one-pixel WebGL lines');
  for(const vertex of actualVertices){
    assertColor(vertex.color,color,'Actual mesh color');
    assert.ok(shape.testCylinders.some(c=>segmentDistance(vertex.position,c.start,c.end)<=radius+5e-5),'A generated mesh vertex belongs to the drawn cylinder surface');
  }
}
function shapeBySegments(v,count){const list=v.shapes.filter(shape=>shape.testCylinders.length===count);assert.equal(list.length,1);return list[0];}

test('nine dashed O/N pairs and four Zn cylinders are real independent mesh families with exact scientific endpoints',async()=>{
  const h=await fresh(),v=await openReference(h);await h.fire('btnShowPocket');
  const camera=moveView(v),baseline=currentGeometry(h);
  await h.fire('btnToggleHBonds');
  assert.equal(v.shapes.length,1);
  assertConnectionShape(v,shapeBySegments(v,45),expected.polarDistancePairs,{segments:5,color:colors.on,radius:.045});
  assert.deepEqual(currentGeometry(h),baseline,'O/N lines do not silently change the protein representation');
  const onGeometry=geometrySnapshot(shapeBySegments(v,45).renderedShapeObj);
  await h.fire('btnToggleCoordination');
  assert.equal(v.shapes.length,2);
  assertConnectionShape(v,shapeBySegments(v,4),expected.coordination,{segments:1,color:colors.zinc,radius:.065});
  assert.deepEqual(geometrySnapshot(shapeBySegments(v,45).renderedShapeObj),onGeometry);
  const both=shapeSnapshot(v);
  await h.fire('btnToggleHBonds');
  assert.equal(v.shapes.length,1);assert.equal(v.shapes[0].testCylinders.length,4);
  assert.equal(viewState(h).coordination,true);assert.equal(viewState(h).onContacts,false);
  await h.fire('btnToggleHBonds');assert.deepEqual(shapeSnapshot(v),both);
  await h.fire('btnToggleCoordination');
  assert.equal(v.shapes.length,1);assert.equal(v.shapes[0].testCylinders.length,45);
  assert.equal(viewState(h).onContacts,true);assert.equal(viewState(h).coordination,false);
  await h.fire('btnToggleCoordination');assert.deepEqual(shapeSnapshot(v),both);
  await h.fire('btnClearDrawings');
  assert.equal(v.shapes.length,0);assert.equal(viewState(h).onContacts,false);assert.equal(viewState(h).coordination,false);
  await h.fire('btnToggleHBonds');await h.fire('btnToggleCoordination');assert.deepEqual(shapeSnapshot(v),both);
  sameView(v.getView(),camera);assertModelGroup(v);
});

test('violet zinc and orange mapped residues reach actual render color buffers in every protein representation',async()=>{
  const h=await fresh(),v=await openReference(h);
  await h.fire('btnToggleContacts');await h.fire('btnToggleCoordination');
  await h.edit('referencePos','94');await h.fire('btnMapReference');
  const camera=v.getView();
  for(const style of representations){
    await h.edit('pocketStyle',style,'change');
    const zinc=atomAt(v,zincSpec);assert.equal(zinc.style.sphere.color,colors.zinc);
    const zincVertices=vertices(v.getModel(0).renderedMolObj,'SphereImposterMaterial').filter(vertex=>distance(vertex.position,zinc)<5e-5);
    assert.equal(zincVertices.length,4,'The actual zinc sphere impostor has four violet vertices at its atom center');
    zincVertices.forEach(vertex=>assertColor(vertex.color,colors.zinc,'Zinc GPU-input color'));
    const marked=v.selectedAtoms({chain:'A',resi:94,resn:'HIS'});
    assert.ok(marked.length>0);
    assert.ok(marked.every(a=>visible(a)&&Object.values(a.style).every(s=>s.color===colors.reference)),'Contact and Zn overlays retain the orange residue identity');
    assert.ok(vertices(v.getModel(0).renderedMolObj).some(vertex=>vertex.color.every((value,i)=>Math.abs(value-rgb(colors.reference)[i])<1e-6)),
      'Orange reference marker exists in actual rendered geometry');
    assert.equal(viewState(h).mode,'full');sameView(v.getView(),camera);assertProteinStyles(h,style);
  }
  await h.fire('btnClearReference');
  assert.ok(!v.selectedAtoms({chain:'A',resi:94}).some(a=>Object.values(a.style).some(s=>s.color===colors.reference)));
});

test('the existing viewer DOM node moves beside reference controls and returns without duplication or extra viewers',async()=>{
  const h=await fresh(),container=h.element('viewerWT'),home=h.element('viewerWTHome'),host=h.element('complexViewerHost');
  assert.equal(container.parentElement,home);
  assert.equal(h.element('complexViewerPlaceholder').hidden,false);
  await pair(h);const v=viewer(h),count=h.viewers.length;
  await openReference(h);
  assert.equal(viewer(h),v);assert.equal(h.viewers.length,count);
  assert.equal(h.element('viewerWT'),container);assert.equal(container.parentElement,host);
  assert.equal(home.contains(container),false);assert.equal(host.children.filter(child=>child===container).length,1);
  assert.equal(h.element('complexViewerPlaceholder').hidden,true);assert.equal(h.element('complexMovedNotice').hidden,false);
  await h.fire('btnShowPocket');await h.edit('pocketStyle','both','change');
  const camera=moveView(v),before=currentGeometry(h);
  await load(h,'mut','different-chains.pdb',fixtures.differentChainsPdb);
  h.call('refreshControls');h.call('refreshControls');
  assert.equal(container.parentElement,host);assert.equal(host.children.filter(child=>child===container).length,1);
  assert.deepEqual(currentGeometry(h),before);sameView(v.getView(),camera);
  await h.fire('btnExitComplex');
  assert.equal(container.parentElement,home);assert.equal(host.contains(container),false);
  assert.equal(home.children.filter(child=>child===container).length,1);
  assert.equal(h.element('complexViewerPlaceholder').hidden,false);assert.equal(h.element('complexMovedNotice').hidden,true);
  await openReference(h);
  assert.equal(container.parentElement,host);assert.equal(h.viewers.length,count);
  await load(h,'wt','replacement.pdb',fixtures.acdePdb);
  assert.equal(container.parentElement,home);assert.equal(h.viewers.length,count);
});

test('a container resize failure disables reference exports and a new load retries resize even at the same DOM parent',async()=>{
  const h=await fresh();await pair(h);const v=viewer(h),container=h.element('viewerWT');
  const resize=v.resize;let attempts=0;
  v.resize=()=>{attempts++;throw Error('TEST_REFERENCE_RESIZE_FAILURE');};
  await requestReference(h);
  assert.equal(container.parentElement,h.element('complexViewerHost'));
  assert.equal(attempts,1);assert.equal(h.read('structureRendered.wt'),false);
  assert.equal(h.element('btnShotWT').disabled,true);assert.equal(h.element('btnShotPocket').disabled,true);
  const message=['modelStatusWT','complexStatus'].map(id=>h.element(id).textContent).join('\n');
  assert.match(message,/TEST_REFERENCE_RESIZE_FAILURE/);
  assert.doesNotMatch(message,/Referenzkomplex geladen|Referenzkomplex bereit|erfolgreich geladen/i);
  const parent=container.parentElement;
  v.resize=()=>{attempts++;return resize();};
  await openReference(h);
  assert.equal(attempts,2,'Retry must resize again although the container is already in its reference parent');
  assert.equal(container.parentElement,parent);assert.equal(viewer(h),v);
  assert.equal(h.read('structureRendered.wt'),true);
  assert.equal(h.element('btnShotWT').disabled,false);assert.equal(h.element('btnShotPocket').disabled,false);
  assert.ok(currentGeometry(h).vertices>0);
});
