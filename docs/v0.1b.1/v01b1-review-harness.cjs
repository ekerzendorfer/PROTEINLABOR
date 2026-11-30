// Read-only audit: execute the actual PROTEINLABOR inline script in a disposable VM.
// Storage, clipboard, downloads, timers and fetch are in-memory mocks. No browser is used.
const fs = require('fs'), vm = require('vm'), path = require('path');
module.exports = function loadReviewHarness(htmlPath, buildPath) {
global.window = global;
global.navigator = {userAgent:'node-audit'};
global.document = {readyState:'loading', addEventListener(){}, querySelectorAll(){return []}};
const real3Dmol = require(path.resolve(buildPath));
const html = fs.readFileSync(path.resolve(htmlPath),'utf8');
const source = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const DEFAULTS'));
const clone = x => JSON.parse(JSON.stringify(x));
function makeHarness({storage={}, storageReadError=false, storageWriteError=false}={}) {
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],{id:m[1],value:'',textContent:'',style:{},className:'',files:[],hidden:false,disabled:false,focus(){this.focused=true;},select(){this.selected=true;},replaceChildren(){this.cleared=true;},listeners:new Map(),addEventListener(type,fn){const xs=this.listeners.get(type)||[];xs.push(fn);this.listeners.set(type,xs);}}]));
  for(const [id,value] of Object.entries({mode:'sek1',mutPreset:'H64P',style:'cartoon',color:'spectrum',sync:'off',pocketRadius:'6',pocketStyle:'cartoon'}))elements.get(id).value=value;
  const store=new Map(Object.entries(storage)), alerts=[], copied=[], downloads=[], opened=[], intervals=new Map(), viewers=[],requests=[];
  let boot, timerId=0,reloads=0;
  class Viewer {
    constructor(){this.models=[];this.calls=[];this.shapes=[];this.view=[0,0,0,0,0,0,1,0];}
    clear(){this.calls.push(['clear']);this.models=[];this.shapes=[];}
    addModel(text,format){const model=new real3Dmol.GLModel(this.models.length,{});model.addMolData(text,format);this.models.push(model);this.calls.push(['addModel',text,format]);return model;}
    getNumModels(){return this.models.length;}
    getModels(){return this.models;}
    selectedAtoms(sel={}){let models=this.models;if(sel.model!==undefined)models=[this.models[sel.model]].filter(Boolean);const selected={...sel};delete selected.model;return models.flatMap(m=>m.selectedAtoms(selected));}
    setStyle(sel,style){this.calls.push(['setStyle',clone(sel),clone(style)]);let models=this.models;if(sel.model!==undefined)models=[this.models[sel.model]].filter(Boolean);const selected={...sel};delete selected.model;models.forEach(m=>m.setStyle(selected,style));}
    zoomTo(sel){this.calls.push(['zoomTo',sel&&clone(sel)]);}
    render(){this.calls.push(['render']);}
    setView(v){this.view=[...v];this.calls.push(['setView',clone(v)]);}
    getView(){return [...this.view];}
    removeAllShapes(){this.shapes=[];this.calls.push(['removeAllShapes']);}
    removeAllLabels(){this.calls.push(['removeAllLabels']);}
    addLine(x){this.shapes.push(clone(x));this.calls.push(['addLine',clone(x)]);}
    pngURI(){return 'data:image/png;base64,AAAA';}
  }
  const context=vm.createContext({
    document:{getElementById:id=>elements.get(id)||null,addEventListener(type,fn){if(type==='DOMContentLoaded')boot=fn;},createElement(){return {click(){downloads.push({href:this.href,name:this.download});},remove(){}};},body:{appendChild(){}}},
    localStorage:{getItem(k){if(storageReadError)throw Error('SecurityError: storage blocked');return store.has(k)?store.get(k):null;},setItem(k,v){if(storageWriteError)throw Error('QuotaExceededError');store.set(k,String(v));},removeItem(k){store.delete(k)},clear(){store.clear()}},
    navigator:{clipboard:{async writeText(t){copied.push(t)}}},
    window:{open:(...args)=>opened.push(args)},location:{reload(){reloads++}},
    $3Dmol:{...real3Dmol,createViewer(){const v=new Viewer();viewers.push(v);return v}},
    alert:m=>alerts.push(String(m)),confirm:()=>true,console:{log(){},error(){},warn(){}},
    setInterval(fn,delay){const id=++timerId;intervals.set(id,{fn,delay});return id;},clearInterval:id=>intervals.delete(id),
    fetch(url){return new Promise((resolve,reject)=>requests.push({url,resolve,reject}));}
  });
  vm.runInContext(source,context,{filename:'PROTEINLABOR/index.html'});
  const read=expr=>vm.runInContext(expr,context);
  const fire=async(id,type='click')=>{if(type==='click'&&elements.get(id).disabled)return;for(const fn of elements.get(id).listeners.get(type)||[])await fn();};
  return {context,elements,store,alerts,copied,downloads,opened,intervals,viewers,requests,read,fire,boot:()=>boot(),get reloads(){return reloads}};
}
function atom(serial,resi,chain,x,y,z,{elem='C',name='CA',resn='ALA',record='ATOM  ',icode=' ',b=20}={}){
 return record+String(serial).padStart(5)+' '+name.padStart(4)+' '+resn.padStart(3)+' '+chain+String(resi).padStart(4)+icode+'   '+x.toFixed(3).padStart(8)+y.toFixed(3).padStart(8)+z.toFixed(3).padStart(8)+'  1.00'+b.toFixed(2).padStart(6)+'          '+elem.padStart(2)+'  \n';
}
const points=[[0,0,0],[4,0,0],[4,4,0]],wt=points.map((p,i)=>atom(i+1,i+1,'A',...p)).join('')+'END\n',mut=points.map(([x,y,z],i)=>atom(i+1,i+1,'A',100-y,-50+x,7+z)).join('')+'END\n';
const file=(name,text)=>({name,async text(){return text}});
function deferred(){let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}

return {makeHarness,atom,wt,mut,file,real3Dmol,deferred,html,source};
};
