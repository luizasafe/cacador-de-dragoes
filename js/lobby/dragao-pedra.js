// Caçador de Dragão · desenho do Dragão de Pedra (lobby e batalha): um guardião antigo, estátua de templo que acordou
// O corpo é o mesmo dos outros dragões (dragao-desenho.js), com cores de pedra clara. Aqui fica só o que é dele: a ronda lenta, as runas que acendem uma
// a uma, o anel de runas em volta da cabeça, o rosto, as rochas dos lados, a cauda e o templo do fundo.

const PEDRA_ANDA = { centro: [180, 268], rx: 104, ry: 55, vel: 28 };   // centro/rx/ry = curva por onde a cabeça passa; vel = velocidade (px/s)
// O despertar do guardião: duração (s) de cada fase. repouso = runas apagadas; acende = elas acendem uma a uma, da cauda para a cabeça; desperta = todas acesas, o anel se abre
// e o templo brilha; apaga = elas se apagam na mesma ordem.
const DESPERTAR_PEDRA = { repouso: 2.5, acende: 5, desperta: 3.4, apaga: 3 };
const PROXIMA_FASE_PEDRA = { repouso: "acende", acende: "desperta", desperta: "apaga", apaga: "repouso" };
const AZUL_RUNA = "90,205,255";
// Runas: cada uma é uma lista de traços [x1, y1, x2, y2] num quadrado de -1 a 1
const RUNAS_PEDRA = [[[-1, -1, 1, -1], [0, -1, 0, 1]], [[-1, -1, -1, 1], [-1, 0, 1, -1], [-1, 0, 1, 1]], [[-1, 0, 0, -1], [0, -1, 1, 0], [1, 0, 0, 1], [0, 1, -1, 0]], [[-1, 1, 0, -1], [0, -1, 1, 1], [-0.5, 0.3, 0.5, 0.3]], [[0, -1, 0, 1], [-1, -0.3, 0, -1], [0, -1, 1, -0.3]]];

// ----- movimento -----
function pontoDaRondaPedra(a) {                     // curva fechada: uma elipse com ondulações
  const { centro, rx, ry } = PEDRA_ANDA, k = 1 + 0.1 * Math.sin(3 * a + 0.6);
  return { x: centro[0] + rx * k * Math.cos(a), y: centro[1] + ry * k * Math.sin(a) };
}
function avancarNaRondaPedra(a, dist) {             // anda "dist" px pela curva (negativa = para trás)
  const s = Math.sign(dist);
  for (let resto = Math.abs(dist); resto > 0; resto--) { const p = pontoDaRondaPedra(a), q = pontoDaRondaPedra(a + 0.01); a += s * Math.min(1, resto) * 0.01 / Math.hypot(q.x - p.x, q.y - p.y); }
  return a;
}
function iniciarPedra() {
  const corpo = []; let a = 5.6;
  for (let i = 0; i <= LOBBY_ANDA.pontos; i++) { corpo.unshift(pontoDaRondaPedra(a)); a = avancarNaRondaPedra(a, -PASSO_LOBBY); }
  dragLobby = { id: "pedra", corpo, a: 5.6, ang: 0, fase: "acende", relogio: 0, vel: 1, reage: 0, giro: 0 };   // reage = força do despertar (0 a 1); giro = ângulo do anel
}
function moverPedra(D, h, dt) {
  dt = Math.min(dt, 0.1);
  if (reduzirMov) { D.fase = "acende"; D.relogio = 0; }     // com "reduzir movimento": runas acesas e fracas, anel parado, sem despertar
  else { D.relogio += dt; if (D.relogio >= DESPERTAR_PEDRA[D.fase]) { D.fase = PROXIMA_FASE_PEDRA[D.fase]; D.relogio = 0; } }
  const vai = (de, ate, q) => de + (ate - de) * (1 - Math.exp(-dt * q)), acorda = D.fase === "desperta";
  D.vel = vai(D.vel, acorda ? 0.2 : 1, 2.2); D.reage = vai(D.reage, acorda ? 1 : 0, acorda ? 3 : 1.6);
  if (!reduzirMov) D.giro += dt * (0.22 + 0.9 * D.reage);
  D.a = avancarNaRondaPedra(D.a, PEDRA_ANDA.vel * D.vel * dt) % (2 * Math.PI); Object.assign(h, pontoDaRondaPedra(D.a));
}
const estadoPedra = () => tela === "jogo" ? selo : dragLobby;   // quem manda no brilho das runas e no anel: os Selos (batalha) ou o despertar (lobby)
function luzDaRuna(u) {                             // quanto a runa do lugar u está acesa (0 = cauda, 1 = cabeça)
  if (tela === "jogo") return luzRunaBatalha(u);
  const D = dragLobby, v = D.relogio / DESPERTAR_PEDRA[D.fase] * 1.1;
  if (D.adormecido) return 0;                       // dormindo: runas apagadas
  if (reduzirMov) return 0.6;
  return D.fase === "repouso" ? 0 : D.fase === "acende" ? suave((v - u) / 0.06) : D.fase === "apaga" ? 1 - suave((v - u) / 0.1) : 1;
}

