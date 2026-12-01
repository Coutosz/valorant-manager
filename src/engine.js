// =====================================================================
//  Motor de partida: simula round a round, duelo a duelo.
// =====================================================================
const ENGINE_K = 55;          // quanto menor, mais "determinístico" cada duelo
const STYLES = ['agressivo', 'equilibrado', 'tatico'];
const STYLE_NAME = { agressivo: 'Agressivo', equilibrado: 'Equilibrado', tatico: 'Tático' };
const ECON_NAME = { forcar: 'Forçar compras', padrao: 'Padrão', conservador: 'Conservador' };
// pedra-papel-tesoura: agressivo > tático > equilibrado > agressivo
const BEATS = { agressivo: 'tatico', tatico: 'equilibrado', equilibrado: 'agressivo' };
const MAP_DEF_BIAS = { Summit: 0.2, Abyss: 0.4, Ascent: 0.5, Bind: 0.8, Breeze: -0.4, Corrode: 0.3, Fracture: -0.8, Haven: -0.2, Icebox: 0.3, Lotus: 0.1, Pearl: 0.6, Split: 1.0, Sunset: 0.2 };

function roleOfAgent(a) {
  for (const r in AGENTS) if (AGENTS[r].includes(a)) return r;
  return 'Flex';
}
function ovrOf(p) { return Math.round(0.45 * p.aim + 0.3 * p.util + 0.25 * p.clutch); }
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// escolhe agentes sem repetir
function buildComp(players) {
  const used = new Set();
  return players.map(p => {
    let ag = p.agents.find(a => !used.has(a));
    if (!ag) { const pool = AGENTS[p.role] || AGENTS.Duelista; ag = pool.find(a => !used.has(a)) || p.agents[0]; }
    used.add(ag); return ag;
  });
}

class MapSim {
  // A,B: {team, players[], tac:{style,econ}, prof, igl}
  constructor(A, B, map, opts = {}) {
    this.side = [A, B];
    this.map = map;
    this.live = !!opts.live;
    this.booth = opts.booth || ['Narrador'];
    this.score = [0, 0];
    this.half = [[0, 0], [0, 0]];
    this.round = 0;
    this.credits = [800, 800];
    this.lossStreak = [0, 0];
    this.lastWin = -1; this.kept = [0, 0];
    this.atk0 = Math.random() < 0.5 ? 0 : 1;
    this.momentum = [0, 0];
    this.boost = [0, 0];
    this.timeouts = [2 + ((A.cx && A.cx.extraTO) || 0), 2 + ((B.cx && B.cx.extraTO) || 0)];
    this.history = [];
    this.done = false;
    this.comp = [A.comp || buildComp(A.players), B.comp || buildComp(B.players)];
    this.stats = [A.players.map(() => ({ k: 0, d: 0, a: 0, fk: 0, cs: 0, clutch: 0, aces: 0 })), B.players.map(() => ({ k: 0, d: 0, a: 0, fk: 0, cs: 0, clutch: 0, aces: 0 }))];
    this.recalc();
  }
  recalc() {
    this.base = [0, 1].map(i => {
      const s = this.side[i];
      let m = (s.prof - 60) * 0.10 + (s.igl - 60) * 0.06;
      const opp = this.side[1 - i].tac.style;
      if (BEATS[s.tac.style] === opp) m += 4;
      return m;
    });
  }
  atk() {
    const r = this.round;
    if (r < 12) return this.atk0;
    if (r < 24) return 1 - this.atk0;
    return (r % 2 === 0) ? this.atk0 : 1 - this.atk0;
  }
  buy(i) {
    const r = this.round;
    if (r === 0 || r === 12) return 'pistol';
    if (r >= 24) return 'full';
    const c = this.credits[i], econ = this.side[i].tac.econ;
    const forceMin = econ === 'forcar' ? 1500 : econ === 'conservador' ? 2700 : 2100;
    const lastRound = (r === 11 || r === 23);
    if (this.buyOv && this.buyOv[i]) { const b = this.buyOv[i]; this.buyOv[i] = null; if (b === 'full') return c >= this.fullCost(i) ? 'full' : 'force'; return b; }
    if ((r === 1 || r === 13) && this.lastWin === i) return 'bonus';
    if (c >= this.fullCost(i)) return 'full';
    if (c >= forceMin || lastRound || (this.score[1 - i] === 12)) return 'force';
    return 'eco';
  }
  fullCost(i) { return Math.max(1500, 3900 - (this.kept[i] || 0) * 450); }
  timeout(i) { if (this.timeouts[i] > 0 && !this.done) { this.timeouts[i]--; this.boost[i] = 3; this.momentum[1 - i] = 0; return true; } return false; }
  say(c, t, cls) { this.feed.push({ c, t, cls }); }
  caster() { return this.booth[Math.floor(Math.random() * this.booth.length)]; }

