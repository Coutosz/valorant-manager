// =====================================================================
//  CALENDÁRIO OFICIAL DA VCT (formato 2026)
//  Kickoff → Masters Santiago → Stage 1 → Masters London → Stage 2 → Champions
//  Simplificações: Kickoff em formato suíço (o real é triple elimination) e
//  Masters/Champions em mata-mata direto.
// =====================================================================
const PH = {
  KO: { from: 1, to: 4, name: 'Kickoff' },
  M1: { from: 5, to: 8, name: 'Masters Santiago' },
  S1: { from: 9, to: 15, name: 'Stage 1' },
  S1P: { from: 16, to: 18, name: 'Stage 1 · Playoffs' },
  M2: { from: 19, to: 22, name: 'Masters London' },
  S2: { from: 23, to: 29, name: 'Stage 2' },
  S2P: { from: 30, to: 32, name: 'Stage 2 · Playoffs' },
  CH: { from: 33, to: 36, name: 'VALORANT Champions' },
};
const SEASON_WEEKS = 36;
const phaseKey = w => Object.keys(PH).find(k => w >= PH[k].from && w <= PH[k].to) || 'END';
const T1L = () => LEAGUES.filter(l => l.tier === 1).map(l => l.id);
const leagueTeams = lg => S.leagues[lg].teams;
const blankRec = () => ({ p: 0, w: 0, l: 0, mw: 0, ml: 0, rw: 0, rl: 0 });
const sortRec = (tb) => (a, b) => (tb[b].w - tb[a].w) || ((tb[b].mw - tb[b].ml) - (tb[a].mw - tb[a].ml)) || ((tb[b].rw - tb[b].rl) - (tb[a].rw - tb[a].rl)) || (teamOvr(T(b)) - teamOvr(T(a)));

function phaseName(w = S.week) {
  if (w > SEASON_WEEKS) return 'Fim de temporada';
  const k = phaseKey(w), ph = PH[k];
  if (k === 'KO') return `Kickoff · Rodada ${w}`;
  if (k === 'S1' || k === 'S2') return `${ph.name} · Rodada ${w - ph.from + 1} de grupos`;
  const bk = currentBracketForWeek(w);
  const rd = bk && bk.rounds.find(r => r.w === w);
  return `${ph.name}${rd ? ' · ' + rd.name : ''}`;
}

// ---------------- estado ----------------
function initCalendar() {
  S.cal = { ko: {}, groups: {}, bk: {}, pts: {} };
  for (const L of LEAGUES) {
    S.cal.ko[L.id] = {}; leagueTeams(L.id).forEach(id => S.cal.ko[L.id][id] = blankRec());
    S.cal.ko[L.id]._met = {};
  }
  Object.values(S.teams).forEach(t => S.cal.pts[t.id] = 0);
  S.po = {}; S.ch = null;
}
const _startSeasonCal = startSeason;
startSeason = function (first) {
  _startSeasonCal(first);
  for (const L of LEAGUES) S.leagues[L.id].sched = [];
  initCalendar();
  S.fixtures = {};
  ensureFixtures(1);
};

// ---------------- chaves (mata-mata) ----------------
function mkBracket(key, name, rounds) { S.cal.bk[key] = { key, name, rounds, champ: null, runner: null, third: null }; return S.cal.bk[key]; }
function currentBracketForWeek(w) { return Object.values(S.cal.bk || {}).find(b => b.rounds.some(r => r.w === w)); }
function roundFix(bk, ri, lg, label) {
  const r = bk.rounds[ri];
  return r.pairs.map((pr, i) => mkFx(r.w, pr[0], pr[1], r.bo, 'bk', lg, `${label} · ${r.name}`, { bk: bk.key, ri, slot: i, final: ri === bk.rounds.length - 1 }))
    .concat(r.third ? [mkFx(r.w, r.third[0], r.third[1], 3, 'bk', lg, `${label} · Disputa de 3º`, { bk: bk.key, ri, slot: 'third' })] : []);
}
function nextPairs(prevWin) { const out = []; for (let i = 0; i < prevWin.length; i += 2) out.push([prevWin[i], prevWin[i + 1]]); return out; }

// Masters: 12 times. Seeds 1-4 = campeões regionais (direto nas quartas).
function buildMasters(key, name, qualifiers, w0) {
  const seeds = qualifiers.slice().sort((a, b) => a.rank - b.rank || teamOvr(T(b.id)) - teamOvr(T(a.id))).map(x => x.id);
  return mkBracket(key, name, [
    { name: 'Rodada 1', w: w0, bo: 3, pairs: [[seeds[4], seeds[11]], [seeds[5], seeds[10]], [seeds[6], seeds[9]], [seeds[7], seeds[8]]], win: [], top: seeds.slice(0, 4) },
    { name: 'Quartas', w: w0 + 1, bo: 3, pairs: [], win: [] },
    { name: 'Semifinal', w: w0 + 2, bo: 3, pairs: [], win: [] },
    { name: 'Grande Final', w: w0 + 3, bo: 5, pairs: [], win: [] },
  ]);
}

