// =====================================================================
//  MAPA AO VIVO (tela)
//  O minimapa oficial fica grande na partida jogada. Cada round é
//  simulado pela IA (ia-round.js) e tocado aqui: jogadores andando
//  pelos corredores com cone de visão, utilitária, tiros, trade,
//  plant, retake, defuse e explosão, com som. Enquanto você decide
//  a call, o mapa mostra a prévia do plano pelos caminhos reais.
// =====================================================================
const MP = { raf: 0, timers: [], tocando: false, adiar: false, pendente: null };
const mpEl = id => document.getElementById(id);
const mpDepois = (ms, fn) => MP.timers.push(setTimeout(fn, ms));
function mpPara() { if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(MP.raf); MP.timers.forEach(clearTimeout); MP.timers = []; MP.tocando = false; }
const animOff = () => document.documentElement.classList && document.documentElement.classList.contains('anim-off');
const mpPct = v => (v * 100).toFixed(3) + '%';

// posição de cada jogador no spawn (a mesma que a IA usa)
function mpSpawnPos(m, atk, j) { const sp = iaSpawns(m, atk), s = sp[j % sp.length], a = j / 5 * Math.PI * 2; return navNoChao(m, { x: s.x + Math.cos(a) * 0.028, y: s.y + Math.sin(a) * 0.028 }); }

