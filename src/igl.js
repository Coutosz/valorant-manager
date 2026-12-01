// =====================================================================
//  SISTEMA DE PARTIDA DO IGL
//  - Scouting: win rate por mapa e tendências de cada time
//  - Planos da pausa tática (ataque x defesa, pedra-papel-tesoura)
//  - Decisões a cada round, em duas etapas:
//    1) utilitária de info com nome oficial e tecla (ex.: Espreitador (C) da Fade)
//    2) a call: bomb + execução (padrão, rush, split, fake, default lento) ou setup da
//       defesa, quem domina qual espaço do mapa, postura (strafe, marcar ponta...),
//       economia e pedidos dos jogadores
// =====================================================================

// ---------------- planos ----------------
const ATK_PLANS = {
  lento:  { nome: 'Default (info)', desc: 'Espalha pelo mapa, tira utilitária da defesa e decide no fim do round.' },
  rapido: { nome: 'Execução rápida', desc: 'Rush: todo mundo num bomb com a utilitária de uma vez, antes da rotação.' },
  dupla:  { nome: 'Trade em dupla', desc: 'Caçar a first kill sempre abrindo em dois, para trocar na hora.' },
  split:  { nome: 'Split', desc: 'Pressiona o bomb por dois caminhos ao mesmo tempo.' },
  fake:   { nome: 'Fake', desc: 'Finge um bomb com utilitária, puxa a rotação e vai no outro.' },
  lurk:   { nome: 'Lurk pesado', desc: 'Um ou dois jogadores pegando rotação pelas costas.' },
};
const DEF_PLANS = {
  padrao:    { nome: 'Padrão 2-1-2', desc: 'Dois em cada bomb e um no meio. Equilibrado.' },
  stack:     { nome: 'Stack + rotação', desc: 'Lê o ataque e lota um bomb, rotacionando rápido.' },
  agressivo: { nome: 'Agressivo (buscar info)', desc: 'Cada um busca duelo sozinho para pegar informação.' },
  retake:    { nome: 'Jogar de retake', desc: 'Cede o bomb, guarda utilitária e volta junto.' },
  crossfire: { nome: 'Crossfire em dupla', desc: 'Segura ângulos em dupla para sempre ter a troca.' },
};
// positivo favorece o ATAQUE (valores calibrados: +22 ≈ 75% dos rounds)
const PLAN_M = {
  lento:  { padrao: 0,  stack: 8,   agressivo: -8,  retake: 6,   crossfire: 0 },
  rapido: { padrao: 8,  stack: -10, agressivo: 10,  retake: -18, crossfire: -6 },
  dupla:  { padrao: 6,  stack: 0,   agressivo: 22,  retake: 0,   crossfire: -6 },
  split:  { padrao: 8,  stack: 10,  agressivo: -6,  retake: -8,  crossfire: 4 },
  fake:   { padrao: 6,  stack: 14,  agressivo: -4,  retake: -10, crossfire: 2 },
  lurk:   { padrao: 6,  stack: 8,   agressivo: -16, retake: 4,   crossfire: -8 },
};

// ---------------- tendências e scouting ----------------
function initTend(t) {
  const R = srand(hash(t.id + 'tend'));
  const st = t.tend || 'equilibrado';
  const A = { lento: 3, rapido: 1.5, dupla: 1.5, split: 1.5, fake: 1, lurk: 1 }, D = { padrao: 3, stack: 1.5, agressivo: 1.5, retake: 1.5, crossfire: 1.5 };
  if (st === 'agressivo') { A.rapido += 3; A.dupla += 2; D.agressivo += 3; }
  if (st === 'tatico') { A.split += 2.5; A.fake += 2; D.stack += 2.5; D.retake += 2; }
  if (st === 'equilibrado') { A.lento += 2; D.padrao += 1; D.crossfire += 2; }
  for (const k in A) A[k] *= 0.6 + R() * 0.8;
  for (const k in D) D[k] *= 0.6 + R() * 0.8;
  t.tendA = A; t.tendD = D;
  t.stackSide = {}; for (const m of ALL_MAPS) t.stackSide[m] = R() < 0.5 ? 'A' : 'B';
  t.mapRec = {};
  for (const m of ALL_MAPS) { const n = 4 + Math.floor(R() * 9), wr = clamp(0.5 + ((t.prof[m] || 55) - 60) / 55 + (R() - 0.5) * 0.3, 0.08, 0.92), w = Math.round(n * wr); t.mapRec[m] = { w, l: n - w }; }
}
const pct = (w, l) => (w + l) ? Math.round(100 * w / (w + l)) : 0;
const normW = W => { const s = Object.values(W).reduce((a, b) => a + b, 0); const o = {}; for (const k in W) o[k] = W[k] / s; return o; };
function pickW(W) { let x = Math.random() * Object.values(W).reduce((a, b) => a + b, 0); for (const k in W) { x -= W[k]; if (x <= 0) return k; } return Object.keys(W)[0]; }
const COLL_N = k => (COLL[k] || { nome: k }).nome;
function antiLurk(t) { const c = t.coll || {}; return ((c.trade || 60) + (c.padroes || 60)) / 2 + (t.tendD && normW(t.tendD).crossfire > 0.25 ? 6 : 0); }
function scoutData(t) {
  if (!t.tendA) initTend(t);
  const c = t.coll || {}, ks = Object.keys(c).sort((a, b) => c[b] - c[a]);
  const star = getStarters(t).slice().sort((a, b) => ovr(b) - ovr(a))[0];
  const al = antiLurk(t);
  return { atk: normW(t.tendA), def: normW(t.tendD), fortes: ks.slice(0, 2), fracos: ks.slice(-2), antiLurk: al, star, igl: t.igl && P(t.igl) };
}

