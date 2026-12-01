// =====================================================================
//  EDITOR (inspirado no BrasLOL 2): edite jogadores e times da carreira
//  para acompanhar trocas reais de elenco, sem mexer no código.
// =====================================================================
function editarJogador(pid) {
  const p = P(pid), times = Object.values(S.teams).sort((a, b) => a.name.localeCompare(b.name));
  const campo = (k, n, max = 99) => `<label class="edrow"><span>${n}</span><input type="range" min="40" max="${max}" step="1" value="${Math.round(p[k])}" oninput="this.nextElementSibling.textContent=this.value" data-k="${k}"><b>${Math.round(p[k])}</b></label>`;
  modal(`${mhead('Editar jogador', esc(p.nick))}<div class="mbody"><div class="grid2g">
    <div><label class="input-lbl">Nick</label><input id="ed_nick" value="${esc(p.nick)}" style="width:100%">
      <label class="input-lbl" style="margin-top:10px">Time</label><select id="ed_team" style="width:100%"><option value="">Agente livre</option>${times.map(t => `<option value="${jsq(t.id)}" ${p.team === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
      <label class="input-lbl" style="margin-top:10px">Função</label><select id="ed_role" style="width:100%">${ROLES.map(r => `<option ${p.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
      <label class="input-lbl" style="margin-top:10px">Estilo de jogo</label><select id="ed_style" style="width:100%">${Object.entries(PLAYSTYLES).map(([k, v]) => `<option value="${k}" ${p.style === k ? 'selected' : ''}>${v.nome}</option>`).join('')}</select>
      <label class="input-lbl" style="margin-top:10px">Salário por temporada (US$ mil)</label><input id="ed_sal" type="number" value="${p.sal}" style="width:100%"></div>
    <div id="ed_attrs">${campo('aim', 'Mira')}${campo('util', 'Utilitária')}${campo('clutch', 'Clutch')}${campo('lider', 'Liderança')}<p class="hint">OVR atual: ${ovr(p)}. O OVR é a média ponderada de mira, utilitária e clutch.</p></div></div>
    <div class="between" style="margin-top:16px"><span class="hint">As mudanças valem só para esta carreira.</span><button class="btn acc" onclick="salvarJogador('${pid}')">Salvar</button></div></div>`);
}
function salvarJogador(pid) {
  const p = P(pid), $ = id => document.getElementById(id);
  const novoNick = $('ed_nick').value.trim(), novoTime = $('ed_team').value || null;
  if (novoNick && novoNick !== p.nick) {
    const k = p.nick.toLowerCase(), nk = novoNick.toLowerCase();
    if (PHOTOS[k] && !PHOTOS[nk]) { PHOTOS[nk] = PHOTOS[k]; lsSet('vm_photos', PHOTOS); }
    p.nick = novoNick;
  }
  document.querySelectorAll('#ed_attrs input[data-k]').forEach(i => p[i.dataset.k] = +i.value);
  p.cap = Math.max(p.cap, ovr(p));
  p.role = $('ed_role').value; p.style = $('ed_style').value; p.sal = Math.max(1, +$('ed_sal').value || p.sal);
  if (novoTime !== p.team) {
    if (p.team) { const ant = T(p.team); ant.roster = ant.roster.filter(x => x !== pid); fixStarters(ant); if (ant.id !== S.man.team) aiFillRoster(ant); }
    p.team = novoTime;
    if (novoTime) { const t = T(novoTime); t.roster.push(pid); if (t.roster.length > 7) { const out = t.roster.map(P).filter(x => x.id !== pid && !t.starters.includes(x.id)).sort((a, b) => ovr(a) - ovr(b))[0]; if (out) { t.roster = t.roster.filter(x => x !== out.id); out.team = null; } } fixStarters(t); }
  }
  save(); closeModal(); toast(`${p.nick} atualizado`); render();
}
function editarTime(id) {
  const t = T(id);
  modal(`${mhead('Editar time', esc(t.name))}<div class="mbody">
    <label class="input-lbl">Nome</label><input id="et_nome" value="${esc(t.name)}" style="width:100%">
    <div class="grid2g" style="margin-top:10px"><div><label class="input-lbl">Caixa (US$ mil)</label><input id="et_cash" type="number" value="${Math.round(t.cash)}" style="width:100%"></div><div><label class="input-lbl">Fãs (mil)</label><input id="et_fans" type="number" value="${t.fans}" style="width:100%"></div></div>
    <label class="input-lbl" style="margin-top:10px">Cor do time</label><input id="et_cor" type="color" value="${t.color}">
    <label class="input-lbl" style="margin-top:10px">Estilo de jogo</label><select id="et_tend">${STYLES.map(s => `<option value="${s}" ${t.tend === s ? 'selected' : ''}>${STYLE_NAME[s]}</option>`).join('')}</select>
    <div class="eyebrow" style="margin:16px 0 8px">Elenco</div>${t.roster.map(P).map(p => `<div class="schist"><span class="row">${imgP(p, 's')} <b>${esc(p.nick)}</b></span><span class="hint">${p.role} · OVR ${ovr(p)}</span><button class="btn sm" onclick="editarJogador('${p.id}')">Editar</button></div>`).join('')}
    <div class="between" style="margin-top:16px"><span class="hint">Para trazer alguém, edite o jogador e troque o time dele.</span><button class="btn acc" onclick="salvarTime('${jsq(id)}')">Salvar</button></div></div>`);
}
function salvarTime(id) {
  const t = T(id), $ = x => document.getElementById(x);
  t.name = $('et_nome').value.trim() || t.name; t.cash = +$('et_cash').value; t.fans = Math.max(1, +$('et_fans').value || t.fans); t.color = $('et_cor').value; t.tend = $('et_tend').value;
  if (typeof initTend === 'function') { const rec = t.mapRec; initTend(t); t.mapRec = rec || t.mapRec; }
  save(); closeModal(); toast(`${t.name} atualizado`); render();
}

// ---------------- botões de edição nos modais e na tela Times ----------------
const _openPlayerEd = openPlayer;
openPlayer = function (pid) {
  _openPlayerEd(pid);
  const h = document.querySelector('#mbox .mhead > div');
  if (h && P(pid).team !== S.man.team) h.insertAdjacentHTML('afterend', `<button class="btn sm ghost" style="margin-left:auto;margin-right:10px" onclick="editarJogador('${pid}')">Editar</button>`);
};
const _openTeamEd = openTeam;
openTeam = function (id) {
  _openTeamEd(id);
  const h = document.querySelector('#mbox .mhead > div');
  if (h) h.insertAdjacentHTML('afterend', `<button class="btn sm ghost" style="margin-left:auto;margin-right:10px" onclick="editarTime('${jsq(id)}')">Editar time</button>`);
};
const _statusEd = statusPanel;
statusPanel = function (p) { return _statusEd(p).replace('<div class="talkbox">', `<div class="row" style="justify-content:flex-end;margin-bottom:6px"><button class="btn sm ghost" onclick="editarJogador('${p.id}')">Editar jogador</button></div><div class="talkbox">`); };
