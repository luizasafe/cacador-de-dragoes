// Caçador de Dragão · canvas e ajuste ao tamanho do aparelho

// ===== 2. TELA =====
const cv = document.getElementById("c"), box = document.getElementById("box");
let ctx = cv.getContext("2d", { alpha: false });   // tela principal opaca (todo quadro pinta o fundo inteiro): o Chrome/Android não precisa misturar o canvas com a página. Para desfazer: tire o { alpha: false }
let escala = 1;
function ajustar() {
  escala = Math.min(box.clientWidth / W, box.clientHeight / H);
  const dpr = Math.min(devicePixelRatio || 1, DPR_MAX);
  cv.style.width = W * escala + "px"; cv.style.height = H * escala + "px";
  cv.width = W * escala * dpr; cv.height = H * escala * dpr;
  ctx.setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0);
}
addEventListener("resize", ajustar); ajustar();
