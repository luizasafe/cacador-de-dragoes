// Caçador de Dragão · canvas e ajuste ao tamanho do aparelho

// ===== 2. TELA =====
const cv = document.getElementById("c"), box = document.getElementById("box");
let ctx = cv.getContext("2d", { alpha: false });   // tela principal opaca (todo quadro pinta o fundo inteiro): o Chrome/Android não precisa misturar o canvas com a página. Para desfazer: tire o { alpha: false }
let escala = 1;
let telaLarg = 0, telaAlt = 0, telaDpr = 0;        // medidas usadas no último ajuste
function ajustar() {
  const larg = box.clientWidth, alt = box.clientHeight, dpr = Math.min(devicePixelRatio || 1, DPR_MAX);
  if (!larg || !alt) return;                       // página ainda sem tamanho: conferirTela() tenta de novo no próximo quadro
  telaLarg = larg; telaAlt = alt; telaDpr = dpr;
  escala = Math.min(larg / W, alt / H);
  cv.style.width = W * escala + "px"; cv.style.height = H * escala + "px";
  cv.width = W * escala * dpr; cv.height = H * escala * dpr;
  ctx.setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0);
}
function conferirTela() {                          // a cada quadro, antes de desenhar: o iPhone pode avisar o giro (resize) antes de atualizar as medidas, e o jogo ficava pequeno até o próximo aviso
  if (box.clientWidth !== telaLarg || box.clientHeight !== telaAlt || Math.min(devicePixelRatio || 1, DPR_MAX) !== telaDpr) ajustar();
}
addEventListener("resize", ajustar); ajustar();
