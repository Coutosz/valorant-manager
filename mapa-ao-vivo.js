// =====================================================================
//  MAPA AO VIVO
//  O minimapa oficial do mapa fica grande na partida jogada (não simulada).
//  A cada round os 10 jogadores saem do spawn, vão para o setup do plano,
//  executam, trocam tiros (cada abate do motor vira um traço no mapa),
//  plantam, defusam ou salvam. Enquanto você decide a call, o mapa mostra
//  a prévia: setas do plano, a área que alguém vai dominar e a info da utilitária.
// =====================================================================
const MP = { t: [], pos: { 0: {}, 1: {} } };
const mpLimpa = () => { MP.t.forEach(clearTimeout); MP.t = []; };
const mpDepois = (ms, fn) => MP.t.push(setTimeout(fn, ms));

// ---------------- geometria do mapa (callouts oficiais, coordenadas de 0 a 1) ----------------
const mpCall = m => calloutsDe(m).map(([sup, reg, x, y]) => ({ sup, reg, x, y }));
const mpD = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mpJit = (p, k = 0.016) => ({ x: clamp(p.x + (Math.random() - 0.5) * 2 * k, 0.02, 0.98), y: clamp(p.y + (Math.random() - 0.5) * 2 * k, 0.02, 0.98) });
function mpSpawn(m, atk) { return mpCall(m).find(k => k.sup === (atk ? 'no Lado Atacante' : 'no Lado Defensor')) || (atk ? { x: 0.85, y: 0.5 } : { x: 0.15, y: 0.5 }); }
// posição fixa de cada jogador no spawn (pentágono), para a prévia não ficar pulando
function mpSpawnPos(m, atk, j) { const s = mpSpawn(m, atk), a = j / 5 * Math.PI * 2; return { x: s.x + Math.cos(a) * 0.05, y: s.y + Math.sin(a) * 0.05 }; }
const mpRegiao = (m, sup) => mpCall(m).filter(k => k.sup === sup);
function mpPonto(m, s) { const r = mpRegiao(m, s); return r.find(k => /^Ponto/i.test(k.reg)) || r[0] || { x: 0.5, y: 0.5 }; }
function mpEntradas(m, s) { const sp = mpSpawn(m, true), pt = mpPonto(m, s), r = mpRegiao(m, s).filter(k => k !== pt); return (r.length ? r : [pt]).sort((a, b) => mpD(a, sp) - mpD(b, sp)); }
function mpDentro(m, s) { const pt = mpPonto(m, s); return mpRegiao(m, s).sort((a, b) => mpD(a, pt) - mpD(b, pt)); }
function mpCentro(m, sup) { const r = mpRegiao(m, sup); if (!r.length) return { x: 0.5, y: 0.5 }; return { x: r.reduce((s, k) => s + k.x, 0) / r.length, y: r.reduce((s, k) => s + k.y, 0) / r.length }; }
const mpArea = (m, id) => mpCall(m).find(k => k.sup + '|' + k.reg === id);

// ---------------- onde cada um joga no round ----------------
function mpPlanoAtk(m, pl) {
  const sites = sitesDe(m), x = sites.includes(pl.site) ? pl.site : sites[0], outro = sites.find(s => s !== x) || x, meio = temMeio(m);
  const E = s => mpEntradas(m, s), D = s => mpDentro(m, s), M = meio ? mpRegiao(m, 'Meio') : E(outro);
  const g = { rush: [[5, E(x), D(x)]], padrao: [[3, E(x), D(x)], [1, M, D(x)], [1, E(outro), E(outro)]], split: [[3, E(x), D(x)], [2, M, D(x)]], fake: [[3, E(outro), D(x)], [2, E(x), D(x)]], lento: [[2, E(x), D(x)], [2, M, M], [1, E(outro), E(outro)]] }[pl.tipo] || [[5, E(x), D(x)]];
  const out = [];
  for (const [q, ini, fim] of g) for (let i = 0; i < q; i++) out.push({ ini: mpJit(ini[i % ini.length]), fim: mpJit(fim[i % fim.length]) });
  return out;
}
function mpPlanoDef(m, setup, alvo) {
  const regs = regioesDe(m), dist = distDefesa(setup, regs), sp = mpSpawn(m, false), out = [];
  for (const r of regs) {
    const cs = r === 'Meio' ? mpRegiao(m, 'Meio') : setup === 'aggro' ? mpEntradas(m, r) : mpDentro(m, r);
    for (let i = 0; i < dist[r]; i++) out.push({ reg: r, ini: mpJit(cs[i % cs.length] || sp) });
  }
  while (out.length < 5) out.push({ reg: 'recuo', ini: mpJit(sp, 0.05) });
  // rotação: quem não está no bomb atacado gira para lá (no retake, todo mundo volta junto)
  const dentro = mpDentro(m, alvo);
  let gira = setup === 'retake' ? 5 : setup === 'stack' + alvo ? 0 : 2;
  out.forEach((s, i) => { s.fim = s.ini; if (s.reg !== alvo && gira > 0) { gira--; s.fim = mpJit(dentro[(i + 1) % dentro.length] || mpPonto(m, alvo)); } });
  return out.slice(0, 5);
}
function mpPlanos(L, d) {
  const sites = sitesDe(L.sim.map);
  if (d && d.ch) return d.atk ? { atkPl: { tipo: d.ch.tipo, site: d.ch.bomb }, defSetup: d.opp } : { atkPl: d.opp, defSetup: d.ch.setup };
  // round sem decisão: um plano plausível só para a animação
  return { atkPl: { tipo: pickW({ padrao: 3, rush: 1.5, split: 1.5, fake: 1, lento: 2 }), site: pick(sites) }, defSetup: pickW({ default: 4, aggro: 1, retake: 1, ['stack' + pick(sites)]: 1.2 }) };
}

