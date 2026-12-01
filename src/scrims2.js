// =====================================================================
//  SCRIMS 2.0 (inspirado no BrasLOL 2)
//  - você pede scrim e o time pode recusar (força, fama e karma pesam)
//  - cada sessão é um bloco de 3 mapas, com placar de cada jogo
//  - modo de treino define quantos fundamentos e quanto cada um evolui
//  - treino puxado: com o elenco esgotado, o time descansa
// =====================================================================
const SCRIM_GAMES = 3, SCRIM_SESSIONS = 2;
const SCRIM_MODES = {
  esp: { nome: 'Treino especializado', n: 1, mult: 1.7, desc: 'Um único fundamento. Evolução máxima nele, aproveitamento geral menor.' },
  pad: { nome: 'Treino padrão', n: 2, mult: 1.0, desc: 'Dois fundamentos. Bom equilíbrio, é o mais comum.' },
  abr: { nome: 'Treino abrangente', n: 3, mult: 0.72, desc: 'Três fundamentos ao mesmo tempo. Evolui menos cada um.' },
  tot: { nome: 'Treino total', n: 4, mult: 0.58, desc: 'Quatro fundamentos. Exige técnico Analítico ou Mestre do Meta, ou karma 30+.' },
};
const totalLiberado = () => ['analitico', 'meta'].includes(S.man.profile) || (S.man.karma || 0) >= 30;
function scrimWeek() { const k = S.season + '-' + S.week; if (!S.sc2 || S.sc2.k !== k) S.sc2 = { k, used: 0, recusas: [], rest: false }; return S.sc2; }
function scrimAcceptChance(op) {
  const me = myTeam();
  let c = 0.82 - Math.max(0, teamOvr(op) - teamOvr(me)) * 0.055 + Math.max(0, teamOvr(me) - teamOvr(op)) * 0.01;
  if (tierOf(op) < tierOf(me)) c -= 0.25;
  c += Math.min(0.15, me.fans / 25000) + (S.man.karma || 0) / 400;
  return clamp(c, 0.05, 0.97);
}
function scrimBlocked() {
  const sw = scrimWeek();
  if (sw.rest) return 'Treino puxado: o time está esgotado e descansa esta semana.';
  if (sw.used >= SCRIM_SESSIONS) return 'Vocês já fizeram as 2 sessões de scrim desta semana. Avance a semana.';
  if (getStarters(myTeam()).length < 5) return 'Você precisa de 5 titulares para scrimar.';
  return null;
}
function pedirScrim(oppId, map, mode, foci) {
  const bloq = scrimBlocked(); if (bloq) { toast(bloq); return null; }
  const sw = scrimWeek(), op = T(oppId), me = myTeam();
  if (sw.recusas.includes(oppId)) { toast(`A ${op.tag} já recusou esta semana`); return null; }
  if (Math.random() > scrimAcceptChance(op)) {
    sw.recusas.push(oppId);
    S.scrimLog = [{ s: S.season, w: S.week, opp: oppId, recusa: true }, ...(S.scrimLog || [])].slice(0, 40);
    if (typeof tweet === 'function' && tierOf(op) <= tierOf(me) && Math.random() < 0.35) tweet('mercado', `👀 Bastidores: a ${op.tag} recusou scrim com a ${me.tag} essa semana.`);
    save(); return { recusa: true, op };
  }
  return jogarBloco(oppId, map, mode, foci);
}
function jogarBloco(oppId, map, mode, foci) {
  const me = myTeam(), op = T(oppId), M = SCRIM_MODES[mode], sw = scrimWeek();
  foci = foci.slice(0, M.n);
  const jogos = [];
  for (let g = 0; g < SCRIM_GAMES; g++) {
    const sim = new MapSim(sideObj(me, map, { ...S.tac }), sideObj(op, map), map).runAll();
    const best = sim.side[0].players.map((p, j) => [p, sim.stats[0][j].cs]).sort((a, b) => b[1] - a[1])[0][0];
    jogos.push({ s: [...sim.score], won: sim.score[0] > sim.score[1], mvp: best.nick, cl: sim.stats[0].reduce((s, x) => s + x.clutch, 0) });
    getStarters(me).forEach((p, j) => { p.fatigue = clamp(p.fatigue + 3, 0, 100); const a = sim.comp[0][j]; if (p.mast && a) p.mast[a] = Math.min(99, p.mast[a] + 0.5); });
  }
  const vit = jogos.filter(j => j.won).length, forca = clamp((teamOvr(op) - teamOvr(me)) * 0.1, -0.5, 1.2);
  const ganhos = {};
  const cf = typeof coachFx === 'function' ? coachFx() : {};
  for (const f of foci) {
    let g = (SCRIM_GAMES * 0.75 + vit * 0.35 + forca + Math.random() * 0.6) * M.mult * (cf.train || 1);
    const antes = me.coll[f]; me.coll[f] = clamp(antes + g * (antes > 80 ? 0.5 : 1), 0, 95); ganhos[f] = me.coll[f] - antes;
  }
  me.prof[map] = clamp(me.prof[map] + 2, 0, 95);
  if (me.chem !== undefined) me.chem = clamp(me.chem + 1, 0, 100);
  sw.used++;
  const fadiga = getStarters(me).reduce((s, p) => s + p.fatigue, 0) / 5;
  if (fadiga > 70) sw.rest = true;
  S.scrimStats = S.scrimStats || {}; const ss = S.scrimStats[S.season] = S.scrimStats[S.season] || { n: 0, w: 0, focus: {} };
  ss.n += SCRIM_GAMES; ss.w += vit; for (const f of foci) ss.focus[f] = (ss.focus[f] || 0) + 1;
  const log = { s: S.season, w: S.week, opp: oppId, map, mode, jogos, vit, ganhos, unread: true };
  S.scrimLog = [log, ...(S.scrimLog || [])].slice(0, 40);
  if (typeof tweet === 'function' && Math.random() < 0.4) tweet(pick(['mercado', 'coreano', 'sacy']), vit >= 2 ? `👀 Dizem que a ${me.tag} amassou a ${op.tag} na scrim: ${vit}-${SCRIM_GAMES - vit} em ${map}.` : `Scrim da ${me.tag} contra a ${op.tag} não foi boa: ${vit}-${SCRIM_GAMES - vit} em ${map}, segundo fontes.`);
  save();
  return log;
}

