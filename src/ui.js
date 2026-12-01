// =====================================================================
//  VALORANT MANAGER — interface
// =====================================================================

// ---------------- ícones ----------------
const ICONS = {
  chevL: '<path d="M15 5l-7 7 7 7"/>', chevR: '<path d="M9 5l7 7-7 7"/>',
  swap: '<path d="M7 7h12l-3.5-3.5M17 17H5l3.5 3.5"/>',
  dollar: '<path d="M12 3v18M16.5 7.5c-.8-1.3-2.4-2-4.5-2-2.6 0-4.3 1.3-4.3 3.1 0 4.4 9 2.4 9 6.8 0 1.9-1.8 3.2-4.7 3.2-2.2 0-3.9-.8-4.7-2.2"/>',
  exit: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  mail: '<rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  coin: '<ellipse cx="12" cy="7" rx="8" ry="3.3"/><path d="M4 7v10c0 1.8 3.6 3.3 8 3.3s8-1.5 8-3.3V7M4 12c0 1.8 3.6 3.3 8 3.3s8-1.5 8-3.3"/>',
  comment: '<path d="M4 5h16v11H9l-5 4z"/>',
  repost: '<path d="M7 4L4 7l3 3M4 7h12a3 3 0 0 1 3 3v1M17 20l3-3-3-3M20 17H8a3 3 0 0 1-3-3v-1"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor"/>',
  ff: '<path d="M3 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor"/>', skip: '<path d="M5 5l9 7-9 7zM17 5h2v14h-2z" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  save: '<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 20h8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  verified: '<path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1L2.7 15.5l1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.3z" fill="currentColor" stroke="none"/><path d="M8 12l3 3 5-6" stroke="#0b0f14" stroke-width="2.2"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  tw: '<path d="M22 6c-.7.3-1.5.6-2.3.7a4 4 0 0 0 1.8-2.2c-.8.5-1.7.8-2.6 1a4 4 0 0 0-6.9 3.6A11.4 11.4 0 0 1 3.7 4.9a4 4 0 0 0 1.2 5.4c-.6 0-1.3-.2-1.8-.5 0 2 1.4 3.6 3.2 4a4 4 0 0 1-1.8.1 4 4 0 0 0 3.7 2.8A8 8 0 0 1 2 18.3 11.4 11.4 0 0 0 8.2 20c7.4 0 11.5-6.2 11.5-11.5v-.5c.9-.6 1.6-1.4 2.2-2.3z" fill="currentColor" stroke="none"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  Duelista: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  Iniciador: '<circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/>',
  Controlador: '<path d="M6.5 18a4 4 0 0 1-.6-8A6 6 0 0 1 17.2 8.6 4.6 4.6 0 0 1 17.6 18z"/>',
  Sentinela: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  Flex: '<path d="M12 2l3 7 7 .5-5.5 4.5 2 7.5L12 17l-6.5 4.5 2-7.5L2 9.5 9 9z"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;
const agIcon = (a, cls = '') => `<img class="agi ${cls}" src="img/agents/${a}.png" alt="${a}" title="${agentName(a)}" onerror="this.outerHTML='<span class=&quot;agi txt ${cls}&quot;>${agentName(a).slice(0, 3)}</span>'">`;
const compIcons = (ags, cls = '') => `<span class="compi">${ags.map(a => agIcon(a, cls)).join('')}</span>`;
const isIGL = p => p.team && S && T(p.team) && T(p.team).igl === p.id;
const roleTag = r => `<span class="role role-${r}">${ic(r, 'sm')} ${r}</span>`;
const ovrB = o => `<span class="ovr" style="color:${ovrColor(o)}">${o}</span>`;

const MAP_COL = { Abyss: ['#2a3a9a', '#7a6cff'], Ascent: ['#3e6466', '#e2c08a'], Bind: ['#8f4a17', '#f2a65a'], Breeze: ['#0f7470', '#7ff0d8'], Corrode: ['#3d5a3a', '#a6d46a'], Fracture: ['#7a1f30', '#2fd4c4'], Haven: ['#8a6326', '#f0cb6c'], Icebox: ['#1f5a80', '#c4ecff'], Lotus: ['#43306a', '#62d39a'], Pearl: ['#145a78', '#5ee0e0'], Split: ['#6a1f58', '#ff4fa0'], Summit: ['#2f4f6a', '#d8e6f0'], Sunset: ['#8a2c3e', '#ffb36b'] };
// fundo dos botões de mapa: a faixa oficial do mapa (img/maps, via tools/baixar_mapas.py) sobre o degradê de cor
const mapBg = m => { const c = MAP_COL[m] || ['#333', '#777'], g = `linear-gradient(120deg,${c[0]} 0%,${c[1]}55 55%,#0b0f14 100%)`, l = typeof MAPAS !== 'undefined' && MAPAS[m] && MAPAS[m].lista; return l ? `linear-gradient(90deg,rgba(11,15,20,.9) 0%,rgba(11,15,20,.45) 60%,rgba(11,15,20,.15) 100%),url('${l}') center/cover no-repeat,${g}` : g; };

// ---------------- imagens ----------------
function avatarSVG(nick, color) {
  const ini = esc(nick).replace(/&[^;]+;/g, '').slice(0, 2).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="410" viewBox="0 0 300 410"><defs><linearGradient id="g" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".75"/><stop offset=".75" stop-color="#0b0f14"/></linearGradient><radialGradient id="h" cx=".55" cy=".3" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><pattern id="p" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-55)"><rect width="2" height="14" fill="#fff" opacity=".05"/></pattern></defs><rect width="300" height="410" fill="#0d1219"/><rect width="300" height="410" fill="url(#g)"/><rect width="300" height="410" fill="url(#p)"/><rect width="300" height="410" fill="url(#h)"/><text x="160" y="300" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="210" text-anchor="middle" fill="#fff" opacity=".07">${ini}</text><circle cx="150" cy="150" r="58" fill="#06080c" opacity=".8"/><path d="M36 410c8-92 56-150 114-150s106 58 114 150z" fill="#06080c" opacity=".8"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function logoSVG(tag, color) {
  const fs = tag.length > 5 ? 17 : tag.length > 3 ? 22 : 28;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><path d="M50 3 93 27v46L50 97 7 73V27z" fill="#0b0f14" stroke="${color}" stroke-width="4"/><path d="M50 13 84 32v36L50 87 16 68V32z" fill="${color}" opacity=".16"/><path d="M16 32 50 13l34 19" fill="none" stroke="${color}" stroke-width="2" opacity=".5"/><text x="50" y="${50 + fs * 0.36}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="${fs}" text-anchor="middle" fill="#fff">${esc(tag)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function teamColorOf(p) { if (p.team && S && T(p.team)) return T(p.team).color; return '#5d6675'; }
const VLR = (typeof VLR_DATA !== 'undefined') ? VLR_DATA : { players: {}, logos: {} };
const vlrP = nick => VLR.players[nick.toLowerCase()] || null;
function photoUrl(nick) {
  const k = nick.toLowerCase();
  return PHOTOS[k] || (vlrP(nick) && vlrP(nick).img) || (CFG.template ? CFG.template.replace('{nick}', encodeURIComponent(nick)).replace('{nick_lower}', encodeURIComponent(k)) : '') || '';
}
function photoImg(nick, color, cls = 'ph-img') {
  const fb = avatarSVG(nick, color);
  const url = photoUrl(nick);
  return `<img class="${cls}${url ? ' real' : ''}" src="${esc(url || fb)}" onerror="this.onerror=null;this.classList.remove('real');this.src='${fb}'" alt="">`;
}
function flagImg(nick) { const v = vlrP(nick); if (!v || !v.flag || v.flag.length !== 2 || v.flag === 'un') return ''; return `<img class="flagi" src="${(VLR.flags && VLR.flags[v.flag]) || 'https://flagcdn.com/36x27/' + v.flag + '.png'}" alt="${v.flag}" title="${v.flag.toUpperCase()}" onerror="this.remove()">`; }
const realName = nick => (vlrP(nick) && vlrP(nick).name) || '';
function imgP(p, size = '') { return photoImg(p.nick, teamColorOf(p), 'av ' + size); }
function logoSrc(tag, color) { return LOGOS[tag.toLowerCase()] || VLR.logos[tag.toLowerCase()] || (CFG.logoTemplate ? CFG.logoTemplate.replace('{tag}', encodeURIComponent(tag)).replace('{tag_lower}', encodeURIComponent(tag.toLowerCase())) : '') || logoSVG(tag, color); }
function imgT(t, size = '') {
  if (!t) return '';
  const fb = logoSVG(t.tag, t.color);
  return `<img class="logo ${size}" src="${esc(logoSrc(t.tag, t.color))}" onerror="this.onerror=null;this.src='${fb}'" alt="">`;
}
const tName = id => { const t = id && T(id); return t ? `<span class="tm-cell">${imgT(t, 's')} ${esc(t.name)}</span>` : '<span class="dim">Agente livre</span>'; };
function stars(o) { const s = clamp(Math.round(((o - 62) / 4) * 2) / 2, 0.5, 5); return `<span class="stars" style="--v:${s / 5 * 100}%" title="${s} estrelas">★★★★★</span>`; }

// carta de jogador (retrato grande)
function pcard(p, opts = {}) {
  const color = opts.color || teamColorOf(p);
  const o = opts.ovr ?? ovr(p);
  const t = opts.team !== undefined ? opts.team : (p.team && S ? T(p.team) : null);
  return `<div class="pc ${opts.mini ? 'mini' : ''} ${opts.sel ? 'sel' : ''}" style="--tc:${color};${opts.style || ''}" ${opts.click ? `onclick="${opts.click}"` : ''}>
    ${photoImg(p.nick, color)}<span class="tcbar"></span>
    <div class="o" style="color:${ovrColor(o)}">${o}<small>OVR</small>${opts.mini ? '' : flagImg(p.nick)}</div>
    ${opts.acts ? `<div class="acts">${opts.acts}</div>` : ''}
    ${p.id && isIGL(p) ? '<span class="igl-tag">IGL</span>' : ''}
    <div class="info"><div class="rl">${ic(p.role, 'sm')} ${p.role}${opts.label ? ` · <b>${opts.label}</b>` : ''}</div><div class="nk">${esc(p.nick)}</div>${opts.mini ? '' : `<div class="sub">${opts.sub || 'Agentes: ' + p.agents.slice(0, 3).join(', ')}</div>`}</div>
    ${t && !opts.mini && opts.showLogo !== false ? `<img class="tlogo" src="${esc(logoSrc(t.tag, t.color))}" onerror="this.style.display='none'" alt="">` : ''}
  </div>`;
}

// ---------------- fundo ----------------
function renderBg(tag, color, team) {
  document.documentElement.style.setProperty('--team', color || '#ff4655');
  const bg = document.getElementById('bg');
  let stars = [];
  if (team && S && team.starters) stars = getStarters(team).sort((x, y) => ovr(y) - ovr(x)).filter(p => photoUrl(p.nick));
  else if (team && team.nicks) stars = team.nicks.filter(n => photoUrl(n)).map(n => ({ nick: n }));
  const key = [tag, color, CFG.wallpaper, stars.slice(0, 2).map(p => p.nick).join()].join('|');
  if (bg.dataset.key === key) return;
  bg.dataset.key = key;
  const logo = tag ? logoSrc(tag, color || '#ff4655') : '';
  let art;
  if (CFG.wallpaper) art = `<div class="wall" style="background-image:url('${esc(CFG.wallpaper)}')"></div>`;
  else art = `<div class="stripe"></div><div class="aglow"></div><div class="aname">${esc(team && team.name ? team.name : tag || 'VALORANT')}</div>
    ${logo ? `<img class="alogo" src="${esc(logo)}" alt="" onerror="this.remove()">` : ''}
    ${stars[1] ? `<img class="aplayer p2" src="${esc(photoUrl(stars[1].nick))}" alt="" onerror="this.remove()">` : ''}
    ${stars[0] ? `<img class="aplayer" src="${esc(photoUrl(stars[0].nick))}" alt="" onerror="this.remove()"><div class="acap">Estrela do time<b>${esc(stars[0].nick)}</b></div>` : ''}<div class="ht"></div>`;
  bg.innerHTML = `<div class="art">${art}</div><div class="vig"></div>`;
}

function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1800); }
function modal(html, narrow) { const b = document.getElementById('mbox'); b.className = 'mbox' + (narrow ? ' narrow' : ''); b.innerHTML = html; document.getElementById('modal').style.display = 'flex'; }
function closeModal() { document.getElementById('modal').style.display = 'none'; }
const mhead = (title, sub = '') => `<div class="mhead"><div><div class="eyebrow">${sub}</div><div class="h-l">${title}</div></div><button class="iconbtn" onclick="closeModal()">${ic('x')}</button></div>`;

// ---------------- datas ----------------
function seasonStart(y) { const d = new Date(y, 0, 17); while (d.getDay() !== 6) d.setDate(d.getDate() + 1); return d; }
function weekDate(w, y = S.season) { const d = seasonStart(y); d.setDate(d.getDate() + (w - 1) * 7); return d; }
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const fmtDate = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

// =====================================================================
//  CASCA / NAVEGAÇÃO
// =====================================================================
const app = () => document.getElementById('app');
const NAV = [['painel', 'Início'], ['elenco', 'Elenco'], ['taticas', 'Táticas'], ['calendario', 'Partidas'], ['tabelas', 'Competições'], ['mercado', 'Mercado'], ['meta', 'Meta'], ['stats', 'Stats'], ['financas', 'Finanças'], ['midia', 'Mídia'], ['fotos', 'Config']];
function goTab(k) { if (UI.live) { toast('Termine a partida primeiro'); return; } UI.tab = k; render(); window.scrollTo(0, 0); }