  power(i, idx, alone, entry, planted, utilAlive) {
    const p = this.side[i].players[idx];
    let w = alone ? (0.42 * p.aim + 0.18 * p.util + 0.40 * p.clutch) : (0.58 * p.aim + 0.27 * p.util + 0.15 * p.clutch);
    w += (p.form || 0) + ((p.morale ?? 60) - 60) * 0.05 - (p.fatigue || 0) * 0.05;
    const cx = this.side[i].cx;
    w += this.base[i] + this.buyPow[i] + Math.min(this.momentum[i], 3) * (1.0 + (cx ? cx.mom : 0)) + (this.boost[i] > 0 ? (cx ? cx.tout : 4) : 0);
    if (cx) { w += cx.flat; if (cx.style && cx.style[this.side[i].tac.style]) w += cx.style[this.side[i].tac.style]; if (this.buyPow[i] < 0 && this.buyPow[i] > -30) w += cx.eco; if (entry && p.role === 'Duelista') w += cx.entry; }
    w += Math.min(utilAlive, 3) * 0.8;
    if (this.side[i].bonus) w += this.side[i].bonus[idx] || 0;
    if (entry && p.role === 'Duelista') w += 2 + (this.side[i].tac.style === 'agressivo' ? 1.5 : 0);
    const atk = this.atk() === i;
    if (planted) w += atk ? 1.8 : -0.6;
    if (!atk) w += MAP_DEF_BIAS[this.map] || 0;
    // estilo individual (lurker, entry, isca...) e atributos coletivos do time
    const dc = this.dc;
    if (dc) {
      const mine = dc.alive[i], opp = dc.alive[1 - i], trade = dc.lastLoser === i;
      const sf = this.side[i].sfs ? this.side[i].sfs[idx] : null;
      if (sf) {
        if (entry) w += sf.entryPow || 0;
        if (trade) w += sf.tradePow || 0;
        if (mine <= 3 && !entry) w += sf.latePow || 0;
        w += atk ? (sf.atkPow || 0) : (sf.defPow || 0);
        if (planted && atk) w += sf.postPlant || 0;
        if (alone) w += sf.clutchPow || 0;
      }
      const co = this.side[i].coll;
      if (co) {
        const c = k => (co[k] || 60) - 60;
        w += c('comunicacao') * 0.03;
        if (trade) w += c('trade') * 0.08;
        if (atk && !planted) w += c('execucao') * 0.06;
        if (!atk) w += c('padroes') * 0.04;
        if (planted) w += atk ? c('posplant') * 0.08 : c('retake') * 0.08;
        if (mine > opp) w += c('vantagem') * 0.06; else if (mine < opp) w += c('desvantagem') * 0.08;
        if (this.buyPow[1 - i] <= -14 && this.buyPow[i] >= 0) w += c('antieco') * 0.1;
        if (this.lossStreak[i] >= 2) w += c('adaptacao') * 0.08;
      }
      w += dc.teamUtil[i] || 0;
    }
    if (this.pmod) w += this.pmod[i] || 0;
    if (this.rmod) w += this.rmod[i] || 0;
    if (this.pconf) w += this.pconf[i][idx] || 0;
    return w;
  }

