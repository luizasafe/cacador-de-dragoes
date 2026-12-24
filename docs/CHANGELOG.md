## 1.97.0 — 2026-12-24

### Adicionado
- Batalha do Dragão de Pedra: caminho em labirinto de templo, cenário de pátio com círculo de runas, vida ×5 e as três dificuldades com progressão própria. Acorda depois de vencer o Celestial no Nanquim.
- Poder único, os Selos de Runa (`js/partida/selos-de-runa.js`): ele para, as runas acendem e 2 ou 3 partes ganham um selo. Quebrar todas a tempo racha o corpo (dano ×1,6); se sobrar alguma, ele vira pedra (25% do dano) e avança. A habilidade do herói racha o dragão na hora.
- Três conquistas novas, uma por dificuldade. "Mestre dos Dragões" passa a pedir também o Dragão de Pedra (quem já tem a conquista continua com ela).

### Alterado
- Dragão de Pedra sem patas, com lascas de rocha pontudas dos dois lados do corpo, no lobby e na batalha.
- Enquanto está trancado, ele dorme de olhos fechados e com as runas apagadas.

---

## 1.96.1 — 2026-12-24

### Alterado
- Topo da partida numa barra só: engrenagem, PONTOS (com FPS e PRESSÃO embaixo), Dragão Nx, Dano e ?. Antes, Dragão Nx e Dano ficavam sobre a entrada do Dragão de Fogo.
- Em telas altas, a barra sobe e as cartas e a habilidade descem, usando a sobra da área segura (`folgaTopo` e `folgaBase`, em `js/nucleo/tela.js`).
- Margem de 14 dos dois lados, engrenagem e ? do mesmo tamanho, texto centrado na carta principal e avisos (SPRINT, RUGIDO, MERGULHO) no meio da tela.
- O painel de Dano abre embaixo das estatísticas quando elas estão ligadas.
- Caminho do dragão, tiros, dificuldade e recordes não mudam.

### Pendente
- Validar em iPhone real.

---

## 1.96.0 — 2026-12-24

### Alterado
- Em telas mais altas que 9:16, o cenário preenche a tela inteira, no lobby e na batalha. Antes sobravam faixas vazias em cima e embaixo.
- A área do jogo continua sendo 360x640, no meio da área segura do aparelho: toques, caminho do dragão, alcance dos tiros, dificuldade e recordes não mudam. O que fica fora dela é só desenho.

### Arquivos
- `js/nucleo/tela.js`: o canvas ocupa a altura toda; `foraTopo` e `foraBase` medem a sobra; `matrizBase`, `pintarTudo` e `molduraTela` são os ajudantes de desenho.
- `js/desenho/cenarios.js` e `js/desenho/atmosfera.js`: cenários de batalha com sobra em cima e embaixo.
- `js/animacao/transicoes.js`: fotos das transições na altura nova. Fundos, véus e barra de baixo do lobby estendidos.
- `index.html` e `css/estilo.css`: `#tela` guarda o canvas; `#box` só mede a área segura.

### Pendente
- Validar em iPhone real.

---

## 1.95.0 — 2026-12-24

### Alterado
- Dragão de Pedra redesenhado no lobby como um guardião antigo, estátua de templo: usa o mesmo corpo dos outros dragões, em pedra clara. Saíram as placas, o musgo, os cristais de âmbar e o platô do fundo.
- Marca própria: runas nas costas que acendem uma a uma e um anel de runas em volta da cabeça, que se abre no despertar. Rosto de leão de templo, com olhos de luz sem pupila.
- Fundo de colunas de templo e símbolo novo no carrossel.

---

## 1.94.0 — 2026-12-23

### Adicionado
- Dragão de Pedra no lobby, desenhado do zero (`js/lobby/dragao-pedra.js`): carapaça de placas, cristais de âmbar, núcleo que percorre o corpo e a animação "O Despertar da Montanha". Tem símbolo no carrossel, fundo, botão e transição próprios.
- Marca `emConstrucao` em `DRAGOES`: o dragão aparece no lobby, mas o botão de batalha fica desligado e ele não entra nas conquistas.

### Pendente
- Batalha do Dragão de Pedra (rota, poderes, cenário e regra para liberar).

---

## 1.93.5 — 2026-12-23

### Corrigido
- O jogo podia ficar pequeno no meio da tela do iPhone depois de girar o aparelho: o tamanho era calculado só no aviso de `resize`, que pode chegar antes de as medidas novas estarem prontas. Agora as medidas são conferidas a cada quadro e o canvas só é refeito quando elas mudam.

### Arquivos
- `js/nucleo/tela.js`: `ajustar` guarda as medidas usadas e ignora tamanho zero; nova função `conferirTela`.
- `js/nucleo/loop.js`: chama `conferirTela` no começo de cada quadro.
- Versão 1.93.5 em `js/config/versao.js`, `sw.js`, `index.html`, `docs/DEPLOY.md` e `NOVIDADES`.

### Pendente
- Validar em iPhone real.

