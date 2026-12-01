// =====================================================================
//  TWITTER VIVO — perfis reais da cena BR reagindo ao que acontece
//  na sua carreira (resultados, clutches, scrims, mercado, perfil do técnico).
//  @ e foto de cada perfil podem ser editados em Config.
// =====================================================================
const SOCIAL_PROFILES = [
  { id: 'spacca', n: 'spacca', h: 'spacca', tipo: 'narrador', verif: 1 },
  { id: 'nyang', n: 'Nyang', h: 'nyang', tipo: 'analista', verif: 1 },
  { id: 'xrm', n: 'xrm', h: 'xrm', tipo: 'narrador', verif: 1 },
  { id: 'tonello', n: 'Tonello', h: 'tonello', tipo: 'analista', verif: 1 },
  { id: 'tayhuhu', n: 'tayhuhu', h: 'tayhuhu', tipo: 'analista', verif: 1 },
  { id: 'mwzera', n: 'mwzera', h: 'mwzera', tipo: 'jogador', verif: 1 },
  { id: 'coreano', n: 'Coreano', h: 'coreano', tipo: 'streamer', verif: 1 },
  { id: 'lula', n: 'Lula Molusco', h: 'lulamolusco', tipo: 'streamer', verif: 1 },
  { id: 'gaules', n: 'Gaules', h: 'gaules', tipo: 'streamer', verif: 1 },
  { id: 'sacy', n: 'Sacy', h: 'sacy', tipo: 'streamer', verif: 1 },
  { id: 'mercado', n: 'Mercado VCT', h: 'mercadovct', tipo: 'rumores', verif: 0 },
];
const profiles = () => SOCIAL_PROFILES.map(p => ({ ...p, ...((CFG.social || {})[p.id] || {}) }));
const prof = id => profiles().find(p => p.id === id);
const byTipo = tipo => profiles().filter(p => p.tipo === tipo);

// ---------------- postar ----------------
function tweet(autor, texto, k = '') {
  S.tweets = S.tweets || [];
  S.tweetSeq = (S.tweetSeq || 0) + 1;
  const h = hash(texto + S.tweetSeq);
  const hype = k === 'hot' ? 3 : k === 'money' ? 1.5 : 1;
  S.tweets.unshift({ s: S.season, w: S.week, seq: S.tweetSeq, a: autor, t: texto, k, c: Math.round((60 + h % 500) * hype), r: Math.round((150 + (h >> 4) % 1800) * hype), l: Math.round(((h >> 7) % 70 + 8) * hype) / 10 });
  if (S.tweets.length > 160) S.tweets.length = 160;
}
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
function postFrom(tipo, frases, vars, k) { const a = pick(byTipo(tipo)) || pick(profiles()); tweet(a.id, fill(pick(frases), vars), k); }

