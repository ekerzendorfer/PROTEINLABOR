'use strict';

const path=require('node:path'),crypto=require('node:crypto');
const lifecycle=require('../v0.2a.1/support.cjs');
const marker=require('../v0.2a.1-d1/support.cjs');
const candidate=path.resolve(process.env.PROTEINLAB_HTML||path.join(__dirname,'../../versions/v0.2a.2/index.html'));
const parent=path.resolve(__dirname,'../../versions/v0.2a.1-d1/index.html');
const fresh=options=>lifecycle.fresh({htmlPath:candidate,...options});
const freshParent=options=>lifecycle.fresh({htmlPath:parent,...options});
const guide=h=>lifecycle.plain(h.read('ca2GuideState'));
const fields={hypothesis:'guideHypothesis',observation:'guideObservation',explanation:'guideExplanation'};
const EMPTY={active:false,step:0,hypothesis:'',observation:'',explanation:''};
const digest=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const records=h=>digest(lifecycle.read(h,'({baseRecord,mutantRecord,structureRecords,wtRaw,wtFmt,mutRaw,mutFmt})'));
const notes={hypothesis:'Meine Vermutung: AZM beeinflusst die Umgebung des Zinks.',observation:'Meine Beobachtung: His94 ist grün; eine violette Linie führt zum Zink.',explanation:'Meine Begründung: Koordination ist sichtbar, Hemmstärke wird nicht gemessen.'};
async function enterNotes(h,values=notes){for(const [key,id]of Object.entries(fields))await h.edit(id,values[key]);}
const inspectCounts=h=>h.viewers.map(v=>lifecycle.counters(v));
const sameModels=(h,before)=>h.viewers.every((viewer,i)=>viewer.models.length===before[i].length&&viewer.models.every((model,j)=>model===before[i][j]));

module.exports={...lifecycle,candidate,parent,fresh,freshParent,guide,fields,EMPTY,records,notes,enterNotes,inspectCounts,sameModels,
  assertMarker:marker.assertMarker,atomStyles:marker.atomStyles,protectedStyles:marker.protectedStyles,colorBuffers:marker.colorBuffers};