const WIDE = { elenco: 1, mercado: 1, stats: 1, fotos: 1, tabelas: 1, calendario: 1, match: 1, financas: 1, midia: 1 };
function shell(inner) {
  const me = myTeam();
  const mf = S.week < W_END ? myFixture() : null;
  const label = S.week >= W_END ? 'Encerrar temporada' : (mf && !mf.res ? 'Jogar partida' : 'Avançar semana');
  return `<header class="topnav">
    <nav>${NAV.map(([k, n]) => `<button class="${UI.tab === k || (k === 'painel' && !SCREENS[UI.tab] && UI.tab !== 'match') ? 'on' : ''}" onclick="goTab('${k}')">${n}</button>`).join('')}</nav>
    <div class="tn-right">
      <div class="chip cash ${me.cash < 0 ? 'neg' : ''}">${ic('coin', 'sm')}<b>${money(me.cash)}</b></div>
      <button class="iconbtn" title="Caixa de entrada" onclick="openInbox()">${ic('bell')}${S.inbox.length ? `<span class="badge">${S.inbox.length}</span>` : ''}</button>
      <button class="iconbtn" title="Salvar" onclick="save();toast('Carreira salva')">${ic('save')}</button>
      <button class="btn adv" onclick="advance()">${label} ${ic('chevR', 'sm')}</button>
      <div class="brand-r" onclick="goTab('painel')"><div class="mk">V</div><span>Valorant Manager</span></div>
    </div></header>
  <main class="page ${WIDE[UI.tab] ? 'wide' : ''}" id="main"><div class="inner">${inner}</div></main>`;
}
function render() {
  if (!S) return renderStart();
  const me = myTeam();
  renderBg(me.tag, me.color, me);
  const scr = SCREENS[UI.tab] || SCREENS.painel;
  app().innerHTML = shell(scr());
  afterRender();
}
function afterRender() { const f = document.getElementById('comms'); if (f) f.scrollTop = f.scrollHeight; }

// =====================================================================
//  ABERTURA E NOVA CARREIRA
// =====================================================================
function estOvr(raw, m) { const [nick, r, acs] = raw.split('|'); return Math.round(clamp(62 + (+r - 0.8) * 50 + (+acs - 185) * 0.05 + m + (REP[nick] || 0), 50, m <= -9 ? 78 : 92)); }
function rawRole(raw, i) { const ag = (raw.split('|')[3] || '').split(',').filter(Boolean); if (!ag.length) return ['Duelista', 'Iniciador', 'Controlador', 'Sentinela', 'Duelista', 'Iniciador'][i % 6]; const rs = new Set(ag.map(roleOfAgent)); return rs.size >= 3 ? 'Flex' : roleOfAgent(ag[0]); }
function teamPreview(d) {
  const ps = d.p.split(';').map((raw, i) => ({ nick: raw.split('|')[0], role: rawRole(raw, i), agents: (raw.split('|')[3] || '').split(',').filter(Boolean), o: estOvr(raw, d.m) })).sort((a, b) => b.o - a.o);
  const top5 = ps.slice(0, 5);
  return { ps, ovr: Math.round(top5.reduce((s, p) => s + p.o, 0) / top5.length) };
}

function renderStart() {
  const pt = UI.pickTeam ? TEAMS.find(t => t.t === UI.pickTeam) : TEAMS.find(t => t.t === 'MIBR');
  renderBg(pt.t, pt.c, { name: pt.n, nicks: teamPreview(pt).ps.map(p => p.nick) });
  if (UI.startStep === 'new') return renderNewCareer();
  const has = !!localStorage.getItem(SAVE_KEY);
  const nPlayers = TEAMS.reduce((s, t) => s + t.p.split(';').length, 0) + FREE_AGENTS.p.split(';').length;
  app().innerHTML = `<div class="landing">
    <div class="land-left">
      <div class="kicker"><span></span>Temporada 2027 · VCT & Challengers</div>
      <h1 class="title"><small>Valorant</small><span>Manager</span></h1>
      <p class="tagline">Assuma um time real, monte o elenco, acerte o veto e leve sua org do Challengers ao topo do mundo.</p>
      <div class="land-actions">
        ${has ? `<button class="btn primary lg" onclick="load()">Continuar carreira ${ic('chevR')}</button>` : ''}
        <button class="btn ${has ? '' : 'primary'} lg" onclick="UI.startStep='new';renderStart()">Nova carreira ${ic('chevR')}</button>
        <label class="btn ghost">Importar save ${ic('upload', 'sm')}<input type="file" accept=".json" hidden onchange="importSave(this)"></label>
      </div>
      <div class="land-meta"><div><b>${TEAMS.length}</b><span>Times reais</span></div><div><b>${nPlayers}</b><span>Jogadores</span></div><div><b>6</b><span>Ligas</span></div><div><b>${booth().length}</b><span>Na transmissão</span></div></div>
    </div>
    <div class="land-foot">Elencos e números: VLR.gg (VCT 2026). Projeto de fã, sem vínculo com a Riot Games. Narração: ${booth().map(esc).join(', ')}.</div>
  </div>`;
}

function coachPicker() {
  const c = COACH_PROFILES.find(x => x.id === UI.coachPick);
  const kl = k => `<span class="karma ${k > 0 ? 'pos' : k < 0 ? 'neg' : ''}">Karma ${k > 0 ? '+' : ''}${k}</span>`;
  return `<label class="input-lbl" style="margin-top:6px">Perfil de técnico</label>
  <div class="coachgrid">${COACH_PROFILES.map(p => `<div class="coachopt ${UI.coachPick === p.id ? 'on' : ''}" style="--cc:${p.cor}" onclick="UI.coachPick='${p.id}';UI.mname=document.getElementById('mname').value;renderStart()"><span class="ci">${ic(p.icon)}</span><b>${p.nome}</b>${kl(p.karma)}</div>`).join('')}</div>
  ${c ? `<div class="coachinfo" style="--cc:${c.cor}"><div class="between"><b class="cn">${ic(c.icon)} ${c.nome}</b>${kl(c.karma)}</div><p class="lema">${c.lema}</p>
    <div class="pc-list"><div class="good">${c.pros.map(x => `<div>${ic('check', 'sm')} ${x}</div>`).join('')}</div><div class="bad">${c.cons.map(x => `<div>${ic('x', 'sm')} ${x}</div>`).join('')}</div></div>
    <p class="hint" style="margin:8px 0 0"><b>Karma</b> é a sua fama com jogadores e torcida. Começa em ${c.karma > 0 ? '+' : ''}${c.karma} e muda com as suas decisões: títulos, metas cumpridas e renovações sobem; rescisões, vendas de ídolos e metas fracassadas descem. Karma alto deixa salários mais baratos e o elenco mais feliz; karma baixo faz o contrário.</p></div>`
    : '<p class="hint">Cada perfil tem vantagens e desvantagens reais nas partidas, treinos, mercado e diretoria. Clique para ver.</p>'}`;
}
function renderNewCareer() {
  UI.pickLg = UI.pickLg || 'AME';
  const sel = UI.pickTeam ? TEAMS.find(t => t.t === UI.pickTeam) : null;
  const L = leagueById(UI.pickLg);
  let detail = `<div class="pb"><div class="status-empty">Escolha um time<br>para ver o elenco</div></div>`;
  if (sel) {
    const pv = teamPreview(sel), Ls = leagueById(sel.l);
    detail = `<div class="pb" style="gap:14px">
      <div class="row" style="gap:16px">${imgT({ tag: sel.t, color: sel.c }, 'l')}<div><div class="eyebrow">${Ls.name} · Tier ${Ls.tier}</div><div class="h-l" style="font-size:34px">${esc(sel.n)}</div><div class="row" style="margin-top:4px">${stars(pv.ovr)} <span class="mute">OVR ${pv.ovr}</span></div></div></div>
      <div class="statgrid" style="grid-template-columns:repeat(3,1fr)"><div><b>${money(sel.$)}</b><span>Caixa</span></div><div><b>${sel.f}k</b><span>Fãs</span></div><div><b>${pv.ps.length}</b><span>Jogadores</span></div></div>
      <div class="squad5">${pv.ps.slice(0, 5).map(p => pcard(p, { mini: 1, ovr: p.o, color: sel.c, team: null })).join('')}</div>
      <div class="hint">${Ls.tier === 2 ? 'Time de Challengers: o campeão sobe para a VCT no fim da temporada.' : 'Time da VCT: os dois finalistas de cada liga vão ao VALORANT Champions.'}</div>
      <label class="input-lbl" style="margin-top:6px">Seu nome de técnico</label>
      <input id="mname" value="${esc(UI.mname || '')}" placeholder="Ex.: Pedro" oninput="UI.mname=this.value">
      ${coachPicker()}
      <button class="btn acc lg block ${UI.coachPick ? '' : 'off'}" onclick="newGame((document.getElementById('mname').value||'Técnico').trim(),UI.pickTeam);setCoachProfile(UI.coachPick);UI.startStep=null;render()">${UI.coachPick ? 'Assinar contrato' : 'Escolha seu perfil de técnico'} ${ic('chevR')}</button>
    </div>`;
  }
  app().innerHTML = `<div class="nc">
    <div class="page-head"><div><div class="crumb"><span class="back" onclick="UI.startStep=null;renderStart()">${ic('chevL', 'sm')} Voltar</span><span>Nova carreira</span></div><h1 class="h-xl" style="margin-top:14px">Escolha seu time</h1></div>
    <div class="seg">${LEAGUES.map(l => `<button class="${UI.pickLg === l.id ? 'on' : ''}" onclick="UI.pickLg='${l.id}';renderStart()">${l.short}</button>`).join('')}</div></div>
    <div class="nc-grid"><div><div class="eyebrow" style="margin-bottom:12px">${L.name} · Tier ${L.tier}</div><div class="team-grid">${TEAMS.filter(t => t.l === UI.pickLg).map(t => {
      const pv = teamPreview(t);
      return `<div class="tcard ${UI.pickTeam === t.t ? 'sel' : ''}" style="--tc:${t.c}" onclick="UI.pickTeam='${jsq(t.t)}';renderStart()">
        <div class="between"><div class="row">${imgT({ tag: t.t, color: t.c }, 'm')}<div><div class="tn">${esc(t.n)}</div><div class="meta">${money(t.$)} · ${t.f}k fãs</div></div></div><div class="ovrbig" style="color:${ovrColor(pv.ovr)}">${pv.ovr}</div></div>
        <div class="ppl">${pv.ps.slice(0, 5).map(p => esc(p.nick)).join(' · ')}</div></div>`;
    }).join('')}</div></div>
    <aside class="panel" style="position:sticky;top:20px"><div class="ph"><h3>Contrato</h3><span class="meta">Temporada 2027</span></div>${detail}</aside></div></div>`;
}

// =====================================================================
//  TELAS
// =====================================================================
function teamRecord(id) { const t = T(id), tb = S.leagues[t.league].table[id] || { w: 0, l: 0 }; const pos = standings(t.league).findIndex(r => r.id === id) + 1; return `${pos}º · ${tb.w}V ${tb.l}D`; }
function leagueWeeks(lg) { return S.leagues[lg].sched.length; }

// posts do feed social a partir das notícias
function feedPosts(n = 14) {
  const pool = [...booth().map(b => ({ n: b, kind: 'Transmissão' })), ...streamers().map(s => ({ n: s.n, kind: 'Streamer' }))];
  return S.news.slice(0, n).map(ns => {
    const h = hash(ns.t + ns.w);
    let a = pool.find(p => ns.t.includes(p.n));
    if (!a) a = ns.k === 'money' ? { n: 'Mercado VCT', kind: 'Rumores' } : ns.t.startsWith('📊') || ns.t.startsWith('🎙️') ? { n: booth()[1 % booth().length], kind: 'Transmissão' } : pool[h % pool.length];
    const ago = (S.season - ns.s) * 20 + (S.week - ns.w);
    const hue = hash(a.n) % 360;
    return { ...a, handle: a.n.toLowerCase().replace(/[^a-z0-9]/g, ''), t: ns.t, time: ago <= 0 ? `${1 + h % 11}h` : `${ago}sem`, c: 40 + h % 900, r: 100 + (h >> 3) % 2400, l: ((h >> 5) % 90 + 5) / 10, hue, k: ns.k };
  });
}
function postAv(a) {
  const ph = PHOTOS[a.n.toLowerCase()];
  if (ph) return `<img class="pav" src="${esc(ph)}" alt="">`;
  return `<div class="pav" style="background:linear-gradient(135deg,hsl(${a.hue} 70% 45%),hsl(${(a.hue + 50) % 360} 60% 25%))">${esc(a.n.slice(0, 1).toUpperCase())}</div>`;
}
function feedHTML(n) {
  const ps = feedPosts(n);
  if (!ps.length) return '<p class="mute">Nada por aqui ainda.</p>';
  return ps.map(p => `<div class="post">${postAv(p)}<div><div class="who"><b>${esc(p.n)}</b>${p.kind !== 'Rumores' ? ic('verified', 'ver') : ''}<small>@${esc(p.handle)} · ${p.time}</small></div>
    <p>${esc(p.t.replace(/^[^\wÀ-ú"]+/u, ''))}</p><div class="eng"><span>${ic('comment')} ${p.c}</span><span>${ic('repost')} ${p.r}</span><span>${ic('heart')} ${p.l.toFixed(1)}K</span></div></div></div>`).join('');
}

