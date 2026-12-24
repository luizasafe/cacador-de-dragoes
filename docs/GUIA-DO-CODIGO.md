# Guia do código

Para quem for mexer no jogo (pessoa ou IA).

## Como os arquivos se ligam

Não há build nem módulos: os arquivos são scripts comuns que dividem o mesmo escopo global, carregados na ordem listada no `index.html`. Essa ordem importa. O que um arquivo executa **na abertura** só pode usar o que já foi carregado; dentro de funções chamadas depois, pode usar qualquer coisa.

Ao criar um arquivo novo, inclua em dois lugares: `index.html` (tag `<script>`, com o `?v=` da versão) e `ARQUIVOS` no `sw.js`.

## Onde está cada coisa

### `js/config/` — versão e números de balanceamento

- `versao.js`: tamanho da tela lógica e número da versão
- `balanceamento.js`: constantes de balanceamento (dano, baús, chances, crítico...)

### `js/dados/` — tabelas do jogo: armas, heróis, dragões, evoluções, novidades

- `novidades.js`: texto da aba Novidades (a versão mais nova vai no começo)
- `armas.js`: tabela de armas (a ordem não muda: os decks guardam o número)
- `herois.js`: heróis e arma inicial de cada um
- `evolucoes.js`: níveis das armas, Formas Supremas e melhorias
- `dragoes.js`: dragões e dificuldades

### `js/nucleo/` — tela, estado da partida, modos e loop

- `tela.js`: canvas e ajuste ao tamanho do aparelho
- `modos.js`: regras do modo Infinito e ponto no caminho
- `util.js`: funções de apoio (embaralhar)
- `estado.js`: estado da partida e reiniciar()
- `loop.js`: loop principal do jogo

### `js/controle/` — toque, pausa e rolagem

- `pausa.js`: preferências do aparelho e menu de pausa
- `toque.js`: toque e mira: aoTocar decide o que cada toque faz
- `rolagem.js`: listas que rolam com inércia

### `js/dragao/` — caminho do dragão

- `caminho.js`: caminho por onde o dragão anda

### `js/partida/` — regras da batalha

- `tiro-e-dano.js`: tiro, dano e baús
- `supremas-e-escolhas.js`: Formas Supremas e cartas de melhoria
- `efeitos-das-armas.js`: efeitos de cada arma (veneno, gelo, mina, feixe...)
- `armas-novas.js`: atualização das armas especiais
- `atualizar.js`: atualização da partida a cada quadro
- `ajuda.js`: textos e janela de ajuda
- `painel-de-dano.js`: medidor de FPS e painel de dano

### `js/desenho/` — tudo que é desenhado na batalha

- `armas-novas.js`: desenho das armas especiais
- `cenarios.js`: cenários de batalha
- `atmosfera.js`: tema e atmosfera de batalha de cada dragão
- `batalha.js`: desenhar(): o quadro da partida
- `interface-da-partida.js`: botões e barras da partida
- `herois.js`: desenho dos heróis
- `pausa-e-fim.js`: painel de pausa e fim de partida
- `cabeca-do-dragao.js`: cabeça e juba do dragão
- `projeteis.js`: desenho dos tiros

### `js/lobby/` — telas e janelas do lobby

- `abas-e-herois.js`: abas do lobby e escolha de herói
- `deck.js`: deck de armas, níveis das cartas e troca de cartas
- `resposta-ao-toque.js`: aperto dos botões e ondas de toque
- `navegacao.js`: barra de baixo
- `dragao-movimento.js`: como cada dragão se move no lobby
- `dragao-desenho.js`: desenho do dragão no lobby
- `dragao-pedra.js`: o que é só do Dragão de Pedra no lobby (ronda, runas, anel, rosto, patas e fundo); a batalha dele ainda não existe (`emConstrucao` em `dragoes.js`)
- `clima.js`: clima e partículas do lobby
- `janela-novidades.js`: janela de Novidades
- `janela-dificuldade.js`: janela de Dificuldade
- `botao-batalhar.js`: botão BATALHAR de cada dragão
- `carrossel-de-dragoes.js`: carrossel de dragões e gestos do lobby
- `tela-inicial.js`: desenharLobby(): a tela inicial
- `tela-herois.js`: aba Heróis
- `cartas.js`: desenho das cartas e detalhe da carta
- `tela-perfil.js`: aba Perfil, instalação e créditos
- `tela-arsenal.js`: aba Arsenal
- `tela-conquistas.js`: botão fixo e lista de conquistas

