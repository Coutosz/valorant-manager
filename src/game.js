// =====================================================================
//  VALORANT MANAGER — carreira, mercado, calendário e interface
// =====================================================================
// semanas da temporada (calendário oficial em calendar.js)
const LR = 0, W_SF = 30, W_F = 32, W_QF = 33, W_CSF = 35, W_CF = 36, W_END = 37;
const ROLES = ['Duelista', 'Iniciador', 'Controlador', 'Sentinela', 'Flex'];
const SAVE_KEY = 'vm_save_v1';
let S = null;
const UI = { tab: 'painel', mkt: { q: '', lg: 'ALL', role: 'ALL', max: '', page: 0 }, tblLg: null, statLg: null, live: null };

// ---------------- utilidades ----------------
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function srand(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsq = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
function money(k) { const n = k < 0 ? '-' : ''; k = Math.abs(k); return n + (k >= 1000 ? 'US$ ' + (k / 1000).toFixed(2) + 'M' : 'US$ ' + Math.round(k) + 'k'); }
const leagueById = id => LEAGUES.find(l => l.id === id);
const T = id => S.teams[id];
const P = id => S.players[id];
const myTeam = () => S.teams[S.man.team];
const booth = () => (CFG.booth && CFG.booth.length ? CFG.booth : DEFAULT_BOOTH);
const caster = () => pick(booth());
const streamers = () => (CFG.streamers && CFG.streamers.length ? CFG.streamers : DEFAULT_STREAMERS);
const emptyStats = () => ({ maps: 0, rds: 0, k: 0, d: 0, a: 0, cs: 0, fk: 0, mvp: 0, cl: 0, ace: 0 });
function ovr(p) { return ovrOf(p); }
function value(p) { const o = Math.max(50, ovr(p)); return Math.round(((o - 50) ** 2) * 1.6 + 15); }
function baseSalary(p, tier) { return tier === 1 ? Math.round(value(p) * 0.16 + 12) : Math.round(value(p) * 0.08 + 5); }
function ratingOf(st) { if (!st.rds) return 0; const kpr = st.k / st.rds, dpr = st.d / st.rds, acs = st.cs / st.rds; return 0.45 * (kpr / 0.68) + 0.30 * ((1 - dpr) / 0.32) + 0.25 * (acs / 190); }
const acsOf = st => st.rds ? Math.round(st.cs / st.rds) : 0;
function ovrColor(o) { return o >= 85 ? '#ffcc4d' : o >= 78 ? '#3ddc97' : o >= 70 ? '#4fb3ff' : o >= 62 ? '#ece8e1' : '#8b98a5'; }
const ovrTag = o => `<span class="ovr" style="color:${ovrColor(o)}">${o}</span>`;

// ---------------- fotos / logos / config ----------------
function lsGet(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { alert('Armazenamento do navegador cheio. Use URLs em vez de upload, ou exporte e limpe algumas fotos.'); return false; } }
let CFG = lsGet('vm_cfg', { template: '', logoTemplate: '', booth: DEFAULT_BOOTH.slice(), streamers: null });
let PHOTOS = lsGet('vm_photos', {});
let LOGOS = lsGet('vm_logos', {});

// ---------------- criação do mundo ----------------
function createPlayer(raw, teamId, m, idx) {
  const [nick, r0, acs0, ag] = raw.split('|');
  const r = +r0, acs = +acs0, R = srand(hash(nick));
  let agents = ag ? ag.split(',').filter(Boolean) : [];
  if (!agents.length) {
    const seq = ['Duelista', 'Iniciador', 'Controlador', 'Sentinela', 'Duelista', 'Iniciador'];
    const pool = AGENTS[seq[idx % seq.length]].slice().sort(() => R() - 0.5);
    agents = pool.slice(0, 2);
  }
  const roles = new Set(agents.map(roleOfAgent));
  const role = roles.size >= 3 ? 'Flex' : roleOfAgent(agents[0]);
  let base = 62 + (r - 0.8) * 50 + (acs - 185) * 0.05 + m + (REP[nick] || 0);
  base = clamp(base, 50, m <= -9 ? 78 : 92);
  const a = clamp((acs - 195) * 0.12, -8, 8) + (R() - 0.5) * 3;
  const u = { Duelista: -4, Iniciador: 3, Controlador: 3, Sentinela: 1, Flex: 0 }[role] + (R() - 0.5) * 4;
  const c = clamp(-(0.45 * a + 0.3 * u) / 0.25, -10, 10);
  const pot = Math.floor(R() * 6);
  const p = {
    id: 'p' + (S.nid++), nick, team: teamId, role, agents,
    aim: base + a, util: base + u, clutch: base + c,
    lider: IGLS.includes(nick) ? 78 + R() * 14 : 30 + R() * 35 + (role === 'Controlador' ? 10 : 0),
    pot, cap: base + pot + 1, morale: 65, form: 0, fatigue: 0,
    contract: 1 + Math.floor(R() * 3), ss: emptyStats(), car: emptyStats(), src: { r, acs }, titles: []
  };
  if (typeof initMastery === 'function') initMastery(p);
  p.sal = baseSalary(p, teamId ? leagueById(TEAMS.find(x => x.t === teamId).l).tier : 2);
  S.players[p.id] = p;
  return p;
}

function newGame(name, teamId) {
  S = { v: 1, season: 2027, week: 1, nid: 1, man: { name, team: teamId, rep: 10, conf: 60, titles: [], history: [] },
    teams: {}, players: {}, leagues: {}, fixtures: {}, po: {}, ch: null, news: [], inbox: [], fin: [],
    training: { focus: 'scrim', map: START_POOL[0] }, tac: { style: 'equilibrado', econ: 'padrao' }, costream: null, pool: START_POOL.slice(), objective: null };
  for (const d of TEAMS) {
    const R = srand(hash(d.t + 'team'));
    const t = { id: d.t, tag: d.t, name: d.n, league: d.l, color: d.c, fans: d.f, cash: d.$, home: d.home, br: !!d.br, roster: [], starters: [], prof: {}, tend: STYLES[Math.floor(R() * 3)], hist: [] };
    for (const m of ALL_MAPS) t.prof[m] = Math.round(45 + R() * 30);
    S.teams[t.id] = t;
    d.p.split(';').forEach((raw, i) => { const p = createPlayer(raw, t.id, d.m, i); t.roster.push(p.id); });
    setupIGL(t);
  }
  FREE_AGENTS.p.split(';').forEach((raw, i) => createPlayer(raw, null, FREE_AGENTS.m, i));
  for (const L of LEAGUES) S.leagues[L.id] = { teams: Object.values(S.teams).filter(t => t.league === L.id).map(t => t.id), sched: [], table: {} };
  startSeason(true);
  news(`${name} é o novo técnico da ${myTeam().name}! ${caster()} na transmissão: "Vamos ver o que esse projeto entrega na temporada ${S.season}."`, 'hot');
  save();
}

function roundRobin(ids) {
  const t = shuffle(ids.slice()); if (t.length % 2) t.push(null);
  const n = t.length, rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs = [];
    for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; if (a && b) pairs.push(r % 2 ? [b, a] : [a, b]); }
    rounds.push(pairs); t.splice(1, 0, t.pop());
  }
  return rounds;
}