  step() {
    if (this.done) return null;
    this.feed = [];
    if (this.beforeRound) this.beforeRound();
    const r = this.round;
    if (r === 0 || r === 12) { this.credits = [800, 800]; this.lossStreak = [0, 0]; }
    if (r >= 24) this.credits = [5000, 5000];
    const atk = this.atk(), def = 1 - atk;
    const buys = [this.buy(0), this.buy(1)];
    const BP = { pistol: 0, full: 0, bonus: -6, force: -14, eco: -32 };
    this.buyPow = [BP[buys[0]], BP[buys[1]]];
    // pistol x pistol é igual; full contra eco = vantagem
    for (let i = 0; i < 2; i++) {
      const c = this.credits[i];
      if (buys[i] === 'full') this.credits[i] = Math.max(0, c - this.fullCost(i));
      else if (buys[i] === 'bonus') this.credits[i] = c;
      else if (buys[i] === 'force') this.credits[i] = Math.max(0, Math.round(c * 0.15));
      else if (buys[i] === 'eco') this.credits[i] = Math.max(0, c - 400);
      else this.credits[i] = 0;
    }
    const swing = gauss() * 4;
    const alive = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];
    const kills = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
    let planted = false, first = true, winner = -1, saved = -1, lastLoser = -1, plantAt = -1;
    const killLog = [];   // todos os abates do round, em ordem (o mapa ao vivo usa para reproduzir o round)
    while (alive[0].length && alive[1].length) {
      const ua = [0, 1].map(i => alive[i].filter(x => ['Iniciador', 'Controlador'].includes(this.side[i].players[x].role)).length);
      const pickOne = (i) => {
        const arr = alive[i];
        const ws = arr.map(x => { const role = this.side[i].players[x].role; const sf = this.side[i].sfs ? this.side[i].sfs[x] : null; return (role === 'Duelista' ? (first ? 3.5 : 1.6) : role === 'Iniciador' ? 1.3 : 1) * (sf ? (first ? (sf.firstW || 1) : (sf.laterW || 1)) : 1); });
        let t = Math.random() * ws.reduce((a, b) => a + b, 0);
        for (let j = 0; j < arr.length; j++) { t -= ws[j]; if (t <= 0) return arr[j]; }
        return arr[arr.length - 1];
      };
      const x0 = pickOne(0), x1 = pickOne(1);
      this.dc = { alive: [alive[0].length, alive[1].length], lastLoser, teamUtil: [0, 1].map(i => this.side[i].sfs ? alive[i].reduce((s, x) => s + (this.side[i].sfs[x].teamUtil || 0), 0) : 0) };
      const alone0 = alive[0].length === 1 && alive[1].length > 1, alone1 = alive[1].length === 1 && alive[0].length > 1;
      const p0 = this.power(0, x0, alone0, first, planted, ua[0] - (['Iniciador', 'Controlador'].includes(this.side[0].players[x0].role) ? 1 : 0)) + swing;
      const p1 = this.power(1, x1, alone1, first, planted, ua[1] - (['Iniciador', 'Controlador'].includes(this.side[1].players[x1].role) ? 1 : 0));
      const P = 1 / (1 + Math.exp(-(p0 - p1) / ENGINE_K));
      const w = Math.random() < P ? 0 : 1, l = 1 - w;
      const kIdx = w === 0 ? x0 : x1, dIdx = w === 0 ? x1 : x0;
      const enemiesAlive = alive[l].length;
      const ks = this.stats[w][kIdx], ds = this.stats[l][dIdx];
      ks.k++; ds.d++; kills[w][kIdx]++;
      ks.cs += 150 + enemiesAlive * 10 + (kills[w][kIdx] > 1 ? 50 : 0);
      ds.cs += Math.floor(Math.random() * 60);
      killLog.push({ fb: first, w, kIdx, dIdx });
      if (first) { ks.fk++; first = false; }
      // assistência
      const mates = alive[w].filter(x => x !== kIdx);
      if (mates.length && Math.random() < 0.5) {
        const a = mates[Math.floor(Math.random() * mates.length)];
        this.stats[w][a].a++; this.stats[w][a].cs += 25 + Math.floor(Math.random() * 50);
      }
      alive[l] = alive[l].filter(x => x !== dIdx);
      lastLoser = l;
      // plant
      if (!planted && alive[atk].length && alive[atk].length >= alive[def].length && Math.random() < 0.45) { planted = true; plantAt = killLog.length; }
      const aA = alive[atk].length, aD = alive[def].length;
      if (aA && aD) {
        if (planted && aD === 1 && aA >= 3 && Math.random() < 0.5) { saved = def; break; }
        if (!planted && aA === 1 && aD >= 3 && Math.random() < 0.5) { saved = atk; break; }
      }
    }
    this.dc = null;
    if (this.rmod) this.rmod = [0, 0];
    let how = '';
    if (saved === def) { winner = atk; how = 'save da defesa, spike explodiu'; }
    else if (saved === atk) { winner = def; how = 'tempo esgotado, ataque salvou'; }
    else if (alive[def].length === 0) { winner = atk; how = planted ? 'eliminação pós-plant' : 'eliminação'; }
    else {
      if (planted && Math.random() < 0.12) { winner = atk; how = 'a spike explodiu'; }
      else { winner = def; how = planted ? 'defuse' : 'eliminação'; }
    }
    const loser = 1 - winner;
    // clutch / ace
    let clutchInfo = null, aceInfo = null;
    for (let i = 0; i < 5; i++) if (kills[winner][i] === 5) { aceInfo = { i }; this.stats[winner][i].aces++; }
    if (alive[winner].length === 1) {
      const solo = alive[winner][0];
      if (kills[winner][solo] >= 2) { clutchInfo = { i: solo, n: kills[winner][solo] }; this.stats[winner][solo].clutch++; }
    }
    // economia
    this.credits[winner] += 3000 + (planted && winner === atk ? 300 : 0);
    this.lossStreak[winner] = 0;
    this.credits[loser] += 1900 + Math.min(this.lossStreak[loser], 2) * 500 + (planted && loser === atk ? 300 : 0);
    this.lossStreak[loser]++;
    for (let i = 0; i < 2; i++) { for (let j = 0; j < 5; j++) this.credits[i] += kills[i][j] * 200 / 5; this.credits[i] = Math.min(this.credits[i], 9000); }
    for (let i = 0; i < 2; i++) for (const x of alive[i]) this.stats[i][x].cs += Math.floor(Math.random() * 40);
    for (let i = 0; i < 2; i++) for (const st of this.stats[i]) st.cs += Math.floor(Math.random() * 50);
    this.score[winner]++;
    this.lastWin = winner; this.kept = [alive[0].length, alive[1].length];
    this.half[r < 12 ? 0 : 1][winner]++;
    this.momentum[winner]++; this.momentum[loser] = 0;
    if (this.boost[0] > 0) this.boost[0]--; if (this.boost[1] > 0) this.boost[1]--;
    const ev = { r: r + 1, winner, how, buys, planted, plantAt, atk, kills: killLog, score: [...this.score] };
    this.history.push(ev);

