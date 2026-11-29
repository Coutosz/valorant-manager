// =====================================================================
//  ÁUDIO — efeitos sonoros suaves sintetizados no navegador (Web Audio).
//  A música é o arquivo music/tema.mp3 (veja audio2.js).
// =====================================================================
const AUDIO = { ctx: null, master: null, sfx: null, playing: false, el: null };
CFG.audio = Object.assign({ music: 0.35, sfx: 0.55, on: true }, CFG.audio || {});

function audioInit() {
  if (AUDIO.ctx) return AUDIO.ctx;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  const ctx = AUDIO.ctx = new C();
  AUDIO.master = ctx.createGain(); AUDIO.master.gain.value = CFG.audio.on ? 1 : 0; AUDIO.master.connect(ctx.destination);
  AUDIO.sfx = ctx.createGain(); AUDIO.sfx.gain.value = CFG.audio.sfx; AUDIO.sfx.connect(AUDIO.master);
  return ctx;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function tone(dest, { f, t = 0, d = 0.4, type = 'sine', v = 0.2, a = 0.01, r = 0.3, lp = 0, slide = 0 }) {
  const ctx = AUDIO.ctx, t0 = ctx.currentTime + t;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t0 + d);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.setValueAtTime(v, t0 + Math.max(a, d - r)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  let node = o;
  if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
  node.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + d + 0.05);
}
function noise(dest, { t = 0, d = 0.08, v = 0.05, hp = 6000, lp = 0, sopro = false }) {
  const ctx = AUDIO.ctx, t0 = ctx.currentTime + t;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate), ch = buf.getChannelData(0);
  // sopro: sobe e desce devagar (smoke); senão, ataque seco (tiro, explosão)
  for (let i = 0; i < ch.length; i++) { const k = i / ch.length; ch[i] = (Math.random() * 2 - 1) * (sopro ? Math.sin(Math.PI * k) : 1 - k); }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v;
  let fim = f;
  if (lp) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(lp, t0); if (sopro) l.frequency.exponentialRampToValueAtTime(Math.max(80, lp * 0.3), t0 + d); f.connect(l); fim = l; }
  s.connect(f); fim.connect(g); g.connect(dest); s.start(t0);
}

