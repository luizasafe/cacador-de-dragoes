// Caçador de Dragão · carrossel de dragões e gestos do lobby
// Um símbolo por dragão (desenhado em volta do ponto 0,0, raio ~10). Dragão novo: basta acrescentar o símbolo dele aqui.
const SIMBOLOS_DRAGAO = {
  fogo() { ctx.beginPath(); ctx.moveTo(1, -10); ctx.bezierCurveTo(2, -4, 8, -2, 7, 3); ctx.bezierCurveTo(6, 11, -6, 11, -7, 3);
    ctx.bezierCurveTo(-7, -1, -4, -3, -3, -5); ctx.quadraticCurveTo(-2, -2, 0, -1); ctx.quadraticCurveTo(2, -5, 1, -10); ctx.fill(); },
  jade() { ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill(); ctx.fillStyle = "#f4fff9"; ctx.beginPath(); ctx.arc(-2.5, -2.5, 2, 0, 7); ctx.fill(); },
  branco() { ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(1.5, -1.5, 10, 0); ctx.quadraticCurveTo(1.5, 1.5, 0, 10);
    ctx.quadraticCurveTo(-1.5, 1.5, -10, 0); ctx.quadraticCurveTo(-1.5, -1.5, 0, -10); ctx.fill(); },
  pedra() { ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(10, 0); ctx.lineTo(0, 10); ctx.lineTo(-10, 0); ctx.closePath(); ctx.moveTo(0, -5); ctx.lineTo(-5, 0); ctx.lineTo(0, 5); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill();   // losango de runa, vazado
    ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, 7); ctx.fill(); }
};
let carDe = dragaoSel, carPara = dragaoSel, carT0 = 0;   // animação do carrossel: de qual posição, para qual, e quando começou
function posCarrossel() {                                // posição atual (com fração durante os 200 ms do deslizamento)
  const u = reduzirMov ? 1 : Math.min(1, (performance.now() - carT0) / 200);
  return carDe + (carPara - carDe) * (1 - Math.pow(1 - u, 3));
}
function desenharSeletorDragao() {                 // carrossel: o escolhido no centro, um vizinho de cada lado, sem volta circular
  if (dragaoSel !== carPara) { carDe = posCarrossel(); carPara = dragaoSel; carT0 = performance.now(); }
  const pos = posCarrossel();
  DRAGOES.forEach((dr, i) => {
    const d = i - pos, ad = Math.abs(d);
    if (ad >= 2) return;                            // fora das três posições
    const sel = i === dragaoSel, livre = dragaoLiberado(i), apertado = toqueLobby("icone" + i, iconeDragao(i));
    const x = CX + d * 42, y = 384, raio = 16 * (1 - 0.4 * Math.min(1, ad));   // vizinho = 60% do tamanho
    ctx.globalAlpha = apertado ? 1 : ad <= 1 ? 1 - 0.6 * ad : 0.4 * (2 - ad);
    ctx.beginPath(); ctx.arc(x, y, raio, 0, 7);
    ctx.fillStyle = movAnim ? "#100c0a" : "rgba(16,12,10,.6)"; ctx.fill();   // opaco durante a troca: não deixa o quadro antigo aparecer por baixo
    const aceso = Math.max(0, 1 - ad), alfa = ctx.globalAlpha;   // 0 a 1: acende e apaga junto com o deslizamento
    ctx.strokeStyle = "#cbbfa9"; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = "#e8b23a";
    ctx.globalAlpha = alfa * (apertado ? 0.55 : 0.3 * aceso); ctx.lineWidth = 7; ctx.stroke();   // brilho dourado
    ctx.globalAlpha = alfa * aceso; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = alfa;
    ctx.save(); ctx.translate(x, y); ctx.scale(raio / 14, raio / 14);
    const simbolo = cor => { ctx.fillStyle = cor; if (SIMBOLOS_DRAGAO[dr.id]) SIMBOLOS_DRAGAO[dr.id](); else { ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill(); } };
    simbolo("#cbbfa9");
    if (livre && aceso > 0) { ctx.globalAlpha = alfa * aceso; simbolo(dr.cores.destaque || dr.cores.violeta || dr.cores.brilho); ctx.globalAlpha = alfa; }
    ctx.restore();
    if (!livre) desenharCadeado(x + raio * 0.65, y + raio * 0.5, sel ? 0.5 : 0.4, "#e8b23a");
    ctx.restore();                                  // fecha o grupo aberto por toqueLobby
  });
}
// Gestos do carrossel: toque num vizinho (vale ao soltar) ou deslize para os lados (um dragão por deslize).
let gestoDragao = null;
const lobbyInicioLivre = () => tela === "lobby" && caixa.hidden && !menuArmas && !menuPerfil && !menuHerois && !painel && !ajuda && !novidadesAbertas && !conquistasAbertas && !dificAberta;
function trocarVizinho(d) { const i = dragaoSel + d; if (i >= 0 && i < DRAGOES.length) passarDragao(d); }
addEventListener("pointerdown", e => {
  const p = posToque(e);
  gestoDragao = lobbyInicioLivre() && p.y >= 150 && p.y <= 406 ? p : null;   // área do dragão + carrossel
});
addEventListener("pointermove", e => {
  if (!gestoDragao) return;
  const p = posToque(e), dx = p.x - gestoDragao.x, dy = p.y - gestoDragao.y;
  if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
  gestoDragao = null; toqueAtual = null;
  if (lobbyInicioLivre()) trocarVizinho(dx < 0 ? 1 : -1);   // dedo para a esquerda = próximo
});
addEventListener("pointerup", e => {
  const g = gestoDragao; gestoDragao = null;
  if (!g || !lobbyInicioLivre()) return;
  const p = posToque(e);
  if (Math.hypot(p.x - g.x, p.y - g.y) > 12) return;        // o dedo andou: não é um toque
  for (const d of [-1, 1]) if (DRAGOES[dragaoSel + d] && dentroDe(g, iconeDragao(dragaoSel + d))) { iniciarAudio(); trocarVizinho(d); return; }
});
addEventListener("pointercancel", () => { gestoDragao = null; gestoHeroi = null; });
// Heróis: deslizar o dedo para os lados sobre o brasão troca de herói (sem dar a volta: o primeiro e o último são as pontas)
let gestoHeroi = null;
const heroisLivre = () => tela === "lobby" && menuHerois && caixa.hidden && !painel && !ajuda && !novidadesAbertas && !conquistasAbertas && !dificAberta;
addEventListener("pointerdown", e => { const p = posToque(e); gestoHeroi = heroisLivre() && p.y >= 120 && p.y <= 340 ? p : null; });
addEventListener("pointermove", e => {
  if (!gestoHeroi) return;
  const p = posToque(e), dx = p.x - gestoHeroi.x, dy = p.y - gestoHeroi.y;
  if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
  gestoHeroi = null; toqueAtual = null;
  if (heroisLivre()) irParaHeroi(heroiVisto + (dx < 0 ? 1 : -1));
});
addEventListener("pointerup", () => { gestoHeroi = null; });