// ---------------- modal de scouting ----------------
function openScout(fxId) {
  const fx = Object.values(S.fixtures).flat().find(f => f.id === fxId) || myFixture();
  const me = myTeam(), op = T(fx.a === me.id ? fx.b : fx.a), sd = scoutData(op);
  if (!me.tendA) initTend(me);
  const rows = S.pool.map(m => { const a = me.mapRec[m], b = op.mapRec[m]; return { m, my: pct(a.w, a.l), op: pct(b.w, b.l), a, b }; });
  const ban = rows.slice().sort((x, y) => (y.op - y.my) - (x.op - x.my))[0], pk = rows.slice().sort((x, y) => (y.my - y.op) - (x.my - x.op))[0];
  const bars = (W, D) => Object.entries(W).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="tendrow"><span>${D[k].nome}</span><div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div><b>${Math.round(v * 100)}%</b></div>`).join('');
  modal(`${mhead('Scouting · ' + esc(op.name), esc(fx.label) + ' · relatório do analista')}<div class="mbody">
  <div class="grid2g"><div>
    <div class="eyebrow" style="margin-bottom:6px">Win rate por mapa</div>
    <table class="tbl"><tr><th>Mapa</th><th class="r">${esc(me.tag)}</th><th class="r">${esc(op.tag)}</th><th class="r">Stack deles</th></tr>${rows.map(r => `<tr><td class="tm">${r.m}</td><td class="r ${r.my >= r.op ? 'green' : ''}">${r.my}% <span class="hint">(${r.a.w}-${r.a.l})</span></td><td class="r ${r.op > r.my ? 'red' : ''}">${r.op}% <span class="hint">(${r.b.w}-${r.b.l})</span></td><td class="r">${op.stackSide[r.m]}</td></tr>`).join('')}</table>
    <div class="scout-tip">${ic('target', 'sm')} Recomendação: <b>banir ${ban.m}</b> (${esc(op.tag)} ${ban.op}% x ${ban.my}% de vocês) e <b>escolher ${pk.m}</b> (vocês ${pk.my}% x ${pk.op}%).</div>
  </div><div>
    <div class="eyebrow" style="margin-bottom:6px">Como eles atacam</div>${bars(sd.atk, ATK_PLANS)}
    <div class="eyebrow" style="margin:12px 0 6px">Como eles defendem</div>${bars(sd.def, DEF_PLANS)}
  </div></div>
  <div class="grid2g" style="margin-top:14px"><div>
    <div class="eyebrow" style="margin-bottom:6px">Pontos fortes</div>${sd.fortes.map(k => `<span class="agchip buff">${COLL_N(k)} ${Math.round(op.coll[k])}</span>`).join('')}
    <div class="eyebrow" style="margin:10px 0 6px">Pontos fracos</div>${sd.fracos.map(k => `<span class="agchip nerf">${COLL_N(k)} ${Math.round(op.coll[k])}</span>`).join('')}
  </div><div>
    <p class="q" style="margin:0">${sd.antiLurk >= 64 ? `<b>Muito bons em trocas 1v1 e caçando lurker solo.</b> Deixar alguém lurkar sozinho contra eles é arriscado.` : sd.antiLurk <= 55 ? `<b>Deixam o flanco aberto.</b> Lurk solo tende a funcionar contra eles.` : 'Defendem o flanco de forma normal.'}</p>
    <p class="q">Jogador para marcar: <b>${esc(sd.star ? sd.star.nick : '-')}</b>${sd.igl ? ` · IGL: <b>${esc(sd.igl.nick)}</b>` : ''}. Estilo geral: <b>${STYLE_NAME[op.tend]}</b>.</p>
  </div></div></div>`);
}

// ---------------- IA adversária ----------------
function bestCounter(myPlan, lado) {   // a melhor resposta a um plano
  if (lado === 'def') return Object.keys(DEF_PLANS).sort((a, b) => PLAN_M[myPlan][a] - PLAN_M[myPlan][b])[0];
  return Object.keys(ATK_PLANS).sort((a, b) => PLAN_M[b][myPlan] - PLAN_M[a][myPlan])[0];
}
function oppInitialPlans(op) { if (!op.tendA) initTend(op); return { atk: pickW(op.tendA), def: pickW(op.tendD) }; }

// ---------------- estado da partida ao vivo ----------------
CFG.dmode = CFG.dmode || 'todos';
function liveIGLInit(L) {
  if (L.igl && L.igl.sim === L.sim) return;
  const me = myTeam(), op = T(L.op);
  if (!op.tendA) initTend(op); if (!me.tendA) initTend(me);
  const plan = (L.igl && L.igl.plan) || L.plan || { atk: 'lento', def: 'padrao' };
  L.igl = { sim: L.sim, plan, wait: false, ready: false, round: -1, decide: false, afterTO: false, cur: null, choice: {} };
  L.oppPlan = L.oppPlan || oppInitialPlans(op);
  const sim = L.sim;
  sim.pmod = [0, 0]; sim.rmod = [0, 0]; sim.buyOv = [null, null]; sim.pconf = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
  sim.beforeRound = () => setPlanMod(L);
}
function setPlanMod(L) {
  const sim = L.sim, me = L.meIsA ? 0 : 1, atkMe = sim.atk() === me;
  const v = atkMe ? PLAN_M[L.igl.plan.atk][L.oppPlan.def] : -PLAN_M[L.oppPlan.atk][L.igl.plan.def];
  sim.pmod = me === 0 ? [v, 0] : [0, v];
}
function needDecision(L) {
  const sim = L.sim;
  if (L.igl.round === sim.round) return L.igl.decide;
  L.igl.round = sim.round;
  const m = CFG.dmode, r = sim.round;
  L.igl.decide = m === 'todos' || (m === 'importantes' && (r === 0 || r === 12 || r >= 20 || L.igl.afterTO || Math.abs(sim.score[0] - sim.score[1]) >= 4 || Math.random() < 0.3));
  L.igl.afterTO = false;
  return L.igl.decide;
}

// ---------------- mapa: bombs e áreas (callouts oficiais em mapas.js) ----------------
const ehSpawn = sup => /Lado/.test(sup);
const calloutsDe = m => (typeof MAPAS !== 'undefined' && MAPAS[m]) ? MAPAS[m].call : [];
function sitesDe(m) { const c = calloutsDe(m), s = ['A', 'B', 'C'].filter(x => c.some(k => k[0] === x)); return s.length ? s : ['A', 'B']; }
const temMeio = m => calloutsDe(m).some(k => k[0] === 'Meio');
const regioesDe = m => [...sitesDe(m), ...(temMeio(m) ? ['Meio'] : [])];
function areasDe(m) {
  const a = calloutsDe(m).filter(k => !ehSpawn(k[0])).map(k => ({ id: k[0] + '|' + k[1], sup: k[0], nome: k[0] + ' ' + k[1] }));
  return a.length ? a : regioesDe(m).map(r => ({ id: r + '|' + (r === 'Meio' ? 'Centro' : 'Principal'), sup: r, nome: r + ' ' + (r === 'Meio' ? 'Centro' : 'Principal') }));
}
const areaNome = id => (id || '').replace('|', ' ');

// quantos defensores em cada região, conforme o setup escondido do adversário
function distDefesa(setup, regs) {
  const sites = regs.filter(r => r !== 'Meio'), meio = regs.includes('Meio'), d = Object.fromEntries(regs.map(r => [r, 0]));
  const espalha = (n, alvo) => { for (let i = 0; i < n; i++) d[alvo[i % alvo.length]]++; };
  if (setup.startsWith('stack')) { const x = setup.slice(5), outros = sites.filter(s => s !== x); d[x] = 3; if (meio) d.Meio = 1; else d[outros[0]]++; d[outros[outros.length - 1]]++; }   // stack realista: 3 + meio + âncora
  else if (setup === 'aggro') { if (meio) d.Meio = 2; espalha(meio ? 3 : 5, shuffle(sites.slice())); }
  else if (setup === 'retake') espalha(sites.length, sites);   // um em cada bomb, o resto recuado
  else { if (meio) d.Meio = 1; espalha(meio ? 4 : 5, shuffle(sites.slice())); }
  return d;
}
// quantos atacantes indo para cada região, conforme o plano escondido do adversário
function distAtaque(pl, regs) {
  const sites = regs.filter(r => r !== 'Meio'), meio = regs.includes('Meio'), x = pl.site, outro = sites.find(s => s !== x), d = Object.fromEntries(regs.map(r => [r, 0]));
  if (pl.tipo === 'rush') d[x] = 5;
  else if (pl.tipo === 'padrao') { d[x] = 3; if (meio) { d.Meio = 1; d[outro] += 1; } else d[outro] += 2; }
  else if (pl.tipo === 'split') { d[x] = 3; if (meio) d.Meio = 2; else d[outro] += 2; }
  else if (pl.tipo === 'fake') { d[outro] = 3; d[x] = 2; }       // barulho e utilitária no outro bomb
  else { if (meio) d.Meio = 2; for (const s of sites) d[s] += meio ? 1 : 2; }
  return d;
}

// ---------------- utilitária de informação (nome oficial + tecla) ----------------
// a = ataque, d = defesa
const UTIL_INFO = { sova: { C: 'ad', E: 'ad' }, fade: { C: 'ad', E: 'ad' }, skye: { Q: 'ad', E: 'a' }, kayo: { E: 'ad' }, gekko: { Q: 'a' }, tejo: { C: 'ad' }, cypher: { E: 'ad', C: 'd' }, killjoy: { Q: 'd' }, deadlock: { Q: 'd' }, raze: { C: 'a' } };
// drone, lobo, bicho: o próprio jogador conduz, então é mais difícil de enganar
const UTIL_GUIADA = { sova: 'C', fade: 'C', skye: 'Q', tejo: 'C', gekko: 'Q', raze: 'C' };
const habDe = (ag, k) => typeof HABIL !== 'undefined' && HABIL[ag] && HABIL[ag][k];
const habNome = (ag, k) => (habDe(ag, k) || [{ Q: 'Habilidade Q', E: 'Habilidade E', C: 'Habilidade C', X: 'Ultimate' }[k]])[0];
const habTxt = (ag, k) => `${habNome(ag, k)} (${k})`;
function habIcon(ag, k) { const h = habDe(ag, k); return h && h[1] ? `<img class="abi" src="${h[1]}" alt="" onerror="this.remove()">` : ''; }
function utilsInfo(side, comp, atk) {
  const out = [];
  side.players.forEach((p, j) => { const u = UTIL_INFO[comp[j]]; if (u) for (const k in u) if (u[k].includes(atk ? 'a' : 'd')) out.push({ j, p, ag: comp[j], k }); });
  return out;
}

// ---------------- calls ----------------
const TIPOS = { padrao: 'Padrão', rush: 'Rush', split: 'Split', fake: 'Fake e vira', lento: 'Default lento' };
const TIPO_DESC = { padrao: 'execução com utilitária no bomb', rush: 'todo mundo rápido no bomb, antes da rotação', split: 'entra por dois caminhos ao mesmo tempo', fake: 'finge o outro bomb, puxa a rotação e vira', lento: 'espalha, tira utilitária e decide no fim' };
const POSTURAS = { strafe: 'Strafe / jiggle pra info', ponta: 'Marcar ponta', swing: 'Swing agressivo', dupla: 'Trade em dupla' };
const POST_DESC = { strafe: 'mostra o boneco rápido e volta, tira a info sem morrer', ponta: 'segura o ângulo fechado e espera o adversário', swing: 'abre o ângulo com tudo, buscando a kill', dupla: 'sempre em dois, um abre e o outro troca' };
const setupsDe = sites => [['default', 'Padrão 2-1-2'], ...sites.map(s => ['stack' + s, 'Stack ' + s]), ['aggro', 'Agressivo: buscar info'], ['retake', 'Ceder e retake']];
function setupTxt(s) { return s.startsWith('stack') ? `stack no ${s.slice(5)}` : { default: 'defesa padrão espalhada', aggro: 'defesa agressiva buscando info', retake: 'jogando de retake' }[s]; }
function planoTxt(p) { return { padrao: `padrão no ${p.site}`, rush: `rush no ${p.site}`, split: `split no ${p.site}`, fake: `fake e entrada no ${p.site}`, lento: `default lento terminando no ${p.site}` }[p.tipo]; }
// positivo favorece o ATAQUE. Relação com o setup da defesa: stack no mesmo bomb, stack em outro, padrão, agressiva ou retake
const ATK_CALL = {
  padrao: { mesmo: -14, outro: 12, default: 2, aggro: 4, retake: -4 },
  rush:   { mesmo: -18, outro: 16, default: 4, aggro: 7, retake: -12 },
  split:  { mesmo: -8, outro: 10, default: 6, aggro: -6, retake: -6 },
  fake:   { mesmo: -12, outro: 12, default: 7, aggro: -3, retake: -6 },
  lento:  { mesmo: 0, outro: 6, default: 0, aggro: 9, retake: 2 },
};
// peso das calls do round (calibrado: leitura certa ≈ 70-80% dos rounds, errada ≈ 25%)
const CALL_W = 1.65;
for (const k in ATK_CALL) for (const s in ATK_CALL[k]) ATK_CALL[k][s] = Math.round(ATK_CALL[k][s] * CALL_W);
const relSetup = (setup, site) => setup === 'stack' + site ? 'mesmo' : setup.startsWith('stack') ? 'outro' : setup;
// postura contra o jeito que o adversário está jogando o round
const microDef = setup => setup === 'aggro' ? 'peek' : setup === 'retake' ? 'recuado' : 'segura';
const microAtk = tipo => tipo === 'rush' ? 'rush' : (tipo === 'split' || tipo === 'fake') ? 'misto' : 'lento';
const POST_ATK = { strafe: { segura: 5, peek: -2, recuado: 2 }, ponta: { segura: -3, peek: 6, recuado: 4 }, swing: { segura: -4, peek: 3, recuado: 5 }, dupla: { segura: 3, peek: 4, recuado: 0 } };
const POST_DEF = { strafe: { rush: -4, lento: 5, misto: 2 }, ponta: { rush: 6, lento: -2, misto: 2 }, swing: { rush: -6, lento: 6, misto: 0 }, dupla: { rush: 4, lento: 0, misto: 3 } };
const ESTILO_ESPACO = { entry: 0.12, lurkAgr: 0.1, iniAgr: 0.08, smokeAgr: 0.06, flex: 0.03, isca: 0, lurkPas: -0.04, ancora: -0.06, suporte: -0.08, smokePas: -0.08 };

// ---------------- decisões do round ----------------
function makeDecision(L) {
  const sim = L.sim, me = L.meIsA ? 0 : 1, atk = sim.atk() === me, op = T(L.op), side = sim.side[me], m = sim.map;
  const regs = regioesDe(m), sites = sitesDe(m);
  const d = { atk, regs, sites, stage: 'info', steps: [], util: utilsInfo(side, sim.comp[me], atk) };
  if (atk) {
    const pl = L.oppPlan.def, sd = sites.includes(op.stackSide[m]) ? op.stackSide[m] : sites[0];
    const W = { default: 3, aggro: 1, retake: 1 };
    for (const s of sites) W['stack' + s] = 0.7;
    if (pl === 'stack') { W['stack' + sd] += 5; for (const s of sites) if (s !== sd) W['stack' + s] += 1.5; }
    if (pl === 'agressivo') W.aggro += 5;
    if (pl === 'retake') W.retake += 5;
    if (pl === 'padrao' || pl === 'crossfire') W.default += 4;
    d.opp = pickW(W);
    d.dist = distDefesa(d.opp, regs);
    d.steps.push({ id: 'bomb', q: 'Bomb', opts: sites.map(s => [s, 'Bomb ' + s]) });
    d.steps.push({ id: 'tipo', q: 'Execução', opts: Object.entries(TIPOS), desc: TIPO_DESC });
  } else {
    const pl = L.oppPlan.atk, W = { padrao: 2, rush: 1, split: 1, fake: 0.7, lento: 2 };
    if (pl === 'rapido') W.rush += 4;
    if (pl === 'lento' || pl === 'lurk') W.lento += 4;
    if (pl === 'dupla') W.padrao += 3;
    if (pl === 'split') W.split += 4;
    if (pl === 'fake') W.fake += 4;
    d.opp = { tipo: pickW(W), site: pick(sites) };
    d.dist = distAtaque(d.opp, regs);
    d.steps.push({ id: 'setup', q: 'Setup da defesa', opts: setupsDe(sites) });
  }
  if (!d.util.length) d.stage = 'call';
  d.steps.push({ id: 'postura', q: 'Postura nos duelos', opts: Object.entries(POSTURAS), desc: POST_DESC });
  const r = sim.round;
  if (r !== 0 && r !== 12 && r < 24 && sim.credits[me] < sim.fullCost(me)) d.steps.push({ id: 'buy', q: `Economia: US$ ${Math.round(sim.credits[me])} por jogador, a compra completa custa ${sim.fullCost(me)}.`, opts: [['eco', 'Eco (salvar)'], ['force', 'Force buy'], ['auto', 'Deixar o time decidir']] });
  // pedido de um jogador
  if (Math.random() < 0.28) {
    const cands = side.players.map((p, j) => ({ p, j })).filter(x => atk ? ['lurkAgr', 'lurkPas', 'entry', 'isca'].includes(x.p.style) : ['ancora', 'lurkPas', 'entry', 'smokeAgr'].includes(x.p.style));
    const c = cands.length ? pick(cands) : null;
    if (c) {
      const tipo = atk ? (c.p.style === 'entry' ? 'entry' : 'lurk') : 'push';
      d.ask = { j: c.j, p: c.p, tipo };
      const q = { lurk: `${c.p.nick} pediu para lurkar sozinho, mais rápido e agressivo. Deixa?`, entry: `${c.p.nick} quer dar entry sozinho, sem esperar a flash. Deixa?`, push: `${c.p.nick} quer avançar sozinho para pegar info cedo. Deixa?` }[tipo];
      d.steps.push({ id: 'ask', q, opts: [['sim', 'Deixa ir'], ['nao', 'Não, joga com o time']] });
    }
  }
  return d;
}

// etapa 1: usar (ou guardar) a utilitária de info. O resultado aparece na hora, antes da call
function infoTxt(d) {
  const i = d.info, onde = i.onde === 'Meio' ? 'no meio' : 'no ' + i.onde;
  const res = i.seen >= 3 ? `<b>${i.seen} inimigos!</b> ${d.atk ? 'Parece stack.' : 'Estão vindo pra cá.'}` : i.seen > 0 ? `pegou <b>${i.seen}</b>.` : '<b>ninguém.</b>';
  return `${habTxt(i.ag, i.k)} ${onde}: ${res}`;
}
function usarUtil() {
  const L = UI.live, d = L.igl.cur, ch = L.igl.choice;
  if (!d) return;
  if (ch.util === 'guardar') { d.info = { guardou: true }; d.stage = 'call'; return renderDecision(); }
  const u = d.util[ch.util];
  if (!u || !ch.utilOnde) { toast('Escolha a utilitária e onde usar'); return; }
  const op = T(L.op), real = d.dist[ch.utilOnde] || 0;
  const dodge = real > 0 && Math.random() < (0.15 + (((op.coll && op.coll.padroes) || 60) - 60) * 0.01) * (UTIL_GUIADA[u.ag] === u.k ? 0.5 : 1);
  const seen = dodge ? Math.floor(Math.random() * real) : real;   // marotaram: viu menos do que tinha
  d.info = { ...u, onde: ch.utilOnde, real, seen, dodge };
  d.stage = 'call';
  L.feed.push({ c: u.p.nick, t: infoTxt(d), cls: 'igl' });
  updateLive(false); renderDecision();
}

const FALA_ATK = { padrao: s => `Padrão ${s}, solta a utilitária e entra junto.`, rush: s => `Rush ${s}! Todo mundo agora, sem parar!`, split: s => `Split ${s}: metade pelo meio, metade pelo principal.`, fake: s => `Fake no outro bomb e vira pro ${s}.`, lento: s => `Calma, joga lento. Se ninguém achar nada, fecha no ${s}.` };
const FALA_DEF = { default: 'Padrão, 2-1-2, olho na info.', aggro: 'Vamos buscar info, cada um com a sua.', retake: 'Cede e volta junto, guarda utilitária.' };
const FALA_POST = { strafe: 'Strafe pra info, ninguém morre de graça.', ponta: 'Marca a ponta e espera eles virem.', swing: 'Swing com tudo, vamos buscar a kill.', dupla: 'Sempre em dupla, um abre e o outro troca.' };
function applyDecision(L, d, ch) {
  const sim = L.sim, me = L.meIsA ? 0 : 1, op = T(L.op), side = sim.side[me], lines = [], igl = getStarters(myTeam()).find(p => p.id === myTeam().igl);
  const voz = igl ? igl.nick + ' (IGL)' : 'Você (IGL)';
  let mod = 0;
  if (d.atk) {
    mod += ATK_CALL[ch.tipo][relSetup(d.opp, ch.bomb)];
    if (d.info && !d.info.guardou && d.info.onde === ch.bomb && d.info.real <= 1 && !d.info.dodge) mod += 3;   // a info confirmou o bomb vazio
    lines.push(`"${FALA_ATK[ch.tipo](ch.bomb)}"`);
  } else {
    mod -= ATK_CALL[d.opp.tipo][relSetup(ch.setup, d.opp.site)];
    lines.push(`"${ch.setup.startsWith('stack') ? `Stack ${ch.setup.slice(5)}, confia.` : FALA_DEF[ch.setup]}"`);
  }
  if (d.info && d.info.guardou) { mod += 2; lines.push('Guardando a utilitária para o fim do round.'); }
  // mandar alguém dominar um espaço do mapa
  if (ch.espJ !== undefined && ch.espJ !== 'none' && ch.espArea) {
    const j = +ch.espJ, p = side.players[j], sup = ch.espArea.split('|')[0], pres = d.dist[sup] || 0;
    let ok, v;
    if (pres === 0) { ok = true; v = 4; }
    else { ok = Math.random() < clamp(0.58 + (ESTILO_ESPACO[p.style] || 0) + (ovr(p) - 75) * 0.012 - (pres - 1) * 0.2, 0.08, 0.9); v = ok ? 6 : -6; }
    const sinergia = d.atk ? (sup === ch.bomb || (ch.tipo === 'split' && sup === 'Meio') || (ch.tipo === 'fake' && sup !== ch.bomb)) : pres > 0;
    if (ok && sinergia) v += 2;
    mod += v;
    sim.pconf[me][j] = clamp(sim.pconf[me][j] + (ok ? 2 : -2), -6, 6);
    d.esp = { j, area: ch.espArea, ok, pres };
    lines.push(ok ? (pres === 0 ? `${p.nick} domina ${areaNome(ch.espArea)} sem resistência. Espaço livre.` : `${p.nick} ganha o duelo e domina ${areaNome(ch.espArea)}!`) : `${p.nick} tenta dominar ${areaNome(ch.espArea)}, mas tinha ${pres} lá e precisa recuar. Espaço perdido.`);
  }
  const pv = (d.atk ? POST_ATK : POST_DEF)[ch.postura][d.atk ? microDef(d.opp) : microAtk(d.opp.tipo)];
  mod += pv;
  lines.push(FALA_POST[ch.postura]);
  if (ch.buy && ch.buy !== 'auto') { sim.buyOv[me] = ch.buy; lines.push(ch.buy === 'eco' ? 'Round de eco, salvando para o próximo.' : 'Force buy! Vamos arriscar.'); }
  if (d.ask && ch.ask === 'sim') {
    const al = antiLurk(op), bom = d.ask.tipo === 'lurk' ? al <= 58 || (al < 64 && Math.random() < 0.5) : (d.ask.tipo === 'entry' ? ((op.coll && op.coll.trade) || 60) < 60 || Math.random() < 0.45 : (d.opp.tipo === 'lento' || d.opp.tipo === 'split'));
    const v = bom ? 8 : -8, j = d.ask.j;
    mod += v;
    sim.pconf[me][j] = clamp(sim.pconf[me][j] + (bom ? 2.5 : -2.5), -6, 6);
    d.askRes = bom;
    lines.push(bom ? `${d.ask.p.nick} sai sozinho... e encontra o espaço! Ganha confiança.` : `${d.ask.p.nick} sai sozinho... e a ${op.tag} estava esperando. Perde confiança.`);
  }
  sim.rmod = me === 0 ? [mod, 0] : [0, mod];
  d.mod = mod; d.ch = { ...ch };
  for (const t of lines) L.feed.push({ c: voz, t, cls: 'igl' });
}
function revealAfterRound(L, d) {
  if (!d) return;
  const sim = L.sim, me = L.meIsA ? 0 : 1, h = sim.history[sim.history.length - 1]; if (!h) return;
  const won = h.winner === me;
  let t = `Leitura: a ${T(L.op).tag} veio com <b>${d.atk ? setupTxt(d.opp) : planoTxt(d.opp)}</b>. `;
  if (d.info && d.info.dodge) t += 'Eles tinham marotado a info! ';
  t += d.mod >= 8 ? 'Call certeira.' : d.mod <= -8 ? 'A call não encaixou.' : 'Round equilibrado.';
  L.feed.push({ c: 'Análise', t, cls: won === d.mod >= 0 ? 'igl' : 'dim' });
}
function aiTimeoutCheck(L) {
  const sim = L.sim, me = L.meIsA ? 0 : 1, opi = 1 - me;
  if (sim.lossStreak[opi] >= 3 && sim.timeouts[opi] > 0 && Math.random() < 0.5) {
    sim.timeout(opi);
    const atkNext = sim.atk() === opi;
    if (Math.random() < 0.55) { if (atkNext) L.oppPlan.atk = bestCounter(L.igl.plan.def, 'atk'); else L.oppPlan.def = bestCounter(L.igl.plan.atk, 'def'); }
    else L.oppPlan = { atk: pickW(T(L.op).tendA), def: pickW(T(L.op).tendD) };
    L.feed.push({ c: booth()[0], t: `PAUSA TÁTICA da ${esc(T(L.op).tag)}! Eles vão mudar alguma coisa.`, cls: 'half' });
  }
}

// ---------------- integração com a partida ao vivo ----------------
const _tickIGL = tickLive;
tickLive = function () {
  const L = UI.live; if (!L || !L.sim || L.sim.done || L.paused) return _tickIGL();
  liveIGLInit(L);
  if (L.igl.wait) return;
  if (!L.igl.ready && needDecision(L)) { L.igl.cur = makeDecision(L); L.igl.choice = { espJ: 'none' }; L.igl.wait = true; clearTimeout(L.timer); renderDecision(); return; }
  const d = L.igl.ready ? L.igl.lastD : null;
  L.igl.ready = false;
  aiTimeoutCheck(L);
  const before = L.sim.round;
  _tickIGL();
  if (L.sim && L.sim.round > before && d) { revealAfterRound(L, d); updateLive(L.sim.done); }
};
function chooseDec(id, v) {
  const L = UI.live, ch = L.igl.choice, d = L.igl.cur;
  ch[id] = v;
  // ao escolher quem domina o espaço, já sugere uma área (meio, ou o bomb da call)
  if (id === 'espJ' && v !== 'none' && !ch.espArea && d) { const a = areasDe(L.sim.map); const alvo = a.find(x => x.sup === 'Meio') || a.find(x => x.sup === (ch.bomb || d.sites[0])) || a[0]; if (alvo) ch.espArea = alvo.id; }
  renderDecision();
}
function confirmDecision() {
  const L = UI.live, d = L.igl.cur, ch = L.igl.choice;
  if (d.stage === 'info') { toast('Primeiro use ou guarde a utilitária'); return; }
  if (d.steps.some(s => !ch[s.id])) { toast('Escolha todas as opções do round'); return; }
  if (ch.espJ !== 'none' && !ch.espArea) { toast('Escolha a área que ele vai dominar'); return; }
  applyDecision(L, d, ch);
  L.igl.lastD = d; L.igl.cur = null; L.igl.wait = false; L.igl.ready = true;
  renderDecision(); updateLive(false);
  L.paused = false; tickLive();
}
function autoDecision() {   // deixa o IGL do time decidir sozinho
  const L = UI.live, d = L.igl.cur; if (!d) return;
  const ch = L.igl.choice, op = T(L.op);
  if (d.stage === 'info') { ch.util = 0; ch.utilOnde = pick(d.regs); usarUtil(); }
  if (d.atk) {
    const evitar = d.info && d.info.seen >= 3 ? d.info.onde : (Math.random() < 0.6 ? op.stackSide[L.sim.map] : null);
    ch.bomb = ch.bomb || pick(d.sites.filter(s => s !== evitar).length ? d.sites.filter(s => s !== evitar) : d.sites);
    ch.tipo = ch.tipo || pickW({ padrao: 3, rush: 1.5, split: 1.5, fake: 1, lento: 2 });
  } else {
    const vindo = d.info && d.info.seen >= 3 && d.info.onde !== 'Meio' ? 'stack' + d.info.onde : null;
    ch.setup = ch.setup || vindo || pickW({ default: 4, aggro: 1, retake: 1 });
  }
  ch.postura = ch.postura || pick(Object.keys(POSTURAS));
  for (const s of d.steps) if (!ch[s.id]) ch[s.id] = s.id === 'buy' ? 'auto' : 'nao';
  confirmDecision();
}
function renderDecision() {
  const el = document.getElementById('decision'); if (!el) return;
  const L = UI.live; if (!L || !L.igl || !L.igl.cur) { el.innerHTML = ''; el.className = ''; return; }
  const d = L.igl.cur, ch = L.igl.choice, op = T(L.op), sd = scoutData(op), me = L.meIsA ? 0 : 1, side = L.sim.side[me];
  const topo = W => Object.entries(W).sort((a, b) => b[1] - a[1])[0][0];
  const dica = d.atk ? `Scouting: a ${op.tag} costuma ${DEF_PLANS[topo(sd.def)].nome.toLowerCase()} e stackar o ${op.stackSide[L.sim.map]} em ${L.sim.map}.` : `Scouting: no ataque, a ${op.tag} prefere ${ATK_PLANS[topo(sd.atk)].nome.toLowerCase()}.`;
  const seg = (id, opts, desc) => `<div class="seg">${opts.map(([v, n]) => `<button class="${ch[id] === v ? 'on' : ''}" ${desc && desc[v] ? `title="${esc(desc[v])}"` : ''} onclick="chooseDec('${id}','${v}')">${n}</button>`).join('')}</div>`;
  let corpo = '';
  if (d.stage === 'info') {
    corpo = `<div class="dstep"><p>Utilitária de info: o resultado aparece antes da call</p>
      <div class="seg">${d.util.map((u, i) => `<button class="${ch.util === i ? 'on' : ''}" onclick="chooseDec('util',${i})">${habIcon(u.ag, u.k)}${esc(habTxt(u.ag, u.k))} <span class="dim">· ${esc(u.p.nick)}</span></button>`).join('')}<button class="${ch.util === 'guardar' ? 'on' : ''}" onclick="chooseDec('util','guardar')">Guardar utilitária</button></div></div>
      ${ch.util !== 'guardar' ? `<div class="dstep"><p>Onde usar</p>${seg('utilOnde', d.regs.map(r => [r, r === 'Meio' ? 'Meio' : 'Bomb ' + r]))}</div>` : ''}
      <div class="dstep"><button class="btn acc" onclick="usarUtil()">${ch.util === 'guardar' ? 'Seguir para a call' : 'Usar utilitária'} ${ic('chevR', 'sm')}</button></div>`;
  } else {
    const info = d.info && !d.info.guardou ? `<div class="inforev">${habIcon(d.info.ag, d.info.k)}<span><b>${esc(d.info.p.nick)}</b>: ${infoTxt(d)}</span></div>` : '';
    const areas = areasDe(L.sim.map), grupos = [...new Set(areas.map(a => a.sup))];
    const espaco = `<div class="dstep"><p>Dominar espaço</p><div class="row wrap" style="gap:8px">
      <div class="seg"><button class="${ch.espJ === 'none' ? 'on' : ''}" onclick="chooseDec('espJ','none')">Ninguém</button>${side.players.map((p, j) => `<button class="${String(ch.espJ) === String(j) ? 'on' : ''}" onclick="chooseDec('espJ','${j}')">${agIcon(L.sim.comp[me][j], 'xs')} ${esc(p.nick)}</button>`).join('')}</div>
      ${ch.espJ !== 'none' ? `<select onchange="chooseDec('espArea',this.value)">${grupos.map(g => `<optgroup label="${g === 'Meio' ? 'Meio' : 'Bomb ' + g}">${areas.filter(a => a.sup === g).map(a => `<option value="${esc(a.id)}" ${ch.espArea === a.id ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</optgroup>`).join('')}</select>` : ''}</div></div>`;
    corpo = info + d.steps.map(s => s.id === 'postura' ? espaco + `<div class="dstep"><p>${esc(s.q)}</p>${seg(s.id, s.opts, s.desc)}</div>` : `<div class="dstep"><p>${esc(s.q)}</p>${seg(s.id, s.opts, s.desc)}</div>`).join('');
  }
  el.className = 'decision show';
  el.innerHTML = `<div class="between"><div><div class="eyebrow">Round ${L.sim.round + 1} · ${d.atk ? 'Ataque' : 'Defesa'} · decisão do IGL</div><div class="hint" style="margin-top:4px">${esc(dica)}</div></div>
    <div class="row"><button class="btn sm ghost" onclick="autoDecision()">IGL decide</button>${d.stage === 'call' ? `<button class="btn acc" onclick="confirmDecision()">Jogar round ${ic('play', 'sm')}</button>` : ''}</div></div>${corpo}`;
  if (typeof mapaPlano === 'function') mapaPlano();
  renderPlanbar();
}
const _renderLiveIGL = renderLive;
renderLive = function (mapEnded) {
  _renderLiveIGL(mapEnded);
  if (!document.getElementById('decision')) {
    const grid = document.querySelector('#liveRoot .live-grid');
    if (grid) grid.insertAdjacentHTML('beforebegin', '<div id="decision"></div><div id="planbar" class="planbar"></div>');
  }
  renderDecision(); renderPlanbar();
};
function renderPlanbar() {
  const el = document.getElementById('planbar'), L = UI.live; if (!el || !L || !L.igl) return;
  el.innerHTML = `<span class="lbl">Plano</span><span class="pill">Ataque: ${ATK_PLANS[L.igl.plan.atk].nome}</span><span class="pill">Defesa: ${DEF_PLANS[L.igl.plan.def].nome}</span>
  <span class="lbl" style="margin-left:14px">Decisões</span><div class="seg">${[['todos', 'Todo round'], ['importantes', 'Importantes'], ['off', 'Desligadas']].map(([k, n]) => `<button class="${CFG.dmode === k ? 'on' : ''}" onclick="CFG.dmode='${k}';lsSet('vm_cfg',CFG);renderPlanbar()">${n}</button>`).join('')}</div>`;
}
// pausa tática: escolher o plano
liveTimeout = function () {
  const L = UI.live, i = L.meIsA ? 0 : 1;
  if (!L.sim.timeouts[i]) return;
  L.paused = true; clearTimeout(L.timer);
  const p = L.igl.plan;
  modal(`${mhead('Pausa tática', `${esc(myTeam().tag)} ${L.sim.score[L.meIsA ? 0 : 1]} x ${L.sim.score[L.meIsA ? 1 : 0]} ${esc(T(L.op).tag)} · ${L.sim.map}`)}<div class="mbody">
    <p class="hint" style="margin-top:0">Escolha o plano para os próximos rounds. A ${esc(T(L.op).tag)} também tem um plano, e cada plano vence alguns e perde para outros.</p>
    <div class="eyebrow" style="margin:8px 0">No ataque</div><div class="opt-tiles">${Object.entries(ATK_PLANS).map(([k, v]) => `<div class="opt ${p.atk === k ? 'on' : ''}" onclick="UI.live.igl.plan.atk='${k}';liveTimeoutRefresh()"><b>${v.nome}</b><small>${v.desc}</small></div>`).join('')}</div>
    <div class="eyebrow" style="margin:14px 0 8px">Na defesa</div><div class="opt-tiles">${Object.entries(DEF_PLANS).map(([k, v]) => `<div class="opt ${p.def === k ? 'on' : ''}" onclick="UI.live.igl.plan.def='${k}';liveTimeoutRefresh()"><b>${v.nome}</b><small>${v.desc}</small></div>`).join('')}</div>
    <div style="text-align:right;margin-top:16px"><button class="btn acc lg" onclick="confirmTimeout()">Voltar para o jogo ${ic('play', 'sm')}</button></div></div>`);
};
function liveTimeoutRefresh() { liveTimeout(); }
function confirmTimeout() {
  const L = UI.live, i = L.meIsA ? 0 : 1;
  closeModal();
  if (L.sim.timeout(i)) {
    L.feed.push({ c: booth()[0], t: `PAUSA TÁTICA da ${esc(myTeam().tag)}. Novo plano: ${ATK_PLANS[L.igl.plan.atk].nome} no ataque, ${DEF_PLANS[L.igl.plan.def].nome} na defesa.`, cls: 'half' });
    L.igl.afterTO = true;
  }
  L.paused = false; updateLive(false); renderPlanbar(); tickLive();
}
// mapa pulado: sem decisões do usuário
const _skipIGL = skipMap;
skipMap = function () { const L = UI.live; if (L && L.igl) { L.igl.cur = null; L.igl.wait = false; renderDecision(); } _skipIGL(); };
// win rate por mapa entra no histórico de cada mapa jogado
const _recordMapIGL = recordMap;
recordMap = function (fx, sim) {
  _recordMapIGL(fx, sim);
  const w = sim.score[0] > sim.score[1] ? 0 : 1;
  for (let i = 0; i < 2; i++) { const t = sim.side[i].team; if (!t.mapRec) initTend(t); const r = t.mapRec[sim.map] = t.mapRec[sim.map] || { w: 0, l: 0 }; if (i === w) r.w++; else r.l++; }
};
const _newGameIGL = newGame;
newGame = function (name, teamId) { _newGameIGL(name, teamId); for (const t of Object.values(S.teams)) initTend(t); save(); };
const _migrateIGL = migrateSave;
migrateSave = function () { _migrateIGL(); for (const t of Object.values(S.teams)) if (!t.tendA) initTend(t); };

