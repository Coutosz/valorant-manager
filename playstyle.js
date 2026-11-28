// =====================================================================
//  ESTILO INDIVIDUAL DOS JOGADORES + ATRIBUTOS COLETIVOS + SCRIMS
// =====================================================================

// ---------------- estilos individuais ----------------
// firstW / laterW: chance de ser quem toma o duelo (no 1º duelo do round / depois)
// entryPow, tradePow, latePow, atkPow, defPow, postPlant, clutchPow: bônus de força na situação
// teamUtil: bônus que dá aos companheiros enquanto está vivo
const PLAYSTYLES = {
  entry:    { nome: 'Entry kamikaze', role: 'Duelista', desc: 'Entra primeiro no bomb sem pensar duas vezes. Abre espaço, mas morre muito.', fx: { firstW: 1.8, entryPow: 3, latePow: -1 } },
  isca:     { nome: 'Duelista isca', role: 'Duelista', desc: 'Joga atrás do time, espera a troca e limpa o round depois. Menos agressivo no entry.', fx: { firstW: 0.55, tradePow: 3, latePow: 1.5 } },
  lurkAgr:  { nome: 'Lurker agressivo', role: 'Sentinela', desc: 'Some do mapa, pega rotação pelas costas e caça kills sozinho.', fx: { firstW: 0.6, latePow: 3, atkPow: 1, clutchPow: 1 } },
  lurkPas:  { nome: 'Lurker passivo', role: 'Sentinela', desc: 'Segura flanco e info com calma, quase nunca morre de graça.', fx: { firstW: 0.5, laterW: 0.8, latePow: 1.5, defPow: 1.5 } },
  ancora:   { nome: 'Âncora', role: 'Sentinela', desc: 'Dono do bomb na defesa. Segura sozinho até a rotação chegar.', fx: { firstW: 0.8, defPow: 3, atkPow: -1 } },
  smokeAgr: { nome: 'Smoke agressivo', role: 'Controlador', desc: 'Smoka e entra junto, joga como segundo entry.', fx: { firstW: 1.3, entryPow: 1.5, tradePow: 1.5 } },
  smokePas: { nome: 'Smoke passivo', role: 'Controlador', desc: 'Fica atrás, gerencia utilitária e fecha o pós-plant.', fx: { firstW: 0.6, postPlant: 2.5, latePow: 1, teamUtil: 0.3 } },
  suporte:  { nome: 'Suporte de utilitária', role: 'Iniciador', desc: 'Flash, drone e info para o time. Deixa todo mundo mais forte.', fx: { firstW: 0.7, teamUtil: 0.5 } },
  iniAgr:   { nome: 'Iniciador agressivo', role: 'Iniciador', desc: 'Usa a própria utilitária para entrar e trocar o duelista.', fx: { firstW: 1.3, entryPow: 1.5, tradePow: 1.5 } },
  flex:     { nome: 'Flex', role: 'Flex', desc: 'Joga onde o time precisar. Sem ponto fraco, sem especialidade.', fx: { tradePow: 1, latePow: 1, teamUtil: 0.15 } },
};
const TRAITS = {
  clutcher: { nome: 'Clutcher', desc: 'Cresce sozinho contra vários. +3 em situações de clutch.', fx: { clutchPow: 3 } },
  trader:   { nome: 'Trader', desc: 'Sempre perto do companheiro para trocar a kill. +2 em trades.', fx: { tradePow: 2 } },
  frio:     { nome: 'Sangue frio', desc: 'Não sente pressão em pós-plant e retake. +2 com a spike plantada.', fx: { postPlant: 2 } },
};
// estilos conhecidos de jogadores reais (o resto é deduzido pelos números da VLR)
const STYLE_OVERRIDE = { Less: 'lurkAgr', aspas: 'entry', Demon1: 'isca', lukxo: 'lurkAgr', Chronicle: 'lurkAgr', saadhak: 'suporte', Boaster: 'smokePas', kiNgg: 'smokePas', something: 'isca', Jinggg: 'entry', Derke: 'entry', OXY: 'entry', Asuna: 'entry', cortezia: 'ancora', tex: 'ancora', Cryocells: 'ancora', nAts: 'lurkPas', d4v41: 'lurkPas', Zellsis: 'flex' };
const TRAIT_OVERRIDE = { Less: 'clutcher', aspas: 'clutcher', Demon1: 'clutcher', Jinggg: 'trader', saadhak: 'frio' };

function assignStyle(p) {
  const R = srand(hash(p.nick + 'style'));
  let st = STYLE_OVERRIDE[p.nick];
  const acs = (p.src && p.src.acs) || 190, rt = (p.src && p.src.r) || 1;
  if (!st) {
    if (p.role === 'Duelista') st = acs >= 222 || R() < 0.35 ? 'entry' : 'isca';
    else if (p.role === 'Sentinela') st = acs >= 205 ? 'lurkAgr' : R() < 0.5 ? 'lurkPas' : 'ancora';
    else if (p.role === 'Controlador') st = acs >= 200 ? 'smokeAgr' : 'smokePas';
    else if (p.role === 'Iniciador') st = acs >= 205 ? 'iniAgr' : 'suporte';
    else st = 'flex';
  }
  p.style = st;
  let tr = TRAIT_OVERRIDE[p.nick];
  if (tr === undefined) tr = rt * 200 - acs > 15 ? 'clutcher' : R() < 0.22 ? 'trader' : R() < 0.12 ? 'frio' : null;
  p.trait = tr;
}
function styleFx(p) {
  const a = (PLAYSTYLES[p.style] || PLAYSTYLES.flex).fx, b = p.trait ? TRAITS[p.trait].fx : {};
  const o = { ...a };
  for (const k in b) o[k] = (o[k] || 0) + b[k];
  return o;
}

