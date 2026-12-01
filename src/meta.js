// =====================================================================
//  META, COMPS, MAESTRIA DE AGENTES E IGL
// =====================================================================
const TIER_BONUS = { S: 3, A: 1.8, B: 0.6, C: 0, D: -1.2, F: -2.5 };
const TIERS = ['S', 'A', 'B', 'C', 'D', 'F'];
const ALL_AGENTS = Object.values(AGENTS).flat();

// ---------------- maestria de agentes ----------------
function initMastery(p) {
  const R = srand(hash(p.nick + 'mast'));
  p.mast = {};
  for (const r in AGENTS) for (const a of AGENTS[r]) p.mast[a] = Math.round((r === p.role || p.role === 'Flex' ? 36 : 16) + R() * 20);
  p.agents.forEach((a, i) => { p.mast[a] = Math.round(([91, 82, 74][i] ?? 68) - R() * 5); });
  p.trainAg = [];
}
const mastery = (p, a) => (p.mast && p.mast[a]) || 30;
function toggleTrainAgent(pid, a) {
  const p = P(pid); p.trainAg = p.trainAg || [];
  if (p.trainAg.includes(a)) p.trainAg = p.trainAg.filter(x => x !== a);
  else { if (p.trainAg.length >= 2) p.trainAg.shift(); p.trainAg.push(a); }
  save(); render();
}
function agentTrainingWeek() {
  const me = S.man.team;
  for (const t of Object.values(S.teams)) for (const p of t.roster.map(P)) {
    if (!p.mast) initMastery(p);
    if (t.id === me) {
      for (const a of p.trainAg || []) { const m = p.mast[a]; p.mast[a] = Math.min(99, m + (m < 60 ? 6 : m < 80 ? 4 : 2) + Math.random() * 2); p.fatigue = Math.min(100, p.fatigue + 1); }
    } else {
      // IA treina o agente forte do meta na função do jogador que ela menos domina
      const pool = (AGENTS[p.role] || ALL_AGENTS).filter(a => ['S', 'A'].includes(S.meta.tier[a]));
      const a = pool.sort((x, y) => mastery(p, x) - mastery(p, y))[0];
      if (a && p.mast[a] < 85) p.mast[a] += 2 + Math.random() * 2;
    }
  }
}

// ---------------- IGL ----------------
function setupIGL(t) {
  const info = IGL_TEAM[t.tag], ps = t.roster.map(P);
  let igl = info && ps.find(p => p.nick === info.n);
  if (igl) igl.lider = Math.max(igl.lider, info.c ? 84 + (hash(igl.nick) % 9) : 76);
  else igl = ps.slice().sort((a, b) => b.lider - a.lider)[0];
  t.igl = igl ? igl.id : null;
}
function fixIGL(t) { if (!t.igl || !t.roster.includes(t.igl)) { const b = t.roster.map(P).sort((a, c) => c.lider - a.lider)[0]; t.igl = b ? b.id : null; } }
function setIGL(pid) { const me = myTeam(); me.igl = pid; news(`${P(pid).nick} assume a call da ${me.name}.`); save(); render(); }
function iglValue(t, players) {
  fixIGL(t);
  const igl = players.find(p => p.id === t.igl);
  return igl ? igl.lider : Math.max(...players.map(p => p.lider)) * 0.85;
}

