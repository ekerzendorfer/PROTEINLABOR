const assert = require('node:assert/strict');
const test = require('node:test');
const { loadFunctions } = require('./load-app.cjs');
const app = loadFunctions();
const alphabet = 'ACDEFGHIKLMNPQRSTVWY';

function rejects(fn) {
  assert.throws(fn, error => Boolean(error && typeof error.message === 'string'), 'Expected an explicit Error');
}

test('64 standard codons are independently mapped; stops are not residues', () => {
  // NCBI code 1 in TCAG ordering, independent of the application lookup table.
  const reference = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  let index = 0;
  for (const a of 'TCAG') for (const b of 'TCAG') for (const c of 'TCAG') {
    const codon = a + b + c, expected = reference[index++], result = app.translateDNA(codon);
    assert.equal(result.seq, expected === '*' ? '' : expected, codon);
    assert.equal(Boolean(result.stopCodon), expected === '*', codon);
  }
});

test('DNA case/whitespace normalization and stop metadata preserve the chosen sequence', () => {
  const result = app.translateDNA('  atg\tGCT\nTAA  ');
  assert.equal(result.dna, 'ATGGCTTAA');
  assert.equal(result.seq, 'MA');
  assert.equal(result.stopCodon, 'TAA');
  assert.equal(result.stopPosition, 7);
  assert.equal(result.stopCodonNumber, 3);
  assert.equal(result.afterStop, '');
  assert.equal(result.remainder, '');
});

test('the first stop terminates translation and retains downstream input', () => {
  for (const stop of ['TAA', 'TAG', 'TGA']) {
    const result = app.translateDNA('ATG ' + stop + ' GCT G');
    assert.equal(result.seq, 'M');
    assert.equal(result.stopCodon, stop);
    assert.equal(result.stopPosition, 4);
    assert.equal(result.stopCodonNumber, 2);
    assert.equal(result.afterStop, 'GCTG');
    assert.equal(result.remainder, '', 'Downstream bases are not an incomplete translated codon');
  }
});

test('untranslated terminal bases are explicit, not deleted', () => {
  for (const remainder of ['G', 'GC']) {
    const result = app.translateDNA('ATG' + remainder);
    assert.equal(result.seq, 'M');
    assert.equal(result.remainder, remainder);
    assert.equal(result.dna, 'ATG' + remainder);
    assert.equal(Boolean(result.stopCodon), false);
    assert.equal(result.stopPosition, null);
    assert.equal(result.stopCodonNumber, null);
  }
});

test('invalid DNA is rejected everywhere, including after stop', () => {
  for (const input of ['', ' \t\n', 'ATG NAA GCT', 'ATG TAA NNN', 'AUG GCU UAA',
    'ATG-GCT', 'ATG1GCT', '>demo\nATG', 'ATG\u200bGCT']) rejects(() => app.translateDNA(input));
  assert.throws(() => app.translateDNA('ATG NAA GCT'), error => /N/.test(error.message) && /\b4\b/.test(error.message));
});

test('protein normalization accepts only the 20 canonical residues', () => {
  assert.equal(app.normalizeProtein('  acd efg\nhiklmnpqrstvwy\t'), alphabet);
  for (const input of ['', ' \n', 'MAX', 'MAB', 'MAZ', 'MAU', 'MAO', 'MA*',
    'MA-', 'MA1', 'MA?', '>name\nMA']) rejects(() => app.normalizeProtein(input));
});

test('FASTA requires exactly one nonempty record with one nonempty header', () => {
  const parsed = app.parseFASTA(' \n>sample enzyme 1\nma\n g\n');
  assert.equal(parsed.header, 'sample enzyme 1');
  assert.equal(parsed.seq, 'MAG');
  for (const input of ['', 'MA', '>\nMA', '>empty', 'MA\n>later\nGG',
    '>first\nMA\n>second\nGG', '>first\nMA\n>empty', '>one\nM*', '>one\nMAX']) {
    rejects(() => app.parseFASTA(input));
  }
});

test('FASTA export roundtrips fully and cannot inject a second record', () => {
  const sequence = alphabet.repeat(11);
  const fasta = app.makeFASTA('sample_1', sequence);
  const lines = fasta.trim().split(/\r?\n/);
  assert.equal(lines[0], '>sample_1');
  assert.equal(lines.filter(line => line.startsWith('>')).length, 1);
  assert.equal(lines.slice(1).join(''), sequence);
  assert.ok(lines.slice(1).every(line => line.length > 0 && line.length <= 80));
  assert.equal(app.parseFASTA(fasta).seq, sequence);
  for (const sequence of ['', 'MA*', 'MAX', 'MA-G']) rejects(() => app.makeFASTA('sample', sequence));
  // A caller-supplied multiline header must either be rejected or sanitized
  // to one safe header, never interpreted as extra records or sequence text.
  let hostile;
  try { hostile = app.makeFASTA('one\n>second\nGG', 'MA'); } catch (error) {
    assert.ok(error && typeof error.message === 'string');
  }
  if (hostile !== undefined) assert.equal(app.parseFASTA(hostile).seq, 'MA');
});

test('a valid point mutation changes exactly one residue without changing length', () => {
  const result = app.applyMutationToSeq('MSHH', 2, 'S', 'A');
  assert.equal(result.current, 'S');
  assert.equal(result.mutated, 'MAHH');
  assert.equal(result.mutated.length, 4);
  assert.equal(app.applyMutationToSeq('MSHH', '2', '', 'a').mutated, 'MAHH');
  assert.equal(app.applyMutationToSeq('MSHH', 4, 'H', 'G').mutated, 'MSHG');
});

test('mutation positions must be integral and within the actual sequence', () => {
  for (const position of [0, -1, 2.5, 5, NaN, Infinity, '', null, undefined]) {
    rejects(() => app.applyMutationToSeq('MSHH', position, '', 'A'));
  }
});

test('mutation source, target and sequence are validated rather than silently repaired', () => {
  rejects(() => app.applyMutationToSeq('MSHH', 2, 'H', 'A'));
  rejects(() => app.applyMutationToSeq('MSHH', 2, 'S', 'S'));
  for (const target of ['', '*', 'X', 'B', 'Z', 'U', 'O', 'PP', '-']) {
    rejects(() => app.applyMutationToSeq('MSHH', 2, 'S', target));
  }
  for (const source of ['HH', '*', 'X']) rejects(() => app.applyMutationToSeq('MSHH', 2, source, 'A'));
  rejects(() => app.applyMutationToSeq('MSXH', 2, 'S', 'A'));
});
