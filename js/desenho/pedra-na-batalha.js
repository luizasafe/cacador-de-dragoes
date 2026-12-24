// Caçador de Dragão · Dragão de Pedra na batalha: corpo, selos, avisos e cenário
// As runas, a cabeça, as rochas e a cauda são as mesmas do lobby (js/lobby/dragao-pedra.js).

function luzRunaBatalha(u) {                        // brilho da runa do lugar u (0 = fim do corpo visível, 1 = cabeça)
  if (selo.est === 1) return suave(((1 - selo.t / selo.tEst) * 1.1 - u) / 0.08);
  return selo.est === 2 ? 1 : selo.est === 3 ? 0 : 0.18 + 0.14 * Math.sin(tempo * 1.4 - u * 9);
}
function rochasPedraBatalha(vis, liga, K) {
  const cor = selo.pele > 0.5 ? { contorno: "#33363d", focinho: "#767a82", brilho: "#a4a8ae" } : K;   // endurecido: cinza, como o corpo
  for (let k = 1; k < vis.length - 1; k++) {
    const p = vis[k], a = vis[k - 1], b = vis[k + 1]; if (p.i % 3 !== 1 || !liga(a, p) || !liga(p, b)) continue;
    const l = Math.hypot(a.x - b.x, a.y - b.y) || 1, f = Math.min(1, 0.45 + 0.55 * (restantes - p.rank) / 36);   // afinam junto com a cauda
    rochasPedra(p.x, p.y, (a.x - b.x) / l, (a.y - b.y) / l, 10 * f, (p.i % 2 ? 8 : 11) * f, cor);
  }
}
function corpoPedraBatalha(vis, liga) {
  const linha = () => { ctx.beginPath(); vis.forEach((p, k) => { if (k === 0 || !liga(vis[k - 1], p)) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); ctx.stroke(); };
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (selo.pele > 0.02) {                           // virou pedra: casca cinza por cima da pele, com emendas de bloco
    ctx.globalAlpha = 0.92 * selo.pele; ctx.strokeStyle = "#33363d"; ctx.lineWidth = 27; linha(); ctx.strokeStyle = "#767a82"; ctx.lineWidth = 22; linha();
    ctx.strokeStyle = "#969aa1"; ctx.lineWidth = 9; linha();
    ctx.lineCap = "butt"; ctx.setLineDash([2, 19]); ctx.strokeStyle = "#3d4047"; ctx.lineWidth = 21; linha(); ctx.setLineDash([]); ctx.lineCap = "round";
  }
  if (selo.est === 3) { ctx.globalAlpha = 0.2 + 0.14 * Math.sin(tempo * 10); ctx.strokeStyle = "#ffe9a0"; ctx.lineWidth = 22; linha(); }   // rachado: o mesmo brilho dourado do Rugido e do Mergulho (hora de atacar)
  ctx.globalAlpha = 1;
  const fundo = vis.length ? vis[vis.length - 1].rank || 1 : 1;
  for (let k = 1; k < vis.length - 1; k++) {
    const p = vis[k], a = vis[k - 1], b = vis[k + 1]; if (p.tipo !== "normal" || !liga(a, p) || !liga(p, b)) continue;
    const ang = Math.atan2(a.y - b.y, a.x - b.x);
    if (p.i % 7 === 3) runaPedra(p.x, p.y, ang + Math.PI / 2, 4, p.i / 7 | 0, luzRunaBatalha(1 - p.rank / fundo));   // longe do número de vida, que fica a cada 7 partes
    else if (selo.est === 3 && p.i % 3 === 1) {     // rachaduras
      const c = Math.cos(ang), s = Math.sin(ang), q = (u, v) => [p.x + c * u - s * v, p.y + s * u + c * v];
      ctx.strokeStyle = "#35322c"; ctx.lineWidth = 1.7; ctx.beginPath(); [q(-3, -9), q(2, -4), q(-2, 1), q(3, 8)].forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    }
  }
  ctx.restore();
}
function selosNaBatalha() {                         // o alvo em volta de cada parte com selo: disco escuro, runa acesa e um arco que mostra a vida que falta
  if (selo.est !== 1) return;
  const Z = DRAGOES[dragaoSel].selos, surge = suave((selo.tEst - selo.t) / 0.35), pul = 0.5 + 0.5 * Math.sin(tempo * (selo.t < 1.8 ? 16 : 7));
  ctx.save(); ctx.lineCap = "round";
  selo.partes.forEach((p, k) => {
    const R = 17 + 22 * (1 - surge), falta = Math.max(0, Math.min(1, p.vida / (p.max * Z.vida)));
    ctx.globalAlpha = surge; ctx.globalCompositeOperation = "lighter"; brilhoRedondo(p.x, p.y, 34 + 5 * pul, AZUL_RUNA, 0.5); ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#0e2431"; ctx.beginPath(); ctx.arc(p.x, p.y, R - 2, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(143,216,242,.3)"; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#f2fcff"; ctx.beginPath(); ctx.arc(p.x, p.y, R, -Math.PI / 2, -Math.PI / 2 + 6.283 * falta); ctx.stroke();
    ctx.strokeStyle = "#ffd36b"; ctx.lineWidth = 2.4;   // quatro marcas douradas girando: "mire aqui"
    for (let j = 0; j < 4; j++) { const a = tempo * 1.6 + j * Math.PI / 2, r1 = R + 5 + 2 * pul; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1); ctx.lineTo(p.x + Math.cos(a) * (r1 + 5), p.y + Math.sin(a) * (r1 + 5)); ctx.stroke(); }
    runaPedra(p.x, p.y, 0, 6, k, 1);
  });
  ctx.restore();
}
function avisoDosSelos() {
  const Z = DRAGOES[dragaoSel].selos, e = selo.est, n = selo.partes.length, pul = 0.55 + 0.45 * Math.sin(tempo * (e === 1 ? 12 : 9)), cor = e === 3 ? "#ffd86a" : e === 2 ? "#c3c8cf" : "#8fe0ff";
  ctx.save();
  ctx.globalAlpha = (e === 2 ? 0.24 : 0.13) + pul * 0.16; ctx.strokeStyle = cor; ctx.lineWidth = 7; molduraTela(4);
  ctx.globalAlpha = 1; ctx.textAlign = "center";
  caixaRedonda(72, 82, 216, 43, 14); ctx.fillStyle = "rgba(12,22,31,.9)"; ctx.fill(); ctx.strokeStyle = corAlfa(cor, 0.85); ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = cor; ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText(e === 1 ? (n === 1 ? "QUEBRE O SELO: " : `QUEBRE OS ${n} SELOS: `) + Math.max(0, selo.t).toFixed(1) + "s" : e === 2 ? "VIROU PEDRA!" : "RACHOU! ATAQUE!", CX, 100, 200);
  barraB(83, 106, 194, 5, Math.max(0, Math.min(1, selo.t / selo.tEst)), cor, "rgba(242,227,198,.12)");
  ctx.font = "bold 9px system-ui, sans-serif"; ctx.fillStyle = "#c8dce4";
  ctx.fillText(e === 3 ? `dano ×${Z.bonus} enquanto o dragão está rachado` : e === 2 ? (cargas > 0 ? "a " + habNome() + " racha a pedra" : "os tiros quase não ferem") : "mire nas runas marcadas", CX, 121);
  ctx.restore(); ctx.textAlign = "left";
}