// ---------------- frases ----------------
const FR = {
  vitoria: {
    narrador: ['QUE VITÓRIA DA {tag}! {placar} em cima da {adv}, e o {mvp} jogou MUITO ({acs} de ACS)!', 'A {tag} passa pela {adv}: {placar}. Que noite do {mvp}!', 'VAMOOOO! {tag} {placar} {adv}. O {mvp} hoje tava em outro patamar.'],
    analista: ['{tag} {placar} {adv}. Gostei muito da leitura de mid-round, o {tecnico} preparou bem esse jogo.', 'Vitória sólida da {tag}. {mvp} com {acs} de ACS, mas o mérito foi do coletivo: trade e utilitária no tempo certo.', 'A {tag} venceu a {adv} jogando o que treinou. Isso é trabalho de semana, não é sorte.'],
    streamer: ['A {tag} tá jogando bonito demais, chat. {placar} na {adv} 😮‍💨', 'Assisti a {tag} x {adv} na live e o {mvp} tá MALUCO', 'não sei vcs mas a {tag} tá pronta pra brigar por título'],
    jogador: ['gg {adv}. {tag} jogou bem demais hoje, respeito', 'o {mvp} tá jogando o fino, absurdo'],
  },
  derrota: {
    narrador: ['A {adv} vence a {tag} por {placar}. Faltou fechar os rounds de conversão.', 'Derrota dura da {tag}: {placar} para a {adv}.'],
    analista: ['{tag} perdeu {placar} pra {adv}. A economia quebrou nos momentos-chave, precisa ajustar.', 'A {adv} leu melhor o jogo. A {tag} precisa voltar pro estudo e repensar o veto.', 'Preocupante a {tag}: {placar}. O {tecnico} vai ter trabalho essa semana.'],
    streamer: ['tá difícil ser torcedor da {tag} hoje, chat 😭', 'a {tag} perdeu pra {adv} e o chat tá pedindo a cabeça do técnico KKKKK'],
  },
  clutch: {
    narrador: ['MAIS UM CLUTCH DA {tag}! {n} rounds vencidos no clutch contra a {adv}. Que time frio!', 'A {tag} vira round perdido como se fosse fácil: {n} clutches hoje!'],
    analista: ['{n} clutches da {tag} contra a {adv}. Isso não é acaso: tá aparecendo o treino de jogar na desvantagem nas scrims.', 'Repara: a {tag} treinou clutch a semana inteira e hoje ganhou {n} rounds em desvantagem. Treino vira resultado.'],
    streamer: ['CHAT, A {tag} GANHOU {n} CLUTCH HOJE, ISSO É TREINO 🔥', 'o time da {tag} não sabe perder round em desvantagem, que coisa'],
  },
  scrim: {
    rumores: ['🚨 Fontes: a {tag} tem feito scrims focadas em {foco} contra times como a {adv}.', '👀 A {tag} bateu a {adv} nas scrims dessa semana, segundo pessoas próximas da equipe.', '🔎 Bastidores: {tecnico} tem cobrado muito {foco} da {tag} nos treinos.'],
    streamer: ['me contaram que a {tag} tá amassando nas scrims... vamos ver no campeonato', 'scrim é scrim, mas a {tag} ganhando da {adv} no treino é sinal'],
  },
  streakW: {
    narrador: ['{n} VITÓRIAS SEGUIDAS DA {tag}! Quem para esse time?', 'A {tag} tá voando: {n} seguidas!'],
    streamer: ['{n} seguidas da {tag}, eu avisei 😎', 'a {tag} virou trem desgovernado'],
  },
  streakL: {
    analista: ['{n} derrotas seguidas da {tag}. A pressão sobre o {tecnico} vai crescer.', 'A {tag} precisa de uma resposta urgente: {n} derrotas seguidas.'],
    streamer: ['{n} derrotas seguidas... {tag}, o que tá acontecendo? 😭', 'chat a {tag} tá precisando de um abraço'],
  },
  contratacao: {
    rumores: ['🚨 OFICIAL: {jogador} é o novo reforço da {tag}!', '✍️ {jogador} assina com a {tag}.'],
    narrador: ['Que reforço da {tag}: {jogador}! Vai encaixar demais.'],
    streamer: ['{jogador} na {tag}??? o mercado tá pegando fogo', 'gostei da contratação do {jogador}, a {tag} tá montando algo sério'],
  },
  venda: { rumores: ['💸 {jogador} deixa a {tag} rumo à {adv}.'], streamer: ['vender o {jogador} foi corajoso, hein {tag}'] },
  titulo: {
    narrador: ['🏆 É CAMPEÃ! A {tag} conquista o {torneio}! NÃO TENHO MAIS VOZ!', '🏆 A {tag} levanta a taça do {torneio}! Que trabalho do {tecnico}!'],
    analista: ['Título merecido da {tag} no {torneio}. Time construído com paciência e muito treino.'],
    streamer: ['🏆🏆🏆 {tag} CAMPEÃ DO {torneio}, CHAT, EU TÔ CHORANDO', 'parabéns {tag}, que campanha no {torneio}'],
  },
  classificou: {
    narrador: ['A {tag} está no {torneio}! A torcida pode comemorar!'],
    streamer: ['{tag} no {torneio}, bora que bora!'],
  },
  perfil: {
    agressivo: ['O {tecnico} montou a {tag} pra ir pra cima. Time agressivo, gosto disso.'],
    analitico: ['Dá pra ver o dedo do {tecnico} no veto da {tag}: tudo muito estudado.'],
    motivador: ['O ambiente na {tag} tá leve, o {tecnico} é paizão do elenco.'],
    linhadura: ['O {tecnico} é carrasco nos treinos da {tag}, dizem que scrim lá vai até de madrugada.'],
    meta: ['A {tag} do {tecnico} sempre chega com a comp do patch. Mestre do meta.'],
    olheiro: ['O {tecnico} gosta de garimpar talento no Challengers. Olho na {tag}.'],
  },
};
function react(evento, vars, k) {
  const g = FR[evento]; if (!g) return;
  const tipos = Object.keys(g);
  const n = evento === 'vitoria' || evento === 'derrota' ? 2 : 1;
  shuffle(tipos.slice()).slice(0, n).forEach(tipo => postFrom(tipo, g[tipo], vars, k));
}
function baseVars(advId) {
  const me = myTeam();
  return { tag: me.tag, time: me.name, adv: advId ? T(advId).tag : '', tecnico: S.man.name };
}

