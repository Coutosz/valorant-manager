// =====================================================================
//  ACADEMIA (BASE): jovens promessas fictícias que evoluem toda semana
//  e podem ser promovidas ao time principal.
// =====================================================================
const SILABAS = ['ka', 'zi', 'lo', 'ra', 'vi', 'nu', 'te', 'ze', 'mi', 'xo', 'du', 'fe', 'ga', 'bi', 'ro', 'pe', 'ty', 'ky', 'lu', 'so', 'va', 'ne', 'dy', 'ju'];
const SUFIXOS = ['', '', '', 'z', 'x', 'zin', '7', 'ff', 'k', 'o'];
const ACAD_SIZE = 3;

function nickUsado(n) { const k = n.toLowerCase(); return Object.values(S.players).some(p => p.nick.toLowerCase() === k) || Object.values(S.acad || {}).flat().some(p => p.nick.toLowerCase() === k); }
function genNick(R) {
  for (let i = 0; i < 50; i++) {
    const n = SILABAS[Math.floor(R() * SILABAS.length)] + SILABAS[Math.floor(R() * SILABAS.length)] + SUFIXOS[Math.floor(R() * SUFIXOS.length)];
    const nick = R() < 0.3 ? n.toUpperCase() : n;
    if (!nickUsado(nick)) return nick;
  }
  return 'prospect' + Math.floor(R() * 999);
}
function genProspect(t) {
  S.acadSeq = (S.acadSeq || 0) + 1;
  const R = srand(hash(t.id + S.season + 'acad' + S.acadSeq));
  const role = ['Duelista', 'Iniciador', 'Controlador', 'Sentinela'][Math.floor(R() * 4)];
  const pool = AGENTS[role].slice().sort(() => R() - 0.5);
  const base = 53 + R() * 9 + (tierOf(t) === 1 ? 2 : 0), pot = 4 + Math.floor(R() * 7);
  const p = {
    id: 'a' + S.acadSeq, nick: genNick(R), team: null, acad: t.id, age: 16 + Math.floor(R() * 3), role, agents: pool.slice(0, 2),
    aim: base + (R() - 0.5) * 6, util: base + (R() - 0.5) * 6, clutch: base + (R() - 0.5) * 6, lider: 25 + R() * 30,
    pot, cap: base + pot + 2, morale: 70, form: 0, fatigue: 0, contract: 3, ss: emptyStats(), car: emptyStats(), src: { r: 0, acs: 180 }, titles: [],
  };
  if (typeof initMastery === 'function') initMastery(p);
  if (typeof assignStyle === 'function') assignStyle(p);
  if (typeof assignPersona === 'function') assignPersona(p);
  return p;
}
function fillAcademies() {
  S.acad = S.acad || {};
  for (const t of Object.values(S.teams)) { const a = S.acad[t.id] = S.acad[t.id] || []; while (a.length < ACAD_SIZE) a.push(genProspect(t)); }
}
function academyWeek() {
  for (const lista of Object.values(S.acad || {})) for (const p of lista) {
    for (const k of ['aim', 'util', 'clutch']) if (p[k] < p.cap) p[k] += 0.12 + Math.random() * 0.2;
  }
}
function promote(aid) {
  const me = myTeam(), lista = S.acad[me.id], i = lista.findIndex(p => p.id === aid);
  if (i < 0) return;
  if (me.roster.length >= 7) { toast('Elenco cheio (máx. 7)'); return; }
  const p = lista.splice(i, 1)[0];
  p.id = 'p' + (S.nid++); p.team = me.id; delete p.acad; p.sal = baseSalary(p, tierOf(me)); p.contract = 3;
  S.players[p.id] = p; me.roster.push(p.id); fixStarters(me);
  news(`🌱 ${me.name} promove ${p.nick} (${p.age} anos, ${p.role}) da academia para o time principal.`, 'hot');
  if (typeof tweet === 'function') tweet(pick(['coreano', 'sacy', 'nyang']), `Olho no ${p.nick}, cria da base da ${me.tag}. ${p.age} anos e já subiu pro principal 👀`, 'hot');
  lista.push(genProspect(me));
  save(); render();
}
function academySeasonEnd() {
  for (const t of Object.values(S.teams)) {
    const lista = (S.acad || {})[t.id] || [];
    lista.forEach(p => p.age++);
    // IA promove quem já está pronto
    if (t.id !== S.man.team) {
      const pronto = lista.filter(p => ovr(p) >= teamOvr(t) - 5).sort((a, b) => ovr(b) - ovr(a))[0];
      if (pronto && t.roster.length < 7) {
        lista.splice(lista.indexOf(pronto), 1);
        pronto.id = 'p' + (S.nid++); pronto.team = t.id; delete pronto.acad; pronto.sal = baseSalary(pronto, tierOf(t));
        S.players[pronto.id] = pronto; t.roster.push(pronto.id);
        news(`🌱 ${t.name} sobe ${pronto.nick} da academia.`);
      }
    }
    S.acad[t.id] = lista.filter(p => p.age < 20);
  }
  fillAcademies();
}

// ---------------- integrações ----------------
const _weekEndAcad = weekEnd;
weekEnd = function () { _weekEndAcad(); if (!S.acad) fillAcademies(); academyWeek(); };
const _seasonEndAcad = seasonEnd;
seasonEnd = function () { if (!S.acad) fillAcademies(); academySeasonEnd(); _seasonEndAcad(); };
const _newGameAcad = newGame;
newGame = function (name, teamId) { _newGameAcad(name, teamId); fillAcademies(); save(); };
const _migrateAcad = migrateSave;
migrateSave = function () { _migrateAcad(); if (!S.acad) fillAcademies(); };

// ---------------- interface ----------------
if (typeof SCREENS !== 'undefined') {
  const _elencoAcad = SCREENS.elenco;
  SCREENS.elenco = function () {
    const me = myTeam(); if (!S.acad) fillAcademies();
    const lista = S.acad[me.id] || [], cheio = me.roster.length >= 7, vePot = typeof coachFx === 'function' && coachFx().showPot;
    const potStars = p => { const s = p.pot >= 9 ? 5 : p.pot >= 7 ? 4 : p.pot >= 5 ? 3 : 2; return vePot ? '★'.repeat(s) + '☆'.repeat(5 - s) : (p.pot >= 7 ? '★★★★?' : '★★★?'); };
    const box = `<section class="panel s12"><div class="ph"><h3>Academia</h3><span class="meta">Promessas evoluem toda semana · saem aos 20 anos</span></div><div class="pb"><div class="acad">${lista.map(p => `<div class="acadc">${pcard(p, { mini: 1, color: me.color, team: null })}
      <div><b>${esc(p.nick)}</b><small>${p.age} anos · ${(PLAYSTYLES[p.style] || {}).nome || p.role}</small><small class="gold">Potencial ${potStars(p)}</small>
      <button class="btn sm ${cheio ? 'off' : ''}" onclick="promote('${p.id}')">${cheio ? 'Elenco cheio' : 'Promover'}</button></div></div>`).join('')}</div>
      <p class="hint" style="margin:10px 0 0">${vePot ? 'Como Caça-Talentos, você vê o potencial exato.' : 'O potencial exato só aparece para técnicos com perfil Caça-Talentos.'} Jogadores promovidos chegam com contrato de 3 temporadas e salário de iniciante.</p></div></section>`;
    return _elencoAcad().replace(/(<section class="panel s12"><div class="ph"><h3>Proficiência de mapas<\/h3>)/, box + '$1');
  };
}
