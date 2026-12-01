// =====================================================================
//  UI VIVA — animações, contadores, destaques na partida e controle de som
// =====================================================================
const flashEl = (() => { const d = document.createElement('div'); d.id = 'flash'; document.body.appendChild(d); return d; })();
function flash(txt, cls = '') {
  flashEl.className = ''; void flashEl.offsetWidth;
  flashEl.innerHTML = `<span>${txt}</span>`; flashEl.className = 'show ' + cls;
  clearTimeout(flashEl._t); flashEl._t = setTimeout(() => flashEl.className = '', 1700);
}

// controle de som no topo e na abertura
function audioCtl() {
  return `<div class="audio-ctl"><button class="iconbtn audio-btn ${CFG.audio.on ? 'on' : ''}" title="Música e sons" onclick="audioToggle()">${ic('mic')}</button>
  <div class="audio-pop"><label>Música<input type="range" min="0" max="0.8" step="0.05" value="${CFG.audio.music}" oninput="audioVol('music',this.value)"></label><label>Efeitos<input type="range" min="0" max="1" step="0.05" value="${CFG.audio.sfx}" oninput="audioVol('sfx',this.value)"></label><small>Trilha lo-fi gerada ao vivo</small></div></div>`;
}
const _shellFx = shell;
shell = function (inner) { return _shellFx(inner).replace('<div class="brand-r"', audioCtl() + '<div class="brand-r"'); };
const _renderStartFx = renderStart;
renderStart = function () { _renderStartFx(); app().insertAdjacentHTML('beforeend', `<div class="audio-float">${audioCtl()}</div>`); };

// animação de entrada ao trocar de aba
let lastTab = null;
const _renderFx = render;
render = function () {
  _renderFx();
  const main = document.getElementById('main');
  if (main && UI.tab !== lastTab) { main.classList.add('enter'); setTimeout(() => main.classList.remove('enter'), 900); countUp(); }
  lastTab = UI.tab;
};
function countUp() {
  document.querySelectorAll('.money-big').forEach(el => {
    const m = el.innerHTML.match(/US\$ (-?[\d.]+)(M|k)/); if (!m) return;
    const alvo = parseFloat(m[1]), suf = m[2], dec = suf === 'M' ? 2 : 0, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3); el.innerHTML = el.innerHTML.replace(/US\$ -?[\d.]+(M|k)/, `US$ ${(alvo * e).toFixed(dec)}${suf}`); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const _goTabFx = goTab;
goTab = function (k) { if (k !== UI.tab && !UI.live) sfx('tab'); _goTabFx(k); };
const _toastFx = toast;
toast = function (msg) { sfx('pop'); _toastFx(msg); };

// sons e destaques
const _setCoachFx = setCoachProfile;
setCoachProfile = function (id) { _setCoachFx(id); sfx('chime'); setTimeout(() => flash('Contrato assinado!', 'gold'), 50); };
const _seriesDoneFx = seriesDone;
seriesDone = function () {
  const L = UI.live, won = L && L.wins[L.meIsA ? 0 : 1] > L.wins[L.meIsA ? 1 : 0];
  _seriesDoneFx();
  sfx(won ? 'win' : 'loss');
  if (won) flash('Vitória!', 'win');
};
const _updateLiveFx = updateLive;
updateLive = function (mapEnded) {
  const L = UI.live, novos = L ? L.feed.slice(L.fedCount || 0) : [];
  _updateLiveFx(mapEnded);
  if (!L) return;
  const big = novos.find(f => f.cls === 'big' && /ACE|CLUTCH|ECO VENCIDO/i.test(f.t));
  if (big) { sfx('big'); flash(/ACE/i.test(big.t) ? 'ACE!' : /CLUTCH/i.test(big.t) ? 'CLUTCH!' : 'ECO WIN!', 'gold'); }
  else if (novos.length && !mapEnded) sfx('round');
  if (mapEnded) { const sim = L.sim, mine = L.meIsA ? 0 : 1; sfx(sim.score[mine] > sim.score[1 - mine] ? 'chime' : 'loss'); }
  const sc = document.getElementById('hudScore'); if (sc && novos.length) { sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump'); }
};

// ---------------- animações: ligadas por padrão, com opção em Config ----------------
// on = sempre animar · auto = segue o "movimento reduzido" do sistema · off = sem animações
CFG.anim = CFG.anim || 'on';
const sistemaReduz = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function aplicarAnim() {
  const h = document.documentElement;
  if (h.classList) h.classList.toggle('anim-off', CFG.anim === 'off' || (CFG.anim === 'auto' && sistemaReduz()));
}
function setAnim(v) { CFG.anim = v; lsSet('vm_cfg', CFG); aplicarAnim(); render(); toast(v === 'off' ? 'Animações desligadas' : 'Animações ligadas'); }
aplicarAnim();
const _fotosAnim = SCREENS.fotos;
SCREENS.fotos = function () {
  const ops = [['on', 'Ligadas'], ['auto', 'Seguir o sistema'], ['off', 'Desligadas']];
  const painel = `<section class="panel"><div class="ph"><h3>Animações</h3></div><div class="pb">
    <div class="seg">${ops.map(([k, n]) => `<button class="${CFG.anim === k ? 'on' : ''}" onclick="setAnim('${k}')">${n}</button>`).join('')}</div>
    <p class="hint" style="margin-bottom:0">Transições de tela, efeitos de partida e a vitrine da abertura. "Seguir o sistema" desliga tudo quando os efeitos de animação do Windows estão desligados${sistemaReduz() ? ' (como neste PC agora)' : ''}.</p></div></section>`;
  return _fotosAnim().replace('<section class="panel"><div class="ph"><h3>Pacote & save</h3>', painel + '<section class="panel"><div class="ph"><h3>Pacote & save</h3>');
};
