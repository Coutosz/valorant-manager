// =====================================================================
//  HISTÓRICO E HALL DA FAMA
//  Guarda os campeões de cada competição, os MVPs e a sua carreira.
// =====================================================================
function snapshotSeason() {
  const cal = S.cal || { bk: {}, ko: {} }, out = { s: S.season, comps: [], mvps: [] };
  for (const lg of LEAGUES.map(l => l.id)) {
    const ko = cal.ko && cal.ko[lg] ? koRanking(lg)[0] : null;
    if (ko) out.comps.push({ nome: `${leagueById(lg).short} Kickoff`, champ: ko, tier: leagueById(lg).tier });
    for (const st of ['S1P', 'S2P']) { const bk = cal.bk[st + lg]; if (bk && bk.champ) out.comps.push({ nome: bk.name, champ: bk.champ, runner: bk.runner, tier: leagueById(lg).tier }); }
  }
  for (const k of ['M1', 'M2', 'CH']) { const bk = cal.bk[k]; if (bk && bk.champ) out.comps.push({ nome: bk.name, champ: bk.champ, runner: bk.runner, tier: 0, intl: 1 }); }
  for (const L of LEAGUES) {
    const ps = S.leagues[L.id].teams.flatMap(id => T(id).roster.map(P)).filter(p => p.ss.maps >= 8);
    if (!ps.length) continue;
    const m = ps.sort((a, b) => ratingOf(b.ss) - ratingOf(a.ss))[0];
    out.mvps.push({ lg: L.short, nick: m.nick, pid: m.id, team: m.team, r: +ratingOf(m.ss).toFixed(2) });
  }
  // título conta para o time (o jogador já recebe em finishSeries)
  for (const c of out.comps) { const t = T(c.champ); if (t) { t.trophies = t.trophies || []; t.trophies.push(`${c.nome} ${S.season}`); } }
  S.hist = [out, ...(S.hist || [])];
}
const _seasonEndHist = seasonEnd;
seasonEnd = function () { snapshotSeason(); _seasonEndHist(); };

// ---------------- tela ----------------
if (typeof NAV !== 'undefined') { NAV.push(['historico', 'Histórico']); WIDE.historico = 1; }
if (typeof SCREENS !== 'undefined') SCREENS.historico = function () {
  const hist = S.hist || [];
  const temporadas = hist.length ? hist.map(h => {
    const intl = h.comps.filter(c => c.intl), reg = h.comps.filter(c => !c.intl && c.tier === 1 && !/Kickoff/.test(c.nome)), t2 = h.comps.filter(c => c.tier === 2 && !/Kickoff/.test(c.nome));
    const linha = c => `<div class="histrow"><span class="hn">${esc(c.nome)}</span><span class="tm-cell">${imgT(T(c.champ), 's')} <b>${esc(T(c.champ).name)}</b></span>${c.runner ? `<span class="hint">vice: ${esc(T(c.runner).tag)}</span>` : ''}</div>`;
    return `<section class="panel s12"><div class="ph"><h3>Temporada ${h.s}</h3><span class="meta">${intl.find(c => /Champions/.test(c.nome)) ? 'Campeão do mundo: ' + esc(T(intl.find(c => /Champions/.test(c.nome)).champ).name) : ''}</span></div><div class="pb"><div class="grid2g">
      <div><div class="eyebrow" style="margin-bottom:6px">Internacional</div>${intl.map(linha).join('') || '<p class="hint">—</p>'}<div class="eyebrow" style="margin:12px 0 6px">MVPs das ligas</div>${h.mvps.map(m => `<div class="histrow"><span class="hn">${esc(m.lg)}</span><span class="tm-cell">${P(m.pid) ? imgP(P(m.pid), 's') : ''} <b>${esc(m.nick)}</b></span><span class="hint">rating ${m.r}</span></div>`).join('')}</div>
      <div><div class="eyebrow" style="margin-bottom:6px">Ligas da VCT</div>${reg.map(linha).join('')}<div class="eyebrow" style="margin:12px 0 6px">Challengers</div>${t2.map(linha).join('')}</div></div></div></section>`;
  }).join('') : '<section class="panel s12"><div class="pb"><div class="status-empty" style="min-height:160px">O histórico começa ao fim da primeira temporada</div></div></section>';

  const carreira = (S.man.history || []).map(h => `<tr><td class="pos">${h.s}</td><td>${esc(h.team)}</td><td class="mute">${esc(h.lg)}</td><td class="big">${h.pos}º</td><td class="hint">${esc(h.obj)}</td><td>${h.ok ? '<span class="tagx green">Cumprida</span>' : '<span class="tagx red">Falhou</span>'}</td></tr>`).join('');
  const lendas = Object.values(S.players).filter(p => p.car.maps >= 10).map(p => ({ p, t: p.titles.length, r: ratingOf(p.car) })).sort((a, b) => b.t - a.t || b.r - a.r).slice(0, 12);
  const times = Object.values(S.teams).filter(t => (t.trophies || []).length).sort((a, b) => b.trophies.length - a.trophies.length).slice(0, 8);
  return `<div class="page-head"><div><div class="eyebrow">${S.season - 2027} temporada${S.season - 2027 === 1 ? '' : 's'} concluída${S.season - 2027 === 1 ? '' : 's'}</div><h1 class="h-xl">Histórico</h1></div></div>
  <div class="grid12">
    <section class="panel s6"><div class="ph"><h3>Sua carreira</h3><span class="meta">${S.man.titles.length} título${S.man.titles.length === 1 ? '' : 's'} · karma ${Math.round(S.man.karma || 0)}</span></div><div class="pb tight">
      ${S.man.titles.length ? `<div class="row wrap" style="margin:10px 0">${S.man.titles.map(t => `<span class="agchip on">${ic('trophy', 'sm')} ${esc(t)}</span>`).join('')}</div>` : ''}
      <table class="tbl"><tr><th>Ano</th><th>Time</th><th>Liga</th><th>Posição</th><th>Meta</th><th></th></tr>${carreira || '<tr><td class="mute" colspan="6">Sua primeira temporada ainda está em andamento.</td></tr>'}</table></div></section>
    <section class="panel s6"><div class="ph"><h3>Maiores campeões</h3><span class="meta">Times</span></div><div class="pb tight"><table class="tbl"><tr><th>#</th><th>Time</th><th class="r">Títulos</th></tr>${times.map((t, i) => `<tr class="click" onclick="openTeam('${jsq(t.id)}')"><td class="pos q">${i + 1}</td><td class="tm"><span class="tm-cell">${imgT(t)} ${esc(t.name)}</span></td><td class="r big gold">${t.trophies.length}</td></tr>`).join('') || '<tr><td class="mute">Ainda sem títulos.</td></tr>'}</table></div></section>
    <section class="panel s12"><div class="ph"><h3 class="row">${ic('trophy', 'sm')} Hall da fama</h3><span class="meta">Mais títulos e melhor rating de carreira (mín. 10 mapas)</span></div><div class="pb"><div class="hof">${lendas.map(({ p, t, r }) => `<div class="hofc" onclick="openPlayer('${p.id}')">${pcard(p, { mini: 1 })}<b>${esc(p.nick)}</b><small>${t} título${t === 1 ? '' : 's'} · rating ${r.toFixed(2)}</small></div>`).join('') || '<p class="hint">Jogue algumas partidas para formar o hall da fama.</p>'}</div></div></section>
    ${temporadas}
  </div>`;
};
