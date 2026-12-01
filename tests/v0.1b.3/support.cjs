'use strict';

// Reuse the established browser-surface harness. Atom parsing, selection,
// atom styles, fitting and camera transforms use the actual pinned 3Dmol build.
// DOM, transport, clipboard, labels and WebGL drawing remain simulated.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHarness, file, deferred} = require('../v0.1b.2/harness.cjs');
const {probe, load, pair, fixtures, data} = require('../v0.1b.2/support.cjs');

const htmlPath = process.env.PROTEINLAB_HTML || path.resolve(__dirname, '../../versions/v0.1b.3/index.html');
const htmlSource = fs.readFileSync(htmlPath, 'utf8');
const pdb = fs.readFileSync(path.join(__dirname, 'fixtures/3HS4.pdb'), 'utf8');
const expected = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/expected-geometry.json'), 'utf8'));
const expectedMapping = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/expected-mapping.json'), 'utf8'));
const plain = value => JSON.parse(JSON.stringify(value));
const read = (h, expression) => plain(h.read(expression));
const viewer = h => h.read('vWT');
const viewState = h => read(h, 'complexViewState');
const coordinate = atom => ({x:atom.x, y:atom.y, z:atom.z});
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);
const residueKey = atom => [atom.chain,atom.resi,(atom.icode || '').trim(),atom.resn].join(':');
const atomKey = atom => [residueKey(atom),atom.atom].join(':');
const visible = atom => Object.keys(atom.style || {}).some(key => atom.style[key] && !atom.style[key].hidden);
const styles = h => plain(viewer(h).selectedAtoms({}).map(atom => [atom.index, atom.style || {}]));

function installRealCamera(h) {
  if (!h.context.$3Dmol) return;
  const create = h.context.$3Dmol.createViewer;
  const real = h.library.GLViewer.prototype;
  h.context.$3Dmol.createViewer = container => {
    const v = create(container);
    v.labels = [];
    v.addLabel = (text, options) => {
      const label = {text, options:plain(options)};
      v.labels.push(label); v.calls.push(['addLabel',text,plain(options)]);
      return label;
    };
    v.removeAllLabels = () => { v.labels = []; v.calls.push(['removeAllLabels']); };
    v.config = {};
    v.CAMERA_Z = 150;
    v.camera = {fov:20};
    v.modelGroup = {position:new h.library.Vector3(0,0,0)};
    v.rotationGroup = {
      position:new h.library.Vector3(0,0,0),
      quaternion:new h.library.Quaternion(0,0,0,1)
    };
    v.show = () => v.calls.push(['show']);
    v.getAtomsFromSel = selection => v.selectedAtoms(selection);
    for (const name of ['getView','setView','zoomTo','zoom','adjustZoomToLimits',
      'getPerceivedDistance','setPerceivedDistance','getSlab','setSlab']) {
      assert.equal(typeof real[name], 'function', 'Pinned 3Dmol method: '+name);
      v[name] = function(...args) {
        if (name === 'zoomTo') v.calls.push(['zoomTo',plain(args[0] || {})]);
        return real[name].apply(this,args);
      };
    }
    return v;
  };
}

async function fresh(options={}) {
  const h = createHarness({htmlPath,htmlSource,...options});
  installRealCamera(h);
  await h.boot();
  return h;
}

async function requestReference(h, text=pdb, options={}) {
  const before = h.requests.length;
  const pending = h.fire('btnLoadComplex');
  assert.equal(h.requests.length, before+1, 'Reference must make exactly one data request');
  assert.equal(h.requests.at(-1).url, 'https://files.rcsb.org/download/3HS4.pdb');
  h.requests.at(-1).respond(text,options);
  await pending;
}

async function openReference(h, text=pdb) {
  await requestReference(h,text);
  assert.equal(h.read('inComplexContext()'), true, 'Reference import failed: '+h.element('modelStatusWT').textContent);
  assert.equal(h.read('structureRendered.wt'), true, 'Reference did not render: '+h.element('modelStatusWT').textContent);
  return viewer(h);
}

function atomAt(v, spec) {
  const atoms = v.selectedAtoms({chain:spec.chain,resi:spec.resi,resn:spec.resn,atom:spec.atom});
  assert.equal(atoms.length,1,'Expected one atom '+JSON.stringify(spec));
  return atoms[0];
}

function lineEndpoints(v) {
  // Resolve drawn endpoint coordinates back to actual atoms; test atom identity,
  // not merely number of addLine calls or implementation-specific metadata.
  const atoms = v.selectedAtoms({});
  const resolve = point => {
    const matches = atoms.filter(atom => distance(atom,point) < 1e-8);
    assert.equal(matches.length,1,'Every line endpoint must be one real atom');
    return matches[0];
  };
  return v.shapes.map(shape => [resolve(shape.start),resolve(shape.end)]);
}

function sameView(actual, expectedView, label='Camera retained') {
  assert.equal(actual.length,expectedView.length,label);
  actual.forEach((value,i) => assert.ok(Math.abs(value-expectedView[i]) < 1e-8, `${label}, component ${i}`));
}

function moveView(v) {
  const view = v.getView();
  view.splice(4,4,0,Math.sin(Math.PI/8),0,Math.cos(Math.PI/8));
  v.setView(view); v.zoom(1.7);
  return v.getView();
}

function transformPdb(text, transform) {
  return text.split('\n').map(line => /^(ATOM  |HETATM)/.test(line) ? transform(line) : line).filter(line => line !== null).join('\n');
}
const pdbInfo = line => ({record:line.slice(0,6).trim(),atom:line.slice(12,16).trim(),
  resn:line.slice(17,20).trim(),chain:line.slice(21,22),resi:Number(line.slice(22,26)),icode:line.slice(26,27).trim()});

module.exports = {fresh,openReference,requestReference,viewer,viewState,styles,plain,read,
  pdb,expected,expectedMapping,atomAt,lineEndpoints,sameView,moveView,transformPdb,pdbInfo,
  residueKey,atomKey,coordinate,distance,visible,probe,load,pair,fixtures,data,file,deferred};
