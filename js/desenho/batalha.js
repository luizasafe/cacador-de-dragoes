// Caçador de Dragão · desenhar(): o quadro da partida
function desenhar() {
  if (tela === "lobby") { desenharLobby(); return; }
  ctx.save();
  if (tremor > 0.3) ctx.translate((Math.random() - 0.5) * tremor * 2, (Math.random() - 0.5) * tremor * 2);   // tremida de tela
  desenharFundoBatalha();                          // cenário do dragão escolhido
  (HEROIS[heroiSel].selo || desenharSelo)();       // mancha (ou selo) embaixo do dragão e do herói
  // dragão inteiro: corpo liso e contínuo (contorno, pele, brilho, escamas e espinhos), pernas, cauda e cabeça
  const vis = partes.filter(p => p.viva && p.y > -30 && p.y < H + 30 && p.x > -30 && p.x < W + 30);
  const K = DRAGOES[dragaoSel].cores;
  const liga = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < SP * 2.2;           // vizinhas sem buraco no meio
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let k = 1; k < vis.length - 1; k++) {                                     // pernas, por baixo do corpo
    const p = vis[k];
    if (!K.pernas || p.i % 14 !== 7 || !liga(vis[k - 1], p) || !liga(p, vis[k + 1])) continue;
    const tx = vis[k - 1].x - vis[k + 1].x, ty = vis[k - 1].y - vis[k + 1].y, l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, nx = -uy, ny = ux;
    for (const s of [-1, 1]) {
      const e = [p.x + nx * s * 7, p.y + ny * s * 7], j = [e[0] + nx * s * 8 - ux * 4, e[1] + ny * s * 8 - uy * 4], f = [j[0] + nx * s * 4 + ux * 5, j[1] + ny * s * 4 + uy * 5];
      for (const [lw, cor] of [[8, K.contorno], [5, K.perna]]) { ctx.lineWidth = lw; ctx.strokeStyle = cor; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(j[0], j[1]); ctx.lineTo(f[0], f[1]); ctx.stroke(); }
      ctx.lineWidth = 1.5; ctx.strokeStyle = K.ouro; const ga = Math.atan2(ny * s, nx * s);
      for (const d of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(f[0], f[1]); ctx.lineTo(f[0] + Math.cos(ga + d) * 6, f[1] + Math.sin(ga + d) * 6); ctx.stroke(); }   // garras
    }
  }
  if (K.pedra) rochasPedraBatalha(vis, liga, K);                                 // Pedra: lascas de rocha dos dois lados, por baixo do corpo
  for (let pf = vis.length - 1; pf >= 0; ) {                                     // cada trecho conectado é desenhado como uma única forma contínua
    let pi = pf;
    while (pi > 0 && liga(vis[pi], vis[pi - 1])) pi--;                            // só separa onde existe uma parte destruída
    const pts = vis.slice(pi, pf + 1);
    const amostras = [];
    if (pts.length === 1) {
      amostras.push({ x: pts[0].x, y: pts[0].y, rank: pts[0].rank });
    } else {
      for (let q = 0; q < pts.length - 1; q++) {
        const a = pts[Math.max(0, q - 1)], b = pts[q], c = pts[q + 1], d = pts[Math.min(pts.length - 1, q + 2)];
        for (let j = 0; j < 6; j++) {
          const t = j / 6, t2 = t * t, t3 = t2 * t;
          const cat = (v0, v1, v2, v3) => 0.5 * (2 * v1 + (-v0 + v2) * t + (2 * v0 - 5 * v1 + 4 * v2 - v3) * t2 + (-v0 + 3 * v1 - 3 * v2 + v3) * t3);
          amostras.push({ x: cat(a.x,b.x,c.x,d.x), y: cat(a.y,b.y,c.y,d.y), rank: b.rank + (c.rank - b.rank) * t });
        }
      }
      const u = pts[pts.length - 1]; amostras.push({ x: u.x, y: u.y, rank: u.rank });
    }
    const esquerda = [], direita = [];
    for (let q = 0; q < amostras.length; q++) {
      const a = amostras[Math.max(0, q - 1)], b = amostras[Math.min(amostras.length - 1, q + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
      const largura = 20 * Math.min(1, 0.45 + 0.55 * (restantes - amostras[q].rank) / 36);
      const nx = -ty / len, ny = tx / len;
      esquerda.push({ x: amostras[q].x + nx * (largura / 2 + 2.5), y: amostras[q].y + ny * (largura / 2 + 2.5) });
      direita.push({ x: amostras[q].x - nx * (largura / 2 + 2.5), y: amostras[q].y - ny * (largura / 2 + 2.5) });
    }
    const preencherSilhueta = cor => {
      ctx.beginPath();
      esquerda.forEach((v, q) => q ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y));
      for (let q = direita.length - 1; q >= 0; q--) ctx.lineTo(direita[q].x, direita[q].y);
      ctx.closePath(); ctx.fillStyle = cor; ctx.fill();
    };
    preencherSilhueta(K.contorno);                                          // contorno externo contínuo
    // Pele interna: mesma trajetória e normais do contorno, ligeiramente mais estreita.
    ctx.beginPath();
    for (let q = 0; q < amostras.length; q++) {
      const a = amostras[Math.max(0, q - 1)], b = amostras[Math.min(amostras.length - 1, q + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
      const largura = 20 * Math.min(1, 0.45 + 0.55 * (restantes - amostras[q].rank) / 36) / 2;
      const x = amostras[q].x - ty / len * largura, y = amostras[q].y + tx / len * largura;
      if (q === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let q = amostras.length - 1; q >= 0; q--) {
      const a = amostras[Math.max(0, q - 1)], b = amostras[Math.min(amostras.length - 1, q + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
      const largura = 20 * Math.min(1, 0.45 + 0.55 * (restantes - amostras[q].rank) / 36) / 2;
      ctx.lineTo(amostras[q].x + ty / len * largura, amostras[q].y - tx / len * largura);
    }
    ctx.closePath(); ctx.fillStyle = congelado > 0 ? (ehSol() ? "#7a5c1c" : "#3a3f66") : K.pele; ctx.fill();
    // Brilho, escamas e espinhos seguem exatamente a curva central suavizada.
    const linhaCentral = () => { ctx.beginPath(); amostras.forEach((v,q) => q ? ctx.lineTo(v.x,v.y) : ctx.moveTo(v.x,v.y)); ctx.stroke(); };
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.setLineDash([]);
    ctx.lineWidth = 9; ctx.strokeStyle = congelado > 0 ? (ehSol() ? "#ffd34a" : "#6d74a8") : K.brilho; linhaCentral();
    ctx.lineCap = "butt"; ctx.lineDashOffset = (pts[0].i * SP) % (K.d1[0] + K.d1[1]);
    ctx.setLineDash(K.d1); ctx.lineWidth = 15; ctx.strokeStyle = K.sombra; linhaCentral();
    if (K.d2) { ctx.setLineDash(K.d2); ctx.lineWidth = K.larg2; ctx.strokeStyle = K.ouro; linhaCentral(); }
    ctx.setLineDash([]); ctx.lineCap = "round";
    pf = pi === pf ? pf - 1 : pi;
  }
  for (let k = 0; k < vis.length; k++) {                                         // a parte atingida pisca
    const p = vis[k]; if (!(p.flash > 0)) continue;
    const a = vis[Math.max(0, k - 1)], b = vis[Math.min(vis.length - 1, k + 1)];
    ctx.lineWidth = 18; ctx.strokeStyle = K.juba ? `rgba(255,222,140,${p.flash * 6})` : `rgba(255,255,255,${p.flash * 6})`;   /* Celestial: o flash de acerto é dourado, para destacar no corpo claro */ ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  if (rug.est === 3) {                                                           // vulnerável: o corpo todo brilha em dourado
    ctx.save(); ctx.globalAlpha = 0.2 + 0.14 * Math.sin(tempo * 10); ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#ffe9a0"; ctx.beginPath();
    vis.forEach((p, k) => { if (k === 0 || !liga(vis[k - 1], p)) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke(); ctx.restore();
  }
  if (K.juba) {                                                                 // Celestial: aura de luz em volta do corpo e um reflexo de estrela que corre por ele
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = `rgba(255,240,205,${0.045 + 0.015 * Math.sin(tempo * 1.6)})`; ctx.lineWidth = 34; ctx.beginPath();
    vis.forEach((p, k) => { if (k === 0 || !liga(vis[k - 1], p)) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke();
    const cr = (tempo * 60) % (N_PARTES + 50) - 25;
    for (let k = 1; k < vis.length; k++) { const p = vis[k], d = Math.abs(p.i - cr); if (d >= 8 || !liga(vis[k - 1], p)) continue; ctx.strokeStyle = `rgba(255,252,235,${0.5 * (1 - d / 8)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(vis[k - 1].x, vis[k - 1].y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
    ctx.restore();
  }
  if (K.juba) for (let k = 1; k < vis.length - 1; k++) {   // Dragão Branco: tufos de juba ao longo das costas
    const p = vis[k]; if (p.i % 9 !== 4 || !liga(vis[k - 1], p) || !liga(p, vis[k + 1])) continue;
    const tx = vis[k - 1].x - vis[k + 1].x, ty = vis[k - 1].y - vis[k + 1].y, l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, sw = Math.sin(tempo * 2 + p.i) * 0.15;
    for (const s of [-1, 1]) tufo(p.x - uy * s * 4, p.y + ux * s * 4, Math.atan2(-uy * s * 0.8 - ux * 0.7, ux * s * 0.8 - uy * 0.7) + sw, 9, 2.4, 0.15, p.i % 18 === 4 ? K.ouro : K.lilas, K.contorno);
  }
  if (K.juba) for (let k = 1; k < vis.length - 1; k++) {   // Celestial: estrelas piscando pelo corpo, uma de cada lado, alternando
    const p = vis[k]; if (p.i % 6 !== 1 || !liga(vis[k - 1], p) || !liga(p, vis[k + 1])) continue;
    const tx = vis[k - 1].x - vis[k + 1].x, ty = vis[k - 1].y - vis[k + 1].y, l = Math.hypot(tx, ty) || 1, sd = (p.i / 6 | 0) % 2 ? 1 : -1;
    estrela4(p.x - ty / l * sd * 3.5, p.y + tx / l * sd * 3.5, 1.3 + 0.8 * Math.max(0, Math.sin(tempo * 3 + p.i)), K.ouro);
  }
  if (K.pedra) corpoPedraBatalha(vis, liga);                                     // Pedra: runas nas costas, corpo endurecido ou rachado (js/desenho/pedra-na-batalha.js)
  const cauda = vis[vis.length - 1];
  if (K.pedra) { if (cauda && vis.length > 3 && cauda.rank === restantes - 1) caudaPedra(cauda, vis[vis.length - 3]); }
  else if (cauda && vis.length > 1 && cauda.rank === restantes - 1) {                 // ponta da cauda: nadadeira dourada
    const q = vis[vis.length - 2];
    ctx.save(); ctx.translate(cauda.x, cauda.y); ctx.rotate(Math.atan2(cauda.y - q.y, cauda.x - q.x));
    ctx.fillStyle = K.juba ? K.lilas : K.ouro; ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -9, 22, -3); ctx.quadraticCurveTo(14, 0, 22, 3); ctx.quadraticCurveTo(10, 9, 0, 0); ctx.fill(); ctx.stroke();
    if (K.juba) estrela4(20, 0, 1.6 + 0.6 * Math.sin(tempo * 3), K.ouro);   // estrela na ponta da cauda
    ctx.restore();
  }
  for (const p of vis) if (p.tipo !== "normal") {                               // baú nas costas: azul = arma, dourado = melhoria
    const arma = p.tipo === "arma";
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(tempo * 4 + p.i); ctx.fillStyle = arma ? "#4aa3ff" : "#ffc933";   // brilho pulsando
    ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = arma ? "#33477a" : "#8a5428"; ctx.strokeStyle = arma ? "#7fc4ff" : "#ffc933"; ctx.lineWidth = 2;
    ctx.fillRect(p.x - 9, p.y - 7, 18, 13); ctx.strokeRect(p.x - 9, p.y - 7, 18, 13);
    ctx.fillStyle = arma ? "#cfe8ff" : "#e8b23a";
    if (arma) { ctx.fillRect(p.x - 1, p.y - 5, 2, 9); ctx.fillRect(p.x - 4, p.y - 2, 8, 2); } else ctx.fillRect(p.x - 2, p.y - 4, 4, 6);   // arma: espada; melhoria: fecho dourado
  }
  const h = vis[0];
  if (h && h.cab) {                                                              // cabeça: vira para a direção em que o dragão anda
    const alvoA = vis[1] && liga(h, vis[1]) ? Math.atan2(h.y - vis[1].y, h.x - vis[1].x) : Math.atan2(CY - h.y, CX - h.x);
    angCab = angCab === null ? alvoA : angCab + Math.atan2(Math.sin(alvoA - angCab), Math.cos(alvoA - angCab)) * 0.25;
    const Rg = DRAGOES[dragaoSel].rugido, flare = !Rg ? 0 : rug.est === 1 ? suave((1 - rug.t / Rg.aviso) * 1.4) : rug.est === 2 ? 1 : rug.est === 3 ? 0.2 + 0.8 * suave(rug.t / 1.4) : 0, jf = jubaFlare, jt = jubaTam;
    if (flare > 0) { jubaFlare = flare; jubaTam = jt + 0.3 * flare; }              // a juba se abre e cresce
    if (flare > 0 && rug.est !== 3) {                                              // energia celestial em volta da cabeça
      const g = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, 30 + 50 * flare); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(0.45, "rgba(150,210,255,.45)"); g.addColorStop(1, "rgba(150,210,255,0)");
      ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * flare; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, 30 + 50 * flare, 0, 7); ctx.fill();
      if (rug.est === 1) { const u = 1 - rug.t / Rg.aviso; for (let k = 0; k < 3; k++) { const q = (u * 1.6 + k / 3) % 1; ctx.globalAlpha = 0.7 * q; ctx.strokeStyle = k % 2 ? "#ffe9a0" : "#ffffff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x, h.y, 14 + 70 * (1 - q), 0, 7); ctx.stroke(); } }   // anéis de energia fechando na cabeça
      ctx.restore();
    }
    desenharCabeca(h, angCab); jubaFlare = jf; jubaTam = jt;
  }
  if (K.pedra && !fim) selosNaBatalha();
  const Mg = DRAGOES[dragaoSel].mergulho;
  if (Mg && !fim) {                                // Mergulho do Jade: marolas, corpo submerso, ofegante e a animação da Pincelada
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const corpoLinha = () => { ctx.beginPath(); vis.forEach((p, k) => { if (k === 0 || !liga(vis[k - 1], p)) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke(); };
    if (mer.est === 1) {                           // aviso: marolas se abrem ao longo do corpo, cada vez mais fortes, e a água brilha em volta
      const u = 1 - mer.t / Mg.aviso;
      ctx.strokeStyle = "#bff5ff"; ctx.lineWidth = 1.6;
      for (const p of vis) { if (p.i % 4 !== 0) continue; const q = (tempo * 1.6 + p.i * 0.13) % 1; ctx.globalAlpha = (0.25 + 0.55 * u) * (1 - q); ctx.beginPath(); ctx.ellipse(p.x, p.y, 6 + 14 * q, 3 + 7 * q, 0, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 0.1 + 0.22 * u; ctx.strokeStyle = "#7fe0e8"; ctx.lineWidth = 24; corpoLinha();
    }
    if (mer.sub > 0.02) {                          // submerso: a água de tinta cobre o corpo; ficam só o reflexo, as marolas e a esteira da cabeça
      const sb = mer.sub, h0 = vis[0];
      ctx.globalAlpha = 0.8 * sb; ctx.strokeStyle = "#0a2a30"; ctx.lineWidth = 27; corpoLinha();
      ctx.globalAlpha = 0.38 * sb; ctx.strokeStyle = "#3aa7b4"; ctx.lineWidth = 14; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -tempo * 26; corpoLinha(); ctx.setLineDash([]);
      ctx.strokeStyle = "#bff5ff"; ctx.lineWidth = 1.6;
      for (const p of vis) { if (p.i % 3 !== 0) continue; const q = (tempo * 1.2 + p.i * 0.37) % 1; ctx.globalAlpha = 0.6 * sb * (1 - q); ctx.beginPath(); ctx.ellipse(p.x, p.y, 8 + 16 * q, 4 + 8 * q, 0, 0, 7); ctx.stroke(); }
      if (h0 && h0.cab) {
        ctx.globalAlpha = 0.7 * sb; ctx.fillStyle = "#0a2a30"; ctx.beginPath(); ctx.arc(h0.x, h0.y, 21, 0, 7); ctx.fill();
        ctx.globalAlpha = 0.7 * sb; ctx.strokeStyle = "#e8fbff"; ctx.lineWidth = 2;
        for (const sg of [-1, 1]) { const a = (angCab || 0) + Math.PI + sg * 0.5; ctx.beginPath(); ctx.moveTo(h0.x + Math.cos(angCab || 0) * 8, h0.y + Math.sin(angCab || 0) * 8); ctx.lineTo(h0.x + Math.cos(a) * 44, h0.y + Math.sin(a) * 44); ctx.stroke(); }   // esteira em V
      }
    }
    if (mer.est === 3) { ctx.globalAlpha = 0.2 + 0.14 * Math.sin(tempo * 10); ctx.strokeStyle = "#ffe9a0"; ctx.lineWidth = 22; corpoLinha(); }   // ofegante: o corpo brilha em dourado (mesma pista do Rugido: é hora de atacar)
    if (mer.rompe > 0) {                           // a Pincelada interrompe: anel de tinta com água explodindo para cima
      const u = 1 - mer.rompe / 0.9, hx = mer.hx, hy = mer.hy, pico = Math.sin(Math.PI * Math.min(1, u * 1.3));
      ctx.globalAlpha = 0.8 * (1 - u); ctx.strokeStyle = "#101418"; ctx.lineWidth = 10 * (1 - u) + 2; ctx.beginPath(); ctx.arc(hx, hy, 8 + 95 * u, 0, 7); ctx.stroke();
      ctx.globalAlpha = 0.9 * (1 - u); ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(hx, hy, 4 + 80 * u, 0, 7); ctx.stroke();
      ctx.globalAlpha = 0.55 * (1 - u); ctx.fillStyle = "#bff5ff"; ctx.beginPath(); ctx.ellipse(hx, hy - 20 * pico, 14 * (1 - u) + 3, 34 * pico + 2, 0, 0, 7); ctx.fill();   // coluna de água
      ctx.globalAlpha = 0.85 * (1 - u); ctx.fillStyle = "#9fe8ef";
      for (let k = 0; k < 16; k++) { const a = k * 0.3927 + 0.2, r = (30 + 60 * ((k * 37) % 10) / 10) * u, yy = -Math.sin(Math.PI * u) * 34 * (0.5 + ((k * 13) % 7) / 7); ctx.beginPath(); ctx.arc(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.6 + yy, 3 * (1 - u) + 0.8, 0, 7); ctx.fill(); }   // gotas
    }
    ctx.restore();
  }
  for (const g of gotas) {                         // respingos de tinta
    ctx.globalAlpha = Math.min(1, g.t * 2); ctx.fillStyle = g.cor; ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(g.x, g.y, g.r, 0, 7); ctx.fill(); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center"; ctx.strokeStyle = "#000"; ctx.fillStyle = "#fff";
  for (const p of vis) {                           // vida restante: cabeça, baús e uma parte a cada 7
    if (!(p.cab || p.tipo !== "normal" || p.i % 7 === 0) || selo.partes.includes(p)) continue;   // no selo, o arco já mostra a vida
    const bau = p.tipo !== "normal", txt = fmt(p.vida * fatorVida() * NUM), ty = p.y + (bau ? 17 : 4);
    ctx.font = `bold ${bau ? 12 : 11}px system-ui, sans-serif`; ctx.lineWidth = 3;
    ctx.strokeText(txt, p.x, ty); ctx.fillText(txt, p.x, ty);
  }
  for (const n of textos) {                        // números de dano subindo
    ctx.globalAlpha = Math.min(1, n.t / 0.3); ctx.font = `bold ${n.tam || (n.crit ? 20 : n.grande ? 15 : 12)}px system-ui, sans-serif`;
    ctx.lineWidth = 3; ctx.strokeStyle = "#000"; ctx.fillStyle = n.cor || (n.crit ? "#ff3b30" : n.grande ? "#ffd84a" : "#fff");
    ctx.strokeText(n.txt, n.x, n.y); ctx.fillText(n.txt, n.x, n.y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = "left";
  ctx.lineCap = "butt";
  for (const e of efeitos) {
    if (e.zeus) {                                  // raio de Zeus: zigue-zague do alto da tela até a parte, com clarão no impacto
      const f = Math.max(0, e.t / 0.35);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (const [larg, cor] of [[8, `rgba(110,170,255,${0.35 * f})`], [2.6, `rgba(255,255,255,${f})`]]) {
        ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath(); ctx.moveTo(e.x + e.dx, 0);
        for (let k = 1; k <= 8; k++) { const t = k / 8; ctx.lineTo(e.x + e.dx * (1 - t) + Math.sin(e.seed + k * 3.1) * 16 * (1 - t), e.y * t); }
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(190,225,255,${0.5 * f})`; ctx.beginPath(); ctx.arc(e.x, e.y, 22 * (1.3 - f * 0.3), 0, 7); ctx.fill();
      ctx.restore(); continue;
    }
    if (e.flash) { ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = `rgba(${e.rgb},${e.a * Math.max(0, e.t / e.t0)})`; ctx.fillRect(-30, -30, W + 60, H + 60); ctx.restore(); continue; }   // clarão de tela cheia
    if (e.arco) {                                  // corrente de Zeus: raio que salta de uma parte para outra
      const f = Math.max(0, e.t / 0.3);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (const [larg, cor] of [[7, `rgba(110,170,255,${0.4 * f})`], [2.2, `rgba(255,255,255,${f})`]]) {
        ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath(); ctx.moveTo(e.x0, e.y0);
        for (let k = 1; k < 6; k++) { const t = k / 6; ctx.lineTo(e.x0 + (e.x1 - e.x0) * t + Math.sin(e.seed + k * 2.7) * 9, e.y0 + (e.y1 - e.y0) * t + Math.cos(e.seed + k * 2.3) * 9); }
        ctx.lineTo(e.x1, e.y1); ctx.stroke();
      }
      ctx.restore(); continue;
    }
    const cs = e.est === "tinta" ? ["20,16,24", "232,178,58"] : e.est === "buraco" ? ["140,80,230", "220,190,255"] : e.est === "gelo" ? ["110,190,255", "225,245,255"] : e.est === "supremo" ? ["255,196,60", "255,244,190"] : ["255,140,60", "255,220,150"];
    ctx.fillStyle = `rgba(${cs[0]},${e.t / 0.3 * 0.5})`;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.2 - e.t / 0.3 * 0.2), 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(${cs[1]},${e.t / 0.3})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.6 - e.t / 0.3 * 0.6), 0, 7); ctx.stroke();   // onda de choque
  }
  desenharArmasNovas();
  for (const b of balas) desenharBala(b);
  ctx.globalCompositeOperation = "lighter";              // faíscas e brasas: os brilhos somam luz
  for (const f of fx) { ctx.globalAlpha = Math.max(0, f.t / f.t0); ctx.fillStyle = f.cor; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + 0.6 * f.t / f.t0), 0, 7); ctx.fill(); }
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  if (meus.some(i => ARMAS[i].orbita)) {                 // Dez Anéis: brilho dourado e rastro de luz
    for (let j = 4; j >= 0; j--) {
      for (const a of posAneis(j * 0.025)) {
        ctx.globalAlpha = j === 0 ? 1 : 0.18 * (5 - j) / 4; ctx.strokeStyle = "#ffb000"; ctx.lineWidth = j === 0 ? 3 : 2;
        ctx.beginPath(); ctx.arc(a.x, a.y, 8, 0, 7); ctx.stroke();
        if (j === 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35; ctx.fillStyle = "#ffcf55"; ctx.beginPath(); ctx.arc(a.x, a.y, 13, 0, 7); ctx.fill(); ctx.globalCompositeOperation = "source-over"; }
      }
    }
    ctx.globalAlpha = 1;
  }
  for (const q of premios) {
    ctx.fillStyle = q.tipo === "arma" ? "#4aa3ff" : "#ffc933"; ctx.fillRect(q.x - 8, q.y - 8, 16, 16);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.strokeRect(q.x - 8, q.y - 8, 16, 16);
  }
  desenharHeroi();                                 // herói de tinta (função mais abaixo)
  desenharAtmosferaBatalha();
  const TB = temaB();                              // cores da interface acompanham o dragão
  const cd = corDragao();                          // Lobby 2.0 na partida: os detalhes da interface usam a cor do dragão escolhido
  ctx.textAlign = "left"; ctx.font = "12px system-ui, sans-serif";
  { const ls = ESTATS.map(l => l.filter(e => !estatsOcultas.includes(e.id)).map(e => e.texto()).join("   ")).filter(t => t);
    ctx.font = "11px system-ui, sans-serif";
    if (ls.length) { const lw = Math.min(262, Math.max(...ls.map(t => ctx.measureText(t).width))), pw = Math.ceil(lw) + 20;   // painel do tamanho exato do texto (no máximo até o botão de velocidade)
      caixaRedonda(8, 44, pw, ls.length * 15 + 8, 11); ctx.fillStyle = "rgba(10,8,7,.5)"; ctx.fill(); ctx.strokeStyle = corAlfa(cd, 0.3); ctx.lineWidth = 1; ctx.stroke(); }   // painel leve atrás do texto
    ctx.fillStyle = TB.texto; ls.forEach((t, k) => ctx.fillText(t, 18, 58 + k * 15, 262)); }   // fica logo abaixo da barra do topo
  { const pres = inf && tempo >= APERTA.inicio;   // Infinito: a pressão sobe a cada minuto depois de APERTA.inicio
    ctx.textAlign = "center"; ctx.fillStyle = TB.destaque; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillText(`PONTOS ${Math.floor(pontuacao).toLocaleString("pt-BR")}`, CX, pres ? 21 : 27, 120);
    if (pres) { ctx.fillStyle = "#ff8a5c"; ctx.font = "bold 10px system-ui, sans-serif"; ctx.fillText(`PRESSÃO ${Math.floor(minAperta()) + 1}`, CX, 33, 120); }
    ctx.textAlign = "left"; }
  pressao("engrenagem", 4, 4, 36, 36);
  discoB(22, 22, 16, cd, false);
  ctx.strokeStyle = TB.texto; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(22, 22, 4.5, 0, 7);   // engrenagem
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.moveTo(22 + Math.cos(a) * 7, 22 + Math.sin(a) * 7); ctx.lineTo(22 + Math.cos(a) * 9.8, 22 + Math.sin(a) * 9.8); }
  ctx.stroke(); ctx.lineCap = "butt"; ctx.restore();
  pressao("velocidade", BOTAO_VEL.x, BOTAO_VEL.y, BOTAO_VEL.w, BOTAO_VEL.h);
  pilulaB(BOTAO_VEL.x, BOTAO_VEL.y, BOTAO_VEL.w, BOTAO_VEL.h, cd, !!velIdx, TB.ativo);   // botão de velocidade do dragão
  ctx.fillStyle = velIdx ? TB.ativo : TB.texto; ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(`Dragão ${VELS[velIdx]}x`, BOTAO_VEL.x + BOTAO_VEL.w / 2, BOTAO_VEL.y + 18); ctx.textAlign = "left"; ctx.restore();
  desenharDano(TB);                                // botão "Dano" e, se aberto, a lista de dano por arma
  if (mirando && modo === "joystick") {
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(base.x, base.y, 40, 0, 7); ctx.stroke();
    const d = Math.min(40, Math.hypot(dedo.x - base.x, dedo.y - base.y)), a = Math.atan2(dedo.y - base.y, dedo.x - base.x);
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(base.x + Math.cos(a) * d, base.y + Math.sin(a) * d, 16, 0, 7); ctx.fill();
  }
  if (!fim && !escolha && (fase === 1 || fase === 2)) { // alerta visual mais forte para antecipar o sprint
    const pulso = 0.55 + 0.45 * Math.sin(tempo * (fase === 1 ? 13 : 20));
    const cor = fase === 1 ? "#ffb000" : "#ff4938";
    ctx.save();
    // moldura pulsante: o jogador percebe o perigo mesmo sem olhar para o texto
    ctx.globalAlpha = fase === 1 ? 0.16 + pulso * 0.18 : 0.18 + pulso * 0.25;
    ctx.strokeStyle = cor; ctx.lineWidth = 7; ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    caixaRedonda(66, 82, 216, 43, 14); ctx.fillStyle = "rgba(13,10,9,.9)"; ctx.fill(); ctx.strokeStyle = corAlfa(cor, 0.85); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = cor; ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(fase === 1 ? `${duplaFeita ? "SEGUNDO SPRINT" : "SPRINT"} EM ${Math.max(0, ciclo).toFixed(1)}s` : "DRAGÃO EM FÚRIA!", CX, 100);
    // barra de preparação que esvazia até o disparo
    if (fase === 1) {
      const progresso = Math.max(0, Math.min(1, ciclo / prepAtual));
      barraB(83, 109, 194, 5, progresso, cor, "rgba(242,227,198,.12)");
    } else {
      ctx.globalAlpha = 0.55 + pulso * 0.45; barraB(83, 109, 194, 5, 1, cor, null);
    }
    ctx.restore(); ctx.textAlign = "left";
  }
  if (rug.est && !fim && !escolha) {                     // Rugido Celestial: aviso, onda de energia e janela de vulnerabilidade
    const Rg = DRAGOES[dragaoSel].rugido, pul = 0.55 + 0.45 * Math.sin(tempo * (rug.est === 1 ? 12 : 16)), cor = rug.est === 3 ? "#ffd86a" : "#9fd8ff";
    ctx.save();
    if (rug.est === 2) {                                 // a onda: dois anéis saindo da boca, um branco e um dourado
      const u = rug.raio / 430;
      ctx.globalAlpha = 0.9 * (1 - u * 0.7); ctx.strokeStyle = "#e8f6ff"; ctx.lineWidth = 12 * (1 - u) + 3; ctx.beginPath(); ctx.arc(rug.hx, rug.hy, Math.max(1, rug.raio), 0, 7); ctx.stroke();
      ctx.globalAlpha = 0.6 * (1 - u); ctx.strokeStyle = "#ffe9a0"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(rug.hx, rug.hy, Math.max(1, rug.raio * 0.84), 0, 7); ctx.stroke();
      ctx.globalAlpha = 0.16 * (1 - u); ctx.fillStyle = "#cfe9ff"; ctx.fillRect(0, 0, W, H);
    }
    ctx.globalAlpha = (rug.est === 1 ? 0.14 : rug.est === 2 ? 0.3 : 0.12) + pul * 0.18; ctx.strokeStyle = cor; ctx.lineWidth = 7; ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.globalAlpha = 1; ctx.textAlign = "center";
    caixaRedonda(66, 82, 216, 43, 14); ctx.fillStyle = "rgba(10,14,26,.9)"; ctx.fill(); ctx.strokeStyle = corAlfa(cor, 0.85); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = cor; ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(rug.est === 1 ? `RUGIDO CELESTIAL EM ${Math.max(0, rug.t).toFixed(1)}s` : rug.est === 2 ? "RUGIDO!" : "ABERTURA! ATAQUE!", CX, 100);
    const prog = rug.est === 1 ? rug.t / Rg.aviso : rug.est === 3 ? rug.t / Rg.vuln : 1;
    ctx.globalAlpha = rug.est === 2 ? 0.55 + pul * 0.45 : 1; barraB(83, 106, 194, 5, Math.max(0, Math.min(1, prog)), cor, "rgba(242,227,198,.12)");
    ctx.globalAlpha = 1; ctx.font = "bold 9px system-ui, sans-serif"; ctx.fillStyle = "#c9d8e6";
    ctx.fillText(rug.est === 3 ? `dano ×${Rg.bonus} enquanto o dragão está exausto` : rug.est === 1 && cargas > 0 ? "a " + habNome() + " interrompe o rugido" : rug.est === 1 ? "prepare-se: ele vai avançar" : "", CX, 121);
    ctx.restore(); ctx.textAlign = "left";
  }
  if (mer.est && !fim && !escolha) {                     // Mergulho do Jade: aviso, submerso e ofegante
    const Mh = DRAGOES[dragaoSel].mergulho, pul = 0.55 + 0.45 * Math.sin(tempo * (mer.est === 1 ? 12 : 9)), cor = mer.est === 3 ? "#ffd86a" : mer.est === 2 ? "#6fd3e0" : "#7fe0c0";
    ctx.save();
    ctx.globalAlpha = (mer.est === 1 ? 0.14 : mer.est === 2 ? 0.22 : 0.12) + pul * 0.16; ctx.strokeStyle = cor; ctx.lineWidth = 7; ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.globalAlpha = 1; ctx.textAlign = "center";
    caixaRedonda(66, 82, 216, 43, 14); ctx.fillStyle = "rgba(8,24,26,.9)"; ctx.fill(); ctx.strokeStyle = corAlfa(cor, 0.85); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = cor; ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(mer.est === 1 ? `MERGULHO EM ${Math.max(0, mer.t).toFixed(1)}s` : mer.est === 2 ? "SUBMERSO! TIROS PASSAM" : "OFEGANTE! ATAQUE!", CX, 100);
    const prog = mer.est === 1 ? mer.t / Mh.aviso : mer.est === 2 ? mer.t / Mh.sub : mer.t / Mh.ofega;
    barraB(83, 106, 194, 5, Math.max(0, Math.min(1, prog)), cor, "rgba(242,227,198,.12)");
    ctx.font = "bold 9px system-ui, sans-serif"; ctx.fillStyle = "#c4e6df";
    ctx.fillText(mer.est === 3 ? `dano ×${Mh.bonus} enquanto o dragão está ofegante` : mer.est === 1 ? (cargas > 0 ? "a " + habNome() + " interrompe o mergulho" : "prepare-se: ele vai sumir na água") : (cargas > 0 ? "a " + habNome() + " o faz emergir" : "ele avança rápido por baixo da água"), CX, 121);
    ctx.restore(); ctx.textAlign = "left";
  }
  if (selo.est && !fim && !escolha) avisoDosSelos();      // Selos de Runa: contagem, corpo de pedra e abertura
  if (ondaTinta > 0) {                                   // onda de tinta da Pincelada
    const k = ondaTinta / 0.7;
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = ehSol() ? "#ffd34a" : "#e8e2d0"; ctx.lineWidth = 14 * (1 - k) + 2;
    ctx.beginPath(); ctx.arc(CX, CY, 20 + k * (ehSol() ? 400 : 280), 0, 7); ctx.stroke();
    if (ehSol()) { ctx.globalAlpha = 0.22 * (1 - k); ctx.fillStyle = "#fff2b8"; ctx.fillRect(0, 0, W, H); }   // clarão suave da Esplendor
    ctx.globalAlpha = 1;
  }
  pressao("ajuda", 318, 8, 28, 28);
  discoB(332, 22, 14, cd, false);   // botão "?" (ajuda)
  ctx.fillStyle = "#f2e3c6"; ctx.font = "bold 16px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("?", 332, 28); ctx.textAlign = "left"; ctx.restore();
  if (congelado > 0 && !fim && !escolha) { ctx.fillStyle = ehSol() ? "#ffd34a" : "#8fb4ff"; ctx.font = "16px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(ehSol() ? "Dragão ofuscado!" : "Dragão preso na tinta!", CX, 118); ctx.textAlign = "left"; }
  {                                                      // botão da habilidade ativa: Pincelada (2 usos por partida)
    const ativo = cargas > 0 && congelado <= 0;
    pressao("pincelada", SKILL.x - 26, SKILL.y - 26, 52, 52, ativo);
    discoB(SKILL.x, SKILL.y, 26, cd, ativo, TB.acento);
    if (congelado > 0) { ctx.strokeStyle = ehSol() ? "#ffd34a" : "#8fb4ff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(SKILL.x, SKILL.y, 26, -Math.PI / 2, -Math.PI / 2 + 6.283 * congelado / congelaTotal); ctx.stroke(); }
    ctx.strokeStyle = ativo ? "#f2e3c6" : "#5a5046"; ctx.lineWidth = 3; ctx.lineCap = "round";   // pincelada em "S"
    if (ehSol()) { const x = SKILL.x, y = SKILL.y; ctx.beginPath(); ctx.moveTo(x - 11, y + 8); ctx.lineTo(x - 12, y - 7); ctx.lineTo(x - 5, y - 1); ctx.lineTo(x, y - 10); ctx.lineTo(x + 5, y - 1); ctx.lineTo(x + 12, y - 7); ctx.lineTo(x + 11, y + 8); ctx.closePath(); ctx.stroke(); }   // ícone: coroa
    else { ctx.beginPath(); ctx.moveTo(SKILL.x - 11, SKILL.y + 8); ctx.quadraticCurveTo(SKILL.x - 12, SKILL.y - 12, SKILL.x, SKILL.y - 3); ctx.quadraticCurveTo(SKILL.x + 12, SKILL.y + 6, SKILL.x + 11, SKILL.y - 10); ctx.stroke(); }
    ctx.lineCap = "butt";
    ctx.fillStyle = ativo ? TB.acento : TB.borda; ctx.beginPath(); ctx.arc(SKILL.x + 19, SKILL.y - 19, 9, 0, 7); ctx.fill();
    ctx.fillStyle = "#14110f"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(cargas), SKILL.x + 19, SKILL.y - 15); ctx.textAlign = "left";
    ctx.restore();
  }
  const GA = geoArmas();
  { const gb = ctx.createLinearGradient(0, H - 66, 0, H); gb.addColorStop(0, "rgba(10,8,7,0)"); gb.addColorStop(1, "rgba(10,8,7,.6)"); ctx.fillStyle = gb; ctx.fillRect(0, H - 66, W, 66); }   // véu suave embaixo, como a barra do lobby
  for (let k = 0; k < GA.n; k++) {                 // barra de armas (cresce com os espaços extras do Infinito)
    const x = 14 + k * GA.passo, y = H - 50, w = GA.w, ok = k < meus.length, a = ok ? ARMAS[meus[k]] : null, sel = ok && meus[k] === armaSel;
    pressao("arma" + k, x, y, w, 40, ok);
    caixaRedonda(x, y, w, 40, 11); ctx.fillStyle = ok ? corAlfa(TB.painel2, 0.82) : "rgba(242,227,198,.03)"; ctx.fill();
    if (sel) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = corDe(a); caixaRedonda(x, y, w, 40, 11); ctx.fill(); ctx.restore(); aureolaCaixa(x, y, w, 40, 11, corDe(a), 0.9); }   // arma principal: tom e brilho da raridade
    caixaRedonda(x, y, w, 40, 11); if (!ok) ctx.setLineDash([3, 3]);                  // espaço vazio: contorno tracejado
    ctx.strokeStyle = sel ? corDe(a) : ok ? corAlfa(cd, 0.42) : "rgba(242,227,198,.14)"; ctx.lineWidth = sel ? 1.6 : 1; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ok ? corDe(a) : "#4a4038"; ctx.textAlign = "center"; ctx.font = (w >= 56 ? 11 : w >= 44 ? 9 : 7) + "px system-ui, sans-serif";
    ctx.fillText(ok ? a.curto : "?", x + w / 2, y + 24, w - 4);
    if (sel) ctx.fillText(w >= 56 ? "★ +20%" : "★", x + w / 2, y + 36, w - 4);
    ctx.restore();
  }
  if (fim && bauFinal && bauVisto) { const _jb = janelaIni("bau"); desenharBauFinal(); janelaFim(_jb); }
  else if (fim) {                                  // telas de fim de jogo, com o resumo da partida
    const _jf = janelaIni("fim");
    const perdeu = fim === "derrota", mmss = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    ctx.fillStyle = perdeu ? "rgba(60,0,0,.85)" : "rgba(0,0,0,.75)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#f2e3c6"; ctx.textAlign = "center"; ctx.font = "24px system-ui, sans-serif";
    if (perdeu) { ctx.fillText("O dragão te alcançou.", CX, 150); ctx.fillText("Você perdeu!", CX, 184); }
    else ctx.fillText("Dragão derrotado!", CX, 170);
    const linhas = [["Pontuação", Math.floor(pontuacao).toLocaleString("pt-BR")], ["Tempo sobrevivido", mmss(tempo)], ["Partes destruídas", mortes + (inf ? "" : " de " + N_PARTES)],
                    ["Maior dano", fmt(maiorDano)], ["Armas", meus.length + " de " + maxArmas()], ["Vida do dragão", "×" + fatorVida().toFixed(1)]];
    linhas.forEach(([nome, valor], k) => {
      const y = 250 + k * 40;
      caixaRedonda(40, y - 24, 280, 34, 12); ctx.fillStyle = "rgba(242,227,198,.055)"; ctx.fill(); ctx.strokeStyle = "rgba(242,227,198,.09)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = "left"; ctx.font = "15px system-ui, sans-serif"; ctx.fillStyle = "#cbbfa9"; ctx.fillText(nome, 54, y);
      ctx.textAlign = "right"; ctx.font = "bold 16px system-ui, sans-serif"; ctx.fillStyle = "#f2e3c6"; ctx.fillText(valor, 306, y);
    });
    ctx.textAlign = "center"; ctx.font = "14px system-ui, sans-serif";
    if (novosRecordes.novo) { ctx.fillStyle = "#ffb000"; ctx.fillText("NOVO RECORDE!", CX, 478); }
    if (inf) { ctx.fillStyle = "#cbbfa9"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillText("MODO INFINITO  ·  recorde próprio", CX, 122); ctx.font = "14px system-ui, sans-serif"; }
    const nv = novosRecordes.novos || {}, M = progressoAtual();   // M = recordes do modo desta partida;                 // 3 recordes, cada um com seu nome; o que foi batido agora fica dourado com "NOVO!"
    [["Recorde de pontos", M.pontos.toLocaleString("pt-BR"), nv.pontos],
     ["Recorde de partes", String(M.partes), nv.partes],
     perdeu ? ["Maior tempo sobrevivido", mmss(M.tempo), nv.tempo] : ["Vitória mais rápida", M.rapida ? mmss(M.rapida) : "—", nv.rapida]
    ].forEach(([nome, valor, batido], k) => {
      const y = 500 + k * 18;
      ctx.textAlign = "left"; ctx.font = "13px system-ui, sans-serif"; ctx.fillStyle = "#cbbfa9"; ctx.fillText(nome, 54, y);
      ctx.textAlign = "right"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillStyle = batido ? "#ffb000" : "#f2e3c6"; ctx.fillText(valor, 306, y);
      if (batido) { const w = ctx.measureText(valor).width; ctx.font = "bold 10px system-ui, sans-serif"; ctx.fillText("NOVO!", 306 - w - 8, y); }
    });
    ctx.textAlign = "center"; ctx.font = "14px system-ui, sans-serif";
    { const R = resumoNivel, avisos = [];             // o nível do modo sobe sozinho; cartas só liberam quando sobe o nível da conta
      if (R.modoDepois > R.modoAntes) avisos.push("NÍVEL " + R.modoDepois + "!");
      if (R.depois > R.antes && R.cartas.length) avisos.push("Liberado: " + R.cartas.join(", "));
      if (avisos.length) { ctx.fillStyle = "#ffb000"; ctx.fillText(avisos.join("  ·  "), CX, 556, 320); } }
    if (desbloqueioFim.length) {                   // conquista: a faixa entra com um "pulinho" meio segundo depois da tela de fim
      const t = Math.max(0, Math.min(1, (performance.now() - fimDesde - 500) / 450));
      if (t > 0) {
        const e = easeBack(t); ctx.save(); ctx.translate(CX, 208); ctx.scale(e, e); ctx.globalAlpha = t;
        pilula(-150, -13, 300, 26, "#2a1d0a", "rgba(232,178,58,.85)", 1.3);
        ctx.textAlign = "center"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillStyle = "#ffd36b";
        ctx.fillText("DIFICULDADE LIBERADA: " + desbloqueioFim.join(" E ").toUpperCase(), 0, 4.5, 288); ctx.restore();
      }
    }
    desenharBotaoFim(bauFinal && !bauVisto ? "ABRIR BAÚ DA RODADA" : "VOLTAR AO INÍCIO");
    janelaFim(_jf);  }
  if (escolha) {                                   // tela de cartas
    const _je = janelaIni("escolha");
    ctx.fillStyle = "rgba(8,6,5,.9)"; ctx.fillRect(-20, -20, W + 40, H + 40);
    { const g = ctx.createRadialGradient(CX, 70, 10, CX, 70, 340); g.addColorStop(0, corAlfa(cd, 0.18)); g.addColorStop(1, corAlfa(cd, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }   // clarão do dragão escolhido vindo do alto
    textoCentral(escolha.titulo, CX, 88, "bold 20px system-ui, sans-serif", OURO_B);
    { const g = ctx.createLinearGradient(CX - 76, 0, CX + 76, 0); g.addColorStop(0, corAlfa(cd, 0)); g.addColorStop(0.5, corAlfa(cd, 0.95)); g.addColorStop(1, corAlfa(cd, 0));   // filete sob o título, na cor do dragão
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(CX - 76, 100); ctx.lineTo(CX + 76, 100); ctx.stroke(); ctx.lineCap = "butt"; }
    ctx.textAlign = "center";
    escolha.cartas.forEach((c, k) => {
      const y = 120 + k * 136, sup = !!c.suprema, pulso = 0.5 + 0.5 * Math.sin(performance.now() / 220); pressao("escolha" + k, 30, y, 300, 120, !confirmaSup && !seletor);
      caixaRedonda(30, y, 300, 120, 18); ctx.fillStyle = sup ? "rgba(255,211,74,.10)" : "rgba(242,227,198,.05)"; ctx.fill();
      aureolaCaixa(30, y, 300, 120, 18, sup ? "#ffd34a" : c.cor, sup ? 0.6 + 0.5 * pulso : 0.4);   // carta da Forma Suprema: brilho dourado que pulsa
      caixaRedonda(30, y, 300, 120, 18); ctx.strokeStyle = sup ? "#ffd34a" : c.cor; ctx.lineWidth = sup ? 1.8 : 1.4; ctx.stroke();
      ctx.font = "13px system-ui, sans-serif"; const linhas = quebrar(c.desc, 276).slice(0, 3), ex = linhas.length - 1;   // descrição comprida quebra em até 3 linhas (cabem 276 px dentro do cartão); ex = linhas extras
      ctx.fillStyle = c.cor; ctx.fillText(c.rotulo, CX, y + 30 - ex * 6, 276);                                                  // com mais linhas, o título e o nome sobem para sobrar espaço
      let tam = 21; ctx.font = tam + "px system-ui, sans-serif"; while (tam > 13 && ctx.measureText(c.nome).width > 276) ctx.font = --tam + "px system-ui, sans-serif";   // nome comprido: diminui a letra até caber
      ctx.fillStyle = "#f2e3c6"; ctx.fillText(c.nome, CX, y + 66 - ex * 10);
      ctx.fillStyle = "#cbbfa9"; ctx.font = "13px system-ui, sans-serif"; linhas.forEach((ln, j) => ctx.fillText(ln, CX, y + 96 - ex * 14 + j * 16));
      ctx.restore();
    });
    supremasBloqueadas().slice(0, 3).forEach((A, k) => { ctx.fillStyle = "#e8b23a"; ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("🔒 " + A.curto + ": a Forma Suprema pede " + SUPREMA_EXIGE[A.nome].join(" ou "), CX, 536 + k * 16); });   // lembrete: Heróica no penúltimo nível sem a arma exigida
    if (descartavel()) {                             // botão DESCARTAR BAÚ, embaixo das três cartas
      const b = BTN_DESCARTA; pressao("descarta", b.x, b.y, b.w, b.h, !confirmaSup && !seletor);
      pilula(b.x, b.y, b.w, b.h, "rgba(224,112,90,.1)", "#e0705a", 1.4);
      ctx.fillStyle = "#f2e3c6"; ctx.font = "bold 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("DESCARTAR BAÚ", b.x + b.w / 2, b.y + b.h / 2 + 5);
      ctx.restore();
      ctx.fillStyle = "#cbbfa9"; ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("sem pegar nenhuma arma nova", CX, 604);
    }
    if (confirmaSup) {                               // caixa de confirmação da Forma Suprema
      ctx.fillStyle = "rgba(8,6,5,.84)"; ctx.fillRect(-20, -20, W + 40, H + 40);
      caixaRedonda(30, 170, 300, 270, 22); ctx.fillStyle = "rgba(24,17,8,.98)"; ctx.fill();
      aureolaCaixa(30, 170, 300, 270, 22, "#ffd34a", 0.7);
      caixaRedonda(30, 170, 300, 270, 22); ctx.strokeStyle = "rgba(255,211,74,.75)"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.textAlign = "center"; ctx.fillStyle = "#ffd34a"; ctx.font = "bold 16px system-ui, sans-serif"; ctx.fillText("★ SÓ UMA FORMA SUPREMA", CX, 202); ctx.fillText("POR BATALHA", CX, 222);
      ctx.fillStyle = "#f2e3c6"; ctx.font = "14px system-ui, sans-serif";
      const txt = "Sua Forma Suprema atual é " + nomeSupremaDe(supremaDe) + ". Deseja substituir por " + confirmaSup.nome + "? A atual volta ao nível anterior e não aparecerá mais nesta batalha.";
      quebrar(txt, 270).slice(0, 8).forEach((ln, j) => ctx.fillText(ln, CX, 252 + j * 20));
      [[BTN_SUP_SIM, "Substituir", "#ffd34a", "#3a2a0c", "supSim"], [BTN_SUP_NAO, "Manter atual", "#2a231d", "#f2e3c6", "supNao"]].forEach(([b, rot, fundo, cor, id]) => {
        pressao(id, b.x, b.y, b.w, b.h);
        pilula(b.x, b.y, b.w, b.h, fundo === "#ffd34a" ? "#ffd34a" : "rgba(242,227,198,.07)", "rgba(255,211,74,.75)", 1.2);
        ctx.fillStyle = cor; ctx.font = "bold 15px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(rot, b.x + b.w / 2, b.y + b.h / 2 + 5);
        ctx.restore();
      });
    }
    if (seletor) {                                   // tela "qual sai": lista de armas (ou Supremas) para trocar
      ctx.fillStyle = "rgba(8,6,5,.88)"; ctx.fillRect(-20, -20, W + 40, H + 40);
      ctx.textAlign = "center"; ctx.fillStyle = "#7fd4ff"; ctx.font = "bold 17px system-ui, sans-serif"; ctx.fillText(seletor.titulo, CX, 84);
      ctx.fillStyle = "#cbbfa9"; ctx.font = "12px system-ui, sans-serif"; ctx.fillText(seletor.sub, CX, 106, 300);
      seletor.itens.forEach((it, k) => {
        const y = SEL_Y + k * 40; pressao("sel" + k, 30, y, 300, 36);
        caixaRedonda(30, y, 300, 36, 13); ctx.fillStyle = "rgba(242,227,198,.06)"; ctx.fill(); ctx.strokeStyle = it.cor; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.textAlign = "left"; ctx.fillStyle = "#f2e3c6"; ctx.font = "14px system-ui, sans-serif"; ctx.fillText(it.nome, 42, y + 23, 190);
        ctx.textAlign = "right"; ctx.fillStyle = it.cor; ctx.font = "12px system-ui, sans-serif"; ctx.fillText(it.rot, 320, y + 23, 90);
        ctx.restore();
      });
      (seletor.descartar ? [[BTN_SEL_VOLTA, "VOLTAR", "#cbbfa9", "selNao"], [BTN_SEL_DESC, "DESCARTAR", "#e0705a", "selDesc"]] : [[BTN_SEL_NAO, "MANTER", "#cbbfa9", "selNao"]]).forEach(([b, rot, cor, id]) => {
        pressao(id, b.x, b.y, b.w, b.h);
        pilula(b.x, b.y, b.w, b.h, "rgba(242,227,198,.07)", cor, 1.4);
        ctx.fillStyle = "#f2e3c6"; ctx.font = "bold 15px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText(rot, b.x + b.w / 2, b.y + b.h / 2 + 5);
        ctx.restore();
      });
      if (seletor.descartar) { ctx.fillStyle = "#cbbfa9"; ctx.font = "11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("DESCARTAR fecha o baú sem pegar a arma nova", CX, 572, 300); }
    }
    janelaFim(_je);  }
  if (painel) desenharPainel();
  ctx.textAlign = "left";
  if (ajuda) {                                     // tela de ajuda: resumo do jogo, uma página por assunto
    const _ja = janelaIni("ajuda");
    const pg = AJUDA[paginaAjuda];
    ctx.fillStyle = "rgba(10,8,6,.97)"; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.textAlign = "center"; ctx.fillStyle = "#e8b23a"; ctx.font = "bold 22px system-ui, sans-serif"; ctx.fillText(pg.titulo, CX, 74);
    ctx.textAlign = "right"; ctx.fillStyle = "#8c7f6e"; ctx.font = "20px system-ui, sans-serif"; ctx.fillText("✕", 340, 36);
    ctx.textAlign = "left";
    let tam = 15, esp = 22, gap = 10, blocos;            // se o texto da página não couber acima das bolinhas, diminui a letra até caber
    for (; ; tam--) {
      ctx.font = tam + "px system-ui, sans-serif"; esp = Math.round(tam * 1.47); gap = Math.round(tam * 0.67);
      blocos = pg.itens.map(item => quebrar(item, 280));
      if (118 + blocos.reduce((t, ls) => t + ls.length * esp + gap, 0) - gap <= 530 || tam <= 10) break;
    }
    let y = 118;
    for (const ls of blocos) {
      ctx.fillStyle = "#e8b23a"; ctx.fillText("•", 28, y);
      ctx.fillStyle = "#f2e3c6";
      for (const l of ls) { ctx.fillText(l, 44, y); y += esp; }
      y += gap;
    }
    for (let k = 0; k < AJUDA.length; k++) {       // bolinhas: em que página você está
      ctx.fillStyle = k === paginaAjuda ? "#e8b23a" : "#4a4038"; ctx.beginPath(); ctx.arc(CX + (k - (AJUDA.length - 1) / 2) * 16, 548, 4, 0, 7); ctx.fill();
    }
    ctx.textAlign = "center"; ctx.font = "15px system-ui, sans-serif";
    [[70, "‹ Anterior", paginaAjuda > 0], [180, "Fechar", true], [290, "Próxima ›", paginaAjuda < AJUDA.length - 1]].forEach(([x, t, on]) => {
      pilula(x - 50, 572, 100, 40, on ? "rgba(242,227,198,.07)" : "rgba(242,227,198,.02)", on ? "rgba(232,178,58,.8)" : "rgba(242,227,198,.12)", 1.2);
      ctx.fillStyle = on ? "#f2e3c6" : "#4a4038"; ctx.fillText(t, x, 597);
    });
    ctx.textAlign = "left";
    janelaFim(_ja);  }
  ctx.restore();
}
