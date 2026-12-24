// Caçador de Dragão · botão BATALHAR de cada dragão
const VEIAS_BOTAO = (() => {                        // veias de lava do botão do Fogo: linhas quebradas fixas (sorteio fixo), todas as vezes iguais
  const v = [];
  for (let k = 0; k < 8; k++) {
    let x = 10 + sorteioFixo(k + 500) * 195, y = 6 + sorteioFixo(k + 520) * 60, a = sorteioFixo(k + 540) * 6.28; const p = [[x, y]];
    for (let n = 0; n < 6; n++) { a += (sorteioFixo(k * 9 + n + 560) - 0.5) * 2.2; const l = 12 + sorteioFixo(k * 9 + n + 600) * 20; x += Math.cos(a) * l; y += Math.sin(a) * l * 0.55; p.push([Math.max(0, Math.min(215, x)), Math.max(0, Math.min(72, y))]); }
    v.push(p);
  }
  return v;
})();
function pontoRetanguloRedondo(u, x0, y0, x1, y1, r) {   // ponto que anda (u de 0 a 1) em volta de um retângulo de cantos redondos
  const w = x1 - x0 - 2 * r, h = y1 - y0 - 2 * r, q = Math.PI * r / 2, tot = 2 * w + 2 * h + 4 * q; let d = (((u % 1) + 1) % 1) * tot;
  if (d < w) return [x0 + r + d, y0]; d -= w;
  if (d < q) { const a = -Math.PI / 2 + d / r; return [x1 - r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]; } d -= q;
  if (d < h) return [x1, y0 + r + d]; d -= h;
  if (d < q) { const a = d / r; return [x1 - r + Math.cos(a) * r, y1 - r + Math.sin(a) * r]; } d -= q;
  if (d < w) return [x1 - r - d, y1]; d -= w;
  if (d < q) { const a = Math.PI / 2 + d / r; return [x0 + r + Math.cos(a) * r, y1 - r + Math.sin(a) * r]; } d -= q;
  if (d < h) return [x0, y1 - r - d]; d -= h;
  const a = Math.PI + d / r; return [x0 + r + Math.cos(a) * r, y0 + r + Math.sin(a) * r];
}
function desenharBotaoBatalha(trancado) {          // botão BATALHAR: um design próprio para cada dragão (TEMA_BATALHA_ATIVO = false volta ao botão de antes)
  const X = 72, Y = 485, L = 215, A = 72, T = tempo, id = DRAGOES[dragaoSel].id, tema = TEMA_BATALHA_ATIVO && (id === "fogo" || id === "jade" || id === "branco" || id === "pedra") ? id : "padrao";
  const pulso = 0.5 + 0.5 * Math.sin(T * 3), esc = ctx.getTransform().a, dim = trancado ? 0.45 : 1;
  if (tema === "padrao") {                          // botão original
    ctx.save(); ctx.shadowColor = `rgba(255,170,50,${0.55 + 0.45 * pulso})`; ctx.shadowBlur = (10 + 22 * pulso) * esc;
    ctx.fillStyle = trancado ? "#4a2a20" : "#9b3d24"; for (let k = 0; k < 2; k++) ctx.fillRect(X, Y, L, A); ctx.restore();
    if (trancado) { ctx.fillStyle = "rgba(14,11,9,0.45)"; ctx.fillRect(X, Y, L, A); }
    ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 2; ctx.strokeRect(X, Y, L, A);
    textoCentral("BATALHAR", 179.5, 530, "bold 25px system-ui, sans-serif", trancado ? "#8c7f6e" : "#fff0d2"); return;
  }
  ctx.save();
  if (tema === "pedra") {
    // ===== PEDRA: LAJE — bloco lascado com veios de luz azul. Enquanto a batalha dele não existe, fica apagada e avisa =====
    const pronto = batalhaPronta() && !trancado, laje = [[X + 6, Y + 8], [X + 40, Y + 2], [X + L - 52, Y + 4], [X + L - 8, Y], [X + L, Y + 30], [X + L - 6, Y + A - 6], [X + L - 60, Y + A], [X + 48, Y + A - 3], [X + 4, Y + A], [X - 2, Y + 38]];
    poligono(laje); ctx.strokeStyle = "#121116"; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.stroke();
    const g = ctx.createLinearGradient(0, Y, 0, Y + A); g.addColorStop(0, pronto ? "#8b8a8c" : "#56565c"); g.addColorStop(0.5, pronto ? "#5d5d64" : "#3b3b42"); g.addColorStop(1, "#26262c"); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(226,220,204,.35)"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.lineCap = "round"; const v = (pronto ? 0.55 : 0.12) + (pronto ? 0.35 : 0.08) * pulso;
    for (const p of [[[4, 30], [22, 36], [30, 52], [52, 60]], [[L - 4, 40], [L - 24, 34], [L - 34, 18], [L - 58, 10]]]) fissuraPedra(p.map(([x, y]) => [X + x, Y + y]), v);
    textoCentral(pronto || trancado ? "BATALHAR" : "EM CONSTRUÇÃO", 179.5, pronto || trancado ? 530 : 528, pronto || trancado ? "bold 25px system-ui, sans-serif" : "bold 18px system-ui, sans-serif", pronto ? "#fff0d2" : "#cbbfa9");
  } else if (tema === "fogo") {
    // ===== FOGO: PLACA DE MAGMA — obsidiana com veias de lava correndo, chifres de dragão nas pontas e labaredas por trás =====
    const cx = X + L / 2, placa = () => {
      ctx.beginPath(); ctx.moveTo(X + 30, Y + A); ctx.lineTo(X + L - 30, Y + A);
      ctx.quadraticCurveTo(X + L - 4, Y + A - 6, X + L + 4, Y + A / 2 + 6); ctx.quadraticCurveTo(X + L + 18, Y + 16, X + L + 10, Y - 15);   // chifre direito
      ctx.quadraticCurveTo(X + L - 14, Y - 1, X + L - 40, Y + 7); ctx.lineTo(cx + 36, Y + 7); ctx.quadraticCurveTo(cx, Y - 11, cx - 36, Y + 7);   // crista no meio
      ctx.lineTo(X + 40, Y + 7); ctx.quadraticCurveTo(X + 14, Y - 1, X - 10, Y - 15);                                                          // chifre esquerdo
      ctx.quadraticCurveTo(X - 18, Y + 16, X - 4, Y + A / 2 + 6); ctx.quadraticCurveTo(X + 4, Y + A - 6, X + 30, Y + A); ctx.closePath();
    };
    ctx.globalAlpha = dim; ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 13; k++) {                   // labaredas atrás da placa, saindo por cima
      const bx = X + 12 + k * 16.5, h = 12 + 9 * Math.sin(T * 4.4 + k * 1.9) + 6 * Math.sin(T * 7.1 + k), w = 10 + 3 * Math.sin(T * 3 + k);
      ctx.fillStyle = `rgba(255,${110 + 60 * Math.sin(T * 5 + k) | 0},40,0.38)`; ctx.beginPath(); ctx.moveTo(bx - w, Y + 14); ctx.quadraticCurveTo(bx - w * 0.2, Y + 14 - h * 0.6, bx + Math.sin(T * 6 + k) * 3, Y + 6 - h); ctx.quadraticCurveTo(bx + w * 0.2, Y + 14 - h * 0.6, bx + w, Y + 14); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.save(); ctx.shadowColor = `rgba(255,100,30,${(0.55 + 0.45 * pulso) * dim})`; ctx.shadowBlur = (12 + 22 * pulso) * esc;
    const g = ctx.createLinearGradient(0, Y - 10, 0, Y + A); g.addColorStop(0, "#150706"); g.addColorStop(0.6, "#2a0e08"); g.addColorStop(1, "#5a1c0a");
    ctx.fillStyle = g; placa(); ctx.fill(); ctx.restore();
    ctx.save(); placa(); ctx.clip(); ctx.translate(X, Y); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const calor = ctx.createLinearGradient(0, A, 0, 0); calor.addColorStop(0, "rgba(255,110,30,0.55)"); calor.addColorStop(0.7, "rgba(255,80,20,0)"); ctx.fillStyle = calor; ctx.globalAlpha = dim * (0.7 + 0.3 * pulso); ctx.fillRect(-20, 0, L + 40, A);
    ctx.globalAlpha = dim; ctx.globalCompositeOperation = "lighter";
    VEIAS_BOTAO.forEach((p, k) => {                  // lava correndo pelas rachaduras: brilho largo, brilho médio e um fio quente que anda
      const pul = 0.65 + 0.35 * Math.sin(T * 2.2 + k * 1.3);
      const tr = () => { ctx.beginPath(); p.forEach(([x, y], q) => q ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
      ctx.setLineDash([]); ctx.strokeStyle = `rgba(255,70,20,${0.20 * pul})`; ctx.lineWidth = 7; tr();
      ctx.strokeStyle = `rgba(255,130,40,${0.55 * pul})`; ctx.lineWidth = 2.6; tr();
      ctx.setLineDash([14, 22]); ctx.lineDashOffset = -T * (22 + 6 * (k % 3)); ctx.strokeStyle = `rgba(255,235,150,${0.85 * pul})`; ctx.lineWidth = 1.3; tr(); ctx.setLineDash([]);
    });
    for (let k = 0; k < 10; k++) {                   // brasas subindo
      const a = sorteioFixo(k + 700), b = sorteioFixo(k + 730), u = (T / (2 + 2 * a) + b) % 1, x = 12 + a * (L - 24) + Math.sin(T * 2 + k) * 4, y = A - u * (A + 4);
      ctx.globalAlpha = dim * Math.sin(Math.PI * u) * 0.85; ctx.fillStyle = "#ffcb6a"; ctx.beginPath(); ctx.arc(x, y, 0.9 + a, 0, 7); ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = dim; ctx.lineJoin = "miter"; ctx.strokeStyle = "#3a0f08"; ctx.lineWidth = 5; placa(); ctx.stroke();
    ctx.strokeStyle = trancado ? "#7a3a28" : "#ffb35a"; ctx.lineWidth = 1.8; placa(); ctx.stroke();
    ctx.fillStyle = "#ffd78a"; for (const [rx, ry] of [[X + 22, Y + A / 2 + 4], [X + L - 22, Y + A / 2 + 4]]) { ctx.beginPath(); ctx.arc(rx, ry, 2.4, 0, 7); ctx.fill(); }   // rebites dourados
    ctx.globalAlpha = 1; if (trancado) { ctx.fillStyle = "rgba(14,11,9,0.5)"; placa(); ctx.fill(); }
    if (!trancado) { ctx.shadowColor = "rgba(255,120,40,0.95)"; ctx.shadowBlur = 10 * esc; }
    textoCentral("BATALHAR", 179.5, 530, "bold 25px system-ui, sans-serif", trancado ? "#8c7f6e" : "#fff4d8");
  } else if (tema === "branco") {
    // ===== CELESTIAL: JANELA PARA O UNIVERSO — moldura de ouro com o espaço dentro: nebulosas, estrelas passando e estrela cadente de vez em quando =====
    const placa = () => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X + 14, Y + 4, L - 28, A - 8, 18) : ctx.rect(X + 14, Y + 4, L - 28, A - 8); };
    ctx.globalAlpha = dim;
    ctx.save(); ctx.shadowColor = `rgba(255,210,120,${(0.5 + 0.4 * pulso) * dim})`; ctx.shadowBlur = (10 + 18 * pulso) * esc; ctx.strokeStyle = "#1b1240"; ctx.lineWidth = 6.5; placa(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.strokeStyle = "#e9c65f"; ctx.lineWidth = 3; placa(); ctx.stroke();
    const g = ctx.createLinearGradient(X, Y, X + L, Y + A); g.addColorStop(0, "#050312"); g.addColorStop(0.5, "#150b3c"); g.addColorStop(1, "#06041a"); ctx.fillStyle = g; placa(); ctx.fill(); ctx.restore();   // fundo: espaço profundo
    ctx.save(); placa(); ctx.clip(); ctx.translate(X, Y); ctx.lineCap = "round";
    // UNIVERSO: faixa da Via Láctea, nebulosas que derivam devagar, 3 camadas de estrelas passando (as de perto andam mais rápido) e, de vez em quando, uma estrela cadente
    ctx.globalCompositeOperation = "lighter";
    ctx.save(); ctx.translate(L / 2, A / 2); ctx.rotate(-0.32); const via = ctx.createLinearGradient(0, -22, 0, 22); via.addColorStop(0, "rgba(150,120,255,0)"); via.addColorStop(0.5, "rgba(190,170,255,0.16)"); via.addColorStop(1, "rgba(150,120,255,0)"); ctx.fillStyle = via; ctx.fillRect(-L, -22, 2 * L, 44); ctx.restore();   // Via Láctea
    brilhoRedondo(L * 0.25 + 18 * Math.sin(T * 0.21), A * 0.55 + 6 * Math.sin(T * 0.33), 48, "150,80,255", 0.30);    // nebulosa violeta
    brilhoRedondo(L * 0.62 + 16 * Math.cos(T * 0.17), A * 0.35 + 5 * Math.cos(T * 0.29), 40, "255,90,170", 0.18);   // nebulosa rosa
    brilhoRedondo(L * 0.85 + 10 * Math.sin(T * 0.25 + 1), A * 0.7, 34, "70,190,255", 0.16);                           // nebulosa azul
    const W = L + 10;
    for (const [n, vel, r, alfa, sem] of [[38, 3.5, 0.55, 0.55, 1000], [20, 8, 0.85, 0.75, 1100], [9, 16, 1.25, 0.95, 1200]]) {   // camadas de estrelas: longe, meio e perto (quantas, velocidade em px/s, raio, brilho, semente)
      for (let k = 0; k < n; k++) {
        const x = ((sorteioFixo(sem + k) * W - T * vel) % W + W) % W - 5, y = 3 + sorteioFixo(sem + 50 + k) * (A - 6), tw = 0.6 + 0.4 * Math.sin(T * (1.5 + sorteioFixo(sem + 90 + k) * 3) + k), c = sorteioFixo(sem + 130 + k);
        ctx.globalAlpha = dim * alfa * tw; ctx.fillStyle = c < 0.2 ? "#ffd9a8" : c < 0.4 ? "#b8d4ff" : "#ffffff";
        ctx.beginPath(); ctx.arc(x, y, r * (0.8 + 0.4 * sorteioFixo(sem + 170 + k)), 0, 7); ctx.fill();
      }
    }
    const CICLO = 3.2, nc = Math.floor(T / CICLO), uc = (T - nc * CICLO) / 0.85;   // estrela cadente: a cada 3,2 s pode passar uma (nem sempre: ~55% das vezes), atravessando em 0,85 s
    if (!trancado && uc < 1 && sorteioFixo(nc + 1300) < 0.55) {
      const dir = sorteioFixo(nc + 1320) < 0.5 ? -1 : 1, ang = 0.06 + 0.07 * sorteioFixo(nc + 1330), dx = Math.cos(ang) * dir, dy = Math.sin(ang);   // quase na horizontal, pela faixa de cima: não passa atrás das letras
      const sx = dir > 0 ? -10 + sorteioFixo(nc + 1310) * 40 : L + 10 - sorteioFixo(nc + 1310) * 40, sy = 11 + sorteioFixo(nc + 1340) * 5;
      const hx = sx + dx * uc * 175, hy = sy + dy * uc * 175, cauda = 58 * Math.min(1, uc * 4), a = Math.min(1, uc * 6) * (1 - uc * uc);
      const tx = hx - dx * cauda, ty = hy - dy * cauda, rastro = ctx.createLinearGradient(hx, hy, tx, ty);
      rastro.addColorStop(0, `rgba(255,250,235,${0.95 * a})`); rastro.addColorStop(0.3, `rgba(200,190,255,${0.5 * a})`); rastro.addColorStop(1, "rgba(160,140,255,0)");
      ctx.globalAlpha = 1; ctx.strokeStyle = rastro; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
      const cab = ctx.createRadialGradient(hx, hy, 0, hx, hy, 10); cab.addColorStop(0, `rgba(255,255,245,${a})`); cab.addColorStop(0.35, `rgba(220,210,255,${0.45 * a})`); cab.addColorStop(1, "rgba(180,160,255,0)");
      ctx.fillStyle = cab; ctx.fillRect(hx - 10, hy - 10, 20, 20); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(hx, hy, 1.4, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = dim;
    ctx.strokeStyle = "rgba(233,198,95,0.8)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(11, 9, L - 22, A - 18, 13) : ctx.rect(11, 9, L - 22, A - 18); ctx.stroke();
    ctx.restore();
    if (!trancado) for (let k = 0; k < 3; k++) { const u = (T / 2.6 + k / 3) % 1, px = X + 30 + (L - 60) * ((k * 0.37 + 0.13) % 1), py = Y + 12 + (A - 24) * ((k * 0.61 + 0.2) % 1), r = 6 * Math.sin(Math.PI * u);   // estrelas que cintilam
      ctx.strokeStyle = "#fff3c8"; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.9 * Math.sin(Math.PI * u); ctx.beginPath(); ctx.moveTo(px - r, py); ctx.lineTo(px + r, py); ctx.moveTo(px, py - r); ctx.lineTo(px, py + r); ctx.stroke(); }
    ctx.globalAlpha = 1; if (trancado) { ctx.fillStyle = "rgba(14,11,9,0.55)"; placa(); ctx.fill(); }
    if (!trancado) { ctx.shadowColor = "rgba(255,205,110,0.9)"; ctx.shadowBlur = 8 * esc; }
    textoCentral("BATALHAR", 179.5, 530, "bold 25px system-ui, sans-serif", trancado ? "#8c7f6e" : "#fff1c4");
  } else {
    // ===== JADE: TABLETE DE JADE — pedra marmorizada, nuvens ruyi nas pontas, moldura de ouro e uma pérola de luz que percorre a borda =====
    const lobos = [[X + 22, Y + A / 2, 26], [X + L - 22, Y + A / 2, 26], [X + 30, Y + 15, 16], [X + 30, Y + A - 15, 16], [X + L - 30, Y + 15, 16], [X + L - 30, Y + A - 15, 16]];
    const tablete = () => { ctx.beginPath(); ctx.rect(X + 24, Y, L - 48, A); for (const [lx, ly, lr] of lobos) { ctx.moveTo(lx + lr, ly); ctx.arc(lx, ly, lr, 0, Math.PI * 2); } };   // retângulo + 6 lóbulos = nuvem ruyi nas pontas (todos no mesmo sentido: formam um só contorno)
    ctx.globalAlpha = dim;
    ctx.save(); ctx.shadowColor = `rgba(96,226,186,${(0.45 + 0.4 * pulso) * dim})`; ctx.shadowBlur = (10 + 18 * pulso) * esc; ctx.strokeStyle = "#0b2f2a"; ctx.lineWidth = 6.5; ctx.lineJoin = "round"; tablete(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.strokeStyle = trancado ? "#2f6a60" : "#a8f0d6"; ctx.lineWidth = 3.6; tablete(); ctx.stroke();   // aro claro: só a metade de fora aparece (o preenchimento cobre o resto e esconde as linhas entre os lóbulos)
    const g = ctx.createLinearGradient(X, Y, X + L, Y + A); g.addColorStop(0, "#0e4a3f"); g.addColorStop(0.5, "#2a9a82"); g.addColorStop(1, "#0f5446"); ctx.fillStyle = g; tablete(); ctx.fill(); ctx.restore();
    ctx.save(); tablete(); ctx.clip(); ctx.translate(X, Y); ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 6; k++) {                    // marmorizado da pedra: veios claros que derivam bem devagar
      ctx.strokeStyle = `rgba(190,255,225,${0.07 + 0.04 * Math.sin(T * 0.5 + k)})`; ctx.lineWidth = 3 + k % 3 * 2; ctx.beginPath();
      for (let x = -10; x <= L + 10; x += 8) { const y = 10 + k * 11 + 7 * Math.sin(x * 0.045 + T * 0.35 + k * 1.7) + 4 * Math.sin(x * 0.11 - T * 0.25 + k); x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgb(160,245,220)"; ctx.lineWidth = 1.1;
    for (let n = 0; n < 3; n++) { const u = (T / 6.5 + n / 3) % 1; ctx.globalAlpha = dim * 0.3 * (1 - u) * Math.min(1, u * 7); ctx.beginPath(); ctx.ellipse(L / 2, A / 2 + 3, 24 + u * 120, (8 + u * 42) * 0.85, 0, 0, 7); ctx.stroke(); }   // marolas
    const sx = -50 + ((T * 30) % (L + 120)), sh = ctx.createLinearGradient(sx, 0, sx + 40, A * 0.6); sh.addColorStop(0, "rgba(210,255,240,0)"); sh.addColorStop(0.5, "rgba(210,255,240,0.18)"); sh.addColorStop(1, "rgba(210,255,240,0)");
    ctx.globalAlpha = dim; ctx.fillStyle = sh; ctx.fillRect(0, 0, L, A);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = dim * 0.55; ctx.strokeStyle = "#e8d9a0"; ctx.lineWidth = 1.1;
    for (const sx2 of [1, -1]) {                     // espiral de nuvem em cada ponta
      const cx0 = sx2 > 0 ? 24 : L - 24, cy0 = A / 2; ctx.beginPath();
      for (let a = 0; a < 9; a += 0.25) { const r = 1.5 + a * 1.6, px = cx0 + sx2 * -Math.cos(a) * r * -1, py = cy0 + Math.sin(a) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = dim;
    const [x0, y0, x1, y1, rr] = [X + 14, Y + 9, X + L - 14, Y + A - 9, 14];                  // filete de ouro e a pérola de luz que dá a volta
    ctx.strokeStyle = "rgba(232,217,160,0.75)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y0, x1 - x0, y1 - y0, rr) : ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.stroke();
    if (!trancado) {
      ctx.globalCompositeOperation = "lighter";
      for (let k = 14; k >= 0; k--) { const [px, py] = pontoRetanguloRedondo(T * 0.14 - k * 0.008, x0, y0, x1, y1, rr), f = 1 - k / 14; ctx.globalAlpha = 0.85 * f * f; ctx.fillStyle = "#e8fff6"; ctx.beginPath(); ctx.arc(px, py, 0.8 + 2.6 * f, 0, 7); ctx.fill(); }   // cometa de luz
      const [px, py] = pontoRetanguloRedondo(T * 0.14, x0, y0, x1, y1, rr), h = ctx.createRadialGradient(px, py, 0, px, py, 12); h.addColorStop(0, "rgba(220,255,245,0.9)"); h.addColorStop(1, "rgba(120,240,200,0)"); ctx.globalAlpha = 1; ctx.fillStyle = h; ctx.fillRect(px - 12, py - 12, 24, 24);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1; if (trancado) { ctx.fillStyle = "rgba(14,11,9,0.55)"; tablete(); ctx.fill(); }
    if (!trancado) { ctx.shadowColor = "rgba(100,235,195,0.9)"; ctx.shadowBlur = 8 * esc; }
    textoCentral("BATALHAR", 179.5, 530, "bold 25px system-ui, sans-serif", trancado ? "#8c7f6e" : "#effff9");
  }
  ctx.restore();
}
