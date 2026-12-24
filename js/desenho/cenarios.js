// Caçador de Dragão · cenários de batalha

// ===== 8. DESENHO =====
// Fundo da batalha: um cenário por dragão, com pouco contraste para não competir com o dragão e os tiros (as bordas têm mais detalhe que o centro).
// Cada cenário é desenhado UMA vez em dois canvases (base e brilho) e depois só é copiado na tela; o brilho "respira" mudando a transparência.
const fundosBatalha = {};
function fundoBatalha(id) {                         // cenário pronto do dragão, com sobra em cima e embaixo para telas altas; só é refeito se a tela precisar de mais do que ele tem
  let f = fundosBatalha[id];
  if (!f || f.topo < foraTopo || f.base < foraBase) f = fundosBatalha[id] = criarFundoBatalha(id, Math.ceil(foraTopo / 80) * 80, Math.ceil(foraBase / 80) * 80);   // de 80 em 80 = uma fileira de placas do Fogo
  return f;
}
const CONST_DRAGAO = [[22, 162], [44, 184], [40, 214], [70, 232], [104, 222], [126, 240], [160, 230], [186, 206], [214, 214], [236, 236], [252, 222], [262, 244], [244, 252]];   // Draco Celeste: a serpente de luz que escapou da estrela-mãe (os 4 últimos pontos são a cabeça)
function fundoBrancoBatalha(b, l, topo, alt) {                 // Terraço Celestial: piso de astrolábio dourado sob um céu índigo, fitas de nebulosa e poeira de estrelas (o brilho "l" leva as nebulosas e as estrelas)
  const sf = sorteioFixo, man = (g, x, y, r, cor, a) => { const m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, `rgba(${cor},${a})`); m.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const est = (g, x, y, R, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r : R; i ? g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fill(); };   // estrela de quatro pontas
  const gr = b.createLinearGradient(0, 0, 0, H); ["#06041a", "#0d0928", "#1a1042"].forEach((c, i) => gr.addColorStop(i / 2, c)); b.fillStyle = gr; b.fillRect(0, -topo, W, alt);
  const n = q => Math.round(q * alt / H), yy = s => alt * s - topo;   // mesma densidade de detalhes em qualquer altura
  for (let k = 0; k < n(11); k++) man(b, W * sf(k + 3), yy(sf(k + 13)), 80 + 90 * sf(k + 23), k % 2 ? "150,110,240" : "0,0,0", k % 2 ? 0.06 : 0.30);   // nebulosa e sombras
  for (let k = 0; k < n(70); k++) { b.globalAlpha = 0.15 + 0.4 * sf(k + 640); b.fillStyle = k % 6 === 0 ? "#ffe3a0" : "#e8e2ff"; b.beginPath(); b.arc(W * sf(k + 600), yy(sf(k + 620)), 0.5 + 0.8 * sf(k + 660), 0, 7); b.fill(); }   // estrelinhas no fundo
  b.globalAlpha = 1;
  for (let k = 0; k < n(40); k++) { l.globalAlpha = 0.2 + 0.45 * sf(k + 700); l.fillStyle = "#fff4d0"; l.beginPath(); l.arc(W * sf(k + 720), yy(sf(k + 740)), 0.6 + 0.9 * sf(k + 760), 0, 7); l.fill(); }   // estrelas que pulsam com o brilho
  l.globalAlpha = 1;
  for (const [g, al] of [[b, 0.1], [l, 0.07]]) { g.strokeStyle = `rgba(215,195,255,${al})`; g.lineWidth = 0.8; g.beginPath(); CONST_DRAGAO.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }   // constelação do dragão no céu
  CONST_DRAGAO.forEach(([px, py], i) => est(l, px, py, i >= CONST_DRAGAO.length - 4 ? 5 : 3, 1.2, "rgba(255,233,176,0.6)"));
  b.save(); b.translate(CX, 330); b.strokeStyle = "rgba(240,205,120,0.09)"; b.fillStyle = "rgba(240,205,120,0.1)"; b.lineWidth = 1;   // astrolábio gravado no chão
  for (const r of [58, 104, 150]) { b.beginPath(); b.arc(0, 0, r, 0, 7); b.stroke(); }
  for (let k = 0; k < 48; k++) { const an = k * Math.PI / 24, c = Math.cos(an), n = Math.sin(an), r2 = k % 4 ? 156 : 166; b.beginPath(); b.moveTo(c * 150, n * 150); b.lineTo(c * r2, n * r2); b.stroke(); }
  b.beginPath(); for (let k = 0; k < 16; k++) { const an = k * Math.PI / 8, r = k % 2 ? 34 : 80; k ? b.lineTo(Math.cos(an) * r, Math.sin(an) * r) : b.moveTo(Math.cos(an) * r, Math.sin(an) * r); } b.closePath(); b.stroke();
  for (let k = 0; k < 8; k++) { b.save(); b.rotate(k * Math.PI / 4); b.beginPath(); b.moveTo(80, 0); b.lineTo(150, 0); b.stroke(); b.beginPath(); b.arc(104, 0, 2.5, 0, 7); b.fill(); b.restore(); }
  for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6 + 0.26; b.beginPath(); b.arc(Math.cos(an) * 130, Math.sin(an) * 130, 2, 0, 7); b.fill(); }
  b.fillStyle = "rgba(0,0,0,0.3)"; b.beginPath(); b.arc(0, 0, 20, 0, 7); b.fill(); b.strokeStyle = "rgba(255,214,140,0.22)"; b.lineWidth = 1.3; b.beginPath(); b.arc(0, 0, 21, 0, 7); b.stroke();   // eclipse da estrela-mãe no centro do piso
  b.restore();
  for (const s of [-1, 1]) { const x0 = s < 0 ? 0 : W, gd = b.createLinearGradient(x0, 0, x0 - s * 54, 0); gd.addColorStop(0, "rgba(110,80,190,0.34)"); gd.addColorStop(1, "rgba(110,80,190,0)"); b.fillStyle = gd; b.fillRect(s < 0 ? 0 : W - 54, -topo, 54, alt); }   // bruma violeta nas bordas
  for (let k = 0; k < n(16); k++) {                 // fios de constelação que entram pelas laterais, com uma estrela em cada ponto
    let x = sf(k + 500) < 0.5 ? 0 : W, y = yy(sf(k + 520)); const sg = x ? -1 : 1, pts = [[x, y]];
    for (let j = 0; j < 6; j++) { x += sg * (6 + 9 * sf(k * 7 + j)); y += (sf(k * 11 + j + 3) - 0.5) * 26; pts.push([x, y]); }
    for (const [g, al] of [[b, 0.13], [l, 0.08]]) { g.strokeStyle = `rgba(215,195,255,${al})`; g.lineWidth = 0.8; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }
    l.fillStyle = "rgba(255,233,176,0.5)"; pts.forEach(([px, py], i) => { if (i) { l.beginPath(); l.arc(px, py, 1.1, 0, 7); l.fill(); } });
  }
  l.lineCap = "round"; [["190,140,255", 36], ["255,200,120", 70], ["120,150,255", 104]].forEach(([c, y0], j) => {   // fitas de nebulosa no alto
    for (const [lw, al] of [[34, 0.04], [18, 0.06], [7, 0.08]]) { l.strokeStyle = `rgba(${c},${al})`; l.lineWidth = lw; l.beginPath(); for (let x = -10; x <= W + 10; x += 12) { const y = y0 + Math.sin(x * 0.02 + j * 2) * 18 + Math.sin(x * 0.05 - j) * 8; x < 0 ? l.moveTo(x, y) : l.lineTo(x, y); } l.stroke(); }
  });
  man(b, CX, 330, 230, "0,0,0", 0.2);
}
function criarFundoBatalha(id, topo, base) {       // topo/base = quanto desenhar acima de y = 0 e abaixo de y = H
  const E = 2, alt = H + topo + base, pronto = f => Object.assign(f, { topo, base, alt }), nova = () => { const c = document.createElement("canvas"); c.width = W * E; c.height = alt * E; const g = c.getContext("2d"); g.scale(E, E); g.translate(0, topo); g.lineCap = g.lineJoin = "round"; return [c, g]; };
  const [cb, b] = nova(), [cl, l] = nova(), fogo = id === "fogo";
  if (id === "branco") { fundoBrancoBatalha(b, l, topo, alt); return pronto([cb, cl]); }
  if (id === "pedra") { fundoPedraBatalha(b, l, topo, base); return pronto([cb, cl]); }
  const gr = b.createLinearGradient(0, 0, 0, H);
  (fogo ? ["#0f0a09", "#150d0b", "#24100a"] : ["#080e0d", "#0a1713", "#0e2a21"]).forEach((c, i) => gr.addColorStop(i / 2, c));
  b.fillStyle = gr; b.fillRect(0, -topo, W, alt);
  const mancha = (g, x, y, r, cor, a) => { const m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, `rgba(${cor},${a})`); m.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (fogo) {                                         // Terras Devastadas: chão plano e reto de terra seca, rachado em placas; só as frestas são vermelhas; montanhas fracas ao fundo
    const w = 360, h = 640, NX = 5, NY = 8, CW = w / NX, CH = h / NY, pt = [], cel = {}, J0 = -topo / CH, J1 = NY + base / CH, fileiras = [];
    for (let j = 0; j < NY; j++) fileiras.push(j);
    for (let j = J0; j < J1; j++) if (j < 0 || j >= NY) fileiras.push(j);   // as fileiras de fora entram por último: as placas de dentro ficam iguais em qualquer tela
    for (const j of fileiras) for (let i = 0; i < NX; i++) {      // grade grande; cada célula recebe de 1 a 3 pontos, e cada ponto vira uma "placa" (por isso há placas grandes e pequenas)
      const c = [], r = n => sorteioFixo(i * 31 + j * 7 + n), mais = r(3) < 0.55 ? (r(4) < 0.4 ? 3 : 2) : 1;
      for (let m = 0; m < mais; m++) {
        const fx = mais === 1 ? 0.2 + 0.6 * r(5) : (m % 2 ? 0.55 : 0.1) + 0.35 * r(6 + m), fy = mais === 1 ? 0.2 + 0.6 * r(7) : (m > 0 ? 0.55 : 0.1) + 0.35 * r(9 + m);
        c.push(pt.length); pt.push([(i + fx) * CW, (j + fy) * CH]);
      }
      cel[j * NX + i] = c;
    }
    const tb = document.createElement("canvas"), tl = document.createElement("canvas"); tb.width = tl.width = w; tb.height = tl.height = alt;
    const gb = tb.getContext("2d"), gl = tl.getContext("2d"), ib = gb.createImageData(w, alt), il = gl.createImageData(w, alt);
    for (let y = -topo; y < h + base; y++) for (let x = 0; x < w; x++) {
      const ci = Math.min(NX - 1, x / CW | 0), cj = Math.floor(y / CH); let a1 = 1e9, a2 = 1e9, id1 = 0, id2 = 0;
      for (let j = Math.max(J0, cj - 1); j <= Math.min(J1 - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(NX - 1, ci + 1); i++) {   // só compara com as placas das células vizinhas
        const L = cel[j * NX + i];
        for (let m = 0; m < L.length; m++) { const n = L[m], q = pt[n], dx = x - q[0], dy = y - q[1], a = dx * dx + dy * dy;
          if (a < a1) { a2 = a1; id2 = id1; a1 = a; id1 = n; } else if (a < a2) { a2 = a; id2 = n; } }
      }
      const d1 = Math.sqrt(a1), d2 = Math.sqrt(a2), hh = sorteioFixo(Math.min(id1, id2) * 100 + Math.max(id1, id2)), larg = 1.6 + 6 * hh * hh * hh;   // cada fresta (par de placas) tem a sua largura e o seu brilho
      const fresta = Math.pow(Math.max(0, 1 - (d2 - d1) / larg), 2) * (0.35 + 0.65 * hh);   // d2 - d1 pequeno = o pixel está na divisa de duas placas = fresta
      const dc = Math.min(1, Math.hypot(x - CX, (y - 330) * 0.8) / 300), zona = (0.05 + 0.95 * Math.pow(dc, 2.2)) * Math.min(1, Math.max(0, (y - 100) / 70));   // quase sem vermelho no centro e sob as montanhas
      const tom = 20 + 12 * sorteioFixo(id1 + 50) + 6 * y / h, k = ((y + topo) * w + x) * 4;   // cada placa tem um marrom escuro um pouco diferente
      ib.data[k] = tom * (1 - 0.7 * fresta) + 70 * fresta * zona; ib.data[k + 1] = tom * 0.78 * (1 - 0.7 * fresta) + 14 * fresta * zona; ib.data[k + 2] = tom * 0.66 * (1 - 0.7 * fresta); ib.data[k + 3] = 255;
      il.data[k] = 255; il.data[k + 1] = 90; il.data[k + 2] = 20; il.data[k + 3] = 255 * fresta * zona * 0.7;   // brilho vermelho-brasa, só nas frestas
    }
    gb.putImageData(ib, 0, 0); gl.putImageData(il, 0, 0); b.drawImage(tb, 0, -topo, W, alt); l.drawImage(tl, 0, -topo, W, alt);
    const nev = b.createLinearGradient(0, 0, 0, 140); nev.addColorStop(0, "rgba(42,17,9,.6)"); nev.addColorStop(1, "rgba(42,17,9,0)"); b.fillStyle = nev; b.fillRect(0, -topo, W, 140 + topo);   // céu avermelhado bem leve
    const cume = x => 112 + 26 * Math.sin(x * 0.021 + 1) + 14 * Math.sin(x * 0.057 + 2) + 12 * sorteioFixo(Math.floor(x / 12) + 70);
    [[-24, 0, "22,12,9", 0.5], [6, 90, "6,4,4", 0.65]].forEach(([dy, dx, cor, a]) => {   // montanhas mais fracas, para não criar a sensação de horizonte e profundidade
      const g = b.createLinearGradient(0, 60, 0, 200); g.addColorStop(0, `rgba(${cor},${a})`); g.addColorStop(1, `rgba(${cor},0)`);
      b.fillStyle = g; b.beginPath(); b.moveTo(0, 200); for (let x = 0; x <= W; x += 6) b.lineTo(x, cume(x + dx) + dy); b.lineTo(W, 200); b.closePath(); b.fill();
    });
    mancha(b, CX, 330, 230, "0,0,0", 0.2);           // escurece só um pouco o centro, onde fica a ação
  } else {                                            // jade: lago de tinta (sumi-e): água de nanquim diluído, lavados de tinta, pinceladas secas nas bordas; marolas e carpas são desenhadas a cada quadro
    const ag = b.createLinearGradient(0, 0, 0, H); ag.addColorStop(0, "#0a1013"); ag.addColorStop(0.5, "#0d161a"); ag.addColorStop(1, "#111d22"); b.fillStyle = ag; b.fillRect(0, -topo, W, alt);
    const n = q => Math.round(q * alt / H);          // mesma densidade de detalhes em qualquer altura
    for (let k = 0; k < n(11); k++) mancha(b, W * sorteioFixo(k + 3), alt * sorteioFixo(k + 13) - topo, 80 + 90 * sorteioFixo(k + 23), k % 2 ? "120,150,160" : "0,0,0", k % 2 ? 0.05 : 0.30);   // lavados de tinta: manchas claras e escuras, como nanquim dissolvido
    const pinc = (x, y, len, esp, curva, a) => {      // pincelada seca: traço horizontal que afina nas pontas e tem falhas, como o pincel quase sem tinta
      for (let i = 0; i < 4; i++) {
        const o = (i - 1.5) * esp * 0.30, f = u => y + o + Math.sin(u * 3.1 + x) * curva * (1 - Math.abs(i - 1.5) * 0.08) + (u - 0.5) * curva * 0.6;
        b.strokeStyle = `rgba(150,175,185,${a * 0.7 * (0.5 + 0.5 * sorteioFixo(x + i * 7 + y))})`; b.lineWidth = Math.max(1, esp * 0.62 * (1 - Math.abs(i - 1.5) * 0.2));
        b.beginPath(); const ini = 0.05 + 0.15 * sorteioFixo(i + x), fimU = 0.7 + 0.28 * sorteioFixo(i + y);
        for (let u = ini; u <= fimU; u += 0.05) { const px = x + u * len, py = f(u); u === ini ? b.moveTo(px, py) : b.lineTo(px, py); }
        b.stroke();
      }
    };
    for (let k = 0; k < n(15); k++) {                 // só nas bordas: o centro fica limpo
      const lado = k % 2, x = lado ? 250 + 60 * sorteioFixo(k + 500) : -20 + 70 * sorteioFixo(k + 500), y = 20 - topo + (alt - 40) * sorteioFixo(k + 520);
      pinc(Math.round(x), Math.round(y), 70 + 90 * sorteioFixo(k + 540), 5 + 7 * sorteioFixo(k + 560), 4 + 6 * sorteioFixo(k + 580), 0.05 + 0.04 * sorteioFixo(k + 600));
    }
    mancha(b, 0, 150, 120, "0,0,0", 0.35); mancha(b, W, 470, 130, "0,0,0", 0.35); mancha(b, 20, H + base, 110, "0,0,0", 0.3); mancha(b, W - 10, 10 - topo, 100, "0,0,0", 0.3);   // cantos mais escuros, como tinta acumulada
    mancha(b, CX, 330, 230, "0,0,0", 0.32);          // escurece o centro, onde fica a ação
  }
  return pronto([cb, cl]);
}
