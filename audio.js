// =====================================================================
//  ÁUDIO — trilha lo-fi gerada no navegador (Web Audio, sem arquivos)
//  e efeitos sonoros suaves. Nada de samples: tudo é sintetizado.
// =====================================================================
const AUDIO = { ctx: null, master: null, music: null, sfx: null, playing: false, timer: null, bar: 0, next: 0 };
CFG.audio = Object.assign({ music: 0.35, sfx: 0.55, on: true }, CFG.audio || {});

function audioInit() {
  if (AUDIO.ctx) return AUDIO.ctx;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  const ctx = AUDIO.ctx = new C();
  AUDIO.master = ctx.createGain(); AUDIO.master.gain.value = CFG.audio.on ? 1 : 0; AUDIO.master.connect(ctx.destination);
  // reverb simples (eco curto) para deixar tudo macio
  const delay = ctx.createDelay(); delay.delayTime.value = 0.28;
  const fb = ctx.createGain(); fb.gain.value = 0.25;
  const wet = ctx.createGain(); wet.gain.value = 0.22;
  delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(AUDIO.master);
  AUDIO.music = ctx.createGain(); AUDIO.music.gain.value = CFG.audio.music; AUDIO.music.connect(AUDIO.master); AUDIO.music.connect(delay);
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
function noise(dest, { t = 0, d = 0.08, v = 0.05, hp = 6000 }) {
  const ctx = AUDIO.ctx, t0 = ctx.currentTime + t;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v;
  s.connect(f); f.connect(g); g.connect(dest); s.start(t0);
}

// ---------------- trilha lo-fi ----------------
// Progressão em Fá maior: Fmaj7 - Em7 - Dm7 - Cmaj9 (72 BPM), pad macio, baixo, piano esparso e bateria leve
const PROG = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 62]];
const SCALE = [65, 67, 69, 72, 74, 76, 77, 79];
const BEAT = 60 / 72;
function scheduleBar(t) {
  const m = AUDIO.music, ch = PROG[AUDIO.bar % PROG.length], bar = BEAT * 4;
  const rel = t - AUDIO.ctx.currentTime;
  ch.forEach(n => tone(m, { f: mtof(n), t: rel, d: bar * 1.02, type: 'triangle', v: 0.035, a: 0.5, r: 1.2, lp: 1100 }));
  tone(m, { f: mtof(ch[0] - 12), t: rel, d: BEAT * 1.8, type: 'sine', v: 0.09, a: 0.02, r: 0.6 });
  tone(m, { f: mtof(ch[0] - 12), t: rel + BEAT * 2.5, d: BEAT * 1.2, type: 'sine', v: 0.07, a: 0.02, r: 0.5 });
  for (let b = 0; b < 4; b++) {
    if (b % 2 === 0) tone(m, { f: 110, t: rel + b * BEAT, d: 0.25, type: 'sine', v: 0.12, a: 0.005, r: 0.2, slide: 0.45 });
    noise(m, { t: rel + b * BEAT + BEAT / 2, d: 0.05, v: 0.018, hp: 7000 });
    if (b % 2 === 1) noise(m, { t: rel + b * BEAT, d: 0.14, v: 0.025, hp: 1800 });
  }
  const notas = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < notas; i++) { const n = SCALE[Math.floor(Math.random() * SCALE.length)]; tone(m, { f: mtof(n), t: rel + (Math.floor(Math.random() * 8) / 2) * BEAT, d: 1.4, type: 'sine', v: 0.03, a: 0.01, r: 1.2, lp: 2400 }); }
  AUDIO.bar++;
}
function musicStart() {
  if (!audioInit() || AUDIO.playing || !CFG.audio.on) return;
  if (AUDIO.ctx.state === 'suspended') AUDIO.ctx.resume();
  AUDIO.playing = true; AUDIO.next = AUDIO.ctx.currentTime + 0.1;
  const loop = () => { while (AUDIO.next < AUDIO.ctx.currentTime + 1.5) { scheduleBar(AUDIO.next); AUDIO.next += BEAT * 4; } };
  loop(); AUDIO.timer = setInterval(loop, 400);
}
function musicStop() { AUDIO.playing = false; clearInterval(AUDIO.timer); }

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
  if (audioInit()) (kind === 'music' ? AUDIO.music : AUDIO.sfx).gain.setTargetAtTime(+v, AUDIO.ctx.currentTime, 0.05);
}
// o navegador só libera áudio depois do primeiro clique do usuário
document.addEventListener('pointerdown', e => {
  if (CFG.audio.on && !AUDIO.playing) musicStart();
  const el = e.target.closest && e.target.closest('button, .btn, .opt, .tcard, .coachopt, .mt, .pc, .agt, .collrow, .cpo, .seg button, .iconbtn, label.upl, tr.click');
  if (el) sfx('click');
}, true);
