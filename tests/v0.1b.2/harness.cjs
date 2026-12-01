'use strict';

// Actual application scripts and actual 3Dmol coordinate parsing. Only browser
// surfaces (DOM, WebGL drawing, storage, clipboard and transport) are simulated.
// No network requests, browser processes or external state mutations occur.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const DEFAULT_HTML=path.resolve(__dirname,'../../versions/v0.1b.2/index.html');
const DEFAULT_BUILD=path.resolve(__dirname,'../../../protein-audit/3Dmol-3.0.0-pinned.js');
const digest=text=>crypto.createHash('sha256').update(text).digest('hex');
const clone=value=>value===undefined?undefined:JSON.parse(JSON.stringify(value));
const decode=text=>String(text).replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#10;/g,'\n');

function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject};}
function file(name,text){return {name,size:Buffer.byteLength(text),type:'text/plain',async text(){return text;}};}

function loadLibrary(buildPath=process.env.PROTEINLAB_3DMOL||DEFAULT_BUILD){
  // The upstream UMD module checks browser globals during initialization.
  // They are disposable process-local shims, not a browser session.
  global.window=global;
  if(!global.navigator)global.navigator={userAgent:'proteinlab-node-regression'};
  global.document={readyState:'loading',addEventListener(){},querySelectorAll(){return[]}};
  return require(path.resolve(buildPath));
}

class Element {
  constructor(tagName='div',attributes={}){
    this.tagName=tagName.toUpperCase();this.attributes={...attributes};this.id=attributes.id||'';
    this.type=attributes.type||'';this._value=attributes.value||'';this._text='';this._html='';
    this.style={};this.files=[];this.children=[];this.listeners=new Map();this.dataset={};
    this.disabled=Object.hasOwn(attributes,'disabled');this.hidden=Object.hasOwn(attributes,'hidden');
    this.checked=Object.hasOwn(attributes,'checked');this.readOnly=Object.hasOwn(attributes,'readonly');
    this.className=attributes.class||'';
    this.classList={
      contains:name=>this.className.split(/\s+/).includes(name),
      add:(...names)=>{this.className=[...new Set([...this.className.split(/\s+/).filter(Boolean),...names])].join(' ');},
      remove:(...names)=>{this.className=this.className.split(/\s+/).filter(name=>!names.includes(name)).join(' ');},
      toggle:(name,force)=>{const on=force??!this.classList.contains(name);this.classList[on?'add':'remove'](name);return on;}
    };
  }
  get value(){return this._value;}
  set value(value){
    this._value=String(value??'');
    if(this.type==='file'&&this._value==='')this.files=[];
  }
  get textContent(){return this._text;}
  set textContent(value){this._text=String(value??'');this.children=[];}
  get innerHTML(){return this._html;}
  set innerHTML(value){
    this._html=String(value);this.children=[];
    if(this.tagName==='SELECT'){
      const options=[...this._html.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)];
      for(const match of options){const option=new Element('option',attributes(match[1]));option.textContent=decode(match[2]);this.children.push(option);}
      this._value=(this.children.find(option=>Object.hasOwn(option.attributes,'selected'))||this.children[0])?.value||'';
    }
  }
  get options(){return this.children;}
  get selectedIndex(){return this.children.findIndex(option=>option.value===this.value);}
  set selectedIndex(index){this.value=this.children[index]?.value||'';}
  append(...nodes){this.children.push(...nodes);if(this.tagName==='SELECT'&&this.children.length===nodes.length)this.value=this.children[0]?.value||'';}
  appendChild(node){this.append(node);return node;}
  replaceChildren(...nodes){this.children=[];this._text='';this._html='';this.append(...nodes);if(!nodes.length&&this.tagName==='SELECT')this.value='';}
  setAttribute(name,value){this.attributes[name]=String(value);if(name==='disabled'||name==='hidden')this[name]=true;}
  getAttribute(name){return this.attributes[name]??null;}
  removeAttribute(name){delete this.attributes[name];if(name==='disabled'||name==='hidden')this[name]=false;}
  addEventListener(type,fn){const list=this.listeners.get(type)||[];list.push(fn);this.listeners.set(type,list);}
  focus(){this.focused=true;}
  select(){this.selected=true;}
  remove(){this.removed=true;}
  async fire(type='click'){
    if(type==='click'&&this.disabled)return;
    const event={type,target:this,currentTarget:this,preventDefault(){this.defaultPrevented=true;}};
    for(const fn of this.listeners.get(type)||[])await fn(event);
  }
  click(){return this.fire('click');}
}

