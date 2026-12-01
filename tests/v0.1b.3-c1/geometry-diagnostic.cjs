'use strict';

// Diagnostic evidence for the reported visual-style issue. The older b.3 app
// is the default source; PROTEINLAB_HTML can name a proposed correction.
const fs=require('node:fs');
const path=require('node:path');
const {freshGeometry,openReference,viewer,currentGeometry,visibleResidueIds}=require('./geometry-support.cjs');

(async()=>{
  const htmlPath=process.env.PROTEINLAB_HTML||path.resolve(__dirname,'../../versions/v0.1b.3/index.html');
  const report={method:'Actual GLModel.globj() molecular geometry and cache replacement from the pinned 3Dmol build; no WebGL pixel rasterization.',results:[]};
  for(const mode of ['full','pocket'])for(const contacts of [false,true])for(const coordination of [false,true]){
    const h=await freshGeometry({htmlPath});await openReference(h);
    if(mode==='pocket')await h.fire('btnShowPocket');
    if(contacts)await h.fire('btnToggleContacts');
    if(coordination)await h.fire('btnToggleCoordination');
    const samples=[];
    for(const style of ['cartoon','both','stick']){
      const prior=viewer(h).getModel(0).renderedMolObj;
      await h.edit('pocketStyle',style,'change');
      const snapshot=currentGeometry(h);
      samples.push({style,mode:h.read('complexViewState.mode'),cacheReplaced:viewer(h).getModel(0).renderedMolObj!==prior,
        residues:visibleResidueIds(h).length,...snapshot});
    }
    report.appSha256=h.hashes.app;report.rendererSha256=h.hashes.build;
    report.results.push({mode,contacts,coordination,uniqueGeometries:new Set(samples.map(s=>s.geometry)).size,
      uniqueAppearances:new Set(samples.map(s=>s.appearance)).size,samples});
  }
  const output=process.env.PROTEINLAB_DIAGNOSTIC_OUTPUT||path.join(__dirname,'geometry-diagnostic-b3.json');
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({appSha256:report.appSha256,results:report.results.map(({mode,contacts,coordination,uniqueGeometries,uniqueAppearances})=>({mode,contacts,coordination,uniqueGeometries,uniqueAppearances}))},null,2));
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