// ---------------- geração de partidas ----------------
function koPairs(lg) {
  const rec = S.cal.ko[lg], met = rec._met;
  const ids = leagueTeams(lg).slice().sort((a, b) => sortRec(rec)(a, b) || Math.random() - 0.5);
  const pairs = [], used = new Set();
  for (const a of ids) {
    if (used.has(a)) continue;
    const b = ids.find(x => x !== a && !used.has(x) && !(met[a] || []).includes(x)) || ids.find(x => x !== a && !used.has(x));
    if (!b) continue;
    used.add(a); used.add(b); pairs.push([a, b]);
    (met[a] = met[a] || []).push(b); (met[b] = met[b] || []).push(a);
  }
  return pairs;
}
function koRanking(lg) { const rec = S.cal.ko[lg]; return leagueTeams(lg).slice().sort(sortRec(rec)); }
function buildGroups(stage, lg) {
  // grupos em "serpentina" pelo desempenho anterior
  const order = stage === 'S1' ? koRanking(lg) : stageRanking('S1', lg);
  const A = [], B = [];
  order.forEach((id, i) => ([0, 3].includes(i % 4) ? A : B).push(id));
  const g = { A, B, schedA: roundRobin(A), schedB: roundRobin(B), table: {} };
  [...A, ...B].forEach(id => g.table[id] = blankRec());
  S.cal.groups[stage + lg] = g;
  return g;
}
function groupStandings(stage, lg) { const g = S.cal.groups[stage + lg]; if (!g) return null; return { A: g.A.slice().sort(sortRec(g.table)), B: g.B.slice().sort(sortRec(g.table)), table: g.table }; }
function stageRanking(stage, lg) {
  const bk = S.cal.bk[stage + 'P' + lg], gs = groupStandings(stage, lg);
  if (!gs) return koRanking(lg);
  const all = [...gs.A, ...gs.B].sort(sortRec(gs.table));
  if (!bk || !bk.champ) return all;
  const top = [bk.champ, bk.runner, bk.third].filter(Boolean);
  return [...top, ...all.filter(id => !top.includes(id))];
}

