// =====================================================================
//  CARREIRA: bootcamp, solo queue, patrocínios, expandir marca,
//  empréstimo e eventos com decisão (inspirado em BrasLOL e Brasfoot)
// =====================================================================

// ---------------- bootcamp ----------------
const BOOTCAMPS = {
  kr: { nome: 'Seul, Coreia', custo: 260, foco: ['execucao', 'padroes', 'trade'], ganho: 4, prof: 4, chem: 6, jet: 18, desc: 'Scrims contra os times do Pacífico. Disciplina e execução.' },
  eu: { nome: 'Berlim, Alemanha', custo: 220, foco: ['adaptacao', 'comunicacao', 'retake'], ganho: 3.5, prof: 3, chem: 6, jet: 14, desc: 'Times táticos da EMEA. Leitura de jogo e adaptação.' },
  us: { nome: 'Los Angeles, EUA', custo: 200, foco: ['vantagem', 'posplant', 'antieco'], ganho: 3.5, prof: 3, chem: 5, jet: 12, desc: 'Gaming houses das Américas. Fechar rounds.' },
  br: { nome: 'São Paulo, Brasil', custo: 70, foco: ['desvantagem', 'trade'], ganho: 2.2, prof: 2, chem: 8, jet: 0, desc: 'Barato e sem jet lag. Foco em entrosamento.' },
};
function bootcampDisponivel() { const k = typeof phaseKey === 'function' ? phaseKey(S.week) : ''; return !S.bootcamp || S.bootcamp.s !== S.season || S.bootcamp.fase !== k; }
function fazerBootcamp(id) {
  const b = BOOTCAMPS[id], me = myTeam();
  if (!bootcampDisponivel()) { toast('Já houve um bootcamp nesta fase'); return; }
  if (me.cash < b.custo) { toast('Caixa insuficiente'); return; }
  addCash(me, -b.custo, `Bootcamp em ${b.nome}`);
  for (const f of b.foco) me.coll[f] = clamp(me.coll[f] + b.ganho * (me.coll[f] > 80 ? 0.5 : 1), 0, 95);
  for (const m of S.pool) me.prof[m] = clamp(me.prof[m] + b.prof, 0, 95);
  if (me.chem !== undefined) me.chem = clamp(me.chem + b.chem, 0, 100);
  me.roster.map(P).forEach(p => { p.morale = clamp(p.morale + 5, 0, 100); p.fatigue = clamp(p.fatigue + b.jet, 0, 100); });
  const sw = scrimWeek(); sw.used = SCRIM_SESSIONS;
  S.bootcamp = { s: S.season, fase: phaseKey(S.week), id };
  news(`✈️ ${me.name} faz bootcamp em ${b.nome} para se preparar.${b.jet ? ' O jet lag pode pesar nos primeiros dias.' : ''}`, 'hot');
  if (typeof tweet === 'function') tweet(pick(['coreano', 'mercado', 'nyang']), `A ${me.tag} tá em bootcamp em ${b.nome}! Vão voltar outro time 👀`, 'hot');
  save(); render();
}