// ---------------- meta ----------------
function tierFromScore(score) {
  const order = ALL_AGENTS.slice().sort((a, b) => (score[b] || 0) - (score[a] || 0));
  const tier = {};
  order.forEach((a, i) => tier[a] = i < 4 ? 'S' : i < 9 ? 'A' : i < 15 ? 'B' : i < 21 ? 'C' : i < 26 ? 'D' : 'F');
  return tier;
}
function genComp(R, score, avoid) {
  const r = R();
  const extra = r < 0.32 ? 'Duelista' : r < 0.62 ? 'Controlador' : r < 0.85 ? 'Iniciador' : 'Sentinela';
  const slots = ['Duelista', 'Iniciador', 'Controlador', 'Sentinela', extra];
  for (let tries = 0; tries < 20; tries++) {
    const used = [];
    for (const role of slots) {
      const pool = AGENTS[role].filter(a => !used.includes(a));
      const w = pool.map(a => Math.pow((score[a] || 1) + 2, 1.6) * (0.6 + R()));
      let x = R() * w.reduce((s, v) => s + v, 0), pick = pool[0];
      for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x <= 0) { pick = pool[i]; break; } }
      used.push(pick);
    }
    const key = used.slice().sort().join();
    if (!avoid.includes(key)) return used.sort();
  }
  return null;
}
// um patch novo antes de cada evento (Kickoff, Masters, Stages, Champions)
function newMeta(first, evento) {
  evento = evento || 'Kickoff';
  S.patchN = (S.patchN || 0) + 1;
  const R = srand(hash('meta' + S.season + S.man.name + evento + S.patchN));
  let score = {};
  const changes = [];
  if (first || !S.meta) {
    for (const m in REAL_COMPS) for (const c of REAL_COMPS[m]) for (const a of c.a) score[a] = (score[a] || 0) + c.pct;
    for (const a of ALL_AGENTS) score[a] = Math.round((score[a] || 0) / 3) + 2;
  } else {
    score = { ...S.meta.score };
    // patch: alguns agentes sobem, outros caem
    const shuffled = ALL_AGENTS.slice().sort(() => R() - 0.5);
    // nerfs pesados e buffs grandes: um agente pode ir de F para A de um evento para o outro
    shuffled.slice(0, 5).forEach(a => { score[a] = Math.round(score[a] * 0.2); changes.push({ a, d: -1 }); });
    shuffled.slice(5, 10).forEach(a => { score[a] = Math.round(score[a] + 30 + R() * 35); changes.push({ a, d: 1 }); });
    for (const a of ALL_AGENTS) score[a] = Math.max(1, Math.round(score[a] * (0.8 + R() * 0.4)));
  }
  const tier = tierFromScore(score);
  const comps = {};
  for (const m of ALL_MAPS) {
    if ((first || !S.meta) && REAL_COMPS[m]) { comps[m] = REAL_COMPS[m].slice(0, 3).map(c => ({ a: c.a.slice(), pct: c.pct, real: 1 })); continue; }
    const list = [], keys = [];
    for (let i = 0; i < 3; i++) { const c = genComp(R, score, keys); if (c) { keys.push(c.join()); list.push({ a: c, pct: [26, 17, 11][i] + Math.round(R() * 6) }); } }
    comps[m] = list;
  }
  const prev = S.meta ? S.meta.tier : null;
  S.meta = { season: S.season, evento, patch: `${String(S.season).slice(2)}.${String(S.patchN).padStart(2, '0')}`, score, tier, comps, changes, prev };
  const top = ALL_AGENTS.filter(a => tier[a] === 'S').map(agentName).join(', ');
  const flop = ALL_AGENTS.filter(a => tier[a] === 'F').map(agentName).join(', ');
  if (first) news(`📋 Meta do ${evento} ${S.season} (patch ${S.meta.patch}): as comps do VCT 2026 seguem valendo. Tier S: ${top}. Tier F: ${flop}.`, 'hot');
  else news(`📋 PATCH ${S.meta.patch} para o ${evento}: ${changes.filter(c => c.d > 0).map(c => agentName(c.a)).join(', ')} ficaram mais fortes; ${changes.filter(c => c.d < 0).map(c => agentName(c.a)).join(', ')} foram nerfados. Tier S: ${top}. Tier F: ${flop}.`, 'hot');
}