// ---------------- desenho ----------------
const mpEl = id => document.getElementById(id);
function mpMove(i, j, p, ms) {
  const el = mpEl(`amp${i}_${j}`); MP.pos[i][j] = p;
  if (!el) return;
  el.style.setProperty('--mv', Math.max(0, ms | 0) + 'ms');
  el.style.left = (p.x * 100).toFixed(2) + '%'; el.style.top = (p.y * 100).toFixed(2) + '%';
}
function mpMorre(i, j, morto) { const el = mpEl(`amp${i}_${j}`); if (el) el.classList[morto ? 'add' : 'remove']('dead'); }
function mpSpike(estado, p) {
  const el = mpEl('amSpike'); if (!el) return;
  el.className = 'am-spike' + (estado ? ' on ' + estado : '');
  if (p) { el.style.left = (p.x * 100) + '%'; el.style.top = (p.y * 100) + '%'; }
}
function mpTiro(a, b, cor) {
  const sv = mpEl('amShots'); if (!sv || !document.createElementNS) return;
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  l.setAttribute('x1', a.x * 100); l.setAttribute('y1', a.y * 100); l.setAttribute('x2', b.x * 100); l.setAttribute('y2', b.y * 100);
  l.setAttribute('stroke', cor); l.setAttribute('class', 'am-shot');
  sv.appendChild(l); setTimeout(() => l.remove(), 900);
}
function mpBanner(html, cor) { const b = mpEl('amBanner'); if (!b) return; b.style.setProperty('--c', cor || '#fff'); b.innerHTML = html; b.className = 'am-banner' + (html ? ' on' : ''); }
function mpFeed(html, novo) { const f = mpEl('amFeed'); if (!f) return; if (novo) f.innerHTML = html; else f.insertAdjacentHTML('beforeend', html); }
function mpReset(L, titulo) {
  for (const i of [0, 1]) for (let j = 0; j < 5; j++) mpMorre(i, j, false);
  mpSpike(null); mpBanner('');
  const sv = mpEl('amShots'); if (sv) sv.innerHTML = '';
  const pl = mpEl('amPlan'); if (pl) pl.innerHTML = '';
  if (titulo !== undefined) mpFeed(titulo, true);
  const rd = mpEl('amRound'); if (rd) rd.textContent = L.sim.done ? 'Fim de mapa' : `Round ${L.sim.round + 1}`;
}

