# VALORANT Manager

Jogo de gerenciamento de esports de VALORANT, no navegador, inspirado em Brasfoot e BrasLOL.
Feito em **HTML, CSS e JavaScript puro**, sem frameworks.

## Funcionalidades
- 70 times reais (VCT Américas, EMEA, Pacífico, China e Challengers) com elencos da temporada 2026
- Motor de partida round a round: economia (pistol, eco, force, full buy), duelos, plant/defuse, clutches e ACEs
- Veto de mapas, escolha de composição por mapa e partida "ao vivo" com narração
- Meta por temporada: tier list de agentes e comps reais da VCT 2026; um patch aleatório muda o meta a cada ano
- Maestria e treino de agentes, IGL de cada time e 6 perfis de técnico com sistema de karma
- Temporada oficial da VCT: Kickoff → Masters Santiago → Stage 1 → Masters London → Stage 2 → Champions (16 times, com Championship Points)
- Estilo individual de cada jogador (entry kamikaze, isca, lurker agressivo/passivo, âncora, smoke agressivo/passivo, suporte...) e traços (clutcher, trader, sangue frio)
- Atributos coletivos do time (trade, comunicação, execução, padrões, vantagem, desvantagem, pós-plant, retake, anti-eco, adaptação) treinados em scrims
- Mercado de transferências, contratos, finanças, co-stream com streamers, acesso e rebaixamento

## Como rodar
Abra o `index.html` no navegador. A carreira fica salva no `localStorage`.

> As imagens (fotos de jogadores, logos e ícones de agentes) pertencem à Riot Games, às organizações e à VLR.gg
> e não estão no repositório. Sem elas o jogo usa avatares gerados automaticamente.

## Estrutura
| Arquivo | Conteúdo |
|---|---|
| `data.js` | Times, jogadores, IGLs, mapas e comps reais |
| `engine.js` | Simulação de mapa round a round |
| `game.js` | Carreira: calendário, ligas, mercado, finanças, temporadas |
| `meta.js` | Meta, comps, maestria de agentes e IGL |
| `coach.js` | Perfis de técnico e karma |
| `calendar.js` | Calendário oficial da VCT, chaves e Championship Points |
| `playstyle.js` | Estilos de jogo, atributos coletivos e scrims |
| `ui-season.js` | Telas de scrims e competições |
| `ui.js` / `style.css` | Interface |

Projeto de fã, sem vínculo com a Riot Games. Dados de elencos e estatísticas: VLR.gg.
