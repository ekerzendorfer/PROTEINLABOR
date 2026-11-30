const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const APP_PATH = process.env.PROTEINLAB_HTML || path.resolve(__dirname, '../versions/v0.1b.1/index.html');

/** Load the actual inline application functions without booting the UI/WebGL. */
function loadFunctions() {
  const html = fs.readFileSync(APP_PATH, 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match => !/\bsrc\s*=/i.test(match[1]) && !/\btype\s*=\s*["']application\/json/i.test(match[1]))
    .map(match => match[2]);
  const storage = new Map();
  const context = vm.createContext({
    document: {
      readyState: 'loading',
      addEventListener() {},
      getElementById(id) { throw new Error('Pure function unexpectedly accessed DOM: ' + id); },
      querySelectorAll() { return []; }
    },
    window: { addEventListener() {} },
    navigator: {},
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: key => storage.delete(key)
    },
    console: { log() {}, warn() {}, error() {} },
    setTimeout() { return 1; }, clearTimeout() {},
    setInterval() { return 1; }, clearInterval() {},
    alert() {}, confirm() { return true; }, location: { reload() {} }
  });
  vm.runInContext(scripts.join('\n;\n'), context, { filename: APP_PATH, timeout: 3000 });
  const names = ['translateDNA', 'normalizeProtein', 'parseFASTA', 'makeFASTA', 'applyMutationToSeq'];
  const functions = Object.fromEntries(names.map(name => {
    const fn = vm.runInContext(name, context);
    if (typeof fn !== 'function') throw new Error(name + ' is not available as an application function');
    return [name, fn];
  }));
  return functions;
}

module.exports = { APP_PATH, loadFunctions };
