'use strict';

const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const assert=require('node:assert/strict');
const {createHarness}=require('../v0.1b.2/harness.cjs');
const prior=require('../v0.1b.3-c1/support.cjs');

// Reuse the established real CPU geometry/camera setup without editing its
// historical file. Its setup functions were private, so this test-only module
// appends exports while compiling an otherwise unchanged source copy.
const geometryPath=require.resolve('../v0.1b.3-c1/geometry-support.cjs');
const geometryModule=new Module(geometryPath,module);
geometryModule.filename=geometryPath;
geometryModule.paths=Module._nodeModulePaths(path.dirname(geometryPath));
geometryModule._compile(fs.readFileSync(geometryPath,'utf8')+'\nmodule.exports.installers={installDomTree,installCamera,attachGeometryRenderer};\n',geometryPath);
const {installDomTree,installCamera,attachGeometryRenderer}=geometryModule.exports.installers;

const candidate=path.resolve(process.env.PROTEINLAB_HTML||path.join(__dirname,'../../versions/v0.2a.1/index.html'));
const AREAS={sequence:['workAreaSequence','navSequence','headingSequence'],comparison:['workAreaComparison','navComparison','headingComparison'],function:['workAreaFunction','navFunction','headingFunction']};
const visible=node=>{
  if(!node?.isConnected)return false;
  for(let at=node;at;at=at.parentElement)if(at.hidden||at.style?.display==='none'||at.style?.visibility==='hidden')return false;
  return true;
};

function installLayout(h){
  const Element=h.element('viewerWT').constructor;
  Object.defineProperty(Element.prototype,'isConnected',{configurable:true,get(){
    for(let at=this;at;at=at.parentElement)if(at.tagName==='DOCUMENT')return true;
    return false;
  }});
  Element.prototype.getBoundingClientRect=function(){
    const box=visible(this)?this.testBox||{width:640,height:420}:{width:0,height:0};
    return {x:0,y:0,left:0,top:0,right:box.width,bottom:box.height,width:box.width,height:box.height};
  };
  Element.prototype.getClientRects=function(){const r=this.getBoundingClientRect();return r.width>0&&r.height>0?[r]:[];};
  for(const [name,dimension]of Object.entries({clientWidth:'width',clientHeight:'height',offsetWidth:'width',offsetHeight:'height'}))
    Object.defineProperty(Element.prototype,name,{configurable:true,get(){return this.getBoundingClientRect()[dimension];}});
  Element.prototype.focus=function(){this.focused=true;if(this.testDocument)this.testDocument.activeElement=this;};
  const visit=node=>{node.testDocument=h.context.document;for(const child of node.children||[])visit(child);};visit(h.domRoot);
  h.context.getComputedStyle=node=>({display:visible(node)?'block':'none',visibility:visible(node)?'visible':'hidden'});
  const events=new Map();
  h.context.addEventListener=(type,fn)=>{const list=events.get(type)||[];list.push(fn);events.set(type,list);};
  h.windowEvents=events;
  h.windowEvent=async type=>{for(const fn of events.get(type)||[])await fn({type});};
  h.context.requestAnimationFrame=fn=>h.context.setTimeout(()=>fn(0),16);
  h.context.cancelAnimationFrame=h.context.clearTimeout;
  h.setBox=(id,width,height)=>{h.element(id).testBox={width,height};};
  h.flushFrames=async()=>{
    for(let pass=0;pass<5;pass++){
      const entries=[...h.timers.entries()].filter(([,timer])=>!timer.repeat&&timer.delay<=20);
      if(!entries.length)return;
      for(const [id,timer]of entries){h.timers.delete(id);await timer.fn();}
    }
    throw Error('Repeated layout tasks did not settle');
  };
}

async function fresh({htmlPath=candidate,geometry=true,...options}={}){
  const h=createHarness({htmlPath,htmlSource:fs.readFileSync(htmlPath,'utf8'),...options});
  installDomTree(h);installLayout(h);
  if(geometry){installCamera(h);attachGeometryRenderer(h);}
  if(h.context.$3Dmol){
    const create=h.context.$3Dmol.createViewer;h.creationBoxes=[];
    h.context.$3Dmol.createViewer=container=>{
      const box=container.getBoundingClientRect();
      h.creationBoxes.push({id:container.id,connected:container.isConnected,width:box.width,height:box.height});
      assert.ok(container.isConnected&&box.width>0&&box.height>0,'A viewer must never be constructed in a hidden/disconnected/zero-sized box');
      const result=create(container);
      if(!result.resize)result.resize=()=>result.calls.push(['resize']);
      return result;
    };
  }
  await h.boot();await h.flushFrames();
  return h;
}

function select(h,area,{focus=true}={}){return h.call('selectWorkArea',area,{focus});}
function areaOf(node){for(let at=node;at;at=at.parentElement)for(const [area,[id]]of Object.entries(AREAS))if(at.id===id)return area;return null;}
const epoch=h=>prior.read(h,'({...structureEpoch})');
const counters=v=>Object.fromEntries(['addModel','render','resize','zoomTo'].map(name=>[name,v?.calls.filter(call=>call[0]===name).length||0]));
const geometryFor=(h,side='wt')=>{
  const viewer=h.read(side==='wt'?'vWT':'vMut');
  return viewer?.models.map(model=>prior.geometrySnapshot(model.renderedMolObj))||[];
};
const tick=h=>{for(const timer of [...h.timers.values()].filter(timer=>timer.repeat))timer.fn();};
const model=(h,side='wt')=>h.read(side==='wt'?'vWT':'vMut');

async function pairVisible(h){select(h,'sequence');await prior.probe(h);select(h,'comparison');await prior.load(h,'wt','probe-acde.pdb',prior.fixtures.acdePdb);await prior.load(h,'mut','probe-apde.pdb',prior.fixtures.apdePdb);}
async function referenceVisible(h){select(h,'function');return prior.openReference(h);}

module.exports={...prior,candidate,AREAS,fresh,installLayout,select,areaOf,visible,epoch,counters,geometryFor,tick,model,pairVisible,referenceVisible};
