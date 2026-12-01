// =====================================================================
//  MÚSICA: music/tema.mp3 em loop, com volume baixo.
//  O arquivo fica só no seu PC (a pasta music/ não vai para o GitHub).
// =====================================================================
const TEMA = 'music/tema.mp3';
// limpa configurações antigas (lo-fi, hino e arquivo escolhido não existem mais)
for (const k of ['modo', 'modoEscolhido', 'arquivoNome', 'temaLocal']) delete CFG.audio[k];

// volume do arquivo: curva quadrática (o ouvido percebe volume em escala log). Padrão 0.35 → ~19%, slider no máximo → 100%
const volArquivo = v => Math.min(1, Math.pow(Math.max(0, +v) / 0.8, 2));

// existe music/tema.mp3? (procura uma vez só por carregamento, para não encher o console de 404)
let _temaBusca = null;
function acharTema() {
  if (_temaBusca) return _temaBusca;
  if (typeof Audio === 'undefined') return _temaBusca = Promise.resolve(false);
  return _temaBusca = new Promise(ok => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => ok(true); a.onerror = () => ok(false); a.src = TEMA; });
}
// o tema vai inteiro para a memória: servidores simples (python -m http.server) não deixam o
// navegador voltar ao início do arquivo, e aí o loop trava. Pelo blob o loop funciona em qualquer lugar.
let _temaUrl = null;
async function urlTema() {
  if (_temaUrl) return _temaUrl;
  try { const r = await fetch(TEMA); if (!r.ok) throw r.status; _temaUrl = URL.createObjectURL(await r.blob()); }
  catch (e) { return TEMA; }   // file:// não deixa usar fetch: toca direto do arquivo
  return _temaUrl;
}

// o aviso de "sem música" só faz sentido rodando no seu PC; no site hospedado o jogo segue só com os efeitos
let _semTemaAvisado = typeof location === 'undefined' || !(location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
async function musicStart() {
  if (!CFG.audio.on || AUDIO.playing) return;
  AUDIO.playing = true;
  if (!(await acharTema())) {
    AUDIO.playing = false;
    if (!_semTemaAvisado) { _semTemaAvisado = true; toast('Sem música: coloque um arquivo em music/tema.mp3'); }
    return;
  }
  if (AUDIO.el) { AUDIO.el.volume = volArquivo(CFG.audio.music); try { await AUDIO.el.play(); } catch (e) { AUDIO.playing = false; } return; }
  const url = await urlTema();
  if (!AUDIO.playing) return;   // o som foi desligado enquanto carregava
  AUDIO.el = new Audio(url);
  AUDIO.el.loop = true; AUDIO.el.volume = volArquivo(CFG.audio.music);
  try { await AUDIO.el.play(); } catch (e) { AUDIO.playing = false; }
}
function musicStop() { AUDIO.playing = false; if (AUDIO.el) AUDIO.el.pause(); }

// ---------------- painel do microfone ----------------
function audioPop() {
  return `<div class="audio-pop" onclick="event.stopPropagation()"><button class="btn sm ${CFG.audio.on ? '' : 'acc'}" onclick="audioToggle();refreshAudioPop()">${CFG.audio.on ? 'Som ligado · clique para silenciar' : 'Som desligado · clique para ligar'}</button><label>Música<input type="range" min="0" max="0.8" step="0.05" value="${CFG.audio.music}" oninput="audioVol('music',this.value)"></label><label>Efeitos<input type="range" min="0" max="1" step="0.05" value="${CFG.audio.sfx}" oninput="audioVol('sfx',this.value)"></label>
  <small>Tocando em loop: ${esc(TEMA.split('/').pop())}</small></div>`;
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
lsSet('vm_cfg', CFG);