// ---------------- pré-jogo: plano inicial, win rates e scouting ----------------
const _renderPreIGL = renderPreMatch;
renderPreMatch = function () {
  _renderPreIGL();
  const L = UI.live, me = myTeam(), op = T(L.op);
  if (!me.tendA) initTend(me); if (!op.tendA) initTend(op);
  L.plan = L.plan || { atk: { agressivo: 'rapido', tatico: 'split', equilibrado: 'lento' }[S.tac.style] || 'lento', def: { agressivo: 'agressivo', tatico: 'stack', equilibrado: 'padrao' }[S.tac.style] || 'padrao' };
  // win rate ao lado da proficiência
  document.querySelectorAll('.cmpbar').forEach(row => {
    const m = row.querySelector('.mname'); if (!m) return; const mp = m.textContent.trim(), a = me.mapRec[mp], b = op.mapRec[mp];
    if (a && b) m.innerHTML = `${mp}<br><small class="${pct(a.w, a.l) >= pct(b.w, b.l) ? 'green' : 'red'}">${pct(a.w, a.l)}% x ${pct(b.w, b.l)}%</small>`;
  });
  const anal = document.querySelector('.analyst');
  if (anal) anal.insertAdjacentHTML('afterend', `<button class="btn sm" style="margin:10px 0" onclick="openScout('${L.fx.id}')">${ic('target', 'sm')} Scouting completo</button>`);
  const tiles = document.querySelectorAll('.opt-tiles')[0];
  if (tiles) tiles.parentElement.insertAdjacentHTML('afterbegin', `<div class="eyebrow" style="margin-bottom:8px">Plano inicial</div>
    <label class="input-lbl">Ataque</label><select style="width:100%;margin-bottom:8px" onchange="UI.live.plan.atk=this.value">${Object.entries(ATK_PLANS).map(([k, v]) => `<option value="${k}" ${L.plan.atk === k ? 'selected' : ''}>${v.nome}</option>`).join('')}</select>
    <label class="input-lbl">Defesa</label><select style="width:100%;margin-bottom:14px" onchange="UI.live.plan.def=this.value">${Object.entries(DEF_PLANS).map(([k, v]) => `<option value="${k}" ${L.plan.def === k ? 'selected' : ''}>${v.nome}</option>`).join('')}</select>`);
};
// painel: botão de scouting no card da próxima partida
const _painelIGL = SCREENS.painel;
SCREENS.painel = function () {
  const html = _painelIGL(), mf = S.week <= SEASON_WEEKS ? myFixture() : null;
  if (!mf || mf.res) return html;
  return html.replace('<button class="btn" onclick="goTab(\'elenco\')">Escalação</button>', `<button class="btn" onclick="openScout('${mf.id}')">Scouting</button>`);
};
