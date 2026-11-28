// =====================================================================
//  PESSOAS: personalidade dos jogadores, conversas, química do elenco
//  e coletivas de imprensa antes dos jogos decisivos.
// =====================================================================
const PERSONAS = {
  profissional: { nome: 'Profissional', desc: 'Encara elogio e cobrança com a mesma calma.', elogiar: [4, 'Valeu, coach. Vamos manter o nível.'], cobrar: [3, 'Justo. Vou rever as demos hoje mesmo.'], motivar: [4, 'Tamo junto, é só executar o que treinamos.'] },
  vaidoso: { nome: 'Vaidoso', desc: 'Adora ser reconhecido e odeia ser cobrado.', elogiar: [9, 'Eu sei que tô jogando muito, coach 😎'], cobrar: [-10, 'Sério? O problema não sou eu...'], motivar: [3, 'Deixa comigo, eu resolvo.'] },
  explosivo: { nome: 'Explosivo', desc: 'Reage no calor do momento. Cobrança pode acender ou estourar.', elogiar: [4, 'É isso! Bora pra cima!'], cobrar: ['explosivo', 'OK, OK... vou mostrar no jogo.', 'Para de pegar no meu pé!'], motivar: [6, 'VAMOOO, hoje ninguém segura a gente!'] },
  timido: { nome: 'Tímido', desc: 'Cresce com apoio, encolhe com pressão.', elogiar: [7, 'Obrigado... vou continuar me esforçando.'], cobrar: [-8, 'Desculpa, coach. Vou melhorar.'], motivar: [9, 'Valeu pela confiança, de verdade.'] },
  lider: { nome: 'Líder', desc: 'Puxa o grupo. Responde bem à responsabilidade.', elogiar: [3, 'O mérito é do time todo.'], cobrar: [6, 'Pode deixar, vou cobrar a galera também.'], motivar: [5, 'Eu falo com o time antes do jogo.'] },
};
function assignPersona(p) {
  const R = srand(hash(p.nick + 'persona'));
  const igl = Object.values(IGL_TEAM).some(x => x.n === p.nick);
  const r = R();
  p.persona = igl ? 'lider' : (p.role === 'Duelista' && r < 0.35) ? 'vaidoso' : r < 0.25 ? 'explosivo' : r < 0.45 ? 'timido' : r < 0.55 ? 'lider' : 'profissional';
}

// ---------------- conversas ----------------
function canTalk(p) { return !p.talk || p.talk.s !== S.season || p.talk.w !== S.week; }
function talk(pid, tipo) {
  const p = P(pid); if (!p.persona) assignPersona(p);
  if (!canTalk(p)) { toast('Você já conversou com ele esta semana'); return; }
  const per = PERSONAS[p.persona], r = per[tipo];
  let delta = r[0], fala = r[1];
  if (r[0] === 'explosivo') { const ok = Math.random() < 0.5; delta = ok ? 7 : -12; fala = ok ? r[1] : r[2]; }
  const cf = typeof coachFx === 'function' ? coachFx() : {};
  if (tipo === 'motivar' && cf.moraleFloor) delta = Math.round(delta * 1.5);    // Motivador
  if (tipo === 'cobrar' && cf.weeklyMorale) delta = delta > 0 ? Math.round(delta * 1.5) : delta;  // Linha-dura
  p.morale = clamp(p.morale + delta, 0, 100);
  p.talk = { s: S.season, w: S.week, tipo, delta, fala };
  p.persKnown = true;
  const me = myTeam();
  if (p.persona === 'lider' && delta > 0) me.chem = clamp((me.chem || 50) + 1.5, 0, 100);
  if (delta <= -10) { me.chem = clamp((me.chem || 50) - 3, 0, 100); if (typeof tweet === 'function' && Math.random() < 0.6) tweet('mercado', `👀 Clima tenso na ${me.tag}? Dizem que ${p.nick} não gostou de uma conversa com o técnico.`); }
  save(); render();
}

// ---------------- química ----------------
function initChem(t) { const R = srand(hash(t.id + 'chem')); t.chem = Math.round(45 + R() * 30); t._last = t.starters.slice(); }
function chemWeek() {
  for (const t of Object.values(S.teams)) {
    if (t.chem === undefined) initChem(t);
    const trocas = t.starters.filter(id => !(t._last || []).includes(id)).length;
    t.chem = clamp(t.chem + (trocas ? -6 * trocas : 1.5), 10, 100);
    t._last = t.starters.slice();
  }
}
const chemLabel = c => c >= 80 ? 'Entrosado' : c >= 60 ? 'Bom' : c >= 40 ? 'Em construção' : 'Desentrosado';

