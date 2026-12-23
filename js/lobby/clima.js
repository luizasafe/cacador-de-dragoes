// Caçador de Dragão · clima e partículas do lobby
// Clima do lobby: o fundo acompanha o dragão escolhido. Tudo é calculado a partir de "tempo", sem guardar partículas.
const sorteioFixo = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };   // número "aleatório" que é sempre o mesmo para o mesmo n
function brilhoRedondo(x, y, r, cor, alfa) {        // mancha de luz que some nas bordas (cor = "r,g,b")
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${cor},${alfa})`); g.addColorStop(1, `rgba(${cor},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function desenharClimaBranco() {                   // lobby do Dragão Celestial: céu estrelado com Via Láctea, nebulosas, constelações, estrela cadente, planeta de anel dourado, ilhas flutuantes e um mar de nuvens estelares; o rugido acende tudo
  const T = tempo, CHAO = 578, sf = sorteioFixo, D = dragLobby && dragLobby.id === "branco" ? dragLobby : null, F = D ? D.juba : 0;
  const g = ctx.createLinearGradient(0, 0, 0, CHAO); [[0, "#04030d"], [0.4, "#110c33"], [0.75, "#2d1a58"], [1, "#6b3f84"]].forEach(([p, c]) => g.addColorStop(p, c));
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  ctx.save();
  ctx.save(); ctx.translate(CX, 200); ctx.rotate(-0.5); ctx.globalCompositeOperation = "lighter";   // Via Láctea: faixa de luz com poeira de estrelas
  for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate((k - 2) * 110, Math.sin(k * 1.7) * 14); ctx.scale(1, 0.22); brilhoRedondo(0, 0, 150, k % 2 ? "190,150,255" : "150,170,255", 0.1 + 0.03 * Math.sin(T * 0.4 + k)); ctx.restore(); }
  ctx.fillStyle = "#fff";
  for (let k = 0; k < 90; k++) { ctx.globalAlpha = 0.15 + 0.5 * sf(k + 950) * (0.6 + 0.4 * Math.sin(T * (0.7 + sf(k)) + k)); ctx.fillRect((sf(k + 700) - 0.5) * 620, (sf(k + 800) + sf(k + 900) - 1) * 34, 1.1, 1.1); }
  ctx.restore();
  for (let k = 0; k < 52; k++) {                    // estrelas que piscam (algumas douradas, algumas com brilho em cruz)
    const tw = Math.max(0, Math.sin(T * (0.8 + sf(k + 5)) + k * 1.9)), x = W * sf(k + 1), y = 340 * Math.pow(sf(k + 61), 1.3);
    ctx.globalAlpha = (0.25 + 0.6 * tw) * (1 - sf(k + 61) * 0.5); ctx.fillStyle = ctx.strokeStyle = k % 5 === 0 ? "#ffe3a0" : "#f2eeff";
    ctx.beginPath(); ctx.arc(x, y, 0.6 + 0.9 * sf(k + 9), 0, 7); ctx.fill();
    if (k % 9 === 0) { const r = 2.5 + 3.5 * tw; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  brilhoRedondo(270, 175, 120, "225,210,255", 0.14 + 0.04 * Math.sin(T * 0.5) + 0.1 * F);   // lua grande, com halo
  ctx.fillStyle = "#f6f1ff"; ctx.beginPath(); ctx.arc(270, 175, 22, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(170,160,210,.45)"; for (const [dx, dy, r] of [[-7, -5, 5], [6, 4, 7], [-3, 9, 3.5], [8, -9, 3]]) { ctx.beginPath(); ctx.arc(270 + dx, 175 + dy, r, 0, 7); ctx.fill(); }
  ctx.globalCompositeOperation = "lighter";         // nebulosas que derivam devagar
  [[70, 250, 150, "140,90,255", 0.13], [290, 330, 160, "255,190,100", 0.07], [180, 120, 140, "90,120,255", 0.10], [40, 400, 120, "255,140,200", 0.06]].forEach(([x, y, r, c, al], j) => {
    ctx.save(); ctx.translate(x + Math.sin(T * 0.12 + j) * 14, y + Math.cos(T * 0.1 + j) * 8); ctx.scale(1.3, 0.7); brilhoRedondo(0, 0, r, c, al * (1 + 0.8 * F)); ctx.restore(); });
  ctx.globalCompositeOperation = "source-over";
  [CONST_DRAGAO, [[168, 168], [200, 156], [222, 184], [190, 200]]].forEach((pts, j) => {   // constelações
    ctx.strokeStyle = `rgba(207,196,255,${0.16 + 0.1 * Math.sin(T * 0.6 + j * 2)})`; ctx.lineWidth = 0.7; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    pts.forEach(([x, y], i) => { const tw = Math.min(1, 0.5 + 0.5 * Math.sin(T * 1.3 + i * 1.7 + j) + (j === 0 ? Math.max(0, 1 - Math.abs(i - (T * 0.35) % (pts.length + 3))) : 0)), cab = j === 0 && i >= pts.length - 4; ctx.fillStyle = "#ffe9b0"; ctx.globalAlpha = 0.12 + 0.1 * tw; ctx.beginPath(); ctx.arc(x, y, cab ? 5 : 3.8, 0, 7); ctx.fill(); ctx.globalAlpha = 0.55 + 0.4 * tw; ctx.beginPath(); ctx.arc(x, y, cab ? 2.2 : 1.5, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1; });
  { const ci = T / 6.5, n = Math.floor(ci), u = (ci - n) * 6.5 / 1.1;   // estrela cadente a cada poucos segundos
    if (u < 1) { const x = 60 + 280 * sf(n + 31) - 150 * u, y = 150 + 110 * sf(n + 37) + 80 * u, gl = ctx.createLinearGradient(x, y, x + 64, y - 34); gl.addColorStop(0, "rgba(255,240,200,1)"); gl.addColorStop(1, "rgba(255,200,120,0)");
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.sin(Math.PI * u); ctx.strokeStyle = gl; ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 64, y - 34); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; } }
  { const bx = 300, by = 240, pu = 0.5 + 0.5 * Math.sin(T * 0.9);   // Coração Estelar: o buraco negro que sobrou da estrela-mãe, de onde o dragão nasceu
    ctx.save(); ctx.globalCompositeOperation = "lighter"; brilhoRedondo(bx, by, 80, "255,200,110", 0.2 + 0.05 * pu + 0.12 * F);
    ctx.translate(bx, by); ctx.rotate(T * 0.05);
    for (let k = 0; k < 14; k++) { const an = k * Math.PI * 2 / 14, r0 = 19, r1 = 19 + 22 + 14 * Math.sin(T * 0.7 + k * 2.1); ctx.fillStyle = `rgba(255,215,140,${0.07 + 0.04 * Math.sin(T + k)})`; ctx.beginPath(); ctx.moveTo(Math.cos(an - 0.06) * r0, Math.sin(an - 0.06) * r0); ctx.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); ctx.lineTo(Math.cos(an + 0.06) * r0, Math.sin(an + 0.06) * r0); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.fillStyle = "#020108"; ctx.beginPath(); ctx.arc(bx, by, 17, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(255,222,150,${0.6 + 0.25 * pu})`; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(bx, by, 18, 0, 7); ctx.stroke();   // anel de luz em volta do vazio
    ctx.strokeStyle = "rgba(255,200,120,0.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(bx, by, 46, 5, -0.12, 0, 7); ctx.stroke();   // disco de matéria visto de lado
    ctx.strokeStyle = "rgba(255,236,190,0.6)"; ctx.beginPath(); ctx.ellipse(bx, by, 33, 3.2, -0.12, 0, 7); ctx.stroke();
    ctx.strokeStyle = "rgba(255,210,140,0.25)"; ctx.beginPath(); ctx.ellipse(bx, by, 27, 20, 0, Math.PI, Math.PI * 2); ctx.stroke();   // luz entortada por cima
    ctx.restore(); }
  const ilha = (x, y0, w, h, ph, pagode) => {      // ilha flutuante: rocha pendurada, topo com borda de luz e um pagode (ou um cristal)
    const y = y0 + Math.sin(T * 0.6 + ph) * 3;
    ctx.fillStyle = "#241552"; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w * 0.8, y + h * 0.45, x - w * 0.25, y + h * 0.7, x, y + h); ctx.bezierCurveTo(x + w * 0.25, y + h * 0.7, x + w * 0.8, y + h * 0.45, x + w, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3b2a78"; ctx.beginPath(); ctx.ellipse(x, y, w, 5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,220,140,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, w, 5, 0, 0, Math.PI); ctx.stroke();
    if (pagode) { ctx.fillStyle = "#1a0f3d";
      for (let k = 0; k < 3; k++) { const pw = 17 - k * 4, py = y - 2 - k * 11; ctx.fillRect(x - pw * 0.4, py - 9, pw * 0.8, 9); ctx.beginPath(); ctx.moveTo(x - pw, py - 8); ctx.quadraticCurveTo(x - pw * 0.4, py - 8, x, py - 15); ctx.quadraticCurveTo(x + pw * 0.4, py - 8, x + pw, py - 8); ctx.quadraticCurveTo(x, py - 5, x - pw, py - 8); ctx.fill(); }
      ctx.fillStyle = `rgba(255,215,140,${0.55 + 0.3 * Math.sin(T * 1.3)})`; ctx.fillRect(x - 1.5, y - 8, 3, 4);
    } else { const cy2 = y - 17;   // esfera armilar: anéis de ouro girando em volta de uma estrela
      ctx.fillStyle = "#1a0f3d"; ctx.fillRect(x - 6, y - 4, 12, 4); ctx.fillRect(x - 1.5, y - 10, 3, 6);
      ctx.strokeStyle = "rgba(255,214,140,.85)"; ctx.lineWidth = 1.1;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, cy2, 13 * Math.abs(Math.cos(T * 0.5 + i * 1.05)) + 0.5, 13, i * 0.5 - 0.5, 0, 7); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(x, cy2, 15, 4, 0, 0, 7); ctx.stroke();
      ctx.globalCompositeOperation = "lighter"; brilhoRedondo(x, cy2, 20, "255,215,130", 0.3 + 0.12 * Math.sin(T * 1.6 + ph)); ctx.fillStyle = "#fff3c8"; ctx.beginPath(); ctx.arc(x, cy2, 2, 0, 7); ctx.fill(); ctx.globalCompositeOperation = "source-over"; }
  };
  ilha(52, 452, 34, 30, 0, true); ilha(312, 404, 22, 22, 2, false);
  const nuvem = (base, amp, f, vel, ph, c1, c2, rim) => {   // mar de nuvens estelares: camadas de nuvem violeta com borda dourada, derivando devagar
    const fy = x => base - amp * (0.6 * Math.abs(Math.sin(x * f + ph + T * vel)) + 0.4 * Math.abs(Math.sin(x * f * 2.3 + ph * 2 - T * vel * 0.7)));
    const gr = ctx.createLinearGradient(0, base - amp, 0, CHAO); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(-10, CHAO + 2); for (let x = -10; x <= W + 10; x += 6) ctx.lineTo(x, fy(x)); ctx.lineTo(W + 10, CHAO + 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(255,214,140,${rim})`; ctx.lineWidth = 1.3; ctx.beginPath(); for (let x = -10; x <= W + 10; x += 6) x === -10 ? ctx.moveTo(x, fy(x)) : ctx.lineTo(x, fy(x)); ctx.stroke();
  };
  nuvem(522, 26, 0.022, 0.05, 0.8, "#5a3a94", "#2b1a5a", 0.25);
  nuvem(548, 18, 0.03, -0.06, 2.4, "#7a52a8", "#3a2270", 0.35);
  nuvem(566, 10, 0.045, 0.08, 4.1, "#9a68b0", "#4a2a80", 0.45);
  ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < 8; k++) { const r = 80 + 60 * sf(k + 11), vai = (T * (5 + 8 * sf(k + 111)) * (k % 2 ? 1 : -1) + sf(k + 211) * (W + 2 * r)) % (W + 2 * r), x = (vai + W + 2 * r) % (W + 2 * r) - r;   // faixas de bruma estelar (lilás e dourada)
    ctx.save(); ctx.translate(x, 330 + k * 28 + Math.sin(T * 0.4 + k) * 10); ctx.scale(1, 0.42); brilhoRedondo(0, 0, r, k % 3 ? "190,160,255" : "255,205,130", 0.05 + 0.06 * (k / 7)); ctx.restore(); }
  if (F > 0) brilhoRedondo(CX, 290, 260, "255,225,160", 0.12 * F);
  const o = D && D.onda;   // anel de luz do rugido (dourado)
  if (o) { brilhoRedondo(o.x, o.y, 90 + o.r * 0.3, "255,232,180", 0.16 * o.f); for (const [m, al] of [[1, 0.5], [0.78, 0.26]]) { ctx.lineWidth = m === 1 ? 3 : 2; ctx.strokeStyle = `rgba(255,236,185,${al * o.f})`; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * m, 0, 7); ctx.stroke(); } }
  ctx.globalCompositeOperation = "source-over";
  for (let k = 0; k < 40; k++) {                    // poeira de estrelas que sobe das nuvens (alguns grãos brilham em cruz)
    const a = sf(k + 311), b = sf(k + 411), c = sf(k + 511), x = ((a * W + Math.sin(T * 0.5 + k) * 14) % W + W) % W, y = CHAO + 10 - ((T * (6 + 12 * c) + b * 900) % (CHAO + 20));
    ctx.globalAlpha = (0.3 + 0.5 * c) * (0.6 + 0.4 * Math.sin(T * 2 + k * 3)); ctx.fillStyle = ctx.strokeStyle = k % 3 === 0 ? "#ffe3a0" : k % 3 === 1 ? "#f2eaff" : "#c9b4ff";
    if (k % 6 === 0) { ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + 3, y); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x, y, 0.8 + 1.2 * b, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function desenharClimaLobby() {
  if (DRAGOES[dragaoSel].id === "branco") { desenharClimaBranco(); return; }
  if (DRAGOES[dragaoSel].id === "pedra") { desenharClimaPedra(); return; }
  const T = tempo, fogo = DRAGOES[dragaoSel].id === "fogo", CHAO = 578;   // CHAO = topo das abas
  const g = ctx.createLinearGradient(0, 0, 0, CHAO);
  (fogo ? ["#120c0b", "#1d100c", "#45170b"] : ["#0a1110", "#0c1c17", "#10382a"]).forEach((c, i) => g.addColorStop(i / 2, c));
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);   // sangria de 20 px: cobre a tela inteira mesmo com o tremor
  ctx.save();
  if (fogo) {                                       // calor subindo do chão e brasas que sobem balançando
    ctx.globalCompositeOperation = "lighter";
    const calor = dragLobby && dragLobby.id === "fogo" ? dragLobby.calor : 0;   // o fundo esquenta quando o dragão se prepara
    brilhoRedondo(CX, CHAO + 20, 250, "255,90,20", 0.20 + 0.05 * Math.sin(T * 1.7) + 0.14 * calor);
    for (let k = 0; k < 46; k++) {
      const a = sorteioFixo(k + 1), b = sorteioFixo(k + 101), c = sorteioFixo(k + 201);
      const t = (T / (5 + 5 * a) + b) % 1;          // 0 = nasce embaixo, 1 = apaga no alto
      const x = c * W + Math.sin(T * (0.7 + a) + k) * 14, y = CHAO - t * (300 + 260 * b);
      const alfa = Math.min(1, t * 8) * (1 - t) * (0.75 + 0.25 * Math.sin(T * 9 + k)), r = 0.8 + 1.6 * a;
      ctx.fillStyle = `rgba(255,110,30,${alfa * 0.22})`; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,190,90,${alfa})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  } else {                                          // névoa verde que desliza para os lados e vaga-lumes lentos
    const o = dragLobby && dragLobby.id === "jade" && dragLobby.onda;   // anel de luz da pérola (só na captura)
    const emp = (x, y, amp) => { if (!o) return [0, 0, 0]; const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy) || 1, b = Math.exp(-(((d - o.r) / 55) ** 2)) * o.f; return [dx / d * b * amp, dy / d * b * amp, b]; };   // o anel empurra para fora e acende
    if (o) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      brilhoRedondo(o.x, o.y, 110 + o.r * 0.35, "170,255,225", 0.20 * o.f);
      ctx.lineWidth = 3; ctx.strokeStyle = `rgba(170,255,225,${0.5 * o.f})`; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.stroke();
      if (o.f2 > 0) { ctx.lineWidth = 2; ctx.strokeStyle = `rgba(210,255,235,${0.32 * o.f2})`; ctx.beginPath(); ctx.arc(o.x, o.y, o.r2, 0, 7); ctx.stroke(); }   // segundo anel, mais atrasado
      ctx.restore();
    }
    for (let k = 0; k < 14; k++) {
      const a = sorteioFixo(k + 11), b = sorteioFixo(k + 111), r = 80 + 60 * a;
      const vai = (T * (5 + 9 * b) * (k % 2 ? 1 : -1) + sorteioFixo(k + 211) * (W + 2 * r)) % (W + 2 * r);
      let x = (vai + W + 2 * r) % (W + 2 * r) - r, y = 200 + (k / 13) * 380 + Math.sin(T * 0.4 + k) * 12;
      const [ex, ey, eb] = emp(x, y, 30); x += ex; y += ey;      // a névoa se abre quando o anel passa
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.42);   // achatada, como uma faixa de neblina
      brilhoRedondo(0, 0, r, "90,220,160", 0.07 + 0.07 * (k / 13) + 0.08 * eb);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < 18; k++) {
      const a = sorteioFixo(k + 311), b = sorteioFixo(k + 411);
      let x = a * W + Math.sin(T * 0.35 + k * 2) * 22, y = 90 + b * 470 + Math.cos(T * 0.27 + k) * 18;
      const [ex, ey, eb] = emp(x, y, 42); x += ex; y += ey;      // os vaga-lumes são empurrados e acendem; depois voltam devagar
      const alfa = Math.min(1, Math.max(0, Math.sin(T * (0.6 + a) + k * 1.9)) * 0.8 + eb * 0.9);
      ctx.fillStyle = `rgba(140,255,200,${alfa * 0.2})`; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(210,255,225,${alfa})`; ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