// ---------------- ganchos ----------------
const _recordMapSocial = recordMap;
recordMap = function (fx, sim) {
  _recordMapSocial(fx, sim);
  fx.res.cl = fx.res.cl || [0, 0];
  for (let i = 0; i < 2; i++) fx.res.cl[i] += sim.stats[i].reduce((s, x) => s + x.clutch, 0);
};
const _finishSeriesSocial = finishSeries;
finishSeries = function (fx) {
  const out = _finishSeriesSocial(fx);
  const me = S.man.team; if (!(fx.a === me || fx.b === me)) return out;
  const r = fx.res, won = r.winner === me, mi = fx.a === me ? 0 : 1, adv = mi === 0 ? fx.b : fx.a;
  const best = r.maps.slice().sort((a, b) => b.acs - a.acs)[0];
  const placar = (mi === 0 ? r.wins : r.wins.slice().reverse()).join('-');
  const v = { ...baseVars(adv), placar, mvp: best.mvp, acs: best.acs };
  S.social = S.social || { streak: 0 };
  S.social.streak = won ? Math.max(1, S.social.streak + 1) : Math.min(-1, S.social.streak - 1);
  if (!fx.final) react(won ? 'vitoria' : 'derrota', v, won ? 'hot' : '');
  const cl = (r.cl || [0, 0])[mi];
  if (cl >= 3) {
    const ss = (S.scrimStats || {})[S.season], treinou = ss && ((ss.focus.desvantagem || 0) + (ss.focus.vantagem || 0) >= 1);
    const g = FR.clutch;
    postFrom(treinou ? 'analista' : pick(['narrador', 'streamer']), treinou ? g.analista : g[pick(['narrador', 'streamer'])], { ...v, n: cl }, 'hot');
  }
  if (S.social.streak === 3 || S.social.streak === 5) react('streakW', { ...v, n: S.social.streak }, 'hot');
  if (S.social.streak === -3 || S.social.streak === -5) react('streakL', { ...v, n: -S.social.streak });
  if (fx.final && won) { const bk = S.cal && S.cal.bk[fx.bk]; react('titulo', { ...v, torneio: bk ? bk.name : 'campeonato' }, 'hot'); }
  return out;
};
const _runScrimSocial = runScrim;
runScrim = function (oppId, map, focus) {
  const log = _runScrimSocial(oppId, map, focus);
  if (log && Math.random() < 0.45) react('scrim', { ...baseVars(oppId), foco: COLL[focus].nome.toLowerCase() }, '');
  return log;
};
const _makeOfferSocial = makeOffer;
makeOffer = function (pid) {
  const before = P(pid).team;
  _makeOfferSocial(pid);
  if (P(pid).team === S.man.team && before !== S.man.team) react('contratacao', { ...baseVars(), jogador: P(pid).nick }, 'money');
};
const _acceptOfferSocial = acceptOffer;
acceptOffer = function (mid) {
  const m = S.inbox.find(x => x.id === mid);
  _acceptOfferSocial(mid);
  if (m && P(m.pid).team === m.from) react('venda', { ...baseVars(m.from), jogador: P(m.pid).nick }, 'money');
};
const _setCoachSocial = setCoachProfile;
setCoachProfile = function (id) {
  _setCoachSocial(id);
  const f = FR.perfil[id]; if (f) tweet(pick(['nyang', 'tonello', 'tayhuhu']), fill(pick(f), baseVars()), 'hot');
};
// classificação para Masters/Champions
const _ensureSocial = ensureFixtures;
ensureFixtures = function (w) {
  const had = !!S.fixtures[w];
  const fx = _ensureSocial(w);
  if (!had && S.cal) {
    const k = phaseKey(w);
    if ((k === 'M1' || k === 'M2' || k === 'CH') && w === PH[k].from && S.cal.bk[k] && S.cal.bk[k].rounds[0].pairs.flat().concat(S.cal.bk[k].rounds[0].top || []).includes(S.man.team))
      react('classificou', { ...baseVars(), torneio: PH[k].name }, 'hot');
  }
  return fx;
};

