// Caçador de Dragão · tema e atmosfera de batalha de cada dragão
// ===== TEMA DE BATALHA POR DRAGÃO =====
// Para voltar ao visual de antes: mude TEMA_BATALHA_ATIVO para false (ou use o arquivo index_antes_tema.html).
const TEMA_BATALHA_ATIVO = true;
const TEMAS_BATALHA = {
  padrao: { acento: "#e8b23a", destaque: "#ffd36b", ativo: "#ffb000", texto: "#cbbfa9", painel: "rgba(42,35,29,.78)", painel2: "#2a231d", borda: "#4a4038", luz: null },
  fogo:   { acento: "#ff8a3d", destaque: "#ffb35a", ativo: "#ff6a2a", texto: "#e6c7b0", painel: "rgba(58,26,18,.84)", painel2: "#3a1a12", borda: "#7a3a28", luz: "255,96,34" },
  jade:   { acento: "#7fe0c0", destaque: "#b4f2dc", ativo: "#5fe0b0", texto: "#bcd8cf", painel: "rgba(18,46,44,.84)", painel2: "#122e2c", borda: "#2f6a60", luz: "86,214,180" },
  branco: { acento: "#e9c65f", destaque: "#fff0b8", ativo: "#c9a2ff", texto: "#d8d0ee", painel: "rgba(30,20,70,.84)", painel2: "#1e1446", borda: "#5a4a98", luz: "200,160,255" },
  pedra:  { acento: "#8fd8f2", destaque: "#c9f1ff", ativo: "#7fe3ff", texto: "#cdd6d8", painel: "rgba(24,38,50,.84)", painel2: "#182632", borda: "#47606e", luz: "90,180,225" },
};
const temaB = () => TEMA_BATALHA_ATIVO ? (TEMAS_BATALHA[DRAGOES[dragaoSel].id] || TEMAS_BATALHA.padrao) : TEMAS_BATALHA.padrao;
const vinhetasBatalha = {};                        // gradientes das bordas, criados uma vez por dragão
function desenharAtmosferaBatalha() {              // moldura viva do dragão: brasas pulsando no fogo; névoa e pinceladas de tinta no jade
  const t = temaB(); if (!t.luz) return;
  const id = DRAGOES[dragaoSel].id, T = tempo;
  if (!vinhetasBatalha[id]) { const g = ctx.createRadialGradient(CX, H * 0.48, H * 0.28, CX, H * 0.48, H * 0.78); g.addColorStop(0, `rgba(${t.luz},0)`); g.addColorStop(1, `rgba(${t.luz},1)`); vinhetasBatalha[id] = g; }
  ctx.save();
  ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = vinhetasBatalha[id];
  if (id === "fogo") {
    ctx.globalAlpha = 0.20 + 0.07 * Math.sin(T * 1.3) + 0.04 * Math.sin(T * 3.1); pintarTudo();                      // calor nas bordas, respirando
    const base = H + foraBase, gb = ctx.createLinearGradient(0, base, 0, base - 110); gb.addColorStop(0, `rgba(${t.luz},0.30)`); gb.addColorStop(1, `rgba(${t.luz},0)`);
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(T * 2.1 + 1); ctx.fillStyle = gb; ctx.fillRect(-30, base - 110, W + 60, 140);                  // brasa mais forte embaixo
    ctx.globalAlpha = 1; ctx.strokeStyle = `rgba(255,150,60,${0.30 + 0.15 * Math.sin(T * 2.6)})`; ctx.lineWidth = 2; molduraTela(3);   // fio de brasa na moldura
  } else if (id === "branco") {                    // brilho violeta nas bordas e raios de luz dourada esvoaçando nos cantos de cima
    ctx.globalAlpha = 0.16 + 0.05 * Math.sin(T * 0.7); pintarTudo();
    ctx.globalAlpha = 1; ctx.strokeStyle = `rgba(${t.luz},${0.26 + 0.1 * Math.sin(T * 0.9)})`; ctx.lineWidth = 1.5; molduraTela(3);
    ctx.globalCompositeOperation = "source-over";
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) tufo(s < 0 ? 2 : W - 2, 2 - foraTopo, (s < 0 ? 0.35 + k * 0.2 : Math.PI - 0.35 - k * 0.2) + Math.sin(T * 1.4 + k + s) * 0.08, 38 - k * 3, 4, s * 0.18, k % 2 ? "rgba(255,226,150,.5)" : "rgba(255,247,220,.42)", null);
  } else if (id === "pedra") molduraPedraBatalha(t.luz);
  else {
    ctx.globalAlpha = 0.16 + 0.05 * Math.sin(T * 0.7); pintarTudo();                                                  // névoa esmeralda nas bordas
    ctx.globalAlpha = 1; ctx.strokeStyle = `rgba(${t.luz},${0.26 + 0.1 * Math.sin(T * 0.9)})`; ctx.lineWidth = 1.5; molduraTela(3);
    ctx.globalCompositeOperation = "source-over"; ctx.lineCap = "round";                                                          // pinceladas de tinta nos cantos de cima
    for (const [x, y, sx] of [[4, 4 - foraTopo, 1], [W - 4, 4 - foraTopo, -1]]) { ctx.strokeStyle = `rgba(${t.luz},0.5)`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x, y, x + sx * 30, y); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + sx * 4, y + 38); ctx.quadraticCurveTo(x + sx * 4, y + 4, x + sx * 38, y + 4); ctx.stroke(); }
  }
  ctx.restore();
}
function desenharFundoBatalha() {
  const id = DRAGOES[dragaoSel].id, f = fundoBatalha(id), alt = f.alt, base = H + foraBase, sobe = base + foraTopo;   // sobe = altura que as partículas percorrem
  ctx.fillStyle = "#14110f"; pintarTudo();
  ctx.drawImage(f[0], 0, -f.topo, W, alt);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  if (id === "jade") { const T = tempo; ctx.globalAlpha = 0.7 + 0.3 * Math.sin(T * 0.35); ctx.drawImage(f[1], -W * 0.03 + Math.sin(T * 0.11) * 9, -f.topo - alt * 0.03 + Math.cos(T * 0.08) * 14, W * 1.06, alt * 1.06); }   // lavados de tinta flutuando devagar
  else { ctx.globalAlpha = 0.7 + 0.3 * Math.sin(tempo * 0.8); ctx.drawImage(f[1], 0, -f.topo, W, alt); }                                                     // fogo: o brilho das frestas respira
  ctx.restore();
  if (id === "fogo") {                             // cinzas e brasas subindo devagar, só pelas laterais (o centro fica limpo); tudo calculado pelo tempo
    const T = tempo;
    for (let k = 0; k < 36; k++) {
      const a = sorteioFixo(k + 1), b = sorteioFixo(k + 101), c = sorteioFixo(k + 201), brasa = k % 3 === 0;
      const t = (T / ((brasa ? 8 : 14) + 10 * a) + b) % 1, x = (c < 0.5 ? c * 2 * 100 : 260 + (c - 0.5) * 2 * 100) + Math.sin(T * (0.3 + 0.3 * a) + k) * 12, y = base + 20 - t * (sobe + 40);
      ctx.globalAlpha = Math.sin(Math.PI * t) * (brasa ? 0.45 * (0.5 + 0.5 * Math.sin(T * 5 + k)) : 0.28);
      ctx.fillStyle = brasa ? "#ff7a1e" : "#a89c92"; ctx.beginPath(); ctx.arc(x, y, brasa ? 0.9 + 0.9 * a : 1.1 + 1.2 * a, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (id === "branco") {                           // poeira de estrelas subindo devagar, só pelas laterais (o centro fica limpo)
    const T = tempo, sf = sorteioFixo;
    for (let k = 0; k < 34; k++) { const a = sf(k + 1), b = sf(k + 101), c = sf(k + 201), t = (T / (9 + 8 * a) + b) % 1, x = (c < 0.5 ? c * 2 * 90 : 270 + (c - 0.5) * 2 * 90) + Math.sin(T * (0.4 + 0.4 * a) + k) * 14;
      ctx.globalAlpha = Math.sin(Math.PI * t) * (0.3 + 0.25 * a); ctx.fillStyle = k % 3 ? "#ffe3a0" : "#e6dcff"; ctx.beginPath(); ctx.arc(x, base + 10 - t * (sobe + 20), 0.9 + 1.4 * b, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  if (id === "pedra") poeiraPedraBatalha();
  if (id === "jade") {                             // marolas de tinta e carpas distantes, tudo calculado pelo tempo (nada é guardado)
    const T = tempo;
    ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "#b9ccd2";
    for (let r = 0; r < 9; r++) {                  // marolas: dois anéis em traço de pincel (arcos com falhas) que abrem e somem; só pelas laterais
      const s1 = sorteioFixo(r + 300), s2 = sorteioFixo(r + 320), s3 = sorteioFixo(r + 340), per = 7 + 6 * s3;
      const x = r % 2 ? 18 + 85 * s1 : 257 + 85 * s1, y = 30 + (H - 60) * s2;
      for (let n = 0; n < 2; n++) {
        const u = (T / per + s3 + n * 0.16) % 1, raio = 5 + u * (30 + 20 * s1), fade = Math.pow(1 - u, 1.6) * Math.min(1, u * 10);
        if (fade < 0.01) continue;
        ctx.globalAlpha = 0.20 * fade; ctx.lineWidth = 0.8 + 1.6 * (1 - u);
        const off = r * 1.3 + n * 0.9 + u * 0.6; ctx.beginPath();
        for (let k = 0; k < 3; k++) { const a0 = off + k * 2.1; ctx.moveTo(x + Math.cos(a0) * raio, y + Math.sin(a0) * raio * 0.8); ctx.ellipse(x, y, raio, raio * 0.8, 0, a0, a0 + 1.45); }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
