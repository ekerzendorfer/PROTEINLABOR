/* Independent scientific check of the actual PROTEINLABOR candidate.
   Reference data are read from the separately authored science note, not from
   the application's codon table. No app files are changed. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const base = __dirname;
const app = path.resolve(base, '../../versions/v0.1b.1/index.html');
const html = fs.readFileSync(app, 'utf8');
const sha256 = text => crypto.createHash('sha256').update(text).digest('hex');
const referenceNote = fs.readFileSync(path.join(base, 'v01b1-science.md'), 'utf8');
const ref = JSON.parse(referenceNote.match(/```json\n([\s\S]*?)\n```/)[1]);
const uniprot = fs.readFileSync(path.join(base, 'P00918.fasta'), 'utf8')
  .split(/\r?\n/).filter(line => !line.startsWith('>')).join('').trim();

const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(match => !/\bsrc\s*=/i.test(match[1]))
  .map(match => match[2]).join('\n;\n');
const context = vm.createContext({
  document: { readyState: 'loading', addEventListener() {},
    getElementById(id) { throw new Error('Unexpected DOM access: ' + id); },
    querySelectorAll() { return []; } },
  window: { addEventListener() {} }, navigator: {},
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  console: { log() {}, warn() {}, error() {} },
  setTimeout() { return 1; }, clearTimeout() {},
  setInterval() { return 1; }, clearInterval() {},
  alert() {}, confirm() { return true; }, location: { reload() {} }
});
vm.runInContext(scripts, context, { filename: app, timeout: 3000 });
const api = vm.runInContext('({ CODON, DEFAULTS, translateDNA, normalizeProtein, parseFASTA, makeFASTA, applyMutationToSeq })', context);
const plain = obj => JSON.parse(JSON.stringify(obj));
const results = [];
function check(name, f) {
  try { f(); results.push({ name, pass: true }); }
  catch (error) { results.push({ name, pass: false, error: error.message }); }
}
function expected(dna, seq, stopCodon = null, stopPosition = null, stopCodonNumber = null, afterStop = '', remainder = '') {
  return { dna, seq, stopCodon, stopPosition, stopCodonNumber, afterStop, remainder };
}
function translation(dna, wanted) {
  const actual = plain(api.translateDNA(dna));
  assert.deepEqual(actual, wanted);
  assert.equal(actual.dna.length, actual.seq.length * 3 + (actual.stopCodon ? 3 : 0)
    + actual.afterStop.length + actual.remainder.length);
}

check('64 unique codons, independent NCBI reference row', () => {
  const codons = [];
  for (const a of 'TCAG') for (const b of 'TCAG') for (const c of 'TCAG') codons.push(a + b + c);
  assert.deepEqual(Object.keys(ref).sort(), [...codons].sort());
  assert.deepEqual(Object.keys(api.CODON).sort(), [...codons].sort());
  assert.equal(codons.map(c => ref[c]).join(''), 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG');
});
for (const [codon, aa] of Object.entries(ref)) {
  check('mapping ' + codon, () => assert.equal(api.CODON[codon], aa));
  check('framed translation ' + codon, () => translation('ATG' + codon + 'GCT',
    aa === '*' ? expected('ATG' + codon + 'GCT', 'M', codon, 4, 2, 'GCT')
      : expected('ATG' + codon + 'GCT', 'M' + aa + 'A')));
  check('standalone fragment ' + codon, () => translation(codon,
    aa === '*' ? expected(codon, '', codon, 1, 1) : expected(codon, aa)));
}
const demoDNA = 'ATGTCTCATCACTGGGGTTATGGTAAACATAATGGTTAA';
const demoPeptide = 'MSHHWGYGKHNG';
check('actual default synthetic DNA demo', () => translation(api.DEFAULTS.dnaExample,
  expected(demoDNA, demoPeptide, 'TAA', 37, 13)));
check('full CA2 default equals independent UniProt P00918', () => {
  assert.equal(api.DEFAULTS.seqWT, uniprot);
  assert.equal(uniprot.length, 260);
  assert.equal(uniprot.slice(0, 12), demoPeptide);
});

const targetedTranslations = [
  [' atg\tGcc\n', expected('ATGGCC', 'MA')],
  ['GCTATG', expected('GCTATG', 'AM')],
  ['CTGTTG', expected('CTGTTG', 'LL')],
  ['ATGTAAGGGC', expected('ATGTAAGGGC', 'M', 'TAA', 4, 2, 'GGGC')],
  ['ATGTAAAC', expected('ATGTAAAC', 'M', 'TAA', 4, 2, 'AC')],
  ['ATGTAATAGGCT', expected('ATGTAATAGGCT', 'M', 'TAA', 4, 2, 'TAGGCT')],
  ['ATGG', expected('ATGG', 'M', null, null, null, '', 'G')],
  ['ATGGC', expected('ATGGC', 'M', null, null, null, '', 'GC')],
  ['ATGGCTA', expected('ATGGCTA', 'MA', null, null, null, '', 'A')],
  ['TAAATG', expected('TAAATG', '', 'TAA', 1, 1, 'ATG')],
  ['AT', expected('AT', '', null, null, null, '', 'AT')]
];
for (const [input, wanted] of targetedTranslations) {
  check('fragment boundary ' + JSON.stringify(input), () => translation(input, wanted));
}
for (const input of ['', ' \n', 'ATGNGC', 'AUGGCC', 'ATG-GCC', 'ATG1GCC', 'ATG.GCC',
  'ATGTAA?', 'ATGTAAN', '>dna\nATGGCC', 'ATG\u200BGCC']) {
  check('reject DNA ' + JSON.stringify(input), () => assert.throws(() => api.translateDNA(input)));
}
check('all canonical residues accepted without loss', () => {
  assert.equal(api.normalizeProtein('acdefghiklmnpqrstvwy'), 'ACDEFGHIKLMNPQRSTVWY');
});
for (const input of ['MßH', 'MıH', 'MſH', 'MKH', 'MA*', 'MAX', 'MAB', 'MAJ', 'MAO', 'MAU', 'MAZ']) {
  check('reject noncanonical/Unicode protein ' + JSON.stringify(input), () => {
    assert.throws(() => api.normalizeProtein(input));
    assert.throws(() => api.makeFASTA('test', input));
  });
}
check('single FASTA record, header remains metadata', () => {
  const source = '>sp|P00918|CAH2_HUMAN description\r\nMSHH\r\nWGYGKHNG';
  const result = api.parseFASTA(source);
  assert.equal(result.header, 'sp|P00918|CAH2_HUMAN description');
  assert.equal(result.seq, demoPeptide);
  assert.equal(api.parseFASTA(api.makeFASTA(result.header, result.seq)).seq, demoPeptide);
});
for (const input of ['>a\nMA\n>b\nGH', 'MA\n>a\nGH', '>demo\n', '>\nMA']) {
  check('reject malformed FASTA ' + JSON.stringify(input), () => assert.throws(() => api.parseFASTA(input)));
}
for (const [position, target, contextFrom, contextTo] of [
  [64, 'P', 'LNNGHAFNVE', 'LNNGPAFNVE'],
  [94, 'N', 'LIQFHFHWGS', 'LIQFNFHWGS']
]) {
  check('true CA2 H' + position + target, () => {
    const result = api.applyMutationToSeq(uniprot, position, 'H', target);
    assert.equal(result.current, 'H');
    assert.equal(result.mutated.length, 260);
    assert.equal(uniprot.slice(position - 5, position + 5), contextFrom);
    assert.equal(result.mutated.slice(position - 5, position + 5), contextTo);
    assert.equal([...uniprot].filter((c, i) => c !== result.mutated[i]).length, 1);
    assert.throws(() => api.applyMutationToSeq(demoPeptide, position, 'H', target));
  });
}

const report = {
  app: path.relative(path.resolve(base, "../.."), app), appSHA256: sha256(html), referenceSHA256: sha256(referenceNote),
  passed: results.filter(r => r.pass).length, failed: results.filter(r => !r.pass).length,
  groups: { codonMappings: 64, framedTranslations: 64, standaloneFragments: 64 },
  results,
  appUnchangedDuringRun: sha256(fs.readFileSync(app, 'utf8')) === sha256(html)
};
fs.writeFileSync(path.join(base, 'v01b1-candidate-check.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ ...report, results: results.filter(r => !r.pass) }, null, 2));
process.exitCode = report.failed || !report.appUnchangedDuringRun ? 1 : 0;
