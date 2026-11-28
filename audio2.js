// =====================================================================
//  ÁUDIO 2: três modos de trilha
//  - lofi: trilha calma gerada (padrão quando não existe music/tema.mp3)
//  - hino: hino épico original, gerado ao vivo (tambores, metais e coro)
//  - arquivo: music/tema.mp3 (vira o padrão se existir) ou uma música escolhida pelo usuário, em loop e com volume baixo
// =====================================================================
CFG.audio.modo = CFG.audio.modo || 'lofi';
const _scheduleLofi = scheduleBar;

// ---------------- hino épico (original) ----------------
// Ré menor, 92 BPM. Progressão heroica i - VI - III - VII (Dm - Bb - F - C)
const HINO = { bpm: 92, prog: [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]] };
const hinoBeat = () => 60 / HINO.bpm;
function saw(dest, f, t, d, v, lp) { tone(dest, { f, t, d, type: 'sawtooth', v, a: 0.04, r: Math.min(0.5, d * 0.5), lp }); }
function tambor(dest, t, forte) { tone(dest, { f: forte ? 70 : 95, t, d: 0.5, v: forte ? 0.32 : 0.18, a: 0.004, r: 0.45, slide: 0.4 }); noise(dest, { t, d: 0.12, v: forte ? 0.05 : 0.025, hp: 400 }); }
function scheduleHino(t) {
  const m = AUDIO.music, b = hinoBeat(), bar = b * 4, rel = t - AUDIO.ctx.currentTime, n = AUDIO.bar, ch = HINO.prog[n % 4];
  const secao = Math.floor(n / 8) % 4;      // 0 intro, 1 build, 2 refrão, 3 respiro
  // cordas graves sustentadas
  ch.forEach(k => saw(m, mtof(k - 12), rel, bar * 1.02, 0.022, 700));
  // coro (senoides levemente desafinadas)
  if (secao >= 1) ch.forEach((k, i) => [0, 0.08].forEach(dt => tone(m, { f: mtof(k + 12) * (1 + dt / 100), t: rel, d: bar, type: 'sine', v: 0.018, a: 0.8, r: 1.2 })));
  // tambores: pulso de guerra
  for (let i = 0; i < 4; i++) tambor(m, rel + i * b, i === 0 || (secao === 2 && i === 2));
  if (secao === 2) for (let i = 0; i < 8; i++) noise(m, { t: rel + i * b / 2 + b / 4, d: 0.06, v: 0.02, hp: 2500 });
  if (n % 8 === 7) for (let i = 0; i < 8; i++) noise(m, { t: rel + 2 * b + i * b / 4, d: 0.08, v: 0.012 + i * 0.004, hp: 1500 });   // virada
  // metais (stabs) e melodia heroica no refrão
  if (secao >= 1) [0, 1.5, 2].forEach(x => ch.forEach(k => saw(m, mtof(k), rel + x * b, b * 0.45, 0.016, 1800)));
  if (secao === 2) { const mel = [ch[2] + 12, ch[1] + 12, ch[0] + 12, ch[1] + 12]; mel.forEach((k, i) => saw(m, mtof(k), rel + i * b, b * 0.9, 0.02, 2600)); }
  // arpejo de abertura
  if (secao === 0 || secao === 3) for (let i = 0; i < 8; i++) tone(m, { f: mtof(ch[i % 3] + 24), t: rel + i * b / 2, d: 0.4, type: 'triangle', v: 0.022, a: 0.005, r: 0.35 });
  AUDIO.bar++;
  return bar;
}

