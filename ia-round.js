// =====================================================================
//  IA DO ROUND (mapa ao vivo)
//  O motor decide o round (quem mata quem, em que ordem, plant, final).
//  Aqui cada jogador vira um agente que anda pelos corredores do mapa
//  (A* na grade do minimapa) e age conforme a função e o estilo dele:
//  o ataque junta no ponto de execução e entra em fila (entry primeiro,
//  trade logo atrás), a defesa segura ângulo e gira, o companheiro corre
//  para trocar, a defesa junta fora do bomb e entra junta no retake, e
//  quem fica em desvantagem recua. O round inteiro é simulado antes
//  (passos de 0,1 s de jogo) e depois tocado no mapa.
// =====================================================================
const IA_DT = 0.1, IA_N = 128;
const iaD = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const iaLerp = (a, b, f) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
const iaClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const iaPick = a => a[Math.floor(Math.random() * a.length)];
const iaRand = (a, b) => a + Math.random() * (b - a);

// ---------------- navegação ----------------
const NAV_CACHE = {};
function navDe(m) {
  if (NAV_CACHE[m] !== undefined) return NAV_CACHE[m];
  const info = typeof MAPAS !== 'undefined' && MAPAS[m];
  const dec = typeof atob === 'function' ? atob : null;
  if (!info || !info.nav || !dec) return (NAV_CACHE[m] = null);
  const N = IA_N, bin = dec(info.nav), walk = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) walk[i] = (bin.charCodeAt(i >> 3) >> (i & 7)) & 1;
  // distância até a parede mais próxima (em células): a IA prefere o meio do corredor
  const clear = new Float32Array(N * N).fill(1e9), fila = [];
  for (let i = 0; i < N * N; i++) if (!walk[i]) { clear[i] = 0; fila.push(i); }
  for (let q = 0; q < fila.length; q++) {
    const i = fila[q], x = i % N, y = (i / N) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
      const j = Y * N + X, v = clear[i] + (dx && dy ? 1.414 : 1);
      if (v < clear[j]) { clear[j] = v; fila.push(j); }
    }
  }
  const cost = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) cost[i] = 1 + 2.4 / (0.6 + Math.min(clear[i], 6));
  return (NAV_CACHE[m] = { N, walk, clear, cost, cache: new Map(), g: new Float32Array(N * N), came: new Int32Array(N * N), mark: new Uint32Array(N * N), stamp: 0 });
}
const navIdx = (nv, p) => iaClamp(Math.floor(p.y * nv.N), 0, nv.N - 1) * nv.N + iaClamp(Math.floor(p.x * nv.N), 0, nv.N - 1);
const navPt = (nv, i) => ({ x: (i % nv.N + 0.5) / nv.N, y: (((i / nv.N) | 0) + 0.5) / nv.N });
function navSnap(nv, p) {   // célula de chão mais próxima
  const i0 = navIdx(nv, p); if (nv.walk[i0]) return i0;
  const N = nv.N, x0 = i0 % N, y0 = (i0 / N) | 0;
  for (let r = 1; r < 24; r++) {
    let best = -1, bd = 1e9;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const X = x0 + dx, Y = y0 + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
      const j = Y * N + X; if (nv.walk[j]) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = j; } }
    }
    if (best >= 0) return best;
  }
  return i0;
}
const navAnda = (m, p) => { const nv = navDe(m); return !nv || !!nv.walk[navIdx(nv, p)]; };
function navNoChao(m, p) { const nv = navDe(m); return nv ? (nv.walk[navIdx(nv, p)] ? p : navPt(nv, navSnap(nv, p))) : p; }
// linha de visão: a reta entre os dois pontos só passa por chão (folga = evita raspar parede)
function navLOS(m, a, b, folga = 0) {
  const nv = navDe(m); if (!nv) return true;
  let key = -1;
  if (!folga) { const ia = navIdx(nv, a), ib = navIdx(nv, b); key = ia < ib ? ia * 16384 + ib : ib * 16384 + ia; nv.los = nv.los || new Map(); const c = nv.los.get(key); if (c !== undefined) return c; }
  const d = iaD(a, b), n = Math.max(1, Math.ceil(d * nv.N * 2));
  let ok = true;
  for (let k = 1; k < n; k++) { const i = navIdx(nv, iaLerp(a, b, k / n)); if (!nv.walk[i] || nv.clear[i] < folga) { ok = false; break; } }
  if (key >= 0) { if (nv.los.size > 300000) nv.los.clear(); nv.los.set(key, ok); }
  return ok;
}
// A* de 8 direções (sem cortar quina), custo maior colado na parede, caminho suavizado
function navPath(m, a, b) {
  const nv = navDe(m); if (!nv) return [a, b];
  const N = nv.N, s = navSnap(nv, a), t = navSnap(nv, b), key = s * 65536 + t;
  let cells = nv.cache.get(key);
  if (!cells) {
    const st = ++nv.stamp, g = nv.g, came = nv.came, mark = nv.mark, heap = [];
    const tx = t % N, ty = (t / N) | 0;
    const h = i => { const dx = Math.abs(i % N - tx), dy = Math.abs(((i / N) | 0) - ty); return (dx + dy) + (1.414 - 2) * Math.min(dx, dy); };
    const push = (i, f) => { heap.push([f, i]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m2 = c; if (l < heap.length && heap[l][0] < heap[m2][0]) m2 = l; if (r < heap.length && heap[r][0] < heap[m2][0]) m2 = r; if (m2 === c) break; [heap[m2], heap[c]] = [heap[c], heap[m2]]; c = m2; } } return top; };
    mark[s] = st; g[s] = 0; came[s] = -1; push(s, h(s));
    const fechado = new Set();
    let achou = false;
    while (heap.length) {
      const [, c] = pop();
      if (c === t) { achou = true; break; }
      if (fechado.has(c)) continue; fechado.add(c);
      const cx = c % N, cy = (c / N) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
        const j = Y * N + X; if (!nv.walk[j]) continue;
        if (dx && dy && (!nv.walk[cy * N + X] || !nv.walk[Y * N + cx])) continue;   // não corta quina
        const ng = g[c] + (dx && dy ? 1.414 : 1) * (nv.cost[c] + nv.cost[j]) / 2;
        if (mark[j] !== st || ng < g[j]) { mark[j] = st; g[j] = ng; came[j] = c; push(j, ng + h(j)); }
      }
    }
    cells = [];
    if (achou) { for (let c = t; c !== -1; c = came[c]) cells.push(c); cells.reverse(); }
    else cells = [s, t];
    if (nv.cache.size > 4000) nv.cache.clear();
    nv.cache.set(key, cells);
  }
  // suaviza: liga cada ponto ao mais distante que ele enxerga com folga da parede
  const pts = cells.map(i => navPt(nv, i)), out = [a];
  let i = 0;
  while (i < pts.length - 1) {
    let j = Math.min(pts.length - 1, i + 40);
    while (j > i + 1 && !navLOS(m, pts[i], pts[j], 1.2)) j--;
    out.push(pts[j]); i = j;
  }
  if (iaD(out[out.length - 1], b) > 0.002 && navAnda(m, b)) out.push(b);
  return out;
}
const navLen = pts => { let s = 0; for (let k = 1; k < pts.length; k++) s += iaD(pts[k - 1], pts[k]); return s; };
function navAt(pts, d) {   // ponto a d unidades do começo do caminho
  for (let k = 1; k < pts.length; k++) { const l = iaD(pts[k - 1], pts[k]); if (d <= l) return iaLerp(pts[k - 1], pts[k], l ? d / l : 0); d -= l; }
  return pts[pts.length - 1];
}