// ---------------- efeitos sonoros ----------------
const SFX = {
  click: () => tone(AUDIO.sfx, { f: 700, d: 0.07, v: 0.08, a: 0.004, r: 0.05, slide: 1.25 }),
  tab: () => { tone(AUDIO.sfx, { f: 520, d: 0.12, v: 0.06, a: 0.01, r: 0.1, slide: 1.4 }); noise(AUDIO.sfx, { d: 0.1, v: 0.015, hp: 3000 }); },
  pop: () => tone(AUDIO.sfx, { f: 880, d: 0.12, v: 0.07, a: 0.005, r: 0.1, slide: 0.8 }),
  chime: () => [72, 76, 79, 84].forEach((n, i) => tone(AUDIO.sfx, { f: mtof(n), t: i * 0.09, d: 0.8, v: 0.07, a: 0.01, r: 0.7, type: 'triangle' })),
  win: () => [67, 71, 74, 79, 83].forEach((n, i) => tone(AUDIO.sfx, { f: mtof(n), t: i * 0.11, d: 1, v: 0.08, a: 0.01, r: 0.8, type: 'triangle' })),
  loss: () => [64, 62, 59].forEach((n, i) => tone(AUDIO.sfx, { f: mtof(n), t: i * 0.18, d: 0.9, v: 0.06, a: 0.02, r: 0.7, type: 'sine' })),
  round: () => tone(AUDIO.sfx, { f: 990, d: 0.06, v: 0.03, a: 0.003, r: 0.05 }),
  big: () => [79, 84, 88].forEach((n, i) => tone(AUDIO.sfx, { f: mtof(n), t: i * 0.06, d: 0.6, v: 0.06, a: 0.005, r: 0.5, type: 'triangle' })),
  // ação no mapa ao vivo: curtos, secos e baixos (tocam muitas vezes por round)
  tiro: () => { noise(AUDIO.sfx, { d: 0.06, v: 0.045, hp: 700, lp: 5200 }); tone(AUDIO.sfx, { f: 140, d: 0.09, v: 0.06, a: 0.002, r: 0.08, slide: 0.45 }); noise(AUDIO.sfx, { t: 0.085, d: 0.05, v: 0.028, hp: 900, lp: 4200 }); },
  abate: () => tone(AUDIO.sfx, { f: 1568, d: 0.16, v: 0.03, a: 0.003, r: 0.14, type: 'triangle' }),
  trade: () => [1175, 1568].forEach((f, i) => tone(AUDIO.sfx, { f, t: i * 0.06, d: 0.1, v: 0.028, a: 0.003, r: 0.08, type: 'triangle' })),
  smoke: () => noise(AUDIO.sfx, { d: 0.9, v: 0.035, hp: 120, lp: 1100, sopro: true }),
  flash: () => { tone(AUDIO.sfx, { f: 2400, d: 0.32, v: 0.02, a: 0.004, r: 0.28, slide: 1.5 }); noise(AUDIO.sfx, { d: 0.16, v: 0.018, hp: 3500 }); },
  drone: () => tone(AUDIO.sfx, { f: 210, d: 0.55, v: 0.016, a: 0.05, r: 0.3, type: 'sawtooth', lp: 800, slide: 1.25 }),
  chamada: () => tone(AUDIO.sfx, { f: 620, d: 0.12, v: 0.03, a: 0.005, r: 0.1, slide: 1.2 }),
  beep: () => [0, 0.16].forEach(t => tone(AUDIO.sfx, { f: 1320, t, d: 0.07, v: 0.03, a: 0.003, r: 0.05 })),
  plant: () => { [0, 0.12, 0.24].forEach(t => tone(AUDIO.sfx, { f: 1480, t, d: 0.06, v: 0.035, a: 0.003, r: 0.05 })); tone(AUDIO.sfx, { f: 196, t: 0.32, d: 0.6, v: 0.045, a: 0.01, r: 0.5, type: 'triangle' }); },
  defuse: () => [72, 76, 79, 84].forEach((n, i) => tone(AUDIO.sfx, { f: mtof(n), t: i * 0.07, d: 0.5, v: 0.04, a: 0.01, r: 0.4, type: 'triangle' })),
  boom: () => { tone(AUDIO.sfx, { f: 92, d: 1.1, v: 0.16, a: 0.005, r: 1, slide: 0.3 }); noise(AUDIO.sfx, { d: 1.0, v: 0.08, hp: 40, lp: 700 }); },
};
function sfx(name) { if (!CFG.audio.on || !audioInit()) return; if (AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume(); try { (SFX[name] || SFX.click)(); } catch (e) { } }

function audioToggle() {
  CFG.audio.on = !CFG.audio.on; lsSet('vm_cfg', CFG);
  if (audioInit()) AUDIO.master.gain.setTargetAtTime(CFG.audio.on ? 1 : 0, AUDIO.ctx.currentTime, 0.1);
  if (CFG.audio.on) musicStart(); else musicStop();
  document.querySelectorAll('.audio-btn').forEach(b => b.classList.toggle('on', CFG.audio.on));
}
function audioVol(kind, v) {
  CFG.audio[kind] = +v; lsSet('vm_cfg', CFG);
  if (kind === 'sfx' && audioInit()) AUDIO.sfx.gain.setTargetAtTime(+v, AUDIO.ctx.currentTime, 0.05);
  if (kind === 'music' && AUDIO.el) AUDIO.el.volume = volArquivo(v);
}
// o navegador só libera áudio depois do primeiro clique do usuário
document.addEventListener('pointerdown', e => {
  if (CFG.audio.on && !AUDIO.playing) musicStart();
  const el = e.target.closest && e.target.closest('button, .btn, .opt, .tcard, .coachopt, .mt, .pc, .agt, .collrow, .cpo, .seg button, .iconbtn, label.upl, tr.click');
  if (el) sfx('click');
}, true);
