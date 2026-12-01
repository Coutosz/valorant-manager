const errs = [];
const tryIt = (name, fn) => { try { fn(); } catch (e) { errs.push(name + ': ' + (e.stack || e).split('\n').slice(0, 4).join(' | ')); } };
tryIt('new', () => { newGame('Teste', 'LOUD'); setCoachProfile('analitico'); UI.startStep = null; render(); });
const me = myTeam(); const out = {};
tryIt('scrim2', () => {
  UI.tab = 'scrims'; render(); UI.sc2.mode = 'esp'; UI.sc2.foci = ['trade']; UI.sc2.opp = 'TS'; playScrim2();
  out.scrim1 = UI.sc2.last.recusa ? 'recusou' : (UI.sc2.last.vit + '-' + (3 - UI.sc2.last.vit) + ' trade+' + UI.sc2.last.ganhos.trade.toFixed(1));
  UI.sc2.opp = 'NRG'; UI.sc2.mode = 'tot'; render(); UI.sc2.foci = ['execucao', 'retake', 'posplant']; playScrim2(); out.scrim2 = UI.sc2.last.recusa ? 'NRG recusou' : 'NRG aceitou';
  out.chanceNRG = Math.round(scrimAcceptChance(T('NRG')) * 100) + '%'; out.chanceTS = Math.round(scrimAcceptChance(T('TS')) * 100) + '%';
  playScrim2(); out.bloqueio = scrimBlocked();
});
tryIt('bootcamp', () => { const c0 = me.cash; fazerBootcamp('kr'); out.bootcamp = 'caixa ' + Math.round(c0) + '->' + Math.round(me.cash); fazerBootcamp('br'); });
tryIt('soloq', () => { UI.tab = 'soloq'; render(); toggleSoloq(me.roster[0]); const q = S.soloqTal[0].nick; profissionalizar(S.soloqTal[0].id); out.soloq = q + ' no elenco: ' + me.roster.map(P).some(p => p.nick === q); });
tryIt('spons', () => { UI.tab = 'financas'; render(); aceitarPatrocinio(S.spOffers[0].id); out.spons = (S.spons || []).map(s => s.marca).join(','); openMarca(); expandirMarca('redes'); openEmprestimo(); pegarEmprestimo(0); out.loan = S.loan.rest; });
let guard = 0;
while (S.season === 2027 && guard++ < 140) {
  tryIt('advance ' + S.week, () => {
    advance();
    if (S.eventos && S.eventos.find(e => !e.feito) && Math.random() < 0.5) { const e = S.eventos.find(e => !e.feito); openEvento(e.id); resolverEvento(e.id, 0); }
    if (UI.live) { const L = UI.live; while (L.veto.steps.length < 6) vetoChoose(L.veto.pool[0]); vetoStep(); startLive(); while (UI.live) { skipMap(); continueSeries(); } }
    if (!UI.live && document.getElementById('modal').style.display === 'flex' && UI.pressFx) { answerPress('humilde'); if (UI.live) { const L = UI.live; while (L.veto.steps.length < 6) vetoChoose(L.veto.pool[0]); vetoStep(); startLive(); while (UI.live) { skipMap(); continueSeries(); } } }
  });
  if ([2, 9, 20, 33].includes(S.week)) for (const [k] of NAV) tryIt('tab ' + k, () => { UI.tab = k; render(); });
  if (errs.length > 6) break;
}
for (const [k] of NAV) tryIt('tab ' + k, () => { UI.tab = k; render(); });
out.season = S.season; out.eventos = (S.eventos || []).length; out.loanRest = S.loan && S.loan.rest; out.nav = NAV.length;
tryIt('slots', () => { salvarSlot(2); out.slot2 = slotInfo(2) && slotInfo(2).time; carregarSlot(2); UI.tab = 'fotos'; render(); renderStart(); });
out.conquistas = Object.keys(S.ach || {}).join(',');
console.log(JSON.stringify(out, null, 1)); console.log('erros', errs.length); console.log(errs.slice(0, 6).join('\n'));

globalThis.__erros = errs.length;