// ---------------- lugares do mapa ----------------
const iaCall = m => ((typeof MAPAS !== 'undefined' && MAPAS[m]) ? MAPAS[m].call : []).map(([sup, reg, x, y]) => ({ sup, reg, x, y }));
function iaSpawns(m, atk) {
  const lado = atk ? 'no Lado Atacante' : 'no Lado Defensor', c = iaCall(m).filter(k => k.sup === lado);
  const principal = c.filter(k => /Surgimento|Base/i.test(k.reg));
  // Fracture: o ataque nasce dos dois lados (Surgimento e Ponte)
  const lista = m === 'Fracture' && atk ? c : (principal.length ? principal : c.slice(0, 1));
  return lista.length ? lista.map(k => navNoChao(m, k)) : [atk ? { x: 0.85, y: 0.5 } : { x: 0.15, y: 0.5 }];
}
const iaSites = m => { const s = ['A', 'B', 'C'].filter(x => iaCall(m).some(k => k.sup === x)); return s.length ? s : ['A', 'B']; };
const iaRegiao = (m, sup) => iaCall(m).filter(k => k.sup === sup).map(k => ({ ...navNoChao(m, k), reg: k.reg }));
function iaPonto(m, s) { const r = iaRegiao(m, s); return r.find(k => /^Ponto/i.test(k.reg)) || r[0] || { x: 0.5, y: 0.5 }; }
const iaMeio = m => iaRegiao(m, 'Meio');
// por onde cada lado chega no bomb: o callout do bomb mais perto (pelo caminho) do spawn do ataque/defesa
function iaEntrada(m, s, atk) {
  const sp = iaSpawns(m, atk), pt = iaPonto(m, s), r = iaRegiao(m, s).filter(k => iaD(k, pt) > 0.03);
  if (!r.length) return pt;
  const dist = k => Math.min(...sp.map(p => navLen(navPath(m, p, k))));
  return r.map(k => [k, dist(k)]).sort((a, b) => a[1] - b[1])[0][0];
}
// ponto de reunião: no caminho do spawn até o bomb, um pouco antes de entrar
function iaReuniao(m, s, atk, via) {
  const sp = iaSpawns(m, atk), pt = iaPonto(m, s);
  const ini = sp.map(p => [p, navLen(navPath(m, p, pt))]).sort((a, b) => a[1] - b[1])[0][0];
  let pts = via ? [...navPath(m, ini, via).slice(0, -1), ...navPath(m, via, pt)] : navPath(m, ini, pt);
  const L = navLen(pts), back = iaClamp(L * 0.22, 0.08, 0.16);
  return navNoChao(m, navAt(pts, Math.max(0, L - back)));
}
// posições dentro do bomb (para entrar, segurar pós-plant ou segurar na defesa)
function iaPosSite(m, s, n, perto) {
  const pt = iaPonto(m, s), r = iaRegiao(m, s).filter(k => iaD(k, pt) < 0.16), out = [];
  const base = [pt, ...r.sort((a, b) => iaD(a, perto || pt) - iaD(b, perto || pt))];
  for (let i = 0; i < n; i++) {
    const b = base[i % base.length], ang = i * 2.4, rr = 0.012 + (i >= base.length ? 0.02 : 0);
    out.push(navNoChao(m, { x: b.x + Math.cos(ang) * rr, y: b.y + Math.sin(ang) * rr }));
  }
  return out;
}
// "marcar ponta": encosta numa quina perto do ponto, de onde dá para ver a entrada
function iaPonta(m, p, olhar) {
  const nv = navDe(m); if (!nv) return p;
  const N = nv.N, i0 = navIdx(nv, p), x0 = i0 % N, y0 = (i0 / N) | 0;
  let best = p, bc = 1e9;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const X = x0 + dx, Y = y0 + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
    const j = Y * N + X; if (!nv.walk[j] || nv.clear[j] > 1.6 || nv.clear[j] < 0.9) continue;
    const q = navPt(nv, j); if (olhar && !navLOS(m, q, olhar)) continue;
    const c = dx * dx + dy * dy; if (c < bc) { bc = c; best = q; }
  }
  return best;
}

