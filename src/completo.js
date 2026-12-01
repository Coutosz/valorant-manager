// =====================================================================
//  SLOTS DE SAVE, CONQUISTAS E ABA "TIMES"
// =====================================================================

// ---------------- slots de save ----------------
const SLOTS = [1, 2, 3];
const slotKey = n => 'vm_slot_' + n;
function slotInfo(n) { try { const s = JSON.parse(localStorage.getItem(slotKey(n))); if (!s) return null; return { time: s.teams[s.man.team].name, tag: s.man.team, tecnico: s.man.name, season: s.season, week: s.week, quando: s._quando }; } catch (e) { return null; } }
function salvarSlot(n) { if (!S) return; S._quando = new Date().toLocaleString('pt-BR'); if (lsSet(slotKey(n), S)) { toast(`Carreira salva no slot ${n}`); render(); } }
function carregarSlot(n) {
  const s = lsGet(slotKey(n), null); if (!s) return;
  if (S && !confirm(`Carregar o slot ${n}? O jogo atual não salvo em um slot será substituído.`)) return;
  S = s; migrateSave(); fxId = 1 + Object.values(S.fixtures).flat().length; UI.tab = 'painel'; UI.startStep = null; save(); render();
}
function apagarSlot(n) { if (confirm(`Apagar o slot ${n}?`)) { localStorage.removeItem(slotKey(n)); render(); } }
function slotsHTML(podeSalvar) {
  return SLOTS.map(n => { const i = slotInfo(n); return `<div class="slot"><b>Slot ${n}</b>${i ? `<span>${esc(i.time)} · ${esc(i.tecnico)}<br><small class="hint">Temporada ${i.season} · semana ${i.week}${i.quando ? ' · ' + esc(i.quando) : ''}</small></span>` : '<span class="hint">Vazio</span>'}
    <span class="row">${podeSalvar ? `<button class="btn sm" onclick="salvarSlot(${n})">Salvar aqui</button>` : ''}${i ? `<button class="btn sm acc" onclick="carregarSlot(${n})">Carregar</button><button class="btn sm ghost" onclick="apagarSlot(${n})">${ic('x', 'sm')}</button>` : ''}</span></div>`; }).join('');
}

// ---------------- conquistas ----------------
const CONQ = [
  { id: 'vitoria', nome: 'Primeira vitória', desc: 'Vença sua primeira série oficial.', ic: 'check' },
  { id: 'titulo', nome: 'Primeiro troféu', desc: 'Conquiste qualquer título.', ic: 'trophy' },
  { id: 'masters', nome: 'Campeão do Masters', desc: 'Vença um Masters.', ic: 'trophy' },
  { id: 'mundial', nome: 'Campeão do mundo', desc: 'Vença o VALORANT Champions.', ic: 'trophy' },
  { id: 'invicto', nome: 'Invicto', desc: 'Termine os grupos de uma Stage sem derrota.', ic: 'Sentinela' },
  { id: 'virada', nome: 'Virada histórica', desc: 'Vença um mapa depois de estar perdendo por 6 rounds ou mais.', ic: 'ff' },
  { id: 'ace', nome: 'ACE!', desc: 'Um jogador seu faz um ACE em partida oficial.', ic: 'target' },
  { id: 'clutch', nome: 'Time de clutch', desc: 'Some 50 clutches em partidas oficiais.', ic: 'Flex' },
  { id: 'scrims', nome: 'Rato de scrim', desc: 'Jogue 20 sessões de scrim.', ic: 'clock' },
  { id: 'bootcamp', nome: 'Passaporte carimbado', desc: 'Faça um bootcamp.', ic: 'chevR' },
  { id: 'base', nome: 'Cria da base', desc: 'Promova um jogador da academia.', ic: 'plus' },
  { id: 'soloq', nome: 'Olho de scout', desc: 'Profissionalize um talento da solo queue.', ic: 'Iniciador' },
  { id: 'ascensao', nome: 'Ascensão', desc: 'Suba do Challengers para a VCT.', ic: 'chevR' },
  { id: 'idolo', nome: 'Ídolo', desc: 'Chegue a karma 40.', ic: 'heart' },
  { id: 'rico', nome: 'Cofre cheio', desc: 'Tenha US$ 5 milhões em caixa.', ic: 'coin' },
  { id: 'veterano', nome: 'Veterano', desc: 'Complete 3 temporadas.', ic: 'save' },
];
function conquistar(id) {
  S.ach = S.ach || {};
  if (S.ach[id]) return;
  const c = CONQ.find(x => x.id === id); if (!c) return;
  S.ach[id] = { s: S.season, w: S.week };
  news(`🏅 Conquista desbloqueada: ${c.nome}!`, 'hot');
  if (typeof toast === 'function') toast(`🏅 Conquista: ${c.nome}`);
  if (typeof flash === 'function') setTimeout(() => flash(c.nome, 'gold'), 400);
}
function checarConquistas() {
  if (!S || !S.man) return;
  const me = myTeam(), t = S.man.titles || [];
  if (t.length) conquistar('titulo');
  if (t.some(x => /Masters/.test(x))) conquistar('masters');
  if (t.some(x => /Champions/.test(x))) conquistar('mundial');
  if ((S.man.karma || 0) >= 40) conquistar('idolo');
  if (me.cash >= 5000) conquistar('rico');
  if (S.season - 2027 >= 3) conquistar('veterano');
  if ((S.achN || {}).clutch >= 50) conquistar('clutch');
  if ((S.achN || {}).scrims >= 20) conquistar('scrims');
  for (const st of ['S1', 'S2']) { const g = S.cal && S.cal.groups[st + me.league]; if (g && g.table[me.id] && g.table[me.id].p >= 5 && g.table[me.id].l === 0 && phaseKey(S.week) !== st) conquistar('invicto'); }
  if (S.man.startTier === 2 && tierOf(me) === 1) conquistar('ascensao');
}
const contar = (k, v = 1) => { S.achN = S.achN || {}; S.achN[k] = (S.achN[k] || 0) + v; };
// ganchos
const _recordAch = recordMap;
recordMap = function (fx, sim) {
  _recordAch(fx, sim);
  const me = S.man.team, i = sim.side[0].team.id === me ? 0 : sim.side[1].team.id === me ? 1 : -1;
  if (i < 0) return;
  if (sim.stats[i].some(x => x.aces > 0)) conquistar('ace');
  contar('clutch', sim.stats[i].reduce((s, x) => s + x.clutch, 0));
  if (sim.score[i] > sim.score[1 - i] && sim.history.some(h => h.score[1 - i] - h.score[i] >= 6)) conquistar('virada');
};
const _finishAch = finishSeries;
finishSeries = function (fx) { const out = _finishAch(fx); if (fx.res && fx.res.winner === S.man.team) conquistar('vitoria'); checarConquistas(); return out; };
const _weekAch = weekEnd;
weekEnd = function () { _weekAch(); checarConquistas(); };
const _blocoAch = jogarBloco;
jogarBloco = function (...a) { const r = _blocoAch(...a); if (r) { contar('scrims'); checarConquistas(); } return r; };
const _bootAch = fazerBootcamp;
fazerBootcamp = function (id) { const antes = S.bootcamp; _bootAch(id); if (S.bootcamp !== antes) conquistar('bootcamp'); };
const _promAch = promote;
promote = function (id) { const n = myTeam().roster.length; _promAch(id); if (myTeam().roster.length > n) conquistar('base'); };
const _profAch = profissionalizar;
profissionalizar = function (id) { const n = myTeam().roster.length; _profAch(id); if (myTeam().roster.length > n) conquistar('soloq'); };
const _setCoachAch = setCoachProfile;
setCoachProfile = function (id) { _setCoachAch(id); S.man.startTier = tierOf(myTeam()); };
const _takeJobAch = takeJob;
takeJob = function (id) { _takeJobAch(id); S.man.startTier = tierOf(myTeam()); };

