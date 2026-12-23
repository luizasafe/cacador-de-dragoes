// Caçador de Dragão · botões e barras da partida

// ===== LOBBY 2.0 NA PARTIDA (helpers de desenho da interface da batalha) =====
const OURO_B = "#e8b23a";                           // dourado da marca (igual ao do lobby)
function discoB(cx, cy, r, cd, ativo, cor) {        // botão redondo: disco escuro translúcido com anel fino (cd = cor do dragão; ativo acende com a cor "cor")
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = "rgba(10,8,7,.6)"; ctx.fill();
  if (ativo) { ctx.save(); ctx.strokeStyle = cor; [[7, 0.05], [4.5, 0.08], [2.4, 0.14]].forEach(([lw, a]) => { ctx.globalAlpha = a; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); }); ctx.restore(); }
  ctx.strokeStyle = ativo ? corAlfa(cor, 0.95) : corAlfa(cd, 0.45); ctx.lineWidth = ativo ? 1.8 : 1.2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
}
function pilulaB(x, y, w, h, cd, ativo, cor) {       // botão em pílula escura translúcida; ativo = tom e contorno na cor "cor"
  caixaRedonda(x, y, w, h, h / 2); ctx.fillStyle = "rgba(10,8,7,.6)"; ctx.fill();
  if (ativo) { ctx.fillStyle = corAlfa(cor, 0.14); ctx.fill(); }
  ctx.strokeStyle = ativo ? corAlfa(cor, 0.9) : corAlfa(cd, 0.45); ctx.lineWidth = ativo ? 1.5 : 1; ctx.stroke();
}
function barraB(x, y, w, h, prog, cor, fundo) {      // barra fina de pontas redondas (prog de 0 a 1)
  if (fundo) { caixaRedonda(x, y, w, h, h / 2); ctx.fillStyle = fundo; ctx.fill(); }
  if (prog > 0.001) { caixaRedonda(x, y, Math.max(h, w * prog), h, h / 2); ctx.fillStyle = cor; ctx.fill(); }
}
