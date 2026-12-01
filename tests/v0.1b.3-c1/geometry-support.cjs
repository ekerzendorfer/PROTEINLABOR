'use strict';

const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const previous=require('../v0.1b.3/support.cjs');
const {createHarness}=require('../v0.1b.2/harness.cjs');

const defaultHtml=path.resolve(__dirname,'../../versions/v0.1b.3-c1/index.html');
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
const renderOptions={supportsImposters:true,supportsAIA:false};

function installDomTree(h) {
  const Element=h.element('viewerWT').constructor;
  // The earlier harness kept only ID-indexed nodes. Reconstruct their actual
  // ancestry from this candidate's HTML, including unnamed containers, and use
  // DOM move semantics (appendChild detaches a node from its previous parent).
  Element.prototype.append=function(...nodes){
    for(const node of nodes){
      if(node.parentElement)node.parentElement.removeChild(node);
      this.children.push(node);node.parentElement=this;node.parentNode=this;
    }
    if(this.tagName==='SELECT' && this.children.length===nodes.length)this.value=this.children[0]?.value||'';
  };
  Element.prototype.appendChild=function(node){this.append(node);return node;};
  Element.prototype.removeChild=function(node){
    if(!this.children.includes(node))throw Error('removeChild: node is not a child');
    this.children=this.children.filter(child=>child!==node);node.parentElement=null;node.parentNode=null;return node;
  };
  Element.prototype.remove=function(){if(this.parentElement)this.parentElement.removeChild(this);this.removed=true;};
  Element.prototype.replaceChildren=function(...nodes){
    for(const child of [...this.children])this.removeChild(child);
    this._text='';this._html='';this.append(...nodes);if(!nodes.length&&this.tagName==='SELECT')this.value='';
  };
  Element.prototype.contains=function(node){for(let at=node;at;at=at.parentElement)if(at===this)return true;return false;};
  const selectValues=new Map([...h.elements.values()].filter(e=>e.tagName==='SELECT').map(e=>[e,e.value]));
  for(const element of h.elements.values()){element.children=[];element.parentElement=null;element.parentNode=null;}
  const document=h.context.document,root=new Element('document'),stack=[root];
  const source=h.html.replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  const voidTags=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
  for(const match of source.matchAll(/<\/?([A-Za-z][\w:-]*)\b([^>]*)>/g)){
    const tag=match[1].toLowerCase();
    if(match[0].startsWith('</')){
      for(let i=stack.length-1;i>0;i--)if(stack[i].tagName.toLowerCase()===tag){stack.length=i;break;}
      continue;
    }
    const attrs=Object.fromEntries([...match[2].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].map(a=>[a[1].toLowerCase(),a[2]??a[3]??a[4]??'']));
    const element=attrs.id&&h.elements.has(attrs.id)?h.element(attrs.id):tag==='body'?document.body:new Element(tag,attrs);
    stack.at(-1).appendChild(element);
    if(!voidTags.has(tag)&&!match[0].endsWith('/>'))stack.push(element);
  }
  for(const [element,value]of selectValues)element.value=value;
  h.domRoot=root;
}

function installCamera(h) {
  if(!h.context.$3Dmol)return;
  const create=h.context.$3Dmol.createViewer,real=h.library.GLViewer.prototype;
  h.context.$3Dmol.createViewer=container=>{
    const v=create(container);
    v.labels=[];
    v.addLabel=(text,options)=>{const label={text,options:previous.plain(options)};v.labels.push(label);v.calls.push(['addLabel',text,previous.plain(options)]);return label;};
    v.removeAllLabels=()=>{v.labels=[];v.calls.push(['removeAllLabels']);};
    v.resize=()=>v.calls.push(['resize']);
    v.config={};v.CAMERA_Z=150;v.camera={fov:20};
    v.modelGroup={position:new h.library.Vector3(0,0,0)};
    v.rotationGroup={position:new h.library.Vector3(0,0,0),quaternion:new h.library.Quaternion(0,0,0,1)};
    v.show=()=>v.calls.push(['show']);v.getAtomsFromSel=selection=>v.selectedAtoms(selection);
    for(const name of ['getView','setView','zoomTo','zoom','adjustZoomToLimits','getPerceivedDistance','setPerceivedDistance','getSlab','setSlab']){
      v[name]=function(...args){if(name==='zoomTo')v.calls.push(['zoomTo',previous.plain(args[0]||{})]);return real[name].apply(this,args);};
    }
    return v;
  };
}