// ---------------- a arena: mapa grande + coluna de decisão ----------------
function arenaHTML(L) {
  const sim = L.sim, m = sim.map, info = typeof MAPAS !== 'undefined' && MAPAS[m], me = L.meIsA ? 0 : 1;
  const sites = sitesDe(m).map(s => { const p = mpPonto(m, s); return `<span class="am-site" style="left:${p.x * 100}%;top:${p.y * 100}%">${s}</span>`; }).join('');
  const dots = [0, 1].map(i => sim.side[i].players.map((p, j) => { const ag = sim.comp[i][j], s = mpSpawnPos(m, sim.atk() === i, j); return `<div class="am-p ${i === me ? 'me' : ''}" id="amp${i}_${j}" style="--c:${sim.side[i].team.color};left:${s.x * 100}%;top:${s.y * 100}%" title="${esc(p.nick)} · ${esc(agentName(ag))}"><img src="img/agents/${ag}.png" alt="" onerror="this.remove()"><b>${esc(p.nick)}</b></div>`; }).join('')).join('');
  return `<section class="arena" id="arena">
    <div class="am-wrap">
      ${info && info.splash ? `<div class="am-bg" style="background-image:url('${info.splash}')"></div>` : ''}
      <div class="am-top"><b>${esc(m)}</b><span id="amRound"></span><span class="am-leg"><i style="--c:${sim.side[me].team.color}"></i>${esc(sim.side[me].team.tag)} (você)<i style="--c:${sim.side[1 - me].team.color}"></i>${esc(sim.side[1 - me].team.tag)}</span></div>
      <div class="am-field" id="amField">
        ${info && info.mini ? `<img class="am-mini" src="${info.mini}" alt="" onerror="this.closest('.am-wrap').classList.add('sem-img');this.remove()">` : ''}
        ${sites}
        <svg class="am-svg" id="amPlan" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        <svg class="am-svg" id="amShots" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        <div class="am-spike" id="amSpike"></div>
        ${dots}
      </div>
      <div class="am-banner" id="amBanner"></div>
    </div>
    <div class="arena-side" id="arenaSide"><div class="am-feed" id="amFeed"></div></div>
  </section>`;
}
const _renderLiveMapa = renderLive;
renderLive = function (mapEnded) {
  _renderLiveMapa(mapEnded);
  const L = UI.live; if (!L || !L.sim) return;
  if (!mpEl('arena')) {
    const grid = document.querySelector('#liveRoot .live-grid'); if (!grid) return;
    grid.insertAdjacentHTML('beforebegin', arenaHTML(L));
    const dec = mpEl('decision'); if (dec) mpEl('arenaSide').prepend(dec);
    mpReset(L, `<div class="am-fh">${ic('target', 'sm')} ${esc(L.sim.map)}: começo do mapa</div>`);
    if (L.igl && L.igl.cur) mapaPlano();
  }
  if (mapEnded) mapaFim(L);
};
function mapaFim(L) {
  mpLimpa();
  const sim = L.sim, w = sim.score[0] > sim.score[1] ? 0 : 1, t = sim.side[w].team;
  mpBanner(`<small>Fim de ${esc(sim.map)}</small>${esc(t.tag)} vence ${Math.max(...sim.score)} a ${Math.min(...sim.score)}`, t.color);
  const rd = mpEl('amRound'); if (rd) rd.textContent = 'Fim de mapa';
}

