'use strict';

// Run historical assertions against the new application, with the explicit
// navigation that was unnecessary when all stations were visible together.
// Neither the application functions nor historical files are rewritten.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const assert=require('node:assert/strict');
const current=require('./support.cjs');
const oldGeometry=require('../v0.1b.3-c1/geometry-support.cjs');
const oldSupport=require('../v0.1b.3-c1/support.cjs');
const oldState=require('../v0.1b.2/support.cjs');
const originalGeometryFresh=oldGeometry.freshGeometry;

function navigateControls(h){
  const fire=h.fire.bind(h),edit=h.edit.bind(h);
  const perform=(id,action)=>{
    const area=current.areaOf(h.element(id)),previous=h.read('activeWorkArea');
    if(area&&area!==previous)current.select(h,area,{focus:false});
    const result=action();
    // Historical sequence operations immediately inspected the surrounding
    // models. Return to that pre-existing 3D area after the sequence action,
    // letting the real application render its deferred new model there.
    if(area==='sequence'&&['comparison','function'].includes(previous))return Promise.resolve(result).then(value=>{
      if(h.read('activeWorkArea')===area)current.select(h,previous,{focus:false});return value;
    });
    return result;
  };
  h.fire=(id,type='click')=>perform(id,()=>fire(id,type));
  h.edit=(id,value,type='input')=>perform(id,()=>edit(id,value,type));
  return h;
}
async function freshGeometry(options={}){
  const htmlPath=options.htmlPath||current.candidate;
  if(!fs.readFileSync(htmlPath,'utf8').includes('id="workAreaSequence"'))return originalGeometryFresh(options);
  return navigateControls(await current.fresh({...options,htmlPath,geometry:true}));
}
async function freshBasic(options={}){return navigateControls(await current.fresh({...options,geometry:false}));}
oldGeometry.freshGeometry=freshGeometry;
oldSupport.freshGeometry=freshGeometry;oldSupport.fresh=freshGeometry;
oldState.fresh=freshBasic;oldState.PREFIX='chemki.proteinlab.v02a1.';

// Two prior assertions intentionally referred to the old duplicate reference
// export button. In V2 the comparison's WT button is disabled for a reference;
// its visible reference export is btnShotPocket. Apply only these exact source
// substitutions in memory, and fail if the expected historical text changes.
const rewrites=new Map([
  [path.resolve(__dirname,'../v0.1b.3-c1/continuity.test.cjs'),[
    ["for(const id of ['btnShotWT','btnShotPocket']){","for(const id of ['btnShotPocket']){"]
  ]],
  [path.resolve(__dirname,'../v0.1b.3-c1/geometry.test.cjs'),[
    ["assert.equal(h.element('btnShotWT').disabled,false);assert.equal(h.element('btnShotPocket').disabled,false);","assert.equal(h.element('btnShotWT').disabled,true);assert.equal(h.element('btnShotPocket').disabled,false);"]
  ]]
]);
const originalLoader=Module._extensions['.cjs']||Module._extensions['.js'];
Module._extensions['.cjs']=(module,filename)=>{
  const replacements=rewrites.get(filename);if(!replacements)return originalLoader(module,filename);
  let source=fs.readFileSync(filename,'utf8');
  for(const [oldText,newText]of replacements){assert.equal(source.split(oldText).length,2,'Historical compatibility patch must match once: '+filename);source=source.replace(oldText,newText);}
  module._compile(source,filename);
};