function startSeason(first) {
  S.week = 1; S.fixtures = {}; S.po = {}; S.ch = null;
  for (const L of LEAGUES) {
    const lg = S.leagues[L.id];
    lg.teams = Object.values(S.teams).filter(t => t.league === L.id).map(t => t.id);
    lg.sched = roundRobin(lg.teams);
    lg.table = {}; lg.teams.forEach(id => lg.table[id] = { p: 0, w: 0, l: 0, mw: 0, ml: 0, rw: 0, rl: 0 });
  }
  for (const p of Object.values(S.players)) p.ss = emptyStats();
  for (const t of Object.values(S.teams)) { aiFillRoster(t); autoStarters(t); }
  // objetivo da diretoria
  const me = myTeam(), lg = S.leagues[me.league];
  const rank = lg.teams.map(id => [id, teamOvr(T(id))]).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === me.id) + 1;
  const tier = leagueById(me.league).tier;
  let obj;
  if (tier === 2) obj = rank <= 3 ? { pos: 1, txt: 'Ser campeão e subir para a VCT' } : rank <= 6 ? { pos: 4, txt: 'Chegar aos playoffs (top 4)' } : { pos: 8, txt: 'Terminar no top 8' };
  else obj = rank <= 2 ? { pos: 2, txt: 'Chegar à final da liga e ir ao Champions' } : rank <= 5 ? { pos: 4, txt: 'Classificar para os playoffs (top 4)' } : rank <= 9 ? { pos: 8, txt: 'Terminar no top 8' } : { pos: lg.teams.length - 1, txt: 'Evitar a lanterna' };
  S.objective = obj;
  if (!first) news(`Diretoria da ${me.name} define a meta para ${S.season}: ${obj.txt}.`, 'hot');
}

function teamOvr(t) { const st = getStarters(t); if (!st.length) return 0; return Math.round(st.reduce((s, p) => s + ovr(p), 0) / st.length); }
function getStarters(t) { return t.starters.map(P).filter(p => p && p.team === t.id); }
function autoStarters(t) {
  const ps = t.roster.map(P).sort((a, b) => ovr(b) - ovr(a));
  let st = ps.slice(0, 5);
  // garante pelo menos um controlador se existir
  if (!st.some(p => p.role === 'Controlador')) { const c = ps.find(p => p.role === 'Controlador' && !st.includes(p)); if (c && st.length === 5) st[4] = c; }
  t.starters = st.map(p => p.id);
}
function fixStarters(t) {
  t.starters = t.starters.filter(id => t.roster.includes(id));
  for (const id of t.roster.map(P).sort((a, b) => ovr(b) - ovr(a)).map(p => p.id)) { if (t.starters.length >= 5) break; if (!t.starters.includes(id)) t.starters.push(id); }
}
const freeAgents = () => Object.values(S.players).filter(p => !p.team);
function aiFillRoster(t) {
  while (t.roster.length < 5) {
    const fa = freeAgents().sort((a, b) => ovr(b) - ovr(a));
    const p = fa.find(x => x.sal <= Math.max(60, t.cash * 0.25)) || fa[fa.length - 1];
    if (!p) { createPlayer(`Prospecto${S.nid}|0.85|175|`, t.id, -9, t.roster.length); const np = P('p' + (S.nid - 1)); t.roster.push(np.id); continue; }
    p.team = t.id; p.contract = 1 + Math.floor(Math.random() * 2); t.roster.push(p.id);
    if (S.week > 1 || t.id === S.man.team) news(`${t.name} contrata o agente livre ${p.nick} (${p.role}).`);
  }
}

