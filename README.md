# VALORANT Manager

[![testes](https://github.com/Coutosz/valorant-manager/actions/workflows/testes.yml/badge.svg)](https://github.com/Coutosz/valorant-manager/actions/workflows/testes.yml)
![JavaScript puro](https://img.shields.io/badge/JavaScript-puro%2C%20sem%20frameworks-f7df1e)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

Jogo de gerenciamento de esports de VALORANT no navegador, inspirado em Brasfoot e BrasLOL.
Você assume um time real (VCT ou Challengers), monta o elenco, faz o veto, decide as calls como IGL
e acompanha cada round no minimapa oficial, com os jogadores andando pelos corredores.

Feito em **HTML, CSS e JavaScript puro**, sem frameworks e sem build obrigatório.

![Um round na Haven: execução, rotação, retake e defuse](docs/round.gif)

| Início | Partida ao vivo |
|---|---|
| ![Início](docs/inicio.jpg) | ![Partida](docs/partida.jpg) |

## Destaques técnicos

- **IA dos jogadores com pathfinding real.** A grade caminhável de cada um dos 13 mapas é gerada a partir
  do minimapa oficial (pixel de chão × linha de parede, 128×128, só a maior área conectada). Cada jogador
  anda por A* de 8 direções com custo maior colado na parede e caminho suavizado por linha de visão.
  ([`src/ia-round.js`](src/ia-round.js), [`tools/baixar_mapas.py`](tools/baixar_mapas.py))
- **Comportamento por função e estilo:** o ataque se reúne antes do bomb e entra em fila (entry na frente,
  trade logo atrás), o lurker pega a rotação, a defesa segura ângulo e só os mais próximos giram, o retake
  é reunido fora do bomb, quem fica em desvantagem recua.
- **Separação entre resultado e animação.** O motor ([`src/engine.js`](src/engine.js)) decide o round duelo a
  duelo (economia, buy, momentum, coletivo, estilo de cada jogador). A IA só coreografa: os abates na tela
  acontecem exatamente na ordem do motor, e o round é simulado antes e tocado com ritmo variável.
- **Decisões de IGL calibradas por simulação:** leitura certa vence cerca de 68% dos rounds, errada 25%,
  aleatória 48% (medido jogando centenas de rounds contra times do mesmo nível).
- **Áudio sintetizado** com Web Audio (tiro, smoke, flash, plant, defuse, explosão), com níveis medidos
  por renderização offline para nada estourar.

![Rastros da IA em 6 mapas: ataque em vermelho, defesa em azul, anéis = formação na execução e no retake](docs/ia-rastros.jpg)

## Funcionalidades

- 70 times reais (VCT Américas, EMEA, Pacífico, China e Challengers) com elencos e números da VLR.gg
- Calendário oficial da VCT: Kickoff → Masters → Stage 1 → Masters → Stage 2 → Champions, com Championship Points
- Veto de mapas, comps por mapa, meta com tier list de S a F a cada evento
- Decisões a cada round: utilitária de info com nome e tecla oficiais (ex.: Espreitador (C) da Fade),
  bomb e execução (padrão, rush, split, fake, default lento), quem domina qual área, postura nos duelos
- Estilo e personalidade de cada jogador, química, coletivo treinado em scrims, academia, burnout
- Mercado, contratos, finanças, patrocínios, co-stream, Twitter com a cena BR comentando sua campanha
- 6 perfis de técnico com karma, conquistas, histórico e Hall da Fama, editor de jogadores e times
- Design responsivo (desktop e celular) — ![celular](docs/celular.jpg)

## Como rodar

```bash
python -m http.server 8766      # ou: npm start
# abra http://localhost:8766
```

As imagens (fotos, logos, mapas, agentes) pertencem à Riot Games, às organizações e à VLR.gg e por isso
não estão no repositório. Para baixá-las na sua máquina (Python 3 + Pillow):

```bash
python tools/baixar_imagens.py
python tools/baixar_mapas.py
```

Sem elas o jogo funciona com avatares gerados e mapas desenhados só com os callouts.
A trilha é o arquivo `music/tema.mp3` (também fora do repositório).

## Testes

```bash
npm test
```

- [`tests/temporada.test.js`](tests/temporada.test.js): joga uma temporada inteira num DOM falso
  (partidas, scrims, mercado, eventos, saves) e renderiza todas as telas procurando erros.
- [`tests/ia.test.js`](tests/ia.test.js): roda o motor de verdade em todos os mapas e verifica a IA:
  ninguém pisa fora do chão, todo abate do motor acontece, plant e final batem e todo tiro tem linha de visão.

Os dois rodam a cada push no GitHub Actions.

## Arquitetura

Tudo é script clássico carregado em ordem pelo [`index.html`](index.html). Cada módulo estende o anterior
envolvendo funções globais (ex.: `renderLive = function () { ...; _renderLiveAnterior(); }`), o que permitiu
crescer o jogo em camadas sem bundler.

| Pasta / arquivo | Conteúdo |
|---|---|
| `src/data.js`, `src/mapas.js` | Times, jogadores e comps reais; callouts e grade caminhável dos mapas |
| `src/engine.js` | Motor de partida round a round |
| `src/game.js`, `src/calendar.js` | Carreira, ligas, mercado, finanças, calendário da VCT |
| `src/igl.js` | Scouting, planos táticos e decisões do IGL |
| `src/ia-round.js`, `src/mapa-ao-vivo.js` | IA do round e reprodução no minimapa com efeitos e som |
| `src/ui*.js`, `src/style.css`, `src/design.css` | Interface (o `design.css` é a camada final do sistema visual) |
| demais `src/*.js` | Sistemas do jogo (scrims, academia, Twitter, áudio, conquistas…) |
| `tools/` | Download de imagens e mapas, montagem do site (`npm run build` → `dist/`) |
| `tests/` | Testes automatizados |

Projeto de fã, sem vínculo com a Riot Games. Dados de elencos e estatísticas: VLR.gg.
