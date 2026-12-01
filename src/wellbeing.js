// =====================================================================
//  BURNOUT: cansaço acima de 80 por duas semanas seguidas tira o jogador
//  de 1 a 2 semanas. O reserva entra automaticamente.
// =====================================================================
const BURN_LIMIT = 80;

// titulares em campo: pula quem está em burnout e completa com o melhor reserva
getStarters = function (t) {
  const valid = p => p && p.team === t.id;
  const base = t.starters.map(P).filter(p => valid(p) && !(p.out > 0));
  if (base.length >= 5 || base.length === t.starters.map(P).filter(valid).length) return base;
  const bench = t.roster.map(P).filter(p => valid(p) && !(p.out > 0) && !base.includes(p)).sort((a, b) => ovr(b) - ovr(a));
  const out = base.concat(bench).slice(0, 5);
  if (out.length < 5) out.push(...t.starters.map(P).filter(p => valid(p) && !out.includes(p)).slice(0, 5 - out.length));
  return out;
};
function burnoutWeek() {
  const me = S.man.team;
  for (const p of Object.values(S.players)) {
    if (!p.team) continue;
    if (p.out > 0) { p.out--; if (!p.out && p.team === me) news(`💚 ${p.nick} está recuperado do burnout e volta aos treinos.`); continue; }
    p.burn = p.fatigue >= BURN_LIMIT ? (p.burn || 0) + 1 : Math.max(0, (p.burn || 0) - 1);
    if (p.burn >= 2) {
      p.out = 1 + (Math.random() < 0.5 ? 1 : 0); p.burn = 0; p.fatigue = 40; p.morale = clamp(p.morale - 10, 0, 100); p.form = -4;  // se não houver reserva, ele joga mal
      if (p.team === me) {
        news(`🩺 ${p.nick} teve burnout por excesso de carga e fica fora por ${p.out} semana${p.out > 1 ? 's' : ''}.`, 'hot');
        if (typeof tweet === 'function') tweet(pick(['nyang', 'tonello']), `Preocupante: ${p.nick} fora da ${T(p.team).tag} por burnout. Carga de treino alta demais cobra o preço.`, 'hot');
      }
    } else if (p.team === me && p.burn === 1 && p.fatigue >= BURN_LIMIT) {
      S.inbox.unshift({ id: 'm' + Date.now() + Math.random(), s: S.season, w: S.week, exp: S.week + 1, kind: 'info', t: `⚠️ ${p.nick} está esgotado (cansaço ${Math.round(p.fatigue)}). Mais uma semana assim e ele pode ter burnout. Considere treino de Descanso.` });
    }
  }
}
const _weekEndBurn = weekEnd;
weekEnd = function () { _weekEndBurn(); burnoutWeek(); };

// interface: etiqueta nas cartas e aviso no status
if (typeof pcard !== 'undefined') {
  const _pcardBurn = pcard;
  pcard = function (p, opts = {}) {
    const html = _pcardBurn(p, opts);
    if (p.out > 0) return html.replace('<span class="tcbar"></span>', `<span class="tcbar"></span><span class="burn-tag">Burnout · ${p.out}sem</span>`);
    if ((p.fatigue || 0) >= BURN_LIMIT) return html.replace('<span class="tcbar"></span>', '<span class="tcbar"></span><span class="burn-tag warn">Esgotado</span>');
    return html;
  };
  const _statusBurn = statusPanel;
  statusPanel = function (p) {
    const html = _statusBurn(p);
    if (!(p.out > 0) && (p.fatigue || 0) < BURN_LIMIT) return html;
    const msg = p.out > 0 ? `Em burnout: fora por mais ${p.out} semana${p.out > 1 ? 's' : ''}. O melhor reserva joga no lugar dele; sem reserva, ele joga em má forma.` : `Esgotado (cansaço ${Math.round(p.fatigue)}). Mais uma semana acima de ${BURN_LIMIT} pode causar burnout.`;
    return html.replace('<div class="pb" style="gap:6px">', `<div class="pb" style="gap:6px"><div class="alert-strip" style="margin:0 0 8px">${ic('clock')} ${msg}</div>`);
  };
}