// ---------------- notícias / caixa de entrada ----------------
function news(t, k = '') { S.news.unshift({ s: S.season, w: S.week, t, k }); if (S.news.length > 200) S.news.length = 200; }
function finLog(t, v) { S.fin.unshift({ s: S.season, w: S.week, t, v }); if (S.fin.length > 80) S.fin.length = 80; }
function addCash(team, v, label) { team.cash += v; if (team.id === S.man.team && label) finLog(label, v); }

// ---------------- calendário ----------------
function standings(lgId) {
  const lg = S.leagues[lgId];
  return lg.teams.map(id => ({ id, ...lg.table[id] })).sort((a, b) => (b.w - a.w) || ((b.mw - b.ml) - (a.mw - a.ml)) || ((b.rw - b.rl) - (a.rw - a.rl)) || (teamOvr(T(b.id)) - teamOvr(T(a.id))));
}
let fxId = 1;
function mkFx(w, a, b, bo, comp, lg, label, extra = {}) { return { id: 'f' + S.season + '_' + w + '_' + (fxId++), w, a, b, bo, comp, lg, label, res: null, ...extra }; }
function ensureFixtures(w) {
  if (S.fixtures[w]) return S.fixtures[w];
  const fx = [];
  if (w <= LR) {
    for (const L of LEAGUES) { const rd = S.leagues[L.id].sched[w - 1]; if (rd) rd.forEach(([a, b]) => fx.push(mkFx(w, a, b, 3, 'liga', L.id, `${L.name} · Rodada ${w}`))); }
  } else if (w === W_SF) {
    for (const L of LEAGUES) {
      const top = standings(L.id).slice(0, 4).map(r => r.id);
      S.po[L.id] = { sf: [[top[0], top[3]], [top[1], top[2]]], sfw: [null, null], final: null, champ: null, runner: null };
      S.po[L.id].sf.forEach((pr, i) => fx.push(mkFx(w, pr[0], pr[1], 3, 'po', L.id, `${L.name} · Semifinal`, { slot: i })));
    }
  } else if (w === W_F) {
    for (const L of LEAGUES) { const po = S.po[L.id]; po.final = [po.sfw[0], po.sfw[1]]; fx.push(mkFx(w, po.final[0], po.final[1], 5, 'po', L.id, `${L.name} · GRANDE FINAL`, { final: true })); }
  } else if (w === W_QF) {
    const t1 = LEAGUES.filter(l => l.tier === 1).map(l => l.id);
    const W = t1.map(id => S.po[id].champ), Rn = t1.map(id => S.po[id].runner);
    const qf = W.map((w0, i) => [w0, Rn[(i + 1) % Rn.length]]);
    S.ch = { qf, qfw: [null, null, null, null], sf: null, sfw: [null, null], final: null, champ: null, runner: null };
    qf.forEach((pr, i) => fx.push(mkFx(w, pr[0], pr[1], 3, 'champ', null, 'VALORANT CHAMPIONS · Quartas', { slot: i })));
    news(`VALORANT CHAMPIONS ${S.season}: ${qf.map(p => T(p[0]).tag + ' x ' + T(p[1]).tag).join(', ')}. ${caster()}: "O mundo para pra ver!"`, 'hot');
  } else if (w === W_CSF) {
    const q = S.ch.qfw; S.ch.sf = [[q[0], q[1]], [q[2], q[3]]];
    S.ch.sf.forEach((pr, i) => fx.push(mkFx(w, pr[0], pr[1], 3, 'champ', null, 'VALORANT CHAMPIONS · Semifinal', { slot: i })));
  } else if (w === W_CF) {
    S.ch.final = [S.ch.sfw[0], S.ch.sfw[1]];
    fx.push(mkFx(w, S.ch.final[0], S.ch.final[1], 5, 'champ', null, 'VALORANT CHAMPIONS · GRANDE FINAL', { final: true }));
  }
  S.fixtures[w] = fx;
  return fx;
}
function myFixture(w = S.week) { return (S.fixtures[w] || []).find(f => f.a === S.man.team || f.b === S.man.team); }
function phaseName(w = S.week) {
  if (w <= LR) return `Fase de liga · Semana ${w}`;
  return { [W_SF]: 'Playoffs · Semifinais', [W_F]: 'Playoffs · Finais', [W_QF]: 'Champions · Quartas', [W_CSF]: 'Champions · Semis', [W_CF]: 'Champions · Final', [W_END]: 'Fim de temporada' }[w] || '';
}

