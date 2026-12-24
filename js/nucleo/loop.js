// Caçador de Dragão · loop principal do jogo
function desenharFps() {                           // canto direito; no jogo fica abaixo do botão "?"
  ctx.save(); ctx.textAlign = "right"; ctx.font = "bold 11px system-ui, sans-serif";
  ctx.fillStyle = fps >= 50 ? "#8fd18a" : fps >= 30 ? "#ffd36b" : "#ff8a7a";   // verde = liso, amarelo = caindo, vermelho = travando
  ctx.fillText("FPS " + (fps || "--"), W - 8, tela === "lobby" ? 14 : 52);
  ctx.restore();
}
let ultimo = performance.now();
function loop(agora) {
  conferirTela();
  const dt = Math.min(0.05, (agora - ultimo) / 1000) * _ok; ultimo = agora;
  dtQuadro = Math.max(0.001, dt); tremor = Math.max(0, tremor - 22 * dt); inerciaColecao(dt); inerciaNov(dt); { const n = tela === "jogo" ? Math.max(1, Math.ceil(dt * 60 - 0.25)) : 1; for (let k = 0; k < n; k++) atualizar(dt / n); } vigiarVozes(dt);   // passos de no máximo ~1/60 s: 30 FPS causa o mesmo dano que 60 FPS (tiros não pulam partes e a recarga das armas não perde tempo)
  movAntes(); calcFixosFrame(); desenhar(); movDepois(); desenharFixosAba(); desenharOndas(); desenharAvisoConq();
  medirFps(agora); if (mostrarFps) desenharFps();
  requestAnimationFrame(loop);
}
setTimeout(() => checarConquistas(true), 0);
requestAnimationFrame(loop);