// ---------------- feed ----------------
feedPosts = function (n = 14) {
  const tw = (S.tweets || []).map(t => { const p = prof(t.a) || { n: t.a, h: t.a, tipo: '', verif: 0 }; return { ...t, n: p.n, handle: p.h, kind: p.tipo, verif: p.verif, hue: hash(p.n) % 360, ord: t.s * 1000 + t.w + 0.5 }; });
  const nw = S.news.slice(0, n * 2).filter(ns => !/Karma do técnico|^Diretoria|^Perfil do técnico/.test(ns.t)).map(ns => {
    const h = hash(ns.t + ns.w);
    const p = ns.k === 'money' ? prof('mercado') : pick(byTipo(ns.t.startsWith('📊') || ns.t.startsWith('🎙️') || ns.t.startsWith('📋') ? 'analista' : h % 2 ? 'narrador' : 'analista')) || profiles()[0];
    return { s: ns.s, w: ns.w, t: ns.t, k: ns.k, n: p.n, handle: p.h, kind: p.tipo, verif: p.verif, hue: hash(p.n) % 360, c: 40 + h % 900, r: 100 + (h >> 3) % 2400, l: ((h >> 5) % 90 + 5) / 10, ord: ns.s * 1000 + ns.w };
  });
  return [...tw, ...nw].sort((a, b) => b.ord - a.ord).slice(0, n).map(p => {
    const ago = (S.season - p.s) * 40 + (S.week - p.w);
    return { ...p, time: ago <= 0 ? `${1 + hash(p.t) % 11}h` : `${ago}sem` };
  });
};
postAv = function (a) {
  const ph = PHOTOS[(a.n || '').toLowerCase()] || (typeof photoUrl === 'function' ? photoUrl(a.n || '') : '');
  if (ph) return `<img class="pav" src="${esc(ph)}" alt="">`;
  return `<div class="pav" style="background:linear-gradient(135deg,hsl(${a.hue} 70% 45%),hsl(${(a.hue + 50) % 360} 60% 25%))">${esc((a.n || '?').slice(0, 1).toUpperCase())}</div>`;
};
feedHTML = function (n) {
  const ps = feedPosts(n);
  if (!ps.length) return '<p class="mute">Nada por aqui ainda.</p>';
  return ps.map(p => `<div class="post ${p.k === 'hot' ? 'hot' : ''}">${postAv(p)}<div><div class="who"><b>${esc(p.n)}</b>${p.verif ? ic('verified', 'ver') : ''}<small>@${esc(p.handle)} · ${p.time}</small></div>
    <p>${esc(p.t.replace(/^[^\wÀ-ú"🚨🏆👀🔎✍️💸]+/u, ''))}</p><div class="eng"><span>${ic('comment')} ${p.c}</span><span>${ic('repost')} ${p.r}</span><span>${ic('heart')} ${(+p.l).toFixed(1)}K</span></div></div></div>`).join('');
};

// ---------------- config: @ e foto dos perfis ----------------
function setSocial(id, campo, v) { CFG.social = CFG.social || {}; CFG.social[id] = { ...(CFG.social[id] || {}), [campo]: v.trim().replace(/^@/, '') }; lsSet('vm_cfg', CFG); render(); }
const _fotosSocial = SCREENS.fotos;
SCREENS.fotos = function () {
  const html = _fotosSocial();
  const box = `<section class="panel"><div class="ph"><h3 class="row">${ic('tw', 'tw-ic')} Perfis do Twitter</h3><span class="meta">Nome, @ e foto de cada perfil</span></div><div class="pb">
    <p class="hint" style="margin-top:0">Os @ vêm preenchidos com o mais provável. Corrija com o @ real e cole a URL da foto de perfil (ou envie um arquivo).</p>
    <table class="tbl">${profiles().map(p => `<tr><td style="width:46px">${postAv({ n: p.n, hue: hash(p.n) % 360 }).replace('class="pav"', 'class="pav" style="width:36px;height:36px;font-size:14px;"')}</td><td><input value="${esc(p.n)}" style="width:120px" onchange="setSocial('${p.id}','n',this.value)"></td><td><input value="@${esc(p.h)}" style="width:130px" onchange="setSocial('${p.id}','h',this.value)"></td><td><input placeholder="URL da foto" style="width:100%" value="${esc(PHOTOS[p.n.toLowerCase()] && !PHOTOS[p.n.toLowerCase()].startsWith('data:') ? PHOTOS[p.n.toLowerCase()] : '')}" onchange="setPhoto('${jsq(p.n)}',this.value)"></td><td style="width:1%"><label class="upl">${ic('upload', 'sm')}<input type="file" accept="image/*" hidden onchange="uploadImg(this,'p','${jsq(p.n)}')"></label></td></tr>`).join('')}</table></div></section>`;
  return html.replace('<section class="panel"><div class="ph"><h3>Logos dos times</h3>', box + '<section class="panel"><div class="ph"><h3>Logos dos times</h3>');
};
