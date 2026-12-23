// Caçador de Dragão · aperto dos botões e ondas de toque

// ===== LOBBY E DECK DE ARMAS =====
// ===== FEEDBACK DE TOQUE =====
// 1) "apertar": o botão ou a carta encolhe um pouco enquanto o dedo está em cima e, ao soltar, volta com um balanço (efeito de mola).
// 2) onda: um anel que se abre no ponto do toque; ajuda a ver onde você tocou, inclusive numa gravação de tela.
let toqueAtual = null, dedoMinimo = 0, dtQuadro = 1 / 60;      // toqueAtual = onde o dedo está agora (null = sem toque); dedoMinimo = o "apertado" dura pelo menos até esse instante
const molas = {}, ondas = [];
const ESCALA_SOBRE = 1.04;   // cursor do mouse em cima do botão (só computador; no toque não existe "passar o cursor")
const ESCALA_APERTO = 0.90, ATRASO_TOQUE = 120, APERTO_MINIMO = 100;   // tamanho apertado; espera (ms) antes de um botão agir; duração mínima do aperto (ms)
function escalaMola(id, apertado, sobre = false) {                       // escala atual do elemento id, movida por uma mola em direção ao alvo (apertado ou normal)
  const m = molas[id] || (molas[id] = { s: 1, v: 0 });
  m.v += ((apertado ? ESCALA_APERTO : sobre ? ESCALA_SOBRE : 1) - m.s) * 520 * dtQuadro - m.v * 24 * dtQuadro;   // 520 = força da mola; 24 = freio (menor = balança mais)
  m.s += m.v * dtQuadro;
  return m.s;
}
function pressao(id, x, y, w, h, habilitado = true) {    // abre um grupo de desenho (ctx.save) já encolhido se o dedo está sobre o retângulo; feche com ctx.restore()
  const dentro = habilitado && toqueAtual !== null && toqueAtual.x >= x && toqueAtual.x <= x + w && toqueAtual.y >= y && toqueAtual.y <= y + h, sobre = habilitado && !dentro && !reduzirMov && cursorMouse !== null && cursorMouse.x >= x && cursorMouse.x <= x + w && cursorMouse.y >= y && cursorMouse.y <= y + h, s = escalaMola(id, dentro, sobre), cx = x + w / 2, cy = y + h / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
}
function desenharOndas() {                                // roda depois de desenhar a tela, por cima de tudo
  for (let k = ondas.length - 1; k >= 0; k--) {
    const o = ondas[k]; o.t += dtQuadro;
    if (o.t >= 0.4) { ondas.splice(k, 1); continue; }
    const f = o.t / 0.4, r = 8 + f * 26;                  // f vai de 0 a 1: o anel cresce e some
    ctx.fillStyle = `rgba(255,240,200,${0.2 * (1 - f)})`; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(255,240,200,${0.85 * (1 - f)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.stroke();
  }
}
function soltarDedo() {                                   // dedo levantado: o "apertado" ainda dura o tempo mínimo, para dar tempo de ver
  const agora = performance.now(), marca = dedoMinimo;
  if (agora >= dedoMinimo) toqueAtual = null; else setTimeout(() => { if (dedoMinimo === marca) toqueAtual = null; }, dedoMinimo - agora);
}
function precisaAtraso(p) {                               // botões que trocam de tela esperam um instante, para o "apertar" aparecer antes da tela mudar
  if (tela === "lobby" && (novidadesAbertas || conquistasAbertas)) return dentroDe(p, FECHAR_NOVIDADES);   // arrastar a lista começa na hora
  if (tela === "lobby") return !(menuArmas && cartaDetalhe === null && p.y >= JANELA_COLECAO.topo && p.y < JANELA_COLECAO.fim);   // a coleção rola, então ela trata o toque sozinha
  return !!fim || !!escolha || !!painel;                  // telas de fim de partida, escolha de cartas e menu de pausa
}
function textoCentral(txt, x, y, fonte, cor) {
  ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = "center"; ctx.fillText(txt, x, y);
}