// ---------------- telas ----------------
NAV.push(['times', 'Times'], ['conquistas', 'Conquistas']);
WIDE.times = 1; WIDE.conquistas = 1;
SCREENS.times = function () {
  const lg = UI.timesLg || myTeam().league;
  const ts = Object.values(S.teams).filter(t => t.league === lg).sort((a, b) => teamOvr(b) - teamOvr(a));
  return `<div class="page-head"><div><div class="eyebrow">${ts.length} times</div><h1 class="h-xl">Times</h1></div><div class="seg">${LEAGUES.map(L => `<button class="${lg === L.id ? 'on' : ''}" onclick="UI.timesLg='${L.id}';render()">${L.short}</button>`).join('')}</div></div>
  <div class="team-grid">${ts.map(t => { const st = getStarters(t).slice().sort((a, b) => ovr(b) - ovr(a))[0], igl = t.igl && P(t.igl); return `<div class="tcard ${t.id === S.man.team ? 'sel' : ''}" style="--tc:${t.color}" onclick="openTeam('${jsq(t.id)}')">
    <div class="between"><div class="row">${imgT(t, 'm')}<div><div class="tn">${esc(t.name)}</div><div class="meta">${t.fans}k fãs · ${money(t.cash)}</div></div></div><div class="ovrbig" style="color:${ovrColor(teamOvr(t))}">${teamOvr(t)}</div></div>
    <div class="ppl">Estrela: ${st ? esc(st.nick) : '-'} · IGL ${igl ? esc(igl.nick) : '-'} · ${STYLE_NAME[t.tend]}${(t.trophies || []).length ? ` · ${t.trophies.length} título${t.trophies.length > 1 ? "s" : ""}` : ''}</div></div>`; }).join('')}</div>`;
};
SCREENS.conquistas = function () {
  const a = S.ach || {}, n = Object.keys(a).length;
  return `<div class="page-head"><div><div class="eyebrow">${n} de ${CONQ.length} desbloqueadas</div><h1 class="h-xl">Conquistas</h1></div></div>
  <div class="ach-grid">${CONQ.map(c => `<div class="ach ${a[c.id] ? 'on' : ''}"><span class="aci">${ic(c.ic, 'lg')}</span><b>${c.nome}</b><small>${c.desc}</small>${a[c.id] ? `<small class="gold">Temporada ${a[c.id].s} · semana ${a[c.id].w}</small>` : '<small class="dim">Bloqueada</small>'}</div>`).join('')}</div>`;
};
const _fotosSlots = SCREENS.fotos;
SCREENS.fotos = function () {
  return _fotosSlots().replace('<section class="panel"><div class="ph"><h3>Pacote & save</h3>', `<section class="panel"><div class="ph"><h3>Slots de save</h3><span class="meta">O jogo também salva sozinho a cada semana</span></div><div class="pb">${slotsHTML(true)}</div></section><section class="panel"><div class="ph"><h3>Pacote & save</h3>`);
};
const _startSlots = renderStart;
renderStart = function () {
  _startSlots();
  if (UI.startStep === 'new') return;
  const algum = SLOTS.some(n => slotInfo(n));
  if (algum) { const el = document.querySelector('.land-actions'); if (el) el.insertAdjacentHTML('afterend', `<div class="slots-land"><div class="eyebrow" style="margin:18px 0 8px">Carreiras salvas</div>${slotsHTML(false)}</div>`); }
};
