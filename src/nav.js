// =====================================================================
//  MENU: abas principais + "Mais" (o menu cresceu e não cabia na tela)
// =====================================================================
const NAV_MAIN = ['painel', 'elenco', 'taticas', 'scrims', 'calendario', 'tabelas', 'mercado', 'meta'];
function navHTML() {
  const main = NAV.filter(([k]) => NAV_MAIN.includes(k)), mais = NAV.filter(([k]) => !NAV_MAIN.includes(k));
  const ativoMais = mais.some(([k]) => k === UI.tab);
  const evPend = (S.eventos || []).filter(e => !e.feito).length;
  return `<nav>${main.map(([k, n]) => `<button class="${UI.tab === k || (k === 'painel' && !SCREENS[UI.tab] && UI.tab !== 'match') ? 'on' : ''}" onclick="goTab('${k}')">${n}</button>`).join('')}
    <div class="navmore ${ativoMais ? 'on' : ''}"><button class="${ativoMais ? 'on' : ''}" onclick="this.parentNode.classList.toggle('open')">${ativoMais ? (NAV.find(([k]) => k === UI.tab) || [, 'Mais'])[1] : 'Mais'} ▾${evPend ? `<span class="badge">${evPend}</span>` : ''}</button>
      <div class="navdrop">${mais.map(([k, n]) => `<button class="${UI.tab === k ? 'on' : ''}" onclick="goTab('${k}')">${n}${k === 'eventos' && evPend ? ` <span class="tagx red">${evPend}</span>` : ''}</button>`).join('')}</div></div></nav>`;
}
const _shellNav = shell;
shell = function (inner) { return _shellNav(inner).replace(/<nav>[\s\S]*?<\/nav>/, navHTML()); };
document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('.navmore')) document.querySelectorAll('.navmore.open').forEach(x => x.classList.remove('open')); });
