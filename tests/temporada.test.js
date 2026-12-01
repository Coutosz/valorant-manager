// Teste de fumaça: joga uma temporada inteira (partidas, scrims, mercado, eventos) num DOM falso
// e renderiza todas as telas, procurando erros de JavaScript. Uso: node tests/temporada.test.js
// Renderiza todas as telas do jogo num DOM falso para achar erros de JavaScript.
const fs = require('fs'), vm = require('vm'); const dir = process.argv[2] || require('path').join(__dirname, '..');
const mkEl = () => ({ innerHTML: '', textContent: '', style: { setProperty() {} }, dataset: {}, className: '', classList: { add() {}, remove() {} }, children: [], scrollTop: 0, scrollHeight: 0,
  querySelector: () => mkEl(), querySelectorAll: () => [], insertAdjacentHTML() {}, appendChild() {}, remove() {}, scrollIntoView() {} });
const els = {}; const store = {};
const document = { addEventListener() {}, body: mkEl(), getElementById: id => (els[id] = els[id] || mkEl()), querySelector: () => mkEl(), querySelectorAll: () => [], createElement: () => mkEl(), documentElement: { style: { setProperty() {} } } };
const ctx = { console, Math, JSON, Date, setTimeout: () => 0, clearTimeout() {}, alert() {}, confirm: () => true, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v }, removeItem: k => delete store[k] }, document, window: { scrollTo() {}, AudioContext: null }, encodeURIComponent, performance: { now: () => 0 }, requestAnimationFrame: () => 0 };
vm.createContext(ctx);
const html = fs.readFileSync(dir + '/index.html', 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
for (const f of files) vm.runInContext(fs.readFileSync(dir + '/' + f, 'utf8').replace(/if \(typeof module[^\n]*\n/, ''), ctx, { filename: f });
vm.runInContext(fs.readFileSync(process.argv[3] || (__dirname + '/temporada.corpo.js'), 'utf8'), ctx, { filename: 'body.js' });

if (ctx.__erros) { console.error('FALHOU:', ctx.__erros, 'erro(s)'); process.exit(1); }
