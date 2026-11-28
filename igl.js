// =====================================================================
//  SISTEMA DE PARTIDA DO IGL
//  - Scouting: win rate por mapa e tendências de cada time
//  - Planos da pausa tática (ataque x defesa, pedra-papel-tesoura)
//  - Decisões a cada round: spot, bomb, setup da defesa, economia
//    e pedidos dos jogadores (lurk solo, entry sem flash)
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
const RECON = { sova: 'flecha de reconhecimento', fade: 'Assombração', skye: 'pássaro guia', kayo: 'faca ZERO/point', gekko: 'Wingman', tejo: 'drone', cypher: 'câmera', breach: 'Falha Sísmica' };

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
    <p class="q" style="margin:0">${sd.antiLurk >= 64 ? `⚠️ <b>Muito bons em trocas 1v1 e caçando lurker solo.</b> Deixar alguém lurkar sozinho contra eles é arriscado.` : sd.antiLurk <= 55 ? `✅ <b>Deixam o flanco aberto.</b> Lurk solo tende a funcionar contra eles.` : 'Defendem o flanco de forma normal.'}</p>
    <p class="q">⭐ Jogador para marcar: <b>${esc(sd.star ? sd.star.nick : '-')}</b>${sd.igl ? ` · IGL: <b>${esc(sd.igl.nick)}</b>` : ''}. Estilo geral: <b>${STYLE_NAME[op.tend]}</b>.</p>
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

