// =====================================================================
//  INTERFACE: estilos de jogo, scrims e competições do calendário oficial
// =====================================================================
NAV.splice(NAV.findIndex(n => n[0] === 'taticas') + 1, 0, ['scrims', 'Scrims']);
WIDE.scrims = 1;

// ---------------- estilo nas cartas e no status ----------------
const styleName = p => (PLAYSTYLES[p.style] || {}).nome || '';
const _pcardStyle = pcard;
pcard = function (p, opts = {}) {
  if (p.style && !opts.mini && opts.sub && !opts.noStyle) opts = { ...opts, sub: `${styleName(p)}${p.trait ? ' · ' + TRAITS[p.trait].nome : ''} · ${opts.sub}` };
  return _pcardStyle(p, opts);
};
const _statusPanelStyle = statusPanel;
statusPanel = function (p) {
  const html = _statusPanelStyle(p);
  const st = PLAYSTYLES[p.style], tr = p.trait && TRAITS[p.trait];
  if (!st) return html;
  const box = `<div class="stylebox"><div class="eyebrow">Estilo de jogo</div><div class="row" style="gap:10px;margin-top:6px"><span class="stylechip">${ic(p.role, 'sm')} ${st.nome}</span>${tr ? `<span class="stylechip trait">${ic('Flex', 'sm')} ${tr.nome}</span>` : ''}</div><p class="hint" style="margin:6px 0 0">${st.desc}${tr ? ' ' + tr.desc : ''}</p></div>`;
  return html.replace('<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center">', box + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center">');
};

// ---------------- chaves ----------------
function bracketHTML(bk) {
  if (!bk) return '<div class="status-empty" style="min-height:120px">Ainda não começou</div>';
  const box = (pr, win) => pr && pr[0] ? `<div class="bm">${pr.map(id => `<div class="${win === id ? 'w' : ''}"><span class="tm-cell">${imgT(T(id), 's')} ${esc(T(id).tag)}</span></div>`).join('')}</div>` : '<div class="bm"><div class="dim">A definir</div><div class="dim">A definir</div></div>';
  const cols = bk.rounds.map(r => `<div class="col"><h4>${r.name}${r.bo === 5 ? ' · MD5' : ''}</h4>${(r.pairs.length ? r.pairs : Array(Math.max(1, (bk.rounds[0].pairs.length) >> bk.rounds.indexOf(r))).fill(null)).map((pr, i) => box(pr, r.win[i])).join('')}${r.third ? `<h4 style="margin-top:8px">3º lugar</h4>${box(r.third, bk.third)}` : ''}</div>`).join('');
  return `<div class="bracket">${cols}${bk.champ ? `<div class="col"><h4>Campeão</h4><div class="champ-box">${ic('trophy', 'lg')} ${imgT(T(bk.champ), 'm')} ${esc(T(bk.champ).name)}</div></div>` : ''}</div>`;
}
function recTable(ids, tb, cut, opts = {}) {
  return `<table class="tbl"><tr><th>#</th><th>Time</th><th class="r">V</th><th class="r">D</th><th class="r">Mapas</th><th class="r">Rounds</th>${opts.pts ? '<th class="r">Pts</th>' : ''}</tr>${ids.map((id, i) => { const r = tb[id] || blankRec(); return `<tr class="click ${id === S.man.team ? 'me' : ''} ${i === cut - 1 ? 'qline' : ''}" onclick="openTeam('${jsq(id)}')"><td class="pos ${i < cut ? 'q' : ''}">${i + 1}</td><td class="tm"><span class="tm-cell">${imgT(T(id))} ${esc(T(id).name)}</span></td><td class="r big">${r.w}</td><td class="r big">${r.l}</td><td class="r num">${r.mw}-${r.ml}</td><td class="r num ${r.rw - r.rl >= 0 ? 'green' : 'red'}">${r.rw - r.rl > 0 ? '+' : ''}${r.rw - r.rl}</td>${opts.pts ? `<td class="r big gold">${S.cal.pts[id] || 0}</td>` : ''}</tr>`; }).join('')}</table>`;
}
// qual fase de liga mostrar para uma liga (a atual ou a última que aconteceu)
function stageView(lg) {
  const k = phaseKey(S.week);
  const order = ['KO', 'S1', 'S2'];
  let st = k === 'KO' ? 'KO' : ['M1', 'S1', 'S1P'].includes(k) ? (S.cal.groups['S1' + lg] ? 'S1' : 'KO') : ['M2', 'S2', 'S2P', 'CH', 'END'].includes(k) ? (S.cal.groups['S2' + lg] ? 'S2' : 'S1') : 'KO';
  return st;
}
function stageTablesHTML(lg) {
  const st = stageView(lg);
  if (st === 'KO') {
    const rk = koRanking(lg), cut = leagueById(lg).tier === 1 ? 3 : 0;
    return `<div class="eyebrow" style="margin:6px 0">Kickoff · ${leagueById(lg).tier === 1 ? 'top 3 vão ao Masters Santiago' : 'classificação'}</div>${recTable(rk, S.cal.ko[lg], cut)}`;
  }
  const gs = groupStandings(st, lg);
  if (!gs) return '';
  return `<div class="grid2g"><div><div class="eyebrow" style="margin:6px 0">${PH[st].name} · Grupo A</div>${recTable(gs.A, gs.table, 4)}</div><div><div class="eyebrow" style="margin:6px 0">${PH[st].name} · Grupo B</div>${recTable(gs.B, gs.table, 4)}</div></div>`;
}

// ---------------- painel: tabela da fase atual ----------------
dashTable = function () {
  const ids = LEAGUES.map(l => l.id), lgId = UI.dashLg || myTeam().league, L = leagueById(lgId), i = ids.indexOf(lgId);
  const nxt = ids[(i + 1) % ids.length], prv = ids[(i - 1 + ids.length) % ids.length];
  const st = stageView(lgId), bk = S.cal.bk[(st === 'S2' ? 'S2P' : 'S1P') + lgId];
  let body;
  if (UI.dashPO && bk) body = bracketHTML(bk);
  else if (st === 'KO') body = recTable(koRanking(lgId), S.cal.ko[lgId], L.tier === 1 ? 3 : 0);
  else { const gs = groupStandings(st, lgId); const mine = gs.A.includes(S.man.team) || !gs.B.includes(S.man.team) ? 'A' : 'B'; const g = UI.dashGroup || mine; body = `<div class="seg" style="margin:6px 0 8px"><button class="${g === 'A' ? 'on' : ''}" onclick="UI.dashGroup='A';render()">Grupo A</button><button class="${g === 'B' ? 'on' : ''}" onclick="UI.dashGroup='B';render()">Grupo B</button></div>${recTable(gs[g], gs.table, 4)}`; }
  return `<div class="ph"><h3 class="row">${ic('trophy', 'sm')} ${UI.dashPO && bk ? 'Playoffs' : 'Tabela'}</h3><div class="selbar"><span class="arr" onclick="UI.dashLg='${L.tier === 1 ? 'CBR' : 'AME'}';UI.dashPO=false;render()">${ic('chevL', 'sm')}</span>Tier ${L.tier}<span class="arr" onclick="UI.dashLg='${L.tier === 1 ? 'CBR' : 'AME'}';UI.dashPO=false;render()">${ic('chevR', 'sm')}</span><span class="sep"></span><span class="arr" onclick="UI.dashLg='${prv}';UI.dashPO=false;render()">${ic('chevL', 'sm')}</span>${L.short}<span class="arr" onclick="UI.dashLg='${nxt}';UI.dashPO=false;render()">${ic('chevR', 'sm')}</span></div></div>
  <div class="pb tight"><div class="subbar"><span class="tab ${UI.dashPO ? 'on' : ''}" onclick="UI.dashPO=${bk ? '!UI.dashPO' : 'false'};render()">${UI.dashPO ? 'Tabela' : 'Playoffs'} ${ic('chevR', 'sm')}</span><span class="eyebrow">${phaseName()}</span></div>${body}</div>`;
};

// ---------------- competições ----------------
SCREENS.tabelas = function () {
  const tab = UI.compTab || 'liga';
  const lgId = UI.tblLg || myTeam().league;
  const tabs = [['liga', 'Ligas'], ['M1', 'Masters Santiago'], ['M2', 'Masters London'], ['CH', 'Champions'], ['pts', 'Championship Points']];
  let body = '';
  if (tab === 'liga') {
    const sp = ['S1P', 'S2P'].map(k => S.cal.bk[k + lgId]).filter(Boolean);
    body = `<div class="seg" style="margin-bottom:16px">${LEAGUES.map(L => `<button class="${lgId === L.id ? 'on' : ''}" onclick="UI.tblLg='${L.id}';render()">${L.short}</button>`).join('')}</div>
    <div class="grid12"><section class="panel s12"><div class="ph"><h3>${leagueById(lgId).name}</h3><span class="meta">${phaseName()}</span></div><div class="pb">${stageTablesHTML(lgId)}</div></section>
    ${sp.map(bk => `<section class="panel s12"><div class="ph"><h3>${esc(bk.name)} · Playoffs</h3><span class="meta">${leagueById(lgId).tier === 1 ? (bk.key.startsWith('S1') ? 'Top 3 vão ao Masters London' : 'Finalistas vão ao Champions') : (bk.key.startsWith('S2') ? 'Campeão sobe para a VCT' : '')}</span></div><div class="pb">${bracketHTML(bk)}</div></section>`).join('')}
    <section class="panel s12"><div class="ph"><h3>Classificação geral da temporada</h3><span class="meta">Último colocado cai para o Challengers</span></div><div class="pb tight">${recTable(standings(lgId).map(r => r.id), S.leagues[lgId].table, 0, { pts: leagueById(lgId).tier === 1 })}</div></section></div>`;
  } else if (tab === 'pts') {
    body = `<div class="grid12">${T1L().map(lg => { const ids = leagueTeams(lg).slice().sort((a, b) => (S.cal.pts[b] || 0) - (S.cal.pts[a] || 0)); return `<section class="panel s6"><div class="ph"><h3>${leagueById(lg).name}</h3><span class="meta">2 vagas no Champions por pontos</span></div><div class="pb tight"><table class="tbl"><tr><th>#</th><th>Time</th><th class="r">Pontos</th></tr>${ids.map((id, i) => `<tr class="${id === S.man.team ? 'me' : ''}"><td class="pos">${i + 1}</td><td class="tm"><span class="tm-cell">${imgT(T(id))} ${esc(T(id).name)}</span></td><td class="r big gold">${S.cal.pts[id] || 0}</td></tr>`).join('')}</table></div></section>`; }).join('')}</div>
    <p class="hint">Pontos: 1 por vitória nos grupos das Stages; Kickoff 3/2/1 para o top 3; playoffs da Stage 4/3/2 e 1 por chegar; Masters 5/4/3/2/1 por fase.</p>`;
  } else {
    body = `<section class="panel"><div class="ph"><h3>${PH[tab].name} ${S.season}</h3><span class="meta">${tab === 'CH' ? '16 times · 8 pelos playoffs da Stage 2, 8 por pontos' : '12 times · 3 por região · campeões regionais direto nas quartas'}</span></div><div class="pb">${bracketHTML(S.cal.bk[tab])}</div></section>`;
  }
  return `<div class="page-head"><div><div class="eyebrow">Temporada ${S.season} · ${phaseName()}</div><h1 class="h-xl">Competições</h1></div><div class="seg">${tabs.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" onclick="UI.compTab='${k}';render()">${n}</button>`).join('')}</div></div>${body}`;
};

// ---------------- calendário: formato ----------------
const _calScreen = SCREENS.calendario;
SCREENS.calendario = function () {
  const html = _calScreen();
  const fmt = Object.entries(PH).map(([k, p]) => `<div class="newsrow ${phaseKey(S.week) === k ? 'hot' : ''}"><i></i><div><b style="font-family:var(--fh);letter-spacing:.1em;text-transform:uppercase">${p.name}</b><div class="hint">${{ KO: 'Suíço de 4 rodadas · top 3 de cada liga da VCT vão ao Masters', M1: '12 times, mata-mata', S1: 'Dois grupos, turno único, MD3', S1P: 'Top 4 de cada grupo · top 3 vão ao Masters London', M2: '12 times, mata-mata', S2: 'Dois grupos, turno único, MD3', S2P: 'Finalistas vão ao Champions · campeão do Challengers sobe', CH: '16 times: 8 pelos playoffs + 8 por Championship Points' }[k]}</div></div><small>SEM ${p.from}–${p.to}</small></div>`).join('');
  return html.replace(/<section class="panel s4"><div class="ph"><h3>Formato<\/h3><\/div><div class="pb">[\s\S]*?<div style="margin-top:18px">/, `<section class="panel s4"><div class="ph"><h3>Temporada oficial</h3></div><div class="pb">${fmt}<div style="margin-top:18px">`);
};

// ---------------- scrims ----------------
SCREENS.scrims = function () {
  const me = myTeam(); if (!me.coll) initColl(me);
  const f = UI.scrim = UI.scrim || { opp: null, map: S.pool[0], focus: 'trade' };
  const opps = Object.values(S.teams).filter(t => t.id !== me.id).sort((a, b) => (b.league === me.league) - (a.league === me.league) || teamOvr(b) - teamOvr(a));
  if (!f.opp || !T(f.opp)) f.opp = opps[0].id;
  const left = scrimsLeft(), last = (S.scrimLog || [])[0];
  const collRows = Object.entries(COLL).map(([k, c]) => { const v = me.coll[k]; return `<div class="collrow ${f.focus === k ? 'on' : ''}" onclick="UI.scrim.focus='${k}';render()"><div><b>${c.nome}</b><small>${c.desc}</small></div><div class="bar"><i style="width:${v}%;background:${ovrColor(Math.round(v))}"></i></div><span class="num">${Math.round(v)}</span></div>`; }).join('');
  const op = T(f.opp);
  return `<div class="page-head"><div><div class="eyebrow">Semana ${S.week} · ${left} de ${SCRIMS_PER_WEEK} scrims disponíveis</div><h1 class="h-xl">Scrims</h1></div></div>
  <div class="grid12">
    <section class="panel s5"><div class="ph"><h3>Coletivo do time</h3><span class="meta">Clique para escolher o foco</span></div><div class="pb">${collRows}</div></section>
    <section class="panel s7"><div class="ph"><h3>Marcar scrim</h3><span class="meta">Adversário forte = mais evolução</span></div><div class="pb" style="gap:14px">
      <div class="row wrap" style="gap:14px;align-items:flex-end">
        <div><label class="input-lbl">Adversário</label><select onchange="UI.scrim.opp=this.value;render()">${opps.map(t => `<option value="${jsq(t.id)}" ${t.id === f.opp ? 'selected' : ''}>${esc(t.name)} · OVR ${teamOvr(t)}</option>`).join('')}</select></div>
        <div class="row" style="gap:10px">${imgT(op, 'm')}<div><b style="font-family:var(--fh);font-size:18px;text-transform:uppercase;letter-spacing:.06em">${esc(op.name)}</b><div class="hint">${leagueById(op.league).name} · estilo ${STYLE_NAME[op.tend]}</div></div></div>
      </div>
      <div><label class="input-lbl">Mapa</label><div class="veto-grid">${S.pool.map(m => `<button class="mt ${f.map === m ? 'pick' : ''}" style="--mbg:${mapBg(m)};height:64px" onclick="UI.scrim.map='${m}';render()"><span class="ms">Proficiência ${Math.round(me.prof[m])}</span><span class="mn" style="font-size:20px">${m}</span></button>`).join('')}</div></div>
      <div class="between"><span>Foco: <b class="gold">${COLL[f.focus].nome}</b> <span class="hint">· atual ${Math.round(me.coll[f.focus])}</span></span>
      <button class="btn acc lg ${left > 0 ? '' : 'off'}" onclick="playScrim()">${left > 0 ? 'Jogar scrim' : 'Sem scrims nesta semana'} ${ic('play', 'sm')}</button></div>
      ${last ? scrimReport(last) : '<p class="hint">Cada scrim é um mapa simulado contra o time escolhido. Ela melhora o atributo do foco, a proficiência no mapa e a maestria dos agentes usados, mas cansa os titulares.</p>'}
    </div></section>
    <section class="panel s12"><div class="ph"><h3>Histórico de scrims</h3></div><div class="pb tight"><table class="tbl"><tr><th>Sem.</th><th>Adversário</th><th>Mapa</th><th>Placar</th><th>Foco</th><th class="r">Evolução</th><th>Destaque</th></tr>${(S.scrimLog || []).map(l => `<tr><td class="mute">T${l.s} S${l.w}</td><td>${tName(l.opp)}</td><td>${l.map}</td><td class="big ${l.won ? 'green' : 'red'}">${l.score.join('-')}</td><td>${COLL[l.focus].nome}</td><td class="r green">+${l.gain.toFixed(1)}</td><td>${esc(l.mvp)}</td></tr>`).join('') || '<tr><td class="mute">Nenhuma scrim ainda.</td></tr>'}</table></div></section>
  </div>`;
};
function scrimReport(l) {
  return `<div class="scrimres ${l.won ? 'w' : 'l'}"><div class="between"><span class="row" style="gap:10px">${imgT(myTeam(), 's')} <b class="big">${l.score[0]} - ${l.score[1]}</b> ${imgT(T(l.opp), 's')} <span class="hint">${l.map} · semana ${l.w}</span></span><span class="tagx ${l.won ? 'green' : 'red'}">${l.won ? 'Vitória' : 'Derrota'}</span></div>
  <p style="margin:8px 0 0">${COLL[l.focus].nome} <b class="green">+${l.gain.toFixed(1)}</b> · destaque <b>${esc(l.mvp)}</b>${l.clutches ? ` · ${l.clutches} clutch${l.clutches > 1 ? 'es' : ''}` : ''}</p></div>`;
}
function playScrim() {
  const f = UI.scrim, log = runScrim(f.opp, f.map, f.focus);
  if (!log) { toast('Sem scrims disponíveis'); return; }
  toast(`${log.won ? 'Vitória' : 'Derrota'} na scrim · ${COLL[log.focus].nome} +${log.gain.toFixed(1)}`);
  render();
}