// ---------------- solo queue ----------------
const RANKS = [['Ferro', 0], ['Bronze', 300], ['Prata', 600], ['Ouro', 900], ['Platina', 1200], ['Diamante', 1500], ['Ascendente', 1800], ['Imortal', 2100], ['Radiante', 2600]];
const rankOf = rr => { let r = RANKS[0][0]; for (const [n, v] of RANKS) if (rr >= v) r = n; return r; };
function initRR(p) { const R = srand(hash(p.nick + 'rr')); p.rr = Math.round(1900 + (ovr(p) - 65) * 45 + R() * 350); }
function soloqWeek() {
  for (const p of Object.values(S.players)) {
    if (p.rr === undefined) initRR(p);
    if (p.team === S.man.team && p.soloq) { p.rr += Math.round(20 + Math.random() * 70 + (ovr(p) - 70) * 2); p.aim += 0.15; p.form = clamp(p.form + 0.4, -4, 4); p.fatigue = clamp(p.fatigue + 4, 0, 100); }
    else p.rr += Math.round((Math.random() - 0.45) * 50);
    p.rr = Math.max(0, p.rr);
  }
  for (const q of S.soloqTal || []) q.rr += Math.round((Math.random() - 0.3) * 60);
  if (!S.soloqTal || S.soloqTal.length < 6) gerarTalentos();
}
function gerarTalentos() {
  S.soloqTal = S.soloqTal || [];
  while (S.soloqTal.length < 6) {
    S.acadSeq = (S.acadSeq || 0) + 1;
    const R = srand(hash('soloq' + S.season + S.acadSeq + S.week));
    const role = ['Duelista', 'Iniciador', 'Controlador', 'Sentinela'][Math.floor(R() * 4)];
    const pool = AGENTS[role].slice().sort(() => R() - 0.5), base = 58 + R() * 10, pot = 4 + Math.floor(R() * 7);
    const p = { id: 'q' + S.acadSeq, nick: genNick(R), team: null, age: 17 + Math.floor(R() * 5), role, agents: pool.slice(0, 2), aim: base + 3 + R() * 4, util: base - 2 + R() * 4, clutch: base + R() * 4, lider: 25 + R() * 30, pot, cap: base + pot + 2, morale: 70, form: 1, fatigue: 0, contract: 2, ss: emptyStats(), car: emptyStats(), src: { r: 0, acs: 200 }, titles: [], rr: 2650 + Math.round(R() * 500), soloqTalent: true };
    if (typeof initMastery === 'function') initMastery(p); if (typeof assignStyle === 'function') assignStyle(p); if (typeof assignPersona === 'function') assignPersona(p);
    S.soloqTal.push(p);
  }
}
function profissionalizar(qid) {
  const me = myTeam(), i = (S.soloqTal || []).findIndex(q => q.id === qid); if (i < 0) return;
  if (me.roster.length >= 7) { toast('Elenco cheio (máx. 7)'); return; }
  const p = S.soloqTal.splice(i, 1)[0];
  p.id = 'p' + (S.nid++); p.team = me.id; delete p.soloqTalent; p.sal = baseSalary(p, tierOf(me)); p.contract = 2;
  S.players[p.id] = p; me.roster.push(p.id); fixStarters(me);
  news(`🎮 ${me.name} profissionaliza ${p.nick}, ${rankOf(p.rr)} da solo queue (${p.rr} RR).`, 'hot');
  if (typeof tweet === 'function') tweet('sacy', `O ${p.nick} saiu da ranqueada direto pra ${me.tag}. Já via ele no topo do Radiante 🔥`, 'hot');
  gerarTalentos(); save(); render();
}
function toggleSoloq(pid) { const p = P(pid); p.soloq = !p.soloq; save(); render(); }

// ---------------- patrocínios ----------------
const MARCAS = ['Voltz Energy', 'Nexa Telecom', 'PixelSeat Cadeiras', 'ByteBurger', 'Orbe Bank', 'TurboNet Fibra', 'Kairo Periféricos', 'Hydra Headsets', 'Lumen Monitores', 'Raio Delivery', 'Atlas Seguros', 'Neon Fit'];
function gerarProposta() {
  const me = myTeam(), R = Math.random;
  const marca = pick(MARCAS.filter(m => !(S.spons || []).some(s => s.marca === m)));
  const semanal = Math.round(4 + me.fans * 0.0015 * (0.7 + R() * 0.6) + (tierOf(me) === 1 ? 6 : 0));
  return { id: 'sp' + Date.now() + Math.floor(R() * 999), marca, semanal, porVitoria: Math.round(3 + R() * 10), porTitulo: Math.round(40 + R() * 120), fim: S.season };
}
function sponsorWeek() {
  const me = myTeam();
  for (const s of S.spons || []) addCash(me, s.semanal, `Patrocínio ${s.marca}`);
  S.spons = (S.spons || []).filter(s => s.fim >= S.season);
  if (S.week % 3 === 0 && Math.random() < 0.65) {
    S.spOffers = [gerarProposta(), ...(S.spOffers || [])].slice(0, 3);
    S.inbox.unshift({ id: 'm' + Date.now() + Math.random(), s: S.season, w: S.week, exp: S.week + 3, kind: 'info', t: `💼 ${S.spOffers[0].marca} quer patrocinar a ${me.tag}. Veja a proposta em Finanças.` });
  }
}
function aceitarPatrocinio(id, substitui) {
  const o = (S.spOffers || []).find(x => x.id === id); if (!o) return;
  S.spons = S.spons || [];
  if (S.spons.length >= 3) { if (!substitui) { toast('Máximo de 3 patrocínios: escolha um para substituir'); return; } S.spons = S.spons.filter(s => s.id !== substitui); }
  S.spons.push(o); S.spOffers = S.spOffers.filter(x => x.id !== id);
  news(`💼 ${myTeam().name} fecha patrocínio com a ${o.marca}.`, 'money'); save(); render();
}
function recusarPatrocinio(id) { S.spOffers = (S.spOffers || []).filter(x => x.id !== id); render(); }