// ---------------- coletiva de imprensa ----------------
const PRESS_Q = ['A {adv} chega como favorita. Como a {tag} encara esse jogo?', 'O que a torcida da {tag} pode esperar contra a {adv}?', 'Muita gente aposta na {adv}. Qual é a mensagem para o seu time?'];
const PRESS_A = [
  { id: 'confiante', txt: '"Viemos para ganhar. Esse título é nosso."', efeito: 'Moral +6. Se perder, a cobrança vem forte (moral -4 extra).', moral: 6 },
  { id: 'humilde', txt: '"Respeitamos muito a {adv}. Vai ser jogo duro, um round de cada vez."', efeito: 'Moral +2, karma +2.', moral: 2, karma: 2 },
  { id: 'provocar', txt: '"Com todo respeito, a {adv} não é tudo isso."', efeito: 'Moral +4, fãs +2%, karma -3. Vencer depois disso rende muito hype.', moral: 4, karma: -3 },
];
function openPress(fx) {
  const me = myTeam(), adv = T(fx.a === me.id ? fx.b : fx.a), v = { tag: me.tag, adv: adv.tag };
  const q = fill(pick(PRESS_Q), v);
  UI.pressFx = fx;
  modal(`${mhead('Coletiva de imprensa', esc(fx.label))}<div class="mbody"><p class="pressq">🎙️ ${esc(q)}</p>
  ${PRESS_A.map(a => `<div class="opt" style="margin:8px 0" onclick="answerPress('${a.id}')"><b>${esc(fill(a.txt, v))}</b><small>${a.efeito}</small></div>`).join('')}
  <p class="hint">Sua resposta mexe com o elenco, a torcida e o seu karma, e vai parar no Twitter.</p></div>`, true);
}
function answerPress(id) {
  const fx = UI.pressFx;
  if (!fx || fx.res || !(S.fixtures[fx.w] || []).includes(fx)) { UI.pressFx = null; closeModal(); return; }   // coletiva antiga
  UI.pressFx = null;
  const a = PRESS_A.find(x => x.id === id), me = myTeam(), adv = T(fx.a === me.id ? fx.b : fx.a);
  fx.press = id;
  getStarters(me).forEach(p => p.morale = clamp(p.morale + a.moral, 0, 100));
  if (a.karma && typeof addKarma === 'function') addKarma(a.karma);
  if (id === 'provocar') me.fans = Math.round(me.fans * 1.02);
  if (typeof tweet === 'function') {
    if (id === 'confiante') tweet('nyang', `O ${S.man.name} cravou na coletiva: "${me.tag} veio pra ganhar". Agora tem que entregar contra a ${adv.tag}.`, 'hot');
    else if (id === 'provocar') tweet('mercado', `🔥 PROVOCAÇÃO: técnico da ${me.tag} diz que a ${adv.tag} "não é tudo isso". O clima esquentou!`, 'hot');
    else tweet('tonello', `Discurso respeitoso do ${S.man.name} antes de ${me.tag} x ${adv.tag}. Time focado.`);
  }
  closeModal(); save();
  openPreMatch(fx);
}