---

## 1.47.3 — 2026-12-09

### Corrigido
- Dragão de Jade abria Aguada, Sumi e Nanquim de uma vez depois de vencer o Fogo no Nanquim. A liberação das dificuldades vinha do progresso da conta (nível 5 e vitória na Sumi em qualquer dragão), e não do progresso do próprio Jade.

### Alterado
- Jade passa a ter progressão de dificuldade própria, igual à do Celestial: ao acordar (vitória no Fogo no Nanquim) só a Aguada abre; vencer o Jade na Aguada libera a Sumi; vencê-lo na Sumi libera o Nanquim. Quem já jogou o Jade numa dificuldade continua com ela.
- Implementado com `PROG_PROPRIA` (Jade e Celestial), que também decide a chave de "vistas" (`jade|id`, `branco|id`), o aviso do cadeado ("Vença o Jade na Aguada.") e a marcação de "já vista" ao abrir o jogo ou importar um save.
- O Dragão de Fogo mantém a regra da conta (Sumi no nível 5, Nanquim após vencer uma partida na Sumi).
- Texto de ajuda das dificuldades atualizado.

### Atenção
- Quem tinha Sumi ou Nanquim abertas no Jade só pelo progresso do Fogo, sem nunca ter jogado nelas, vai vê-las trancadas até vencer o Jade na dificuldade anterior. Aviso (⚠) incluído nas Novidades.

### Arquivos
- `index.html`: `dificLiberada`, `chaveVista`, `ajustarDificuldades`, texto do cadeado na janela de dificuldade, ajuda e `NOVIDADES`.
- `sw.js`: `VERSAO_SW` atualizada para 1.47.3.

### Pendente
- Validar em aparelho real: ao acordar o Jade, a Aguada pode rodar a animação de conquista (o Celestial já funciona assim).

---

## 1.47.2 — 2026-12-09

### Adicionado
- Aviso (⚠) na aba Novidades: quem tinha o Dragão Celestial liberado sem ter vencido o Jade no Nanquim nem jogado nele vê o Celestial trancado de novo e pode achar que perdeu progresso. O progresso salvo no Celestial não é apagado; só o acesso volta a depender de vencer o Jade no Nanquim.

### Arquivos
- `index.html`: `VERSAO` 1.47.2 e novo texto em `NOVIDADES`.
- `sw.js`: `VERSAO_SW` atualizada para 1.47.2.

---

## 1.47.1 — 2026-12-09

### Corrigido
- Dragão Celestial aparecia liberado mesmo com um save novo importado. A liberação dependia de uma marca separada no aparelho (`brancoLib`), que não entra no exportar/importar e nunca era apagada.

### Alterado
- A liberação do Celestial agora é calculada só do progresso salvo, como a do Jade: vitória no Jade no Nanquim, ou já ter jogado no Celestial (XP, vitórias, derrotas ou pontos em algum modo dele).
- Removida a marca `brancoLib` e o trecho que a criava ao carregar o jogo (quando o dragão salvo era o Celestial). Se o aparelho ainda tiver a marca antiga, ela é apagada ao abrir o jogo.
- Quem ganhou o Celestial na 1.39.0 sem ter progresso nele perde a liberação (decisão aceita).

### Arquivos
- `index.html`: `brancoLiberado`, leitura de `dragaoSel`/`dificSel` no carregamento e comentário de `dificLiberada`.
- `sw.js`: `VERSAO_SW` atualizada para 1.47.1.

---

## 1.47.0 — 2026-12-09

### Alterado
- Mesmo dano em qualquer aparelho: dentro de uma partida, cada quadro é dividido em passos de no máximo cerca de 1/60 s (`Math.ceil(dt * 60 - 0.25)` passos). A 30 FPS roda 2 passos por quadro e a 20 FPS roda 3. Assim os tiros rápidos não pulam partes e a recarga das armas não perde tempo. Quem joga a 60 FPS ou mais não muda.
- Primeiro baú da partida sempre azul (arma). Antes era dourado (parte 30). Ele troca de tipo com um baú de arma qualquer; a quantidade de baús de cada tipo continua a mesma. Substitui a regra antiga de garantir 1 baú de arma entre os 3 primeiros.
- Os 3 primeiros baús da partida têm 30% da vida de antes. Ajustável em `BAU_INICIO = { qtd: 3, vida: 0.3 }`.

### Arquivos
- `index.html`: loop principal (`loop`), montagem das partes e dos baús em `reiniciar`, constante `BAU_INICIO` e `NOVIDADES`.
- `sw.js`: `VERSAO_SW` atualizada para 1.47.0.

### Pendente
- Validar em Android e iPhone reais se o custo de rodar 2 ou 3 passos por quadro pesa em aparelhos fracos.
- Dragão de Jade continua com vida ×2 sobre a dificuldade; a janela de dificuldade e o "Vida ×" ainda não mostram esse multiplicador. Decidir se baixa para ×1,5 ou se só mostra o valor real.