// ---------------- expandir marca e empréstimo ----------------
const CAMPANHAS = [
  { id: 'redes', nome: 'Campanha nas redes', custo: 40, fans: 0.03, desc: 'Conteúdo e anúncios. Fãs +3%.' },
  { id: 'evento', nome: 'Evento com a torcida', custo: 120, fans: 0.07, moral: 3, desc: 'Encontro presencial. Fãs +7% e moral +3.' },
  { id: 'nacional', nome: 'Campanha nacional', custo: 350, fans: 0.15, desc: 'TV e outdoors. Fãs +15%, atrai patrocinadores.' },
];
function expandirMarca(id) {
  const c = CAMPANHAS.find(x => x.id === id), me = myTeam();
  if (S.marcaCd && S.marcaCd.s === S.season && S.week < S.marcaCd.w) { toast(`Próxima campanha na semana ${S.marcaCd.w}`); return; }
  if (me.cash < c.custo) { toast('Caixa insuficiente'); return; }
  addCash(me, -c.custo, c.nome);
  me.fans = Math.round(me.fans * (1 + c.fans));
  if (c.moral) me.roster.map(P).forEach(p => p.morale = clamp(p.morale + c.moral, 0, 100));
  if (c.id === 'nacional') { S.spOffers = [gerarProposta(), ...(S.spOffers || [])].slice(0, 3); }
  S.marcaCd = { s: S.season, w: S.week + 4 };
  news(`📣 ${me.name}: ${c.nome}. A torcida cresce para ${me.fans}k.`, 'money');
  closeModal(); save(); render();
}
const EMPRESTIMOS = [{ v: 300, sem: 15 }, { v: 800, sem: 25 }, { v: 1500, sem: 36 }];
function pegarEmprestimo(i) {
  const e = EMPRESTIMOS[i], me = myTeam();
  if (S.loan && S.loan.rest > 0) { toast('Já existe um empréstimo ativo'); return; }
  const total = Math.round(e.v * 1.12);
  S.loan = { v: e.v, total, parcela: Math.ceil(total / e.sem), rest: total };
  addCash(me, e.v, 'Empréstimo bancário');
  S.man.conf = clamp(S.man.conf - (e.v >= 800 ? 6 : 3), 0, 100);
  news(`🏦 ${me.name} pega empréstimo de ${money(e.v)} (${S.loan.parcela}k por semana).`, 'money');
  closeModal(); save(); render();
}
function loanWeek() {
  if (!S.loan || S.loan.rest <= 0) return;
  const p = Math.min(S.loan.parcela, S.loan.rest);
  addCash(myTeam(), -p, 'Parcela do empréstimo'); S.loan.rest -= p;
  if (S.loan.rest <= 0) news('🏦 Empréstimo quitado!', 'money');
}
function openMarca() {
  const cd = S.marcaCd && S.marcaCd.s === S.season && S.week < S.marcaCd.w;
  modal(`${mhead('Expandir marca', `${myTeam().fans}k fãs`)}<div class="mbody">${cd ? `<p class="hint">Próxima campanha disponível na semana ${S.marcaCd.w}.</p>` : ''}${CAMPANHAS.map(c => `<div class="opt" style="margin:8px 0" onclick="expandirMarca('${c.id}')"><b>${c.nome} · ${money(c.custo)}</b><small>${c.desc}</small></div>`).join('')}</div>`, true);
}
function openEmprestimo() {
  const at = S.loan && S.loan.rest > 0;
  modal(`${mhead('Empréstimo bancário', 'juros de 12% no total')}<div class="mbody">${at ? `<p>Empréstimo ativo: faltam <b>${money(S.loan.rest)}</b> (parcela de ${money(S.loan.parcela)} por semana).</p>` : EMPRESTIMOS.map((e, i) => `<div class="opt" style="margin:8px 0" onclick="pegarEmprestimo(${i})"><b>${money(e.v)}</b><small>Devolve ${money(Math.round(e.v * 1.12))} em ${e.sem} semanas (${money(Math.ceil(e.v * 1.12 / e.sem))} por semana). A diretoria não gosta: confiança -${e.v >= 800 ? 6 : 3}%.</small></div>`).join('')}</div>`, true);
}