// ---------------- atributos coletivos ----------------
const COLL = {
  trade: { nome: 'Trade', desc: 'Trocar a kill do companheiro na hora' },
  comunicacao: { nome: 'Comunicação', desc: 'Call limpa e info rápida (vale em todo duelo)' },
  execucao: { nome: 'Execução', desc: 'Entradas no bomb com utilitária sincronizada' },
  padroes: { nome: 'Padrões', desc: 'Protocolos e setups de defesa' },
  vantagem: { nome: 'Jogar na vantagem', desc: 'Fechar round com mais gente viva (5x4, 4x3...)' },
  desvantagem: { nome: 'Jogar na desvantagem', desc: 'Virar round com menos gente (clutch coletivo)' },
  posplant: { nome: 'Pós-plant', desc: 'Segurar a spike depois de plantar' },
  retake: { nome: 'Retake', desc: 'Retomar o bomb com a spike plantada' },
  antieco: { nome: 'Anti-eco', desc: 'Não perder round para eco e force' },
  adaptacao: { nome: 'Tático / adaptação', desc: 'Ler o adversário e ajustar depois de perder rounds' },
};
function initColl(t) {
  const R = srand(hash(t.id + 'coll'));
  const base = 50 + (teamOvr(t) - 68) * 1.2;
  t.coll = {};
  for (const k in COLL) t.coll[k] = Math.round(clamp(base + (R() - 0.5) * 22, 30, 88));
}

// ---------------- scrims ----------------
const SCRIMS_PER_WEEK = 2;
function scrimsLeft() { const u = S.scrimUse && S.scrimUse.w === S.week && S.scrimUse.s === S.season ? S.scrimUse.n : 0; return SCRIMS_PER_WEEK - u; }
function runScrim(oppId, map, focus) {
  if (scrimsLeft() <= 0) return null;
  const me = myTeam(), op = T(oppId);
  if (getStarters(me).length < 5) return null;
  const sim = new MapSim(sideObj(me, map, { ...S.tac }), sideObj(op, map), map).runAll();
  const won = sim.score[0] > sim.score[1];
  const clutches = sim.stats[0].reduce((s, x) => s + x.clutch, 0);
  // ganho: mais quando o adversário é forte e quando você vence
  const diff = teamOvr(op) - teamOvr(me);
  let gain = 1.6 + Math.random() * 1.4 + (won ? 0.8 : 0.3) + clamp(diff * 0.12, -0.6, 1.2);
  if (typeof coachFx === 'function' && coachFx().train) gain *= coachFx().train;
  const before = me.coll[focus];
  me.coll[focus] = clamp(before + gain * (before > 80 ? 0.5 : 1), 0, 95);
  me.prof[map] = clamp(me.prof[map] + 1, 0, 95);
  getStarters(me).forEach((p, j) => { p.fatigue = clamp(p.fatigue + 5, 0, 100); const a = sim.comp[0][j]; if (p.mast && a) p.mast[a] = Math.min(99, p.mast[a] + 0.6); });
  const best = sim.side[0].players.map((p, j) => [p, sim.stats[0][j].cs]).sort((a, b) => b[1] - a[1])[0][0];
  S.scrimUse = { s: S.season, w: S.week, n: (S.scrimUse && S.scrimUse.w === S.week && S.scrimUse.s === S.season ? S.scrimUse.n : 0) + 1 };
  // estatísticas da temporada usadas pelo Twitter
  S.scrimStats = S.scrimStats || {}; const ss = S.scrimStats[S.season] = S.scrimStats[S.season] || { n: 0, w: 0, focus: {} };
  ss.n++; if (won) ss.w++; ss.focus[focus] = (ss.focus[focus] || 0) + 1;
  const log = { s: S.season, w: S.week, opp: op.id, map, score: [...sim.score], won, focus, gain: me.coll[focus] - before, mvp: best.nick, clutches };
  S.scrimLog = [log, ...(S.scrimLog || [])].slice(0, 30);
  save();
  return log;
}
function aiCollWeek() {
  for (const t of Object.values(S.teams)) {
    if (!t.coll) initColl(t);
    for (const k in t.coll) t.coll[k] = clamp(t.coll[k] - 0.12, 25, 95);   // desgaste leve (sem treino o coletivo cai)
    if (t.id !== S.man.team) { const k = pick(Object.keys(COLL)); t.coll[k] = clamp(t.coll[k] + 0.8 + Math.random() * 0.6, 25, 92); }
  }
}

// ---------------- integração ----------------
const _sideObjStyle = sideObj;
sideObj = function (t, map, tac, compPick) {
  const s = _sideObjStyle(t, map, tac, compPick);
  if (!t.coll) initColl(t);
  s.coll = t.coll;
  s.sfs = s.players.map(p => { if (!p.style) assignStyle(p); return styleFx(p); });
  return s;
};
const _createPlayerStyle = createPlayer;
createPlayer = function (raw, teamId, m, idx) { const p = _createPlayerStyle(raw, teamId, m, idx); assignStyle(p); return p; };
const _weekEndStyle = weekEnd;
weekEnd = function () { _weekEndStyle(); aiCollWeek(); };
const _migrateStyle = migrateSave;
migrateSave = function () {
  for (const p of Object.values(S.players)) if (!p.style) assignStyle(p);
  for (const t of Object.values(S.teams)) if (!t.coll) initColl(t);
  _migrateStyle();
};
const _newGameStyle = newGame;
newGame = function (name, teamId) { _newGameStyle(name, teamId); for (const t of Object.values(S.teams)) initColl(t); save(); };
