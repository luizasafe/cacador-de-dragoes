// Caçador de Dragão · desenho do dragão no lobby
// Abre o grupo de desenho de um botão do lobby (feche com ctx.restore()) e diz se o dedo está sobre ele. Com "reduzir movimento", não encolhe.
function toqueLobby(id, r) {
  pressao(id, r.x, r.y, r.w, r.h, !reduzirMov);
  return toqueAtual !== null && dentroDe(toqueAtual, r);
}
function caixaRedonda(x, y, w, h, raio) {          // caminho de retângulo com cantos redondos (funciona em aparelhos antigos)
  ctx.beginPath(); ctx.moveTo(x + raio, y);
  ctx.arcTo(x + w, y, x + w, y + h, raio); ctx.arcTo(x + w, y + h, x, y + h, raio);
  ctx.arcTo(x, y + h, x, y, raio); ctx.arcTo(x, y, x + w, y, raio); ctx.closePath();
}
function desenharDragaoLobby() {                   // o dragão escolhido, passeando no meio da tela, 
  moverDragaoLobby(dtQuadro);
  const K = DRAGOES[dragaoSel].cores, T = tempo, D = dragLobby, B = D.corpo, n = B.length - 1, centro = LOBBY_ANDA.centro, C = 5;
  if (D.adormecido) {                               // adormecido, boiando na água: poça escura e marolas que se abrem e somem, sempre se mexendo
    const wx = centro[0], wy = centro[1] + 26;
    ctx.save();
    const g = ctx.createRadialGradient(wx, wy, 10, wx, wy, 130); g.addColorStop(0, "rgba(8,34,30,0.55)"); g.addColorStop(1, "rgba(8,34,30,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(wx, wy, 135, 82, 0, 0, 7); ctx.fill();
    for (let k = 0; k < 4; k++) {
      const c = T / 9 + k / 4, t = c - Math.floor(c), rr = 56 + 92 * t, a = Math.sin(Math.PI * t) * 0.42;
      ctx.strokeStyle = `rgba(160,235,215,${a})`; ctx.lineWidth = 1.6 - 0.8 * t;
      ctx.beginPath(); for (let q = 0; q <= 48; q++) { const an = q / 48 * 2 * Math.PI, w = 1 + 0.02 * Math.sin(an * 3 + T * 0.6 + k); const x = wx + Math.cos(an) * rr * w, y = wy + Math.sin(an) * rr * 0.56 * w; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.stroke();
    }
    ctx.lineCap = "round"; ctx.strokeStyle = "rgba(190,245,230,0.18)"; ctx.lineWidth = 1.2;   // pequenos reflexos que cintilam
    for (let k = 0; k < 7; k++) { const a2 = k * 2.4 + 0.5, px = wx + Math.cos(a2) * (60 + 18 * (k % 3)), py = wy + Math.sin(a2) * 36 + 4, l = 5 + 3 * Math.sin(T * 0.7 + k * 1.7); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 0.6 + k * 2.1); ctx.beginPath(); ctx.moveTo(px - l, py); ctx.lineTo(px + l, py); ctx.stroke(); }
    ctx.restore();
  }
  const tg = (A, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / l, (b.y - a.y) / l]; };   // direção do corpo no ponto i
  // 1) posição de cada ponto com uma ondulação lateral leve (a cauda mexe mais que a cabeça)
  const P = B.map((q, i) => { const [tx, ty] = tg(B, i), u = i / n, off = D.adormecido ? 0 : (0.8 + 3.2 * (1 - u) * (1 - u)) * Math.sin(i * 3 * 2 * Math.PI / 70 + T * 2.4); return { x: q.x - ty * off, y: q.y + tx * off }; });
  const TG = P.map((_, i) => tg(P, i));
  const resp = 1 + 0.03 * Math.sin(T * 2.2);       // o corpo "respira": engrossa e afina bem de leve
  const larg = i => LOBBY_ANDA.larg * resp * Math.min(1, 0.4 + 0.6 * Math.min(1, i / 40));   // fino na ponta da cauda, grosso daí para a frente
  const faixa = (a, b, extra) => {                 // forma do corpo entre os pontos a e b (largura variável)
    ctx.beginPath();
    for (let i = a; i <= b; i++) { const w = larg(i) / 2 + extra, [tx, ty] = TG[i], x = P[i].x - ty * w, y = P[i].y + tx * w; if (i > a) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    for (let i = b; i >= a; i--) { const w = larg(i) / 2 + extra, [tx, ty] = TG[i]; ctx.lineTo(P[i].x + ty * w, P[i].y - tx * w); }
    ctx.closePath();
  };
  const pedaco = (a, b) => {                       // desenha o corpo entre os pontos a e b: contorno, pele, brilho e escamas
    faixa(a, b, 2.5); ctx.fillStyle = K.contorno; ctx.fill();
    faixa(a, b, 0); ctx.fillStyle = K.pele; ctx.fill();
    ctx.save(); faixa(a, b, 0); ctx.clip();        // brilho e escamas ficam só dentro da pele
    const linha = () => { ctx.beginPath(); for (let i = a; i <= b; i++) { if (i > a) ctx.lineTo(P[i].x, P[i].y); else ctx.moveTo(P[i].x, P[i].y); } ctx.stroke(); };
    ctx.lineWidth = 9; ctx.strokeStyle = K.brilho; linha();
    ctx.lineCap = "butt"; ctx.lineDashOffset = a * PASSO_LOBBY;   // as escamas continuam de um pedaço para o outro sem quebrar o ritmo
    ctx.setLineDash(K.d1); ctx.lineWidth = 15; ctx.strokeStyle = K.sombra; linha();
    if (K.d2) { ctx.setLineDash(K.d2); ctx.lineWidth = K.larg2; ctx.strokeStyle = K.ouro; linha(); } ctx.setLineDash([]);
    ctx.restore();
  };
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  // brilho suave atrás do dragão, pulsando devagar
  const g = ctx.createRadialGradient(centro[0], centro[1], 10, centro[0], centro[1], 170); g.addColorStop(0, K.brilho); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.09 + 0.04 * Math.sin(T * 1.3); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(centro[0], centro[1], 170, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  if (K.juba) { const F2 = D.juba || 0; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";   // Celestial: aura de luz em volta do corpo (mais forte no rugido)
    for (const [lw, al] of [[44, 0.035], [28, 0.05]]) { ctx.strokeStyle = `rgba(255,238,200,${(al + 0.012 * Math.sin(T * 1.6)) * (1 + 1.2 * F2)})`; ctx.lineWidth = lw; ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke(); }
    ctx.restore(); }
  // 3) pernas (Fogo e Pedra), por baixo do corpo; os pés vão e vêm como se ele andasse
  if (K.pernas) for (const [f, fase] of [[0.3, 0], [0.55, Math.PI], [0.8, 0]]) {
    const i = Math.floor(n * f), p = P[i], [ux, uy] = TG[i], nx = -uy, ny = ux, w = larg(i) / 2;
    for (const s of [-1, 1]) {
      const bal = 5 * Math.sin((K.pedra ? D.passo : T) * 3.6 + fase + (s > 0 ? Math.PI : 0));
      const e = [p.x + nx * s * (w - 2), p.y + ny * s * (w - 2)], j = [e[0] + nx * s * 9 - ux * 5, e[1] + ny * s * 9 - uy * 5], ft = [j[0] + nx * s * 4 + ux * (6 + bal), j[1] + ny * s * 4 + uy * (6 + bal)];
      for (const [lw, cor] of [[8, K.contorno], [5, K.perna]]) { ctx.lineWidth = lw; ctx.strokeStyle = cor; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(j[0], j[1]); ctx.lineTo(ft[0], ft[1]); ctx.stroke(); }
      if (K.pedra) { pataPedra(ft[0], ft[1], Math.atan2(ny * s * 0.8 + uy * 0.6, nx * s * 0.8 + ux * 0.6), K); continue; }
      ctx.lineWidth = 1.6; ctx.strokeStyle = K.ouro; const ga = Math.atan2(ny * s, nx * s);
      for (const d of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(ft[0], ft[1]); ctx.lineTo(ft[0] + Math.cos(ga + d) * 6.5, ft[1] + Math.sin(ga + d) * 6.5); ctx.stroke(); }
    }
  }
  // 4) nadadeira dourada na ponta da cauda, abanando (desenhada antes do corpo, que cobre a base dela)
  if (K.pedra) caudaPedra(P[0], P[3]);
  else { const a = P[0], b = P[3], ang = Math.atan2(a.y - b.y, a.x - b.x) + Math.sin(T * 2.4) * 0.3;
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang); ctx.scale(1.3, 1.3);
    ctx.fillStyle = K.juba ? K.lilas : K.ouro; ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -9, 22, -3); ctx.quadraticCurveTo(14, 0, 22, 3); ctx.quadraticCurveTo(10, 9, 0, 0); ctx.fill(); ctx.stroke();
    if (K.juba) estrela4(20, 0, 1.6 + 0.6 * Math.sin(T * 3), K.ouro);
    ctx.restore(); }
  if (K.juba) { const a = P[0], b = P[3], base = Math.atan2(a.y - b.y, a.x - b.x);   // pincel de juba na ponta da cauda, balançando
    for (let k = 0; k < 9; k++) { const f = (k - 4) / 4, sw = Math.sin(T * 2.2 + k * 0.8) * 0.18; mecha(a.x, a.y, base + f * 0.8 + sw, 32 + 14 * (1 - Math.abs(f)), 2.8, f * 0.5, 0.35, k, k % 2 ? K.lilas : K.luar, null); } }
  // 5) corpo em pedaços, da cauda para a cabeça: o pedaço mais perto da cabeça fica por cima (cada pedaço invade 1 ponto do próximo, para não aparecer emenda)
  for (let a = 0; a < n; a += C) {
    const b = Math.min(n, a + C + 1);
    for (let i = a; i < Math.min(n, a + C); i++) {   // espinhos nas costas (um a cada 7 pontos); saem por baixo do corpo
      if (i < 9 || i >= n - 14 || i % (K.juba ? 4 : 7) !== 0) continue;
      const p = P[i], [ux, uy] = TG[i], nx = -uy, ny = ux, w = larg(i) / 2 + 1, tam = 3 + 4 * Math.min(1, i / 50);
      if (K.juba) { const sw = Math.sin(T * 2 + i * 0.5) * 0.16, L = 7 + 8 * Math.min(1, i / 50);   // Dragão Branco: tufos de juba nas costas, em vez de espinhos
        for (const s of [-1, 1]) tufo(p.x + nx * s * (w - 2.5), p.y + ny * s * (w - 2.5), Math.atan2(ny * s * 0.8 - uy * 0.7, nx * s * 0.8 - ux * 0.7) + sw, L, 2.6, 0.15, i % 8 ? K.lilas : K.ouro, K.contorno);
        continue; }
      ctx.lineWidth = 1.2; ctx.strokeStyle = K.contorno; ctx.fillStyle = K.ouro;
      if (K.pedra) { ctx.fillStyle = K.focinho; ctx.beginPath(); ctx.arc(p.x + nx * (w + 0.5), p.y + ny * (w + 0.5), 1.4 + tam * 0.36, 0, 7); ctx.fill(); ctx.stroke(); continue; }   // Pedra: seixos redondos em vez de espinhos
      ctx.beginPath(); ctx.moveTo(p.x + nx * w - ux * 3.5, p.y + ny * w - uy * 3.5); ctx.lineTo(p.x + nx * (w + tam) - ux * 6, p.y + ny * (w + tam) - uy * 6); ctx.lineTo(p.x + nx * w + ux * 3.5, p.y + ny * w + uy * 3.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    pedaco(a, b);
  }
  if (K.pedra) detalhesPedra(P, TG);                // Pedra: o núcleo de luz e os cristais do dorso (js/lobby/dragao-pedra.js)
  if (K.juba) for (let i = 14; i < n - 14; i += 28) {   // Celestial: estrelas piscando pelo corpo (por cima da pele), alternando os lados
    const p = P[i], [ux, uy] = TG[i], sd = (i / 28 | 0) % 2 ? 1 : -1;
    estrela4(p.x - uy * sd * 3.5, p.y + ux * sd * 3.5, 1.3 + 0.8 * Math.max(0, Math.sin(T * 3 + i)), K.ouro);
  }
  if (K.juba) { const cr = (T * 50) % (P.length + 60) - 30; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round"; ctx.lineJoin = "round";   // reflexo de estrela que corre pelo corpo
    for (const [lw, al, w] of [[15, 0.18, 18], [6, 0.6, 11]]) for (let i = Math.max(1, Math.ceil(cr - w)); i <= Math.min(P.length - 1, Math.floor(cr + w)); i++) { ctx.strokeStyle = `rgba(255,252,235,${al * (1 - Math.abs(i - cr) / w)})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(P[i - 1].x, P[i - 1].y); ctx.lineTo(P[i].x, P[i].y); ctx.stroke(); }
    ctx.restore(); }
  // 7) cabeça: balança de leve e respira; é desenhada depois dos cruzamentos, então nunca fica embaixo do corpo
  const cacando = (D.id === "fogo" && D.fase !== "ronda") || (D.id === "jade" && D.fase === "pegar"), treme = D.fase === "preparo" ? Math.sin(T * 26) * 0.07 * Math.sin(Math.PI * D.calor) : 0;
  const hp = P[n];
  let ha = cacando ? D.ang : Math.atan2(hp.y - P[n - 4].y, hp.x - P[n - 4].x);
  if (D.id === "fogo") {                            // a cabeça gira como uma mola amortecida: acelera e freia, sem pular de um ângulo para outro
    if (D.cab === undefined) { D.cab = ha; D.giroCab = 0; }
    const passo = Math.min(dtQuadro, 0.1) / 4, rigidez = D.fase === "bote" ? 140 : 55;
    for (let k = 0; k < 4; k++) { D.giroCab += (Math.atan2(Math.sin(ha - D.cab), Math.cos(ha - D.cab)) * rigidez - D.giroCab * 2 * Math.sqrt(rigidez)) * passo; D.cab += D.giroCab * passo; }
    ha = D.cab;
  }
  const dorme = !!D.adormecido, hAng = ha + (dorme ? 0 : Math.sin(T * 1.5) * 0.07) + treme, hEsc = LOBBY_ANDA.cabeca * (1 + (dorme ? 0.012 : 0.025) * Math.sin(T * (dorme ? 1.1 : 2.2)));
  olhosFechados = dorme; jubaFlare = D.juba || 0; jubaTam = 1; ctx.save(); ctx.translate(hp.x, hp.y); ctx.scale(hEsc, hEsc); desenharCabeca({ x: 0, y: 0 }, hAng); ctx.restore(); olhosFechados = false; jubaFlare = 0; jubaTam = 0.62;
  if (dorme) {                                      // "Z z Z" subindo da cabeça
    ctx.save(); ctx.textAlign = "center";
    for (let k = 0; k < 3; k++) { const c = T / 3.2 + k / 3, t = c - Math.floor(c); ctx.globalAlpha = Math.sin(Math.PI * t) * 0.9; ctx.fillStyle = "#e8f6ee"; ctx.font = `bold ${10 + 9 * t}px system-ui, sans-serif`; ctx.fillText(k % 2 ? "z" : "Z", hp.x + 22 + t * 22 + Math.sin(t * 6 + k) * 3, hp.y - 14 - t * 46); }
    ctx.restore();
  }
  // 8) fumaça/brasas saindo do focinho (Fogo = brasas laranja; Jade = bolhinhas verdes; Pedra = poeira)
  { const bx = hp.x + Math.cos(hAng) * 43, by = hp.y + Math.sin(hAng) * 43, fogo = !K.galhada && !K.juba && !K.pedra;
    ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < (dorme ? 0 : 7); k++) {
      const c = T / 1.7 + k / 7, t = c - Math.floor(c), s = Math.sin(Math.floor(c) * 12.9898 + k * 78.233) * 43758.5453, r = s - Math.floor(s) - 0.5;   // r: número "aleatório" fixo de cada baforada
      const x = bx + Math.cos(hAng) * t * 28 - Math.sin(hAng) * r * t * 22, y = by + Math.sin(hAng) * t * 28 + Math.cos(hAng) * r * t * 22 - t * 16;
      ctx.globalAlpha = 0.75 * (1 - t); ctx.fillStyle = fogo ? (t < 0.45 ? "#ffc15a" : "#ff6a2a") : K.pedra ? (t < 0.45 ? "#8d867c" : "#5c5750") : K.juba ? (t < 0.45 ? "#ffffff" : "#a9d8ff") : (t < 0.45 ? "#d4fff0" : "#5fe0b0");
      ctx.beginPath(); ctx.arc(x, y, (fogo ? 1.4 : 1.2) + 2 * t, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
  if (D.id === "jade") { if (!dorme) desenharPerola(); }
  else if (D.fase === "baforada") desenharBaforada(hp.x + Math.cos(hAng) * 40, hp.y + Math.sin(hAng) * 40, hAng);
  // 9) estrelinhas piscando em volta
  ctx.globalCompositeOperation = "lighter";
  FAISCAS_LOBBY.forEach(([x, y], k) => {
    const b = Math.max(0, Math.sin(T * 1.6 + k * 2.3)); if (b <= 0) return;
    ctx.globalAlpha = 0.7 * b; ctx.fillStyle = K.ouro; const r = 1 + 2 * b;
    ctx.beginPath(); ctx.moveTo(x, y - r * 2.2); ctx.lineTo(x + r * 0.5, y - r * 0.5); ctx.lineTo(x + r * 2.2, y); ctx.lineTo(x + r * 0.5, y + r * 0.5); ctx.lineTo(x, y + r * 2.2); ctx.lineTo(x - r * 0.5, y + r * 0.5); ctx.lineTo(x - r * 2.2, y); ctx.lineTo(x - r * 0.5, y - r * 0.5); ctx.closePath(); ctx.fill();
  });
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.restore();
}
