# VALORANT Manager

Jogo de gerenciamento de esports de VALORANT, no navegador, inspirado em Brasfoot e BrasLOL.
Feito em **HTML, CSS e JavaScript puro**, sem frameworks.

## Funcionalidades
- 70 times reais (VCT Américas, EMEA, Pacífico, China e Challengers) com elencos da temporada 2026
- Motor de partida round a round: economia (pistol, eco, force, full buy), duelos, plant/defuse, clutches e ACEs
- Veto de mapas, escolha de composição por mapa e partida "ao vivo" com narração
- Meta por temporada: tier list de agentes e comps reais da VCT 2026; um patch aleatório muda o meta a cada ano
- Maestria e treino de agentes, IGL de cada time e 6 perfis de técnico com sistema de karma
- Mercado de transferências, contratos, finanças, co-stream com streamers, playoffs, Champions, acesso e rebaixamento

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
| `ui.js` / `style.css` | Interface |

Projeto de fã, sem vínculo com a Riot Games. Dados de elencos e estatísticas: VLR.gg.