// ---------------- simulação de séries ----------------
function aiTac(t) { const r = Math.random(); return { style: r < 0.55 ? t.tend : pick(STYLES), econ: pick(['padrao', 'padrao', 'forcar', 'conservador']) }; }
function sideObj(t, map, tac) {
  if (getStarters(t).length < 5) { aiFillRoster(t); fixStarters(t); }
  const players = getStarters(t);
  return { team: t, players, tac: tac || aiTac(t), prof: t.prof[map] || 55, igl: Math.max(...players.map(p => p.lider)) };
}
function aiVeto(A, B, bo) {
  const pool = S.pool.slice(), maps = [];
  const order = bo === 5 ? ['bA', 'bB', 'pA', 'pB', 'pA', 'pB'] : ['bA', 'bB', 'pA', 'pB', 'bA', 'bB'];
  for (const st of order) {
    const me = st[1] === 'A' ? A : B, op = st[1] === 'A' ? B : A;
    const sc = m => (st[0] === 'b' ? (op.prof[m] - me.prof[m]) : (me.prof[m] - op.prof[m])) + Math.random() * 8;
    const m = pool.sort((x, y) => sc(y) - sc(x))[0];
    pool.splice(pool.indexOf(m), 1);
    if (st[0] === 'p') maps.push(m);
  }
  maps.push(pool[0]);
  return maps;
}
function recordMap(fx, sim) {
  const rds = sim.score[0] + sim.score[1];
  let best = null, bestCs = -1;
  for (let i = 0; i < 2; i++) sim.side[i].players.forEach((p, j) => {
    const st = sim.stats[i][j];
    for (const o of [p.ss, p.car]) { o.maps++; o.rds += rds; o.k += st.k; o.d += st.d; o.a += st.a; o.cs += st.cs; o.fk += st.fk; o.cl += st.clutch; o.ace += st.aces; }
    if (st.cs > bestCs) { bestCs = st.cs; best = p; }
  });
  best.ss.mvp++; best.car.mvp++;
  fx.res.maps.push({ map: sim.map, s: [...sim.score], mvp: best.nick, mvpId: best.id, acs: Math.round(bestCs / rds) });
}
function simFixture(fx) {
  const A = T(fx.a), B = T(fx.b);
  fx.res = { wins: [0, 0], maps: [] };
  const maps = aiVeto(A, B, fx.bo), need = Math.ceil(fx.bo / 2);
  for (const m of maps) {
    if (fx.res.wins[0] === need || fx.res.wins[1] === need) break;
    const sim = new MapSim(sideObj(A, m), sideObj(B, m), m).runAll();
    fx.res.wins[sim.score[0] > sim.score[1] ? 0 : 1]++;
    recordMap(fx, sim);
  }
  finishSeries(fx);
}
function finishSeries(fx) {
  const r = fx.res, wi = r.wins[0] > r.wins[1] ? 0 : 1;
  r.winner = wi === 0 ? fx.a : fx.b; r.loser = wi === 0 ? fx.b : fx.a;
  const W = T(r.winner), Lo = T(r.loser);
  if (fx.comp === 'liga') {
    const tb = S.leagues[fx.lg].table;
    const ta = tb[fx.a], tbb = tb[fx.b];
    ta.p++; tbb.p++;
    ta.mw += r.wins[0]; ta.ml += r.wins[1]; tbb.mw += r.wins[1]; tbb.ml += r.wins[0];
    for (const m of r.maps) { ta.rw += m.s[0]; ta.rl += m.s[1]; tbb.rw += m.s[1]; tbb.rl += m.s[0]; }
    tb[r.winner].w++; tb[r.loser].l++;
  } else if (fx.comp === 'po') {
    const po = S.po[fx.lg], tier = leagueById(fx.lg).tier;
    const pr = tier === 1 ? { c: 120, r: 70, sf: 35 } : { c: 50, r: 25, sf: 10 };
    if (fx.final) {
      po.champ = r.winner; po.runner = r.loser;
      addCash(W, pr.c, `Prêmio: campeão ${leagueById(fx.lg).name}`); addCash(Lo, pr.r, `Prêmio: vice ${leagueById(fx.lg).name}`);
      W.fans = Math.round(W.fans * 1.08);
      getStarters(W).forEach(p => p.titles.push(`${leagueById(fx.lg).short} ${S.season}`));
      news(`🏆 ${W.name} é CAMPEÃ da ${leagueById(fx.lg).name} ${S.season}! ${r.wins[wi]}-${r.wins[1 - wi]} na final contra a ${Lo.name}. ${caster()}: "QUE FINAL, MEU POVO!"`, 'hot');
      if (W.id === S.man.team) S.man.titles.push(`${leagueById(fx.lg).name} ${S.season}`);
    } else { po.sfw[fx.slot] = r.winner; addCash(Lo, pr.sf, 'Prêmio: semifinal'); }
  } else if (fx.comp === 'champ') {
    const ch = S.ch;
    if (fx.final) {
      ch.champ = r.winner; ch.runner = r.loser;
      addCash(W, 1000, 'Prêmio: CAMPEÃO DO MUNDO'); addCash(Lo, 500, 'Prêmio: vice do Champions');
      W.fans = Math.round(W.fans * 1.25);
      getStarters(W).forEach(p => p.titles.push(`Champions ${S.season}`));
      news(`🌎🏆 ${W.name} é CAMPEÃ DO MUNDO! VALORANT Champions ${S.season} vencido por ${r.wins[wi]}-${r.wins[1 - wi]} sobre a ${Lo.name}. ${caster()} não tem mais voz!`, 'hot');
      if (W.id === S.man.team) S.man.titles.push(`VALORANT Champions ${S.season}`);
    } else if (fx.w === W_QF) { ch.qfw[fx.slot] = r.winner; addCash(Lo, 120, 'Prêmio: quartas do Champions'); }
    else { ch.sfw[fx.slot] = r.winner; addCash(Lo, 250, 'Prêmio: semi do Champions'); }
  }
  // moral, cansaço, fãs
  for (const p of getStarters(W)) { p.morale = clamp(p.morale + 5, 0, 100); p.fatigue = clamp(p.fatigue + 9, 0, 100); }
  for (const p of getStarters(Lo)) { p.morale = clamp(p.morale - 5, 0, 100); p.fatigue = clamp(p.fatigue + 9, 0, 100); }
  const csBoost = (id) => (id === S.man.team && S.costream) ? 1 + S.costream.aud / 600 : 1;
  W.fans += Math.round(Math.max(2, W.fans * 0.012) * csBoost(W.id));
  Lo.fans = Math.max(10, Math.round(Lo.fans * 0.996 + (csBoost(Lo.id) > 1 ? 3 : 0)));
  // forma pela atuação
  const perf = {};
  for (const m of r.maps) perf[m.mvpId] = (perf[m.mvpId] || 0) + 1;
  for (const id in perf) { const p = P(id); p.form = clamp(p.form + perf[id] * 0.8, -4, 4); }
  // manchetes
  const me = S.man.team, involved = fx.a === me || fx.b === me;
  const tier1 = fx.comp !== 'liga' || leagueById(fx.lg).tier === 1;
  if (!fx.final && (involved || (tier1 && Math.random() < 0.12) || (fx.lg === T(me).league && Math.random() < 0.35))) {
    const mvp = r.maps.slice().sort((a, b) => b.acs - a.acs)[0];
    const placar = r.maps.map(m => `${m.map} ${m.s[wi]}-${m.s[1 - wi]}`).join(', ');
    news(`${W.name} vence ${Lo.name} por ${r.wins[wi]}-${r.wins[1 - wi]} (${placar}). Destaque: ${mvp.mvp} com ${mvp.acs} de ACS.`, involved ? 'hot' : '');
  }
}