// ---------------- escolha de comp ----------------
function perms(n) { if (n === 1) return [[0]]; const out = []; for (const p of perms(n - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]); return out; }
const PERM5 = perms(5);
function assignComp(players, agents) {
  let best = null, bs = -1e9;
  for (const pm of PERM5) {
    let s = 0;
    for (let i = 0; i < 5; i++) s += mastery(players[i], agents[pm[i]]);
    if (s > bs) { bs = s; best = pm; }
  }
  return { agents: players.map((_, i) => agents[best[i]]), mast: bs / 5 };
}
function compBonus(players, agents, isMeta) {
  return players.map((p, i) => (TIER_BONUS[S.meta.tier[agents[i]]] || 0) + (mastery(p, agents[i]) - 70) * 0.12 + (isMeta ? 1 : 0));
}
function compChoices(t, map) {
  const ps = getStarters(t);
  if (ps.length < 5) return [];
  const list = (S.meta.comps[map] || []).map((c, i) => ({ ...assignComp(ps, c.a), label: `Meta ${i + 1}`, pct: c.pct, meta: 1 }));
  const comfort = buildComp(ps);
  if (!list.some(c => c.agents.slice().sort().join() === comfort.slice().sort().join())) list.push({ agents: comfort, mast: comfort.reduce((s, a, i) => s + mastery(ps[i], a), 0) / 5, label: 'Conforto', pct: 0, meta: 0 });
  for (const c of list) { c.bonus = compBonus(ps, c.agents, c.meta); c.value = c.bonus.reduce((s, v) => s + v, 0); }
  return list;
}

// ---------------- integrações com o jogo ----------------
sideObj = function (t, map, tac, compPick) {
  if (getStarters(t).length < 5) { aiFillRoster(t); fixStarters(t); }
  const players = getStarters(t);
  const ch = compChoices(t, map);
  let c;
  if (compPick && compPick.agents) c = compPick;
  else { const sorted = ch.slice().sort((a, b) => b.value - a.value); c = Math.random() < 0.7 ? sorted[0] : sorted[1] || sorted[0]; }
  return { team: t, players, tac: tac || aiTac(t), prof: t.prof[map] || 55, igl: iglValue(t, players), comp: c ? c.agents : null, bonus: c ? c.bonus : null };
};
const _recordMap = recordMap;
recordMap = function (fx, sim) {
  _recordMap(fx, sim);
  for (let i = 0; i < 2; i++) sim.side[i].players.forEach((p, j) => { const a = sim.comp[i][j]; if (p.mast && a) p.mast[a] = Math.min(99, p.mast[a] + 0.4); });
};
const _startSeason = startSeason;
startSeason = function (first) {
  if (!S.meta || S.meta.season !== S.season) newMeta(!S.meta, 'Kickoff');
  _startSeason(first);
};
const _ensureMeta = ensureFixtures;
ensureFixtures = function (w) {
  const nova = !S.fixtures[w];
  if (nova && typeof phaseKey === 'function' && S.meta && S.week >= 1) {
    const k = phaseKey(w);
    if (['M1', 'S1', 'M2', 'S2', 'CH'].includes(k) && w === PH[k].from && S.meta.evento !== PH[k].name) newMeta(false, PH[k].name);
  }
  return _ensureMeta(w);
};
const _weekEnd = weekEnd;
weekEnd = function () { _weekEnd(); agentTrainingWeek(); };
function migrateSave() {
  for (const p of Object.values(S.players)) { if (!p.mast) initMastery(p); if (!p.trainAg) p.trainAg = []; }
  for (const t of Object.values(S.teams)) if (t.igl === undefined) setupIGL(t);
  if (!S.meta) newMeta(true);
  if (typeof migrateCalendar === 'function') migrateCalendar();
}
const _load = load;
load = function () { const s = lsGet(SAVE_KEY, null); if (!s) return; S = s; migrateSave(); fxId = 1 + Object.values(S.fixtures).flat().length; UI.tab = 'painel'; render(); };
