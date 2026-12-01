// =====================================================================
//  PERFIL DO TÉCNICO + KARMA
//  Inspirado nos traços de técnico do Football Manager 26; o karma
//  é dinâmico e muda com as suas decisões durante a carreira.
// =====================================================================
const COACH_PROFILES = [
  { id: 'agressivo', nome: 'Agressivo', icon: 'Duelista', cor: '#ff4655', karma: 0,
    lema: '"Pega o espaço, abre o site, não pensa duas vezes."',
    pros: ['+3 de força nas partidas jogando no estilo Agressivo', 'Embalo (momentum) vale 50% a mais: sequências de rounds viram atropelo', 'Duelistas ganham mais primeiro abate'],
    cons: ['-1,5 de força em rounds de eco e force buy (o time se expõe demais)', 'Treinos cansam 25% a mais'],
    fx: { style: { agressivo: 3 }, mom: 0.5, entry: 1, eco: -1.5, fatigue: 1.25 } },
  { id: 'analitico', nome: 'Analítico', icon: 'target', cor: '#4fb3ff', karma: 5,
    lema: '"Cada round tem uma resposta. Eu já estudei ela."',
    pros: ['Relatório do analista sempre acerta o estilo do adversário', 'Estudo de mapa rende 50% a mais', '+5 de proficiência efetiva em todos os mapas na partida'],
    cons: ['Vitórias dão menos moral ao elenco (+3 em vez de +5)', 'Time cresce 20% menos em fãs: estilo pouco carismático'],
    fx: { read: 1, mapStudy: 1.5, prof: 5, moraleWin: 3, fans: 0.8 } },
  { id: 'motivador', nome: 'Motivador', icon: 'heart', cor: '#2fd48a', karma: 15,
    lema: '"Ninguém solta a mão de ninguém. Bora, família!"',
    pros: ['Moral do elenco nunca cai abaixo de 40', 'Pausa tática vale +6 (em vez de +4) e você tem 1 pausa extra por mapa', 'Jogadores pedem 10% menos de salário'],
    cons: ['Treinos de mira, utilitária e clutch rendem 15% menos', 'Diretoria começa com 5% menos de confiança'],
    fx: { moraleFloor: 40, tout: 6, extraTO: 1, salary: 0.9, train: 0.85, board: -5 } },
  { id: 'linhadura', nome: 'Linha-dura', icon: 'Sentinela', cor: '#ff9f43', karma: -12,
    lema: '"Aqui é treino, disciplina e resultado. Mimimi fica lá fora."',
    pros: ['Treinos rendem 30% a mais: o elenco evolui rápido', 'Cansaço dos treinos 15% menor', 'Diretoria começa com 10% mais de confiança'],
    cons: ['Moral de todo o elenco cai 1 ponto por semana', 'Jogadores pedem 10% mais de salário (fama de carrasco)'],
    fx: { train: 1.3, fatigue: 0.85, board: 10, weeklyMorale: -1, salary: 1.1 } },
  { id: 'meta', nome: 'Mestre do Meta', icon: 'gear', cor: '#b99bff', karma: 5,
    lema: '"Se tá forte no patch, a gente joga. Se não tá, a gente cria."',
    pros: ['Comps do meta dão +2 por jogador (em vez de +1)', 'Treino de agentes rende 40% a mais', 'Liderança do IGL vale 25% a mais'],
    cons: ['Comps "de conforto" (fora do meta) dão -1 por jogador', 'Treino de mira rende 20% menos'],
    fx: { metaBonus: 2, comfort: -1, agentTrain: 1.4, igl: 1.25, aim: 0.8 } },
  { id: 'olheiro', nome: 'Caça-Talentos', icon: 'Iniciador', cor: '#ffc94d', karma: 10,
    lema: '"O próximo aspas tá no Challengers. E eu vou achar ele."',
    pros: ['Contratações custam 15% menos para os times vendedores aceitarem', 'Seus jogadores têm teto de evolução +3 (crescem mais)', 'Mostra o potencial escondido dos jogadores'],
    cons: ['-1,5 de força em playoffs e no Champions (falta casca de decisão)', 'Diretoria começa com 10% menos de confiança'],
    fx: { buy: 0.85, cap: 3, showPot: 1, playoff: -1.5, board: -10 } },
];
const coachProfile = () => (S && S.man && COACH_PROFILES.find(c => c.id === S.man.profile)) || null;
const coachFx = () => (coachProfile() || { fx: {} }).fx;

// ---------------- karma ----------------
function karmaLabel(k) { return k >= 40 ? 'Ídolo' : k >= 15 ? 'Respeitado' : k > -15 ? 'Neutro' : k > -40 ? 'Polêmico' : 'Vilão'; }
function addKarma(v, why) {
  if (!S || !S.man) return;
  S.man.karma = clamp((S.man.karma || 0) + v, -100, 100);
  if (why && Math.abs(v) >= 3) news(`${v > 0 ? '⬆' : '⬇'} Karma do técnico ${v > 0 ? '+' : ''}${v}: ${why}`);
}
const karmaSalaryMult = () => 1 - ((S.man.karma || 0) / 500);   // karma 50 => -10%, -50 => +10%
const karmaMoraleBase = () => 65 + (S.man.karma || 0) / 8;

function setCoachProfile(id) {
  const c = COACH_PROFILES.find(x => x.id === id); if (!c || !S) return;
  S.man.profile = id; S.man.karma = c.karma;
  S.man.conf = clamp(60 + (c.fx.board || 0), 0, 100);
  news(`Perfil do técnico ${S.man.name}: ${c.nome}. ${c.lema}`, 'hot');
  save();
}