// ---------------- semana ----------------
function advance() {
  if (!S) return;
  if (UI.live) return;
  if (S.week >= W_END) { seasonEnd(); return; }
  ensureFixtures(S.week);
  const mf = myFixture();
  if (mf && !mf.res) { openPreMatch(mf); return; }
  for (const fx of S.fixtures[S.week]) if (!fx.res) simFixture(fx);
  weekEnd();
  S.week++;
  if (S.week < W_END) ensureFixtures(S.week);
  save();
  UI.tab = 'painel';
  render();
}

function applyTraining(t, focus, map) {
  for (const p of t.roster.map(P)) {
    const room = k => (p[k] < p.cap ? 1 : 0.05);
    const g = 0.06 + Math.random() * 0.08;
    if (focus === 'mira') { p.aim += g * 1.6 * room('aim'); p.fatigue += 7; }
    else if (focus === 'util') { p.util += g * 1.6 * room('util'); p.fatigue += 6; }
    else if (focus === 'clutch') { p.clutch += g * 1.6 * room('clutch'); p.fatigue += 6; }
    else if (focus === 'scrim') { p.aim += g * 0.5 * room('aim'); p.util += g * 0.5 * room('util'); p.clutch += g * 0.4 * room('clutch'); p.fatigue += 6; p.form = clamp(p.form + 0.3, -4, 4); }
    else if (focus === 'mapa') { p.fatigue += 5; }
    else if (focus === 'descanso') { p.fatigue -= 18; p.morale = clamp(p.morale + 3, 0, 100); }
  }
  if (focus === 'mapa') t.prof[map] = clamp(t.prof[map] + 4, 0, 95);
  if (focus === 'scrim') { const m = pick(S.pool); t.prof[m] = clamp(t.prof[m] + 1.5, 0, 95); }
}

function weekEnd() {
  const me = myTeam();
  applyTraining(me, S.training.focus, S.training.map);
  for (const t of Object.values(S.teams)) {
    if (t.id !== me.id) {
      const ps = t.roster.map(P);
      const avgF = ps.reduce((s, p) => s + p.fatigue, 0) / ps.length;
      applyTraining(t, avgF > 45 ? 'descanso' : pick(['scrim', 'scrim', 'mira', 'util', 'mapa']), pick(S.pool));
    }
    // finanças
    const tier = leagueById(t.league).tier;
    const stip = tier === 1 ? 24 : 4;
    const spons = Math.round(t.fans * 0.005);
    const sal = Math.round(t.roster.map(P).reduce((s, p) => s + p.sal, 0) / 36);
    const staff = tier === 1 ? 11 : 2;
    t.cash += stip + spons - sal - staff;
    if (t.id === me.id) {
      finLog('Bolsa da Riot / liga', stip); finLog('Patrocínios', spons); finLog('Salários', -sal); finLog('Comissão técnica e estrutura', -staff);
      if (S.costream) { const v = Math.round(S.costream.aud * 0.015); t.cash += v; finLog(`Co-stream com ${S.costream.n}`, v); }
    }
  }
  for (const p of Object.values(S.players)) {
    p.fatigue = clamp(p.fatigue - 8, 0, 100);
    p.form = clamp(p.form * 0.7 + gauss() * 1.1, -4, 4);
    if (p.team && !T(p.team).starters.includes(p.id) && ovr(p) >= 70) p.morale = clamp(p.morale - 2, 0, 100);
    else p.morale = clamp(p.morale + (65 - p.morale) * 0.08, 0, 100);
  }
  if (S.week <= 30 && !['M1', 'M2'].includes(phaseKey(S.week))) { aiTransfers(); aiOffers(); }
  weeklyNews();
  S.inbox = S.inbox.filter(m => !m.exp || (m.s === S.season && m.exp >= S.week + 1));
  if (S.week === W_SF) {
    const exp = me.roster.map(P).filter(p => p.contract <= 1);
    if (exp.length) S.inbox.unshift({ id: 'm' + Date.now(), s: S.season, w: S.week, t: `Contratos vencendo no fim da temporada: ${exp.map(p => p.nick).join(', ')}. Renove na aba Elenco ou eles saem de graça.`, kind: 'info' });
  }
  if (me.cash < -800) { S.man.conf -= 10; news(`Diretoria da ${me.name} preocupada com o rombo no caixa (${money(me.cash)}).`, 'hot'); }
}