// calendário mensal
function calendarHTML() {
  const me = S.man.team;
  const base = weekDate(Math.min(Math.max(S.week, 1), W_CF));
  const off = UI.calOff || 0;
  const m0 = new Date(base.getFullYear(), base.getMonth() + off, 1);
  const marks = {};
  for (let w = 1; w <= W_CF; w++) {
    const d = weekDate(w); const key = d.toDateString();
    let f = (S.fixtures[w] || []).find(x => x.a === me || x.b === me), op = null, res = null;
    if (f) { op = f.a === me ? f.b : f.a; if (f.res) res = f.res.winner === me ? 'w' : 'l'; }
    else if (w <= LR && !S.fixtures[w]) { const pr = (S.leagues[myTeam().league].sched[w - 1] || []).find(p => p.includes(me)); if (pr) op = pr[0] === me ? pr[1] : pr[0]; }
    if (op) marks[key] = { op, res, next: w === S.week && !res, w };
  }
  const start = new Date(m0); start.setDate(1 - m0.getDay());
  const today = S.week < W_END ? weekDate(S.week).toDateString() : '';
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    if (i >= 35 && d.getMonth() !== m0.getMonth()) break;
    const mk = marks[d.toDateString()];
    const cls = ['d', d.getMonth() !== m0.getMonth() ? 'out' : '', d.toDateString() === today && !mk ? 'today' : '', mk ? 'match' : '', mk && mk.res ? mk.res : '', mk && mk.next ? 'next' : ''].join(' ');
    cells += `<div class="${cls}" title="${mk ? 'Semana ' + mk.w + ' vs ' + esc(T(mk.op).name) : ''}">${mk ? `<img src="${esc(logoSrc(T(mk.op).tag, T(mk.op).color))}" onerror="this.src='${logoSVG(T(mk.op).tag, T(mk.op).color)}'" alt="">` : d.getDate()}</div>`;
  }
  return `<div class="calhead"><span class="arr iconbtn sq" style="width:28px;height:28px" onclick="UI.calOff=(UI.calOff||0)-1;render()">${ic('chevL', 'sm')}</span><b>${MESES[m0.getMonth()]} ${m0.getFullYear()}</b><span class="arr iconbtn sq" style="width:28px;height:28px" onclick="UI.calOff=(UI.calOff||0)+1;render()">${ic('chevR', 'sm')}</span></div>
  <div class="cal">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<div class="dh">${x}</div>`).join('')}${cells}</div>
  <div class="cal-legend"><span><i style="background:#fff"></i>Partida</span><span><i style="background:var(--win)"></i>Vitória</span><span><i style="background:var(--loss)"></i>Derrota</span></div>`;
}

function dashTable() {
  const ids = LEAGUES.map(l => l.id);
  const lgId = UI.dashLg || myTeam().league;
  const L = leagueById(lgId), i = ids.indexOf(lgId);
  const nxt = ids[(i + 1) % ids.length], prv = ids[(i - 1 + ids.length) % ids.length];
  const po = S.po[lgId];
  let body;
  if (UI.dashPO && po) {
    const bm = (pair, wid) => pair ? `<div class="bm">${pair.map(id => `<div class="${wid === id ? 'w' : ''}"><span class="tm-cell">${imgT(T(id), 's')} ${esc(T(id).tag)}</span></div>`).join('')}</div>` : '<div class="bm"><div>A definir</div><div>A definir</div></div>';
    body = `<div class="bracket"><div class="col"><h4>Semifinais</h4>${po.sf.map((p, k) => bm(p, po.sfw[k])).join('')}</div><div class="col"><h4>Final</h4>${bm(po.final, po.champ)}</div></div>`;
  } else {
    const st = standings(lgId);
    body = `<table class="tbl"><tr><th>#</th><th>Time</th><th class="r">V</th><th class="r">D</th><th class="r">Mapas</th></tr>${st.map((r, k) => `<tr class="click ${r.id === S.man.team ? 'me' : ''} ${k === 3 ? 'qline' : ''}" onclick="openTeam('${jsq(r.id)}')"><td class="pos ${k < 4 ? 'q' : ''}">${k + 1}</td><td class="tm"><span class="tm-cell">${imgT(T(r.id))} ${esc(T(r.id).name)}</span></td><td class="r big">${r.w}</td><td class="r big">${r.l}</td><td class="r mute num">${r.mw}-${r.ml}</td></tr>`).join('')}</table>`;
  }
  return `<div class="ph"><h3 class="row">${ic('trophy', 'sm')} Tabela</h3><div class="selbar"><span class="arr" onclick="UI.dashLg='${L.tier === 1 ? 'CBR' : 'AME'}';UI.dashPO=false;render()">${ic('chevL', 'sm')}</span>Tier ${L.tier}<span class="arr" onclick="UI.dashLg='${L.tier === 1 ? 'CBR' : 'AME'}';UI.dashPO=false;render()">${ic('chevR', 'sm')}</span><span class="sep"></span><span class="arr" onclick="UI.dashLg='${prv}';UI.dashPO=false;render()">${ic('chevL', 'sm')}</span>${L.short}<span class="arr" onclick="UI.dashLg='${nxt}';UI.dashPO=false;render()">${ic('chevR', 'sm')}</span></div></div>
  <div class="pb tight"><div class="subbar"><span class="tab ${UI.dashPO ? 'on' : ''}" onclick="UI.dashPO=${po ? '!UI.dashPO' : 'false'};render()">Playoffs ${ic('chevR', 'sm')}</span><span class="eyebrow">${UI.dashPO && po ? 'Mata-mata' : phaseName()}</span></div>${body}</div>`;
}