// ---------------- ganchos na lógica ----------------
// força em partida (usado pelo motor através de side.cx)
function coachCx(fx, isPlayoff) {
  return { style: fx.style || null, mom: fx.mom || 0, entry: fx.entry || 0, eco: fx.eco || 0, tout: fx.tout || 4, extraTO: fx.extraTO || 0, flat: isPlayoff ? (fx.playoff || 0) : 0 };
}
const _sideObjMeta = sideObj;
sideObj = function (t, map, tac, compPick) {
  const s = _sideObjMeta(t, map, tac, compPick);
  if (t.id === S.man.team && coachProfile()) {
    const fx = coachFx();
    s.prof += fx.prof || 0;
    s.igl = 60 + (s.igl - 60) * (fx.igl || 1);
    const live = UI && UI.live && UI.live.fx;
    s.cx = coachCx(fx, live ? live.comp !== 'liga' : false);
  }
  return s;
};
const _compBonus = compBonus;
compBonus = function (players, agents, isMeta) {
  const fx = (players[0] && players[0].team === S.man.team) ? coachFx() : {};
  return players.map((p, i) => (TIER_BONUS[S.meta.tier[agents[i]]] || 0) + (mastery(p, agents[i]) - 70) * 0.12 + (isMeta ? (fx.metaBonus || 1) : (fx.comfort || 0)));
};
// treino
const _applyTraining = applyTraining;
applyTraining = function (t, focus, map) {
  if (t.id !== S.man.team || !coachProfile()) return _applyTraining(t, focus, map);
  const fx = coachFx(), ps = t.roster.map(P);
  const before = ps.map(p => ({ aim: p.aim, util: p.util, clutch: p.clutch, fatigue: p.fatigue }));
  const prof0 = { ...t.prof };
  const caps = ps.map(p => p.cap); ps.forEach(p => p.cap += fx.cap || 0);
  _applyTraining(t, focus, map);
  ps.forEach((p, i) => {
    p.cap = caps[i];
    const b = before[i], tm = fx.train || 1;
    p.aim = b.aim + (p.aim - b.aim) * tm * (fx.aim || 1);
    p.util = b.util + (p.util - b.util) * tm;
    p.clutch = b.clutch + (p.clutch - b.clutch) * tm;
    const df = p.fatigue - b.fatigue; if (df > 0) p.fatigue = b.fatigue + df * (fx.fatigue || 1);
  });
  for (const m in t.prof) { const d = t.prof[m] - prof0[m]; if (d > 0) t.prof[m] = clamp(prof0[m] + d * (fx.mapStudy || 1), 0, 95); }
};
// treino de agentes
const _agentTrainingWeek = agentTrainingWeek;
agentTrainingWeek = function () {
  const me = myTeam(), snap = me.roster.map(P).map(p => ({ ...p.mast }));
  _agentTrainingWeek();
  const m = coachFx().agentTrain || 1;
  if (m !== 1) me.roster.map(P).forEach((p, i) => { for (const a in p.mast) { const d = p.mast[a] - snap[i][a]; if (d > 0) p.mast[a] = Math.min(99, snap[i][a] + d * m); } });
};
// moral, fãs e karma após cada série
const _finishSeries = finishSeries;
finishSeries = function (fx) {
  const me = myTeam(), fans0 = me.fans, mine = fx.a === me.id || fx.b === me.id;
  _finishSeries(fx);
  if (!mine || !coachProfile()) return;
  const cf = coachFx(), won = fx.res.winner === me.id;
  if (won && cf.moraleWin) getStarters(me).forEach(p => p.morale = clamp(p.morale - (5 - cf.moraleWin), 0, 100));
  if (cf.moraleFloor) me.roster.map(P).forEach(p => p.morale = Math.max(cf.moraleFloor, p.morale));
  if (cf.fans && me.fans > fans0) me.fans = Math.round(fans0 + (me.fans - fans0) * cf.fans);
  if (fx.final && won) addKarma(8, `título conquistado pela ${me.name}`);
};
const _weekEndCoach = weekEnd;
weekEnd = function () {
  _weekEndCoach();
  if (!coachProfile()) return;
  const cf = coachFx(), me = myTeam(), base = karmaMoraleBase();
  me.roster.map(P).forEach(p => {
    p.morale = clamp(p.morale + (base - 65) * 0.08 + (cf.weeklyMorale || 0), 0, 100);
    if (cf.moraleFloor) p.morale = Math.max(cf.moraleFloor, p.morale);
  });
};
// salários e preços
const _salaryDemand = salaryDemand;
salaryDemand = function (p) { return Math.round(_salaryDemand(p) * (coachFx().salary || 1) * karmaSalaryMult()); };
// karma por decisões
const _releasePlayer = releasePlayer;
releasePlayer = function (pid) { const n = myTeam().roster.length; _releasePlayer(pid); if (myTeam().roster.length < n) addKarma(-4, `rescisão com ${P(pid).nick} pegou mal no elenco`); };
const _acceptOffer = acceptOffer;
acceptOffer = function (mid) { const m = S.inbox.find(x => x.id === mid), n = myTeam().roster.length; _acceptOffer(mid); if (m && myTeam().roster.length < n) addKarma(-2, `torcida não gostou da venda de ${P(m.pid).nick}`); };
const _renewPlayer = renewPlayer;
renewPlayer = function (pid) { const c0 = P(pid).contract; _renewPlayer(pid); if (P(pid).contract > c0) addKarma(2, `renovou com ${P(pid).nick}`); };
const _seasonEnd = seasonEnd;
seasonEnd = function () {
  const h0 = S.man.history.length;
  _seasonEnd();
  const h = S.man.history[h0];
  if (h) addKarma(h.ok ? 6 : -6, h.ok ? 'meta da diretoria cumprida' : 'meta da diretoria não cumprida');
};