// ---------------- eventos com decisão ----------------
const EVENTOS = [
  { id: 'live', txt: '{p} quer fazer live até de madrugada depois dos treinos. Diz que ajuda a marca dele.', ops: [['Liberar', { fans: 0.01, pm: 6, pf: 12 }], ['Só no fim de semana', { fans: 0.005, pm: 2, pf: 5 }], ['Proibir', { pm: -6 }]] },
  { id: 'fas', txt: 'Convite para um encontro com a torcida num shopping de São Paulo.', ops: [['Ir com o time todo', { fans: 0.03, cash: 20, tf: 8 }], ['Mandar só dois jogadores', { fans: 0.01, cash: 8 }], ['Recusar', { karma: -2 }]] },
  { id: 'doc', txt: 'Uma produtora quer gravar um documentário nos bastidores do time.', ops: [['Aceitar', { cash: 60, fans: 0.04, chem: -3 }], ['Recusar', {}]] },
  { id: 'treta', txt: '{p} se envolveu numa discussão feia no Twitter com a torcida rival.', ops: [['Defender publicamente', { karma: -3, pm: 8, fans: -0.01 }], ['Multar o jogador', { pm: -10, karma: 3 }], ['Ignorar', { pm: -2, fans: -0.005 }]] },
  { id: 'retiro', txt: 'O psicólogo esportivo sugere um retiro de 2 dias para o elenco.', ops: [['Fazer o retiro (US$ 40k)', { cash: -40, tf: -20, tm: 6, chem: 4 }], ['Agora não', {}]] },
  { id: 'saudade', txt: '{p} está com saudade de casa e pediu uns dias de folga.', ops: [['Liberar', { pf: -30, pm: 10 }], ['Pedir para segurar até o fim da fase', { pm: -8 }]] },
  { id: 'aposta', txt: 'Um site de apostas oferece US$ 150k de patrocínio master, mas a torcida não gosta.', ops: [['Aceitar', { cash: 150, karma: -8, fans: -0.02 }], ['Recusar', { karma: 3 }]] },
  { id: 'cria', txt: 'Uma escola da periferia convida o time para uma palestra com os alunos.', ops: [['Aceitar', { karma: 5, fans: 0.01, tf: 3 }], ['Recusar', { karma: -1 }]] },
];
function eventoWeek() {
  S.eventos = S.eventos || [];
  // prazo vencido: vale a última opção
  for (const e of S.eventos.filter(x => !x.feito && (x.s < S.season || x.ate < S.week))) resolverEvento(e.id, e.ops.length - 1, true);
  if (Math.random() > 0.3) return;
  const def = pick(EVENTOS), p = pick(myTeam().roster.map(P));
  const e = { id: 'ev' + Date.now(), tipo: def.id, txt: def.txt.replace('{p}', p.nick), pid: p.id, ops: def.ops, s: S.season, w: S.week, ate: S.week + 2, feito: false };
  S.eventos.unshift(e); S.eventos = S.eventos.slice(0, 30);
  S.inbox.unshift({ id: 'm' + Date.now() + Math.random(), s: S.season, w: S.week, exp: S.week + 2, kind: 'evento', ev: e.id, t: `📌 Decisão pendente: ${e.txt}` });
}
function resolverEvento(id, i, auto) {
  const e = (S.eventos || []).find(x => x.id === id); if (!e || e.feito) return;
  const [nome, fx] = e.ops[i], me = myTeam(), p = P(e.pid);
  if (fx.cash) addCash(me, fx.cash, `Evento: ${nome}`);
  if (fx.fans) me.fans = Math.round(me.fans * (1 + fx.fans));
  if (fx.karma && typeof addKarma === 'function') addKarma(fx.karma);
  if (fx.chem && me.chem !== undefined) me.chem = clamp(me.chem + fx.chem, 0, 100);
  if (p && p.team === me.id) { if (fx.pm) p.morale = clamp(p.morale + fx.pm, 0, 100); if (fx.pf) p.fatigue = clamp(p.fatigue + fx.pf, 0, 100); }
  me.roster.map(P).forEach(q => { if (fx.tf) q.fatigue = clamp(q.fatigue + fx.tf, 0, 100); if (fx.tm) q.morale = clamp(q.morale + fx.tm, 0, 100); });
  e.feito = true; e.escolha = nome; e.auto = !!auto;
  S.inbox = S.inbox.filter(m => m.ev !== id);
  if (!auto) { closeModal(); toast(`Decisão: ${nome}`); }
  save(); if (!auto) render();
}
function openEvento(id) {
  const e = (S.eventos || []).find(x => x.id === id); if (!e) return;
  const ef = fx => Object.entries(fx).map(([k, v]) => ({ cash: `caixa ${v > 0 ? '+' : ''}${v}k`, fans: `fãs ${v > 0 ? '+' : ''}${Math.round(v * 100)}%`, karma: `karma ${v > 0 ? '+' : ''}${v}`, chem: `química ${v > 0 ? '+' : ''}${v}`, pm: `moral dele ${v > 0 ? '+' : ''}${v}`, pf: `cansaço dele ${v > 0 ? '+' : ''}${v}`, tf: `cansaço do time ${v > 0 ? '+' : ''}${v}`, tm: `moral do time +${v}` }[k])).join(' · ') || 'sem efeito';
  modal(`${mhead('Decisão', `responda até a semana ${e.ate}`)}<div class="mbody"><p class="pressq">${esc(e.txt)}</p>${e.ops.map(([n, fx], i) => `<div class="opt" style="margin:8px 0" onclick="resolverEvento('${e.id}',${i})"><b>${n}</b><small>${ef(fx)}</small></div>`).join('')}<p class="hint">Se não responder, vale a última opção.</p></div>`, true);
}