// ---------------- desenho básico ----------------
function mpPos(i, j, x, y, face) {
  const el = mpEl(`amp${i}_${j}`); if (!el) return;
  el.style.left = mpPct(x); el.style.top = mpPct(y);
  const cone = el.firstChild; if (face !== undefined && cone && cone.style) cone.style.transform = `rotate(${face + Math.PI / 2}rad)`;
}
function mpMorre(i, j, morto) { const el = mpEl(`amp${i}_${j}`); if (el) el.classList[morto ? 'add' : 'remove']('dead'); }
function mpSpike(estado, p) {
  const el = mpEl('amSpike'); if (!el) return;
  el.className = 'am-spike' + (estado ? ' on ' + estado : '');
  if (p) { el.style.left = mpPct(p.x); el.style.top = mpPct(p.y); }
}
function mpBanner(html, cor) { const b = mpEl('amBanner'); if (!b) return; b.style.setProperty('--c', cor || '#fff'); b.innerHTML = html; b.className = 'am-banner' + (html ? ' on' : ''); }
function mpFeed(html, novo) { const f = mpEl('amFeed'); if (!f) return; if (novo) f.innerHTML = html; else { f.insertAdjacentHTML('beforeend', html); f.scrollTop = f.scrollHeight; } }
function mpChamada(txt, cor) { const c = mpEl('amCall'); if (!c) return; c.style.setProperty('--c', cor); c.textContent = txt; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
// efeito solto no mapa (smoke, flash, anel, rótulo) que some sozinho
function mpFx(cls, x, y, ms, estilo = '', html = '') {
  const fx = mpEl('amFx'); if (!fx) return null;
  const el = document.createElement('div');
  el.className = 'fx ' + cls; el.style.left = mpPct(x); el.style.top = mpPct(y);
  if (estilo) el.style.cssText += estilo;
  if (html) el.innerHTML = html;
  el.style.setProperty('--dur', ms + 'ms');
  fx.appendChild(el);
  if (ms) mpDepois(ms, () => el.remove());
  return el;
}
const SVGNS = 'http://www.w3.org/2000/svg';
function mpTiro(e, cor) {
  const sv = mpEl('amShots'); if (!sv || !document.createElementNS) return;
  const l = document.createElementNS(SVGNS, 'line');
  l.setAttribute('x1', e.x1 * 100); l.setAttribute('y1', e.y1 * 100); l.setAttribute('x2', e.x2 * 100); l.setAttribute('y2', e.y2 * 100);
  l.setAttribute('stroke', cor); l.setAttribute('class', 'am-shot');
  sv.appendChild(l); mpDepois(700, () => l.remove());
  mpFx('muzzle', e.x1, e.y1, 260, `--c:${cor}`);
  mpFx('hit', e.x2, e.y2, 520);
}
function mpReset(L, titulo) {
  mpPara();
  const sim = L.sim, m = sim.map, A = sim.done ? 0 : sim.atk();
  for (const i of [0, 1]) for (let j = 0; j < 5; j++) { mpMorre(i, j, false); const p = mpSpawnPos(m, i === A, j); mpPos(i, j, p.x, p.y, i === A ? -Math.PI / 2 : Math.PI / 2); }
  mpSpike(null); mpBanner('');
  for (const id of ['amShots', 'amPlan', 'amFx']) { const el = mpEl(id); if (el) el.innerHTML = ''; }
  const c = mpEl('amCall'); if (c) c.classList.remove('on');
  if (titulo !== undefined) mpFeed(titulo, true);
  const rd = mpEl('amRound'); if (rd) rd.textContent = sim.done ? 'Fim de mapa' : `Round ${sim.round + 1}`;
}

// ---------------- a arena: mapa grande + coluna de decisão ----------------
function arenaHTML(L) {
  const sim = L.sim, m = sim.map, info = typeof MAPAS !== 'undefined' && MAPAS[m], me = L.meIsA ? 0 : 1;
  const sites = iaSites(m).map(s => { const p = navNoChao(m, iaPonto(m, s)); return `<span class="am-site" style="left:${mpPct(p.x)};top:${mpPct(p.y)}">${s}</span>`; }).join('');
  const dots = [0, 1].map(i => sim.side[i].players.map((p, j) => { const ag = sim.comp[i][j]; return `<div class="am-p ${i === me ? 'me' : ''}" id="amp${i}_${j}" style="--c:${sim.side[i].team.color}" title="${esc(p.nick)} · ${esc(agentName(ag))}"><i class="am-cone"></i><span class="am-av"><img src="img/agents/${ag}.png" alt="" onerror="this.remove()"></span><b>${esc(p.nick)}</b></div>`; }).join('')).join('');
  return `<section class="arena" id="arena">
    <div class="am-wrap" id="amWrap">
      ${info && info.splash ? `<div class="am-bg" style="background-image:url('${info.splash}')"></div>` : ''}
      <header class="am-top"><div><b>${esc(m)}</b><span id="amRound"></span></div><span class="am-leg"><i style="--c:${sim.side[me].team.color}"></i>${esc(sim.side[me].team.tag)}<i style="--c:${sim.side[1 - me].team.color}"></i>${esc(sim.side[1 - me].team.tag)}</span></header>
      <div class="am-field" id="amField">
        ${info && info.mini ? `<img class="am-mini" src="${info.mini}" alt="" onerror="this.closest('.am-wrap').classList.add('sem-img');this.remove()">` : ''}
        ${sites}
        <div class="am-fx" id="amFx"></div>
        <svg class="am-svg" id="amPlan" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        <svg class="am-svg" id="amShots" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        <div class="am-spike" id="amSpike"><i></i></div>
        ${dots}
      </div>
      <div class="am-call" id="amCall"></div>
      <div class="am-banner" id="amBanner"></div>
    </div>
    <aside class="arena-side" id="arenaSide"><div class="am-feed" id="amFeed"></div></aside>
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
    mpReset(L, `<div class="am-fh">${esc(L.sim.map)} · começo do mapa</div>`);
    if (L.igl && L.igl.cur) mapaPlano();
  }
  if (mapEnded && !MP.tocando) mapaFim(L);
};
function mapaFim(L) {
  const sim = L.sim, w = sim.score[0] > sim.score[1] ? 0 : 1, t = sim.side[w].team;
  mpBanner(`<small>Fim de ${esc(sim.map)}</small>${esc(t.tag)} vence ${Math.max(...sim.score)} a ${Math.min(...sim.score)}`, t.color);
  const rd = mpEl('amRound'); if (rd) rd.textContent = 'Fim de mapa';
}

// ---------------- o placar só muda quando o round termina na tela ----------------
const _updateLiveMapa = updateLive;
updateLive = function (mapEnded) {
  if ((MP.tocando || MP.adiar) && !mapEnded) { MP.pendente = true; return; }
  MP.pendente = false;
  return _updateLiveMapa(mapEnded);
};
function mpSoltaPlacar() { if (MP.pendente && UI.live && UI.live.sim) { MP.pendente = false; _updateLiveMapa(UI.live.sim.done); } }

// ---------------- reprodução do round ----------------
const _tickMapa = tickLive;
tickLive = function () {
  const L = UI.live, sim = L && L.sim, antes = sim ? sim.history.length : 0;
  const d = L && L.igl && L.igl.ready ? L.igl.lastD : null;
  if (MP.tocando) { mpPara(); mpSoltaPlacar(); }
  MP.adiar = !!(L && L.speed >= 1500 && !animOff());   // o placar espera o round terminar na tela
  try { _tickMapa(); } finally { MP.adiar = false; }
  if (L && sim && L.sim === sim && sim.history.length > antes) mapaRound(L, sim.history[sim.history.length - 1], d);
  else mpSoltaPlacar();
};
const _skipMapa = skipMap;
skipMap = function () { mpPara(); MP.pendente = false; return _skipMapa(); };

function mpPlanos(L, d) {
  const sites = iaSites(L.sim.map);
  if (d && d.ch) return d.atk ? { atkPl: { tipo: d.ch.tipo, site: d.ch.bomb }, defSetup: d.opp } : { atkPl: d.opp, defSetup: d.ch.setup };
  return { atkPl: { tipo: pickW({ padrao: 3, rush: 1.5, split: 1.5, fake: 1, lento: 2 }), site: pick(sites) }, defSetup: pickW({ default: 4, aggro: 1, retake: 1, ['stack' + pick(sites)]: 1.2 }) };
}
const linhaAbate = (sim, e) => `<div class="am-k${e.trade ? ' trade' : ''}"><span style="--c:${sim.side[e.i].team.color}">${agIcon(sim.comp[e.i][e.j], 'xs')}<b>${esc(sim.side[e.i].players[e.j].nick)}</b></span><svg viewBox="0 0 16 8" class="am-gun"><path d="M0 3h11l2-2h3v3h-3l-1 2H8L7 4H0z"/></svg><span class="dead" style="--c:${sim.side[e.vi].team.color}">${agIcon(sim.comp[e.vi][e.vj], 'xs')}${esc(sim.side[e.vi].players[e.vj].nick)}</span>${e.trade ? '<em>trade</em>' : e.fb ? '<em>first blood</em>' : ''}</div>`;

function mapaRound(L, ev, d) {
  if (!mpEl('amField')) return;
  const sim = L.sim, m = sim.map, A = ev.atk, me = L.meIsA ? 0 : 1;
  const { atkPl, defSetup } = mpPlanos(L, d);
  const cfg = { m, A, ev, sides: [0, 1].map(i => ({ players: sim.side[i].players, comp: sim.comp[i] })), atkPl, defSetup, esp: d && d.esp ? { i: me, j: d.esp.j, area: d.esp.area } : null, postura: d && d.ch ? { i: me, tipo: d.ch.postura } : null, util: d && d.info && !d.info.guardou ? { i: me, j: d.info.j, ag: d.info.ag, k: d.info.k, onde: d.info.onde } : null };
  let R;
  try { R = simularRound(cfg); } catch (e) { console.error('IA do round', e); return; }
  mpReset(L, `<div class="am-fh">Round ${ev.r} · ${esc(sim.side[A].team.tag)} ${planoTxt({ ...atkPl, site: R.site })} · ${esc(sim.side[1 - A].team.tag)} em ${setupTxt(defSetup)}</div>`);
  const rd = mpEl('amRound'); if (rd) rd.textContent = `Round ${ev.r}`;   // o round que está tocando (o motor já avançou para o próximo)
  const D = L.speed >= 1500 && !animOff() ? Math.min(12000, L.speed - 450) : 0;
  tocarRound(L, R, ev, D);
}

// ---------------- tocador ----------------
function tocarRound(L, R, ev, D) {
  const sim = L.sim, n = R.ag[0].px.length, cor = i => sim.side[i].team.color;
  // ritmo: trechos sem ação passam rápido, a ação passa devagar
  const marcos = R.evs.filter(e => e.tipo !== 'recuo').map(e => e.t), w = new Float32Array(n);
  let tot = 0;
  for (let s = 0, k = 0; s < n; s++) { const t = s * R.dt; while (k < marcos.length && marcos[k] < t - 1.0) k++; const perto = k < marcos.length && marcos[k] < t + 1.8; w[s] = perto ? 1 : 0.3; tot += w[s]; }
  const cum = new Float32Array(n + 1);
  for (let s = 0; s < n; s++) cum[s + 1] = cum[s] + (D ? w[s] / tot * D : 0);
  const realDe = t => { const x = t / R.dt, s = iaClamp(Math.floor(x), 0, n - 1); return cum[s] + (cum[s + 1] - cum[s]) * iaClamp(x - s, 0, 1); };
  const evs = R.evs.map(e => ({ ...e, real: realDe(e.t) }));
  const durReal = (t, dur) => Math.max(250, realDe(t + dur) - realDe(t));
  const ultimo = {};
  const som = (nome, gap = 70) => { if (!D) return; const agora = performance.now(); if (ultimo[nome] && agora - ultimo[nome] < gap) return; ultimo[nome] = agora; sfx(nome); };
  function efeito(e) {
    const ag = sim.side[e.i] && sim.side[e.i].players[e.j];
    switch (e.tipo) {
      case 'tiro':
        if (D) { mpTiro(e, cor(e.i)); som('tiro', 40); if (e.trade) { mpFx('tag', e.x1, e.y1, 1100, `--c:${cor(e.i)}`, 'TRADE'); som('trade'); } }
        mpFeed(linhaAbate(sim, e));
        break;
      case 'morte':
        mpMorre(e.i, e.j, true);
        if (D) { mpFx('skull', e.x, e.y, 900); som('abate', 90); }
        break;
      case 'util':
        if (!D) break;
        if (e.sub === 'smoke') { mpFx('smoke', e.x, e.y, durReal(e.t, e.dur), `--c:${e.cor}`); som('smoke', 400); }
        else if (e.sub === 'flash') { mpFx('flash', e.x, e.y, 700); som('flash', 200); }
        else if (e.sub === 'info') {
          // o drone / lobo / flecha anda pelo caminho até o alvo e faz o scan
          const pts = e.caminho, dur = Math.min(1600, durReal(e.t, 3));
          const ico = habIcon(e.ag, e.k);
          const el = mpFx('drone', pts[0][0], pts[0][1], dur + 900, `--c:${cor(e.i)}`, ico || '<i></i>');
          const nome = habTxt(e.ag, e.k);
          mpFx('tag', pts[0][0], pts[0][1], 1400, `--c:${cor(e.i)}`, esc(nome));
          som('drone', 300);
          if (el) {
            const L2 = navLen(pts.map(([x, y]) => ({ x, y }))), t0 = performance.now();
            const passo = now => { const f = Math.min(1, (now - t0) / dur), p = navAt(pts.map(([x, y]) => ({ x, y })), L2 * f); el.style.left = mpPct(p.x); el.style.top = mpPct(p.y); if (f < 1) requestAnimationFrame(passo); else mpFx('scan', p.x, p.y, 1100, `--c:${cor(e.i)}`); };
            requestAnimationFrame(passo);
          }
        }
        break;
      case 'chamada': if (D) { mpChamada(e.txt, cor(e.i)); som('chamada', 500); } break;
      case 'recuo':   // um rótulo por time de cada vez (o time inteiro recua junto)
        if (D && ag && !(ultimo['recuo' + e.i] && performance.now() - ultimo['recuo' + e.i] < 1500)) { ultimo['recuo' + e.i] = performance.now(); const a = R.ag.find(x => x.i === e.i && x.j === e.j), s = Math.min(n - 1, Math.round(e.t / R.dt)); mpFx('tag mini', a.px[s], a.py[s], 1100, `--c:${cor(e.i)}`, `${esc(sim.side[e.i].team.tag)} recua`); }
        break;
      case 'plantIni': if (D) { mpFx('ring', e.x, e.y, durReal(e.t, 4), `--c:${cor(e.i)}`); som('beep', 300); } break;
      case 'plant': mpSpike('plant', e); if (D) { som('plant'); mpChamada('Spike plantada', cor(e.i)); } mpFeed(`<div class="am-k ev"><span class="ev-ico spike"></span><b>${esc(ag ? ag.nick : '')}</b> planta a spike no ${R.site}</div>`); break;
      case 'defIni': if (D) { mpFx('ring def', (R.spike || {}).x || 0.5, (R.spike || {}).y || 0.5, durReal(e.t, e.falha ? 4.5 : 7), `--c:${cor(e.i)}`); som('beep', 300); } break;
      case 'defuse': mpSpike('def', R.spike); if (D) som('defuse'); mpFeed(`<div class="am-k ev ok"><span class="ev-ico def"></span><b>${esc(ag ? ag.nick : '')}</b> defusa a spike</div>`); break;
      case 'boom': mpSpike('boom', R.spike || e); if (D) { mpFx('blast', e.x, e.y, 1300); const w2 = mpEl('amWrap'); if (w2) { w2.classList.remove('shake'); void w2.offsetWidth; w2.classList.add('shake'); } som('boom'); } mpFeed('<div class="am-k ev bad"><span class="ev-ico boom"></span>A spike explode</div>'); break;
      case 'tempo': if (D) mpChamada('Tempo esgotado', '#9aa3b2'); break;
    }
  }
  const fim = () => {
    MP.tocando = false;
    const w2 = ev.winner, t = sim.side[w2].team;
    mpBanner(`<small>Round ${ev.r} · ${esc(ev.how)}</small>${esc(t.tag)} vence o round`, t.color);
    if (D) sfx(w2 === (L.meIsA ? 0 : 1) ? 'chime' : 'round');
    mpSoltaPlacar();
    if (sim.done) mpDepois(D ? 900 : 0, () => mapaFim(L));
  };
  const posicao = s => { for (const a of R.ag) mpPos(a.i, a.j, a.px[s], a.py[s], a.pf[s]); };
  if (!D) { for (const e of evs) efeito(e); posicao(n - 1); fim(); return; }
  MP.tocando = true;
  let ei = 0;
  const t0 = performance.now();
  const quadro = now => {
    const e = now - t0;
    let lo = 0, hi = n;   // passo atual pela linha do tempo distorcida
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= e) lo = mid; else hi = mid; }
    const s = Math.min(lo, n - 1), s2 = Math.min(s + 1, n - 1), f = cum[s + 1] > cum[s] ? iaClamp((e - cum[s]) / (cum[s + 1] - cum[s]), 0, 1) : 0;
    for (const a of R.ag) {
      let df = a.pf[s2] - a.pf[s]; if (df > Math.PI) df -= 2 * Math.PI; if (df < -Math.PI) df += 2 * Math.PI;
      mpPos(a.i, a.j, a.px[s] + (a.px[s2] - a.px[s]) * f, a.py[s] + (a.py[s2] - a.py[s]) * f, a.pf[s] + df * f);
    }
    while (ei < evs.length && evs[ei].real <= e) efeito(evs[ei++]);
    if (e < D) MP.raf = requestAnimationFrame(quadro);
    else { while (ei < evs.length) efeito(evs[ei++]); posicao(n - 1); fim(); }
  };
  MP.raf = requestAnimationFrame(quadro);
}

// ---------------- prévia do plano enquanto você decide ----------------
function mpSeta(sv, pts, cor, cls = '') {
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', pts.map((q, i) => `${i ? 'L' : 'M'}${(q.x * 100).toFixed(2)} ${(q.y * 100).toFixed(2)}`).join(' '));
  p.setAttribute('class', 'am-arrow ' + cls); p.setAttribute('stroke', cor); p.setAttribute('marker-end', 'url(#amHead)');
  sv.appendChild(p);
}
function mpAnel(sv, c, cor, txt, cls = '', acima = false) {
  const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'am-ring ' + cls);
  g.innerHTML = `<circle cx="${c.x * 100}" cy="${c.y * 100}" r="5" stroke="${cor}"/>${txt ? `<text x="${c.x * 100}" y="${c.y * 100 + (acima ? -6.6 : 8.8)}" fill="${cor}">${esc(txt)}</text>` : ''}`;
  sv.appendChild(g);
}
function mpCentro(m, sup) { const r = iaRegiao(m, sup); if (!r.length) return { x: 0.5, y: 0.5 }; return navNoChao(m, { x: r.reduce((s, k) => s + k.x, 0) / r.length, y: r.reduce((s, k) => s + k.y, 0) / r.length }); }
const mpCaminho = (m, ...pts) => { let out = [pts[0]]; for (let k = 1; k < pts.length; k++) out = out.concat(navPath(m, pts[k - 1], pts[k]).slice(1)); return out; };
function mapaPlano() {
  const L = UI.live, d = L && L.igl && L.igl.cur, sv = mpEl('amPlan'); if (!sv || !d || !document.createElementNS) return;
  const sim = L.sim, m = sim.map, me = L.meIsA ? 0 : 1, ch = L.igl.choice, cor = sim.side[me].team.color;
  mpReset(L);
  sv.innerHTML = `<defs><marker id="amHead" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#f3efe9"/></marker></defs>`;
  const sp = iaSpawns(m, d.atk)[0];
  if (d.stage === 'info' && ch.util !== undefined && ch.util !== 'guardar' && ch.utilOnde) { const u = d.util[ch.util]; if (u) mpAnel(sv, mpCentro(m, ch.utilOnde), '#ffd36b', habTxt(u.ag, u.k), 'pulse'); }
  if (d.info && !d.info.guardou) mpAnel(sv, mpCentro(m, d.info.onde), d.info.seen >= 3 ? '#ff4655' : '#ffd36b', `${d.info.seen} inimigo${d.info.seen === 1 ? '' : 's'}`);
  if (d.atk && ch.bomb) {
    const x = ch.bomb, pt = navNoChao(m, iaPonto(m, x)), outro = iaSites(m).find(s => s !== x), meio = iaMeio(m).length ? mpCentro(m, 'Meio') : null, t = ch.tipo || 'padrao';
    if (t === 'fake' && outro) { const fo = navNoChao(m, iaPonto(m, outro)); mpSeta(sv, mpCaminho(m, sp, fo), cor, 'fina'); mpSeta(sv, mpCaminho(m, fo, pt), cor); }
    else mpSeta(sv, mpCaminho(m, sp, pt), cor, t === 'rush' ? 'grossa' : '');
    if (t === 'split' && meio) mpSeta(sv, mpCaminho(m, sp, meio, pt), cor);
    if (t === 'lento') for (const r of regioesDe(m)) if (r !== x) mpSeta(sv, mpCaminho(m, sp, mpCentro(m, r)), cor, 'fina');
  }
  if (!d.atk && ch.setup) { const dist = distDefesa(ch.setup, regioesDe(m)); for (const r in dist) if (dist[r]) mpAnel(sv, mpCentro(m, r), cor, `${dist[r]} ${r === 'Meio' ? 'no meio' : 'no ' + r}`, '', true); }
  if (ch.espJ !== undefined && ch.espJ !== 'none' && ch.espArea) {
    const c = iaCall(m).find(k => k.sup + '|' + k.reg === ch.espArea);
    if (c) { const j = +ch.espJ, alvo = navNoChao(m, c), de = mpSpawnPos(m, d.atk, j); mpSeta(sv, mpCaminho(m, de, alvo), '#5fd3ff', 'tracejada'); mpPos(me, j, alvo.x, alvo.y); mpAnel(sv, alvo, '#5fd3ff', sim.side[me].players[j].nick, 'pulse'); }
  }
  mpFeed(`<div class="am-fh">Round ${sim.round + 1} · planejando a call</div><p class="am-hint">As setas mostram o caminho do plano. O anel azul é quem vai dominar o espaço.</p>`, true);
}