function weeklyNews() {
  const me = myTeam();
  const b = booth();
  if (['S1', 'S2'].includes(phaseKey(S.week)) && S.week % 3 === 0) {
    const st = standings(me.league).slice(0, 5).map((r, i) => `${i + 1}. ${T(r.id).tag}`).join('  ');
    news(`📊 Power Ranking do ${b[2 % b.length]} (${leagueById(me.league).short}): ${st}`);
  }
  if (['KO', 'S1', 'S2'].includes(phaseKey(S.week))) {
    const ps = S.leagues[me.league].teams.flatMap(id => T(id).roster.map(P)).filter(p => p.ss.maps >= 2);
    if (ps.length) {
      const top = ps.sort((a, c) => ratingOf(c.ss) - ratingOf(a.ss))[0];
      if (Math.random() < 0.5) news(`🎙️ ${b[1 % b.length]} na análise: "${top.nick} (${T(top.team).tag}) é o melhor jogador da liga até aqui, ${ratingOf(top.ss).toFixed(2)} de rating. Absurdo."`);
    }
  }
}

function aiTransfers() {
  for (const t of Object.values(S.teams)) {
    if (t.id === S.man.team) continue;
    aiFillRoster(t);
    if (Math.random() > 0.02) continue;
    const st = getStarters(t).sort((a, b) => ovr(a) - ovr(b));
    const weak = st[0]; if (!weak) continue;
    const tier = leagueById(t.league).tier;
    const cands = Object.values(S.players).filter(p => p.team !== t.id && p.team !== S.man.team && ovr(p) >= ovr(weak) + 3 && (p.role === weak.role || p.role === 'Flex'))
      .filter(p => { if (!p.team) return true; const ot = T(p.team); return leagueById(ot.league).tier >= tier && !ot.starters.slice(0, 1).includes(p.id); });
    if (!cands.length) continue;
    const c = cands.sort((a, b) => ovr(b) - ovr(a))[Math.floor(Math.random() * Math.min(3, cands.length))];
    const fee = c.team ? Math.round(value(c) * 1.15) : 0;
    if (t.cash < fee + 250) continue;
    if (c.team) { const ot = T(c.team); ot.cash += fee; ot.roster = ot.roster.filter(x => x !== c.id); fixStarters(ot); aiFillRoster(ot); }
    t.cash -= fee; c.team = t.id; c.contract = 2; c.sal = Math.round(c.sal * 1.15); t.roster.push(c.id);
    if (t.roster.length > 7) { const out = t.roster.map(P).filter(p => !t.starters.includes(p.id) && p.id !== c.id).sort((a, b) => ovr(a) - ovr(b))[0]; if (out) { t.roster = t.roster.filter(x => x !== out.id); out.team = null; } }
    autoStarters(t);
    news(`🔁 MERCADO: ${t.name} contrata ${c.nick}${fee ? ` por ${money(fee)}` : ' (agente livre)'}. ${weak.nick} perde a vaga de titular.`, 'money');
  }
}
function aiOffers() {
  const me = myTeam();
  const listed = me.roster.map(P).filter(p => p.listed);
  if (Math.random() > (listed.length ? 0.55 : 0.12)) return;
  const ps = me.roster.map(P).sort((a, b) => ovr(b) - ovr(a));
  const p = listed.length ? pick(listed) : ps[Math.floor(Math.random() * Math.min(4, ps.length))]; if (!p) return;
  const buyers = Object.values(S.teams).filter(t => t.id !== me.id && t.cash > value(p) * 1.2 + 200 && leagueById(t.league).tier <= leagueById(me.league).tier);
  if (!buyers.length) return;
  const b = pick(buyers), amount = Math.round(value(p) * (0.95 + Math.random() * 0.45));
  S.inbox.unshift({ id: 'm' + Date.now() + Math.random(), s: S.season, w: S.week, exp: S.week + 2, kind: 'offer', pid: p.id, from: b.id, amount, t: `A ${b.name} ofereceu ${money(amount)} por ${p.nick} (valor de mercado ${money(value(p))}).` });
}