// ---------------- reprodução do round ----------------
const _tickMapa = tickLive;
tickLive = function () {
  const L = UI.live, sim = L && L.sim, antes = sim ? sim.history.length : 0;
  const d = L && L.igl && L.igl.ready ? L.igl.lastD : null;
  _tickMapa();
  if (L && sim && L.sim === sim && sim.history.length > antes) mapaRound(L, sim.history[sim.history.length - 1], d);
};
const linhaAbate = (sim, i, j, i2, j2) => `<div class="am-k"><span style="--c:${sim.side[i].team.color}">${agIcon(sim.comp[i][j], 'xs')}<b>${esc(sim.side[i].players[j].nick)}</b></span><i>➜</i><span class="dead" style="--c:${sim.side[i2].team.color}">${agIcon(sim.comp[i2][j2], 'xs')}${esc(sim.side[i2].players[j2].nick)}</span></div>`;
function mapaRound(L, ev, d) {
  if (!mpEl('amField')) return;
  mpLimpa();
  const sim = L.sim, m = sim.map, A = ev.atk, Df = 1 - A, me = L.meIsA ? 0 : 1, cor = i => sim.side[i].team.color;
  const { atkPl, defSetup } = mpPlanos(L, d), site = sitesDe(m).includes(atkPl.site) ? atkPl.site : sitesDe(m)[0];
  const pa = mpPlanoAtk(m, atkPl), pd = mpPlanoDef(m, defSetup, site);
  // duelistas na frente do ataque
  const pri = { Duelista: 0, Iniciador: 1, Flex: 2, Controlador: 3, Sentinela: 4 };
  const ordA = [0, 1, 2, 3, 4].sort((a, b) => (pri[sim.side[A].players[a].role] ?? 2) - (pri[sim.side[A].players[b].role] ?? 2)), ordD = shuffle([0, 1, 2, 3, 4]);
  const plano = { [A]: {}, [Df]: {} };
  ordA.forEach((j, k) => { plano[A][j] = pa[k]; });
  ordD.forEach((j, k) => { plano[Df][j] = pd[k]; });
  if (d && d.esp) { const c = mpArea(m, d.esp.area); if (c) plano[me][d.esp.j] = { ini: mpJit(c, 0.008), fim: mpJit(c, 0.008) }; }
  const lado = `${esc(sim.side[A].team.tag)} ataca ${planoTxt({ ...atkPl, site })} · ${esc(sim.side[Df].team.tag)} em ${setupTxt(defSetup)}`;
  mpReset(L, `<div class="am-fh">Round ${ev.r} · ${lado}</div>`);

  // linha do tempo: tudo é calculado antes e só depois agendado
  const T0 = clamp((L.speed || 2800) * 0.86, 0, 8000), anima = T0 >= 700, D = anima ? T0 : 0;
  const P = { 0: {}, 1: {} }, acts = [];
  const mv = (t, i, j, p, ms) => { P[i][j] = p; acts.push([t, () => mpMove(i, j, p, ms)]); };
  const at = (t, fn) => acts.push([t, fn]);
  for (const i of [0, 1]) for (let j = 0; j < 5; j++) mv(0, i, j, mpSpawnPos(m, i === A, j), 0);
  at(0, () => { const f = mpEl('amField'); if (f) void f.offsetWidth; });   // fixa o spawn antes de começar a andar
  for (const i of [0, 1]) for (let j = 0; j < 5; j++) mv(D * 0.03, i, j, plano[i][j].ini, D * 0.21);
  for (const i of [0, 1]) for (let j = 0; j < 5; j++) mv(D * 0.27, i, j, plano[i][j].fim, D * 0.17);
  const vivo = { 0: new Set([0, 1, 2, 3, 4]), 1: new Set([0, 1, 2, 3, 4]) };
  const pt = mpJit(mpPonto(m, site), 0.012), ks = ev.kills || [], gap = (D * 0.4) / Math.max(1, ks.length);
  ks.forEach((k, n) => {
    const l = 1 - k.w, t = D * 0.46 + n * gap;
    // o atacante do duelo é quem anda até o defensor (o defensor segura o ângulo)
    const [ia, ja, id, jd] = k.w === A ? [k.w, k.kIdx, l, k.dIdx] : [l, k.dIdx, k.w, k.kIdx];
    const pa0 = P[ia][ja], pd0 = P[id][jd];
    if (mpD(pa0, pd0) > 0.1) { const f = 0.07 / mpD(pa0, pd0); mv(t, ia, ja, { x: pd0.x + (pa0.x - pd0.x) * f, y: pd0.y + (pa0.y - pd0.y) * f }, gap * 0.5); }
    const de = P[k.w][k.kIdx], vp = P[l][k.dIdx];
    at(t + gap * 0.55, () => { mpTiro(de, vp, cor(k.w)); mpMorre(l, k.dIdx, true); mpFeed(linhaAbate(sim, k.w, k.kIdx, l, k.dIdx)); });
    vivo[l].delete(k.dIdx);
    // plant logo depois do abate em que ele aconteceu
    if (ev.planted && n === ev.plantAt - 1 && vivo[A].size) {
      const quem = [...vivo[A]].sort((a, b) => mpD(P[A][a], pt) - mpD(P[A][b], pt))[0];
      mv(t + gap * 0.6, A, quem, pt, gap * 0.35);
      at(t + gap * 0.95, () => { mpSpike('plant', pt); mpFeed(`<div class="am-k ev">💣 <b>${esc(sim.side[A].players[quem].nick)}</b> planta no ${site}</div>`); });
    }
  });
  // como o round acabou
  const how = ev.how || '', tf = D * 0.88;
  if (/defuse/.test(how) && vivo[Df].size) {
    const quem = [...vivo[Df]].sort((a, b) => mpD(P[Df][a], pt) - mpD(P[Df][b], pt))[0];
    mv(tf, Df, quem, pt, D * 0.05);
    at(tf + D * 0.06, () => { mpSpike('def', pt); mpFeed(`<div class="am-k ev">✅ <b>${esc(sim.side[Df].players[quem].nick)}</b> defusa a spike</div>`); });
  } else if (/explod/.test(how)) {
    at(tf + D * 0.04, () => { mpSpike('boom', pt); mpFeed('<div class="am-k ev">💥 A spike explode</div>'); });
    if (/save/.test(how)) for (const j of vivo[Df]) mv(tf, Df, j, mpSpawnPos(m, false, j), D * 0.1);
  } else if (/tempo|salvou/.test(how)) for (const j of vivo[A]) mv(tf, A, j, mpSpawnPos(m, true, j), D * 0.1);
  const w = ev.winner;
  at(D * 0.97, () => mpBanner(`<small>Round ${ev.r} · ${esc(how)}</small>${esc(sim.side[w].team.tag)} vence o round`, cor(w)));
  if (sim.done) at(D + (anima ? 900 : 0), () => mapaFim(L));   // último round: depois da animação, o placar final do mapa

  if (!anima) { for (const [, fn] of acts.sort((a, b) => a[0] - b[0])) fn(); return; }   // modo rápido: só o resultado
  for (const [t, fn] of acts) mpDepois(t, fn);
}