function geometrySnapshot(object) {
  const geometryHash=crypto.createHash('sha256'),appearanceHash=crypto.createHash('sha256');
  const meshes=[];
  const walk=node=>{
    if(!node)return;
    if(node.geometry){
      const groups=node.geometry.geometryGroups||[];
      const entry={material:node.material?.constructor.name||'',vertices:0,faceIndices:0,lineIndices:0};
      for(const group of groups){
        entry.vertices+=group.vertices||0;
        entry.faceIndices+=group.faceidx||0;
        entry.lineIndices+=group.lineidx||0;
        for(const name of ['vertexArray','normalArray','radiusArray','faceArray','lineArray','atomArray']){
          const value=group[name];
          if(!ArrayBuffer.isView(value))continue;
          const bytes=Buffer.from(value.buffer,value.byteOffset,value.byteLength);
          geometryHash.update(name);geometryHash.update(bytes);
          appearanceHash.update(name);appearanceHash.update(bytes);
        }
        if(ArrayBuffer.isView(group.colorArray)){
          const value=group.colorArray;
          appearanceHash.update(Buffer.from(value.buffer,value.byteOffset,value.byteLength));
        }
      }
      geometryHash.update(JSON.stringify(entry));appearanceHash.update(JSON.stringify(entry));
      meshes.push(entry);
    }
    for(const child of node.children||[])walk(child);
  };
  walk(object);
  return {geometry:geometryHash.digest('hex'),appearance:appearanceHash.digest('hex'),meshes,
    vertices:meshes.reduce((sum,m)=>sum+m.vertices,0),faceIndices:meshes.reduce((sum,m)=>sum+m.faceIndices,0)};
}

function attachGeometryRenderer(h) {
  if(!h.context.$3Dmol)return;
  const create=h.context.$3Dmol.createViewer;
  h.context.$3Dmol.createViewer=container=>{
    const viewer=create(container);
    const real=h.library.GLViewer.prototype;
    // Keep the actual GLViewer render traversal, GLModel cache lifecycle and
    // GLShape geometry creation. Only viewport/GPU output and text sprites are
    // simulated; the group below records actual geometry insertion/removal.
    viewer.modelGroup.children=[];
    viewer.modelGroup.add=object=>{viewer.modelGroup.children.push(object);};
    viewer.modelGroup.remove=object=>{viewer.modelGroup.children=viewer.modelGroup.children.filter(child=>child!==object);};
    viewer.geometryFrames=[];
    viewer.shapeFrames=[];
    viewer.clickables=[];viewer.hoverables=[];viewer.contextMenuEnabledObjects=[];
    viewer.surfaces={};viewer.viewer_frame=-1;
    viewer.renderer={setViewport(){},supportedExtensions:()=>renderOptions};
    viewer.updateClickables=real.updateClickables;
    viewer.getSelectionCenter=real.getSelectionCenter;
    viewer.addShape=function(spec){
      const shape=real.addShape.call(this,spec);
      shape.testCylinders=[];
      const addCylinder=shape.addCylinder;
      shape.addCylinder=function(cylinder){this.testCylinders.push(previous.plain(cylinder));return addCylinder.call(this,cylinder);};
      return shape;
    };
    viewer.addLine=real.addLine;
    viewer.removeAllShapes=real.removeAllShapes;
    const clear=viewer.clear;
    viewer.clear=function(){for(const model of this.models)model.removegl(this.modelGroup);this.removeAllShapes();clear.call(this);};
    viewer.render=function(){
      this.calls.push(['render']);
      real.render.call(this);
      this.geometryFrames.push(this.models.map(model=>geometrySnapshot(model.renderedMolObj)));
      this.shapeFrames.push(this.shapes.map(shape=>geometrySnapshot(shape.renderedShapeObj)));
    };
    return viewer;
  };
}

async function freshGeometry({htmlPath=process.env.PROTEINLAB_HTML||defaultHtml,...options}={}){
  const htmlSource=fs.readFileSync(htmlPath,'utf8');
  const h=createHarness({htmlPath,htmlSource,...options});
  installDomTree(h);installCamera(h);
  attachGeometryRenderer(h);
  await h.boot();
  return h;
}

const currentGeometry=h=>geometrySnapshot(previous.viewer(h).getModel(0).renderedMolObj);
const visibleResidueIds=h=>[...new Set(previous.viewer(h).selectedAtoms({hetflag:false}).filter(previous.visible).map(previous.residueKey))].sort();
module.exports={...previous,freshGeometry,currentGeometry,geometrySnapshot,visibleResidueIds,renderOptions,digest};