// ---------------- fim de temporada ----------------
function finalPos(tid) {
  const t = T(tid), po = S.po[t.league];
  if (po) { if (po.champ === tid) return 1; if (po.runner === tid) return 2; if (po.sf.flat().includes(tid)) return 3; }
  return standings(t.league).findIndex(r => r.id === tid) + 1;
}
function seasonEnd() {
  const me = myTeam(), lines = [];
  // prêmios individuais
  for (const L of LEAGUES) {
    const ps = S.leagues[L.id].teams.flatMap(id => T(id).roster.map(P)).filter(p => p.ss.maps >= 8);
    if (!ps.length) continue;
    const mvp = ps.sort((a, b) => ratingOf(b.ss) - ratingOf(a.ss))[0];
    mvp.titles.push(`MVP ${L.short} ${S.season}`);
    lines.push(`MVP da ${L.name}: <b>${esc(mvp.nick)}</b> (${T(mvp.team).tag}) — rating ${ratingOf(mvp.ss).toFixed(2)}`);
  }
  // avaliação da diretoria
  const pos = finalPos(me.id), obj = S.objective;
  const ok = pos <= obj.pos;
  const champ = S.ch && S.ch.champ === me.id;
  S.man.conf = clamp(S.man.conf + (ok ? 15 : -(pos - obj.pos) * 6) + (champ ? 30 : 0), 0, 100);
  S.man.rep += (ok ? 5 : -2) + (pos === 1 ? 10 : 0) + (champ ? 25 : 0);
  S.man.history.push({ s: S.season, team: me.name, lg: leagueById(me.league).name, pos, obj: obj.txt, ok });
  lines.unshift(`Sua campanha: <b>${pos}º lugar</b> na ${leagueById(me.league).name}. Meta: ${esc(obj.txt)} → ${ok ? '<span class="green">CUMPRIDA</span>' : '<span class="red">NÃO CUMPRIDA</span>'}. Confiança da diretoria: ${Math.round(S.man.conf)}%.`);
  if (S.ch && S.ch.champ) lines.push(`Campeão do mundo: <b>${esc(T(S.ch.champ).name)}</b>.`);
  // promoção / rebaixamento
  const moves = [];
  for (const lgId of ['CBR', 'CMU']) {
    const po = S.po[lgId]; if (!po || !po.champ) continue;
    const up = T(po.champ); const target = up.home === 'CN' ? 'CN' : up.home;
    const relegated = moves.filter(m => m.lg === target).map(m => m.down);
    const down = standings(target).map(r => r.id).filter(id => !relegated.includes(id)).pop();
    moves.push({ up: up.id, down, lg: target, from: lgId });
  }
  for (const m of moves) {
    const up = T(m.up), down = T(m.down);
    up.league = m.lg; down.league = down.br ? 'CBR' : 'CMU';
    lines.push(`⬆️ <b>${esc(up.name)}</b> sobe para a ${leagueById(m.lg).name}. ⬇️ <b>${esc(down.name)}</b> cai para o ${leagueById(down.league).name}.`);
    news(`ASCENSÃO: ${up.name} garante vaga na ${leagueById(m.lg).name}! ${down.name} é rebaixada.`, 'hot');
  }
  // contratos e evolução
  for (const p of Object.values(S.players)) {
    const g = gauss() * 1.0 + (p.pot > 0 ? 0.9 : -0.6);
    p.aim += g; p.util += g * 0.8; p.clutch += g * 0.7; p.pot = Math.max(0, p.pot - 1); p.cap = Math.max(p.cap, ovr(p) + p.pot);
    p.fatigue = 0; p.morale = 65; p.form = 0;
    if (!p.team) continue;
    p.contract--;
    if (p.contract <= 0) {
      const t = T(p.team);
      if (t.id === S.man.team || Math.random() < 0.35 || ovr(p) < teamOvr(t) - 6) {
        t.roster = t.roster.filter(x => x !== p.id); t.starters = t.starters.filter(x => x !== p.id);
        if (t.id === S.man.team) lines.push(`Contrato encerrado: ${esc(p.nick)} deixa a equipe.`);
        p.team = null; p.contract = 0;
      } else { p.contract = 1 + Math.floor(Math.random() * 2); p.sal = baseSalary(p, tierOf(t)); }
    }
  }
  // rotação do map pool
  const out = pick(S.pool), cand = ALL_MAPS.filter(m => !S.pool.includes(m)), inn = pick(cand);
  S.pool = S.pool.filter(m => m !== out).concat(inn).sort();
  lines.push(`Map pool ${S.season + 1}: sai <b>${out}</b>, entra <b>${inn}</b>.`);
  if (S.costream) { lines.push(`Fim da parceria de co-stream com ${esc(S.costream.n)}.`); S.costream = null; }
  // demissão?
  let fired = false;
  if (S.man.conf < 20) { fired = true; S.man.conf = 50; }
  S.season++;
  if (fired) {
    const offers = Object.values(S.teams).filter(t => t.id !== me.id).sort(() => Math.random() - 0.5).filter(t => leagueById(t.league).tier === 2 || teamOvr(t) < teamOvr(me)).slice(0, 4);
    S.pendingJob = offers.map(t => t.id);
    lines.push(`<span class="red"><b>Você foi demitido da ${esc(me.name)}.</b></span> Escolha uma das propostas de emprego.`);
  }
  startSeason(false);
  save();
  showSeasonSummary(lines, fired);
}
function showSeasonSummary(lines, fired) {
  modal(`<h2>Fim da temporada ${S.season - 1}</h2>${lines.map(l => `<p>${l}</p>`).join('')}
  ${fired ? `<h3>Propostas de emprego</h3><div class="teampick">${S.pendingJob.map(id => `<button onclick="takeJob('${jsq(id)}')">${imgT(T(id))} <span>${esc(T(id).name)}<br><small class="dim">${leagueById(T(id).league).short} · OVR ${teamOvr(T(id))}</small></span></button>`).join('')}</div>`
      : `<div style="text-align:right;margin-top:14px"><button class="pri" onclick="closeModal();render()">Começar ${S.season}</button></div>`}`);
}
function takeJob(id) { S.man.team = id; S.pendingJob = null; startSeason(false); news(`${S.man.name} assume a ${T(id).name}.`, 'hot'); save(); closeModal(); UI.tab = 'painel'; render(); }