// ----- runas, caracóis, rochas e cauda -----
function runaPedra(x, y, ang, t, k, luz) {          // entalhe na pedra; acesa, vira luz azul (t = tamanho, k = qual desenho)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = "round";
  const risco = (cor, larg) => { ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.beginPath(); for (const [a, b, c, d] of RUNAS_PEDRA[k % RUNAS_PEDRA.length]) { ctx.moveTo(a * t, b * t); ctx.lineTo(c * t, d * t); } ctx.stroke(); };
  risco("#77736a", 1.5);
  if (luz > 0.02) { ctx.globalCompositeOperation = "lighter"; brilhoRedondo(0, 0, t * 3.2, AZUL_RUNA, 0.45 * luz); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = luz; risco("#167fae", 3); risco("#d6f7ff", 1.3); }
  ctx.restore();
}
function caracolPedra(x, y, r, giro, K) {           // cacho de pedra em espiral, como a juba dos leões de templo
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = K.brilho; ctx.fill(); ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = "#827d70"; ctx.lineWidth = 1.1; ctx.beginPath();
  for (let a = 0; a < 7.6; a += 0.4) { const q = r * 0.75 * (1 - a / 8.4), px = x + Math.cos(a + giro) * q, py = y + Math.sin(a + giro) * q; if (a) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  ctx.stroke();
}
function caudaPedra(a, b) {                         // ponta da cauda: três caracóis, abanando
  const K = DRAGOES[dragaoSel].cores, g = Math.atan2(a.y - b.y, a.x - b.x) + Math.sin(tempo * 2.4) * 0.25, c = Math.cos(g), s = Math.sin(g);
  for (const [d, o, r] of [[4, -5, 4.6], [4, 5, 4.6], [11, 0, 6]]) caracolPedra(a.x + c * d - s * o, a.y + s * d + c * o, r, g, K);
}
function rochasPedra(x, y, ux, uy, w, t, K) {       // par de lascas de rocha pontudas, uma de cada lado do corpo e inclinadas para a cauda; (ux, uy) = direção da cabeça, w = meia largura do corpo, t = tamanho
  ctx.lineWidth = 1.4; ctx.lineJoin = "round"; ctx.strokeStyle = K.contorno;
  for (const s of [-1, 1]) {
    const q = (u, v) => [x + ux * u - uy * s * (w + v), y + uy * u + ux * s * (w + v)], ponta = q(-t * 0.55, t), meio = q(-t * 0.02, -3);
    poligono([q(t * 0.5, -3), q(t * 0.32, t * 0.38), ponta, q(-t * 0.6, t * 0.22), q(-t * 0.55, -3)]); ctx.fillStyle = K.focinho; ctx.fill(); ctx.stroke();
    poligono([q(t * 0.5, -3), q(t * 0.32, t * 0.38), ponta, meio]); ctx.fillStyle = K.brilho; ctx.fill();   // face que pega luz
  }
}
function detalhesPedra(P, TG) {                     // por cima do corpo: as runas nas costas
  const n = P.length - 1;
  for (let i = 14, k = 0; i < n - 9; i += 10, k++) runaPedra(P[i].x, P[i].y, Math.atan2(TG[i][1], TG[i][0]) + Math.PI / 2, 3.1 + Math.min(1, i / 45), k, luzDaRuna(i / n));
}

// ----- cabeça (desenhada olhando para +x) -----
function anelPedra(D) {                             // anel de runas: gira devagar; no despertar, abre e brilha
  const F = D.reage, R = 28 + 3 * F, luz = D.adormecido ? 0.12 : 0.35 + 0.35 * luzDaRuna(1) + 0.3 * F;
  ctx.save(); ctx.translate(-1, 0); ctx.globalCompositeOperation = "lighter"; brilhoRedondo(0, 0, R + 10, AZUL_RUNA, 0.08 + 0.14 * F); ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = `rgba(${AZUL_RUNA},${0.75 * luz})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * 2 * Math.PI + D.giro, x = Math.cos(a) * R, y = Math.sin(a) * R;
    ctx.fillStyle = "#16303f"; ctx.beginPath(); ctx.arc(x, y, 4.2, 0, 7); ctx.fill(); runaPedra(x, y, a + Math.PI / 2, 2.2, k, luz);
  }
  ctx.restore();
}
function cabecaPedra(K) {                           // leão de templo: cachos em espiral, sobrancelhas de pedra e olhos de luz, sem pupila
  const T = tempo, D = estadoPedra(), F = D.reage, luz = olhosFechados ? 0 : 0.45 + 0.55 * Math.max(F, luzDaRuna(1)), u = (T % 4.3) / 0.22, aberto = Math.max(0.08, 1 - (u < 1 ? Math.sin(Math.PI * u) : 0));   // pisca a cada 4,3 s
  const oval = (x, y, a, b, cor, larg) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fillStyle = cor; ctx.fill(); if (larg) { ctx.strokeStyle = K.contorno; ctx.lineWidth = larg; ctx.stroke(); } };
  ctx.lineCap = "round"; ctx.lineJoin = "round"; anelPedra(D);
  for (const [x, y, r] of [[-6, 14, 5], [-13, 10, 5.6], [-17, 3.6, 5.6]]) for (const s of [-1, 1]) caracolPedra(x, y * s, r * (1 + 0.05 * F), s * (1 + 0.12 * Math.sin(T * 1.4)), K);
  oval(1, 0, 15.5, 12.8, K.cabeca, 2); oval(-4, 0, 8, 6.4, "#e6e1d0");              // crânio e luz no alto
  oval(16.5, 0, 10, 7.4, K.cabeca, 2); oval(15.5, 0, 6.6, 3.4, "#e6e1d0");          // focinho
  for (const s of [-1, 1]) {
    oval(23.4, s * 2.6, 1.2, 0.8, K.contorno);      // narina
    if (olhosFechados) { ctx.strokeStyle = K.contorno; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(2.6, s * 7.2); ctx.quadraticCurveTo(6.5, s * 10.4, 10.4, s * 6.4); ctx.stroke(); continue; }   // dormindo
    ctx.save(); ctx.translate(6.5, s * 7.6); ctx.globalCompositeOperation = "lighter"; brilhoRedondo(0, 0, 9 + 5 * F, AZUL_RUNA, 0.4 * luz * aberto); ctx.globalCompositeOperation = "source-over";
    ctx.rotate(s * 0.35); ctx.scale(1, aberto); oval(0, 0, 4.8, 3.9, "#2ba6da", 1.6); ctx.globalAlpha = luz; oval(0, 0, 3.1, 2.4, "#e2faff"); ctx.restore();
    ctx.strokeStyle = K.contorno; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-0.5, s * 5.2); ctx.lineTo(9, s * 3.4); ctx.stroke();   // sobrancelha
  }
  ctx.save(); ctx.translate(-4.7, 0); ctx.rotate(Math.PI / 4); ctx.strokeStyle = "#827d70"; ctx.lineWidth = 1.8; ctx.strokeRect(-2.4, -2.4, 4.8, 4.8); ctx.globalAlpha = luz; ctx.strokeStyle = "#1a9bd0"; ctx.strokeRect(-2.4, -2.4, 4.8, 4.8); ctx.restore();   // losango da testa
}

// ----- pedra lascada: usada no botão BATALHAR dele -----
function poligono(pts) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
function fissuraPedra(pts, luz) {                   // rachadura: escura por baixo, luz azul por cima
  for (const [cor, larg] of [["rgba(14,12,14,.75)", 1.5], [`rgba(${AZUL_RUNA},${0.22 + 0.78 * luz})`, 0.8 + 0.5 * luz]]) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.stroke(); }
}

// ----- fundo do lobby: colunas de um templo antigo, bruma e pontos de luz -----
const COLUNAS_PEDRA = [[14, 250, 11], [80, 322, 9], [146, 292, 10], [214, 300, 10], [280, 330, 9], [346, 244, 11]];   // x, topo, meia largura
function desenharClimaPedra() {
  const T = reduzirMov ? 0 : tempo, CHAO = 578, sf = sorteioFixo, F = dragLobby && dragLobby.id === "pedra" ? dragLobby.reage : 0;
  const g = ctx.createLinearGradient(0, 0, 0, CHAO); ["#0d1420", "#152739", "#264a5e"].forEach((c, i) => g.addColorStop(i / 2, c));
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  ctx.save(); brilhoRedondo(CX, 330, 240, "90,180,220", 0.12 + 0.03 * Math.sin(T * 0.8) + 0.12 * F);
  for (const [x, y, l] of COLUNAS_PEDRA) {
    ctx.fillStyle = "#14283a"; ctx.fillRect(x - l, y, l * 2, CHAO + 4 - y); ctx.fillRect(x - l - 5, y - 7, l * 2 + 10, 9);
    ctx.fillStyle = `rgba(160,215,235,${0.05 + 0.08 * F})`; ctx.fillRect(x - l, y + 2, l * 0.55, CHAO - y);   // lado que pega luz
  }
  for (let k = 0; k < 8; k++) { const r = 80 + 60 * sf(k + 1500), x = ((T * (4 + 6 * sf(k + 1510)) + sf(k + 1520) * (W + 2 * r)) % (W + 2 * r)) - r; ctx.save(); ctx.translate(x, 300 + k * 36); ctx.scale(1, 0.4); brilhoRedondo(0, 0, r, "150,205,225", 0.08); ctx.restore(); }   // bruma
  for (let k = 0; k < 20; k++) {                    // pontos de luz subindo devagar
    const a = sf(k + 1700), b = sf(k + 1730), x = ((a * W + Math.sin(T * 0.4 + k) * 16) % W + W) % W, y = CHAO - ((T * (5 + 9 * b) + sf(k + 1760) * CHAO) % CHAO), al = (0.3 + 0.4 * F) * (0.6 + 0.4 * Math.sin(T * 1.6 + k * 2));
    ctx.fillStyle = `rgba(150,225,255,${al * 0.25})`; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(200,240,255,${al})`; ctx.beginPath(); ctx.arc(x, y, 0.8 + 0.7 * a, 0, 7); ctx.fill();
  }
  ctx.restore();
}
