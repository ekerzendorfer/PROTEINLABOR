'use strict';

// Small, deliberately synthetic coordinate records for import/state tests.
// These are NOT measured structures, predicted folds or a scientific model of
// a four-residue peptide. Their coordinate offsets only make slots distinguishable.
const RESN = Object.freeze({A:'ALA',C:'CYS',D:'ASP',E:'GLU',G:'GLY',P:'PRO',W:'TRP',Y:'TYR'});
const DISCLAIMER = 'SYNTHETIC IMPORT TEST ONLY - NOT A MEASURED STRUCTURE OR PREDICTED FOLD';

function chain(sequence, id='A', {offset=[0,0,0], residueIds=[], model=1}={}) {
  const backbone = [
    ['N','N',-1.20,0.20,0], ['CA','C',0,0,0],
    ['C','C',1.25,0.65,0], ['O','O',1.55,1.75,0]
  ];
  return [...sequence].flatMap((letter,index) => {
    if (!RESN[letter]) throw new Error('Undefined fixture residue: '+letter);
    const [resi,icode=''] = residueIds[index] || [index+1];
    return backbone.map(([name,elem,x,y,z]) => ({
      name,elem,resn:RESN[letter],chain:id,resi,icode,sequenceIndex:index+1,model,
      x:offset[0]+3.8*index+x,y:offset[1]+y,z:offset[2]+z,record:'ATOM'
    }));
  });
}

const coordinate = value => (typeof value === 'number' ? value.toFixed(3) : String(value)).padStart(8);
function pdbAtom(atom, serial) {
  return (atom.record||'ATOM').padEnd(6)+String(serial).padStart(5)+' '+
    atom.name.padStart(4)+(atom.altloc||' ')+atom.resn.padStart(3)+' '+atom.chain+
    String(atom.resi).padStart(4)+(atom.icode||' ')+'   '+
    coordinate(atom.x)+coordinate(atom.y)+coordinate(atom.z)+
    '  1.00 20.00          '+atom.elem.padStart(2)+'  \n';
}
function pdb(atoms, {models=false}={}) {
  let text='REMARK 900 '+DISCLAIMER+'\n', serial=0;
  if (models) {
    for (const id of [...new Set(atoms.map(atom=>atom.model||1))]) {
      text+='MODEL     '+String(id).padStart(4)+'\n';
      for (const atom of atoms.filter(atom=>(atom.model||1)===id)) text+=pdbAtom(atom,++serial);
      text+='ENDMDL\n';
    }
  } else for (const atom of atoms) text+=pdbAtom(atom,++serial);
  return text+'END\n';
}

function cif(atoms) {
  const chainIds=[...new Set(atoms.map(atom=>atom.chain))];
  const columns = [
    'group_PDB','id','type_symbol','label_atom_id','label_alt_id','label_comp_id',
    'label_asym_id','label_entity_id','label_seq_id','pdbx_PDB_ins_code',
    'Cartn_x','Cartn_y','Cartn_z','occupancy','B_iso_or_equiv',
    'auth_seq_id','auth_comp_id','auth_asym_id','auth_atom_id','pdbx_PDB_model_num'
  ];
  return 'data_synthetic_import_test\n# '+DISCLAIMER+'\n#\nloop_\n'+
    columns.map(name=>'_atom_site.'+name+'\n').join('')+
    atoms.map((atom,index)=>[
      atom.record||'ATOM',index+1,atom.elem,atom.name,atom.altloc||'.',atom.resn,
      atom.chain,chainIds.indexOf(atom.chain)+1,atom.sequenceIndex||atom.resi,atom.icode||'?',
      atom.x,atom.y,atom.z,1,20,atom.resi,atom.resn,atom.chain,atom.name,atom.model||1
    ].join(' ')).join('\n')+'\n#\n';
}

const a=chain('ACDE');
const p=chain('APDE','A',{offset:[100,0,0]});
const insertions=chain('ACDE','A',{residueIds:[[1],[2],[2,'A'],[3]]});
const models=[...a,...chain('APDE','A',{offset:[100,0,0],model:2})];
const badCoordinate=a.map((atom,index)=>index===1?{...atom,x:'NaN'}:atom);
const unknown=a.map(atom=>atom.resi===2?{...atom,resn:'UNK'}:atom);
const nonProtein=[
  {record:'HETATM',name:'O',elem:'O',resn:'HOH',chain:'A',resi:101,x:0,y:0,z:0},
  {record:'HETATM',name:'C1',elem:'C',resn:'AZM',chain:'A',resi:102,x:10,y:0,z:0},
  {record:'HETATM',name:'N1',elem:'N',resn:'AZM',chain:'A',resi:102,x:11.3,y:0,z:0}
];

const fixtures = Object.freeze({
  acdePdb:pdb(a), apdePdb:pdb(p), acdeCif:cif(a), apdeCif:cif(p),
  differentChainsPdb:pdb([...a,...chain('WYGA','B',{offset:[0,20,0]})]),
  identicalChainsPdb:pdb([...a,...chain('ACDE','B',{offset:[0,20,0]})]),
  differentChainsCif:cif([...a,...chain('WYGA','B',{offset:[0,20,0]})]),
  identicalChainsCif:cif([...a,...chain('ACDE','B',{offset:[0,20,0]})]),
  incompletePdb:pdb(chain('ACD')),
  insertionPdb:pdb(insertions), insertionCif:cif(insertions),
  multipleModelsPdb:pdb(models,{models:true}), multipleModelsCif:cif(models),
  nonfinitePdb:pdb(badCoordinate), nonfiniteCif:cif(badCoordinate),
  nonProteinPdb:pdb(nonProtein), nonProteinCif:cif(nonProtein),
  unknownPdb:pdb(unknown), unknownCif:cif(unknown),
  empty:'', nonCoordinates:'THIS IS NOT A COORDINATE FILE\n',
  htmlError:'<!doctype html><title>File not found</title><p>No structure available.</p>\n'
});

module.exports={fixtures,chain,pdb,cif,DISCLAIMER};
