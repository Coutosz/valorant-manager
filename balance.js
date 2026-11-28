// =====================================================================
//  BALANCEAMENTO DE LONGO PRAZO (medido simulando 3 temporadas seguidas)
//  - segura a inflação de OVR (o topo tende a voltar para ~88)
//  - dono faz aporte nos times da IA que quebram
//  - remove agentes livres gerados que ninguém contratou (save não incha)
// =====================================================================
function regressaoOVR() {
  for (const p of Object.values(S.players)) {
    if (!p.team) continue;
    const o = ovr(p);
    let d = 0.45 + Math.max(0, o - 82) * 0.3;      // desgaste natural + teto suave
    if (o < 62) d = 0;                               // quem ainda está crescendo não perde
    p.aim -= d; p.util -= d; p.clutch -= d;
  }
}
function aporteDono() {
  for (const t of Object.values(S.teams)) {
    if (t.id === S.man.team) continue;
    const piso = tierOf(t) === 1 ? 700 : 150;
    if (t.cash < piso) { t.cash = piso; news(`💰 Dono da ${t.name} faz aporte para equilibrar as contas.`); }
  }
}
// aposentadoria: agente livre fraco, ou parado há duas temporadas, encerra a carreira
function limparLivres() {
  let n = 0;
  for (const p of Object.values(S.players)) {
    if (p.team) { delete p.faDesde; continue; }
    if (p.faDesde === undefined) p.faDesde = S.season;
    if (ovr(p) < 64 || S.season - p.faDesde >= 2) { delete S.players[p.id]; n++; }
  }
  if (n) news(`👋 ${n} agentes livres anunciaram aposentadoria.`);
}
const _seasonEndBal = seasonEnd;
seasonEnd = function () { regressaoOVR(); limparLivres(); _seasonEndBal(); aporteDono(); };