const _ensureFixturesOld = ensureFixtures;
ensureFixtures = function (w) {
  if (S.fixtures[w]) return S.fixtures[w];
  const fx = [], k = phaseKey(w);
  if (k === 'KO') {
    for (const L of LEAGUES) koPairs(L.id).forEach(([a, b]) => fx.push(mkFx(w, a, b, 3, 'liga', L.id, `${L.short} Kickoff · Rodada ${w}`, { stage: 'KO' })));
  } else if (k === 'M1' || k === 'M2') {
    const ph = PH[k], key = k;
    if (w === ph.from) {
      const q = [];
      for (const lg of T1L()) {
        const rk = k === 'M1' ? koRanking(lg).slice(0, 3) : stageRanking('S1', lg).slice(0, 3);
        rk.forEach((id, i) => q.push({ id, rank: i }));
        if (k === 'M1') rk.forEach((id, i) => { S.cal.pts[id] += [3, 2, 1][i]; addCash(T(id), [30, 20, 10][i], `Prêmio: Kickoff ${i + 1}º lugar`); });
      }
      const bk = buildMasters(key, ph.name, q, w);
      news(`✈️ ${ph.name.toUpperCase()}: ${q.map(x => T(x.id).tag).join(', ')} representam suas regiões. ${caster()}: "Hora de ver quem manda no mundo!"`, 'hot');
      fx.push(...roundFix(bk, 0, null, ph.name));
    } else {
      const bk = S.cal.bk[key], ri = w - ph.from, prev = bk.rounds[ri - 1];
      bk.rounds[ri].pairs = ri === 1 ? prev.top.map((s, i) => [s, prev.win[3 - i]]) : nextPairs(prev.win);
      fx.push(...roundFix(bk, ri, null, ph.name));
    }
  } else if (k === 'S1' || k === 'S2') {
    const ph = PH[k];
    for (const L of LEAGUES) {
      const g = w === ph.from ? buildGroups(k, L.id) : S.cal.groups[k + L.id];
      const ri = w - ph.from;
      for (const [sched, gn] of [[g.schedA, 'A'], [g.schedB, 'B']]) (sched[ri] || []).forEach(([a, b]) => fx.push(mkFx(w, a, b, 3, 'liga', L.id, `${L.short} ${ph.name} · Grupo ${gn}`, { stage: k })));
    }
  } else if (k === 'S1P' || k === 'S2P') {
    const st = k.slice(0, 2), ph = PH[k], ri = w - ph.from;
    for (const L of LEAGUES) {
      const key = k + L.id;
      if (ri === 0) {
        const gs = groupStandings(st, L.id), A = gs.A, B = gs.B;
        mkBracket(key, `${L.name} ${PH[st].name}`, [
          { name: 'Quartas', w, bo: 3, pairs: [[A[0], B[3]], [B[1], A[2]], [B[0], A[3]], [A[1], B[2]]], win: [] },
          { name: 'Semifinal', w: w + 1, bo: 3, pairs: [], win: [] },
          { name: 'Grande Final', w: w + 2, bo: 5, pairs: [], win: [] },
        ]);
      } else {
        const bk = S.cal.bk[key], prev = bk.rounds[ri - 1];
        bk.rounds[ri].pairs = nextPairs(prev.win);
        if (ri === 2) { const losers = prev.pairs.map((pr, i) => pr.find(x => x !== prev.win[i])); bk.rounds[ri].third = losers; }
      }
      const bk = S.cal.bk[key];
      fx.push(...roundFix(bk, ri, L.id, `${L.short} ${PH[st].name}`));
      if (st === 'S2') syncCompatPO(L.id);
    }
  } else if (k === 'CH') {
    const ph = PH.CH, ri = w - ph.from;
    if (ri === 0) {
      const champs = [], runners = [], byPts = [];
      for (const lg of T1L()) {
        const bk = S.cal.bk['S2P' + lg];
        champs.push(bk.champ); runners.push(bk.runner);
        leagueTeams(lg).filter(id => id !== bk.champ && id !== bk.runner).sort((a, b) => S.cal.pts[b] - S.cal.pts[a]).slice(0, 2).forEach(id => byPts.push(id));
      }
      const seeds = [...champs, ...runners, ...byPts];
      const pairs = [];
      for (let i = 0; i < 8; i++) pairs.push([seeds[i], seeds[15 - i]]);
      mkBracket('CH', 'VALORANT Champions', [
        { name: 'Oitavas', w, bo: 3, pairs, win: [] },
        { name: 'Quartas', w: w + 1, bo: 3, pairs: [], win: [] },
        { name: 'Semifinal', w: w + 2, bo: 3, pairs: [], win: [] },
        { name: 'Grande Final', w: w + 3, bo: 5, pairs: [], win: [] },
      ]);
      news(`🌎 VALORANT CHAMPIONS ${S.season}: 16 times classificados — 8 pelos playoffs da Stage 2 e 8 pelos Championship Points. ${caster()}: "O mundo para pra ver!"`, 'hot');
    } else { const bk = S.cal.bk.CH; bk.rounds[ri].pairs = nextPairs(bk.rounds[ri - 1].win); }
    fx.push(...roundFix(S.cal.bk.CH, ri, null, 'VALORANT Champions'));
    syncCompatCH();
  }
  S.fixtures[w] = fx;
  return fx;
};

// compatibilidade com telas/fim de temporada antigos (S.po e S.ch)
function syncCompatPO(lg) {
  const bk = S.cal.bk['S2P' + lg]; if (!bk) return;
  S.po[lg] = { sf: bk.rounds[1].pairs, sfw: bk.rounds[1].win, final: bk.rounds[2].pairs[0] || null, champ: bk.champ, runner: bk.runner };
}
function syncCompatCH() {
  const bk = S.cal.bk.CH; if (!bk) return;
  S.ch = { qf: bk.rounds[1].pairs, qfw: bk.rounds[1].win, sf: bk.rounds[2].pairs, sfw: bk.rounds[2].win, final: bk.rounds[3].pairs[0] || null, champ: bk.champ, runner: bk.runner };
}