### `js/perfil/` — progresso, conquistas e saves

- `conquistas.js`: perfil salvo e conquistas
- `progresso-e-recordes.js`: progresso, recordes, baú final e habilidade
- `exportar-importar.js`: exportar e importar o progresso

### `js/audio/` — som

- `som.js`: sons sintetizados no aparelho, volume e silenciar (todo som sai por `saida()`)
- `voz-dos-dragoes.js`: a voz de cada dragão, no lobby e nos poderes da batalha

### `js/animacao/` — transições

- `transicoes.js`: transições de abas e janelas

Além desses: `js/pwa.js` registra o Service Worker e `css/estilo.css` tem o estilo da página e da janela de exportar/importar.

## O que é

```text
O QUE É: jogo de celular (PWA) em HTML, CSS e JavaScript puro, sem etapa de build. Desenha num <canvas> 2D de 360x640 (W x H), escalado para a tela em ajustar() (variável "escala"). Em telas mais altas, o canvas vai de ponta a ponta e a sobra acima de y = 0 e abaixo de y = H (foraTopo, foraBase) recebe só cenário: fundo de tela cheia usa pintarTudo(), e nenhuma regra do jogo depende dela.
  Sem imagens, sem bibliotecas e sem arquivos de som: tudo é desenhado e sintetizado por código. O projeto tem index.html, css/, js/, sw.js (cache offline),
  manifest.webmanifest e a pasta icons/. Nomes de funções e variáveis são em português.
```

## Como um quadro funciona

```text
COMO UM QUADRO FUNCIONA (veja loop, em js/nucleo/loop.js):
  loop(agora) -> atualizar(dt) -> movAntes() -> desenhar() -> movDepois() -> desenharFixosAba() -> desenharOndas() -> desenharAvisoConq() -> fps.
  - dt nunca passa de 0,05 s. Em partida (tela === "jogo"), o quadro é dividido em passos de no máximo ~1/60 s, para o dano ser igual em qualquer aparelho.
  - desenhar() chama desenharLobby() quando tela === "lobby"; senão desenha a batalha (cenário, dragão, herói, tiros, interface).
  - movAntes/movDepois são a camada de animação das trocas de aba e janelas (js/animacao/transicoes.js).
```

## Telas e janelas

```text
TELAS E JANELAS: só existem duas telas, tela = "lobby" ou "jogo". O resto são "bandeiras" que ligam janelas por cima:
  abas do lobby: irPara(id) liga menuArmas (Arsenal), menuHerois, menuPerfil; "inicio" deixa todas desligadas.
  janelas: novidadesAbertas, conquistasAbertas, dificAberta, creditosAbertos, instalarAberto, e a caixa HTML #saveBox (exportar/importar).
  na partida: painel (pausa), ajuda, escolha (cartas do baú), seletor (lista de escolha que troca ou descarta: qual arma sai, qual Forma Suprema volta de nível).
```

## Toque

```text
TOQUE: os eventos pointerdown/move/up (js/controle/toque.js) chamam aoTocar(e), que decide o que cada toque faz. posToque(e) já devolve coordenadas lógicas (360x640).
  As áreas de toque são constantes (BOTAO_DANO, FECHAR_NOVIDADES, LISTA_NOV...) usadas pelo desenho E pelo toque: para mover um botão, mude a constante.
```

## A partida

```text
A PARTIDA: o estado fica nas variáveis declaradas antes de reiniciar() ("balas, premios, partes, meus, tempo, mortes, pontuacao..."), todas zeradas em reiniciar().
  O dragão é a lista "partes" (N_PARTES). Cada parte tem vida, max, viva, d (distância no caminho), x, y e tipo: "normal", "arma" (baú azul) ou "melhoria" (baú dourado).
  montarCaminho() gera a curva do dragão; pontoNoCaminho(d) converte distância percorrida em x,y. ferir() e explodir() aplicam o dano (e alimentam o painel de dano).
```

## Os dados

```text
OS DADOS (tabelas que você edita para balancear ou criar coisas):
  ARMAS (t: -1 inicial, 0 Básica, 1 Avançada, 2 Mítica, 3 Heróica) | DESBLOQUEIO (nível que libera cada carta) | EVO (os níveis de evolução de cada arma, o 4º é a Forma Suprema)
  HEROIS | DRAGOES | DIFICULDADES (ids: "facil" = Aguada, "medio" = Sumi, "dificil" = Nanquim, o jogo original) | MELHORIAS | CONQUISTAS | NOVIDADES
  Constantes de balanceamento em js/config/balanceamento.js: DANO_ARMAS, BAUS, CHANCE_CLASSE, SPRINT, CRIT, CRESCE_TEMPO, CRESCE_VIDA, APERTA (pressão do Infinito)...
  NUM só multiplica os números mostrados na tela (vida e dano); não muda o jogo de verdade.
```

