# Publicar uma versão nova

O GitHub Pages publica a branch `main` direto, sem build.

1. Altere `VERSAO` em `js/config/versao.js`.
2. Altere `VERSAO_SW` em `sw.js` para o **mesmo valor**.
   E troque o `?v=` de todos os arquivos no `index.html` (localizar e substituir `?v=1.94.0` pela versão nova). Sem isso, quem abre o jogo logo depois de publicar pode receber a página nova com código velho.
3. Acrescente um bloco no **começo** de `NOVIDADES` (`js/dados/novidades.js`) e uma entrada em `docs/CHANGELOG.md`.
4. Criou arquivo de código? Inclua no `index.html` e em `ARQUIVOS` no `sw.js`. Imagem ou som novo vai em `EXTRAS`.
5. Depois de publicar, abra o jogo no celular, feche, abra de novo e confira a versão no lobby.

## Não mudar (para não perder saves)

- Os nomes das chaves do localStorage: `perfilJogador`, `decks`, `deckSel`, `deckArmas`, `dragaoSel`, `dificSel`, `infinito`, `modoMira`, `som`, `fps`, `verDano`, `estatsOcultas`, `estatsPadrao`, `ajudaVista`, `conqVistas` e `cacador-versao-vista`.
- A ordem de `ARMAS` e os ids de dragões, heróis e dificuldades.
- O `sw.js` não acessa o localStorage e só apaga caches que começam com `dragoes-`.

## Convivência com o jogo antigo

`cacador-de-dragao-publico` e este repositório ficam no mesmo endereço base (`luizasafe.github.io`). O navegador guarda o localStorage por endereço base, então **os dois jogos usam o mesmo progresso** no mesmo navegador. Os caches são separados pelo prefixo (`cacador-` no antigo, `dragoes-` neste).

No iPhone, o app instalado na tela inicial tem armazenamento próprio: use Exportar/Importar no Perfil para levar o progresso.

Todos os caminhos são relativos. Não use caminhos começando por `/`.