// ---------------- utilitárias que aparecem no mapa ----------------
const IA_SMOKE = { omen: '#7b5cc9', brimstone: '#d39a52', astra: '#9a6ee0', viper: '#46c27a', harbor: '#3a9ae0', clove: '#e58ac4', miks: '#c79bff' };
const IA_FLASH = ['skye', 'kayo', 'breach', 'phoenix', 'yoru', 'reyna', 'gekko', 'waylay'];
const IA_INFO = { sova: 'C', fade: 'C', skye: 'Q', tejo: 'C', gekko: 'Q', kayo: 'E', raze: 'C', cypher: 'E' };

// ---------------- simulação do round ----------------
// cfg: { m, A, ev (do motor), sides: [{ color, players: [{nick, role, style}], comp: [...] }, ...],
//        atkPl: {tipo, site}, defSetup, esp: {i, j, area}|null, postura: {i, tipo}|null, util: {i, j, ag, k, onde}|null }
function simularRound(cfg) {
  const { m, A } = cfg, Df = 1 - A, ev = cfg.ev, kills = ev.kills || [], sites = iaSites(m);
  const X = sites.includes(cfg.atkPl.site) ? cfg.atkPl.site : sites[0], outro = sites.find(s => s !== X) || X;
  const tipo = cfg.atkPl.tipo || 'padrao', meio = iaMeio(m), temMeio = meio.length > 0;
  const W = { t: 0, ag: [], evs: [], fase: 'setup', execT: null, plantT: null, spike: null, k: 0, lastKill: -1, pend: null };
  const evt = (tipoE, d) => W.evs.push({ t: +W.t.toFixed(2), tipo: tipoE, ...d });
  const pri = { Duelista: 0, Iniciador: 1, Controlador: 2, Flex: 2, Sentinela: 3 };
  const sitePt = navNoChao(m, iaPonto(m, X)), plantSpot = navNoChao(m, { x: sitePt.x + iaRand(-0.008, 0.008), y: sitePt.y + iaRand(-0.008, 0.008) });

  // agentes
  for (const i of [0, 1]) {
    const sp = iaSpawns(m, i === A);
    cfg.sides[i].players.forEach((p, j) => {
      const s0 = sp[j % sp.length], a = j / 5 * Math.PI * 2;
      const pos = navNoChao(m, { x: s0.x + Math.cos(a) * 0.028, y: s0.y + Math.sin(a) * 0.028 });
      W.ag.push({ i, j, atk: i === A, nick: p.nick, role: p.role, style: p.style || '', ag: cfg.sides[i].comp[j], pos, alive: true, path: null, pi: 0, goal: null, spd: 1, face: 0, olhar: null, job: '', espera: 0, fx: [], px: [], py: [], pf: [], morto: -1, lado: s0 });
    });
  }
  const ag = (i, j) => W.ag.find(a => a.i === i && a.j === j);
  const vivos = i => W.ag.filter(a => a.i === i && a.alive);
  const nosso = cfg.postura ? cfg.postura.i : -1, post = cfg.postura ? cfg.postura.tipo : '';
  const VEL = 0.048;   // unidades do mapa por segundo correndo
  function ir(a, alvo, spd = 1) {
    if (!alvo) return;
    if (a.goal && iaD(a.goal, alvo) < 0.004 && a.path) { a.spd = spd; return; }
    a.goal = alvo; a.path = navPath(m, a.pos, alvo); a.pi = 1; a.spd = spd;
  }
  const parado = a => !a.path || a.pi >= a.path.length;

  // ---------- funções do ataque ----------
  const atkOrd = W.ag.filter(a => a.atk).sort((a, b) => (a.style === 'entry' ? -1 : 0) - (b.style === 'entry' ? -1 : 0) || (pri[a.role] ?? 2) - (pri[b.role] ?? 2));
  const lurkCand = atkOrd.filter(a => /lurk/.test(a.style)).concat(atkOrd.filter(a => a.role === 'Sentinela'));
  const reuniaoX = iaReuniao(m, X, true), reuniaoMeio = temMeio ? iaReuniao(m, X, true, meio.sort((a, b) => iaD(a, sitePt) - iaD(b, sitePt))[0]) : null;
  const reuniaoOutro = iaReuniao(m, outro, true);
  const grupos = { main: [], meio: [], fake: [], lurk: [] };
  const usado = new Set(), tira = (arr, n) => arr.filter(a => !usado.has(a)).slice(0, n).map(a => (usado.add(a), a));
  if (tipo === 'rush') grupos.main = tira(atkOrd, 5);
  else if (tipo === 'split') { grupos.meio = tira(atkOrd.slice().reverse(), temMeio ? 2 : 0); grupos.main = tira(atkOrd, 5); }
  else if (tipo === 'fake') { grupos.fake = tira(atkOrd.filter(a => a.role !== 'Duelista').concat(atkOrd), 3); grupos.main = tira(atkOrd, 5); }
  else if (tipo === 'lento') { grupos.lurk = tira(lurkCand, 1); grupos.meio = tira(atkOrd.slice().reverse(), temMeio ? 2 : 0); grupos.main = tira(atkOrd, 5); }
  else { grupos.lurk = tira(lurkCand, 1); grupos.main = tira(atkOrd, 5); }
  // quem foi mandado dominar um espaço vai na frente e segura lá
  let esp = null;
  if (cfg.esp) { const a = ag(cfg.esp.i, cfg.esp.j), c = iaCall(m).find(k => k.sup + '|' + k.reg === cfg.esp.area); if (a && c) { esp = { a, pos: navNoChao(m, c) }; for (const g in grupos) grupos[g] = grupos[g].filter(x => x !== a); a.job = 'espaco'; } }
  grupos.main.forEach((a, n) => { a.job = 'main'; a.ordem = n; a.posto = navNoChao(m, { x: reuniaoX.x + Math.cos(n * 2.1) * 0.013, y: reuniaoX.y + Math.sin(n * 2.1) * 0.013 }); });
  grupos.meio.forEach((a, n) => { a.job = 'meio'; a.ordem = n; a.posto = navNoChao(m, { x: reuniaoMeio.x + n * 0.012, y: reuniaoMeio.y }); });
  grupos.fake.forEach((a, n) => { a.job = 'fake'; a.ordem = n; a.posto = navNoChao(m, { x: reuniaoOutro.x + n * 0.012, y: reuniaoOutro.y }); });
  grupos.lurk.forEach(a => { a.job = 'lurk'; a.posto = temMeio ? navNoChao(m, iaPick(meio)) : reuniaoOutro; });
  const posSite = iaPosSite(m, X, 5, reuniaoX);

  // ---------- funções da defesa ----------
  const regs = [...sites, ...(temMeio ? ['Meio'] : [])], dist = {};
  for (const r of regs) dist[r] = 0;
  const setup = cfg.defSetup || 'default';
  if (setup.startsWith('stack')) { const s = setup.slice(5), outros = sites.filter(x => x !== s); dist[s] = 3; if (temMeio) dist.Meio = 1; else dist[outros[0]] += 1; dist[outros[outros.length - 1]] += 1; }
  else if (setup === 'aggro') { if (temMeio) dist.Meio = 2; let n = temMeio ? 3 : 5, k = 0; while (n--) dist[sites[k++ % sites.length]]++; }
  else if (setup === 'retake') { for (const s of sites) dist[s] = 1; }
  else { if (temMeio) dist.Meio = 1; let n = temMeio ? 4 : 5, k = 0; while (n--) dist[sites[k++ % sites.length]]++; }
  const defOrd = W.ag.filter(a => !a.atk).sort((a, b) => (a.role === 'Sentinela' ? -1 : 0) - (b.role === 'Sentinela' ? -1 : 0));
  const livres = defOrd.filter(a => a.job !== 'espaco');
  const pega = pref => { const k = livres.findIndex(pref); return livres.splice(k >= 0 ? k : 0, 1)[0]; };
  for (const r of regs) {
    for (let n = 0; n < dist[r]; n++) {
      const a = pega(r === 'Meio' || setup === 'aggro' ? (x => x.role === 'Duelista' || /Agr|entry/.test(x.style)) : (x => x.role === 'Sentinela' || x.style === 'ancora'));
      if (!a) break;
      const entrada = r === 'Meio' ? null : iaEntrada(m, r, true);
      let p;
      if (r === 'Meio') p = navNoChao(m, meio[n % meio.length]);
      else if (setup === 'aggro') p = navNoChao(m, iaLerp(iaPonto(m, r), entrada, 0.75));
      else p = iaPosSite(m, r, dist[r], entrada)[n];
      a.job = 'segura'; a.regiao = r; a.olhar = r === 'Meio' ? reuniaoMeio || reuniaoX : entrada; a.posto = p;
      if (a.i === nosso && post === 'ponta') a.posto = iaPonta(m, p, a.olhar);
    }
  }
  const defSp = iaSpawns(m, false)[0];
  for (const a of livres) { a.job = 'recuo'; a.regiao = 'recuo'; a.posto = navNoChao(m, iaLerp(defSp, sitePt, 0.35)); a.olhar = sitePt; }
  const entradaDefX = iaEntrada(m, X, false), retakeX = navNoChao(m, iaLerp(entradaDefX, defSp, 0.35));
  if (esp && !esp.a.atk) { esp.a.posto = esp.pos; esp.a.olhar = reuniaoX; }

  // ---------- passos ----------
  const execPlan = { padrao: 24, rush: 12, split: 26, fake: 28, lento: 46 }[tipo] || 26;   // limite para executar mesmo sem todos
  const meiaVolta = new Set();
  function anda(a) {
    if (!a.alive || a.trava || parado(a)) return;
    const antes = a.pos;
    let passo = VEL * IA_DT * a.spd;
    while (passo > 0 && a.pi < a.path.length) {
      const alvo = a.path[a.pi], d = iaD(a.pos, alvo);
      if (d <= passo) { a.pos = alvo; a.pi++; passo -= d; }
      else { const f = passo / d; a.face = Math.atan2(alvo.y - a.pos.y, alvo.x - a.pos.x); a.pos = iaLerp(a.pos, alvo, f); passo = 0; }
    }
    // empurrado para perto da parede: volta e refaz o caminho de onde está
    if (!navAnda(m, a.pos) || !navLOS(m, antes, a.pos)) { a.pos = antes; a.path = navPath(m, a.pos, a.goal); a.pi = 1; }
  }
  function olharPara(a) {
    // vira para o inimigo visível mais perto; senão para o ângulo que segura
    let alvo = null, bd = 0.34;
    for (const e of W.ag) if (e.alive && e.i !== a.i) { const d = iaD(a.pos, e.pos); if (d < bd && navLOS(m, a.pos, e.pos)) { bd = d; alvo = e.pos; } }
    if (!alvo && parado(a)) alvo = a.olhar;
    if (alvo) a.face = Math.atan2(alvo.y - a.pos.y, alvo.x - a.pos.x);
    return alvo && bd < 0.34;
  }
  function fase() {
    const t = W.t;
    // 1) saída do spawn: cada um para o seu posto
    if (t >= 2 && !W.saiu) {
      W.saiu = true;
      for (const a of W.ag) {
        if (a.job === 'espaco') ir(a, esp.pos, 1.1);
        else if (a.posto) ir(a, a.posto, a.job === 'lurk' ? 0.7 : 1);
      }
    }
    // 2) utilitária de info do iniciador quando chega perto
    if (!W.infoFeita && t > 9) {
      W.infoFeita = true;
      const u = cfg.util;
      for (const i of [0, 1]) {
        const usar = u && u.i === i ? ag(i, u.j) : vivos(i).find(a => IA_INFO[a.ag]);
        if (!usar || !usar.alive) continue;
        const onde = u && u.i === i ? (u.onde === 'Meio' && temMeio ? iaMeio(m)[0] : iaPonto(m, u.onde)) : (i === A ? sitePt : reuniaoX);
        const caminho = navPath(m, usar.pos, navNoChao(m, onde));
        evt('util', { sub: 'info', i, j: usar.j, ag: usar.ag, k: u && u.i === i ? u.k : IA_INFO[usar.ag], caminho: caminho.map(p => [+p.x.toFixed(4), +p.y.toFixed(4)]) });
      }
    }
    // 3) execução: o grupo principal está reunido (ou passou do tempo)
    if (W.execT === null && t > 6) {
      const prontos = grupos.main.filter(a => a.alive);
      const juntos = prontos.length && prontos.every(a => iaD(a.pos, a.posto) < 0.03);
      const fakeOk = tipo !== 'fake' || W.fakeT !== undefined && t > W.fakeT + 4;
      if ((juntos && fakeOk && t > (tipo === 'lento' ? 30 : 10)) || t > execPlan) executar();
    }
    // fake: o grupo do fake mostra utilitária no outro bomb e depois vira
    if (tipo === 'fake' && W.fakeT === undefined && t > 8 && grupos.fake.filter(a => a.alive).every(a => iaD(a.pos, a.posto) < 0.04)) {
      W.fakeT = t;
      smokes(true, outro, reuniaoOutro);
      evt('chamada', { txt: `Fake no ${outro}`, i: A });
    }
    // defesa reage à execução: gira para o bomb (exceto quem fica de âncora)
    if (W.execT !== null && !W.girou && t > W.execT + (tipo === 'rush' ? iaRand(0.4, 0.9) : iaRand(1.2, 2.4))) {   // rush: a defesa ouve e gira na hora
      W.girou = true;
      const ancoras = new Set();
      for (const s of sites) if (s !== X) { const a = vivos(Df).filter(x => x.regiao === s).sort((p, q) => (q.role === 'Sentinela') - (p.role === 'Sentinela'))[0]; if (a) ancoras.add(a); }
      const vagas = iaPosSite(m, X, 6, entradaDefX);
      // giram só os 2 mais perto do bomb (o do meio costuma ser o primeiro); o resto segura o lugar.
      // No retake só quem já está perto vai se juntar; ninguém larga o outro bomb sozinho.
      const cand = vivos(Df).filter(a => a.regiao !== X && !ancoras.has(a) && a !== (esp && esp.a))
        .map(a => [a, navLen(navPath(m, a.pos, sitePt))]).sort((p, q) => p[1] - q[1]).map(x => x[0]);
      let n = 0;
      for (const a of cand.slice(0, 2)) {
        if (setup === 'retake') { a.job = 'retake'; ir(a, retakeX, 1); continue; }
        a.job = 'gira'; a.regiao = X; a.olhar = reuniaoX; ir(a, vagas[n++ % vagas.length], tipo === 'rush' ? 1.2 : 1);
        meiaVolta.add(a);
      }
      evt('chamada', { txt: setup === 'retake' ? 'Defesa cede e junta pro retake' : `Defesa gira pro ${X}`, i: Df });
    }
    // lurker aparece depois: pega a rotação pelas costas
    if (W.execT !== null && !W.lurkFoi && t > W.execT + 6) {
      W.lurkFoi = true;
      for (const a of grupos.lurk) if (a.alive) { ir(a, navNoChao(m, iaLerp(entradaDefX, sitePt, 0.4)), 0.8); a.olhar = defSp; }
    }
  }
  function smokes(atk, s, de) {
    const i = atk ? A : Df, ctrl = vivos(i).filter(a => IA_SMOKE[a.ag]);
    if (!ctrl.length) return;
    // smoka quem segura o bomb: entrada da defesa e o ponto mais fundo do bomb
    const pt = iaPonto(m, s), alvos = [iaEntrada(m, s, false), navNoChao(m, iaLerp(pt, iaEntrada(m, s, false), 0.5)), temMeio ? navNoChao(m, iaLerp(pt, de, 0.15)) : null].filter(Boolean);
    for (const c of ctrl) alvos.slice(0, 3).forEach((p, n) => evt('util', { sub: 'smoke', i, j: c.j, ag: c.ag, x: +p.x.toFixed(4), y: +p.y.toFixed(4), cor: IA_SMOKE[c.ag], dur: 16 + n }));
  }
  function executar() {
    W.execT = W.t; W.fase = 'exec';
    evt('chamada', { txt: { rush: `Rush ${X}!`, split: `Split ${X}`, fake: `Vira pro ${X}!`, lento: `Fecha no ${X}`, padrao: `Executa ${X}` }[tipo], i: A, exec: X });
    smokes(true, X, reuniaoX);
    const fl = vivos(A).find(a => IA_FLASH.includes(a.ag));
    if (fl) evt('util', { sub: 'flash', i: A, j: fl.j, ag: fl.ag, x: +sitePt.x.toFixed(4), y: +sitePt.y.toFixed(4) });
    // entram em fila: entry primeiro, trade logo atrás (meio segundo de diferença)
    const fila = [...grupos.main, ...grupos.meio, ...grupos.fake, ...(esp && esp.a.atk && ['Meio', X].includes(cfg.esp.area.split('|')[0]) ? [esp.a] : [])].filter(a => a.alive);
    fila.forEach((a, n) => { a.espera = W.t + n * 0.55 + (a.job === 'meio' ? 0.3 : 0); a.alvoExec = posSite[n % posSite.length]; a.job = 'entra'; });
  }

  // ---------- abates (na ordem do motor) ----------
  const trade = k => k > 0 && kills[k].w === 1 - kills[k - 1].w;
  function preparaAbate() {
    const k = W.k; if (k >= kills.length || W.pend) return;
    if (ev.planted && k === ev.plantAt && W.plantT === null) return;   // o plant vem antes deste abate
    const kl = kills[k], K = ag(kl.w, kl.kIdx), V = ag(1 - kl.w, kl.dIdx);
    const tr = trade(k) && W.t - W.lastKill < 3;
    const gap = k === 0 ? 0 : tr ? iaRand(0.25, 0.7) : iaRand(0.8, 2.6);
    const cedo = k === 0 ? (W.execT !== null ? W.execT + iaRand(0.6, 2) : 1e9) : W.lastKill + gap;
    W.pend = { k, K, V, tr, cedo, desde: W.t, reacao: null };
    if (tr) { const morte = W.ag.find(a => a.i === V.i && a.j === kills[k - 1].kIdx) || V; ir(K, morte.pos, 1.15); ir(V, iaLerp(V.pos, K.pos, 0.3), 0.6); K.tag = 'trade'; }
  }
  function resolveAbate() {
    const P = W.pend; if (!P) return;
    const { K, V } = P, t = W.t, d = iaD(K.pos, V.pos), ve = navLOS(m, K.pos, V.pos);
    if (P.k === 0 && P.cedo === 1e9 && W.execT !== null) P.cedo = W.execT + iaRand(0.6, 2);   // o primeiro duelo espera a execução
    // primeiro duelo pode sair antes da execução se os dois já se encontraram (meio, agressivo, espaço)
    const encontro = ve && d < 0.2 && t > 7;
    if (t < P.cedo && !(P.k === 0 && encontro)) { aproxima(P, t > P.cedo - 2.5); return; }
    if (ve && d < 0.34) {
      if (P.reacao === null) P.reacao = t + (P.tr ? 0.15 : iaRand(0.25, 0.6)) - (K.i === nosso && post === 'swing' ? 0.1 : 0);
      if (t >= P.reacao) dispara(P);
      return;
    }
    aproxima(P, true);
    const esperando = t - Math.max(P.desde, P.cedo);
    if ((esperando > 20 && (ve || d < 0.06)) || esperando > 34) dispara(P, true);   // nunca trava o round
  }
  function aproxima(P, agora) {
    if (!agora) return;
    const { K, V } = P;
    // quem anda até o duelo é quem está longe da ação (bomb atacado ou spike): o
    // defensor do outro bomb gira para a briga, em vez de o rusher atravessar o mapa.
    // Perto da ação: o ataque entra antes do plant, a defesa entra no retake.
    const foco = W.spike || sitePt, dK = iaD(K.pos, foco), dV = iaD(V.pos, foco);
    const atkMove = W.plantT === null;
    let mover = Math.abs(dK - dV) > 0.08 ? (dK > dV ? K : V) : (K.atk === atkMove ? K : V);
    if (mover.trava) mover = mover === K ? V : K;
    const outro2 = mover === K ? V : K;
    if (!mover.alive) return;
    // persegue a posição real do outro pelo corredor (o tiro sai assim que um enxerga o outro)
    const semVer = parado(mover) && !navLOS(m, mover.pos, outro2.pos);   // parede fina no meio: dá a volta
    if (!mover.goal || iaD(mover.goal, outro2.pos) > 0.02 || semVer) { if (semVer) mover.goal = null; ir(mover, outro2.pos, mover.i === nosso && post === 'swing' ? 1.4 : 1.3); }
    // longe um do outro (ou os dois longe da ação): o outro também avança para o encontro
    if ((iaD(K.pos, V.pos) > 0.22 || Math.min(dK, dV) > 0.25) && !outro2.trava && (parado(outro2) || !outro2.encontro)) {
      const c = navPath(m, outro2.pos, mover.pos); outro2.encontro = true; ir(outro2, navAt(c, navLen(c) * 0.45), 1.1);
    }
  }
  function dispara(P, forcado) {
    const { K, V, k, tr } = P;
    evt('tiro', { i: K.i, j: K.j, vi: V.i, vj: V.j, x1: K.pos.x, y1: K.pos.y, x2: V.pos.x, y2: V.pos.y, trade: tr, fb: k === 0, forcado: !!forcado });
    V.alive = false; V.morto = W.t; V.path = null; K.encontro = false;
    evt('morte', { i: V.i, j: V.j, x: V.pos.x, y: V.pos.y });
    K.face = Math.atan2(V.pos.y - K.pos.y, V.pos.x - K.pos.x);
    W.lastKill = W.t; W.k++; W.pend = null; K.tag = '';
    // depois de cada morte: quem ficou em desvantagem recua; o companheiro perto corre pra trocar
    const dif = vivos(0).length - vivos(1).length;
    for (const i of [0, 1]) {
      const desv = (i === 0 ? -dif : dif) >= 2;
      if (!desv) continue;
      for (const a of vivos(i)) {
        if (a.recuou) continue;
        a.recuou = true;
        const volta = a.atk ? (W.plantT === null ? reuniaoX : navNoChao(m, iaLerp(sitePt, reuniaoX, 0.4))) : retakeX;
        if (iaD(a.pos, volta) > 0.05) { ir(a, volta, 0.9); evt('recuo', { i: a.i, j: a.j }); }
      }
    }
  }

  // ---------- plant, retake e final ----------
  function plant() {
    if (!ev.planted || W.plantT !== null || W.k < ev.plantAt) return;
    if (W.execT === null) executar();   // chegou a hora do plant: o time executa junto
    if (!W.plantador) {
      const cand = vivos(A); if (!cand.length) return;
      W.plantador = cand.sort((a, b) => iaD(a.pos, plantSpot) - iaD(b, plantSpot))[0];
      ir(W.plantador, plantSpot, 1);
    }
    const p = W.plantador;
    if (!p.alive) { W.plantador = null; return; }
    if (W.plantIni === undefined && parado(p) && iaD(p.pos, plantSpot) > 0.014) ir(p, plantSpot, 1);
    if (W.plantIni !== undefined || iaD(p.pos, plantSpot) < 0.014) {
      if (W.plantIni === undefined) { W.plantIni = W.t; p.trava = true; W.spikePos = { ...p.pos }; evt('plantIni', { i: p.i, j: p.j, x: +p.pos.x.toFixed(4), y: +p.pos.y.toFixed(4) }); }
      else if (W.t >= W.plantIni + 4) {
        p.trava = false;
        W.plantT = W.t; W.fase = 'posplant'; W.spike = W.spikePos;
        evt('plant', { i: p.i, j: p.j, x: +W.spike.x.toFixed(4), y: +W.spike.y.toFixed(4) });
        // ataque segura o pós-plant; a defesa junta fora do bomb para o retake
        const pp = iaPosSite(m, X, 6, entradaDefX);
        vivos(A).forEach((a, n) => { if (a === p) return; a.job = 'posplant'; a.olhar = entradaDefX; let q = pp[(n + 1) % pp.length]; if (a.i === nosso && post === 'ponta') q = iaPonta(m, q, entradaDefX); ir(a, q, 0.8); });
        const def = vivos(Df);
        if (def.length) { def.forEach(a => { a.job = 'reune'; ir(a, retakeX, 1); }); evt('chamada', { txt: 'Junta pro retake', i: Df }); W.retakeEsp = W.t; }
      }
    }
  }
  function retake() {
    if (W.plantT === null || W.retakeFoi || W.retakeEsp === undefined) return;
    const def = vivos(Df); if (!def.length) return;
    const juntos = def.filter(a => iaD(a.pos, retakeX) < 0.05).length;
    if (juntos >= Math.min(2, def.length) || W.t > W.retakeEsp + 7) {
      W.retakeFoi = true;
      evt('chamada', { txt: 'Retake!', i: Df, retake: X });
      smokes(false, X, entradaDefX);
      const pos = iaPosSite(m, X, 5, entradaDefX);
      def.forEach((a, n) => { a.job = 'retake'; a.espera = W.t + n * 0.5; a.alvoExec = pos[n % pos.length]; });
    }
  }
  function final() {
    if (W.k < kills.length || (ev.planted && W.plantT === null)) return false;
    const how = ev.how || '';
    if (!W.fimIni) {
      W.fimIni = W.t;
      if (/defuse/.test(how) || (/explod/.test(how) && !/save/.test(how) && vivos(Df).length)) {
        W.defusador = vivos(Df).sort((a, b) => iaD(a.pos, W.spike || sitePt) - iaD(b.pos, W.spike || sitePt))[0];
        if (W.defusador) ir(W.defusador, W.spike || sitePt, 1);
      }
      if (/save/.test(how)) { for (const a of vivos(Df)) ir(a, defSp, 1); evt('chamada', { txt: 'Salva a arma', i: Df }); }
      if (/tempo|salvou/.test(how)) { for (const a of vivos(A)) ir(a, iaSpawns(m, true)[0], 1); evt('chamada', { txt: 'Sem tempo, salva', i: A }); }
    }
    const t = W.t;
    if (W.defusador) {
      const dz = W.defusador, alvoS = W.spike || sitePt;
      if (W.defIni === undefined && parado(dz) && iaD(dz.pos, alvoS) > 0.014) ir(dz, alvoS, 1);
      if (W.defIni !== undefined || iaD(dz.pos, alvoS) < 0.014) {
        if (W.defIni === undefined) { W.defIni = t; dz.trava = true; evt('defIni', { i: dz.i, j: dz.j, falha: /explod/.test(how) }); }
        if (/defuse/.test(how) && t >= W.defIni + 7) { evt('defuse', { i: dz.i, j: dz.j }); return true; }
        if (/explod/.test(how) && t >= W.defIni + iaRand(3.5, 5.5)) { evt('boom', { x: W.spike ? W.spike.x : sitePt.x, y: W.spike ? W.spike.y : sitePt.y }); return true; }
      }
      if (t > W.fimIni + 20) { evt(/defuse/.test(how) ? 'defuse' : 'boom', { x: (W.spike || sitePt).x, y: (W.spike || sitePt).y }); return true; }
      return false;
    }
    if (/explod/.test(how) && t >= W.fimIni + 4) { evt('boom', { x: (W.spike || sitePt).x, y: (W.spike || sitePt).y }); return true; }
    if (/tempo|salvou/.test(how) && t >= W.fimIni + 4) { evt('tempo', {}); return true; }
    if (!/explod|defuse|tempo|salvou/.test(how) && t >= W.fimIni + 1.2) return true;
    return false;
  }

  // ---------- laço principal ----------
  let fim = false;
  for (let passo = 0; passo < 1600 && !fim; passo++) {
    fase();
    // quem está esperando a vez na fila da execução/retake entra
    for (const a of W.ag) if (a.alive && a.alvoExec && W.t >= a.espera) { ir(a, a.alvoExec, (a.job === 'entra' && a.ordem === 0 ? 1.1 : 1) * (tipo === 'rush' && a.atk ? 1.15 : 1)); a.alvoExec = null; a.olhar = a.atk ? entradaDefX : sitePt; }
    plant(); retake();
    preparaAbate(); resolveAbate();
    for (const a of W.ag) { anda(a); }
    // strafe: quem segura com inimigo à vista faz o jiggle de lado
    for (const a of W.ag) {
      const ve = a.alive && olharPara(a);
      if (a.alive && ve && a.i === nosso && post === 'strafe' && parado(a)) {
        const lado = Math.sin(W.t * 9) * 0.0045, q = { x: a.pos.x + Math.cos(a.face + Math.PI / 2) * lado, y: a.pos.y + Math.sin(a.face + Math.PI / 2) * lado };
        a.jx = navAnda(m, q) ? q : a.pos;
      } else a.jx = null;
    }
    // separação leve entre companheiros (ninguém fica em cima do outro)
    for (const a of W.ag) if (a.alive && !a.trava) for (const b of W.ag) if (b !== a && b.alive && b.i === a.i) {
      const d = iaD(a.pos, b.pos); if (d > 0 && d < 0.012) { const q = { x: a.pos.x + (a.pos.x - b.pos.x) / d * 0.0015, y: a.pos.y + (a.pos.y - b.pos.y) / d * 0.0015 }; if (navAnda(m, q)) a.pos = q; }
    }
    if (W.k >= kills.length && W.t > 3) fim = final();
    for (const a of W.ag) { const p = a.jx || a.pos; a.px.push(p.x); a.py.push(p.y); a.pf.push(a.face); }
    W.t += IA_DT;
  }
  return { T: W.t, dt: IA_DT, ag: W.ag.map(a => ({ i: a.i, j: a.j, nick: a.nick, ag: a.ag, px: a.px, py: a.py, pf: a.pf, morto: a.morto })), evs: W.evs.sort((a, b) => a.t - b.t), site: X, spike: W.spike, execT: W.execT, plantT: W.plantT };
}