// ---------------- interface ----------------
SCREENS.scrims = function () {
  const me = myTeam(); if (!me.coll) initColl(me);
  const f = UI.sc2 = UI.sc2 || { opp: null, map: S.pool[0], mode: 'pad', foci: ['trade', 'execucao'] };
  const M = SCRIM_MODES[f.mode]; if (f.mode === 'tot' && !totalLiberado()) f.mode = 'abr';
  f.foci = f.foci.slice(0, SCRIM_MODES[f.mode].n);
  const sw = scrimWeek(), bloq = scrimBlocked();
  const opps = Object.values(S.teams).filter(t => t.id !== me.id).sort((a, b) => (b.league === me.league) - (a.league === me.league) || teamOvr(b) - teamOvr(a));
  if (!f.opp || !T(f.opp)) f.opp = opps[0].id;
  const op = T(f.opp), ch = Math.round(scrimAcceptChance(op) * 100);
  const collRows = Object.entries(COLL).map(([k, c]) => { const v = me.coll[k], on = f.foci.includes(k); return `<div class="collrow ${on ? 'on' : ''}" onclick="toggleFoco('${k}')"><div><b>${c.nome}</b><small>${c.desc}</small></div><div class="bar"><i style="width:${v}%;background:${ovrColor(Math.round(v))}"></i></div><span class="num">${Math.round(v)}</span></div>`; }).join('');
  const hist = (S.scrimLog || []).map(l => l.recusa
    ? `<div class="schist"><span class="mute">T${l.s} S${l.w}</span>${tName(l.opp)}<span class="tagx red">Recusou</span></div>`
    : `<div class="schist ${l.unread ? 'new' : ''}"><span class="mute">T${l.s} S${l.w}</span>${tName(l.opp)}<span class="hint">${l.map || ''}${l.mode ? ' · ' + SCRIM_MODES[l.mode].nome : ''}</span><span class="games">${(l.jogos || []).map((j, i) => `<span class="gchip ${j.won ? 'w' : 'l'}" title="Jogo ${i + 1}: ${j.won ? 'vitória' : 'derrota'} · MVP ${esc(j.mvp)}">${j.s[0]}-${j.s[1]}</span>`).join('')}</span><span class="hint">${Object.entries(l.ganhos || {}).map(([k, v]) => `${COLL[k].nome} <b class="green">+${v.toFixed(1)}</b>`).join(' · ')}</span></div>`).join('');
  (S.scrimLog || []).forEach(l => l.unread = false);
  return `<div class="page-head"><div><div class="eyebrow">Semana ${S.week} · sessões ${sw.used}/${SCRIM_SESSIONS}${sw.rest ? ' · time descansando' : ''}</div><h1 class="h-xl">Scrims</h1></div></div>
  <div class="grid12">
    <section class="panel s5"><div class="ph"><h3>Fundamentos</h3><span class="meta">Escolha ${M.n} · ${f.foci.length}/${M.n}</span></div><div class="pb">${collRows}</div></section>
    <section class="panel s7"><div class="ph"><h3>Marcar scrim</h3><span class="meta">Bloco de ${SCRIM_GAMES} mapas</span></div><div class="pb" style="gap:14px">
      <div class="row wrap" style="gap:14px;align-items:flex-end">
        <div><label class="input-lbl">Adversário</label><select onchange="UI.sc2.opp=this.value;render()">${opps.map(t => `<option value="${jsq(t.id)}" ${t.id === f.opp ? 'selected' : ''}>${esc(t.name)} · OVR ${teamOvr(t)}${sw.recusas.includes(t.id) ? ' · recusou' : ''}</option>`).join('')}</select></div>
        <div class="row" style="gap:10px">${imgT(op, 'm')}<div><b style="font-family:var(--fh);font-size:18px;text-transform:uppercase;letter-spacing:.06em">${esc(op.name)}</b><div class="hint">Chance de aceitar: <b class="${ch >= 60 ? 'green' : ch >= 35 ? 'gold' : 'red'}">${ch}%</b> · ${leagueById(op.league).short}</div></div></div>
      </div>
      <div><label class="input-lbl">Mapa do bloco</label><div class="veto-grid">${S.pool.map(m => `<button class="mt ${f.map === m ? 'pick' : ''}" style="--mbg:${mapBg(m)};height:58px" onclick="UI.sc2.map='${m}';render()"><span class="ms">${Math.round(me.prof[m])}</span><span class="mn" style="font-size:18px">${m}</span></button>`).join('')}</div></div>
      <div><label class="input-lbl">Modo de treino</label><div class="opt-tiles" style="grid-template-columns:repeat(2,1fr)">${Object.entries(SCRIM_MODES).map(([k, v]) => { const lock = k === 'tot' && !totalLiberado(); return `<div class="opt ${f.mode === k ? 'on' : ''} ${lock ? 'locked' : ''}" onclick="${lock ? "toast('Treino total: precisa de técnico Analítico/Mestre do Meta ou karma 30')" : `UI.sc2.mode='${k}';render()`}"><b>${v.nome}${lock ? ' <span class="tagx">Bloqueado</span>' : ''}</b><small>${v.desc}</small></div>`; }).join('')}</div></div>
      <div class="between"><span class="hint">${bloq || `Foco: ${f.foci.map(k => COLL[k].nome).join(', ') || 'escolha os fundamentos'}`}</span>
      <button class="btn acc lg ${bloq || !f.foci.length ? 'off' : ''}" onclick="playScrim2()">Pedir scrim ${ic('play', 'sm')}</button></div>
      ${UI.sc2.last ? scrimResult(UI.sc2.last) : ''}
    </div></section>
    <section class="panel s12"><div class="ph"><h3>Histórico de scrims</h3><span class="meta">Placar de cada mapa do bloco</span></div><div class="pb tight">${hist || '<p class="hint">Nenhuma scrim ainda.</p>'}</div></section>
  </div>`;
};
function toggleFoco(k) {
  const f = UI.sc2, n = SCRIM_MODES[f.mode].n;
  if (f.foci.includes(k)) f.foci = f.foci.filter(x => x !== k);
  else { if (f.foci.length >= n) f.foci.shift(); f.foci.push(k); }
  render();
}
function scrimResult(l) {
  if (l.recusa) return `<div class="scrimres l"><b>${esc(l.op.name)} recusou a scrim.</b> <span class="hint">Tente outro time ou volte na próxima semana.</span></div>`;
  return `<div class="scrimres ${l.vit >= 2 ? 'w' : 'l'}"><div class="between"><span class="row" style="gap:10px">${imgT(myTeam(), 's')} <b class="big">${l.vit} - ${SCRIM_GAMES - l.vit}</b> ${imgT(T(l.opp), 's')} <span class="hint">${l.map} · ${SCRIM_MODES[l.mode].nome}</span></span></div>
  <div class="games" style="margin:8px 0">${l.jogos.map((j, i) => `<span class="gchip ${j.won ? 'w' : 'l'}">Jogo ${i + 1}: ${j.s[0]}-${j.s[1]} · MVP ${esc(j.mvp)}</span>`).join('')}</div>
  <p style="margin:0">${Object.entries(l.ganhos).map(([k, v]) => `${COLL[k].nome} <b class="green">+${v.toFixed(1)}</b>`).join(' · ')}</p></div>`;
}
function playScrim2() {
  const f = UI.sc2, r = pedirScrim(f.opp, f.map, f.mode, f.foci);
  if (!r) return;
  UI.sc2.last = r;
  if (r.recusa) toast(`${r.op.tag} recusou a scrim`);
  else toast(`Scrim: ${r.vit}-${SCRIM_GAMES - r.vit} · ${Object.keys(r.ganhos).map(k => COLL[k].nome).join(', ')} evoluíram`);
  render();
}