// ----- cenário: pátio de um templo antigo, lajes escuras com um círculo de runas no chão -----
function fundoPedraBatalha(b, l, topo, base) {     // b = base, l = brilho (só as runas); topo/base = sobra para telas altas
  const sf = sorteioFixo, man = (g, x, y, r, cor, a) => { const m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, `rgba(${cor},${a})`); m.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); };
  b.fillStyle = "#0a1016"; b.fillRect(0, -topo, W, H + topo + base);
  const j0 = -Math.ceil(topo / 52);
  for (let j = j0, y = -12 + j0 * 52; y < H + base; j++, y += 52) for (let x = j % 2 ? -46 : -10, k = 0; x < W; k++) {   // lajes em fiadas desencontradas
    const w = 62 + 34 * sf(j * 17 + k + 40), t = 17 + 6 * sf(j * 13 + k * 3 + 7);
    b.fillStyle = `rgb(${t},${t + 7},${t + 14})`; b.beginPath(); b.rect(x + 1, y + 1, w - 2, 50); b.fill();
    b.strokeStyle = "rgba(170,205,225,.05)"; b.lineWidth = 1; b.beginPath(); b.moveTo(x + 2, y + 50); b.lineTo(x + 2, y + 2); b.lineTo(x + w - 2, y + 2); b.stroke();
    if (sf(j * 5 + k + 90) < 0.3) { const cx = x + w * 0.3, a = sf(j + k * 9); b.strokeStyle = "rgba(4,8,12,.8)"; b.beginPath(); b.moveTo(cx, y + 2); b.lineTo(cx + 8 * a, y + 16); b.lineTo(cx - 5, y + 29); b.stroke(); }   // trinca
    x += w;
  }
  for (const [g, a] of [[b, 0.13], [l, 0.09]]) {    // círculo de runas gravado no chão, em volta do herói
    g.save(); g.translate(CX, CY); g.strokeStyle = `rgba(140,205,235,${a})`; g.lineWidth = 1.2;
    for (const r of [62, 100, 146]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * Math.PI / 6); g.translate(0, -123); g.beginPath(); for (const [x1, y1, x2, y2] of RUNAS_PEDRA[k % RUNAS_PEDRA.length]) { g.moveTo(x1 * 8, y1 * 8); g.lineTo(x2 * 8, y2 * 8); } g.stroke(); g.restore(); }
    g.restore();
  }
  man(b, CX, CY, 220, "0,0,0", 0.28);
  for (const [x, y] of [[0, -topo], [W, -topo], [0, H + base], [W, H + base]]) man(b, x, y, 170, "0,0,0", 0.45);
}
function poeiraPedraBatalha() {                     // pontos de luz subindo devagar, só pelas laterais (o centro fica limpo)
  const T = tempo, sf = sorteioFixo, base = H + foraBase, sobe = base + foraTopo; ctx.save();
  for (let k = 0; k < 26; k++) { const a = sf(k + 1), b = sf(k + 101), c = sf(k + 201), t = (T / (11 + 8 * a) + b) % 1, x = (c < 0.5 ? c * 180 : 270 + (c - 0.5) * 180) + Math.sin(T * (0.3 + 0.3 * a) + k) * 12;
    ctx.globalAlpha = Math.sin(Math.PI * t) * (0.22 + 0.2 * a); ctx.fillStyle = k % 3 ? "#9adcf5" : "#d8d3c1"; ctx.beginPath(); ctx.arc(x, base + 10 - t * (sobe + 20), 0.8 + 1.1 * b, 0, 7); ctx.fill(); }
  ctx.restore();
}
function molduraPedraBatalha(luz) {                 // névoa azul nas bordas e cantos de moldura grega
  const T = tempo;
  ctx.globalAlpha = 0.14 + 0.04 * Math.sin(T * 0.7); pintarTudo();
  ctx.globalAlpha = 1; ctx.strokeStyle = `rgba(${luz},${0.26 + 0.08 * Math.sin(T * 0.9)})`; ctx.lineWidth = 1.5; molduraTela(3);
  ctx.globalCompositeOperation = "source-over"; ctx.strokeStyle = `rgba(${luz},.5)`; ctx.lineWidth = 1.6;
  for (const s of [1, -1]) { const x = s > 0 ? 6 : W - 6; ctx.beginPath(); [[0, 40], [0, 0], [40, 0], [40, 9], [31, 9], [31, 5]].forEach(([u, v], k) => k ? ctx.lineTo(x + s * u, 6 - foraTopo + v) : ctx.moveTo(x + s * u, 6 - foraTopo + v)); ctx.stroke(); }
}
