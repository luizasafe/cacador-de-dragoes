// Caçador de Dragão · desenho dos heróis
// ===== HERÓI DE TINTA =====
// Corpo: um traço de pincel em "S" (polígono de largura variável) que balança devagar, com borda dourada.
// O pincel gira com a mira e é a arma (a bala sai da ponta). Faíscas douradas flutuam em volta.
function desenharSelo() {                           // mancha de tinta / terra queimada embaixo do herói; o tom acompanha o dragão escolhido
  const fogo = DRAGOES[dragaoSel].id === "fogo";
  ctx.save(); ctx.lineJoin = "round"; ctx.beginPath();
  for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, r = 33 + 3.5 * sorteioFixo(k % 24 + 300), x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }   // borda irregular, como uma mancha
  ctx.closePath(); ctx.fillStyle = fogo ? "#0a0605" : "#050708"; ctx.fill();
  ctx.strokeStyle = fogo ? "rgba(200,70,20,.30)" : DRAGOES[dragaoSel].id === "branco" ? "rgba(215,185,255,.32)" : "rgba(150,180,190,.26)"; ctx.lineWidth = 2; ctx.stroke();   // contorno com a cor do cenário
  ctx.strokeStyle = "rgba(232,178,58,.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(CX, CY, 26, 0, 7); ctx.stroke();   // anel dourado, como o herói
  ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39; ctx.moveTo(CX + Math.cos(a) * 28, CY + Math.sin(a) * 28); ctx.lineTo(CX + Math.cos(a) * 31, CY + Math.sin(a) * 31); }
  ctx.stroke(); ctx.restore();
}
function desenharHeroi() { HEROIS[heroiSel].desenhar(); }   // desenha o herói escolhido (o desenho de cada um fica na sua própria função)
function desenharHeroiTinta() {
  const N = 24, esq = [], dir = [], ph = tempo * 1.4;
  // linha central do traço: vai de cima para baixo balançando de lado (forma de S)
  const centro = t => ({ x: CX + 7 * Math.sin(t * 6.9 + ph) * (0.4 + 0.6 * Math.sin(Math.PI * t)), y: CY - 17 + 32 * t });
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = centro(t), c2 = centro(Math.min(1, t + 0.02)), c1 = centro(Math.max(0, t - 0.02));
    const tx = c2.x - c1.x, ty = c2.y - c1.y, len = Math.hypot(tx, ty) || 1;
    const w = 1.2 + 8 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.9);   // fino nas pontas, grosso no meio
    esq.push({ x: c.x - ty / len * w / 2, y: c.y + tx / len * w / 2 });             // lado esquerdo e direito da linha
    dir.push({ x: c.x + ty / len * w / 2, y: c.y - tx / len * w / 2 });
  }
  ctx.beginPath(); ctx.moveTo(esq[0].x, esq[0].y);
  for (const q of esq) ctx.lineTo(q.x, q.y);
  for (let i = N; i >= 0; i--) ctx.lineTo(dir[i].x, dir[i].y);
  ctx.closePath(); ctx.fillStyle = "#0b0b0e"; ctx.fill();
  ctx.strokeStyle = "rgba(217,169,58,.85)"; ctx.lineWidth = 1.2; ctx.lineJoin = "round"; ctx.stroke();
  const c0 = centro(0.04);                                                           // cabeça: uma gota de tinta
  ctx.fillStyle = "#0b0b0e"; ctx.beginPath(); ctx.arc(c0.x, c0.y - 2, 5.5, 0, 7); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(CX, CY); ctx.rotate(mira);                               // pincel: cabo, virola dourada e ponta de tinta
  ctx.strokeStyle = "#4a2f1a"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(13, 0); ctx.stroke();
  ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(18, 0); ctx.stroke();
  ctx.fillStyle = "#0b0b0e"; ctx.beginPath(); ctx.moveTo(18, -3); ctx.quadraticCurveTo(25, -2.5, 29, 0); ctx.quadraticCurveTo(25, 2.5, 18, 3); ctx.closePath(); ctx.fill();
  ctx.restore(); ctx.lineCap = "butt";
  for (let k = 0; k < 3; k++) {                                                        // pingos de tinta: saem do corpo, flutuam um instante e voltam
    const c = tempo / 2.6 + k / 3, n = Math.floor(c), t = c - n;                     // t: 0 = saindo, 0.5 = longe, 1 = reabsorvido
    const a = n * 2.399 + k * 2.1, r = 4 + 18 * Math.sin(Math.PI * t);               // a cada volta o pingo sai para uma direção nova
    ctx.fillStyle = "#0b0b0e"; ctx.strokeStyle = "rgba(217,169,58,.85)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(CX + Math.cos(a) * r, CY + (k - 1) * 5 + Math.sin(a) * r, 0.5 + 2.4 * Math.pow(Math.sin(Math.PI * t), 0.6), 0, 7); ctx.fill(); ctx.stroke();
  }
  for (let k = 0; k < 6; k++) {                                                      // faíscas douradas
    const a = k * 1.05 + tempo * 0.5, r = 22 + 4 * Math.sin(tempo * 2 + k);
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(tempo * 3 + k * 2);
    ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.arc(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 1.4, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ===== PINCEL: ensō e traço em folha (usados pela Rainha do Sol) =====
function desenharEnso(cx, cy, R, wMax, a0, varrer, cor) {   // ensō: o círculo de um traço só do pincel zen. O pincel pousa fino, engrossa e vai afinando até sumir (pincel seco), e fica uma abertura
  const N = 30, fora = [], dentro = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = a0 + u * varrer, w = wMax * (0.3 + 0.7 * Math.min(1, u * 6)) * (1 - 0.88 * u * u);   // largura do traço neste ponto
    fora.push([cx + Math.cos(a) * (R + w / 2), cy + Math.sin(a) * (R + w / 2)]); dentro.push([cx + Math.cos(a) * (R - w / 2), cy + Math.sin(a) * (R - w / 2)]);
  }
  ctx.beginPath(); fora.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  for (let i = N; i >= 0; i--) ctx.lineTo(dentro[i][0], dentro[i][1]);
  ctx.closePath(); ctx.fillStyle = cor; ctx.fill();
}
function fitaPincel(x0, y0, cx, cy, x1, y1, w, fill, cor, lw) {   // traço em forma de folha: largo no meio, fino nas pontas (um toque de pincel)
  const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy) || 1, nx = -dy / n * w, ny = dx / n * w;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx + nx, cy + ny, x1, y1); ctx.quadraticCurveTo(cx - nx, cy - ny, x0, y0); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = cor; ctx.lineWidth = lw; ctx.stroke();
}
// ===== HERÓI DA RAINHA DO SOL =====
// Uma rainha feita de pinceladas, no mesmo mundo do Espírito da Tinta: tinta negra com contorno de ouro. Sem rosto nem braços. O "sol" dela é um ensō de ouro atrás da cabeça (um halo de pincel). O manto é um traço largo em forma de sino, dois véus balançam como pinceladas soltas, a coroa flutua com 3 pontas e um carimbo carmesim marca o peito. O cetro aponta para a mira; o tiro sai da ponta dele, a 28 px do centro.
function desenharHeroiSol() {
  const t = tempo, sw = Math.sin(t * 1.8), ouro = "#ffcf4a", ouroC = "#fff0b0", tinta = "#0b0b0e", rubi = "#c4162a", hx = CX, hy = CY - 9;
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.globalCompositeOperation = "lighter";                                          // brilho suave em volta
  const halo = ctx.createRadialGradient(CX, CY, 3, CX, CY, 30);
  halo.addColorStop(0, "rgba(255,215,120,.28)"); halo.addColorStop(1, "rgba(255,170,40,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(CX, CY, 30, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  desenharEnso(hx, hy - 3, 15, 3.4, t * 0.6, 5.4, ouro);                             // ensō atrás da cabeça, girando devagar
  for (const l of [-1, 1]) fitaPincel(CX + l * 4, CY - 3, CX + l * (15 + 3 * sw), CY + 3, CX + l * 14 + 5 * sw, CY + 21, 2.6, tinta, ouro, 0.9);   // véus: pinceladas soltas que balançam
  ctx.beginPath(); ctx.moveTo(CX - 3, CY - 4);                                        // manto: um traço largo de pincel em forma de sino, com barra ondulada
  ctx.quadraticCurveTo(CX - 6, CY + 7, CX - 13 - 1.5 * sw, CY + 19); ctx.quadraticCurveTo(CX - 6, CY + 23, CX, CY + 20 + 0.8 * sw);
  ctx.quadraticCurveTo(CX + 6, CY + 16.5, CX + 13 - 1.5 * sw, CY + 19); ctx.quadraticCurveTo(CX + 6, CY + 7, CX + 3, CY - 4); ctx.closePath();
  ctx.fillStyle = tinta; ctx.fill(); ctx.strokeStyle = ouro; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = "rgba(255,207,74,.5)"; ctx.lineWidth = 0.8;                       // fios de ouro no manto: marcas do pincel seco
  for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(CX + k * 2.5, CY - 1); ctx.quadraticCurveTo(CX + k * 5, CY + 8, CX + k * 8 - 1.5 * sw * Math.abs(k), CY + 17); ctx.stroke(); }
  ctx.save(); ctx.translate(CX, CY + 4); ctx.rotate(0.12); ctx.fillStyle = rubi; ctx.fillRect(-1.9, -1.9, 3.8, 3.8); ctx.restore();   // carimbo carmesim no peito
  ctx.beginPath(); ctx.arc(hx, hy, 4.3, 0, 7); ctx.fillStyle = tinta; ctx.fill(); ctx.strokeStyle = ouro; ctx.lineWidth = 1.1; ctx.stroke();   // cabeça: uma gota de tinta, sem rosto
  const cy = hy - 8 + 0.8 * Math.sin(t * 2);                                          // coroa flutuando: 3 pontas de pincel e uma base de ouro
  for (const [dx, h] of [[-3.6, 4], [0, 6.5], [3.6, 4]]) { ctx.beginPath(); ctx.moveTo(hx + dx - 1.7, cy + 2); ctx.lineTo(hx + dx, cy + 2 - h); ctx.lineTo(hx + dx + 1.7, cy + 2); ctx.closePath(); ctx.fillStyle = tinta; ctx.fill(); ctx.strokeStyle = ouro; ctx.lineWidth = 0.9; ctx.stroke(); }
  ctx.strokeStyle = ouro; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(hx - 5.2, cy + 2.6); ctx.lineTo(hx + 5.2, cy + 2.6); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.translate(CX, CY); ctx.rotate(mira); ctx.lineCap = "round";        // cetro: um fio de ouro que aponta para a mira, com um mini ensō na ponta
  ctx.strokeStyle = "rgba(40,15,0,.9)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(24, 0); ctx.stroke();
  ctx.strokeStyle = ouro; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(24, 0); ctx.stroke();
  ctx.globalCompositeOperation = "lighter"; const orb = ctx.createRadialGradient(28, 0, 0.5, 28, 0, 7);
  orb.addColorStop(0, "rgba(255,255,255,.9)"); orb.addColorStop(1, "rgba(255,170,40,0)");
  ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(28, 0, 7, 0, 7); ctx.fill(); ctx.globalCompositeOperation = "source-over";
  ctx.beginPath(); ctx.arc(27, 0, 2.8, 0, 7); ctx.strokeStyle = ouroC; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = "#fff8d8"; ctx.beginPath(); ctx.arc(27, 0, 1.1, 0, 7); ctx.fill();
  ctx.restore();
  for (let k = 0; k < 4; k++) {                                                        // fagulhas de ouro: saem da barra do manto, sobem e se apagam
    const c = t / 2.4 + k / 4, n = Math.floor(c), u = c - n, x = CX + Math.sin(k * 12.98 + n * 7.23) * 10;
    ctx.globalAlpha = 0.9 * (1 - u); ctx.fillStyle = ouroC; ctx.beginPath(); ctx.arc(x, CY + 18 - 26 * u, 0.6 + 1.1 * (1 - u), 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// Retrato grande da Rainha do Sol (aba HERÓIS): a mesma rainha de pinceladas em tamanho grande. Ensō de ouro como halo, manto de tinta com fios de ouro, três pinceladas de cada lado como véus (a do meio em carmesim), coroa de 5 pontas flutuando, carimbo carmesim no peito, e um cetro com mini ensō. O centro fica em (CX, 218).
function desenharRetratoSol() {
  const t = tempo, sw = Math.sin(t * 1.4), ouro = "#ffcf4a", ouroC = "#fff0b0", tinta = "#0b0b0e", rubi = "#c4162a", borda = "rgba(40,15,0,.95)";
  const traco = (cor, l) => { ctx.strokeStyle = cor; ctx.lineWidth = l; ctx.stroke(); };
  ctx.save(); ctx.translate(CX, 218); ctx.lineJoin = "round"; ctx.lineCap = "round";
  // fundo: disco escuro, mandala de raios girando e joias no aro
  const fundo = ctx.createRadialGradient(0, -20, 5, 0, 0, 84); fundo.addColorStop(0, "#4d2c0e"); fundo.addColorStop(0.55, "#1a0f07"); fundo.addColorStop(1, "#0a0604");
  ctx.beginPath(); ctx.arc(0, 0, 84, 0, 7); ctx.fillStyle = fundo; ctx.fill(); traco(ouro, 2.5);
  ctx.beginPath(); ctx.arc(0, 0, 79, 0, 7); traco("rgba(255,207,74,.4)", 1);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.clip(); ctx.rotate(t * 0.12);
  for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - 0.05) * 90, Math.sin(a - 0.05) * 90); ctx.lineTo(Math.cos(a + 0.05) * 90, Math.sin(a + 0.05) * 90); ctx.closePath(); ctx.fillStyle = "rgba(255,190,70,.09)"; ctx.fill(); }
  ctx.restore();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ctx.beginPath(); ctx.arc(Math.cos(a) * 82, Math.sin(a) * 82, 2.3, 0, 7); ctx.fillStyle = k % 3 ? ouro : rubi; ctx.fill(); }
  // o ensō: círculo de um traço só atrás da cabeça, girando devagar, com brilho
  ctx.save(); ctx.shadowColor = "#ffb52e"; ctx.shadowBlur = 12; desenharEnso(0, -36, 44, 9, t * 0.35, 5.5, ouro); ctx.restore();
  // véus: três pinceladas de cada lado, soltas do ombro (a do meio é carmesim)
  for (const l of [-1, 1]) [[66, -40, 36, -52, 8, tinta], [76, -2, 44, -16, 9, rubi], [66, 40, 38, 22, 8, tinta]].forEach(([x1, y1, cx, cy, w, cor], i) => fitaPincel(l * 10, -22, l * cx, cy, l * x1 + l * sw * (3 + i), y1, w, cor, ouro, 1.4));
  // manto: um traço largo de pincel em forma de sino, com barra ondulada e fios de ouro
  ctx.beginPath(); ctx.moveTo(-8, -26); ctx.bezierCurveTo(-14, -6, -20, 20, -34 + sw * 2, 72); ctx.quadraticCurveTo(-18, 86, sw, 76); ctx.quadraticCurveTo(18, 66, 34 + sw * 2, 72); ctx.bezierCurveTo(20, 20, 14, -6, 8, -26); ctx.closePath();
  const man = ctx.createLinearGradient(0, -26, 0, 80); man.addColorStop(0, "#16110c"); man.addColorStop(1, "#050506");
  ctx.fillStyle = man; ctx.fill(); traco(ouro, 2);
  for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 2.5, -22); ctx.bezierCurveTo(k * 5, 0, k * 9, 30, k * 13 + sw * 1.5 * (k !== 0), 70); traco("rgba(255,207,74," + (0.55 - Math.abs(k) * 0.1) + ")", 1); }
  ctx.save(); ctx.translate(0, 6); ctx.rotate(0.1); ctx.fillStyle = rubi; ctx.fillRect(-5, -5, 10, 10); traco(ouroC, 1);   // carimbo carmesim no peito
  ctx.beginPath(); ctx.moveTo(-2.2, -2.2); ctx.lineTo(2.2, -2.2); ctx.moveTo(0, -2.2); ctx.lineTo(0, 2.6); ctx.moveTo(-2.2, 2.6); ctx.lineTo(2.2, 2.6); traco(ouroC, 1); ctx.restore();
  // cabeça: gota de tinta sem rosto
  ctx.beginPath(); ctx.ellipse(0, -38, 8.5, 10.5, 0, 0, 7); ctx.fillStyle = tinta; ctx.fill(); traco(ouro, 1.8);
  // coroa flutuando: 5 pontas de pincel, as do meio mais altas, base de ouro e uma joia em cada ponta
  const cy = -58 + 1.5 * Math.sin(t * 2);
  [[-12, 9], [-6, 14], [0, 19], [6, 14], [12, 9]].forEach(([dx, h], i) => {
    ctx.beginPath(); ctx.moveTo(dx - 2.8, cy + 3); ctx.lineTo(dx, cy + 3 - h); ctx.lineTo(dx + 2.8, cy + 3); ctx.closePath(); ctx.fillStyle = tinta; ctx.fill(); traco(ouro, 1.5);
    ctx.beginPath(); ctx.arc(dx, cy + 3 - h - 2.4, i === 2 ? 2.6 : 1.7, 0, 7); ctx.fillStyle = i === 2 ? rubi : ouroC; ctx.fill(); traco(i === 2 ? ouroC : borda, 0.8);
  });
  ctx.beginPath(); ctx.moveTo(-15, cy + 3.8); ctx.lineTo(15, cy + 3.8); traco(ouro, 2.4);
  // cetro flutuando à direita: fio de ouro com anéis e um mini ensō fechado, brilhando, na ponta
  const ty = 3 * Math.sin(t * 1.6);
  fitaPincel(50, -42 + ty, 51, 12 + ty, 50, 68 + ty, 2.4, ouro, borda, 0.8);
  for (const y of [-4, 16, 38]) { ctx.beginPath(); ctx.ellipse(50, y + ty, 5, 1.8, 0, 0, 7); traco(ouroC, 1.5); }
  ctx.globalCompositeOperation = "lighter"; const eo = ctx.createRadialGradient(50, -52 + ty, 1, 50, -52 + ty, 15 + 2 * Math.sin(t * 3)); eo.addColorStop(0, "rgba(255,255,255,.9)"); eo.addColorStop(0.4, "rgba(255,210,90,.5)"); eo.addColorStop(1, "rgba(255,150,30,0)");
  ctx.fillStyle = eo; ctx.beginPath(); ctx.arc(50, -52 + ty, 16, 0, 7); ctx.fill(); ctx.globalCompositeOperation = "source-over";
  ctx.beginPath(); ctx.arc(50, -52 + ty, 7, 0, 7); traco(ouroC, 2); ctx.beginPath(); ctx.arc(50, -52 + ty, 2.2, 0, 7); ctx.fillStyle = "#fff"; ctx.fill();
  // fagulhas de ouro subindo e gotas de tinta flutuando
  for (let k = 0; k < 12; k++) { const c = t / 3 + k / 12, n = Math.floor(c), u = c - n, x = Math.sin(k * 12.98 + n * 7.23) * 44; ctx.globalAlpha = 0.85 * Math.sin(Math.PI * u); ctx.fillStyle = ouroC; ctx.beginPath(); ctx.arc(x, 68 - u * 136, 1.3, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.restore();
}
function desenharSeloSol() {                       // selo do Espírito da Rainha do Sol: disco escuro com anel dourado e uma flor de lótus de 8 pétalas gravada
  ctx.save(); ctx.lineJoin = "round";
  ctx.beginPath(); ctx.arc(CX, CY, 33, 0, 7); ctx.fillStyle = "#0a0705"; ctx.fill();
  ctx.strokeStyle = "rgba(255,190,70,.38)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(255,200,90,.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(CX, CY, 26, 0, 7); ctx.stroke();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; ctx.beginPath(); ctx.moveTo(CX + Math.cos(a) * 26, CY + Math.sin(a) * 26); ctx.quadraticCurveTo(CX + Math.cos(a - 0.2) * 29, CY + Math.sin(a - 0.2) * 29, CX + Math.cos(a) * 32, CY + Math.sin(a) * 32); ctx.quadraticCurveTo(CX + Math.cos(a + 0.2) * 29, CY + Math.sin(a + 0.2) * 29, CX + Math.cos(a) * 26, CY + Math.sin(a) * 26); ctx.stroke(); }   // pétalas
  ctx.restore();
}