function attributes(text){
  return Object.fromEntries([...text.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
    .map(match=>[match[1].toLowerCase(),decode(match[2]??match[3]??match[4]??'')]));
}

function createHarness({htmlPath=process.env.PROTEINLAB_HTML||DEFAULT_HTML,htmlSource,buildPath=process.env.PROTEINLAB_3DMOL||DEFAULT_BUILD,storage={},libraryAvailable=true}={}){
  const html=htmlSource??fs.readFileSync(htmlPath,'utf8'),build=fs.readFileSync(buildPath),library=loadLibrary(buildPath);
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match=>!Object.hasOwn(attributes(match[1]),'src')&&!/application\/json/i.test(match[1]))
    .map(match=>match[2]);
  const elements=new Map();
  for(const match of html.matchAll(/<([\w-]+)\b([^>]*\bid\s*=\s*["'][^"']+["'][^>]*)>/gi)){
    const attrs=attributes(match[2]);elements.set(attrs.id,new Element(match[1],attrs));
  }
  for(const match of html.matchAll(/<(select|textarea)\b([^>]*)>([\s\S]*?)<\/\1>/gi)){
    const element=elements.get(attributes(match[2]).id);if(!element)continue;
    if(match[1].toLowerCase()==='select')element.innerHTML=match[3];else element.value=decode(match[3]);
  }
  const store=new Map(Object.entries(storage)),alerts=[],copied=[],downloads=[],opened=[],viewers=[],requests=[],timers=new Map(),storageCalls=[],logs=[];
  const ready=[];let timerId=0;

  class Viewer {
    constructor(container){this.container=container;this.models=[];this.calls=[];this.shapes=[];this.view=[0,0,0,0,0,0,1,0];}
    clear(){this.calls.push(['clear']);this.models=[];this.shapes=[];}
    addModel(text,format,options){
      const model=new library.GLModel(this.models.length,{});model.addMolData(text,format,options);
      this.models.push(model);this.calls.push(['addModel',text,format,clone(options)]);return model;
    }
    getModels(){return this.models;}
    getModel(id=0){return this.models[id];}
    getNumModels(){return this.models.length;}
    selectedAtoms(selection={}){
      const models=selection.model===undefined?this.models:[this.models[selection.model]].filter(Boolean);
      const copy={...selection};delete copy.model;return models.flatMap(model=>model.selectedAtoms(copy));
    }
    setStyle(selection={},style={}){
      this.calls.push(['setStyle',clone(selection),clone(style)]);
      const models=selection.model===undefined?this.models:[this.models[selection.model]].filter(Boolean);
      const copy={...selection};delete copy.model;models.forEach(model=>model.setStyle(copy,style));
    }
    zoomTo(selection){this.calls.push(['zoomTo',clone(selection)]);}
    render(){this.calls.push(['render']);}
    setView(value){this.view=[...value];this.calls.push(['setView',clone(value)]);}
    getView(){return [...this.view];}
    getPerceivedDistance(){return 150-this.view[3];}
    setPerceivedDistance(distance){this.view[3]=150-distance;}
    removeAllShapes(){this.shapes=[];this.calls.push(['removeAllShapes']);}
    removeAllLabels(){this.calls.push(['removeAllLabels']);}
    addLine(value){this.shapes.push(clone(value));this.calls.push(['addLine',clone(value)]);}
    getContainer(){return this.container;}
    pngURI(){return 'data:image/png;base64,AAAA';}
  }

  const document={
    readyState:'loading',getElementById:id=>elements.get(id)||null,
    addEventListener(type,fn){if(type==='DOMContentLoaded')ready.push(fn);},
    querySelectorAll(selector){
      if(selector.startsWith('#'))return [elements.get(selector.slice(1))].filter(Boolean);
      if(/^[a-z]+$/i.test(selector))return [...elements.values()].filter(element=>element.tagName.toLowerCase()===selector.toLowerCase());
      throw new Error('Unsupported mock DOM selector: '+selector);
    },
    createElement(tag){const element=new Element(tag);if(tag==='a')element.click=()=>downloads.push({href:element.href,name:element.download});return element;},
    body:new Element('body')
  };
  const context=vm.createContext({document,
    localStorage:{
      getItem:key=>store.get(key)??null,
      setItem(key,value){storageCalls.push({operation:'set',key});store.set(key,String(value));},
      removeItem(key){storageCalls.push({operation:'remove',key});store.delete(key);},
      clear(){storageCalls.push({operation:'clear'});store.clear();}
    },
    navigator:{clipboard:{async writeText(text){copied.push(text);}}},
    alert:message=>alerts.push(String(message)),confirm:()=>true,
    console:Object.fromEntries(['log','warn','error'].map(type=>[type,(...args)=>logs.push({type,args})])),
    setTimeout(fn,delay){const id=++timerId;timers.set(id,{fn,delay,repeat:false});return id;},clearTimeout:id=>timers.delete(id),
    setInterval(fn,delay){const id=++timerId;timers.set(id,{fn,delay,repeat:true});return id;},clearInterval:id=>timers.delete(id),
    AbortController,TextEncoder,TextDecoder,URL,
    fetch(url,options){
      const pending=deferred();requests.push({url,options,...pending,
        respond(text,{status=200}={}){pending.resolve({ok:status>=200&&status<300,status,text:async()=>text});}});
      // Intentionally allow a response even after abort: revision/epoch guards
      // must also work for already completed or uncancellable operations.
      return pending.promise;
    }
  });
  context.window=context;context.globalThis=context;
  context.addEventListener=()=>{};context.open=(...args)=>opened.push(args);
  if(libraryAvailable)context.$3Dmol={...library,createViewer(container){const viewer=new Viewer(container);viewers.push(viewer);return viewer;}};
  vm.runInContext(scripts.join('\n;\n'),context,{filename:htmlPath,timeout:5000});
  const read=expression=>vm.runInContext(expression,context,{timeout:5000});
  const element=id=>{const result=elements.get(id);if(!result)throw new Error('Unknown element: '+id);return result;};
  return {context,elements,element,store,alerts,copied,downloads,opened,viewers,requests,timers,storageCalls,logs,library,html,
    hashes:{app:digest(html),build:digest(build)},read,
    call(name,...args){const fn=read(name);if(typeof fn!=='function')throw new Error(name+' is not callable');return fn(...args);},
    fire:(id,type='click')=>element(id).fire(type),
    async edit(id,value,type='input'){element(id).value=value;await element(id).fire(type);},
    async boot(){document.readyState='interactive';for(const fn of ready)await fn();document.readyState='complete';}
  };
}

module.exports={createHarness,loadLibrary,deferred,file,DEFAULT_HTML,DEFAULT_BUILD};
