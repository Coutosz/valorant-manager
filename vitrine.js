// =====================================================================
//  VITRINE DA TELA INICIAL
//  As estrelas da VCT passam uma a uma (começa pelo aspas): faixa diagonal
//  na cor do time, entrada com glitch, nome revelado e barra de progresso.
// =====================================================================
const VT = { on: false, i: 0, lista: null, timer: null, troca: null, HOLD: 5600, ENTRA: 380, MAX: 20 };

// a estrela de cada time da VCT (tier 1) que tem foto, da maior para a menor nota, com o aspas na frente
function vitrineLista() {
  if (VT.lista) return VT.lista;
  const tier1 = new Set(LEAGUES.filter(l => l.tier === 1).map(l => l.id));
  const arr = [];
  for (const t of TEAMS) {
    if (!tier1.has(t.l)) continue;
    const ps = t.p.split(';').map((raw, i) => {
      const [nick, r, acs] = raw.split('|');
      return { nick, r: +r || 0, acs: +acs || 0, role: rawRole(raw, i), ovr: estOvr(raw, t.m) };
    }).filter(p => photoUrl(p.nick)).sort((a, b) => b.ovr - a.ovr);
    const p = ps.find(x => x.nick === 'aspas') || ps[0];
    if (p) arr.push({ ...p, team: t.n, tag: t.t, cor: t.c });
  }
  arr.sort((a, b) => b.ovr - a.ovr);
  const ini = arr.findIndex(p => p.nick === 'aspas');
  if (ini > 0) arr.unshift(arr.splice(ini, 1)[0]);
  return VT.lista = arr.slice(0, VT.MAX);
}

// cores muito apagadas (preto, azul-marinho) somem na faixa: clareia só essas
function corViva(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return '#ff4655';
  const n = parseInt(m[1], 16); let c = [n >> 16, (n >> 8) & 255, n & 255];
  const max = Math.max(...c);
  if (max < 120) { const k = (120 - max) / 255 + 0.25; c = c.map(v => v + (255 - v) * k); }
  return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function vtPreload(p, ok) {
  if (typeof Image === 'undefined') return ok && ok();
  const im = new Image(); let feito = false;
  const fim = () => { if (!feito) { feito = true; ok && ok(); } };
  im.onload = im.onerror = fim; im.src = photoUrl(p.nick);
  if (ok) setTimeout(fim, 1500);   // foto lenta não trava a vitrine
}

function vtBase() {
  const bg = document.getElementById('bg');
  bg.dataset.key = 'vitrine';
  bg.innerHTML = `<div class="art vitrine">
    <div class="stripe"></div><div class="aglow"></div>
    <div class="vt-names"></div><div class="vt-logos"></div><div class="vt-stage"></div><div class="ht"></div>
    <div class="vt-wipe"><i></i><i></i></div>
    <div class="vt-cap"></div>
    <div class="vt-prog"><span class="vt-n"></span><div class="vt-bar"></div></div>
  </div><div class="vig"></div>`;
  const art = bg.querySelector('.vitrine');
  if (art) art.style.setProperty('--hold', VT.HOLD + 'ms');
  return art;
}

function vtMostrar(p) {
  const art = document.querySelector('#bg .vitrine');
  if (!art) return;
  const q = s => art.querySelector(s), cor = corViva(p.cor), L = vitrineLista();
  // 1) a faixa na cor do próximo time cruza a arte
  const w = q('.vt-wipe'); w.style.setProperty('--wc', cor); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
  // 2) quem está na tela sai
  art.querySelectorAll('.vt-slide:not(.out), .vt-logos .alogo:not(.out), .vt-names .aname:not(.out)').forEach(el => { el.classList.add('out'); setTimeout(() => el.remove(), 700); });
  q('.vt-cap').classList.add('out');
  // 3) com a faixa cobrindo, entra o próximo
  clearTimeout(VT.troca);
  VT.troca = setTimeout(() => {
    if (!VT.on) return;
    art.style.setProperty('--vt', cor);
    const foto = esc(photoUrl(p.nick));
    q('.vt-stage').insertAdjacentHTML('beforeend', `<div class="vt-slide in"><img src="${foto}" alt="" onerror="this.parentNode.remove()"><div class="vt-slice a"><img src="${foto}" alt=""></div><div class="vt-slice b"><img src="${foto}" alt=""></div></div>`);
    q('.vt-logos').insertAdjacentHTML('beforeend', `<img class="alogo" src="${esc(logoSrc(p.tag, p.cor))}" alt="" onerror="this.remove()">`);
    q('.vt-names').insertAdjacentHTML('beforeend', `<div class="aname">${esc(p.team)}</div>`);
    const nome = realName(p.nick), cap = q('.vt-cap');
    cap.className = 'vt-cap';
    cap.innerHTML = `<div class="vt-eb"><i></i>Estrela · ${esc(p.team)}</div>
      <b class="vt-nick">${esc(p.nick)}</b>
      <div class="vt-line">${flagImg(p.nick)}${nome ? `<span>${esc(nome)}</span>` : ''}<span class="role-${p.role}">${p.role}</span></div>
      <div class="vt-stats"><span>Rating <b>${p.r.toFixed(2)}</b></span><span>ACS <b>${p.acs}</b></span><span>OVR <b>${p.ovr}</b></span></div>`;
    q('.vt-n').textContent = String(VT.i + 1).padStart(2, '0') + ' / ' + String(L.length).padStart(2, '0');
    q('.vt-bar').innerHTML = '<i class="run"></i>';
  }, VT.ENTRA);
  vtPreload(L[(VT.i + 1) % L.length]);   // a próxima foto já fica pronta
}

function vtProximo() {
  clearTimeout(VT.timer);
  if (!VT.on) return;
  const L = vitrineLista();
  VT.i = (VT.i + 1) % L.length;
  vtPreload(L[VT.i], () => {
    if (!VT.on) return;
    vtMostrar(L[VT.i]);
    VT.timer = setTimeout(vtProximo, VT.HOLD);
  });
}

function vitrineStart() {
  if (VT.on && document.querySelector('#bg .vitrine')) return;   // já está rodando: não volta pro começo
  const L = vitrineLista();
  if (!L.length || !vtBase()) return;
  VT.on = true;
  vtMostrar(L[VT.i]);
  clearTimeout(VT.timer); VT.timer = setTimeout(vtProximo, VT.HOLD);
}
function vitrineStop() {
  VT.on = false; clearTimeout(VT.timer); clearTimeout(VT.troca);
  const bg = document.getElementById('bg');
  if (bg.dataset.key === 'vitrine') bg.dataset.key = '';   // o renderBg redesenha o fundo normal
}

// ---------------- integração ----------------
const vtNaAbertura = () => !S && UI.startStep !== 'new';
const _renderBgVt = renderBg;
renderBg = function (...a) {
  if (VT.on && vtNaAbertura()) return;   // na abertura quem manda no fundo é a vitrine
  if (VT.on) vitrineStop();
  return _renderBgVt(...a);
};
const _renderStartVt = renderStart;
renderStart = function () { _renderStartVt(); if (vtNaAbertura()) vitrineStart(); };