// ---------------- prévia do plano enquanto você decide ----------------
const SVGNS = 'http://www.w3.org/2000/svg';
function mpSeta(sv, pts, cor, cls = '') {
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', pts.map((q, i) => `${i ? 'L' : 'M'}${(q.x * 100).toFixed(2)} ${(q.y * 100).toFixed(2)}`).join(' '));
  p.setAttribute('class', 'am-arrow ' + cls); p.setAttribute('stroke', cor); p.setAttribute('marker-end', 'url(#amHead)');
  sv.appendChild(p);
}
function mpAnel(sv, c, cor, txt, cls = '', acima = false) {
  const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'am-ring ' + cls);
  g.innerHTML = `<circle cx="${c.x * 100}" cy="${c.y * 100}" r="5.5" stroke="${cor}"/>${txt ? `<text x="${c.x * 100}" y="${c.y * 100 + (acima ? -7 : 9.5)}" fill="${cor}">${esc(txt)}</text>` : ''}`;
  sv.appendChild(g);
}
function mapaPlano() {
  const L = UI.live, d = L && L.igl && L.igl.cur, sv = mpEl('amPlan'); if (!sv || !d || !document.createElementNS) return;
  mpLimpa();
  const sim = L.sim, m = sim.map, me = L.meIsA ? 0 : 1, A = sim.atk(), ch = L.igl.choice, cor = sim.side[me].team.color;
  mpReset(L);
  for (const i of [0, 1]) for (let j = 0; j < 5; j++) mpMove(i, j, mpSpawnPos(m, i === A, j), 300);
  sv.innerHTML = `<defs><marker id="amHead" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#f3efe9"/></marker></defs>`;
  const sp = mpSpawn(m, d.atk);
  // utilitária de info: onde vai, e o que ela viu
  if (d.stage === 'info' && ch.util !== undefined && ch.util !== 'guardar' && ch.utilOnde) { const u = d.util[ch.util]; if (u) mpAnel(sv, mpCentro(m, ch.utilOnde), '#ffd36b', habTxt(u.ag, u.k), 'pulse'); }
  if (d.info && !d.info.guardou) mpAnel(sv, mpCentro(m, d.info.onde), d.info.seen >= 3 ? '#ff4655' : '#ffd36b', `${d.info.seen} inimigo${d.info.seen === 1 ? '' : 's'}`);
  if (d.atk && ch.bomb) {
    const x = ch.bomb, pt = mpPonto(m, x), e = mpEntradas(m, x)[0] || pt, outro = sitesDe(m).find(s => s !== x), meio = temMeio(m) ? mpCentro(m, 'Meio') : null;
    const t = ch.tipo || 'padrao';
    if (t === 'fake' && outro) { const eo = mpEntradas(m, outro)[0] || mpPonto(m, outro); mpSeta(sv, [sp, eo], cor, 'fina'); mpSeta(sv, [eo, pt], cor); }
    else mpSeta(sv, [sp, e, pt], cor, t === 'rush' ? 'grossa' : '');
    if (t === 'split' && meio) mpSeta(sv, [sp, meio, pt], cor);
    if (t === 'lento') for (const r of regioesDe(m)) if (r !== x) mpSeta(sv, [sp, mpCentro(m, r)], cor, 'fina');
  }
  if (!d.atk && ch.setup) {
    const dist = distDefesa(ch.setup, regioesDe(m));
    for (const r in dist) if (dist[r]) mpAnel(sv, mpCentro(m, r), cor, `${dist[r]} ${r === 'Meio' ? 'no meio' : 'no ' + r}`, '', true);
  }
  if (ch.espJ !== undefined && ch.espJ !== 'none' && ch.espArea) {
    const c = mpArea(m, ch.espArea);
    if (c) { const j = +ch.espJ; mpSeta(sv, [mpSpawnPos(m, d.atk, j), c], '#5fd3ff', 'tracejada'); mpMove(me, j, c, 500); mpAnel(sv, c, '#5fd3ff', sim.side[me].players[j].nick, 'pulse'); }
  }
  mpFeed(`<div class="am-fh">Round ${sim.round + 1}: planejando a call</div><p class="hint" style="margin:6px 0 0">As setas mostram o plano. A área em azul é quem vai dominar o espaço.</p>`, true);
}