    if (this.live) this.narrate(ev, killLog, clutchInfo, aceInfo, kills);
    this.round++;
    const [a, b] = this.score;
    if ((a >= 13 || b >= 13) && Math.abs(a - b) >= 2) this.done = true;
    if (this.round >= 50 && a !== b) this.done = true;
    if (this.live) {
      if (this.round === 12) this.say(this.booth[1 % this.booth.length], `Fim do primeiro tempo em ${this.map}: ${this.side[0].team.tag} ${a} x ${b} ${this.side[1].team.tag}. Troca de lado!`, 'half');
      if (!this.done && (a === 12 || b === 12) && a !== b && this.round < 24) this.say(this.caster(), `MAP POINT para a ${this.side[a > b ? 0 : 1].team.name}!`, 'big');
      if (this.round === 24 && a === b) this.say(this.caster(), `12 a 12! VAMOS PARA A PRORROGAÇÃO EM ${this.map.toUpperCase()}!`, 'big');
      if (this.done) this.say(this.caster(), `ACABOU! ${this.side[a > b ? 0 : 1].team.name} fecha ${this.map} por ${Math.max(a, b)} a ${Math.min(a, b)}!`, 'big');
    }
    ev.feed = this.feed;
    return ev;
  }

  narrate(ev, killLog, clutch, ace, kills) {
    const S2 = this.side, w = ev.winner, l = 1 - w;
    const tw = S2[w].team, tl = S2[l].team;
    const nm = (i, x) => `<b>${S2[i].players[x].nick}</b>`;
    const fb = killLog.find(k => k.fb);
    const lines = [];
    if (fb && Math.random() < 0.55) lines.push([this.caster(), `Primeiro abate de ${nm(fb.w, fb.kIdx)} de ${this.comp[fb.w][fb.kIdx]} em cima de ${S2[1 - fb.w].players[fb.dIdx].nick}.`, '']);
    if (ace) lines.push([this.caster(), `É ACE!!! ${nm(w, ace.i)} LIMPOU O ROUND SOZINHO DE ${this.comp[w][ace.i].toUpperCase()}!`, 'big']);
    else if (clutch) lines.push([this.caster(), `QUE CLUTCH! ${nm(w, clutch.i)} sozinho, ${clutch.n} abates, e o round fica com a ${tw.tag}!`, 'big']);
    if ((ev.r === 1 || ev.r === 13) && !ace) lines.push([this.caster(), `Pistol round para a ${tw.name}!`, '']);
    else if (ev.buys[w] === 'eco' && ev.buys[l] === 'full') lines.push([this.caster(), `ROUND DE ECO VENCIDO PELA ${tw.tag}! Isso arrebenta a economia da ${tl.tag}.`, 'big']);
    else if (ev.buys[w] === 'force' && ev.buys[l] === 'full' && Math.random() < 0.7) lines.push([this.caster(), `Force buy que deu certo pra ${tw.tag}!`, '']);
    if (ev.how === 'defuse' && Math.random() < 0.6) lines.push([this.caster(), `Defuse garantido pela ${tw.tag}.`, '']);
    if (ev.how === 'a spike explodiu') lines.push([this.caster(), `A spike explode! Faltou tempo pra ${tl.tag}.`, '']);
    if (this.momentum[w] === 4) lines.push([this.caster(), `Quatro seguidos da ${tw.tag}, a ${tl.tag} precisa parar esse embalo.`, '']);
    const multi = kills[w].findIndex(k => k === 4);
    if (multi >= 0 && !ace) lines.push([this.caster(), `4K de ${nm(w, multi)}! Que round!`, '']);
    if (!lines.length) lines.push([this.caster(), `Round ${ev.r} fica com a ${tw.tag} (${ev.how}).`, 'dim']);
    for (const [c, t, cls] of lines) this.say(c, t, cls);
  }

  runAll() { while (!this.done) this.step(); return this; }
}

// exporta para testes no node
if (typeof module !== 'undefined') module.exports = { MapSim, ovrOf, roleOfAgent, buildComp };