// ---------------- música do usuário (IndexedDB) ----------------
function idb() { return new Promise((ok, err) => { const r = indexedDB.open('vm_audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error); }); }
async function salvarMusica(file) { const db = await idb(); return new Promise(ok => { const tx = db.transaction('f', 'readwrite'); tx.objectStore('f').put({ blob: file, nome: file.name }, 'tema'); tx.oncomplete = ok; }); }
async function lerMusica() { try { const db = await idb(); return await new Promise(ok => { const q = db.transaction('f').objectStore('f').get('tema'); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch (e) { return null; } }
// música colocada na pasta music/ do projeto (ex.: music/tema.mp3), que não vai para o GitHub
const TEMA_LOCAL = ['music/tema.mp3'];
let _temaBusca = null;   // procura uma vez só por carregamento (evita vários 404 no console)
function acharTemaLocal() {
  return _temaBusca = _temaBusca || buscarTema();
}
function buscarTema() {
  if (typeof Audio === 'undefined') return Promise.resolve(null);
  return new Promise(ok => {
    let i = 0;
    const tenta = () => {
      if (i >= TEMA_LOCAL.length) return ok(null);
      const src = TEMA_LOCAL[i++], a = new Audio();
      a.preload = 'metadata';
      a.onloadedmetadata = () => ok(src);
      a.onerror = tenta;
      a.src = src;
    };
    tenta();
  });
}
// volume do arquivo: curva quadrática (o ouvido percebe volume em escala log). Padrão 0.35 → ~19%, slider no máximo → 100%
const volArquivo = v => Math.min(1, Math.pow(Math.max(0, +v) / 0.8, 2));
// o tema vai inteiro para a memória: servidores simples (python -m http.server) não deixam o
// navegador voltar ao início do arquivo, e aí o loop trava. Pelo blob o loop funciona em qualquer lugar.
let _temaUrl = null;
async function urlTemaLocal(src) {
  if (_temaUrl) return _temaUrl;
  try { const r = await fetch(src); if (!r.ok) throw r.status; _temaUrl = URL.createObjectURL(await r.blob()); }
  catch (e) { return src; }   // file:// não deixa usar fetch: toca direto do arquivo
  return _temaUrl;
}
async function tocarArquivo() {
  const rec = await lerMusica();
  const local = rec ? null : await acharTemaLocal();
  if (!rec && !local) { toast('Coloque sua música em music/tema.mp3 ou escolha um arquivo'); return false; }
  const url = rec ? URL.createObjectURL(rec.blob) : await urlTemaLocal(local);
  if (!AUDIO.playing) return false;   // o som foi desligado enquanto carregava
  if (AUDIO.el) AUDIO.el.pause();
  AUDIO.el = new Audio(url);
  AUDIO.el.loop = true; AUDIO.el.volume = volArquivo(CFG.audio.music);
  try { await AUDIO.el.play(); } catch (e) { return false; }
  CFG.audio.arquivoNome = rec ? rec.nome : local.split('/').pop(); lsSet('vm_cfg', CFG);
  return true;
}
async function escolherMusica(input) {
  const f = input.files[0]; if (!f) return;
  if (!/^audio\//.test(f.type)) { toast('Escolha um arquivo de áudio (mp3, ogg, wav...)'); return; }
  await salvarMusica(f);
  CFG.audio.arquivoNome = f.name; trocarModo('arquivo');
}

// ---------------- controle ----------------
musicStart = function () {
  if (!CFG.audio.on) return;
  if (CFG.audio.modo === 'arquivo') { AUDIO.playing = true; tocarArquivo().then(ok => { if (!ok) { AUDIO.playing = false; } }); return; }
  if (!audioInit() || AUDIO.playing) return;
  if (AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume();
  AUDIO.playing = true; AUDIO.bar = 0; AUDIO.next = AUDIO.ctx.currentTime + 0.1;
  const loop = () => {
    while (AUDIO.next < AUDIO.ctx.currentTime + 1.5) {
      if (CFG.audio.modo === 'hino') AUDIO.next += scheduleHino(AUDIO.next);
      else { _scheduleLofi(AUDIO.next); AUDIO.next += BEAT * 4; }
    }
  };
  loop(); AUDIO.timer = setInterval(loop, 400);
};
musicStop = function () { AUDIO.playing = false; clearInterval(AUDIO.timer); if (AUDIO.el) AUDIO.el.pause(); };
function trocarModo(m) {
  CFG.audio.modo = m; CFG.audio.modoEscolhido = true; lsSet('vm_cfg', CFG);
  musicStop();
  if (AUDIO.music && AUDIO.ctx) { AUDIO.music.gain.setValueAtTime(0, AUDIO.ctx.currentTime); AUDIO.music.gain.setTargetAtTime(CFG.audio.music, AUDIO.ctx.currentTime + 0.3, 0.3); }
  if (CFG.audio.on) setTimeout(musicStart, 120);
  document.querySelectorAll('.audio-pop').forEach(el => el.outerHTML = audioPop());
}
const _audioVolFile = audioVol;
audioVol = function (kind, v) { _audioVolFile(kind, v); if (kind === 'music' && AUDIO.el) AUDIO.el.volume = volArquivo(v); };
const _audioToggle2 = audioToggle;
audioToggle = function () { _audioToggle2(); if (!CFG.audio.on && AUDIO.el) AUDIO.el.pause(); };
function audioPop() {
  const m = CFG.audio.modo;
  return `<div class="audio-pop" onclick="event.stopPropagation()"><button class="btn sm ${CFG.audio.on ? '' : 'acc'}" onclick="audioToggle();refreshAudioPop()">${CFG.audio.on ? 'Som ligado · clique para silenciar' : 'Som desligado · clique para ligar'}</button><label>Música<input type="range" min="0" max="0.8" step="0.05" value="${CFG.audio.music}" oninput="audioVol('music',this.value)"></label><label>Efeitos<input type="range" min="0" max="1" step="0.05" value="${CFG.audio.sfx}" oninput="audioVol('sfx',this.value)"></label>
  <div class="seg modo">${[['lofi', 'Lo-fi'], ['hino', 'Hino épico'], ['arquivo', 'Minha música']].map(([k, n]) => `<button class="${m === k ? 'on' : ''}" onclick="${k === 'arquivo' && !CFG.audio.arquivoNome ? "document.getElementById('musicfile').click()" : `trocarModo('${k}')`}">${n}</button>`).join('')}</div>
  <label class="upl" style="justify-content:center">${ic('upload', 'sm')} ${CFG.audio.arquivoNome ? 'Trocar arquivo' : 'Escolher arquivo de música'}<input id="musicfile" type="file" accept="audio/*" hidden onchange="escolherMusica(this)"></label>
  <small>${m === 'arquivo' && CFG.audio.arquivoNome ? 'Tocando em loop: ' + esc(CFG.audio.arquivoNome) : m === 'hino' ? 'Hino original gerado ao vivo' : 'Trilha lo-fi gerada ao vivo'}</small></div>`;
}
// o painel abre com o mouse em cima e fica preso aberto ao clicar no microfone
audioCtl = function () {
  return `<div class="audio-ctl ${UI.audioOpen ? 'open' : ''}"><button class="iconbtn audio-btn ${CFG.audio.on ? 'on' : ''}" title="Música e sons" onclick="toggleAudioPanel(event)">${ic('mic')}</button>${audioPop()}</div>`;
};
function toggleAudioPanel(e) {
  if (e) e.stopPropagation();
  UI.audioOpen = !UI.audioOpen;
  document.querySelectorAll('.audio-ctl').forEach(el => el.classList.toggle('open', UI.audioOpen));
}
function refreshAudioPop() { document.querySelectorAll('.audio-pop').forEach(el => el.outerHTML = audioPop()); }
document.addEventListener('click', e => {
  if (!UI.audioOpen || (e.target.closest && e.target.closest('.audio-ctl'))) return;
  UI.audioOpen = false;
  document.querySelectorAll('.audio-ctl.open').forEach(el => el.classList.remove('open'));
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.audioOpen) toggleAudioPanel(); });

// se existir music/tema.* e o usuário ainda não escolheu um modo, o tema passa a ser a trilha padrão
acharTemaLocal().then(src => {
  if (!src) return;
  CFG.audio.temaLocal = src;
  if (!CFG.audio.arquivoNome) CFG.audio.arquivoNome = src.split('/').pop();
  if (!CFG.audio.modoEscolhido) { CFG.audio.modo = 'arquivo'; if (AUDIO.playing) { musicStop(); musicStart(); } }
  lsSet('vm_cfg', CFG);
});
