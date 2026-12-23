// PWA: registra o Service Worker (só em https/localhost) e procura atualização ao voltar para o jogo
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  const tinhaControle = !!navigator.serviceWorker.controller;
  window.novaVersaoPronta = false;                       // vira true quando uma versão nova assume; vale na próxima abertura
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (tinhaControle) window.novaVersaoPronta = true; });
  navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" }).then(reg => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
