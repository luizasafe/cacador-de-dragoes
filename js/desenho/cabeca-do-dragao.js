// Caçador de Dragão · cabeça e juba do dragão

let angCab = null;                                 // direção suavizada da cabeça
let olhosFechados = false;                         // ligado só enquanto o dragão adormecido do lobby é desenhado
let jubaFlare = 0, jubaTam = 0.62;                  // jubaFlare 0..1 = quanto a juba se abre (rugido); jubaTam = tamanho (menor na batalha, para não cobrir o jogo)
function tufo(x0, y0, ang, len, larg, curva, cor, borda) {   // tufo de chama/pelo curvo: base em (x0,y0), aponta para "ang" e entorta para o lado de "curva"
  const c = Math.cos(ang), s = Math.sin(ang), px = -s, py = c, k = curva * len;
  ctx.beginPath(); ctx.moveTo(x0 + px * larg, y0 + py * larg);
  ctx.quadraticCurveTo(x0 + c * len * 0.6 + px * (larg + k * 0.9), y0 + s * len * 0.6 + py * (larg + k * 0.9), x0 + c * len + px * k, y0 + s * len + py * k);
  ctx.quadraticCurveTo(x0 + c * len * 0.5 + px * (k * 0.2 - larg), y0 + s * len * 0.5 + py * (k * 0.2 - larg), x0 - px * larg, y0 - py * larg);
  ctx.closePath(); ctx.fillStyle = cor; ctx.fill(); if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = 0.9; ctx.stroke(); }
}
function estrela4(x, y, r, cor) {                  // estrelinha de 4 pontas (r = tamanho): usada no corpo, na cauda e na cabeça do Dragão Celestial
  ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(x, y - r * 2.2); ctx.lineTo(x + r * 0.5, y - r * 0.5); ctx.lineTo(x + r * 2.2, y); ctx.lineTo(x + r * 0.5, y + r * 0.5); ctx.lineTo(x, y + r * 2.2); ctx.lineTo(x - r * 0.5, y + r * 0.5); ctx.lineTo(x - r * 2.2, y); ctx.lineTo(x - r * 0.5, y - r * 0.5); ctx.closePath(); ctx.fill();
}
function mecha(x0, y0, ang, len, larg, curv, onda, fase, cor, borda) {   // fio de pelo/luz: faixa afilada que ondula ao vento. Sai de (x0,y0) na direção "ang", vai virando "curv" rad até a ponta e balança "onda" rad. Devolve a ponta [x, y]
  const N = 14, d = len / N, X = [x0], Y = [y0];
  for (let k = 1; k <= N; k++) { const t = k / N, a = ang + curv * t + Math.sin(t * 6.5 + fase + tempo * 1.8) * onda * t; X.push(X[k - 1] + Math.cos(a) * d); Y.push(Y[k - 1] + Math.sin(a) * d); }
  const lado = s => { const L = []; for (let k = 0; k <= N; k++) { const k0 = Math.max(0, k - 1), k1 = Math.min(N, k + 1), tx = X[k1] - X[k0], ty = Y[k1] - Y[k0], l = Math.hypot(tx, ty) || 1, w = (larg * Math.pow(1 - k / N, 0.6) + 0.15) / 2; L.push([X[k] - ty / l * w * s, Y[k] + tx / l * w * s]); } return L; };   // um lado da faixa: o ponto central deslocado pela largura (que afina até a ponta)
  const e = lado(1), r = lado(-1).reverse();
  ctx.beginPath(); e.concat(r).forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.fillStyle = cor; ctx.fill(); if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = 0.6; ctx.stroke(); }
  return [X[N], Y[N]];
}
function jubaCabeca(K) {                           // juba de pelo fluido (fios afilados varridos para trás), auréola, bigodes longos e fios nas bochechas (atrás do crânio; sem chifres)
  const T = tempo, F = jubaFlare;
  ctx.save(); ctx.scale(jubaTam, jubaTam);
  [[10, 9, 60, 7, K.violeta, K.contorno, 0], [9, 8, 50, 5.6, K.lilas, null, 0.5], [8, 7, 40, 4.4, K.luar, null, 0.25], [5, 5, 26, 2.6, K.ouro, null, 0.6]].forEach(([n, r0, len, larg, cor, borda, off], c) => {   // 4 camadas: de trás (azulada) para a frente (branca e dourada)
    for (let i = 0; i < n; i++) {
      const u = (i + off) / (n - 1), a = 1.5 + u * (2 * Math.PI - 3), sg = a < Math.PI ? 1 : -1, dir = Math.PI + (a - Math.PI) * 0.3;   // base no crânio; a direção é puxada para trás
      const L = len * (0.75 + 0.4 * sorteioFixo(i * 3 + c * 17)) * (1 + 0.4 * F);
      mecha(Math.cos(a) * r0, Math.sin(a) * r0 * 0.95, dir, L, larg, -sg * 0.5, 0.9 + 0.2 * F, i * 0.9 + c * 1.7, cor, borda);
    }
  });
  for (let i = 0; i < 12; i++) {                   // miolo da juba: mechas extras bem no centro (atrás da cabeça), para não ficar vazio
    const u = i / 11 - 0.5, a = Math.PI + u * 1.5, L = (34 + 26 * sorteioFixo(i * 5 + 41)) * (1 + 0.4 * F);
    mecha(Math.cos(a) * 6, Math.sin(a) * 6, Math.PI + u * 0.5, L, 5.2 - Math.abs(u) * 2.4, -u * 0.5, 0.9 + 0.2 * F, i * 1.3 + 4, i % 3 ? K.luar : K.lilas, null);
  }
  ctx.globalAlpha = 0.85;
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) mecha(-4, s * (8 + k * 3), Math.PI - s * (0.45 + 0.35 * k), 82 + 12 * k, 1.3, -s * 0.9, 0.6, k * 2 + s, K.lilas, null);   // fios bem longos que flutuam atrás
  ctx.globalAlpha = 1;
  { const R = 30 + 1.5 * Math.sin(T * 1.4) + 6 * F;   // auréola: anel dourado tracejado que gira devagar, com 3 estrelas em órbita
    ctx.save(); ctx.lineCap = "butt"; ctx.setLineDash([4, 5]); ctx.lineDashOffset = -T * 6; ctx.strokeStyle = K.ouro; ctx.globalAlpha = 0.6; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-2, 0, R, 0, 7); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { const a = T * 0.7 + k * 2.094; estrela4(-2 + Math.cos(a) * R, Math.sin(a) * R, 1.5 + 0.6 * Math.sin(T * 3 + k), k ? K.luar : K.ouro); }
    ctx.restore(); }
  ctx.lineCap = "round";
  for (const s of [-1, 1]) {                       // bigodes: dois fios compridos de cada lado que saem do focinho e voltam em curva; estrelinha na ponta do maior
    const [tx, ty] = mecha(19, s * 5, s * 0.55, 66, 1.9, s * 2.5, 0.5, s * 2, K.luar, null);
    mecha(17, s * 3, s * 0.15, 44, 1.5, s * 2, 0.5, s * 5, K.lilas, null);
    mecha(8, s * 11, s * 1.3, 32, 2.2, s * 1.5, 0.4, s * 3, K.luar, null);   // fios nas bochechas, varridos para trás
    estrela4(tx, ty, 1.6 + 0.5 * Math.sin(T * 3 + s), K.ouro);
  }
  ctx.restore();
}
function jubaRosto(K) {                            // sobrancelhas grossas, nariz largo de leão, marca dourada na testa e bochechas peludas
  ctx.lineCap = "round";
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(1, s * 10.5); ctx.quadraticCurveTo(7, s * 14, 13, s * 10); ctx.strokeStyle = K.contorno; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = K.lilas; ctx.lineWidth = 2.2; ctx.stroke(); tufo(10, s * 11, s * 2.1, 10, 2.8, -s * 0.2, K.luar, K.contorno); }
  ctx.fillStyle = K.cabeca; ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(26, 0, 4.8, 5.4, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#3a2a2a"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(27.5, s * 2.2, 1.4, 1, 0, 0, 7); ctx.fill(); }
  const p = 0.5 + 0.5 * Math.sin(tempo * 2.4), g = ctx.createRadialGradient(-2, 0, 0, -2, 0, 9); g.addColorStop(0, `rgba(255,225,130,${0.55 + 0.3 * p})`); g.addColorStop(1, "rgba(255,225,130,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-2, 0, 9, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(-2, 0, 4.6, 0, 7); ctx.clip();         // lua crescente dourada na testa (círculo grande menos um círculo deslocado)
  ctx.beginPath(); ctx.arc(-2, 0, 4.6, 0, 7); ctx.arc(0, 0, 3.6, 0, 7); ctx.fillStyle = K.ouro; ctx.fill("evenodd"); ctx.restore();
  ctx.fillStyle = K.ouro; for (const s of [-1, 1]) for (const [x, y] of [[-9, 6.5], [-4.5, 9.2], [0.5, 10.4]]) { ctx.beginPath(); ctx.arc(x, s * y, 0.9, 0, 7); ctx.fill(); }   // constelaçãozinha de cada lado do crânio
}
function desenharCabeca(h, ang) {                  // crânio, focinho, presas, chifres (ou galhada), olhos e bigodes (tudo desenhado "de lado", depois girado)
  const K = DRAGOES[dragaoSel].cores;
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ang);
  ctx.strokeStyle = K.ouro; ctx.lineWidth = 1.6; ctx.lineCap = "round";
  if (K.juba) { jubaCabeca(K); } else if (K.galhada) {                                 // Dragão de Jade: galhos ramificados e dois bigodes curtos
    ctx.lineWidth = 2.6;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-2, s * 8); ctx.lineTo(-13, s * 14); ctx.lineTo(-26, s * 17); ctx.moveTo(-13, s * 14); ctx.lineTo(-23, s * 8); ctx.moveTo(-19, s * 16); ctx.lineTo(-25, s * 25); ctx.stroke(); }
    ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) { const bal = Math.sin(tempo * 3 + s) * 4; ctx.beginPath(); ctx.moveTo(18, s * 3); ctx.quadraticCurveTo(27, s * (8 + bal), 35, s * (14 + bal)); ctx.stroke(); }
  } else if (K.pedra) {                             // Dragão de Pedra: dois chifres grossos e curvos, sem bigodes
    ctx.fillStyle = K.focinho; ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.6; ctx.lineJoin = "round";
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(3, s * 9); ctx.quadraticCurveTo(-13, s * 21, -28, s * 9); ctx.quadraticCurveTo(-14, s * 13, -7, s * 5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  } else {
    for (const s of [-1, 1]) {                     // bigodes que balançam
      const bal = Math.sin(tempo * 3.2 + s) * 5;
      ctx.beginPath(); ctx.moveTo(16, s * 4); ctx.quadraticCurveTo(28, s * (10 + bal), 40, s * (6 + bal * 1.4)); ctx.stroke();
    }
    ctx.lineWidth = 3.5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-2, s * 8); ctx.quadraticCurveTo(-12, s * 12, -22, s * 8); ctx.stroke(); }   // chifres
  }
  ctx.fillStyle = K.cabeca; ctx.strokeStyle = K.contorno; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(2, 0, 15, 12, 0, 0, 7); ctx.fill(); ctx.stroke();      // crânio
  ctx.beginPath(); ctx.ellipse(16, 0, 11, 7, 0, 0, 7); ctx.fill(); ctx.stroke();      // focinho
  ctx.fillStyle = K.focinho; ctx.beginPath(); ctx.ellipse(14, 0, 8, 3, 0, 0, 7); ctx.fill();
  if (K.pedra) { ctx.fillStyle = K.ouro; ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-3, -3.6); ctx.lineTo(4, 0); ctx.lineTo(-3, 3.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // cristal na testa
  if (K.juba) jubaRosto(K);   // brilho no focinho
  ctx.fillStyle = "#fff";
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(22, s * 3); ctx.lineTo(25, s * 5.5); ctx.lineTo(20, s * 5.5); ctx.fill(); }   // presas
  for (const s of [-1, 1]) {                       // olhos com pupila vertical (fechados = um traço curvo, quando o dragão dorme)
    if (olhosFechados) { ctx.strokeStyle = "#1a0a05"; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(3.6, s * 7); ctx.quadraticCurveTo(7, s * 7 + s * 2.4, 10.4, s * 7); ctx.stroke(); continue; }
    if (K.juba) { ctx.globalAlpha = 0.35; ctx.fillStyle = K.olho; ctx.beginPath(); ctx.arc(7, s * 7, 5.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }   // halo de estrela em volta do olho
    ctx.fillStyle = K.olho; ctx.beginPath(); ctx.ellipse(7, s * 7, 3.4, 2.4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a0a05"; ctx.fillRect(6.4, s * 7 - 2, 1.3, 4);
  }
  ctx.restore();
}