// ---------------- integrações ----------------
const _sideObjPeople = sideObj;
sideObj = function (t, map, tac, compPick) {
  const s = _sideObjPeople(t, map, tac, compPick);
  if (t.chem === undefined) initChem(t);
  s.coll = { ...s.coll, comunicacao: (s.coll.comunicacao || 60) + (t.chem - 55) * 0.5 };
  return s;
};
const _weekEndPeople = weekEnd;
weekEnd = function () { _weekEndPeople(); chemWeek(); };
const _finishPeople = finishSeries;
finishSeries = function (fx) {
  const out = _finishPeople(fx);
  const me = S.man.team, r = fx.res;
  for (const id of [r.winner, r.loser]) { const t = T(id); if (t.chem === undefined) initChem(t); t.chem = clamp(t.chem + (id === r.winner ? 1 : -0.5), 10, 100); }
  if (fx.press && (fx.a === me || fx.b === me)) {
    const won = r.winner === me, adv = T(fx.a === me ? fx.b : fx.a);
    if (fx.press === 'confiante' && !won) getStarters(myTeam()).forEach(p => p.morale = clamp(p.morale - 4, 0, 100));
    if (fx.press === 'provocar' && won && typeof tweet === 'function') { tweet('coreano', `ELE PROVOCOU E GANHOU 😂😂 ${myTeam().tag} passou pela ${adv.tag}`, 'hot'); if (typeof addKarma === 'function') addKarma(3, 'provocou e ganhou'); }
    if (fx.press === 'provocar' && !won && typeof tweet === 'function') tweet('lula', `provocou a ${adv.tag} e perdeu... a internet não perdoa 💀`);
  }
  return out;
};
const _openPreMatchPeople = openPreMatch;
openPreMatch = function (fx) {
  if (fx.comp === 'bk' && !fx.press && !fx.pressSkip) { fx.pressSkip = true; openPress(fx); UI.live = null; return; }
  _openPreMatchPeople(fx);
};
const _createPlayerPeople = createPlayer;
createPlayer = function (raw, teamId, m, idx) { const p = _createPlayerPeople(raw, teamId, m, idx); assignPersona(p); return p; };
const _newGamePeople = newGame;
newGame = function (name, teamId) { _newGamePeople(name, teamId); for (const t of Object.values(S.teams)) initChem(t); save(); };
const _migratePeople = migrateSave;
migrateSave = function () {
  _migratePeople();
  for (const p of Object.values(S.players)) if (!p.persona) assignPersona(p);
  for (const t of Object.values(S.teams)) if (t.chem === undefined) initChem(t);
};

// ---------------- interface ----------------
const _statusPeople = statusPanel;
statusPanel = function (p) {
  const html = _statusPeople(p);
  if (!p.persona) assignPersona(p);
  const per = PERSONAS[p.persona], ok = canTalk(p), last = p.talk && p.talk.s === S.season && p.talk.w === S.week ? p.talk : null;
  const box = `<div class="talkbox"><div class="between"><span class="eyebrow">Conversa com o jogador</span><span class="tagx ${p.persKnown ? 'gold' : 'mute'}">${p.persKnown ? per.nome : 'Personalidade desconhecida'}</span></div>
    ${p.persKnown ? `<p class="hint" style="margin:6px 0 0">${per.desc}</p>` : '<p class="hint" style="margin:6px 0 0">Converse uma vez para descobrir como ele reage.</p>'}
    ${last ? `<p class="fala">"${esc(last.fala)}" <b class="${last.delta >= 0 ? 'green' : 'red'}">moral ${last.delta >= 0 ? '+' : ''}${last.delta}</b></p>` : ''}
    <div class="row wrap" style="margin-top:8px"><button class="btn sm ${ok ? '' : 'off'}" onclick="talk('${p.id}','elogiar')">Elogiar</button><button class="btn sm ${ok ? '' : 'off'}" onclick="talk('${p.id}','cobrar')">Cobrar</button><button class="btn sm ${ok ? '' : 'off'}" onclick="talk('${p.id}','motivar')">Motivar</button>${ok ? '' : '<span class="hint">Próxima conversa na semana que vem.</span>'}</div></div>`;
  return html.replace('<div class="stylebox">', box + '<div class="stylebox">');
};
const _elencoPeople = SCREENS.elenco;
SCREENS.elenco = function () {
  const me = myTeam(); if (me.chem === undefined) initChem(me);
  return _elencoPeople().replace('<section class="panel s7"><div class="ph"><h3>Elenco</h3>', `<section class="panel s7"><div class="ph"><h3>Elenco</h3><div class="chem"><span>Química</span><div class="bar"><i style="width:${me.chem}%;background:${me.chem >= 60 ? 'var(--win)' : me.chem >= 40 ? 'var(--gold)' : 'var(--loss)'}"></i></div><b>${Math.round(me.chem)} · ${chemLabel(me.chem)}</b></div>`);
};
const _painelPeople = SCREENS.painel;
SCREENS.painel = function () {
  const me = myTeam(); if (me.chem === undefined) initChem(me);
  return _painelPeople().replace('<div class="conf">Diretoria', `<div class="conf">Química <div class="bar"><i style="width:${me.chem}%;background:${me.chem >= 60 ? 'var(--win)' : 'var(--gold)'}"></i></div><b style="color:var(--txt)">${Math.round(me.chem)}</b></div><div class="conf">Diretoria`);
};
