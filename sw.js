/* Caçador de Dragão — Service Worker
 * A cada deploy, mude VERSAO_SW (use a mesma VERSAO de js/config/versao.js).
 * O navegador só procura atualização quando os bytes deste arquivo mudam.
 * Este arquivo NÃO acessa nem apaga localStorage: os saves ficam intactos. */
const VERSAO_SW = "1.97.0";
// Prefixo próprio: o jogo antigo (cacador-de-dragao-publico) fica no mesmo domínio e apaga caches que começam com "cacador-"
const PREFIXO = "dragoes-";
const CACHE = PREFIXO + VERSAO_SW;
const BASE = new URL("./", self.registration.scope).href;      // funciona em /cacador-de-dragoes/
const PAGINA = BASE + "index.html";

// Sem estes o jogo não abre: se um falhar, a versão nova não é instalada. Arquivo novo de código entra aqui.
const ARQUIVOS = [
  "", "index.html", "css/estilo.css", "js/config/versao.js",
  "js/dados/novidades.js", "js/config/balanceamento.js", "js/dados/armas.js", "js/dados/herois.js",
  "js/dados/evolucoes.js", "js/nucleo/tela.js", "js/dragao/caminho.js", "js/dados/dragoes.js",
  "js/nucleo/modos.js", "js/nucleo/util.js", "js/partida/selos-de-runa.js", "js/nucleo/estado.js", "js/lobby/abas-e-herois.js",
  "js/lobby/deck.js", "js/controle/pausa.js", "js/controle/toque.js", "js/controle/rolagem.js",
  "js/partida/tiro-e-dano.js", "js/partida/supremas-e-escolhas.js", "js/partida/efeitos-das-armas.js", "js/partida/armas-novas.js",
  "js/desenho/armas-novas.js", "js/partida/atualizar.js", "js/desenho/pedra-na-batalha.js", "js/desenho/cenarios.js", "js/desenho/atmosfera.js",
  "js/desenho/batalha.js", "js/desenho/interface-da-partida.js", "js/desenho/herois.js", "js/lobby/resposta-ao-toque.js",
  "js/lobby/navegacao.js", "js/lobby/dragao-movimento.js", "js/lobby/dragao-desenho.js", "js/lobby/clima.js", "js/lobby/dragao-pedra.js",
  "js/lobby/janela-novidades.js", "js/lobby/janela-dificuldade.js", "js/lobby/botao-batalhar.js", "js/lobby/carrossel-de-dragoes.js",
  "js/lobby/tela-inicial.js", "js/lobby/tela-herois.js", "js/lobby/cartas.js", "js/desenho/pausa-e-fim.js",
  "js/lobby/tela-perfil.js", "js/lobby/tela-arsenal.js", "js/audio/som.js", "js/desenho/cabeca-do-dragao.js",
  "js/perfil/conquistas.js", "js/lobby/tela-conquistas.js", "js/perfil/progresso-e-recordes.js", "js/partida/ajuda.js",
  "js/perfil/exportar-importar.js", "js/desenho/projeteis.js", "js/animacao/transicoes.js", "js/partida/painel-de-dano.js",
  "js/nucleo/loop.js", "js/pwa.js"
];
const EXTRAS = ["manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  const baixar = (c, p) => c.add(new Request(new URL(p, BASE).href, { cache: "reload" }));
  const comVersao = p => /\.(js|css)$/.test(p) ? p + "?v=" + VERSAO_SW : p;   // o mesmo endereço que o index.html pede
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all([...ARQUIVOS.map(p => baixar(c, comVersao(p))), ...EXTRAS.map(p => baixar(c, p).catch(() => {}))]))   // um ícone faltando não impede a versão nova de assumir
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.href.startsWith(BASE)) return;   // só este jogo

  const guardar = (chave, r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(chave, c)); } return r; };
  const doCache = chave => caches.open(CACHE).then(ca => ca.match(chave));

  if (req.mode === "navigate") {                       // página: rede primeiro, cache se offline
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then(r => guardar(PAGINA, r))
        .catch(() => doCache(PAGINA))
    );
    return;
  }

  if (/\.(js|css)$/.test(url.pathname)) {             // código: também rede primeiro, para nunca misturar página nova com arquivo velho
    e.respondWith(
      fetch(req, { cache: "no-cache" })
        .then(r => guardar(req, r))
        .catch(() => doCache(req))
    );
    return;
  }

  e.respondWith(                                       // ícones e manifest: cache + atualiza em segundo plano
    doCache(req).then(hit => {
      const rede = fetch(req).then(r => guardar(req, r));
      return hit || rede;
    })
  );
});