// ---------------- mercado: ações do usuário ----------------
function tierOf(t) { return leagueById(t.league).tier; }
function makeOffer(pid) {
  const p = P(pid), me = myTeam();
  const fee = +document.getElementById('ofFee').value || 0, sal = +document.getElementById('ofSal').value || 0;
  const out = document.getElementById('ofOut');
  if (me.roster.length >= 7) { out.innerHTML = '<span class="red">Elenco cheio (máx. 7). Libere alguém antes.</span>'; return; }
  if (fee > me.cash) { out.innerHTML = '<span class="red">Caixa insuficiente.</span>'; return; }
  const demand = salaryDemand(p);
  if (sal < demand) { out.innerHTML = `<span class="red">${esc(p.nick)} recusou o salário. Pede pelo menos ${money(demand)}/temporada.</span>`; return; }
  if (p.team) {
    const t = T(p.team);
    const isStar = getStarters(t).sort((a, b) => ovr(b) - ovr(a))[0]?.id === p.id;
    const need = value(p) * (1 + (t.starters.includes(p.id) ? 0.2 : 0) + (isStar ? 0.35 : 0) + (t.roster.length <= 5 ? 0.15 : 0)) * ((typeof coachFx === 'function' && coachFx().buy) || 1);
    if (fee < need) { out.innerHTML = `<span class="red">A ${esc(t.name)} recusou. Fontes dizem que aceitariam algo perto de ${money(Math.round(need / 10) * 10 + 10)}.</span>`; return; }
    t.cash += fee; t.roster = t.roster.filter(x => x !== p.id); fixStarters(t); aiFillRoster(t); autoStarters(t);
    news(`🔁 BOMBA: ${me.name} contrata ${p.nick}, ex-${t.name}, por ${money(fee)}!`, 'money');
  } else news(`${me.name} assina com o agente livre ${p.nick}.`, 'money');
  if (fee) addCash(me, -fee, `Contratação de ${p.nick}`);
  p.team = me.id; p.sal = sal; p.contract = +document.getElementById('ofYrs').value || 2; p.morale = 75;
  me.roster.push(p.id); fixStarters(me);
  save(); closeModal(); render();
}
function salaryDemand(p) {
  const me = myTeam();
  let d = Math.max(p.sal, baseSalary(p, tierOf(me)));
  if (p.team && tierOf(T(p.team)) < tierOf(me)) d *= 1.6;
  if (me.fans < 300) d *= 1.1;
  return Math.round(d * 1.1);
}
function acceptOffer(mid) {
  const m = S.inbox.find(x => x.id === mid); if (!m) return;
  const p = P(m.pid), b = T(m.from), me = myTeam();
  if (p.team !== me.id) { S.inbox = S.inbox.filter(x => x.id !== mid); render(); return; }
  if (me.roster.length <= 5) { alert('Você precisa de pelo menos 5 jogadores. Contrate um substituto antes de vender.'); return; }
  me.roster = me.roster.filter(x => x !== p.id); fixStarters(me);
  addCash(me, m.amount, `Venda de ${p.nick}`); b.cash -= m.amount;
  p.team = b.id; p.listed = false; b.roster.push(p.id); autoStarters(b);
  news(`💰 ${me.name} vende ${p.nick} para a ${b.name} por ${money(m.amount)}.`, 'money');
  S.inbox = S.inbox.filter(x => x.id !== mid); save(); render();
}
function declineOffer(mid) { S.inbox = S.inbox.filter(x => x.id !== mid); render(); }
function releasePlayer(pid) {
  const p = P(pid), me = myTeam();
  if (me.roster.length <= 5) { alert('Mínimo de 5 jogadores no elenco.'); return; }
  const cost = Math.round(p.sal * 0.5);
  if (!confirm(`Rescindir com ${p.nick}? Multa: ${money(cost)}.`)) return;
  me.roster = me.roster.filter(x => x !== pid); fixStarters(me); p.team = null; addCash(me, -cost, `Rescisão de ${p.nick}`);
  news(`${me.name} rescinde com ${p.nick}.`); save(); closeModal(); render();
}
function renewPlayer(pid) {
  const p = P(pid), me = myTeam();
  const d = Math.round(Math.max(p.sal, baseSalary(p, tierOf(me))) * (p.morale < 50 ? 1.35 : 1.1));
  if (!confirm(`${p.nick} aceita renovar por 2 temporadas com salário de ${money(d)}/temporada. Confirmar?`)) return;
  p.sal = d; p.contract += 2; p.morale = clamp(p.morale + 8, 0, 100); save(); closeModal(); render();
}
function toggleStarter(pid) {
  const me = myTeam();
  if (me.starters.includes(pid)) { me.starters = me.starters.filter(x => x !== pid); }
  else { if (me.starters.length >= 5) { alert('Já há 5 titulares. Tire alguém primeiro.'); return; } me.starters.push(pid); }
  save(); closeModal(); render();
}
function setCostream(i) {
  const s = streamers()[i], me = myTeam();
  if (S.costream) { alert(`Você já tem parceria com ${S.costream.n} nesta temporada.`); return; }
  if (me.cash < s.fee) { alert('Caixa insuficiente.'); return; }
  addCash(me, -s.fee, `Contrato de co-stream: ${s.n}`); S.costream = { ...s };
  me.fans += Math.round(s.aud * 0.6);
  news(`📺 ${s.n} fecha parceria de co-stream com a ${me.name}! Os jogos do time vão passar na live dele a temporada toda.`, 'hot');
  save(); render();
}

// ---------------- salvar / carregar ----------------
function save() { if (S) lsSet(SAVE_KEY, S); }
function load() { const s = lsGet(SAVE_KEY, null); if (s) { S = s; fxId = 1 + Object.values(S.fixtures).flat().length; UI.tab = 'painel'; render(); } }
function exportSave() { download(`valorant-manager-${S.season}-s${S.week}.json`, JSON.stringify(S)); }
function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); }
function importSave(input) { const f = input.files[0]; if (!f) return; f.text().then(t => { try { S = JSON.parse(t); save(); render(); } catch (e) { alert('Arquivo inválido.'); } }); }

// ---------------- modal ----------------
function modal(html) { document.getElementById('mbox').innerHTML = html; document.getElementById('modal').style.display = 'flex'; }
function closeModal() { document.getElementById('modal').style.display = 'none'; }

