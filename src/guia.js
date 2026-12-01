// =====================================================================
//  GUIA DO MANAGER: como cada sistema do jogo funciona
// =====================================================================
const GUIA = [
  ['A temporada', [
    'A temporada segue o calendário oficial da VCT: Kickoff (semanas 1–4), Masters Santiago (5–8), Stage 1 (9–18), Masters London (19–22), Stage 2 (23–32) e VALORANT Champions (33–36).',
    'No Kickoff, os 3 melhores de cada liga da VCT vão ao Masters Santiago. Nas Stages, dois grupos jogam turno único e o top 4 de cada grupo vai aos playoffs.',
    'Os finalistas da Stage 2 de cada região vão ao Champions, junto com os 2 melhores em Championship Points. O campeão de cada Challengers sobe para a VCT e o último da VCT cai.',
  ]],
  ['A partida', [
    'Antes do jogo, abra o Scouting: veja o win rate de cada mapa dos dois times, como o adversário ataca e defende, e a recomendação de ban e pick.',
    'No veto, banir o mapa forte deles e escolher o seu muda muito o resultado. Depois, escolha a comp de cada mapa: comps do meta e agentes com alta maestria rendem mais.',
    'Durante o jogo você é o IGL e acompanha cada round no minimapa oficial. Primeiro usa a utilitária de info (Espreitador (C) da Fade, Drone Coruja (C) do Sova, Câmera de Vigilância (E) do Cypher...) e vê quantos inimigos tem naquela área. Depois faz a call: bomb e execução (padrão, rush, split, fake ou default lento) ou o setup da defesa, quem vai dominar qual área do mapa e a postura nos duelos (strafe, marcar ponta, swing agressivo ou trade em dupla).',
    'Uma leitura certa vence perto de 70% dos rounds; uma errada, uns 25%. Mandar alguém dominar um espaço vazio é ganho fácil; onde tem gente, depende do estilo e da mira dele.',
    'Na pausa tática você troca o plano de ataque e de defesa. Cada plano vence alguns e perde para outros. Exemplo: trade em dupla destrói uma defesa agressiva solo, mas rush contra quem joga de retake é ruim.',
  ]],
  ['Treino', [
    'O treino da semana evolui mira, utilitária, clutch ou um mapa. Descanso recupera cansaço e moral.',
    'As scrims treinam o coletivo (trade, execução, pós-plant...). Você pede, o time pode recusar e cada sessão tem 3 mapas. Especializado evolui muito um fundamento; total evolui pouco quatro. Treino puxado obriga a descansar.',
    'O bootcamp (um por fase) dá ganhos grandes de coletivo, mapas e química, mas custa caro e o jet lag cansa o time.',
    'Cansaço acima de 80 por duas semanas causa burnout: o jogador fica fora de 1 a 2 semanas.',
  ]],
  ['Elenco', [
    'Cada jogador tem um estilo (entry, isca, lurker, âncora, suporte...) e pode ter um traço (clutcher, trader, sangue frio). Isso muda quem toma o duelo e em que situação ele rende.',
    'A personalidade só aparece depois da primeira conversa. Elogiar, cobrar e motivar funciona diferente para um vaidoso, um tímido ou um líder.',
    'A química sobe quando você mantém os mesmos titulares e cai a cada troca. Ela vale como comunicação dentro do jogo.',
    'A academia tem 3 promessas que evoluem toda semana. Na solo queue você descobre talentos anônimos e pode profissionalizá-los sem pagar transferência.',
  ]],
  ['Meta e agentes', [
    'Cada evento tem um patch novo, com tier list de S a F. Agentes tier S dão bônus em partida e tier F dão penalidade.',
    'A maestria de cada jogador em cada agente sobe treinando (até 2 agentes por semana) e jogando. Uma comp do meta com jogadores sem maestria pode render menos que a comp de conforto.',
  ]],
  ['Dinheiro e diretoria', [
    'Você recebe bolsa da liga, patrocínios (até 3) e prêmios. Gasta com salários e estrutura. Expandir a marca traz fãs; o empréstimo dá caixa agora, mas cobra juros e irrita a diretoria.',
    'A diretoria define uma meta por temporada. Cumprir sobe a confiança; falhar muito pode custar o emprego.',
    'O karma é a sua fama com jogadores e torcida. Ele sobe com títulos, metas cumpridas e renovações, e cai com rescisões, vendas e provocações que dão errado. Karma alto barateia salários e melhora o clima.',
    'O perfil de técnico (Agressivo, Analítico, Motivador, Linha-dura, Mestre do Meta, Caça-Talentos) dá vantagens e desvantagens reais em partida, treino, mercado e diretoria.',
  ]],
  ['Dicas', [
    'Leia o scouting antes de cada jogo e use as tendências do adversário nas decisões de round.',
    'Não troque titulares toda semana: a química pesa.',
    'Antes do Masters e do Champions, um bootcamp e scrims contra times fortes fazem diferença.',
    'Use os slots de save antes de decisões grandes. O jogo também salva sozinho toda semana.',
  ]],
];
NAV.push(['guia', 'Guia']);
SCREENS.guia = function () {
  return `<div class="page-head"><div><div class="eyebrow">Como jogar</div><h1 class="h-xl">Guia do Manager</h1></div></div>
  <div class="grid12">${GUIA.map(([titulo, itens], i) => `<section class="panel ${i === 0 || i === 1 ? 's12' : 's6'}"><div class="ph"><h3>${titulo}</h3></div><div class="pb">${itens.map(x => `<p class="guia-p">${x}</p>`).join('')}</div></section>`).join('')}</div>`;
};

// redesenha a primeira tela depois que todos os módulos carregaram (botão de som, slots etc.)
render();
