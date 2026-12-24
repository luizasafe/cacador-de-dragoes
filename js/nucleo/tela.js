// Caçador de Dragão · canvas e ajuste ao tamanho do aparelho

// ===== 2. TELA =====
const cv = document.getElementById("c"), box = document.getElementById("box");
let ctx = cv.getContext("2d", { alpha: false });   // tela principal opaca (todo quadro pinta o fundo inteiro): o Chrome/Android não precisa misturar o canvas com a página. Para desfazer: tire o { alpha: false }
let escala = 1;
// O jogo (toques, caminho do dragão, tiros) vive sempre em 360x640. Em telas mais altas, o que sobra em cima e embaixo recebe só cenário:
// foraTopo e foraBase dizem quantas unidades existem acima de y = 0 e abaixo de y = H. Nenhuma regra do jogo pode depender delas.
let foraTopo = 0, foraBase = 0;
let escalaPx = 1, topoPx = 0;                       // pixels reais por unidade lógica e pixel do canvas onde fica y = 0
const telaToda = document.getElementById("tela");
let telaMedidas = "";                               // medidas usadas no último ajuste
const medirTela = () => [box.clientWidth, box.clientHeight, box.offsetTop, telaToda.clientHeight, Math.min(devicePixelRatio || 1, DPR_MAX)];
function ajustar() {
  const m = medirTela(), [larg, alt, topo, total, dpr] = m;
  if (!larg || !alt || !total) return;             // página ainda sem tamanho: conferirTela() tenta de novo no próximo quadro
  telaMedidas = m.join();
  escala = Math.min(larg / W, alt / H);
  cv.style.width = W * escala + "px"; cv.style.height = total + "px";
  cv.width = W * escala * dpr; cv.height = total * dpr;
  escalaPx = escala * dpr;
  topoPx = Math.max(0, Math.round((topo + (alt - H * escala) / 2) * dpr));   // o jogo fica no meio da área segura
  foraTopo = topoPx / escalaPx; foraBase = Math.max(0, cv.height / escalaPx - H - foraTopo);
  matrizBase();
}
function matrizBase() { ctx.setTransform(escalaPx, 0, 0, escalaPx, 0, topoPx); }   // matriz normal da tela: sem tremor nem zoom
function pintarTudo() { ctx.fillRect(-30, -foraTopo - 30, W + 60, H + foraTopo + foraBase + 60); }   // preenche a tela inteira com o fillStyle atual (30 de sobra para o tremor)
function molduraTela(m) { ctx.strokeRect(m, m - foraTopo, W - 2 * m, H + foraTopo + foraBase - 2 * m); }   // contorno a "m" da borda da tela
function conferirTela() {                          // a cada quadro, antes de desenhar: o iPhone pode avisar o giro (resize) antes de atualizar as medidas, e o jogo ficava pequeno até o próximo aviso
  if (medirTela().join() !== telaMedidas) ajustar();
}
addEventListener("resize", ajustar); ajustar();
