# VALORANT Manager

Jogo de gerenciamento de esports de VALORANT, no navegador, inspirado em Brasfoot e BrasLOL.
Feito em **HTML, CSS e JavaScript puro**, sem frameworks.

## Funcionalidades
- 70 times reais (VCT Américas, EMEA, Pacífico, China e Challengers) com elencos da temporada 2026
- Motor de partida round a round: economia (pistol, eco, force, full buy), duelos, plant/defuse, clutches e ACEs
- Veto de mapas, escolha de composição por mapa e partida "ao vivo" com narração
- Meta por evento: tier list de S a F e comps; o Kickoff usa as comps reais da VCT 2026 e cada Masters, Stage e Champions traz um patch novo
- Sistema de partida do IGL: scouting com win rate por mapa e tendências do adversário, plano tático na pausa (ataque x defesa) e decisões a cada round em duas etapas: a utilitária de info com nome e tecla oficiais (Espreitador (C) da Fade, Drone Coruja (C) do Sova...) e depois a call (bomb + padrão, rush, split, fake ou default lento; setup da defesa; quem domina qual área do mapa; postura: strafe, marcar ponta, swing ou trade em dupla; economia e pedidos dos jogadores)
- Mapa ao vivo com IA: o minimapa oficial grande na partida jogada e os 10 jogadores como agentes que andam pelos corredores (A* na grade caminhável de cada mapa). O ataque junta e entra em fila (entry e trade), a defesa segura ângulo e gira, o companheiro corre para trocar, o retake é reunido e coordenado, quem fica em desvantagem recua; smokes, flashes, drones, plant, defuse e explosão com som. Os abates seguem exatamente o resultado do motor
- Maestria e treino de agentes, IGL de cada time e 6 perfis de técnico com sistema de karma
- Temporada oficial da VCT: Kickoff → Masters Santiago → Stage 1 → Masters London → Stage 2 → Champions (16 times, com Championship Points)
- Estilo individual de cada jogador (entry kamikaze, isca, lurker agressivo/passivo, âncora, smoke agressivo/passivo, suporte...) e traços (clutcher, trader, sangue frio)
- Atributos coletivos do time (trade, comunicação, execução, padrões, vantagem, desvantagem, pós-plant, retake, anti-eco, adaptação) treinados em scrims
- Personalidade de cada jogador (profissional, vaidoso, explosivo, tímido, líder), conversas semanais, química do elenco e coletivas de imprensa antes dos jogos decisivos
- Academia (base) com jovens promessas fictícias que evoluem e podem ser promovidas ao time principal
- Burnout: cansaço alto por duas semanas tira o jogador de 1 a 2 semanas, com aviso antes
- Scrims no estilo BrasLOL 2 (pedido com chance de recusa, bloco de 3 mapas, modos de treino), bootcamp no exterior e solo queue com talentos para profissionalizar
- Patrocínios, campanhas de marca, empréstimo bancário e eventos de bastidores com decisão
- Editor de jogadores e times (atributos, time, estilo, salário, caixa, cor) para acompanhar trocas reais
- 3 slots de save, 16 conquistas e aba com todos os times
- A sua música em loop (`music/tema.mp3`) e efeitos sonoros suaves
- Guia do Manager dentro do jogo e balanceamento testado em várias temporadas (OVR, caixa e aposentadoria)
- Histórico de todas as temporadas (campeões, vices, MVPs), sua carreira e Hall da Fama
- Twitter com perfis da cena BR (narradores, analistas, streamers) comentando suas vitórias, clutches, scrims e contratações
- Efeitos sonoros gerados no navegador, animações e destaques de ACE/CLUTCH
- Mercado de transferências, contratos, finanças, co-stream com streamers, acesso e rebaixamento

## Como rodar
Abra o `index.html` no navegador. A carreira fica salva no `localStorage`.

> As imagens (fotos de jogadores, logos e ícones de agentes) pertencem à Riot Games, às organizações e à VLR.gg
> e não estão no repositório. Para baixá-las na sua máquina (precisa de Python 3):
>
> ```
> python tools/baixar_imagens.py
> python tools/baixar_mapas.py
> ```
>
> O segundo baixa os minimapas, as faixas e as telas dos mapas e os ícones das habilidades (valorant-api.com).
> Sem as imagens o jogo funciona com avatares gerados e mapas desenhados só com os callouts.

### Hospedar (Netlify, GitHub Pages ou qualquer site estático)
```
python tools/montar_site.py
```
Gera a pasta `dist/` com o jogo pronto (sem a música, que num site público ficaria aberta para download; use `--com-musica` para incluir). No Netlify é só arrastar a pasta `dist/` em https://app.netlify.com/drop.

### Música de tema
A trilha do jogo é o arquivo `music/tema.mp3`, tocado em loop e com volume baixo. Coloque ali a música que quiser. A pasta `music/` não vai para o repositório, porque músicas têm direitos autorais.

## Estrutura
| Arquivo | Conteúdo |
|---|---|
| `data.js` | Times, jogadores, IGLs, mapas e comps reais |
| `mapas.js` | Callouts oficiais de cada mapa (posição no minimapa) e nome e tecla das habilidades, em pt-BR |
| `engine.js` | Simulação de mapa round a round |
| `game.js` | Carreira: calendário, ligas, mercado, finanças, temporadas |
| `meta.js` | Meta, comps, maestria de agentes e IGL |
| `coach.js` | Perfis de técnico e karma |
| `calendar.js` | Calendário oficial da VCT, chaves e Championship Points |
| `playstyle.js` | Estilos de jogo, atributos coletivos e scrims |
| `ui-season.js` | Telas de scrims e competições |
| `social.js` | Twitter com perfis da cena BR reagindo à carreira |
| `audio.js` / `ui-fx.js` | Efeitos sonoros gerados com Web Audio, animações |
| `people.js` | Personalidades, conversas, química e coletivas |
| `history.js` | Histórico das temporadas e Hall da Fama |
| `academy.js` | Academia de base e promoção de jovens |
| `wellbeing.js` | Burnout e substituição automática |
| `igl.js` | Scouting, planos táticos e decisões do IGL na partida |
| `ia-round.js` | IA do round: navegação pelos corredores, papéis, execução, trade, retake e recuo |
| `mapa-ao-vivo.js` | Minimapa grande na partida, reprodução do round com efeitos e som, prévia do plano |
| `scrims2.js` | Scrims com pedido, bloco de 3 mapas e modos de treino |
| `extras.js` | Bootcamp, solo queue, patrocínios, marca, empréstimo e eventos |
| `completo.js` | Slots de save, conquistas e aba de times |
| `audio2.js` | Música de tema em loop e painel de som |
| `nav.js` | Menu com abas principais e submenu |
| `editor.js` | Editor de jogadores e times |
| `balance.js` | Balanceamento de longo prazo e aposentadoria |
| `guia.js` | Guia do Manager dentro do jogo |
| `tools/baixar_imagens.py` | Baixa as imagens de terceiros para `img/` |
| `tools/montar_site.py` | Monta a pasta `dist/` para hospedar o jogo |
| `tools/baixar_mapas.py` | Baixa mapas e habilidades oficiais e gera `mapas.js` (inclusive a grade caminhável de cada mapa) |
| `ui.js` / `style.css` / `design.css` | Interface (o `design.css` é a camada final do sistema visual) |

Projeto de fã, sem vínculo com a Riot Games. Dados de elencos e estatísticas: VLR.gg.