// ---------------- resultado das séries ----------------
const PRIZE = {
  M: { champ: 500, runner: 250, r: [30, 60, 120] },
  CH: { champ: 1000, runner: 500, r: [60, 120, 250] },
  SP1: { champ: 100, runner: 60, third: 35, r: [10, 20] },
  SP2: { champ: 25, runner: 15, third: 8, r: [3, 6] },
};
const PTS = { M: { champ: 5, runner: 4, r: [1, 2, 3] }, SP: { champ: 4, runner: 3, third: 2, r: [1, 1] } };
const _finishSeriesOld = finishSeries;
finishSeries = function (fx) {
  if (fx.comp === 'liga') {
    const comp = fx.comp; _finishSeriesOld(fx);   // tabela da temporada + moral/fãs/manchetes
    const r = fx.res, tbs = [];
    if (fx.stage === 'KO') tbs.push(S.cal.ko[fx.lg]);
    else if (S.cal.groups[fx.stage + fx.lg]) tbs.push(S.cal.groups[fx.stage + fx.lg].table);
    for (const tb of tbs) {
      const ta = tb[fx.a], tbb = tb[fx.b]; if (!ta || !tbb) continue;
      ta.p++; tbb.p++; ta.mw += r.wins[0]; ta.ml += r.wins[1]; tbb.mw += r.wins[1]; tbb.ml += r.wins[0];
      for (const m of r.maps) { ta.rw += m.s[0]; ta.rl += m.s[1]; tbb.rw += m.s[1]; tbb.rl += m.s[0]; }
      tb[r.winner].w++; tb[r.loser].l++;
    }
    if (fx.stage !== 'KO' && leagueById(fx.lg).tier === 1) S.cal.pts[r.winner] += 1;
    return comp;
  }
  // mata-mata: usa a parte genérica (moral, fãs, manchetes) com comp neutro
  const real = fx.comp; fx.comp = 'x'; _finishSeriesOld(fx); fx.comp = real;
  const r = fx.res, bk = S.cal.bk[fx.bk], W = T(r.winner), Lo = T(r.loser);
  const isM = fx.bk === 'M1' || fx.bk === 'M2', isCH = fx.bk === 'CH', tier = fx.lg ? leagueById(fx.lg).tier : 1;
  const pz = isCH ? PRIZE.CH : isM ? PRIZE.M : tier === 1 ? PRIZE.SP1 : PRIZE.SP2;
  const pt = isM || isCH ? PTS.M : PTS.SP;
  const addPts = (id, v) => { if (!isCH && S.cal.pts[id] !== undefined && tierOf(T(id)) === 1) S.cal.pts[id] += v; };
  if (fx.slot === 'third') {
    bk.third = r.winner; addCash(W, pz.third || 0, `Prêmio: 3º lugar ${bk.name}`); addPts(r.winner, pt.third || 0);
  } else {
    bk.rounds[fx.ri].win[fx.slot] = r.winner;
    if (fx.final) {
      bk.champ = r.winner; bk.runner = r.loser;
      addCash(W, pz.champ, `Prêmio: campeão ${bk.name}`); addCash(Lo, pz.runner, `Prêmio: vice ${bk.name}`);
      addPts(r.winner, pt.champ); addPts(r.loser, pt.runner);
      W.fans = Math.round(W.fans * (isCH ? 1.25 : isM ? 1.15 : 1.08));
      const title = `${bk.name} ${S.season}`;
      getStarters(W).forEach(p => p.titles.push(title));
      if (W.id === S.man.team) S.man.titles.push(title);
      news(`${isCH ? '🌎🏆' : '🏆'} ${W.name} é CAMPEÃ ${isCH ? 'DO MUNDO' : 'do ' + bk.name}! ${r.wins[0] > r.wins[1] ? r.wins.join('-') : r.wins.slice().reverse().join('-')} na final contra a ${Lo.name}. ${caster()}: "${isCH ? 'NÃO TENHO MAIS VOZ!' : 'QUE FINAL, MEU POVO!'}"`, 'hot');
    } else {
      const v = (pz.r || [])[isM || isCH ? fx.ri : fx.ri] || 0;
      if (v) addCash(Lo, v, `Prêmio: ${bk.name} (${bk.rounds[fx.ri].name})`);
      addPts(r.loser, (pt.r || [])[fx.ri] || 0);
    }
  }
  if (fx.bk.startsWith('S2P')) syncCompatPO(fx.lg);
  if (isCH) syncCompatCH();
};

// ---------------- fim da temporada ----------------
const _advanceOld = advance;
advance = function () {
  if (!S || UI.live) return;
  if (S.week > SEASON_WEEKS) { seasonEnd(); return; }
  ensureFixtures(S.week);
  const mf = myFixture();
  if (mf && !mf.res) { openPreMatch(mf); return; }
  for (const fx of S.fixtures[S.week]) if (!fx.res) simFixture(fx);
  weekEnd();
  S.week++;
  if (S.week <= SEASON_WEEKS) ensureFixtures(S.week);
  save(); UI.tab = 'painel'; render();
};
finalPos = function (tid) {
  const t = T(tid), bk = S.cal && S.cal.bk['S2P' + t.league];
  if (bk) { if (bk.champ === tid) return 1; if (bk.runner === tid) return 2; if (bk.third === tid || bk.rounds[1].pairs.flat().includes(tid)) return 3; if (bk.rounds[0].pairs.flat().includes(tid)) return 5; }
  return standings(t.league).findIndex(r => r.id === tid) + 1;
};
function migrateCalendar() { if (!S.cal) { S.week = Math.min(S.week, 1); startSeason(false); } }
