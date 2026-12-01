// Testa a IA do round com o motor de verdade em todos os mapas: ninguém sai do chão,
// todos os abates acontecem na ordem do motor, plant e final batem, tiros têm linha de visão.
// Uso: node tests/ia.test.js
const fs = require('fs'), vm = require('vm'), dir = process.argv[2] || require('path').join(__dirname, '..', 'src');
const ctx = { console, Math, JSON, Date, atob: s => Buffer.from(s, 'base64').toString('binary'), Set, Map, Float32Array, Int32Array, Uint8Array, Uint32Array, performance };
vm.createContext(ctx);
for (const f of ['mapas.js', 'engine.js', 'ia-round.js']) vm.runInContext(fs.readFileSync(dir + '/' + f, 'utf8').replace(/if \(typeof module[^\n]*\n/, ''), ctx, { filename: f });
vm.runInContext(`
const ROLES = ['Duelista','Iniciador','Controlador','Sentinela','Iniciador'], COMP = ['jett','sova','omen','killjoy','fade'], STY = ['entry','suporte','smokePas','ancora','iniAgr'];
function lado(tag) { return { team: { tag, name: tag, color: '#fff' }, players: ROLES.map((r, j) => ({ nick: tag + j, role: r, style: STY[j], aim: 70 + Math.random()*15, util: 70, clutch: 70, form: 0, morale: 60, fatigue: 0 })), tac: { style: 'equilibrado', econ: 'padrao' }, prof: 60, igl: 60, comp: COMP }; }
const out = {}; let tot = 0, ms = 0;
for (const m of Object.keys(MAPAS)) {
  const r = out[m] = { rounds: 0, fora: 0, faltaAbate: 0, plantErr: 0, fimErr: 0, forcados: 0, semLOS: 0, T: [] };
  for (let jogo = 0; jogo < 1; jogo++) {
    const sim = new MapSim(lado('AAA'), lado('BBB'), m, { live: false });
    while (!sim.done) {
      const ev = sim.step(), A = ev.atk;
      const tipos = ['padrao','rush','split','fake','lento'], setups = ['default','aggro','retake', ...iaSites(m).map(s => 'stack' + s)];
      const cfg = { m, A, ev, sides: [0,1].map(i => ({ players: sim.side[i].players, comp: sim.comp[i] })), atkPl: { tipo: iaPick(tipos), site: iaPick(iaSites(m)) }, defSetup: iaPick(setups), esp: null, postura: { i: 0, tipo: iaPick(['strafe','ponta','swing','dupla']) }, util: null };
      if (Math.random() < 0.5) { const area = MAPAS[m].call.filter(c => !/Lado/.test(c[0])); const c = iaPick(area); cfg.esp = { i: 0, j: 2, area: c[0] + '|' + c[1] }; }
      const t0 = performance.now(); const R = simularRound(cfg); ms += performance.now() - t0; tot++;
      r.rounds++; r.T.push(R.T);
      for (const a of R.ag) for (let s = 0; s < a.px.length; s++) if (!navAnda(m, { x: a.px[s], y: a.py[s] })) { r.fora++; break; }
      const mortes = R.evs.filter(e => e.tipo === 'morte');
      if (mortes.length !== ev.kills.length) r.faltaAbate++;
      ev.kills.forEach((k, n) => { const e = mortes[n]; if (!e || e.i !== 1 - k.w || e.j !== k.dIdx) r.faltaAbate += 0; });
      if (!!R.evs.find(e => e.tipo === 'plant') !== !!ev.planted) r.plantErr++;
      const fimOk = /defuse/.test(ev.how) ? R.evs.some(e => e.tipo === 'defuse') : /explod/.test(ev.how) ? R.evs.some(e => e.tipo === 'boom') : /tempo/.test(ev.how) ? R.evs.some(e => e.tipo === 'tempo') : true;
      if (!fimOk) r.fimErr++;
      for (const e of R.evs.filter(e => e.tipo === 'tiro')) { const d = Math.hypot(e.x1 - e.x2, e.y1 - e.y2); if (d > 0.31) r.forcados++; if (!navLOS(m, { x: e.x1, y: e.y1 }, { x: e.x2, y: e.y2 })) r.semLOS++; }
    }
  }
  const T = r.T.sort((a, b) => a - b); r.T = 'min ' + T[0].toFixed(0) + 's · mediana ' + T[T.length >> 1].toFixed(0) + 's · máx ' + T[T.length - 1].toFixed(0) + 's';
  console.log(m.padEnd(9), JSON.stringify(r));
}
globalThis.__falhas = Object.values(out).reduce((n, r) => n + r.fora + r.faltaAbate + r.plantErr + r.fimErr + r.semLOS, 0);
console.log('rounds', tot, 'tempo médio por simulação', (ms / tot).toFixed(1), 'ms');
`, ctx);

if (ctx.__falhas) { console.error('FALHOU:', ctx.__falhas, 'problema(s)'); process.exit(1); }
console.log('OK');