const SCREENS = {
  painel() {
    const me = myTeam(), mf = S.week < W_END ? myFixture() : null;
    const offers = S.inbox.filter(m => m.kind === 'offer').length;
    // próxima partida
    let nm;
    if (S.week >= W_END) nm = `<div class="pb"><div class="status-empty" style="min-height:180px">Temporada encerrada<br><button class="btn acc" style="margin-top:14px" onclick="advance()">Ver balanço ${ic('chevR', 'sm')}</button></div></div>`;
    else if (mf) {
      const A = T(mf.a), B = T(mf.b), score = mf.res ? mf.res.wins : null;
      nm = `<div class="pb"><div class="nm"><div class="tm">${imgT(A, 'l')}<b>${esc(A.name)}</b><span>${mf.comp === 'liga' ? teamRecord(A.id) : 'OVR ' + teamOvr(A)}</span></div>
        <div class="vs">${score ? `<span class="res ${mf.res.winner === me.id ? 'green' : 'red'}">${score[0]}-${score[1]}</span>` : 'VS'}<small>MD${mf.bo} · ${fmtDate(weekDate(S.week))}</small></div>
        <div class="tm">${imgT(B, 'l')}<b>${esc(B.name)}</b><span>${mf.comp === 'liga' ? teamRecord(B.id) : 'OVR ' + teamOvr(B)}</span></div></div></div>
        <div class="pf"><button class="btn" onclick="goTab('taticas')">Treino</button><button class="btn" onclick="goTab('elenco')">Escalação</button>${mf.res ? `<button class="btn primary" onclick="advance()">Avançar</button>` : `<button class="btn primary" onclick="advance()">Jogar</button>`}</div>`;
    } else {
      nm = `<div class="pb"><div class="nm"><div class="tm">${imgT(me, 'l')}<b>${esc(me.name)}</b><span>${teamRecord(me.id)}</span></div><div class="vs" style="font-size:26px">FOLGA<small>${phaseName()}</small></div><div class="tm" style="opacity:.35">${ic('clock', 'lg')}<b>Sem jogo</b><span>Treine e vá ao mercado</span></div></div></div>
        <div class="pf"><button class="btn" onclick="goTab('taticas')">Treino</button><button class="btn" onclick="goTab('mercado')">Mercado</button><button class="btn primary" onclick="advance()">Avançar semana</button></div>`;
    }
    const st5 = getStarters(me);
    const tier = tierOf(me);
    const sal = Math.round(me.roster.map(P).reduce((s, p) => s + p.sal, 0) / 36);
    const costs = sal + (tier === 1 ? 11 : 2);
    const rec = (tier === 1 ? 24 : 4) + Math.round(me.fans * 0.005) + (S.costream ? Math.round(S.costream.aud * 0.015) : 0);
    const roundLabel = mf ? esc(mf.label.split(' · ')[0]) : leagueById(me.league).name;
    const roundSub = S.week <= LR ? `Rodada ${Math.min(S.week, leagueWeeks(me.league))} de ${leagueWeeks(me.league)}` : phaseName();
    return `${offers ? `<div class="alert-strip">${ic('mail')} Você tem ${offers} proposta${offers > 1 ? 's' : ''} por jogadores do seu elenco. <button class="btn sm" style="margin-left:auto" onclick="openInbox()">Ver propostas</button></div>` : ''}
    <div class="grid12">
      <section class="panel s4"><div class="ph"><h3>Próxima partida</h3><div class="meta"><b>${roundLabel} ${S.season}</b>${roundSub}</div></div>${nm}</section>
      <section class="panel s5"><div class="ph"><h3>Seu time</h3><div class="row">${stars(teamOvr(me))}<span class="mute num" style="font-family:var(--fh);font-weight:700">${teamOvr(me)}</span></div></div>
        <div class="pb tight"><div class="between" style="padding-top:12px"><div class="row" style="font-family:var(--fh);font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:16px">${imgT(me)} ${esc(me.name)}</div><div class="row"><button class="iconbtn sq" title="Caixa de entrada" onclick="openInbox()">${ic('mail', 'sm')}${S.inbox.length ? `<span class="badge">${S.inbox.length}</span>` : ''}</button><button class="btn sm" onclick="goTab('elenco')">Gerenciar</button></div></div>
        <div class="squad5">${st5.map(p => pcard(p, { mini: 1, click: `UI.selP='${p.id}';goTab('elenco')` })).join('')}</div>
        <div class="conf">Meta: <b style="color:var(--txt);letter-spacing:.06em">${esc(S.objective.txt)}</b></div>
        ${coachProfile() ? `<div class="conf">Perfil <b style="color:${coachProfile().cor};letter-spacing:.06em" class="row">${ic(coachProfile().icon, 'sm')} ${coachProfile().nome}</b><span class="grow"></span>Karma <b style="color:${(S.man.karma || 0) >= 0 ? 'var(--win)' : 'var(--loss)'}">${(S.man.karma || 0) > 0 ? '+' : ''}${Math.round(S.man.karma || 0)} · ${karmaLabel(S.man.karma || 0)}</b></div>` : ''}
        <div class="conf">Diretoria <div class="bar"><i style="width:${S.man.conf}%;background:${S.man.conf < 35 ? 'var(--loss)' : 'var(--win)'}"></i></div><b style="color:var(--txt)">${Math.round(S.man.conf)}%</b></div></div></section>
      <section class="panel s3"><div class="ph"><h3>Dinheiro disponível</h3></div>
        <div class="pb tight"><div class="money-big ${me.cash < 0 ? 'red' : ''}">${ic('coin')} ${money(me.cash)}</div>
        <div class="kv">Fãs <b>${me.fans}k</b></div><div class="kv">Salário semanal <b>${money(sal)}</b></div><div class="kv">Custos do time <b>${money(costs)}</b></div><div class="kv">Receita semanal <b class="${rec - costs >= 0 ? 'green' : 'red'}">${money(rec)}</b></div>
        <div class="stack-btns"><button class="btn sm" onclick="goTab('mercado')">Ir ao mercado</button><button class="btn sm" onclick="goTab('midia')">${S.costream ? 'Co-stream: ' + esc(S.costream.n) : 'Fechar co-stream'}</button></div></div></section>
      <section class="panel s3"><div class="ph"><h3>Calendário</h3><span class="meta">Semana ${Math.min(S.week, W_CF)}</span></div><div class="pb tight" style="padding-top:12px">${calendarHTML()}</div></section>
      <section class="panel s3"><div class="ph"><h3 class="row">${ic('tw', 'tw-ic')} Twitter</h3><span class="feed-head-link" onclick="goTab('mercado')">Ver mercado ${ic('chevR', 'sm')}${(() => { const n = Math.min(99, S.news.filter(x => x.k === 'money' && x.s === S.season).length + S.inbox.length); return n ? `<span class="count-badge">${n}</span>` : ''; })()}</span></div><div class="pb tight"><div class="feed">${feedHTML(14)}</div></div></section>
      <section class="panel s6">${dashTable()}</section>
    </div>`;
  },

  elenco() {
    const me = myTeam(); fixStarters(me);
    const ps = me.roster.map(P).sort((a, b) => (me.starters.includes(b.id) - me.starters.includes(a.id)) || ovr(b) - ovr(a));
    if (UI.selP && !me.roster.includes(UI.selP)) UI.selP = null;
    const cards = ps.map(p => {
      const st = me.starters.includes(p.id);
      const acts = `<span class="iconbtn round-s" title="${p.role}">${ic(p.role, 'sm')}</span>
        <span class="iconbtn round-s ${st ? 'on' : ''}" title="${st ? 'Mandar para o banco' : 'Colocar como titular'}" onclick="event.stopPropagation();toggleStarter('${p.id}')">${ic('swap', 'sm')}</span>
        <span class="iconbtn round-s ${p.listed ? 'on' : ''}" title="${p.listed ? 'Tirar da lista de venda' : 'Colocar à venda'}" onclick="event.stopPropagation();toggleListed('${p.id}')">${ic('dollar', 'sm')}</span>
        <span class="iconbtn round-s" title="Rescindir" onclick="event.stopPropagation();releasePlayer('${p.id}')">${ic('exit', 'sm')}</span>`;
      return pcard(p, { sel: UI.selP === p.id, acts, label: st ? 'Titular' : 'Reserva', sub: `${p.listed ? 'À venda · ' : ''}${p.contract <= 1 ? 'Último ano de contrato · ' : ''}${p.trainAg && p.trainAg.length ? 'Treinando: ' + p.trainAg.map(agentName).join(', ') : 'Agentes: ' + p.agents.slice(0, 2).map(agentName).join(', ')}`, click: `UI.selP='${p.id}';render()`, showLogo: false });
    });
    for (let i = ps.length; i < 7; i++) cards.push(`<div class="pc empty" onclick="goTab('mercado')"><div><div class="plus">+</div><b>Vaga livre</b><small>Vaga ${i + 1} de 7</small></div></div>`);
    const comp = buildComp(getStarters(me));
    return `<div class="page-head"><div class="crumb"><span class="back" onclick="goTab('painel')">${ic('chevL', 'sm')} Painel</span>${imgT(me, 's')} <b style="color:var(--txt)">${esc(me.name)}</b> Gerenciar time</div>
      <div class="row"><span class="eyebrow">Composição:</span>${getStarters(me).map((p, i) => `<span class="pill">${esc(p.nick)} · ${comp[i]}</span>`).join('')}</div></div>
    <div class="grid12">
      <section class="panel s7"><div class="ph"><h3>Elenco</h3><div class="meta row" style="gap:16px"><span>${me.roster.length} / 7 jogadores</span><span class="row" style="color:var(--txt)">${ic('coin', 'sm')} ${money(me.cash)}</span></div></div>
        <div class="pb"><div class="roster-grid">${cards.join('')}</div></div></section>
      <section class="panel s5"><div class="ph"><h3>Status do jogador</h3>${UI.selP ? `<span class="meta">${esc(P(UI.selP).nick)}</span>` : ''}</div>${UI.selP ? statusPanel(P(UI.selP)) : `<div class="pb"><div class="status-empty">Selecione um jogador do elenco<br>para ver status, contrato e ações</div></div>`}</section>
      <section class="panel s12"><div class="ph"><h3>Proficiência de mapas</h3><span class="meta">Treine na aba Táticas</span></div><div class="pb"><div class="mapprof">${S.pool.map(m => `<div class="mt dis" style="--mbg:${mapBg(m)};height:84px"><span class="ms">${Math.round(me.prof[m])} / 100</span><span class="mn" style="font-size:22px">${m}</span><div style="position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(0,0,0,.5);z-index:3"><i style="display:block;height:100%;width:${me.prof[m]}%;background:${me.prof[m] >= 65 ? 'var(--win)' : me.prof[m] >= 50 ? 'var(--txt)' : 'var(--loss)'}"></i></div></div>`).join('')}</div></div></section>
    </div>`;
  },

  taticas() {
    const me = myTeam();
    const F = [['scrim', 'Scrims', 'Evolui tudo um pouco, melhora a forma e um mapa.'], ['mira', 'Mira', 'Deathmatch e aim lab. Cansa bastante.'], ['util', 'Utilitárias', 'Lineups, execuções e retakes.'], ['clutch', 'Clutch', 'Pós-plant e situações de 1vX.'], ['mapa', 'Estudo de mapa', 'Proficiência alta no mapa escolhido.'], ['descanso', 'Descanso', 'Recupera cansaço e moral.']];
    return `<div class="page-head"><div><div class="eyebrow">Comissão técnica</div><h1 class="h-xl">Táticas & treino</h1></div></div>
    <div class="grid12">
      <section class="panel s6"><div class="ph"><h3>Estilo de jogo</h3><span class="meta">Padrão para as partidas</span></div><div class="pb">
        <div class="opt-tiles">${STYLES.map(s => `<div class="opt ${S.tac.style === s ? 'on' : ''}" onclick="S.tac.style='${s}';render()"><b>${STYLE_NAME[s]}</b><small>${{ agressivo: 'Entradas rápidas, duelistas na frente. Vence o Tático.', equilibrado: 'Default, info e adaptação. Vence o Agressivo.', tatico: 'Execuções com utilitária e pós-plant. Vence o Equilibrado.' }[s]}</small></div>`).join('')}</div>
        <div class="eyebrow" style="margin:20px 0 10px">Economia</div>
        <div class="opt-tiles">${Object.keys(ECON_NAME).map(s => `<div class="opt ${S.tac.econ === s ? 'on' : ''}" onclick="S.tac.econ='${s}';render()"><b>${ECON_NAME[s]}</b><small>${{ forcar: 'Compra com pouco dinheiro. Arriscado.', padrao: 'Compra quando dá, salva quando precisa.', conservador: 'Segura eco para garantir full buy.' }[s]}</small></div>`).join('')}</div>
        <p class="hint" style="margin-top:16px">Leia o relatório do analista antes de cada jogo: ele indica o estilo provável do adversário.</p></div></section>
      <section class="panel s6"><div class="ph"><h3>Treino da semana</h3><span class="meta">Aplicado ao avançar</span></div><div class="pb">
        <div class="opt-tiles">${F.map(([k, n, d]) => `<div class="opt ${S.training.focus === k ? 'on' : ''}" onclick="S.training.focus='${k}';render()"><b>${n}</b><small>${d}</small></div>`).join('')}</div>
        ${S.training.focus === 'mapa' ? `<div class="veto-grid" style="margin-top:14px">${S.pool.map(m => `<button class="mt ${S.training.map === m ? 'pick' : ''}" style="--mbg:${mapBg(m)};height:70px" onclick="S.training.map='${m}';render()"><span class="ms">${Math.round(me.prof[m])}</span><span class="mn" style="font-size:20px">${m}</span>${S.training.map === m ? '<span class="stamp">Foco</span>' : ''}</button>`).join('')}</div>` : ''}</div></section>
      <section class="panel s12"><div class="ph"><h3>Treino de agentes</h3><span class="meta">Cada jogador treina até 2 agentes por semana · tier do meta entre parênteses</span></div><div class="pb tight"><table class="tbl"><tr><th></th><th>Jogador</th><th>Melhores agentes</th><th>Treinando</th><th>Sugestão do meta</th></tr>
        ${me.roster.map(P).map(p => { const best = Object.keys(p.mast).sort((a, b) => p.mast[b] - p.mast[a]).slice(0, 3); const sug = (AGENTS[p.role] || ALL_AGENTS).filter(a => ['S', 'A'].includes(S.meta.tier[a])).sort((a, b) => mastery(p, a) - mastery(p, b)).slice(0, 2);
          return `<tr><td style="width:46px">${imgP(p)}</td><td class="tm">${esc(p.nick)}${isIGL(p) ? ' <span class="tagx gold">IGL</span>' : ''}</td><td>${best.map(a => `<span class="agchip">${agIcon(a)} ${Math.round(p.mast[a])}</span>`).join('')}</td><td>${(p.trainAg || []).length ? p.trainAg.map(a => `<span class="agchip on" onclick="toggleTrainAgent('${p.id}','${a}')" title="Parar">${agIcon(a)} ${Math.round(p.mast[a])} ✕</span>`).join('') : '<span class="dim">Nenhum</span>'}</td><td>${sug.map(a => `<span class="agchip" onclick="toggleTrainAgent('${p.id}','${a}')" title="Treinar">${agIcon(a)} ${Math.round(mastery(p, a))} (${S.meta.tier[a]}) +</span>`).join('')}</td></tr>`; }).join('')}</table></div></section>
      <section class="panel s12"><div class="ph"><h3>Condição do elenco</h3></div><div class="pb tight"><table class="tbl"><tr><th></th><th>Jogador</th><th>Função</th><th style="width:22%">Moral</th><th style="width:22%">Cansaço</th><th class="r">Forma</th></tr>
        ${me.roster.map(P).map(p => `<tr><td style="width:46px">${imgP(p)}</td><td class="tm">${esc(p.nick)}</td><td>${roleTag(p.role)}</td><td><div class="bar"><i style="width:${p.morale}%;background:var(--win)"></i></div></td><td><div class="bar"><i style="width:${p.fatigue}%;background:${p.fatigue > 50 ? 'var(--loss)' : 'var(--txt)'}"></i></div></td><td class="r big ${p.form >= 0 ? 'green' : 'red'}">${p.form >= 0 ? '+' : ''}${p.form.toFixed(1)}</td></tr>`).join('')}</table></div></section>
    </div>`;
  },

  calendario() {
    const me = S.man.team, rows = [];
    for (let w = 1; w <= W_CF; w++) {
      const f = (S.fixtures[w] || []).find(x => x.a === me || x.b === me);
      let op = null, label = '', res = null;
      if (f) { op = f.a === me ? f.b : f.a; label = f.label; res = f.res; }
      else if (w <= LR && !S.fixtures[w]) { const pr = (S.leagues[myTeam().league].sched[w - 1] || []).find(p => p.includes(me)); if (pr) { op = pr[0] === me ? pr[1] : pr[0]; label = `${leagueById(myTeam().league).name} · Rodada ${w}`; } }
      const flip = f && f.b === me;
      const sc = res ? (flip ? res.wins.slice().reverse() : res.wins).join(' - ') : '';
      rows.push(`<tr class="${w === S.week ? 'me' : ''}"><td class="pos">${w}</td><td class="mute num" style="font-family:var(--fh);letter-spacing:.1em">${fmtDate(weekDate(w))}</td><td>${op ? esc(label) : `<span class="dim">${w <= LR ? 'Folga' : phaseName(w)}</span>`}</td><td class="tm">${op ? tName(op) : ''}</td>
        <td>${res ? `<span class="big ${res.winner === me ? 'green' : 'red'}" style="font-family:var(--fh);font-weight:800;font-size:18px">${res.winner === me ? 'V' : 'D'} ${sc}</span>` : op ? '<span class="dim">A jogar</span>' : ''}</td>
        <td>${res ? res.maps.map(m => `<span class="pill" style="text-transform:none">${m.map} ${(flip ? m.s.slice().reverse() : m.s).join('-')}</span>`).join('') : ''}</td></tr>`);
    }
    return `<div class="page-head"><div><div class="eyebrow">Temporada ${S.season}</div><h1 class="h-xl">Partidas</h1></div></div>
    <div class="grid12"><section class="panel s8"><div class="ph"><h3>Calendário completo</h3><span class="meta">MD3 na liga · MD5 nas finais</span></div><div class="pb tight"><table class="tbl"><tr><th>Sem.</th><th>Data</th><th>Competição</th><th>Adversário</th><th>Resultado</th><th>Mapas</th></tr>${rows.join('')}</table></div></section>
    <section class="panel s4"><div class="ph"><h3>Formato</h3></div><div class="pb">${[['1–13', 'Fase de liga', 'Pontos corridos em turno único, MD3'], ['14', 'Semifinais', 'Top 4 de cada liga'], ['15', 'Finais', 'MD5 — finalistas da VCT vão ao Champions'], ['16–18', 'VALORANT Champions', 'Quartas, semis e grande final'], ['Fim', 'Ascensão', 'Campeão do Challengers sobe, lanterna da VCT cai']].map(([a, b, c]) => `<div class="newsrow"><i></i><div><b style="font-family:var(--fh);letter-spacing:.1em;text-transform:uppercase">${b}</b><div class="hint">${c}</div></div><small>SEM ${a}</small></div>`).join('')}
    <div style="margin-top:18px">${calendarHTML()}</div></div></section></div>`;
  },

  tabelas() {
    const lgId = UI.tblLg || myTeam().league;
    const po = S.po[lgId];
    const bm = (pair, wid) => pair ? `<div class="bm">${pair.map(id => `<div class="${wid === id ? 'w' : ''}"><span class="tm-cell">${imgT(T(id), 's')} ${esc(T(id).name)}</span></div>`).join('')}</div>` : '<div class="bm"><div class="dim">A definir</div><div class="dim">A definir</div></div>';
    const poHtml = po ? `<div class="bracket"><div class="col"><h4>Semifinais</h4>${po.sf.map((p, i) => bm(p, po.sfw[i])).join('')}</div><div class="col"><h4>Grande final · MD5</h4>${bm(po.final, po.champ)}</div>${po.champ ? `<div class="col"><h4>Campeão</h4><div class="champ-box">${ic('trophy', 'lg')} ${imgT(T(po.champ), 'm')} ${esc(T(po.champ).name)}</div></div>` : ''}</div>` : '<div class="status-empty" style="min-height:160px">Os playoffs começam na semana 14<br>com o top 4 da tabela</div>';
    let chHtml = '';
    if (S.ch) { const c = S.ch; chHtml = `<section class="panel s12"><div class="ph"><h3 class="row">${ic('trophy', 'sm')} VALORANT Champions ${S.season}</h3><span class="meta">Finalistas das 4 ligas da VCT</span></div><div class="pb"><div class="bracket"><div class="col"><h4>Quartas</h4>${c.qf.map((p, i) => bm(p, c.qfw[i])).join('')}</div><div class="col"><h4>Semifinais</h4>${(c.sf || [null, null]).map((p, i) => bm(p, c.sfw[i])).join('')}</div><div class="col"><h4>Grande final</h4>${bm(c.final, c.champ)}</div>${c.champ ? `<div class="col"><h4>Campeão do mundo</h4><div class="champ-box">${ic('trophy', 'lg')} ${imgT(T(c.champ), 'm')} ${esc(T(c.champ).name)}</div></div>` : ''}</div></div></section>`; }
    return `<div class="page-head"><div><div class="eyebrow">Temporada ${S.season}</div><h1 class="h-xl">Competições</h1></div><div class="seg">${LEAGUES.map(L => `<button class="${lgId === L.id ? 'on' : ''}" onclick="UI.tblLg='${L.id}';render()">${L.short}</button>`).join('')}</div></div>
    <div class="grid12"><section class="panel s7"><div class="ph"><h3>${leagueById(lgId).name}</h3><span class="meta">Tier ${leagueById(lgId).tier} · top 4 aos playoffs</span></div><div class="pb tight"><table class="tbl"><tr><th>#</th><th>Time</th><th class="r">J</th><th class="r">V</th><th class="r">D</th><th class="r">Mapas</th><th class="r">Rounds</th><th class="r">OVR</th></tr>
      ${standings(lgId).map((r, i) => `<tr class="click ${r.id === S.man.team ? 'me' : ''} ${i === 3 ? 'qline' : ''}" onclick="openTeam('${jsq(r.id)}')"><td class="pos ${i < 4 ? 'q' : ''}">${i + 1}</td><td class="tm"><span class="tm-cell">${imgT(T(r.id))} ${esc(T(r.id).name)}</span></td><td class="r num">${r.p}</td><td class="r big">${r.w}</td><td class="r big">${r.l}</td><td class="r num">${r.mw}-${r.ml}</td><td class="r num ${r.rw - r.rl >= 0 ? 'green' : 'red'}">${r.rw - r.rl > 0 ? '+' : ''}${r.rw - r.rl}</td><td class="r">${ovrB(teamOvr(T(r.id)))}</td></tr>`).join('')}</table></div></section>
    <section class="panel s5"><div class="ph"><h3>Playoffs</h3></div><div class="pb">${poHtml}</div></section>${chHtml}</div>`;
  },

  mercado() {
    const f = UI.mkt;
    let ps = Object.values(S.players).filter(p => p.team !== S.man.team);
    if (f.lg === 'FA') ps = ps.filter(p => !p.team); else if (f.lg !== 'ALL') ps = ps.filter(p => p.team && T(p.team).league === f.lg);
    if (f.role !== 'ALL') ps = ps.filter(p => p.role === f.role);
    if (f.q) { const q = f.q.toLowerCase(); ps = ps.filter(p => p.nick.toLowerCase().includes(q) || (p.team && T(p.team).name.toLowerCase().includes(q))); }
    if (f.max) ps = ps.filter(p => value(p) <= +f.max);
    ps.sort((a, b) => ovr(b) - ovr(a));
    const total = ps.length, per = 40, pages = Math.max(1, Math.ceil(total / per)); f.page = Math.min(f.page, pages - 1);
    ps = ps.slice(f.page * per, f.page * per + per);
    const mini = (v) => `<div class="bar" style="width:60px;display:inline-block;vertical-align:middle"><i style="width:${clamp(v, 0, 100)}%;background:${ovrColor(Math.round(v))}"></i></div> <span class="num" style="font-family:var(--fh);font-weight:700">${Math.round(v)}</span>`;
    return `<div class="page-head"><div><div class="eyebrow">Janela aberta até a semana 11 para a IA · você negocia sempre</div><h1 class="h-xl">Mercado</h1></div><div class="chip cash">${ic('coin', 'sm')}<b>${money(myTeam().cash)}</b> · Elenco ${myTeam().roster.length}/7</div></div>
    <section class="panel"><div class="pb" style="padding-bottom:10px"><div class="mkt-filters">
      <input placeholder="Buscar jogador ou time" value="${esc(f.q)}" onchange="UI.mkt.q=this.value;UI.mkt.page=0;render()">
      <select onchange="UI.mkt.lg=this.value;UI.mkt.page=0;render()"><option value="ALL">Todas as ligas</option><option value="FA" ${f.lg === 'FA' ? 'selected' : ''}>Agentes livres</option>${LEAGUES.map(L => `<option value="${L.id}" ${f.lg === L.id ? 'selected' : ''}>${L.name}</option>`).join('')}</select>
      <div class="seg">${['ALL', ...ROLES].map(r => `<button class="${f.role === r ? 'on' : ''}" onclick="UI.mkt.role='${r}';UI.mkt.page=0;render()" title="${r === 'ALL' ? 'Todas' : r}">${r === 'ALL' ? 'Todas' : ic(r, 'sm')}</button>`).join('')}</div>
      <input type="number" placeholder="Valor máx. (US$ mil)" value="${esc(f.max)}" onchange="UI.mkt.max=this.value;UI.mkt.page=0;render()" style="min-width:190px"></div></div>
      <div class="pb tight"><table class="tbl"><tr><th></th><th>Jogador</th><th>Time</th><th>Função</th><th>OVR</th><th>Mira</th><th>Utilitária</th><th>Clutch</th><th class="r">Rating</th><th class="r">Valor</th><th class="r">Salário</th><th></th></tr>
      ${ps.map(p => `<tr class="click" onclick="openPlayer('${p.id}')"><td style="width:48px">${imgP(p)}</td><td class="tm"><span class="row" style="gap:8px">${flagImg(p.nick)}${esc(p.nick)}</span><div class="real-name">${esc(realName(p.nick))}</div></td><td>${tName(p.team)}</td><td>${roleTag(p.role)}</td><td>${ovrB(ovr(p))}</td><td>${mini(p.aim)}</td><td>${mini(p.util)}</td><td>${mini(p.clutch)}</td><td class="r num">${p.ss.maps ? ratingOf(p.ss).toFixed(2) : '—'}</td><td class="r big">${money(value(p))}</td><td class="r mute num">${money(p.sal)}</td><td class="r"><button class="btn sm" onclick="event.stopPropagation();openPlayer('${p.id}')">${p.team ? 'Proposta' : 'Contratar'}</button></td></tr>`).join('')}</table>
      <div class="pager"><button class="iconbtn sq" ${f.page ? '' : 'disabled'} onclick="UI.mkt.page--;render()">${ic('chevL', 'sm')}</button>Página ${f.page + 1} de ${pages} · ${total} jogadores<button class="iconbtn sq" ${f.page < pages - 1 ? '' : 'disabled'} onclick="UI.mkt.page++;render()">${ic('chevR', 'sm')}</button></div></div></section>`;
  },

  stats() {
    const lgId = UI.statLg || myTeam().league;
    const ps = Object.values(S.players).filter(p => p.team && T(p.team).league === lgId && p.ss.maps > 0).sort((a, b) => ratingOf(b.ss) - ratingOf(a.ss));
    const top3 = ps.slice(0, 3);
    return `<div class="page-head"><div><div class="eyebrow">${S.season} · ${leagueById(lgId).name}</div><h1 class="h-xl">Estatísticas</h1></div><div class="seg">${LEAGUES.map(L => `<button class="${lgId === L.id ? 'on' : ''}" onclick="UI.statLg='${L.id}';render()">${L.short}</button>`).join('')}</div></div>
    ${top3.length ? `<div class="grid12" style="margin-bottom:20px">${top3.map((p, i) => `<section class="panel s4"><div class="pb" style="display:grid;grid-template-columns:120px 1fr;gap:18px;align-items:center">${pcard(p, { mini: 1, click: `openPlayer('${p.id}')` })}<div><div class="eyebrow">${['Líder', '2º lugar', '3º lugar'][i]} em rating</div><div class="st-name" style="font-size:38px">${esc(p.nick)}</div><div class="row" style="margin-top:6px">${imgT(T(p.team), 's')} <span class="mute">${esc(T(p.team).name)}</span></div><div class="statgrid" style="grid-template-columns:repeat(3,1fr)"><div><b>${ratingOf(p.ss).toFixed(2)}</b><span>Rating</span></div><div><b>${acsOf(p.ss)}</b><span>ACS</span></div><div><b>${(p.ss.k / Math.max(1, p.ss.d)).toFixed(2)}</b><span>K/D</span></div></div></div></div></section>`).join('')}</div>` : ''}
    <section class="panel"><div class="ph"><h3>Ranking de jogadores</h3><span class="meta">${ps.length} jogadores</span></div><div class="pb tight">${ps.length ? `<table class="tbl"><tr><th>#</th><th></th><th>Jogador</th><th>Time</th><th class="r">Mapas</th><th class="r">K</th><th class="r">D</th><th class="r">A</th><th class="r">K/D</th><th class="r">ACS</th><th class="r">FK</th><th class="r">Clutch</th><th class="r">MVP</th><th class="r">Rating</th></tr>
    ${ps.slice(0, 80).map((p, i) => { const s = p.ss; return `<tr class="click ${p.team === S.man.team ? 'me' : ''}" onclick="openPlayer('${p.id}')"><td class="pos ${i < 3 ? 'q' : ''}">${i + 1}</td><td style="width:46px">${imgP(p, 's')}</td><td class="tm">${esc(p.nick)}</td><td><span class="tm-cell">${imgT(T(p.team), 's')} ${esc(T(p.team).tag)}</span></td><td class="r num">${s.maps}</td><td class="r num">${s.k}</td><td class="r num">${s.d}</td><td class="r num">${s.a}</td><td class="r num">${(s.k / Math.max(1, s.d)).toFixed(2)}</td><td class="r num">${acsOf(s)}</td><td class="r num">${s.fk}</td><td class="r num">${s.cl}</td><td class="r num">${s.mvp}</td><td class="r big">${ratingOf(s).toFixed(2)}</td></tr>`; }).join('')}</table>` : '<div class="status-empty" style="min-height:200px">Ainda não houve jogos nesta liga</div>'}</div></section>`;
  },

  financas() {
    const me = myTeam(), tier = tierOf(me);
    const sal = me.roster.map(P).reduce((s, p) => s + p.sal, 0);
    const wIn = (tier === 1 ? 24 : 4) + Math.round(me.fans * 0.005) + (S.costream ? Math.round(S.costream.aud * 0.015) : 0);
    const wOut = Math.round(sal / 36) + (tier === 1 ? 11 : 2);
    const big = (l, v, cls) => `<section class="panel s4"><div class="pb"><div class="eyebrow">${l}</div><div class="money-big ${cls}" style="font-size:44px">${v}</div></div></section>`;
    return `<div class="page-head"><div><div class="eyebrow">${esc(me.name)}</div><h1 class="h-xl">Finanças</h1></div></div>
    <div class="grid12">${big('Caixa', money(me.cash), me.cash < 0 ? 'red' : '')}${big('Receita semanal', money(wIn), 'green')}${big('Despesa semanal', money(wOut), 'red')}
    <section class="panel s5"><div class="ph"><h3>Folha salarial</h3><span class="meta">${money(sal)} / temporada</span></div><div class="pb tight"><table class="tbl"><tr><th></th><th>Jogador</th><th class="r">Salário</th><th class="r">Contrato</th></tr>${me.roster.map(P).sort((a, b) => b.sal - a.sal).map(p => `<tr><td style="width:46px">${imgP(p, 's')}</td><td class="tm">${esc(p.nick)}</td><td class="r big">${money(p.sal)}</td><td class="r ${p.contract <= 1 ? 'gold' : 'mute'}">${p.contract} temp.</td></tr>`).join('')}</table></div></section>
    <section class="panel s7"><div class="ph"><h3>Extrato</h3><span class="meta">Últimas movimentações</span></div><div class="pb tight"><table class="tbl">${S.fin.slice(0, 30).map(f => `<tr><td class="mute" style="font-family:var(--fh);letter-spacing:.1em;width:90px">T${f.s} · S${f.w}</td><td>${esc(f.t)}</td><td class="r big ${f.v < 0 ? 'red' : 'green'}">${f.v > 0 ? '+' : ''}${money(f.v)}</td></tr>`).join('') || '<tr><td class="mute">Sem movimentações ainda.</td></tr>'}</table></div></section></div>`;
  },

  midia() {
    const ss = streamers(), me = myTeam();
    return `<div class="page-head"><div><div class="eyebrow">${me.fans}k fãs</div><h1 class="h-xl">Mídia & streamers</h1></div></div>
    <div class="grid12"><section class="panel s7"><div class="ph"><h3>Parcerias de co-stream</h3><span class="meta">Uma por temporada</span></div><div class="pb">
      <p class="hint" style="margin-top:0">O streamer transmite os jogos do seu time a temporada inteira: mais fãs a cada vitória e receita toda semana.</p>
      <table class="tbl"><tr><th></th><th>Streamer</th><th>País</th><th class="r">Audiência</th><th class="r">Custo</th><th></th></tr>${ss.map((s, i) => { const a = { n: s.n, hue: hash(s.n) % 360 }; return `<tr><td style="width:56px">${postAv(a).replace('class="pav"', 'class="pav" style="width:40px;height:40px;font-size:15px;' + (PHOTOS[s.n.toLowerCase()] ? '' : `background:linear-gradient(135deg,hsl(${a.hue} 70% 45%),hsl(${(a.hue + 50) % 360} 60% 25%))`) + '"')}</td><td class="tm">${esc(s.n)}</td><td class="mute">${esc(s.pais || '')}</td><td class="r big">${s.aud}k</td><td class="r num">${money(s.fee)}</td><td class="r">${S.costream && S.costream.n === s.n ? '<span class="tagx green">Ativo</span>' : `<button class="btn sm" ${S.costream ? 'disabled' : ''} onclick="setCostream(${i})">Fechar</button>`}</td></tr>`; }).join('')}</table></div></section>
    <section class="panel s5"><div class="ph"><h3 class="row">${ic('mic', 'sm')} Transmissão oficial</h3></div><div class="pb">${booth().map(b => { const a = { n: b, hue: hash(b) % 360 }; return `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">${postAv(a)}<div><b style="font-family:var(--fh);font-size:20px;letter-spacing:.06em;text-transform:uppercase">${esc(b)}</b><div class="hint">Narração e análise</div></div></div>`; }).join('')}
    <p class="hint" style="margin-top:14px">Troque os nomes e adicione fotos da equipe de transmissão em Config.</p></div></section>
    <section class="panel s12"><div class="ph"><h3 class="row">${ic('tw', 'tw-ic')} Twitter</h3><span class="meta">O que estão falando</span></div><div class="pb tight"><div class="feed" style="max-height:640px">${feedHTML(40)}</div></div></section></div>`;
  },

  noticias() { return SCREENS.midia(); },

  meta() {
    const M = S.meta, me = myTeam();
    const tiers = TIERS;
    const tierRows = tiers.map(tr => `<div class="tierrow"><span class="tierlbl t-${tr}">${tr}</span><div class="tierags">${ROLES.filter(r => AGENTS[r]).map(r => ALL_AGENTS.filter(a => M.tier[a] === tr && roleOfAgent(a) === r).map(a => `<span class="tierag" title="${agentName(a)} · ${r}">${agIcon(a)}<small>${agentName(a)}</small>${M.prev && M.prev[a] && M.prev[a] !== tr ? `<span class="was">era ${M.prev[a]}</span>` : ''}</span>`).join('')).join('')}</div></div>`).join('');
    const maps = S.pool.map(m => {
      const ch = compChoices(me, m), best = ch.slice().sort((a, b) => b.value - a.value)[0];
      return `<section class="panel s6"><div class="mt dis" style="--mbg:${mapBg(m)};height:70px"><span class="ms">${(M.comps[m] || [])[0] && M.comps[m][0].real ? 'Comps reais · VCT 2026 Stage 2' : 'Meta do patch ' + M.patch}</span><span class="mn">${m}</span></div>
        <div class="pb tight">${(M.comps[m] || []).map((c, i) => `<div class="metacomp"><span class="pos ${i === 0 ? 'q' : ''}">${i + 1}</span>${compIcons(c.a, 'l')}<span class="roles">${ROLES.filter(r => AGENTS[r]).map(r => { const n = c.a.filter(a => roleOfAgent(a) === r).length; return n ? `<span class="role-${r}" title="${r}">${ic(r, 'sm')}${n > 1 ? '×' + n : ''}</span>` : ''; }).join('')}</span><b class="pct">${c.pct}%</b></div>`).join('')}
        ${best ? `<div class="hint" style="margin-top:10px">Melhor encaixe do seu time: ${compIcons(best.agents)} <b>${best.label}</b> · maestria média ${Math.round(best.mast)}</div>` : ''}</div></section>`;
    }).join('');
    return `<div class="page-head"><div><div class="eyebrow">Temporada ${S.season} · Patch ${M.patch} · válido para o ${esc(M.evento || 'Kickoff')}</div><h1 class="h-xl">Meta</h1></div>
      ${M.changes && M.changes.length ? `<div class="row wrap">${M.changes.map(c => `<span class="agchip ${c.d > 0 ? 'buff' : 'nerf'}">${agIcon(c.a)} ${agentName(c.a)} ${c.d > 0 ? '▲ buff' : '▼ nerf'}</span>`).join('')}</div>` : ''}</div>
    <div class="grid12"><section class="panel s12"><div class="ph"><h3>Tier list de agentes</h3><span class="meta">S dá bônus em partida, F dá penalidade · patch novo a cada evento</span></div><div class="pb">${tierRows}</div></section>${maps}</div>`;
  },

  fotos() {
    const q = (UI.photoQ || '').toLowerCase();
    const ps = Object.values(S.players).filter(p => !q || p.nick.toLowerCase().includes(q) || (p.team && T(p.team).tag.toLowerCase().includes(q))).sort((a, b) => ovr(b) - ovr(a)).slice(0, 40);
    const ts = Object.values(S.teams).filter(t => !q || t.name.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q)).slice(0, 24);
    const people = [...booth(), ...streamers().map(s => s.n)];
    const urlVal = (obj, k) => obj[k] && !obj[k].startsWith('data:') ? obj[k] : '';
    return `<div class="page-head"><div><div class="eyebrow">Personalização</div><h1 class="h-xl">Fotos & config</h1></div><input placeholder="Buscar jogador ou time" value="${esc(UI.photoQ || '')}" onchange="UI.photoQ=this.value;render()" style="min-width:280px"></div>
    <div class="grid12">
    <section class="panel s7"><div class="ph"><h3>Fotos dos jogadores</h3><span class="meta">${Object.keys(PHOTOS).length} definidas</span></div><div class="pb">
      <p class="hint" style="margin-top:0">Fotos e logos vêm da VLR.gg por padrão (precisa de internet). Aqui você troca qualquer uma: cole outra URL ou envie um arquivo do PC.</p>
      <label class="input-lbl">Modelo de URL ({nick} ou {nick_lower})</label><input style="width:100%;margin-bottom:14px" placeholder="https://site.com/fotos/{nick_lower}.png" value="${esc(CFG.template || '')}" onchange="CFG.template=this.value;lsSet('vm_cfg',CFG);render()">
      <table class="tbl">${ps.map(p => `<tr><td style="width:50px">${imgP(p)}</td><td class="tm" style="width:150px">${esc(p.nick)}<div class="hint" style="text-transform:none;letter-spacing:0">${p.team ? esc(T(p.team).tag) : 'Livre'}</div></td><td><input placeholder="URL da foto" style="width:100%" value="${esc(urlVal(PHOTOS, p.nick.toLowerCase()))}" onchange="setPhoto('${jsq(p.nick)}',this.value)"></td><td style="width:1%"><label class="upl">${ic('upload', 'sm')} Arquivo<input type="file" accept="image/*" hidden onchange="uploadImg(this,'p','${jsq(p.nick)}')"></label></td><td style="width:1%">${PHOTOS[p.nick.toLowerCase()] ? `<button class="iconbtn sq" style="width:30px;height:30px" onclick="setPhoto('${jsq(p.nick)}','')">${ic('x', 'sm')}</button>` : ''}</td></tr>`).join('')}</table></div></section>
    <div class="s5" style="display:flex;flex-direction:column;gap:20px">
      <section class="panel"><div class="ph"><h3>Logos dos times</h3></div><div class="pb">
        <label class="input-lbl">Modelo de URL ({tag} ou {tag_lower})</label><input style="width:100%;margin-bottom:12px" placeholder="https://site.com/logos/{tag_lower}.png" value="${esc(CFG.logoTemplate || '')}" onchange="CFG.logoTemplate=this.value;lsSet('vm_cfg',CFG);render()">
        <table class="tbl">${ts.map(t => `<tr><td style="width:40px">${imgT(t)}</td><td class="tm">${esc(t.tag)}</td><td><input placeholder="URL do logo" style="width:100%" value="${esc(urlVal(LOGOS, t.tag.toLowerCase()))}" onchange="setLogo('${jsq(t.tag)}',this.value)"></td><td style="width:1%"><label class="upl">${ic('upload', 'sm')}<input type="file" accept="image/*" hidden onchange="uploadImg(this,'t','${jsq(t.tag)}')"></label></td></tr>`).join('')}</table></div></section>
      <section class="panel"><div class="ph"><h3>Transmissão & streamers</h3></div><div class="pb">
        <label class="input-lbl">Narradores / analistas (vírgula)</label><input style="width:100%" value="${esc(booth().join(', '))}" onchange="CFG.booth=this.value.split(',').map(s=>s.trim()).filter(Boolean);lsSet('vm_cfg',CFG);render()">
        <label class="input-lbl" style="margin-top:12px">Streamers (nome:país:audiência:custo; ...)</label><input style="width:100%" value="${esc(streamers().map(s => `${s.n}:${s.pais}:${s.aud}:${s.fee}`).join('; '))}" onchange="setStreamers(this.value)">
        <label class="input-lbl" style="margin-top:12px">Fotos da transmissão e streamers</label>
        <table class="tbl">${people.map(n => `<tr><td class="tm" style="width:120px">${esc(n)}</td><td><input placeholder="URL da foto" style="width:100%" value="${esc(urlVal(PHOTOS, n.toLowerCase()))}" onchange="setPhoto('${jsq(n)}',this.value)"></td><td style="width:1%"><label class="upl">${ic('upload', 'sm')}<input type="file" accept="image/*" hidden onchange="uploadImg(this,'p','${jsq(n)}')"></label></td></tr>`).join('')}</table>
        <label class="input-lbl" style="margin-top:12px">Arte do fundo (URL de imagem — vazio = estrela do seu time)</label><input style="width:100%" placeholder="https://..." value="${esc(CFG.wallpaper || '')}" onchange="CFG.wallpaper=this.value.trim();lsSet('vm_cfg',CFG);document.getElementById('bg').dataset.key='';render()"></div></section>
      <section class="panel"><div class="ph"><h3>Pacote & save</h3></div><div class="pb">
        <p class="hint" style="margin-top:0">JSON: {"fotos":{"aspas":"https://..."},"logos":{"loud":"https://..."}}</p>
        <textarea id="pkg" style="width:100%;height:80px"></textarea>
        <div class="row wrap" style="margin-top:10px"><button class="btn sm" onclick="importPkg()">Importar pacote</button><button class="btn sm" onclick="download('fotos-valorant-manager.json',JSON.stringify({fotos:PHOTOS,logos:LOGOS}))">Exportar pacote</button><button class="btn sm" onclick="exportSave()">Exportar carreira</button><button class="btn sm" onclick="if(confirm('Apagar a carreira salva neste navegador?')){localStorage.removeItem(SAVE_KEY);S=null;UI.startStep=null;render()}">Apagar carreira</button></div></div></section>
    </div></div>`;
  },
};

// ---------------- painel de status (elenco) ----------------
function radar(p) {
  const ax = [['Mira', p.aim], ['Utilit.', p.util], ['Clutch', p.clutch], ['IGL', p.lider], ['Moral', p.morale], ['Forma', 50 + p.form * 12]];
  const cx = 130, cy = 120, R = 88, n = ax.length;
  const pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  const ring = f => ax.map((_, i) => pt(i, R * f).join(',')).join(' ');
  const poly = ax.map(([, v], i) => pt(i, R * clamp((v - 30) / 70, 0.05, 1)).join(',')).join(' ');
  const color = teamColorOf(p);
  return `<svg class="radar" viewBox="0 0 260 240" width="100%" style="max-width:300px">
    ${[0.25, 0.5, 0.75, 1].map(f => `<polygon points="${ring(f)}" fill="none" stroke="rgba(255,255,255,${f === 1 ? .18 : .07})"/>`).join('')}
    ${ax.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,.07)"/>`; }).join('')}
    <polygon points="${poly}" fill="${color}" fill-opacity=".28" stroke="${color}" stroke-width="2"/>
    ${ax.map(([, v], i) => { const [x, y] = pt(i, R * clamp((v - 30) / 70, 0.05, 1)); return `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`; }).join('')}
    ${ax.map(([l, v], i) => { const [x, y] = pt(i, R + 18); return `<text x="${x}" y="${y + 3}" text-anchor="middle">${l} ${Math.round(v)}</text>`; }).join('')}
  </svg>`;
}
function agentGrid(p) {
  const order = [...(AGENTS[p.role] || []), ...ROLES.filter(r => r !== p.role && AGENTS[r]).flatMap(r => AGENTS[r])];
  const uniq = [...new Set(order)];
  return `<div class="eyebrow" style="margin:14px 0 8px">Maestria de agentes · clique para treinar (máx. 2)</div>
  <div class="aggrid">${uniq.map(a => { const m = Math.round(mastery(p, a)), tr = (p.trainAg || []).includes(a);
    return `<div class="agt ${tr ? 'on' : ''} tier-${S.meta.tier[a]}" title="${agentName(a)} · tier ${S.meta.tier[a]} · ${roleOfAgent(a)}" onclick="toggleTrainAgent('${p.id}','${a}')">${agIcon(a)}<b>${m}</b><i style="width:${m}%;background:${ovrColor(m)}"></i>${tr ? '<em>treinando</em>' : ''}</div>`; }).join('')}</div>`;
}
function statusPanel(p) {
  const me = myTeam(), st = me.starters.includes(p.id), s = p.ss;
  return `<div class="pb" style="gap:6px">
    <div class="st-head">${pcard(p, { mini: 1 })}<div><div class="eyebrow">${st ? 'Titular' : 'Reserva'} · ${p.contract} temp. de contrato</div><div class="st-name">${esc(p.nick)}</div><div class="row real-name" style="margin-top:4px">${flagImg(p.nick)} ${esc(realName(p.nick))}</div><div style="margin:8px 0">${roleTag(p.role)}</div><div>${p.agents.map(a => `<span class="pill">${a}</span>`).join('')}</div>
      <div class="kv" style="margin-top:10px">Valor de mercado <b>${money(value(p))}</b></div><div class="kv">Salário <b>${money(p.sal)}/temp.</b></div></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center">${radar(p)}<div>
      ${[['Mira', p.aim], ['Utilitária', p.util], ['Clutch', p.clutch], ['Liderança', p.lider], ['Cansaço', p.fatigue]].map(([n, v]) => `<div class="attr" style="grid-template-columns:84px 1fr 30px"><span>${n}</span><div class="bar"><i style="width:${clamp(v, 0, 100)}%;background:${n === 'Cansaço' ? (v > 50 ? 'var(--loss)' : 'var(--mute)') : ovrColor(Math.round(v))}"></i></div><b>${Math.round(v)}</b></div>`).join('')}</div></div>
    <div class="statgrid"><div><b>${s.maps}</b><span>Mapas</span></div><div><b>${s.rds ? ratingOf(s).toFixed(2) : '—'}</b><span>Rating</span></div><div><b>${acsOf(s) || '—'}</b><span>ACS</span></div><div><b>${s.k}/${s.d}</b><span>K / D</span></div></div>
    ${p.titles.length ? `<div class="hint">${ic('trophy', 'sm')} ${p.titles.map(esc).join(' · ')}</div>` : ''}
    <div class="row wrap" style="margin-top:8px"><button class="btn sm" onclick="toggleStarter('${p.id}')">${st ? 'Mandar p/ banco' : 'Tornar titular'}</button><button class="btn sm" onclick="renewPlayer('${p.id}')">Renovar</button><button class="btn sm" onclick="toggleListed('${p.id}')">${p.listed ? 'Tirar da venda' : 'Pôr à venda'}</button><button class="btn sm" onclick="releasePlayer('${p.id}')">Rescindir</button>${isIGL(p) ? '<span class="tagx gold" style="align-self:center">IGL do time</span>' : `<button class="btn sm" onclick="setIGL('${p.id}')">Definir como IGL</button>`}</div>
    ${agentGrid(p)}
    <div class="row" style="margin-top:8px"><input placeholder="URL da foto do jogador" style="flex:1" onchange="setPhoto('${jsq(p.nick)}',this.value)"><label class="upl">${ic('upload', 'sm')} Foto<input type="file" accept="image/*" hidden onchange="uploadImg(this,'p','${jsq(p.nick)}')"></label></div>
  </div>`;
}
function toggleListed(pid) { const p = P(pid); p.listed = !p.listed; toast(p.listed ? `${p.nick} está à venda` : `${p.nick} saiu da lista`); save(); render(); }

// ---------------- modais ----------------
function openPlayer(pid) {
  const p = P(pid), me = myTeam();
  if (p.team === me.id) { closeModal(); UI.selP = pid; goTab('elenco'); return; }
  const s = p.ss, t = p.team ? T(p.team) : null, dem = salaryDemand(p);
  modal(`${mhead(esc(p.nick) + (realName(p.nick) ? ` <span class="real-name" style="font-size:16px">${esc(realName(p.nick))}</span>` : ''), t ? esc(t.name) + ' · ' + leagueById(t.league).short : 'Agente livre')}
  <div class="mbody"><div style="display:grid;grid-template-columns:230px 1fr;gap:26px">
    <div>${pcard(p)}<div class="row" style="margin-top:10px"><input placeholder="URL da foto" style="flex:1;min-width:0" onchange="setPhoto('${jsq(p.nick)}',this.value);openPlayer('${pid}')"><label class="upl">${ic('upload', 'sm')}<input type="file" accept="image/*" hidden onchange="uploadImg(this,'p','${jsq(p.nick)}')"></label></div></div>
    <div><div class="between"><div>${roleTag(p.role)}<div style="margin-top:8px">${p.agents.map(a => `<span class="pill">${a}</span>`).join('')}</div></div>${t ? `<span class="row" style="cursor:pointer" onclick="openTeam('${jsq(t.id)}')">${imgT(t, 'm')}</span>` : ''}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 20px;margin-top:14px">${[['Mira', p.aim], ['Utilitária', p.util], ['Clutch', p.clutch], ['Liderança', p.lider], ['Moral', p.morale], ['Forma', 50 + p.form * 12]].map(([n, v]) => `<div class="attr" style="grid-template-columns:80px 1fr 30px"><span>${n}</span><div class="bar"><i style="width:${clamp(v, 0, 100)}%;background:${ovrColor(Math.round(v))}"></i></div><b>${Math.round(v)}</b></div>`).join('')}</div>
      <div class="statgrid"><div><b>${s.maps}</b><span>Mapas ${S.season}</span></div><div><b>${s.rds ? ratingOf(s).toFixed(2) : '—'}</b><span>Rating</span></div><div><b>${acsOf(s) || '—'}</b><span>ACS</span></div><div><b>${money(value(p))}</b><span>Valor</span></div></div>
      <div class="hint">Salário atual ${money(p.sal)} · contrato ${p.contract} temp. · números de origem: rating ${p.src.r}, ACS ${p.src.acs} (VLR 2026)${coachFx().showPot ? ` · <b class="gold">Potencial: ${p.pot >= 4 ? 'Alto ★★★' : p.pot >= 2 ? 'Médio ★★' : 'Baixo ★'}</b>` : ''}${p.titles.length ? ' · Títulos: ' + p.titles.map(esc).join(', ') : ''}</div>
      <div style="margin-top:16px;padding:16px;border:1px solid var(--line-2);background:rgba(255,255,255,.03)">
        <div class="eyebrow" style="margin-bottom:10px">${p.team ? 'Fazer proposta' : 'Contratar agente livre'}</div>
        <div class="row wrap" style="align-items:flex-end">${p.team ? `<div><label class="input-lbl">Oferta ao time (US$ mil)</label><input id="ofFee" type="number" value="${value(p)}" style="width:150px"></div>` : '<input id="ofFee" type="hidden" value="0">'}
        <div><label class="input-lbl">Salário / temp.</label><input id="ofSal" type="number" value="${dem}" style="width:120px"></div>
        <div><label class="input-lbl">Contrato</label><select id="ofYrs"><option value="1">1 temp.</option><option value="2" selected>2 temp.</option><option value="3">3 temp.</option></select></div>
        <button class="btn acc" onclick="makeOffer('${pid}')">Enviar ${ic('chevR', 'sm')}</button></div><div id="ofOut" style="margin-top:10px;font-weight:500"></div></div>
    </div></div></div>`);
}
function openTeam(id) {
  const t = T(id);
  modal(`${mhead(esc(t.name), leagueById(t.league).name + ' · ' + t.fans + 'k fãs')}
  <div class="mbody"><div class="row" style="gap:20px;margin-bottom:16px">${imgT(t, 'l')}<div class="statgrid" style="flex:1;grid-template-columns:repeat(4,1fr);margin:0"><div><b>${teamOvr(t)}</b><span>OVR titular</span></div><div><b>${money(t.cash)}</b><span>Caixa</span></div><div><b>${STYLE_NAME[t.tend]}</b><span>Estilo provável</span></div><div><b>${teamRecord(id).split(' · ')[1] || '-'}</b><span>Campanha</span></div></div></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">${t.roster.map(P).sort((a, b) => (t.starters.includes(b.id) - t.starters.includes(a.id)) || ovr(b) - ovr(a)).map(p => pcard(p, { mini: 1, click: `openPlayer('${p.id}')` })).join('')}</div></div>`);
}
function openInbox() {
  modal(`${mhead('Caixa de entrada', S.inbox.length + ' mensagens')}<div class="mbody">${S.inbox.length ? S.inbox.map(m => {
    const p = m.pid ? P(m.pid) : null;
    return `<div class="newsrow ${m.kind === 'offer' ? 'money' : 'hot'}" style="grid-template-columns:4px auto 1fr auto"><i></i>${p ? imgP(p, 'l') : `<span class="iconbtn">${ic('mail')}</span>`}<div><div style="font-weight:500">${esc(m.t)}</div><small>T${m.s} · SEMANA ${m.w}${m.exp ? ' · EXPIRA NA SEMANA ' + m.exp : ''}</small></div>
    <div class="row">${m.kind === 'offer' ? `<button class="btn sm acc" onclick="acceptOffer('${m.id}');openInbox()">Aceitar</button><button class="btn sm" onclick="declineOffer('${m.id}');openInbox()">Recusar</button>` : `<button class="btn sm" onclick="declineOffer('${m.id}');openInbox()">OK</button>`}</div></div>`;
  }).join('') : '<div class="status-empty" style="min-height:160px">Nenhuma mensagem</div>'}</div>`, true);
}
function showSeasonSummary(lines, fired) {
  modal(`${mhead('Fim da temporada ' + (S.season - 1), 'Balanço')}<div class="mbody">${lines.map(l => `<div class="newsrow"><i></i><div>${l}</div><small></small></div>`).join('')}
  ${fired ? `<div class="eyebrow" style="margin:20px 0 10px">Propostas de emprego</div><div class="team-grid">${S.pendingJob.map(id => { const t = T(id); return `<div class="tcard" style="--tc:${t.color}" onclick="takeJob('${jsq(id)}')"><div class="between"><div class="row">${imgT(t, 'm')}<div><div class="tn">${esc(t.name)}</div><div class="meta">${leagueById(t.league).short}</div></div></div><div class="ovrbig">${teamOvr(t)}</div></div></div>`; }).join('')}</div>`
      : `<div style="text-align:right;margin-top:20px"><button class="btn acc lg" onclick="closeModal();render()">Começar ${S.season} ${ic('chevR')}</button></div>`}</div>`);
}

// ---------------- fotos ----------------
function setPhoto(nick, url) { const k = nick.toLowerCase(); if (url) PHOTOS[k] = url.trim(); else delete PHOTOS[k]; lsSet('vm_photos', PHOTOS); if (S) render(); }
function setLogo(tag, url) { const k = tag.toLowerCase(); if (url) LOGOS[k] = url.trim(); else delete LOGOS[k]; lsSet('vm_logos', LOGOS); if (S) render(); }
function setStreamers(v) { CFG.streamers = v.split(';').map(s => s.trim()).filter(Boolean).map(s => { const [n, pais, aud, fee] = s.split(':'); return { n: n.trim(), pais: (pais || '').trim(), aud: +aud || 100, fee: +fee || 30 }; }); lsSet('vm_cfg', CFG); render(); }
function importPkg() { try { const o = JSON.parse(document.getElementById('pkg').value); for (const k in (o.fotos || {})) PHOTOS[k.toLowerCase()] = o.fotos[k]; for (const k in (o.logos || {})) LOGOS[k.toLowerCase()] = o.logos[k]; lsSet('vm_photos', PHOTOS); lsSet('vm_logos', LOGOS); render(); toast('Pacote importado'); } catch (e) { alert('JSON inválido.'); } }
function uploadImg(input, kind, key) {
  const f = input.files[0]; if (!f) return;
  const img = new Image(), rd = new FileReader();
  rd.onload = () => { img.onload = () => {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    if (kind === 'p') { c.width = 240; c.height = 328; const r = Math.max(240 / img.width, 328 / img.height), w = img.width * r, h = img.height * r; g.drawImage(img, (240 - w) / 2, 0, w, h); setPhoto(key, c.toDataURL('image/jpeg', 0.82)); }
    else { c.width = 128; c.height = 128; const r = Math.min(128 / img.width, 128 / img.height), w = img.width * r, h = img.height * r; g.drawImage(img, (128 - w) / 2, (128 - h) / 2, w, h); setLogo(key, c.toDataURL('image/png')); }
    if (S && UI.tab === 'elenco' && document.getElementById('modal').style.display === 'flex') closeModal();
  }; img.src = rd.result; };
  rd.readAsDataURL(f);
}

// =====================================================================
//  PRÉ-JOGO, VETO E PARTIDA AO VIVO
// =====================================================================
function openPreMatch(fx) {
  const me = myTeam(), meIsA = fx.a === me.id, op = T(meIsA ? fx.b : fx.a);
  fixStarters(me); if (getStarters(me).length < 5) { aiFillRoster(me); fixStarters(me); }
  const b = booth(), analyst = b[2 % b.length];
  const read = Math.random() < (coachFx().read || 0.75) ? op.tend : pick(STYLES);
  UI.live = { fx, meIsA, op: op.id, veto: { pool: S.pool.slice(), steps: [], maps: [] }, tac: { ...S.tac }, read, analyst };
  UI.tab = 'match';
  renderPreMatch();
  vetoStep();
}
function renderPreMatch() {
  const L = UI.live, fx = L.fx, me = myTeam(), op = T(L.op), A = T(fx.a), B = T(fx.b);
  const opBest = getStarters(op).sort((x, y) => ovr(y) - ovr(x))[0];
  const bestMaps = S.pool.slice().sort((x, y) => op.prof[y] - op.prof[x]);
  const a = { n: L.analyst, hue: hash(L.analyst) % 360 };
  const inner = `<div class="vs-hero" style="--a:${A.color};--b:${B.color}">
    <div class="side">${imgT(A, 'xl')}<div><div class="nm2">${esc(A.name)}</div><div class="sub">OVR ${teamOvr(A)} · ${fx.comp === 'liga' ? teamRecord(A.id) : esc(leagueById(A.league).short)}</div></div></div>
    <div class="mid"><div class="v">VS</div><small>${esc(fx.label)}<br>Melhor de ${fx.bo}</small></div>
    <div class="side r">${imgT(B, 'xl')}<div><div class="nm2">${esc(B.name)}</div><div class="sub">OVR ${teamOvr(B)} · ${fx.comp === 'liga' ? teamRecord(B.id) : esc(leagueById(B.league).short)}</div></div></div></div>
  <div class="grid12">
    <section class="panel s4"><div class="ph"><h3 class="row">${ic('mic', 'sm')} Relatório do analista</h3></div><div class="pb">
      <div class="analyst">${postAv(a)}<div><b style="font-family:var(--fh);letter-spacing:.1em;text-transform:uppercase;font-size:16px">${esc(L.analyst)}</b><p class="q">"A ${esc(op.name)} costuma jogar no estilo <b>${STYLE_NAME[L.read]}</b>. O cara pra marcar é o <b>${esc(opBest.nick)}</b>. Os mapas mais fortes deles são <b>${bestMaps[0]}</b> e <b>${bestMaps[1]}</b>; o mais fraco é <b>${bestMaps[bestMaps.length - 1]}</b>."</p></div></div>
      <div class="eyebrow" style="margin:10px 0 8px">Proficiência nos mapas</div>
      ${S.pool.map(m => `<div class="cmpbar"><span class="r">${Math.round(me.prof[m])}</span><div class="l"><i style="width:${me.prof[m]}%;background:${me.color}"></i></div><span class="mname">${m}</span><div class="rr"><i style="width:${op.prof[m]}%;background:${op.color}"></i></div><span>${Math.round(op.prof[m])}</span></div>`).join('')}
      <div class="between" style="margin-top:6px"><span class="row hint">${imgT(me, 's')} Você</span><span class="row hint">${esc(op.tag)} ${imgT(op, 's')}</span></div></div></section>
    <section class="panel s5"><div class="ph"><h3>Veto de mapas</h3><span class="meta">${fx.bo === 5 ? 'Ban, ban, 4 picks, decider' : 'Ban, ban, pick, pick, ban, ban, decider'}</span></div><div class="pb" id="vetoBox"></div></section>
    <section class="panel s3"><div class="ph"><h3>Plano de jogo</h3></div><div class="pb">
      <div class="eyebrow" style="margin-bottom:8px">Estilo</div><div class="opt-tiles" style="grid-template-columns:1fr">${STYLES.map(s => `<div class="opt ${L.tac.style === s ? 'on' : ''}" onclick="UI.live.tac.style='${s}';renderPreMatch();renderVeto()"><b>${STYLE_NAME[s]}</b>${s === BEATS_REV(L.read) ? '<small class="green">Indicado contra o estilo provável deles</small>' : ''}</div>`).join('')}</div>
      <div class="eyebrow" style="margin:14px 0 8px">Economia</div><div class="seg" style="display:flex">${Object.keys(ECON_NAME).map(s => `<button style="flex:1;padding:9px 6px" class="${L.tac.econ === s ? 'on' : ''}" onclick="UI.live.tac.econ='${s}';renderPreMatch();renderVeto()">${ECON_NAME[s].split(' ')[0]}</button>`).join('')}</div>
      <div class="eyebrow" style="margin:16px 0 8px">Titulares</div>${getStarters(me).map(p => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">${imgP(p, 's')}<b style="font-family:var(--fh);letter-spacing:.06em;text-transform:uppercase;font-size:15px" class="grow">${esc(p.nick)}</b><span class="role-${p.role}" title="${p.role}">${ic(p.role, 'sm')}</span>${ovrB(ovr(p))}</div>`).join('')}</div></section>
  </div>`;
  app().innerHTML = shell(inner);
}
function BEATS_REV(style) { return Object.keys(BEATS).find(k => BEATS[k] === style); }
function vetoOrder(bo) { return bo === 5 ? ['bA', 'bB', 'pA', 'pB', 'pA', 'pB'] : ['bA', 'bB', 'pA', 'pB', 'bA', 'bB']; }
function vetoStep() {
  const L = UI.live; if (!L || L.sim) return;
  const v = L.veto, order = vetoOrder(L.fx.bo);
  const A = T(L.fx.a), B = T(L.fx.b);
  if (v.steps.length >= order.length) { if (v.pool.length) { v.maps.push({ m: v.pool[0], by: 'decider' }); v.pool = []; } renderVeto(); return; }
  const st = order[v.steps.length], actor = st[1] === 'A' ? A : B;
  if (actor.id !== S.man.team) {
    const opp = st[1] === 'A' ? B : A;
    const sc = m => (st[0] === 'b' ? (opp.prof[m] - actor.prof[m]) : (actor.prof[m] - opp.prof[m])) + Math.random() * 6;
    const m = v.pool.slice().sort((x, y) => sc(y) - sc(x))[0];
    clearTimeout(L.vetoT); L.vetoT = setTimeout(() => vetoChoose(m), 650);
  }
  renderVeto();
}
function vetoChoose(m) {
  const L = UI.live; if (!L || L.sim) return;
  const v = L.veto, order = vetoOrder(L.fx.bo), st = order[v.steps.length];
  if (!st || !v.pool.includes(m)) return;
  const actor = st[1] === 'A' ? T(L.fx.a) : T(L.fx.b);
  v.steps.push({ m, t: st[0], by: actor.tag });
  v.pool = v.pool.filter(x => x !== m);
  if (st[0] === 'p') v.maps.push({ m, by: actor.tag });
  vetoStep();
}
function renderVeto() {
  const L = UI.live, box = document.getElementById('vetoBox'); if (!L || !box) return;
  const v = L.veto, order = vetoOrder(L.fx.bo), done = v.steps.length >= order.length;
  const st = order[v.steps.length], actor = st ? (st[1] === 'A' ? T(L.fx.a) : T(L.fx.b)) : null, mine = actor && actor.id === S.man.team;
  const tiles = S.pool.map(m => {
    const s = v.steps.find(x => x.m === m), dec = v.maps.find(x => x.m === m && x.by === 'decider');
    const idx = v.maps.findIndex(x => x.m === m);
    let cls = '', stamp = '';
    if (s && s.t === 'b') { cls = 'ban'; stamp = `Ban ${esc(s.by)}`; }
    else if (s) { cls = 'pick'; stamp = `Mapa ${idx + 1} · ${esc(s.by)}`; }
    else if (dec) { cls = 'pick dec'; stamp = `Mapa ${idx + 1} · Decider`; }
    const can = !done && mine && !s;
    return `<button class="mt ${cls} ${can ? '' : 'dis'}" style="--mbg:${mapBg(m)}" ${can ? `onclick="vetoChoose('${m}')"` : ''}><span class="ms">Você ${Math.round(myTeam().prof[m])} · Eles ${Math.round(T(L.op).prof[m])}</span><span class="mn">${m}</span>${stamp ? `<span class="stamp">${stamp}</span>` : ''}</button>`;
  }).join('');
  box.innerHTML = `<div class="veto-grid">${tiles}</div>
  ${done ? `${compPicker()}<div class="veto-msg"><span>Série: ${v.maps.map(x => x.m).join(' → ')}</span><button class="btn acc" onclick="startLive()">Começar partida ${ic('play', 'sm')}</button></div>`
    : `<div class="veto-msg ${mine ? 'mine' : ''}"><span>${mine ? `Sua vez: ${st[0] === 'b' ? 'banir' : 'escolher'} um mapa` : `${esc(actor.name)} está ${st[0] === 'b' ? 'banindo' : 'escolhendo'}…`}</span><span class="mute">Passo ${v.steps.length + 1} de ${order.length}</span></div>`}`;
}

function compPicker() {
  const L = UI.live, me = myTeam(); L.compSel = L.compSel || {};
  return `<div class="eyebrow" style="margin:16px 0 8px">Composição por mapa</div>${L.veto.maps.map(({ m }) => {
    const ch = compChoices(me, m); if (L.compSel[m] == null) L.compSel[m] = ch.indexOf(ch.slice().sort((a, b) => b.value - a.value)[0]);
    return `<div class="cpick"><span class="cpm">${m}</span>${ch.map((c, i) => `<div class="cpo ${L.compSel[m] === i ? 'on' : ''}" onclick="UI.live.compSel['${m}']=${i};renderVeto()" title="Maestria média ${Math.round(c.mast)}">${compIcons(c.agents)}<small>${c.label}${c.pct ? ' · ' + c.pct + '% no VCT' : ''} · ${c.value >= 0 ? '+' : ''}${c.value.toFixed(1)}</small></div>`).join('')}</div>`;
  }).join('')}`;
}
function startLive() {
  const L = UI.live;
  L.fx.res = null; L.wins = [0, 0]; L.mapIdx = 0; L.maps = L.veto.maps.map(x => x.m); L.speed = 6500;
  nextMap();
}
function nextMap() {
  const L = UI.live, fx = L.fx, A = T(fx.a), B = T(fx.b), m = L.maps[L.mapIdx];
  const myTac = { ...L.tac };
  const myComp = (compChoices(myTeam(), m) || [])[(L.compSel || {})[m]];
  L.sim = new MapSim(sideObj(A, m, L.meIsA ? myTac : null, L.meIsA ? myComp : null), sideObj(B, m, L.meIsA ? null : myTac, L.meIsA ? null : myComp), m, { live: true, booth: booth() });
  L.recorded = false;
  L.feed = [{ c: caster(), t: `Estamos em <b>${m}</b>! Mapa ${L.mapIdx + 1} da série. ${esc(A.tag)} ${L.wins[0]} x ${L.wins[1]} ${esc(B.tag)}.`, cls: 'half' }];
  if (S.costream && L.mapIdx === 0) L.feed.push({ c: S.costream.n, t: `está co-streamando ao vivo para ${S.costream.aud}k pessoas!`, cls: 'big' });
  renderLive(); tickLive();
}
function tickLive() {
  const L = UI.live; if (!L || !L.sim) return;
  clearTimeout(L.timer);
  if (L.sim.done) return mapDone();
  if (L.paused) return;
  const ev = L.sim.step();
  if (ev) for (const f of ev.feed) L.feed.push(f);
  if (L.sim.done) return mapDone();
  renderLive();
  L.timer = setTimeout(tickLive, L.speed);
}
function setSpeed(ms) { const L = UI.live; L.speed = ms; L.paused = false; tickLive(); }
function pauseLive() { const L = UI.live; L.paused = true; clearTimeout(L.timer); renderLive(); }
function skipMap() { const L = UI.live; clearTimeout(L.timer); L.sim.live = false; while (!L.sim.done) L.sim.step(); L.sim.live = true; L.feed.push({ c: caster(), t: `Fim de mapa: ${L.sim.score[0]} a ${L.sim.score[1]}.`, cls: 'big' }); mapDone(); }
function liveTimeout() { const L = UI.live, i = L.meIsA ? 0 : 1; if (L.sim.timeout(i)) { L.feed.push({ c: booth()[0], t: `PAUSA TÁTICA da ${esc(myTeam().tag)}. Vamos ver se o técnico ${esc(S.man.name)} acha a solução.`, cls: 'half' }); renderLive(); } }
function liveStyle(s) { const L = UI.live, i = L.meIsA ? 0 : 1; L.tac.style = s; L.sim.side[i].tac = { ...L.sim.side[i].tac, style: s }; L.sim.recalc(); L.feed.push({ c: booth()[1 % booth().length], t: `A ${esc(myTeam().tag)} muda a postura: agora no estilo ${STYLE_NAME[s]}.`, cls: 'dim' }); renderLive(); }
function mapDone() {
  const L = UI.live; clearTimeout(L.timer);
  const sim = L.sim;
  if (!L.recorded) {
    L.recorded = true;
    L.wins[sim.score[0] > sim.score[1] ? 0 : 1]++;
    L.fx.res = L.fx.res || { wins: [0, 0], maps: [] };
    L.fx.res.wins = [...L.wins];
    recordMap(L.fx, sim);
  }
  renderLive(true);
}
function continueSeries() {
  const L = UI.live, need = Math.ceil(L.fx.bo / 2);
  if (L.wins[0] >= need || L.wins[1] >= need) return seriesDone();
  L.mapIdx++; nextMap();
}
function seriesDone() {
  const L = UI.live, fx = L.fx;
  finishSeries(fx);
  const me = myTeam(), won = fx.res.winner === me.id;
  const mvpM = fx.res.maps.slice().sort((a, b) => b.acs - a.acs)[0];
  const mvp = P(mvpM.mvpId);
  const b = booth(), an = b[1 % b.length];
  const comment = won ? pick([`Vitória com autoridade. A leitura de jogo do ${S.man.name} fez diferença.`, `Que série! O ${mvp.nick} jogou demais.`, `Time encaixado, comunicação limpa. Dá pra sonhar alto.`]) : pick([`Faltou consistência nos rounds de conversão.`, `A economia quebrou nos momentos-chave.`, `O adversário leu melhor o jogo hoje. Tem que voltar pro estudo.`]);
  UI.live = null; UI.tab = 'painel';
  const A = T(fx.a), B = T(fx.b);
  const inner = `<section class="panel"><div class="result-hero">
    <div class="eyebrow">${esc(fx.label)} · MD${fx.bo}</div>
    <div class="row" style="justify-content:center;gap:40px;margin:22px 0 8px">${imgT(A, 'xl')}<div><div class="verdict ${won ? 'w' : 'l'}">${won ? 'Vitória' : 'Derrota'}</div><div style="font-family:var(--fh);font-weight:900;font-size:64px;line-height:1">${fx.res.wins[0]} <span class="dim">-</span> ${fx.res.wins[1]}</div></div>${imgT(B, 'xl')}</div>
    <div class="result-maps">${fx.res.maps.map(m => `<div class="mt dis" style="--mbg:${mapBg(m.map)}"><span class="ms">MVP ${esc(m.mvp)} · ${m.acs} ACS</span><span class="mn">${m.map}</span><span class="stamp" style="color:#fff">${m.s[0]} - ${m.s[1]}</span></div>`).join('')}</div>
    <div class="mvp-card" style="max-width:720px;margin:0 auto">${pcard(mvp, { mini: 1 })}<div><div class="eyebrow">Melhor em campo</div><div class="st-name">${esc(mvp.nick)}</div><div class="hint" style="margin:6px 0 14px">${mvpM.acs} de ACS em ${mvpM.map}</div>
      <div class="analyst" style="grid-template-columns:46px 1fr">${postAv({ n: an, hue: hash(an) % 360 })}<div><b style="font-family:var(--fh);letter-spacing:.1em;text-transform:uppercase">${esc(an)}</b> <span class="hint">na análise pós-jogo</span><p class="q" style="margin:4px 0 0">"${esc(comment)}"</p></div></div></div></div>
    <button class="btn acc lg" style="margin-top:28px" onclick="advance()">Continuar ${ic('chevR')}</button></div></section>`;
  app().innerHTML = shell(inner);
  save();
}
function scoreTable(sim, i) {
  const s = sim.side[i];
  return `<section class="panel sb flat" style="--cut:12px"><div class="ph" style="border-bottom-color:${s.team.color}"><h3 class="row">${imgT(s.team, 's')} ${esc(s.team.name)}</h3><span class="meta" id="sbSide${i}"></span></div><div class="pb tight"><table class="tbl"><tr><th></th><th>Jogador</th><th class="r">K</th><th class="r">D</th><th class="r">A</th><th class="r">ACS</th><th class="r">FK</th></tr>
  ${s.players.map((p, j) => `<tr id="sb${i}_${j}"><td style="width:42px">${imgP(p, 's')}</td><td><div class="row" style="gap:8px">${agIcon(sim.comp[i][j])}<div><b style="font-family:var(--fh);font-size:15px;letter-spacing:.06em;text-transform:uppercase">${esc(p.nick)}</b>${p.id === s.team.igl ? ' <span class="tagx gold" style="font-size:9px;padding:0 4px">IGL</span>' : ''}<div class="agent">${agentName(sim.comp[i][j])}</div></div></div></td><td class="r big" data-k>0</td><td class="r num" data-d>0</td><td class="r num" data-a>0</td><td class="r big" data-acs>0</td><td class="r num" data-fk>0</td></tr>`).join('')}</table></div></section>`;
}
const commLine = f => `<div class="cl ${f.cls || ''}"><span class="who">${esc(f.c)}</span><p>${f.t}</p></div>`;
function renderLive(mapEnded) {
  const L = UI.live; if (!L) return;
  const sim = L.sim, fx = L.fx, A = T(fx.a), B = T(fx.b);
  if (!document.getElementById('liveRoot') || L.builtFor !== sim) {
    L.builtFor = sim; L.fedCount = 0;
    const inner = `<div id="liveRoot"><div class="hud">
      <div class="team a" style="--c:${A.color}">${imgT(A, 'l')}<div><div class="tn">${esc(A.name)}</div><div class="side" id="hudSideA"></div></div></div>
      <div class="center"><div class="mp">Mapa ${L.mapIdx + 1} · ${sim.map}</div><div class="sc" id="hudScore"></div><div class="rd" id="hudRound"></div></div>
      <div class="team b" style="--c:${B.color}">${imgT(B, 'l')}<div><div class="tn">${esc(B.name)}</div><div class="side" id="hudSideB"></div></div></div></div>
    <div class="timeline" id="timeline"></div><div class="ctrlbar" id="ctrlbar"></div>
    <div class="live-grid">${scoreTable(sim, 0)}
      <section class="panel flat"><div class="ph"><h3 class="row">${ic('mic', 'sm')} Transmissão</h3><span class="meta">${booth().map(esc).join(' · ')}</span></div><div class="comms" id="comms"></div></section>
      ${scoreTable(sim, 1)}</div></div>`;
    const main = document.querySelector('#main .inner');
    if (main) { main.innerHTML = inner; document.getElementById('main').className = 'page wide'; } else app().innerHTML = shell(inner);
  }
  updateLive(mapEnded);
}
function updateLive(mapEnded) {
  const L = UI.live, sim = L.sim, fx = L.fx, A = T(fx.a), B = T(fx.b);
  const myI = L.meIsA ? 0 : 1, need = Math.ceil(fx.bo / 2), seriesOver = L.wins[0] >= need || L.wins[1] >= need;
  const atk = sim.done ? null : sim.atk();
  const dots = w => Array.from({ length: need }, (_, k) => `<i class="${k < w ? 'on' : ''}"></i>`).join('');
  const sideLbl = i => atk === null ? 'Fim de mapa' : atk === i ? 'Ataque' : 'Defesa';
  const $ = id => document.getElementById(id);
  $('hudSideA').innerHTML = `<span class="dots">${dots(L.wins[0])}</span>${sideLbl(0)}`;
  $('hudSideB').innerHTML = `${sideLbl(1)}<span class="dots">${dots(L.wins[1])}</span>`;
  $('hudScore').innerHTML = `<span>${sim.score[0]}</span><i>:</i><span>${sim.score[1]}</span>`;
  $('hudRound').textContent = `${sim.done ? 'Encerrado' : 'Round ' + (sim.round + 1)} · MD${fx.bo}`;
  $('timeline').innerHTML = sim.history.map(h => `${h.r === 13 || h.r === 25 ? '<span class="half"></span>' : ''}<i title="R${h.r}: ${esc(sim.side[h.winner].team.tag)} (${h.how})" style="background:${h.winner === 0 ? A.color : B.color}">${h.how.includes('defuse') ? '✓' : h.how.includes('explod') ? '✹' : h.how.includes('tempo') ? '◷' : ''}</i>`).join('') || '<span class="hint">Os rounds aparecem aqui</span>';
  $('ctrlbar').innerHTML = mapEnded ? `<span class="h-m">${sim.score[0] > sim.score[1] ? esc(A.name) : esc(B.name)} vence ${sim.map}</span><span class="grow"></span><button class="btn acc" onclick="continueSeries()">${seriesOver ? 'Ver resultado da série' : 'Próximo mapa: ' + L.maps[L.mapIdx + 1]} ${ic('chevR', 'sm')}</button>`
    : `<span class="lbl">Velocidade</span><div class="seg"><button class="${L.paused ? 'on' : ''}" title="Pausar" onclick="pauseLive()">${ic('pause', 'sm')}</button><button class="${!L.paused && L.speed === 11000 ? 'on' : ''}" title="Lento" onclick="setSpeed(11000)">${ic('play', 'sm')}</button><button class="${!L.paused && L.speed === 6500 ? 'on' : ''}" onclick="setSpeed(6500)">1x</button><button class="${!L.paused && L.speed === 160 ? 'on' : ''}" title="Rápido" onclick="setSpeed(160)">${ic('ff', 'sm')}</button><button title="Pular mapa" onclick="skipMap()">${ic('skip', 'sm')}</button></div>
    <span class="lbl" style="margin-left:10px">Estilo</span><div class="seg acc">${STYLES.map(s => `<button class="${sim.side[myI].tac.style === s ? 'on' : ''}" onclick="liveStyle('${s}')">${STYLE_NAME[s]}</button>`).join('')}</div>
    <span class="grow"></span><button class="btn sm" ${sim.timeouts[myI] ? '' : 'disabled'} onclick="liveTimeout()">${ic('clock', 'sm')} Pausa tática (${sim.timeouts[myI]})</button>`;
  const r = Math.max(1, sim.round);
  for (let i = 0; i < 2; i++) {
    const sl = $('sbSide' + i); if (sl) sl.textContent = atk === null ? '' : atk === i ? 'Ataque' : 'Defesa';
    let best = -1, bj = -1;
    sim.stats[i].forEach((st, j) => {
      const row = $(`sb${i}_${j}`); if (!row) return;
      row.querySelector('[data-k]').textContent = st.k; row.querySelector('[data-d]').textContent = st.d; row.querySelector('[data-a]').textContent = st.a;
      row.querySelector('[data-acs]').textContent = Math.round(st.cs / r); row.querySelector('[data-fk]').textContent = st.fk;
      row.classList.remove('mvp'); if (st.cs > best) { best = st.cs; bj = j; }
    });
    if (sim.round > 0 && bj >= 0) $(`sb${i}_${bj}`).classList.add('mvp');
  }
  const comms = $('comms');
  if (L.fedCount < L.feed.length) {
    comms.insertAdjacentHTML('beforeend', L.feed.slice(Math.max(L.fedCount, L.feed.length - 140)).map(commLine).join(''));
    L.fedCount = L.feed.length;
    while (comms.children.length > 160) comms.firstChild.remove();
    comms.scrollTop = comms.scrollHeight;
  }
}

// ---------------- início ----------------
render();