// ---------------- integrações ----------------
const _weekEndExtras = weekEnd;
weekEnd = function () { _weekEndExtras(); soloqWeek(); sponsorWeek(); loanWeek(); eventoWeek(); };
const _finishExtras = finishSeries;
finishSeries = function (fx) {
  const out = _finishExtras(fx), me = S.man.team;
  if (fx.res && fx.res.winner === me) for (const s of S.spons || []) addCash(myTeam(), s.porVitoria, `Bônus por vitória (${s.marca})`);
  if (fx.final && fx.res && fx.res.winner === me) for (const s of S.spons || []) addCash(myTeam(), s.porTitulo, `Bônus por título (${s.marca})`);
  return out;
};
openInbox = function () {
  modal(`${mhead('Caixa de entrada', S.inbox.length + ' mensagens')}<div class="mbody">${S.inbox.length ? S.inbox.map(m => {
    const p = m.pid ? P(m.pid) : null;
    const acts = m.kind === 'offer' ? `<button class="btn sm acc" onclick="acceptOffer('${m.id}');openInbox()">Aceitar</button><button class="btn sm" onclick="declineOffer('${m.id}');openInbox()">Recusar</button>`
      : m.kind === 'evento' ? `<button class="btn sm acc" onclick="openEvento('${m.ev}')">Decidir</button>`
        : `<button class="btn sm" onclick="declineOffer('${m.id}');openInbox()">OK</button>`;
    return `<div class="newsrow ${m.kind === 'offer' ? 'money' : 'hot'}" style="grid-template-columns:4px auto 1fr auto"><i></i>${p ? imgP(p, 'l') : `<span class="iconbtn">${ic('mail')}</span>`}<div><div style="font-weight:500">${esc(m.t)}</div><small>T${m.s} · SEMANA ${m.w}${m.exp ? ' · EXPIRA NA SEMANA ' + m.exp : ''}</small></div><div class="row">${acts}</div></div>`;
  }).join('') : '<div class="status-empty" style="min-height:160px">Nenhuma mensagem</div>'}</div>`, true);
};
const _migrateExtras = migrateSave;
migrateSave = function () { _migrateExtras(); for (const p of Object.values(S.players)) if (p.rr === undefined) initRR(p); if (!S.soloqTal) gerarTalentos(); };
const _newGameExtras = newGame;
newGame = function (name, teamId) { _newGameExtras(name, teamId); for (const p of Object.values(S.players)) initRR(p); gerarTalentos(); S.spOffers = [gerarProposta()]; save(); };

