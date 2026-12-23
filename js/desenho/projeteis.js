// Caçador de Dragão · desenho dos tiros

// ===== EFEITOS DAS ARMAS =====
function faisca(x, y, cor, n, v, t, r) {           // solta n partículas que se espalham e somem
  for (let k = 0; k < n && fx.length < 220; k++) {
    const a = Math.random() * 6.283, s = v * (0.4 + Math.random() * 0.8), tt = t * (0.6 + Math.random() * 0.6);
    fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: tt, t0: tt, r, cor });
  }
}
function desenharBalaTinta(b) {                    // armas de tinta: visual leve (um fio de rastro dourado e a gota com borda fina)
  const A = b.arma, rs = b.rastro, r = A.estilo === "traco" ? 5 : A.estilo === "respingo" ? 2.2 : 3.2, esc = A.estilo === "traco" ? (b.larg || 5) / 5 : 1;   // esc: o Traço Eterno é gigante
  ctx.strokeStyle = "#d9a93a"; ctx.lineWidth = 1; ctx.lineCap = "round";
  for (let k = Math.max(1, rs.length - 3); k < rs.length; k++) {   // só os 3 últimos trechos do rastro, sumindo para trás
    ctx.globalAlpha = 0.35 * (1 - (rs.length - 1 - k) / 3);
    ctx.beginPath(); ctx.moveTo(rs[k - 1].x, rs[k - 1].y); ctx.lineTo(rs[k].x, rs[k].y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (supDe(A)) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.3; ctx.fillStyle = "#ffd34a"; ctx.beginPath(); ctx.arc(b.x, b.y, r * esc * 4.4, 0, 7); ctx.fill(); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }   // Forma Suprema: brilho dourado
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx)); if (esc !== 1) ctx.scale(esc, esc);
  ctx.fillStyle = "#0b0b0e"; ctx.strokeStyle = "#d9a93a"; ctx.lineWidth = 1; ctx.beginPath();
  if (A.estilo === "traco") { ctx.moveTo(2, -9); ctx.quadraticCurveTo(11, 0, 2, 9); ctx.quadraticCurveTo(5, 0, 2, -9); }   // lua de pincelada
  else { ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-r, r * 0.7, -r * 2.2, 0); ctx.quadraticCurveTo(-r, -r * 0.7, 0, -r); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore(); ctx.lineCap = "butt";
}
function desenharBalaSol(b) {                     // armas do Espírito da Rainha do Sol: núcleo claro, halo dourado e rastro de luz
  const A = b.arma, rs = b.rastro, est = A.estilo, r = est === "corona" ? (b.larg || 6) * 1.15 : est === "fagulha" ? 2.6 : 3.6;
  ctx.lineCap = "round"; ctx.strokeStyle = "#ffb52e";
  for (let k = 1; k < rs.length; k++) {
    ctx.globalAlpha = 0.5 * k / rs.length; ctx.lineWidth = Math.max(0.8, r * 1.3 * k / rs.length);
    ctx.beginPath(); ctx.moveTo(rs[k - 1].x, rs[k - 1].y); ctx.lineTo(rs[k].x, rs[k].y); ctx.stroke();
  }
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35; ctx.fillStyle = "#ff9d1c";
  ctx.beginPath(); ctx.arc(b.x, b.y, r * 3.2, 0, 7); ctx.fill();
  if (supDe(A)) { ctx.globalAlpha = 0.3; ctx.fillStyle = "#ffd34a"; ctx.beginPath(); ctx.arc(b.x, b.y, r * 4.4, 0, 7); ctx.fill(); }   // Forma Suprema: brilho dourado
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(b.x, b.y);
  if (est === "corona") {                          // disco solar: anel de luz girando, com raios curtos e núcleo claro
    ctx.rotate(b.giro * 0.25);
    ctx.strokeStyle = "#ffd34a"; ctx.lineWidth = Math.max(1.6, r * 0.35); ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = "#ffb52e"; ctx.beginPath();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); }
    ctx.stroke(); ctx.fillStyle = "#fff6d0"; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, 7); ctx.fill();
  } else {                                         // gota de luz com a ponta fina para trás
    ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.fillStyle = "#fff2b8"; ctx.strokeStyle = "#ffb52e"; ctx.lineWidth = 1; ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-r, r * 0.7, -r * 2.6, 0); ctx.quadraticCurveTo(-r, -r * 0.7, 0, -r);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore(); ctx.lineCap = "butt";
}
function desenharBala(b) {                         // cada arma tem o seu formato; todas têm rastro e brilho
  if (["tinta", "respingo", "traco"].includes(b.arma.estilo)) { desenharBalaTinta(b); return; }
  if (["centelha", "fagulha", "corona"].includes(b.arma.estilo)) { desenharBalaSol(b); return; }
  const A = b.arma, c = corDe(A), r = b.larg || A.larg || 3, ang = Math.atan2(b.vy, b.vx), rs = b.rastro;
  ctx.lineCap = "round"; ctx.strokeStyle = c;
  for (let k = 1; k < rs.length; k++) {            // rastro: linha que vai afinando e sumindo atrás da bala
    ctx.globalAlpha = 0.55 * k / rs.length; ctx.lineWidth = Math.max(0.8, r * 1.5 * k / rs.length);
    ctx.beginPath(); ctx.moveTo(rs[k - 1].x, rs[k - 1].y); ctx.lineTo(rs[k].x, rs[k].y); ctx.stroke();
  }
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.4; ctx.fillStyle = c;   // brilho em volta
  ctx.beginPath(); ctx.arc(b.x, b.y, r * 3.2, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  if (supDe(A)) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.3; ctx.fillStyle = "#ffd34a"; ctx.beginPath(); ctx.arc(b.x, b.y, r * 4.4, 0, 7); ctx.fill(); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }   // Forma Suprema: brilho dourado
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(ang);
  { const esc = r / (A.larg || 3); if (esc !== 1) ctx.scale(esc, esc); }   // tiro maior (Machado do Carrasco, Colosso)
  const e = A.estilo; ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineWidth = 2;
  if (e === "flecha" || e === "flechadiv") { ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(4, 0); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(3, -3); ctx.lineTo(3, 3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-12, -3); ctx.moveTo(-9, 0); ctx.lineTo(-12, 3); ctx.stroke(); }
  else if (e === "machado") { ctx.rotate(b.giro); ctx.strokeStyle = "#8a6a3a"; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(3, 0); ctx.stroke(); ctx.fillStyle = "#e8e8f0"; ctx.beginPath(); ctx.moveTo(1, -2); ctx.lineTo(9, -8); ctx.quadraticCurveTo(13, 0, 9, 8); ctx.lineTo(1, 2); ctx.fill(); }
  else if (e === "adaga") { ctx.rotate(b.giro); ctx.fillStyle = "#e8e8f0"; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-2, -2.5); ctx.lineTo(-2, 2.5); ctx.fill(); ctx.fillStyle = "#e8b23a"; ctx.fillRect(-4, -3, 2, 6); }
  else if (e === "pedra") { ctx.fillStyle = "#9a9a9a"; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = "#c8c8c8"; ctx.beginPath(); ctx.arc(-1, -1, 1.3, 0, 7); ctx.fill(); }
  else if (e === "lanca") { ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(6, 0); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(5, -3.5); ctx.lineTo(5, 3.5); ctx.fill(); }
  else if (e === "virote") { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(6, 0); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(5, -4); ctx.lineTo(5, 4); ctx.fill(); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-14, -4); ctx.moveTo(-10, 0); ctx.lineTo(-14, 4); ctx.stroke(); }
  else if (e === "bola" || e === "chama") { const f = 1 + 0.25 * Math.sin(b.giro * 2); ctx.fillStyle = "#ff7a1a"; ctx.beginPath(); ctx.arc(0, 0, (e === "bola" ? 6 : 4) * f, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe08a"; ctx.beginPath(); ctx.arc(0, 0, (e === "bola" ? 3 : 2) * f, 0, 7); ctx.fill(); }
  else if (e === "raio") { ctx.strokeStyle = "#dff8ff"; ctx.beginPath(); ctx.moveTo(-18, 0); for (let k = 1; k <= 5; k++) ctx.lineTo(-18 + k * 6, Math.sin(b.giro * 3 + k * 2.1) * 4); ctx.stroke(); }
  else if (e === "lamina") { ctx.fillStyle = "#fff0b8"; ctx.beginPath(); ctx.arc(0, 0, 13, -1.15, 1.15); ctx.arc(-7, 0, 11, 0.95, -0.95, true); ctx.fill(); }
  else if (e === "meteoro") { ctx.fillStyle = "#ff6a2a"; ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(-16, 0); ctx.lineTo(-2, 4); ctx.fill(); ctx.fillStyle = "#6b2a14"; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.fill(); ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.arc(1.5, -1.5, 2, 0, 7); ctx.fill(); }
  else if (e === "chakram") { ctx.rotate(b.giro); ctx.strokeStyle = "#f4c45b"; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.stroke();
    ctx.fillStyle = "#fff1a6"; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a + 0.2) * 14, Math.sin(a + 0.2) * 14); ctx.lineTo(Math.cos(a + 0.4) * 8, Math.sin(a + 0.4) * 8); ctx.fill(); } }
  else if (e === "espirito") { const f = 1 + 0.2 * Math.sin(b.giro * 1.5); ctx.fillStyle = "#8fe3ff"; ctx.beginPath(); ctx.arc(0, 0, 5.5 * f, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(1, 0, 2.6, 0, 7); ctx.fill(); }
  else if (e === "bumerangue") { ctx.rotate(b.giro * 0.9); ctx.strokeStyle = "#c8873f"; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(-9, -7); ctx.quadraticCurveTo(0, 9, 11, -4); ctx.stroke(); ctx.strokeStyle = "#f0c27a"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-8, -7); ctx.quadraticCurveTo(0, 7, 10, -4); ctx.stroke(); }
  else if (e === "dardo") { ctx.lineWidth = 1.6; ctx.strokeStyle = "#7d6a3a"; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(4, 0); ctx.stroke(); ctx.fillStyle = "#b6ff5a"; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(3, -3); ctx.lineTo(3, 3); ctx.fill(); ctx.strokeStyle = "#8be04a"; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-12, -3); ctx.moveTo(-9, 0); ctx.lineTo(-12, 3); ctx.stroke(); }
  else if (e === "gelo") { ctx.lineWidth = 2.2; ctx.strokeStyle = "#cfefff"; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(5, 0); ctx.stroke(); ctx.fillStyle = "#9fe3ff"; ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(5, -4); ctx.lineTo(7, 0); ctx.lineTo(5, 4); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(6, -1.5); ctx.lineTo(6, 1.5); ctx.fill(); }
  else if (e === "buraco") { ctx.fillStyle = "#07030d"; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.strokeStyle = "#c9a6ff"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, 5, b.giro, b.giro + 4); ctx.stroke(); }
  else if (e === "nuvem") { const f = 1 + 0.2 * Math.sin(b.giro); ctx.fillStyle = "#9bd83a"; ctx.beginPath(); ctx.arc(0, 0, 4.5 * f, 0, 7); ctx.fill(); ctx.fillStyle = "#d5f58a"; ctx.beginPath(); ctx.arc(-1.5, -1.5, 1.8, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.lineCap = "butt";
}
