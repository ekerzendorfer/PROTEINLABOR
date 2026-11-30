const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const http = require('node:http');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const { APP_PATH } = require('./load-app.cjs');

const PREFIX = 'chemki.proteinlab.v01b1.';
let server, browser, url;

test.before(async () => {
  const html = fs.readFileSync(APP_PATH);
  console.log('Offline UI target SHA-256:', crypto.createHash('sha256').update(html).digest('hex'));
  server = http.createServer((request, response) => {
    if (request.url !== '/app.html') { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); response.end(html);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}/app.html`;
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-gpu', '--disable-webgl']
  });
});

test.after(async () => {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
});

async function begin({ storage = {}, fault = '' } = {}) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [], storageCalls = [], blocked = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', async dialog => {
    if (dialog.type() === 'confirm') await dialog.accept(); else await dialog.dismiss();
  });
  await context.exposeBinding('__recordStorageMutation', (_source, call) => storageCalls.push(call));
  await context.addInitScript(({ storage, fault }) => {
    if (location.hostname !== '127.0.0.1') return;
    const proto = Storage.prototype;
    const nativeGet = proto.getItem, nativeSet = proto.setItem, nativeRemove = proto.removeItem, nativeClear = proto.clear;
    // Seed only once: an application reload after Reset must not reinsert it.
    if (!nativeGet.call(sessionStorage, '__regressionSeeded')) {
      for (const [key, value] of Object.entries(storage)) nativeSet.call(localStorage, key, value);
      nativeSet.call(sessionStorage, '__regressionSeeded', 'yes');
    }
    proto.setItem = function(key, value) {
      if (this === localStorage) {
        window.__recordStorageMutation({ operation: 'set', key: String(key) });
        if (fault === 'write') throw new DOMException('Regression: quota exceeded', 'QuotaExceededError');
      }
      return nativeSet.call(this, key, value);
    };
    proto.getItem = function(key) {
      if (this === localStorage && fault === 'read') throw new DOMException('Regression: storage blocked', 'SecurityError');
      return nativeGet.call(this, key);
    };
    proto.removeItem = function(key) {
      if (this === localStorage) window.__recordStorageMutation({ operation: 'remove', key: String(key) });
      return nativeRemove.call(this, key);
    };
    proto.clear = function() {
      if (this === localStorage) window.__recordStorageMutation({ operation: 'clear' });
      return nativeClear.call(this);
    };
  }, { storage, fault });
  // Real browser DOM and event handlers; every external request is blocked.
  // No 3Dmol substitute or GL model is injected into this test context.
  await page.route('**/*', route => {
    if (new URL(route.request().url()).hostname === '127.0.0.1') return route.continue();
    blocked.push(route.request().url()); return route.abort('internetdisconnected');
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof translateDNA === 'function' && document.getElementById('btnTranslate'));
  return { context, page, errors, storageCalls, blocked };
}

async function flow(page) {
  await page.locator('#dna').fill('ATG GCT TAA');
  await page.locator('#btnTranslate').click();
  assert.equal(await page.locator('#protein').inputValue(), 'MA');
  assert.match(await page.locator('#fastaWT').inputValue(), /^>[^\r\n]+\r?\nMA\s*$/);
  await page.locator('#mutPreset').selectOption('custom');
  await page.locator('#mutPos').fill('2');
  await page.locator('#mutFrom').fill('A');
  await page.locator('#mutTo').fill('G');
  await page.locator('#btnApplyMutation').click();
  assert.match(await page.locator('#fastaMut').inputValue(), /^>[^\r\n]+\r?\nMG\s*$/);
}

async function mutantInvalidated(page) {
  assert.equal(await page.locator('#fastaMut').inputValue(), '', 'Old mutant must not remain a usable output');
  for (const id of ['btnCopyMut', 'btnCopyMutSeq']) {
    assert.equal(await page.locator('#' + id).isDisabled(), true, id + ' still exports an old mutant');
  }
}

test('sequence work completes with the external library unavailable and WebGL disabled', async () => {
  const h = await begin();
  try {
    assert.equal(await h.page.evaluate(() => typeof window.$3Dmol), 'undefined');
    assert.equal(await h.page.evaluate(() => document.createElement('canvas').getContext('webgl') === null), true);
    await flow(h.page);
    assert.deepEqual(h.errors, [], 'Offline boot or sequence events threw an uncaught error');
  } finally { await h.context.close(); }
});

test('invalid DNA does not silently repair input or leave old derived results/export actions', async () => {
  const h = await begin();
  try {
    await flow(h.page);
    await h.page.locator('#dna').fill('ATG NAA GCT');
    if (await h.page.locator('#btnTranslate').isEnabled()) await h.page.locator('#btnTranslate').click();
    assert.equal(await h.page.locator('#dna').inputValue(), 'ATG NAA GCT');
    assert.equal(await h.page.locator('#protein').inputValue(), '');
    assert.equal(await h.page.locator('#fastaWT').inputValue(), '');
    await mutantInvalidated(h.page);
    for (const id of ['btnCopyWT', 'btnCopyWTSeq']) assert.equal(await h.page.locator('#' + id).isDisabled(), true);
    assert.deepEqual(h.errors, []);
  } finally { await h.context.close(); }
});

test('a failed mutation removes the previous mutant while preserving the valid WT', async () => {
  const h = await begin();
  try {
    await flow(h.page);
    const wt = await h.page.locator('#fastaWT').inputValue();
    await h.page.locator('#mutTo').fill('*');
    if (await h.page.locator('#btnApplyMutation').isEnabled()) await h.page.locator('#btnApplyMutation').click();
    await mutantInvalidated(h.page);
    assert.equal(await h.page.locator('#fastaWT').inputValue(), wt);
    assert.deepEqual(h.errors, []);
  } finally { await h.context.close(); }
});

test('editing the working protein invalidates dependent FASTA/mutation before a second action', async () => {
  const h = await begin();
  try {
    await flow(h.page);
    await h.page.locator('#protein').fill('ACDE');
    const fasta = await h.page.locator('#fastaWT').inputValue();
    assert.ok(!fasta || /^>[^\r\n]+\r?\nACDE\s*$/.test(fasta), 'WT FASTA still describes the previous protein');
    await mutantInvalidated(h.page);
    assert.deepEqual(h.errors, []);
  } finally { await h.context.close(); }
});

test('generic legacy keys are ignored; writes and Reset preserve unrelated storage', async () => {
  const seed = {
    dna: 'LEGACY_DNA_MUST_NOT_BE_IMPORTED',
    protein: 'LEGACY_PROTEIN_MUST_NOT_BE_IMPORTED',
    fastaWT: '>LEGACY\nGGG',
    'chemki.genlab.v1.fixture': 'KEEP_OTHER_APP',
    [PREFIX + 'unknown-future-key']: 'KEEP_UNKNOWN_KEY'
  };
  const h = await begin({ storage: seed });
  try {
    assert.notEqual(await h.page.locator('#protein').inputValue(), seed.protein);
    assert.notEqual(await h.page.locator('#fastaWT').inputValue(), seed.fastaWT);
    await flow(h.page);
    const before = await h.page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
    for (const [key, value] of Object.entries(seed)) assert.equal(before[key], value, 'Unrelated key overwritten: ' + key);
    assert.ok(Object.keys(before).some(key => key.startsWith(PREFIX) && !(key in seed)), 'No prefixed application data saved');
    const navigation = h.page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 2500 }).catch(() => null);
    await h.page.locator('#btnResetAll').click(); await navigation;
    await h.page.waitForFunction(() => typeof translateDNA === 'function');
    const after = await h.page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
    for (const [key, value] of Object.entries(seed)) assert.equal(after[key], value, 'Reset changed unrelated key: ' + key);
    assert.equal(h.storageCalls.some(call => call.operation === 'clear'), false, 'Reset used localStorage.clear()');
    assert.ok(h.storageCalls.every(call => !call.key || call.key.startsWith(PREFIX)), 'Application wrote or removed a generic/foreign key');
    assert.equal(await h.page.locator('#fastaMut').inputValue(), '', 'Reset restored an old mutant');
    assert.deepEqual(h.errors, []);
  } finally { await h.context.close(); }
});

test('a saved workspace is restored and revalidated without restoring an old mutant output', async () => {
  const h = await begin({ storage: {
    protein: 'LEGACY_INVALID_X'
  } });
  try {
    await flow(h.page);
    const fasta = await h.page.locator('#fastaWT').inputValue();
    const saved = await h.page.evaluate(prefix => localStorage.getItem(prefix + 'workspace'), PREFIX);
    assert.ok(saved, 'The application did not save its own workspace');
    await h.page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await h.page.locator('#protein').inputValue(), 'MA');
    assert.equal(await h.page.locator('#fastaWT').inputValue(), fasta);
    assert.equal(await h.page.locator('#mutPreset').inputValue(), 'custom');
    assert.equal(await h.page.locator('#mutPos').inputValue(), '2');
    await mutantInvalidated(h.page);
    await h.page.locator('#btnApplyMutation').click();
    assert.match(await h.page.locator('#fastaMut').inputValue(), /^>[^\r\n]+\r?\nMG\s*$/);
    // Tamper only with a record produced by the app, not a duplicated schema.
    // Its protein field now conflicts with the saved, previously validated DNA.
    await h.page.evaluate(prefix => {
      const saved = JSON.parse(localStorage.getItem(prefix + 'workspace'));
      saved.protein = 'MAX';
      localStorage.setItem(prefix + 'workspace', JSON.stringify(saved));
    }, PREFIX);
    await h.page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await h.page.locator('#btnCopyWT').isDisabled(), true, 'Inconsistent stored record was trusted');
    await mutantInvalidated(h.page);
    assert.deepEqual(h.errors, []);
  } finally { await h.context.close(); }
});

test('storage read and quota errors fall back without breaking sequence work', async () => {
  for (const fault of ['read', 'write']) {
    const h = await begin({ fault });
    try {
      await flow(h.page);
      assert.match(await h.page.locator('#storageNotice').textContent(), /Speichern.*nicht verfügbar/);
      assert.deepEqual(h.errors, [], 'Uncaught storage ' + fault + ' failure');
    } finally { await h.context.close(); }
  }
});