// ---------------- telas ----------------
if (typeof SCREENS !== 'undefined') {
  NAV.splice(NAV.findIndex(n => n[0] === 'scrims') + 1, 0, ['soloq', 'Solo Queue'], ['eventos', 'Eventos']);
  WIDE.soloq = 1; WIDE.eventos = 1;
  SCREENS.soloq = function () {
    const me = myTeam();
    const todos = Object.values(S.players).filter(p => p.team).concat(S.soloqTal || []);
    todos.forEach(p => { if (p.rr === undefined) initRR(p); });
    const top = todos.sort((a, b) => b.rr - a.rr).slice(0, 30);
    return `<div class="page-head"><div><div class="eyebrow">Ranqueada · Servidor Brasil</div><h1 class="h-xl">Solo Queue</h1></div></div>
    <div class="grid12">
      <section class="panel s5"><div class="ph"><h3>Seu elenco na ranqueada</h3><span class="meta">Grind: mira e forma sobem, mas cansa</span></div><div class="pb tight"><table class="tbl"><tr><th></th><th>Jogador</th><th>Elo</th><th class="r">RR</th><th class="r">Grind</th></tr>${me.roster.map(P).map(p => `<tr><td style="width:44px">${imgP(p, 's')}</td><td class="tm">${esc(p.nick)}</td><td>${rankOf(p.rr)}</td><td class="r num">${p.rr}</td><td class="r"><button class="btn sm ${p.soloq ? 'acc' : ''}" onclick="toggleSoloq('${p.id}')">${p.soloq ? 'Jogando' : 'Liberar'}</button></td></tr>`).join('')}</table></div></section>
      <section class="panel s7"><div class="ph"><h3>Talentos da ranqueada</h3><span class="meta">Profissionalize sem pagar transferência</span></div><div class="pb"><div class="acad">${(S.soloqTal || []).map(q => `<div class="acadc">${pcard(q, { mini: 1, color: '#5d6675', team: null })}<div><b>${esc(q.nick)}</b><small>${q.age} anos · ${(PLAYSTYLES[q.style] || {}).nome || q.role}</small><small class="gold">${rankOf(q.rr)} · ${q.rr} RR</small><button class="btn sm ${me.roster.length >= 7 ? 'off' : ''}" onclick="profissionalizar('${q.id}')">Profissionalizar</button></div></div>`).join('')}</div></div></section>
      <section class="panel s12"><div class="ph"><h3>Top 30 do Radiante</h3><span class="meta">Profissionais e anônimos</span></div><div class="pb tight"><table class="tbl"><tr><th>#</th><th></th><th>Jogador</th><th>Time</th><th>Elo</th><th class="r">RR</th></tr>${top.map((p, i) => `<tr class="${p.team === me.id ? 'me' : ''}"><td class="pos ${i < 3 ? 'q' : ''}">${i + 1}</td><td style="width:44px">${imgP(p, 's')}</td><td class="tm">${esc(p.nick)}</td><td>${p.team ? tName(p.team) : '<span class="tagx gold">Sem time</span>'}</td><td>${rankOf(p.rr)}</td><td class="r big">${p.rr}</td></tr>`).join('')}</table></div></section>
    </div>`;
  };
  SCREENS.eventos = function () {
    const ev = S.eventos || [];
    return `<div class="page-head"><div><div class="eyebrow">Bastidores</div><h1 class="h-xl">Eventos</h1></div></div>
    <section class="panel"><div class="ph"><h3>Decisões</h3><span class="meta">Novas situações aparecem ao avançar as semanas</span></div><div class="pb tight">${ev.length ? ev.map(e => `<div class="newsrow ${e.feito ? '' : 'hot'}"><i></i><div><div style="font-weight:500">${esc(e.txt)}</div>${e.feito ? `<small class="hint">Escolha: ${esc(e.escolha)}${e.auto ? ' (prazo vencido)' : ''}</small>` : `<small>Responda até a semana ${e.ate}</small>`}</div>${e.feito ? '<small></small>' : `<button class="btn sm acc" onclick="openEvento('${e.id}')">Decidir</button>`}</div>`).join('') : '<div class="status-empty" style="min-height:160px">Nada aconteceu ainda. Avance as semanas.</div>'}</div></section>`;
  };
  const _finExtras = SCREENS.financas;
  SCREENS.financas = function () {
    const html = _finExtras(), sp = S.spons || [], of = S.spOffers || [];
    const box = `<section class="panel s12"><div class="ph"><h3>Patrocínios</h3><span class="meta">Até 3 ativos · ${sp.length}/3</span></div><div class="pb"><div class="grid2g"><div><div class="eyebrow" style="margin-bottom:6px">Ativos</div>${sp.map(s => `<div class="schist"><b>${esc(s.marca)}</b><span class="hint">${money(s.semanal)}/semana · ${money(s.porVitoria)} por vitória · ${money(s.porTitulo)} por título</span></div>`).join('') || '<p class="hint">Nenhum patrocínio.</p>'}</div>
      <div><div class="eyebrow" style="margin-bottom:6px">Propostas</div>${of.map(o => `<div class="schist"><b>${esc(o.marca)}</b><span class="hint">${money(o.semanal)}/sem · ${money(o.porVitoria)}/vitória · ${money(o.porTitulo)}/título</span><span class="row">${sp.length < 3 ? `<button class="btn sm acc" onclick="aceitarPatrocinio('${o.id}')">Aceitar</button>` : `<select onchange="if(this.value)aceitarPatrocinio('${o.id}',this.value)"><option value="">Substituir...</option>${sp.map(s => `<option value="${s.id}">${esc(s.marca)}</option>`).join('')}</select>`}<button class="btn sm" onclick="recusarPatrocinio('${o.id}')">Recusar</button></span></div>`).join('') || '<p class="hint">Sem propostas. Vencer e ganhar fãs atrai marcas.</p>'}</div></div>
      <div class="row wrap" style="margin-top:14px"><button class="btn" onclick="openMarca()">Expandir marca</button><button class="btn" onclick="openEmprestimo()">Empréstimo${S.loan && S.loan.rest > 0 ? ` (faltam ${money(S.loan.rest)})` : ''}</button></div></div></section>`;
    return html.replace(/(<section class="panel s5"><div class="ph"><h3>Folha salarial)/, box + '$1');
  };
  // painel: botões como no BrasLOL
  const _painelExtras = SCREENS.painel;
  SCREENS.painel = function () {
    return _painelExtras().replace(`<button class="btn sm" onclick="goTab('mercado')">Ir ao mercado</button>`, `<button class="btn sm" onclick="openMarca()">Expandir marca</button><button class="btn sm" onclick="openEmprestimo()">Empréstimo</button>`);
  };
  // bootcamp dentro da aba Scrims
  const _scrimsExtras = SCREENS.scrims;
  SCREENS.scrims = function () {
    const ok = bootcampDisponivel(), me = myTeam();
    const box = `<section class="panel s12"><div class="ph"><h3>Bootcamp</h3><span class="meta">${ok ? 'Um por fase · substitui as scrims da semana' : 'Já usado nesta fase'}</span></div><div class="pb"><div class="opt-tiles" style="grid-template-columns:repeat(4,1fr)">${Object.entries(BOOTCAMPS).map(([k, b]) => `<div class="opt ${ok && me.cash >= b.custo ? '' : 'locked'}" onclick="fazerBootcamp('${k}')"><b>${b.nome} · ${money(b.custo)}</b><small>${b.desc}<br>${b.foco.map(f => COLL[f].nome).join(', ')} +${b.ganho} · mapas +${b.prof} · química +${b.chem}${b.jet ? ` · jet lag (cansaço +${b.jet})` : ''}</small></div>`).join('')}</div></div></section>`;
    return _scrimsExtras().replace(/(<section class="panel s12"><div class="ph"><h3>Histórico de scrims)/, box + '$1');
  };
}