// ---------------- decisões do round ----------------
function makeDecision(L) {
  const sim = L.sim, me = L.meIsA ? 0 : 1, atk = sim.atk() === me, op = T(L.op), side = sim.side[me];
  const d = { atk, steps: [] };
  if (atk) {
    const pl = L.oppPlan.def, sd = op.stackSide[sim.map] || 'A';
    const W = { default: 3, stackA: 1, stackB: 1, aggro: 1, retake: 1 };
    if (pl === 'stack') { W['stack' + sd] += 5; W['stack' + (sd === 'A' ? 'B' : 'A')] += 2; }
    if (pl === 'agressivo') W.aggro += 5;
    if (pl === 'retake') W.retake += 5;
    if (pl === 'padrao' || pl === 'crossfire') W.default += 4;
    d.opp = pickW(W);
    const rec = side.players.map((p, j) => ({ p, ag: sim.comp[me][j] })).find(x => RECON[x.ag]);
    if (rec) { d.rec = rec; d.steps.push({ id: 'spot', q: `${rec.p.nick} tem ${RECON[rec.ag]} (${agentName(rec.ag)}). Onde usar?`, opts: [['A', 'Info no A'], ['B', 'Info no B'], ['none', 'Guardar']] }); }
    d.steps.push({ id: 'site', q: 'Para onde vamos?', opts: [['A', 'Executar A'], ['B', 'Executar B'], ['mid', 'Split pelo Mid'], ['slow', 'Lento, decidir no fim']] });
  } else {
    const pl = L.oppPlan.atk, W = { rushA: 1, rushB: 1, default: 2, split: 1, fakeA: 0.6, fakeB: 0.6 };
    if (pl === 'rapido') { W.rushA += 3; W.rushB += 3; }
    if (pl === 'lento' || pl === 'dupla' || pl === 'lurk') W.default += 4;
    if (pl === 'split') W.split += 4;
    if (pl === 'fake') { W.fakeA += 3; W.fakeB += 3; }
    d.opp = pickW(W);
    d.steps.push({ id: 'setup', q: 'Como vamos defender este round?', opts: [['default', 'Padrão 2-1-2'], ['stackA', 'Stack A'], ['stackB', 'Stack B'], ['aggro', 'Agressivo: buscar info'], ['retake', 'Ceder e retake']] });
  }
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
const ATK_T = { A: { default: 0, stackA: -18, stackB: 16, aggro: 4, retake: -4 }, B: { default: 0, stackA: 16, stackB: -18, aggro: 4, retake: -4 }, mid: { default: 5, stackA: 4, stackB: 4, aggro: -6, retake: -6 }, slow: { default: 0, stackA: 6, stackB: 6, aggro: 8, retake: 2 } };
const DEF_T = {
  default: { rushA: -2, rushB: -2, default: 0, split: -2, fakeA: 0, fakeB: 0 },
  stackA: { rushA: 16, rushB: -18, default: -4, split: -6, fakeA: -16, fakeB: 10 },
  stackB: { rushA: -18, rushB: 16, default: -4, split: -6, fakeA: 10, fakeB: -16 },
  aggro: { rushA: -8, rushB: -8, default: 12, split: 4, fakeA: 4, fakeB: 4 },
  retake: { rushA: 4, rushB: 4, default: -6, split: 6, fakeA: 6, fakeB: 6 },
};
// peso das calls do round (calibrado: leitura certa ≈ 70-80% dos rounds, errada ≈ 25%)
const CALL_W = 1.45;
for (const tb of [ATK_T, DEF_T]) for (const k in tb) for (const s in tb[k]) tb[k][s] = Math.round(tb[k][s] * CALL_W);
const SETUP_TXT = { default: 'defesa padrão espalhada', stackA: 'stack no A', stackB: 'stack no B', aggro: 'defesa agressiva buscando info', retake: 'jogando de retake', rushA: 'rush no A', rushB: 'rush no B', split: 'split pelos dois lados', fakeA: 'fake no A e entrada no B', fakeB: 'fake no B e entrada no A' };
const onSite = (setup, s) => ({ default: 2, aggro: 1, retake: 1, stackA: s === 'A' ? 4 : 0, stackB: s === 'B' ? 4 : 0 }[setup]);

function applyDecision(L, d, ch) {
  const sim = L.sim, me = L.meIsA ? 0 : 1, op = T(L.op), lines = [], igl = getStarters(myTeam()).find(p => p.id === myTeam().igl);
  const voz = igl ? igl.nick + ' (IGL)' : 'Você (IGL)';
  let mod = 0;
  if (d.atk) {
    if (ch.spot && ch.spot !== 'none' && d.rec) {
      const real = onSite(d.opp, ch.spot), dodge = real > 0 && Math.random() < 0.2 + (((op.coll && op.coll.padroes) || 60) - 60) * 0.01, seen = dodge ? 0 : real;
      lines.push(seen >= 3 ? `${d.rec.p.nick} solta ${RECON[d.rec.ag]} no ${ch.spot}: <b>${seen} inimigos!</b> Parece stack no ${ch.spot}.` : seen > 0 ? `${RECON[d.rec.ag]} do ${d.rec.p.nick} no ${ch.spot} pega <b>${seen}</b>.` : `${RECON[d.rec.ag]} do ${d.rec.p.nick} no ${ch.spot}: <b>não spotou ninguém.</b>`);
      if (dodge) L.igl.dodged = true;
      if (ch.site === ch.spot && seen === real && real <= 1) mod += 4;   // utilitária limpou o bomb certo
    }
    mod += ATK_T[ch.site][d.opp];
    lines.push(`"${{ A: 'Vamos A, todo mundo junto!', B: 'B, B, B! Execução no B!', mid: 'Divide pelo mid, pressão nos dois lados.', slow: 'Calma, joga lento, decido no fim.' }[ch.site]}"`);
  } else {
    mod += DEF_T[ch.setup][d.opp];
    lines.push(`"${{ default: 'Padrão, 2-1-2, olho na info.', stackA: 'Stack A, eles vão vir no A.', stackB: 'Stack B, confia.', aggro: 'Vamos buscar info, cada um com a sua.', retake: 'Cede e volta junto, guarda utilitária.' }[ch.setup]}"`);
  }
  if (ch.buy && ch.buy !== 'auto') { sim.buyOv[me] = ch.buy; lines.push(ch.buy === 'eco' ? 'Round de eco, salvando para o próximo.' : 'Force buy! Vamos arriscar.'); }
  if (d.ask && ch.ask === 'sim') {
    const al = antiLurk(op), bom = d.ask.tipo === 'lurk' ? al <= 58 || (al < 64 && Math.random() < 0.5) : (d.ask.tipo === 'entry' ? ((op.coll && op.coll.trade) || 60) < 60 || Math.random() < 0.45 : d.opp === 'default' || d.opp === 'split');
    const v = bom ? 8 : -8, j = d.ask.j;
    mod += v;
    sim.pconf[me][j] = clamp(sim.pconf[me][j] + (bom ? 2.5 : -2.5), -6, 6);
    d.askRes = bom;
    lines.push(bom ? `${d.ask.p.nick} sai sozinho... e encontra o espaço! Ganha confiança.` : `${d.ask.p.nick} sai sozinho... e a ${op.tag} estava esperando. Perde confiança.`);
  }
  sim.rmod = me === 0 ? [mod, 0] : [0, mod];
  d.mod = mod;
  for (const t of lines) L.feed.push({ c: voz, t, cls: 'igl' });
}
function revealAfterRound(L, d) {
  if (!d) return;
  const sim = L.sim, me = L.meIsA ? 0 : 1, h = sim.history[sim.history.length - 1]; if (!h) return;
  const won = h.winner === me;
  let t = `Leitura: a ${T(L.op).tag} veio com <b>${SETUP_TXT[d.opp]}</b>. `;
  if (L.igl.dodged) t += 'Eles tinham marotado o spot! ';
  t += d.mod >= 8 ? 'Call certeira.' : d.mod <= -8 ? 'A call não encaixou.' : 'Round equilibrado.';
  L.feed.push({ c: 'Análise', t, cls: won === d.mod >= 0 ? 'igl' : 'dim' });
  L.igl.dodged = false;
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
  if (!L.igl.ready && needDecision(L)) { L.igl.cur = makeDecision(L); L.igl.choice = {}; L.igl.wait = true; clearTimeout(L.timer); renderDecision(); return; }
  const d = L.igl.ready ? L.igl.lastD : null;
  L.igl.ready = false;
  aiTimeoutCheck(L);
  const before = L.sim.round;
  _tickIGL();
  if (L.sim && L.sim.round > before && d) { revealAfterRound(L, d); updateLive(L.sim.done); }
};
function chooseDec(id, v) { UI.live.igl.choice[id] = v; renderDecision(); }
function confirmDecision() {
  const L = UI.live, d = L.igl.cur, ch = L.igl.choice;
  if (d.steps.some(s => !ch[s.id])) { toast('Escolha todas as opções do round'); return; }
  applyDecision(L, d, ch);
  L.igl.lastD = d; L.igl.cur = null; L.igl.wait = false; L.igl.ready = true;
  renderDecision(); updateLive(false);
  L.paused = false; tickLive();
}
function autoDecision() {   // deixa o IGL do time decidir sozinho
  const L = UI.live, d = L.igl.cur; if (!d) return;
  for (const s of d.steps) if (!L.igl.choice[s.id]) L.igl.choice[s.id] = s.id === 'site' ? pick(['A', 'B', 'mid', 'slow']) : s.id === 'setup' ? pick(['default', 'default', 'stackA', 'stackB', 'retake']) : s.id === 'spot' ? pick(['A', 'B']) : s.id === 'buy' ? 'auto' : 'nao';
  confirmDecision();
}
function renderDecision() {
  const el = document.getElementById('decision'); if (!el) return;
  const L = UI.live; if (!L || !L.igl || !L.igl.cur) { el.innerHTML = ''; el.className = ''; return; }
  const d = L.igl.cur, ch = L.igl.choice, op = T(L.op), sd = scoutData(op);
  const dica = d.atk ? `Scouting: a ${op.tag} defende ${DEF_PLANS[L.oppPlan.def] && Object.entries(sd.def).sort((a, b) => b[1] - a[1])[0] ? DEF_PLANS[Object.entries(sd.def).sort((a, b) => b[1] - a[1])[0][0]].nome.toLowerCase() : ''} com frequência e costuma stackar o ${op.stackSide[L.sim.map]} em ${L.sim.map}.` : `Scouting: no ataque, a ${op.tag} prefere ${ATK_PLANS[Object.entries(sd.atk).sort((a, b) => b[1] - a[1])[0][0]].nome.toLowerCase()}.`;
  el.className = 'decision show';
  el.innerHTML = `<div class="between"><div><div class="eyebrow">Round ${L.sim.round + 1} · ${d.atk ? '⚔ Ataque' : '🛡 Defesa'} · decisão do IGL</div><div class="hint" style="margin-top:4px">${esc(dica)}</div></div>
    <div class="row"><button class="btn sm ghost" onclick="autoDecision()">IGL decide</button><button class="btn acc" onclick="confirmDecision()">Jogar round ${ic('play', 'sm')}</button></div></div>
    ${d.steps.map(s => `<div class="dstep"><p>${esc(s.q)}</p><div class="seg">${s.opts.map(([v, n]) => `<button class="${ch[s.id] === v ? 'on' : ''}" onclick="chooseDec('${s.id}','${v}')">${n}</button>`).join('')}</div></div>`).join('')}`;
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
  el.innerHTML = `<span class="lbl">Plano</span><span class="pill">⚔ ${ATK_PLANS[L.igl.plan.atk].nome}</span><span class="pill">🛡 ${DEF_PLANS[L.igl.plan.def].nome}</span>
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
