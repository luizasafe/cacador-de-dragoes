// Caçador de Dragão · desenho das armas especiais

// Desenho dos efeitos das armas novas (chamado em desenhar(), por cima do dragão e embaixo dos tiros)
function desenharArmasNovas() {
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const p of partes) {                         // marcas nas partes: veneno (verde), queimadura (laranja) e gelo (azul)
    if (!p.viva || !(p.venT > 0 || p.geloT > 0 || p.queT > 0) || !dentroTela(p)) continue;
    ctx.globalAlpha = 0.3 + 0.12 * Math.sin(tempo * 8 + p.i); ctx.fillStyle = p.venT > 0 ? "#8be04a" : p.queT > 0 ? "#ff9a3d" : "#9fe3ff";
    ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const n of nuvens) {                         // nuvem tóxica: bolhas verdes e roxas que giram
    const a = Math.min(1, n.t / 0.8, (n.t0 - n.t) / 0.3 + 0.15);
    for (let k = 0; k < 7; k++) {
      const ang = n.seed + k * 0.9 + tempo * 0.35 * (k % 2 ? 1 : -1), rr = n.r * (0.42 + 0.1 * Math.sin(tempo * 2 + k));
      ctx.globalAlpha = 0.2 * a; ctx.fillStyle = k % 3 === 0 ? "#6a3fa0" : "#8fd13a";
      ctx.beginPath(); ctx.arc(n.x + Math.cos(ang) * n.r * 0.45, n.y + Math.sin(ang) * n.r * 0.45, rr, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 0.3 * a; ctx.strokeStyle = "#b4e04a"; ctx.lineWidth = 1.2; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(n.x, n.y, n.r, tempo * 0.4, tempo * 0.4 + 6.283); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  for (const m of minas) {                          // minas: bolinha preta com espinhos dourados e uma luz que pisca
    ctx.fillStyle = "#0b0b0e"; ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, 7); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; ctx.beginPath(); ctx.moveTo(m.x + Math.cos(a) * 6, m.y + Math.sin(a) * 6); ctx.lineTo(m.x + Math.cos(a) * 9.5, m.y + Math.sin(a) * 9.5); ctx.stroke(); }
    ctx.globalAlpha = m.t < 0.4 ? 1 : (Math.sin(tempo * 7 + m.x) > 0.6 ? 1 : 0.25); ctx.fillStyle = "#ff5a3c"; ctx.beginPath(); ctx.arc(m.x, m.y, 2, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  for (const h of buracos) {                        // buraco negro: halo roxo, anéis girando e núcleo preto
    const prog = h.t / h.dur, r = 6 + 12 * Math.min(1, h.t * 3), halo = h.R * (0.35 + 0.65 * prog);
    const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, halo); g.addColorStop(0, "rgba(120,60,200,.35)"); g.addColorStop(1, "rgba(120,60,200,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, halo, 0, 7); ctx.fill();
    for (let k = 0; k < 4; k++) {
      ctx.globalAlpha = 0.85 - 0.18 * k; ctx.strokeStyle = k % 2 ? "#e6d2ff" : "#b377ff"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(h.x, h.y, r + 4 + k * 5 * (1 - 0.3 * prog), tempo * 5 + k * 1.6, tempo * 5 + k * 1.6 + 1.9); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = "#05020a"; ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.globalAlpha = 0.5 + 0.5 * prog; ctx.stroke(); ctx.globalAlpha = 1;
  }
  for (const o of ondasChoque) {                    // onda de choque: anel de tinta com borda dourada
    if (o.espera > 0) continue;
    const a = Math.max(0, 1 - o.r / 430), gr = o.big ? 1.8 : 1;
    ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = "#0b0b0e"; ctx.lineWidth = (16 * a + 4) * gr; ctx.beginPath(); ctx.arc(CX, CY, Math.max(1, o.r - 6), 0, 7); ctx.stroke();
    ctx.globalAlpha = a; ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = (6 * a + 1.5) * gr; ctx.beginPath(); ctx.arc(CX, CY, o.r, 0, 7); ctx.stroke();
    ctx.globalAlpha = a * 0.8; ctx.strokeStyle = "#fff6d6"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(CX, CY, o.r + 2, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const f of fenixes) {                        // fênix: rastro de brasas e o pássaro de fogo
    ctx.globalCompositeOperation = "lighter";
    for (const q of f.trilha) { const k = q.t / (f.tt || 1.5); ctx.globalAlpha = 0.55 * k; ctx.fillStyle = `rgb(255,${Math.floor(90 + 110 * k)},40)`; ctx.beginPath(); ctx.arc(q.x, q.y, 3 + 6 * k, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    if (f.t >= f.dur) continue;
    const asa = Math.sin(tempo * 20) * 0.6;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang + Math.PI / 2 + 0.25);
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.5; ctx.fillStyle = "#ff8a2a"; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.fillStyle = "#ff7a1a"; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-22, -4); ctx.lineTo(-17, 0); ctx.lineTo(-22, 4); ctx.closePath(); ctx.fill();
    for (const lado of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(3, 0); ctx.quadraticCurveTo(-5, lado * (10 + asa * 8), -17, lado * (22 + asa * 10)); ctx.quadraticCurveTo(-8, lado * 5, -9, 0); ctx.closePath();
      ctx.fillStyle = "#e94b28"; ctx.fill(); ctx.strokeStyle = "#ffb52e"; ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.fillStyle = "#ffb52e"; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffe36a"; ctx.beginPath(); ctx.arc(8, 0, 3.6, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(10.5, -1.6); ctx.lineTo(15, 0); ctx.lineTo(10.5, 1.6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  for (const o of pinceladas) {                     // pincelada divina: traço preto com borda dourada que vai aparecendo e depois some
    const prog = Math.min(1, o.t / 0.18), nPts = Math.max(2, Math.floor(prog * (o.pts.length - 1)) + 1), fade = o.t > o.dur - 0.45 ? Math.max(0, (o.dur - o.t) / 0.45) : 1;
    for (const [extra, cor, al] of [[5, "#e8b23a", 0.9], [0, "#0b0b0e", 1]]) {
      ctx.strokeStyle = cor; ctx.globalAlpha = al * fade;
      for (let k = 1; k < nPts; k++) {
        const u = k / (o.pts.length - 1);
        ctx.lineWidth = o.larg * (0.2 + 0.8 * Math.pow(Math.sin(Math.PI * u), 0.7)) + extra;   // fino nas pontas, grosso no meio
        ctx.beginPath(); ctx.moveTo(o.pts[k - 1].x, o.pts[k - 1].y); ctx.lineTo(o.pts[k].x, o.pts[k].y); ctx.stroke();
      }
    }
    if (o.fica && o.t > 0.9) {                                                          // tinta dourada que fica: brilho pulsando
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = "#ffcf55"; ctx.globalAlpha = (0.16 + 0.1 * Math.sin(tempo * 9)) * fade; ctx.lineWidth = o.larg * 0.9; ctx.lineCap = "round";
      ctx.beginPath(); o.pts.forEach((q, k) => k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke(); ctx.restore();
    }
    ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 1; ctx.globalAlpha = 0.45 * fade;       // fios secos das cerdas
    for (const off of [-9, -3, 6]) {
      ctx.beginPath();
      for (let k = 0; k < nPts; k++) {
        const a = o.pts[Math.max(0, k - 1)], b = o.pts[Math.min(o.pts.length - 1, k + 1)], tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
        const u = k / (o.pts.length - 1), w = off * Math.pow(Math.sin(Math.PI * u), 0.7), x = o.pts[k].x - ty / l * w, y = o.pts[k].y + tx / l * w;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const sol = meus.map(i => ARMAS[i]).find(a => a.feixe);
  if (sol) {                                        // raio solar: feixe com brilho, que acompanha a mira
    const x0 = CX + Math.cos(mira) * 28, y0 = CY + Math.sin(mira) * 28, pulso = 1 + 0.12 * Math.sin(tempo * 40), ext = evo(sol, "larg") * 2;   // ext: largura extra do feixe (Feixe Concentrado)
    ctx.globalCompositeOperation = "lighter";
    for (const off of angFeixes(sol)) {
      const c = Math.cos(mira + off), s = Math.sin(mira + off);
      for (const [w, cor, al] of [[16, "#ffb000", 0.16], [9, "#ffd45a", 0.4], [3.2, "#fff7d0", 0.95]]) {
        ctx.globalAlpha = al; ctx.strokeStyle = cor; ctx.lineWidth = (w + (w > 4 ? ext : 0)) * pulso; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + c * 560, y0 + s * 560); ctx.stroke();
      }
    }
    ctx.globalAlpha = 0.6; ctx.fillStyle = "#ffd45a"; ctx.beginPath(); ctx.arc(x0, y0, 9 * pulso, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  }
  ctx.restore();
}