```text
SAVES (localStorage; tudo dentro de try/catch, por isso os "catch (e) {}" vazios são de propósito: não tire):
  perfilJogador (JSON: nível da conta, XP, níveis das cartas, herói, progresso por modo, conquistas, estatísticas), decks, deckSel, deckArmas,
  dragaoSel, dificSel, infinito, modoMira, som, fps, verDano, estatsOcultas, estatsPadrao, ajudaVista, conqVistas e cacador-versao-vista.
  NÃO renomeie essas chaves nem reordene ARMAS (os decks guardam o número da arma) nem mude ids de dragões, heróis e dificuldades (entram nas chaves dos recordes, como "jade|medio").
  "brancoLib" e "armasHabilitadas" são marcas antigas: o código só apaga a primeira e só lê a segunda, para migrar o deck de versões velhas. Perfis antigos são completados ao abrir (ex.: perfilJogador.cartas e .modos).
  Exportar/importar: gerarCodigo() = PREFIXO + base64 de um JSON { v: 2, deck, decks, deckSel, perfil }; lerCodigo() trata o texto como entrada de fora e valida tudo antes de usar.
```

## Versão

```text
VERSÃO: VERSAO (js/config/versao.js) e VERSAO_SW (sw.js) devem ser iguais. A cada versão nova: mude os dois e acrescente um bloco no COMEÇO de NOVIDADES.
  Quando a versão muda, a janela de Novidades abre sozinha uma vez (CHAVE_VISTA). O sw.js busca HTML, CSS e JS na rede primeiro e só usa o cache se estiver offline.
```

## ⚠️ Não mexer: marca de autoria

```text
⚠ NÃO MEXER, MARCA DE AUTORIA: _t, _e, _f, _v, _n e _ok (em js/nucleo/estado.js, logo antes de reiniciar()). _t guarda o texto do autor em códigos de letra; _v() confere um hash dele com _e.
  Se _t ou _e forem alterados, _ok vira 0, loop() multiplica o tempo por 0 e o jogo CONGELA. _n() também mostra o nome nos Créditos. Para trocar o texto, _e precisa ser recalculado com a conta de _f.
```

## Armadilhas

```text
ARMADILHAS:
  - pressao(...) abre um ctx.save() (para o efeito de aperto do botão): sempre feche com ctx.restore().
  - Os cenários de batalha são desenhados UMA vez em canvases fora da tela (fundosBatalha, por criarFundoBatalha) e depois só copiados; o que se mexe fica em desenharAtmosferaBatalha e no desenhar.
  - sorteioFixo(n) é um "aleatório" que dá sempre o mesmo valor para o mesmo n: serve para o desenho ficar igual a cada quadro (cenário, estrelas, detalhes).
  - Muitos nomes de função terminam em "Lobby" (desenharDragaoLobby...) ou "Batalha": o primeiro é a tela inicial, o segundo é a partida.
```

## Receitas

```text
RECEITAS:
  Nova arma: acrescente NO FIM de ARMAS (nunca no meio) -> DESBLOQUEIO[nome] -> EVO[nome] com os 4 níveis. Armas com t >= 0 entram sozinhas no ARMAS_DECK.
    Se ela tiver um comportamento novo, ligue uma "bandeira" nova no objeto da arma e trate em atirar (seção 6) e na seção 6B (efeitoAcerto, tickEfeitos).
    O campo "estilo" escolhe o desenho do tiro: procure o estilo de uma arma parecida (ex.: "pedra") para ver todos os lugares onde ele aparece.
  Novo herói: um bloco em HEROIS (o comentário em cima da lista explica cada campo) + a função que o desenha + as armas iniciais (t: -1) no FIM de ARMAS.
  Novo dragão: uma entrada em DRAGOES (o id nunca muda depois), o cenário em criarFundoBatalha(id) e o desenho no lobby. O Celestial ("branco") foi acrescentado com DRAGOES.push: use de modelo. A voz dele entra em VOZES (js/audio/voz-dos-dragoes.js); sem ela, valem os sons comuns.
  Nova conquista: um item em CONQUISTAS (g = um dos GRUPOS_CONQ, p() = progresso atual, m = meta).
```
