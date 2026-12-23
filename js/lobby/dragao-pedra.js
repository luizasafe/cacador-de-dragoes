// Caçador de Dragão · Dragão de Pedra no lobby: movimento, corpo, cabeça e fundo
// Uma montanha que anda: carapaça de placas sobrepostas, cristais âmbar no dorso e um "coração mineral", um núcleo de luz que vai e volta por dentro
// do corpo e acende as juntas por onde passa. Tudo é desenhado em facetas: cada face calcula o próprio tom pela direção da luz (LUZ_PEDRA), então o
// flanco claro e o flanco na sombra trocam de lado sozinhos quando ele vira.

const PEDRA_ANDA = { centro: [180, 256], rx: 104, ry: 60, vel: 17, pontos: 104, cabeca: 1.3 };   // centro/rx/ry = curva por onde a cabeça passa; vel = velocidade (px/s); pontos = tamanho do corpo (3 px cada)
// O Despertar da Montanha: duração (s) de cada fase. repouso = anda devagar; sinal = para, e o núcleo acende antes de o corpo reagir; ressonancia = o corpo
// responde (placas se abrem, juntas e cristais acendem); retorno = tudo assenta e ele volta a andar.
const DESPERTAR_PEDRA = { repouso: 7, sinal: 1.7, ressonancia: 4.2, retorno: 2.6 };
const PROXIMA_FASE_PEDRA = { repouso: "sinal", sinal: "ressonancia", ressonancia: "retorno", retorno: "repouso" };
const ALVOS_PEDRA = {                               // para onde cada valor caminha em cada fase: vel (0 a 1), nucleo = brilho do núcleo, corpo = reação do corpo, ritmo = velocidade do núcleo (corpos por segundo)
  repouso: { vel: 1, nucleo: 0.5, corpo: 0, ritmo: 0.16 }, sinal: { vel: 0, nucleo: 1, corpo: 0, ritmo: 0.1 },
  ressonancia: { vel: 0, nucleo: 1, corpo: 1, ritmo: 0.62 }, retorno: { vel: 0.35, nucleo: 0.55, corpo: 0, ritmo: 0.24 }
};
const LUZ_PEDRA = [-0.5, -0.62, 0.6];               // direção da luz: de cima e da esquerda, um pouco para fora da tela
const CRISTAL_MESTRE = 0.62;                        // lugar do cristal principal no corpo (0 = ponta da cauda, 1 = cabeça)
// Cristais do dorso: u = lugar no corpo, s = lado (-1 a 1), h = altura, l = largura, t = tombo para o lado
const CRISTAIS_PEDRA = [
  { u: 0.24, s: 0.1, h: 9, l: 3, t: -0.2 }, { u: 0.34, s: -0.25, h: 11, l: 3.6, t: -0.35 }, { u: 0.36, s: 0.3, h: 8, l: 3, t: 0.4 },
  { u: 0.47, s: 0, h: 17, l: 4.8, t: 0.12 }, { u: 0.48, s: -0.4, h: 10, l: 3.4, t: -0.45 },
  { u: CRISTAL_MESTRE - 0.015, s: -0.5, h: 20, l: 5.2, t: -0.5 }, { u: CRISTAL_MESTRE - 0.01, s: 0.5, h: 17, l: 5, t: 0.55 },
  { u: CRISTAL_MESTRE, s: 0, h: 35, l: 8.4, t: 0.04 }, { u: CRISTAL_MESTRE + 0.015, s: 0.28, h: 13, l: 4.4, t: 0.3 }, { u: CRISTAL_MESTRE + 0.015, s: -0.24, h: 11, l: 4, t: -0.24 },
  { u: 0.76, s: 0.2, h: 13, l: 4, t: 0.25 }, { u: 0.77, s: -0.25, h: 9, l: 3.2, t: -0.35 }
];
const PLACAS_PEDRA = (() => { const L = []; for (let i = 7; i < PEDRA_ANDA.pontos - 2; i += i < 24 ? 3 : i < 44 ? 4 : 5) L.push(i); return L; })();   // ponto do corpo onde fica cada placa (menores na cauda)
const LARGURA_PEDRA = [[0, 2.5], [0.12, 5], [0.35, 13], [0.6, 20], [0.78, 18], [0.92, 12.5], [1, 11]];   // meia largura do corpo ao longo dele
function larguraPedra(u) {
  for (let k = 1; k < LARGURA_PEDRA.length; k++) { const [a, x] = LARGURA_PEDRA[k - 1], [b, y] = LARGURA_PEDRA[k]; if (u <= b) return x + (y - x) * suave((u - a) / (b - a)); }
  return LARGURA_PEDRA[LARGURA_PEDRA.length - 1][1];
}

// ----- movimento -----
function pontoDaRondaPedra(a) {                     // curva fechada: uma elipse com ondulações, para ele serpentear sem passar por cima do próprio corpo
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
  for (let i = 0; i <= PEDRA_ANDA.pontos; i++) { corpo.unshift(pontoDaRondaPedra(a)); a = avancarNaRondaPedra(a, -PASSO_LOBBY); }
  dragLobby = { id: "pedra", corpo, a: 5.6, ang: 0, fase: "repouso", relogio: 2.5, vel: 1, nucleo: 0.5, reage: 0, ritmo: 0.16, pos: 0.3, sentido: 1,
    calor: PLACAS_PEDRA.map(() => 0), abre: PLACAS_PEDRA.map(() => 0), pes: null, po: [] };   // pos = lugar do núcleo no corpo; calor/abre = quanto cada placa está acesa e aberta
}
function eixoPedra(c, i) {                          // direção do corpo no ponto i
  const n = c.length - 1, a = c[Math.max(0, i - 2)], b = c[Math.min(n, i + 2)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return [(b.x - a.x) / l, (b.y - a.y) / l];
}
function apoioPedra(c, u, s) {                      // onde o pé quer pisar: ao lado do corpo, um pouco à frente do quadril
  const i = Math.round(u * (c.length - 1)), p = c[i], [ux, uy] = eixoPedra(c, i), w = larguraPedra(u) + 15;
  return { x: p.x - uy * s * w + ux * 8, y: p.y + ux * s * w + uy * 8 };
}
function moverPedra(D, h, dt) {
  dt = Math.min(dt, 0.1);
  if (reduzirMov) { D.fase = "repouso"; D.relogio = 0; D.po.length = 0; }                                  // sem despertar: só o andar calmo e o núcleo devagar
  else { D.relogio += dt; if (D.relogio >= DESPERTAR_PEDRA[D.fase]) { D.fase = PROXIMA_FASE_PEDRA[D.fase]; D.relogio = 0; } }
  const A = ALVOS_PEDRA[D.fase], vai = (de, ate, q) => de + (ate - de) * (1 - Math.exp(-dt * q));
  D.vel = vai(D.vel, A.vel, 2.2); D.nucleo = vai(D.nucleo, A.nucleo, 2.4); D.reage = vai(D.reage, A.corpo, 1.8); D.ritmo = vai(D.ritmo, reduzirMov ? 0.05 : A.ritmo, 2);
  D.pos += D.sentido * D.ritmo * dt;                // o núcleo vai e volta da cauda à cabeça
  if (D.pos > 0.97) { D.pos = 0.97; D.sentido = -1; } else if (D.pos < 0.08) { D.pos = 0.08; D.sentido = 1; }
  PLACAS_PEDRA.forEach((i, k) => {
    const d = (i / PEDRA_ANDA.pontos - D.pos) / 0.055, luz = Math.exp(-d * d) * D.nucleo;
    D.calor[k] = reduzirMov ? luz : Math.max(luz, D.calor[k] * Math.exp(-dt * (1.9 - 0.9 * D.reage)));     // com "reduzir movimento" a luz não deixa rastro
    D.abre[k] = reduzirMov ? 0 : vai(D.abre[k], D.reage * (0.25 + 0.75 * D.calor[k]), 5);                  // a placa se abre um pouco depois de acender
  });
  D.a = avancarNaRondaPedra(D.a, PEDRA_ANDA.vel * D.vel * dt) % (2 * Math.PI); Object.assign(h, pontoDaRondaPedra(D.a));
  if (!D.pes) D.pes = [[0.4, -1], [0.4, 1], [0.8, 1], [0.8, -1]].map(([u, s]) => ({ u, s, ...apoioPedra(D.corpo, u, s), t: 1, de: null }));
  D.pes.forEach((p, k) => {                         // cada pé fica plantado no chão até o corpo se afastar; então dá um passo pesado
    const alvo = apoioPedra(D.corpo, p.u, p.s);
    if (p.t >= 1) { if (Math.hypot(alvo.x - p.x, alvo.y - p.y) > 11 && D.pes[k ^ 1].t >= 1) { p.t = 0; p.de = { x: p.x, y: p.y }; } return; }
    p.t = Math.min(1, p.t + dt / 0.55); const e = suave(p.t), [ux, uy] = eixoPedra(D.corpo, Math.round(p.u * PEDRA_ANDA.pontos));
    p.x = p.de.x + (alvo.x + ux * 5 - p.de.x) * e; p.y = p.de.y + (alvo.y + uy * 5 - p.de.y) * e;
    if (p.t >= 1 && !reduzirMov) for (let q = 0; q < 4; q++) soltarPoPedra(D, p.x, p.y + 3, 9);              // o pé bate e levanta poeira
  });
  if (D.reage > 0.3 && Math.random() < dt * 16 * D.reage) { const k = Math.floor(Math.random() * PLACAS_PEDRA.length), q = D.corpo[PLACAS_PEDRA[k]]; soltarPoPedra(D, q.x + (Math.random() - 0.5) * 26, q.y, 14, true); }   // lascas que se soltam das placas
  D.po = D.po.filter(p => (p.t += dt) < p.vida); D.po.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if (p.lasca) p.vy += 60 * dt; });
}
function soltarPoPedra(D, x, y, forca, lasca) {
  if (D.po.length < 40) D.po.push({ x, y, vx: (Math.random() - 0.5) * forca * 2, vy: -Math.random() * forca * (lasca ? 1.6 : 0.6), t: 0, vida: 0.7 + Math.random() * 0.6, r: lasca ? 0.8 + Math.random() : 2 + Math.random() * 3, lasca });
}

// ----- pedra e cristal -----
const misturarCor = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
function corPedra(luz, tom, calor) {                // luz 0 a 1 -> sombra fria, cinza médio, cinza claro quente; tom = variação da rocha; calor = quanto o âmbar tinge a face
  const l = Math.max(0, Math.min(1, luz)), c = l < 0.5 ? misturarCor([27, 29, 37], [97, 98, 105], l * 2) : misturarCor([97, 98, 105], [205, 199, 184], l * 2 - 1), q = (calor || 0) * 0.3;
  return `rgb(${misturarCor(c.map(v => v * (1 + tom)), [255, 158, 52], q).map(Math.round).join(",")})`;
}
const luzFace = (nx, ny, nz) => 0.12 + 0.85 * Math.max(0, nx * LUZ_PEDRA[0] + ny * LUZ_PEDRA[1] + nz * LUZ_PEDRA[2]);   // quanto uma face virada para (nx, ny, nz) recebe de luz
function poligono(pts) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
function facePedra(pts, cor) { poligono(pts); ctx.fillStyle = cor; ctx.fill(); ctx.strokeStyle = cor; ctx.lineWidth = 0.4; ctx.stroke(); }   // o traço da mesma cor fecha a emenda entre duas faces
function linhaPedra(pts, cor, larg) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.stroke(); }
function fissuraPedra(pts, luz) {                   // rachadura: escura quando fria, âmbar quando o núcleo passa
  linhaPedra(pts, "rgba(14,12,14,.75)", 1.5);
  linhaPedra(pts, `rgba(255,150,40,${0.22 + 0.78 * luz})`, 0.8 + 0.5 * luz);
  if (luz > 0.45) linhaPedra(pts, `rgba(255,240,190,${(luz - 0.45) * 1.5})`, 0.5);
}
function cristalPedra(x, y, dx, dy, h, l, luz) {    // cristal bruto de âmbar: prisma de três faces com ponta quebrada. (dx, dy) = para onde ele cresce
  const px = -dy, py = dx, q = (a, s) => [x + dx * h * a + px * l * s, y + dy * h * a + py * l * s], esq = px * LUZ_PEDRA[0] + py * LUZ_PEDRA[1] < 0 ? 1 : -1;   // esq = lado da sombra
  if (luz > 0.15) { ctx.save(); ctx.globalCompositeOperation = "lighter"; brilhoRedondo(x + dx * h * 0.5, y + dy * h * 0.5, h * 0.75 + 9, "255,150,40", 0.3 * luz); ctx.restore(); }
  poligono([q(-0.1, -0.62), q(0.7, -0.5), q(1, 0.08), q(0.62, 0.52), q(-0.1, 0.62)]); ctx.strokeStyle = "#2a1406"; ctx.lineWidth = 1.8; ctx.lineJoin = "round"; ctx.stroke();
  const tom = (r, g, b) => `rgb(${misturarCor([r, g, b], [255, 226, 150], luz * 0.6).map(Math.round).join(",")})`;
  const claro = tom(240, 165, 58), meio = tom(196, 112, 24), escuro = tom(112, 54, 12);
  facePedra([q(-0.1, -0.62), q(0.7, -0.5), q(1, 0.08), q(0.66, -0.12), q(-0.1, -0.2)], esq < 0 ? escuro : claro);
  facePedra([q(-0.1, -0.2), q(0.66, -0.12), q(1, 0.08), q(0.6, 0.24), q(-0.1, 0.26)], meio);
  facePedra([q(-0.1, 0.26), q(0.6, 0.24), q(1, 0.08), q(0.62, 0.52), q(-0.1, 0.62)], esq < 0 ? claro : escuro);
  linhaPedra([q(0.05, -0.2), q(0.66, -0.12), q(1, 0.08)], `rgba(255,240,200,${0.55 + 0.45 * luz})`, 0.7);
  linhaPedra([q(0.15, 0.05), q(0.42, 0.12)], "rgba(255,225,160,.5)", 0.6);                                    // falha interna
}

// ----- corpo -----
function desenharDragaoPedra() {
  const D = dragLobby, T = tempo, n = D.corpo.length - 1, tremor = reduzirMov ? 0 : D.reage * 0.55;
  const P = D.corpo.map((q, i) => { const u = i / n, [ux, uy] = eixoPedra(D.corpo, i), off = 2.2 * (1 - u) * (1 - u) * Math.sin(T * 0.9 + i * 0.09); return { x: q.x - uy * off + tremor * Math.sin(T * 47 + i), y: q.y + ux * off + tremor * Math.cos(T * 41 + i * 1.7) }; });
  const TG = P.map((_, i) => eixoPedra(P, i)), resp = 1 + 0.018 * Math.sin(T * 1.15);
  const ponto = (i, w) => { const f = Math.max(0, Math.min(n, i)), a = Math.floor(f), b = Math.min(n, a + 1), t = f - a, tx = TG[a][0] + (TG[b][0] - TG[a][0]) * t, ty = TG[a][1] + (TG[b][1] - TG[a][1]) * t, passa = (i - f) * PASSO_LOBBY; return [P[a].x + (P[b].x - P[a].x) * t - ty * w + tx * passa, P[a].y + (P[b].y - P[a].y) * t + tx * w + ty * passa]; };   // lugar "w" px ao lado do corpo, na altura do ponto i (aceita fração)
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const [extra, al] of [[11, 0.2], [4, 0.3]]) {  // sombra no chão: a silhueta do corpo, deslocada
    const L = [], R = []; for (let i = 0; i <= n; i += 2) { const w = larguraPedra(i / n) + extra; L.push(ponto(i, w)); R.push(ponto(i, -w)); }
    ctx.save(); ctx.translate(4, 9); poligono(L.concat(R.reverse())); ctx.fillStyle = `rgba(6,6,10,${al})`; ctx.fill(); ctx.restore();
  }
  D.po.forEach(p => { if (p.lasca) return; const v = p.t / p.vida; ctx.fillStyle = `rgba(150,142,130,${0.26 * (1 - v)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + v * 1.6), 0, 7); ctx.fill(); });
  D.pes.forEach(p => pernaPedra(p, ponto, n));
  for (let i = 1; i < n; i++) { ctx.strokeStyle = "#17161b"; ctx.lineWidth = larguraPedra(i / n) * 1.8 * resp; ctx.beginPath(); ctx.moveTo(P[i - 1].x, P[i - 1].y); ctx.lineTo(P[i].x, P[i].y); ctx.stroke(); }   // miolo escuro por baixo das placas
  { const [ux, uy] = TG[2]; for (const [v, h] of [[-0.75, 9], [0.75, 9], [0, 15]]) cristalPedra(P[4].x, P[4].y, -ux * Math.cos(v) + uy * Math.sin(v), -uy * Math.cos(v) - ux * Math.sin(v), h, 4.2, Math.max(D.calor[0], 0.6 * D.reage)); }   // maça de cristal na ponta da cauda
  const fila = CRISTAIS_PEDRA.slice();
  PLACAS_PEDRA.forEach((i, k) => {
    placaPedra(i, k, ponto, TG[i], resp, D.calor[k], D.abre[k]);
    while (fila.length && fila[0].u * n < i - 3) nascerCristal(fila.shift());     // o cristal vem depois da placa da frente, para brotar por cima dela
  });
  function nascerCristal(c) {
    const i = c.u * n, w = larguraPedra(c.u), [x, y] = ponto(i, c.s * w), [ux, uy] = TG[Math.round(i)], k = PLACAS_PEDRA.findIndex(p => p >= i), abre = D.abre[k] || 0;
    let dx = -ux * 0.42 - uy * c.t, dy = -uy * 0.42 + ux * c.t - 0.85; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;   // cresce para cima da tela, inclinado para a cauda
    facePedra([[x - c.l * 1.15, y + 1], [x - c.l * 0.7, y - c.l * 0.55], [x + c.l * 0.75, y - c.l * 0.5], [x + c.l * 1.15, y + 1.5], [x + c.l * 0.2, y + c.l * 0.6]], "#34333a");   // rocha rachada em volta da base
    cristalPedra(x, y, dx, dy, c.h * (1 + 0.05 * abre), c.l, Math.max(D.calor[k] || 0, D.reage * (0.55 + 0.3 * Math.sin(T * 5 - c.u * 9))));
  }
  { const i = D.pos * n, [x, y] = ponto(i, 0), f = D.nucleo; ctx.globalCompositeOperation = "lighter";      // o núcleo: luz que atravessa a pedra
    brilhoRedondo(x, y, 40 + 18 * D.reage, "255,140,35", 0.34 * f); brilhoRedondo(x, y, 13, "255,225,150", 0.5 * f); ctx.globalCompositeOperation = "source-over"; }
  cabecaPedra(D, P[n], TG[n], T);
  D.po.forEach(p => { if (!p.lasca) return; ctx.fillStyle = `rgba(178,172,160,${1 - p.t / p.vida})`; ctx.fillRect(p.x, p.y, p.r * 1.5, p.r); });
  ctx.restore();
}
function placaPedra(i, k, ponto, eixo, resp, calor, abre) {   // uma placa da carapaça: quatro faces (flanco, encosta, encosta, flanco) com a crista no meio; cobre a frente da placa de trás
  const sf = j => sorteioFixo(k * 17 + j + 3000), u = i / PEDRA_ANDA.pontos, w = larguraPedra(u) * resp * (1 + 0.1 * abre), b = 1.7 + w * 0.2, f = 1.1 + w * 0.09, sobe = -2.4 * abre;
  const q = (di, s) => { const [x, y] = ponto(i + di, s * w); return [x, y + sobe]; }, [ux, uy] = eixo;
  const borda = [q(-b * 0.35, -1.14 - 0.08 * sf(1)), q(-b * (0.85 + 0.2 * sf(2)), -0.78), q(-b * 0.8, -0.46), q(-b * (1.1 + 0.25 * sf(3)), -0.1 + 0.1 * sf(4)), q(-b * 0.82, 0.42), q(-b * (0.85 + 0.2 * sf(5)), 0.76), q(-b * 0.35, 1.14 + 0.08 * sf(6))];   // borda de trás, lascada
  const frente = [q(f, 0.88), q(f * 1.3, 0.4), q(f * 1.45, 0), q(f * 1.3, -0.4), q(f, -0.88)];
  ctx.save(); ctx.translate(-ux * 2.2, -uy * 2.2 + 1.2); poligono(borda.concat(frente)); ctx.fillStyle = "rgba(10,9,13,.6)"; ctx.fill(); ctx.restore();   // sombra que a placa joga na de trás
  if (calor > 0.04) {                               // junta acesa: a luz vaza por baixo da borda
    ctx.save(); ctx.translate(-ux * (0.8 + abre), -uy * (0.8 + abre)); ctx.globalCompositeOperation = "lighter";
    linhaPedra(borda, `rgba(255,110,20,${0.35 * calor})`, 2 + w * 0.16 + 2 * abre); linhaPedra(borda, `rgba(255,170,60,${0.9 * calor})`, 0.9 + w * 0.06 + abre); if (calor > 0.5) linhaPedra(borda, `rgba(255,240,190,${(calor - 0.5) * 1.4})`, 0.4 + w * 0.03); ctx.restore();
  }
  const face = (s, nz) => { const h = Math.sqrt(1 - nz * nz) * s; return luzFace(-uy * h - ux * 0.12, ux * h - uy * 0.12, nz); }, tom = (sf(7) - 0.5) * 0.2;
  facePedra([borda[0], borda[1], borda[2], frente[3], frente[4]], corPedra(face(-1, 0.42), tom, calor));
  facePedra([borda[2], borda[3], frente[2], frente[3]], corPedra(face(-1, 0.9), tom + 0.04, calor * 0.6));
  facePedra([borda[3], borda[4], frente[1], frente[2]], corPedra(face(1, 0.9), tom, calor * 0.6));
  facePedra([borda[4], borda[5], borda[6], frente[0], frente[1]], corPedra(face(1, 0.42), tom - 0.03, calor));
  linhaPedra(borda, "rgba(226,220,204,.34)", 0.7);  // quina gasta que pega luz
  if (w < 6) return;
  linhaPedra([borda[2], q(-b * 0.1, -0.44), frente[3]], "rgba(18,17,22,.35)", 0.7); linhaPedra([borda[4], q(-b * 0.1, 0.44), frente[1]], "rgba(18,17,22,.35)", 0.7);
  for (let j = 0; j < 4; j++) { const [x, y] = q((sf(20 + j) - 0.6) * b, (sf(30 + j) - 0.5) * 1.7), r = 0.4 + 0.7 * sf(40 + j); ctx.fillStyle = j % 2 ? "rgba(16,15,20,.45)" : "rgba(225,220,205,.3)"; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, sf(j) * 3, 0, 7); ctx.fill(); }   // erosão
  if (k % 3 !== 1) { const s = sf(8) < 0.5 ? -1 : 1; fissuraPedra([q(-b * 0.7, s * 0.62), q(-b * 0.25, s * (0.5 + 0.2 * sf(9))), q(f * 0.2, s * (0.66 - 0.3 * sf(10))), q(f * 0.9, s * 0.5)], calor); }
  if (sf(11) < 0.45) { const s = sf(12) < 0.5 ? -1 : 1;   // musgo agarrado num canto da placa
    for (let j = 0; j < 7; j++) { const [x, y] = q(-b * 0.45 + (sf(50 + j) - 0.5) * b * 0.9, s * (0.72 + (sf(60 + j) - 0.5) * 0.42)), r = 0.9 + 1.5 * sf(70 + j); ctx.fillStyle = ["#3f4f2c", "#566a36", "#73863f"][j % 3]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }
  if (k % 2 === 0) {                                // crista dorsal: lasca de pedra em pé no meio da placa
    const [x, y] = q(-b * 0.35, 0), h = 4 + w * 0.32 + 3 * abre, l = 1.6 + w * 0.13, tx = x - ux * h * 0.6, ty = y - uy * h * 0.6 - h * 0.75, a = [x + ux * l * 1.4, y + uy * l * 1.4], e = [x - uy * l, y + ux * l], d = [x + uy * l, y - ux * l], esq = -uy * LUZ_PEDRA[0] + ux * LUZ_PEDRA[1] > 0;
    poligono([a, e, [tx, ty], d]); ctx.strokeStyle = "rgba(15,14,18,.8)"; ctx.lineWidth = 1.2; ctx.stroke();
    facePedra([a, e, [tx, ty]], corPedra(esq ? 0.9 : 0.24, tom, calor * 0.5)); facePedra([a, d, [tx, ty]], corPedra(esq ? 0.24 : 0.9, tom, calor * 0.5));
  }
}
function pernaPedra(p, ponto, n) {                  // coxa, canela e pé: blocos de pedra; o pé levanta um pouco no passo
  const w = larguraPedra(p.u), q = ponto(p.u * n, p.s * w * 0.7), ergue = p.t < 1 ? 4 * Math.sin(Math.PI * p.t) : 0, x = p.x, y = p.y - ergue, dx = x - q[0], dy = y - q[1], l = Math.hypot(dx, dy) || 1, vx = dx / l, vy = dy / l, [ux, uy] = eixoPedra(dragLobby.corpo, Math.round(p.u * n));
  const jx = (q[0] + x) / 2 - ux * 5, jy = (q[1] + y) / 2 - uy * 5 - 2;                                      // joelho dobrado para trás
  const bloco = (ax, ay, bx, by, la, lb) => { const c = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / c, ny = (bx - ax) / c, m = nx * LUZ_PEDRA[0] + ny * LUZ_PEDRA[1] > 0 ? 1 : -1, a1 = [ax + nx * la * m, ay + ny * la * m], b1 = [bx + nx * lb * m, by + ny * lb * m], a2 = [ax - nx * la * m, ay - ny * la * m], b2 = [bx - nx * lb * m, by - ny * lb * m];
    poligono([a1, b1, b2, a2]); ctx.strokeStyle = "#141318"; ctx.lineWidth = 2.4; ctx.stroke(); facePedra([a1, b1, [bx, by], [ax, ay]], corPedra(0.68, 0, 0)); facePedra([[ax, ay], [bx, by], b2, a2], corPedra(0.26, 0, 0)); };
  ctx.fillStyle = "rgba(6,6,10,.3)"; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, 9, 5.5, 0, 0, 7); ctx.fill();
  bloco(jx, jy, x, y, 6.4, 5.4); bloco(q[0], q[1], jx, jy, 9.5, 7);
  ctx.save(); ctx.translate(x, y); ctx.scale(1.35, 1.35); ctx.translate(-x, -y);
  const fx = ux * 0.8 + vx * 0.6, fy = uy * 0.8 + vy * 0.6, a = Math.atan2(fy, fx), c = Math.cos(a), s = Math.sin(a), r = (m, o) => [x + c * m - s * o, y + s * m + c * o];
  for (const g of [-4, 0, 4]) { poligono([r(4, g - 1.7), r(10.5 - Math.abs(g) * 0.4, g * 1.25), r(4, g + 1.7)]); ctx.fillStyle = "#c98a35"; ctx.fill(); ctx.strokeStyle = "#1b120c"; ctx.lineWidth = 0.9; ctx.stroke(); }   // garras de âmbar
  poligono([r(6, -4), r(6.5, 3.5), r(0, 6), r(-6, 3.5), r(-5.5, -3.5), r(0, -6)]); ctx.strokeStyle = "#141318"; ctx.lineWidth = 2; ctx.stroke();
  facePedra([r(6, -4), r(1, 0), r(-5.5, -3.5), r(0, -6)], corPedra(luzFace(s * 0.6, -c * 0.6, 0.8), 0, 0)); facePedra([r(6.5, 3.5), r(1, 0), r(-6, 3.5), r(0, 6)], corPedra(luzFace(-s * 0.6, c * 0.6, 0.8), 0, 0));
  facePedra([r(6, -4), r(6.5, 3.5), r(1, 0)], corPedra(luzFace(c * 0.6, s * 0.6, 0.8), 0, 0)); facePedra([r(-6, 3.5), r(-5.5, -3.5), r(1, 0)], corPedra(luzFace(-c * 0.6, -s * 0.6, 0.8), 0, 0));
  ctx.restore();
}

// ----- cabeça (desenhada olhando para +x e depois girada) -----
function cabecaPedra(D, p, eixo, T) {
  const alvo = Math.atan2(eixo[1], eixo[0]) + (reduzirMov ? 0 : 0.1 * Math.sin(T * 0.7) * (1 - D.reage));
  D.ang = virarPara(D.ang === 0 ? alvo : D.ang, alvo, dtQuadro * 4);
  const ca = Math.cos(D.ang), sa = Math.sin(D.ang), K = D.calor[D.calor.length - 1], luz = Math.max(K, D.reage * (0.75 + 0.25 * Math.sin(T * 6))), e = PEDRA_ANDA.cabeca * (1 + 0.012 * Math.sin(T * 1.15));
  const face = (pts, nx, ny, nz, tom = 0, calor = 0) => { const l = Math.hypot(nx, ny, nz); facePedra(pts, corPedra(luzFace((nx * ca - ny * sa) / l, (nx * sa + ny * ca) / l, nz / l), tom, calor)); };   // a face gira junto com a cabeça, a luz não
  const contorno = pts => { poligono(pts); ctx.strokeStyle = "#121116"; ctx.lineWidth = 2; ctx.stroke(); }, par = (pts, s) => pts.map(([x, y]) => [x, y * s]);
  ctx.save(); ctx.translate(p.x, p.y - 2 - 1.5 * D.reage); ctx.rotate(D.ang); ctx.scale(e, e); ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.save(); ctx.rotate(-D.ang); ctx.translate(2, 6); ctx.rotate(D.ang); ctx.fillStyle = "rgba(6,6,10,.35)"; ctx.beginPath(); ctx.ellipse(7, 0, 25, 15, 0, 0, 7); ctx.fill(); ctx.restore();
  for (const s of [-1, 1]) {
    const nuca = [[[-3, 3], [-19, 2], [-24, 7], [-17, 11], [-4, 10]], [[-1, 8], [-15, 11], [-19, 17], [-10, 18], [2, 13]]];   // placas da nuca, abertas para trás como um gorjal
    nuca.forEach((pl, j) => { const q = par(pl, s); contorno(q); face([q[0], q[1], q[2]], -0.5, -0.1 * s, 0.9, 0.02, luz * 0.5); face([q[0], q[2], q[3], q[4]], -0.25, (0.5 + 0.25 * j) * s, 0.65, -0.03, luz * 0.5); linhaPedra([q[1], q[2], q[3]], "rgba(226,220,204,.4)", 0.6); });
    fissuraPedra(par([[-6, 5], [-11, 6.5], [-16, 5.5]], s), luz);
    const chifre = [[-5, 11.5, 4.4], [-13, 17.5, 3.7], [-21, 20.5, 2.9], [-28, 20, 2], [-34, 16.5, 0.3]];    // chifres curvos em gomos de pedra, com a ponta de âmbar
    for (let j = 0; j < 4; j++) {
      const [ax, ay, ar] = chifre[j], [bx, by, br] = chifre[j + 1], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l;
      const q = par([[ax + nx * ar, ay + ny * ar], [bx + nx * br * 1.15, by + ny * br * 1.15], [bx, by], [bx - nx * br * 1.15, by - ny * br * 1.15], [ax - nx * ar, ay - ny * ar], [ax, ay]], s);
      contorno([q[0], q[1], q[3], q[4]]);
      if (j === 3) { facePedra([q[0], q[1], q[2], q[5]], "#b86a18"); facePedra([q[5], q[2], q[3], q[4]], "#f3b04a"); }
      else { face([q[0], q[1], q[2], q[5]], nx * 0.8, ny * 0.8 * s, 0.6, 0.05); face([q[5], q[2], q[3], q[4]], -nx * 0.8, -ny * 0.8 * s, 0.6, 0.05); }
    }
    for (const [x, y, dx, dy, h, l] of [[-1, 14.5, -0.35, 0.94, 7, 3.2], [-6, 14.5, -0.75, 0.66, 8, 3.6], [-3, 10.5, -0.95, 0.3, 7, 3.2]]) cristalPedra(x, y * s, dx, dy * s, h, l, luz * 0.8);   // base mineral do chifre
  }
  const queixo = [[-2, 12], [7, 14.5], [17, 11.5], [27, 8.5], [33, 5], [34.5, 0]];                             // mandíbula: mais larga que o rosto, aparece em volta dele
  contorno(par(queixo, 1).concat(par(queixo, -1).reverse()));
  for (const s of [-1, 1]) { const q = par(queixo, s); face([q[0], q[1], q[2], [8, 0]], 0, 0.95 * s, 0.35, -0.12); face([q[2], q[3], [14, 0]], 0.25, 0.9 * s, 0.35, -0.18); face([q[3], q[4], q[5], [14, 0]], 0.7, 0.5 * s, 0.4, -0.12); }
  for (const s of [-1, 1]) for (const [x, y, h] of [[18, 9, 3.4], [22, 8, 2.7], [26, 7, 3.6], [30, 5, 2.6]]) { poligono(par([[x - 1.4, y - 1], [x + 0.5, y + h - 0.6], [x + 1.5, y - 1.4]], s)); ctx.fillStyle = "#e9dfc6"; ctx.fill(); ctx.strokeStyle = "#1b1719"; ctx.lineWidth = 0.6; ctx.stroke(); }   // dentes
  const rosto = [[-6, 9.5], [3, 12], [12, 9.5], [19, 6.8], [28, 6], [32, 3], [32.5, 0]];
  contorno(par(rosto, 1).concat(par(rosto, -1).reverse()));
  for (const s of [-1, 1]) {
    const q = par(rosto, s), c = par([[-6, 0], [10, 3.6], [20, 3], [29, 2.4]], s);
    face([q[0], q[1], q[2], c[1], [-6, 4 * s]], 0, 0.75 * s, 0.6); face([q[2], q[3], c[2], c[1]], 0.1, 0.8 * s, 0.55, -0.05); face([q[3], q[4], c[3], c[2]], 0, 0.65 * s, 0.7, 0.03); face([q[4], q[5], q[6], [29, 0], c[3]], 0.75, 0.3 * s, 0.55);
    face([[8, 0], c[1], c[2], c[3], [29, 0]], 0.1, 0.16 * s, 0.98, 0.02);                                     // dorso do focinho
    fissuraPedra(par([[14, 7.4], [17, 5.4], [21, 5.2], [24, 4]], s), luz);
    ctx.fillStyle = "#0e0c10"; ctx.beginPath(); ctx.ellipse(28.6, 3.4 * s, 1.7, 1.1, 0.5 * s, 0, 7); ctx.fill();   // narina com brasa mineral dentro
    ctx.fillStyle = `rgba(255,160,50,${0.35 + 0.65 * luz})`; ctx.beginPath(); ctx.arc(28.4, 3.4 * s, 0.7, 0, 7); ctx.fill();
    poligono(par([[4.5, 9.6], [9, 10.4], [13.5, 7.6], [9, 6.6]], s)); ctx.fillStyle = "#0d0b0e"; ctx.fill();   // órbita e olho
    poligono(par([[6, 9.2], [9.3, 9.6], [12.4, 7.7], [9, 7.2]], s)); ctx.fillStyle = luz > 0.5 ? "#ffe39a" : "#ffb63c"; ctx.fill();
    ctx.fillStyle = "#1a0c04"; ctx.beginPath(); ctx.ellipse(9.4, 8.4 * s, 0.6, 1.4, 0, 0, 7); ctx.fill();
    const g = ctx.globalCompositeOperation; ctx.globalCompositeOperation = "lighter"; brilhoRedondo(9, 8.6 * s, 7 + 4 * D.reage, "255,160,50", 0.22 + 0.4 * luz); ctx.globalCompositeOperation = g;
    const sob = par([[-1, 9.6], [3, 10.6], [14.5, 6], [13, 4], [4, 6.6]], s); contorno(sob); face([sob[0], sob[1], sob[2], sob[4]], 0, 0.6 * s, 0.75, 0.08); face([sob[2], sob[3], sob[4]], 0.3, -0.1 * s, 0.95, 0.08);   // sobrancelha pesada
    const lado = par([[-11, 3.4], [-8, 9], [1, 9.4], [5, 5.4], [-1, 3]], s); contorno(lado); face([lado[0], lado[1], lado[2]], -0.3, 0.55 * s, 0.75, 0.05, luz * 0.3); face([lado[0], lado[2], lado[3], lado[4]], 0.05, 0.25 * s, 0.95, 0.03, luz * 0.3);   // testa: placa de cada lado
  }
  const testa = [[-14, 0], [-8, -4.2], [3, -4.6], [12, 0], [3, 4.6], [-8, 4.2]]; contorno(testa);              // testa: placa do meio, com uma quina
  face([testa[0], testa[1], testa[2], testa[3]], 0, -0.36, 0.93, 0.1, luz * 0.3); face([testa[0], testa[3], testa[4], testa[5]], 0, 0.36, 0.93, 0.04, luz * 0.3);
  fissuraPedra([[-10, 0.6], [-6, -0.8], [-3, 0.7], [1, -0.4]], luz);
  for (const [x, y, r, c] of [[-7, 6.6, 1.5, "#566a36"], [-5, 7.6, 1.2, "#73863f"], [-8.6, 5.4, 1.1, "#3f4f2c"], [18, -5.4, 1, "#566a36"], [16.6, -5.8, 0.8, "#73863f"]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }   // musgo
  cristalPedra(5, 0, -0.75, 0, 9, 3.4, Math.max(0.2, luz));                                                    // cristal da fronte
  ctx.restore();
}

// ----- fundo do lobby: um platô de rocha no alto da serra, ao entardecer -----
const SERRAS_PEDRA = [[236, 92, 26, 0], [292, 74, 34, 40]].map(([base, alt, passo, sem]) => {   // duas serras: contorno irregular, sorteado uma vez (base, altura, distância entre pontos, semente)
  const p = []; let x = -20; for (let k = 0; x < W + 40; k++) { const pico = k % 3 === 1; p.push([x, base - alt * (pico ? 0.6 + 0.4 * sorteioFixo(k + sem + 1400) : 0.12 + 0.4 * sorteioFixo(k + sem + 1450)), pico]); x += passo * (0.6 + 0.8 * sorteioFixo(k + sem + 1480)); }
  return { base, p };
});
const PLATO_PEDRA = Array.from({ length: 26 }, (_, k) => { const a = k / 26 * 2 * Math.PI, r = 1 + 0.09 * (sorteioFixo(k + 1550) - 0.5) * 2; return [CX + 172 * r * Math.cos(a), 266 + 98 * r * Math.sin(a)]; });
const VEIOS_PLATO = Array.from({ length: 9 }, (_, k) => {   // rachaduras que saem do meio do platô para a borda
  let a = k / 9 * 2 * Math.PI + 0.3, d = 0.2 + 0.15 * sorteioFixo(k + 1600); const p = [];
  for (let j = 0; j < 6; j++) { p.push([CX + 172 * d * Math.cos(a), 266 + 98 * d * Math.sin(a)]); d += 0.1 + 0.06 * sorteioFixo(k * 7 + j + 1620); a += (sorteioFixo(k * 7 + j + 1690) - 0.5) * 0.45; }
  return p.filter(([x, y]) => Math.hypot((x - CX) / 172, (y - 266) / 98) < 0.9);
});
function desenharClimaPedra() {
  const T = reduzirMov ? 0 : tempo, CHAO = 578, sf = sorteioFixo, D = dragLobby && dragLobby.id === "pedra" ? dragLobby : null, F = D ? D.reage : 0;
  const g = ctx.createLinearGradient(0, 0, 0, CHAO); [[0, "#0c0d13"], [0.22, "#1d1c25"], [0.4, "#4a3529"], [0.55, "#231d1f"], [1, "#0f0e12"]].forEach(([p, c]) => g.addColorStop(p, c));
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; brilhoRedondo(CX, 215, 190, "226,146,72", 0.2 + 0.1 * F);
  SERRAS_PEDRA.forEach(({ base, p }, c) => {        // cada pico tem uma face clara (esquerda) e uma na sombra
    poligono([[-20, base + 330], ...p, [W + 40, base + 330]]); const v = ctx.createLinearGradient(0, base - 80, 0, base + 60); v.addColorStop(0, c ? "#1f1d25" : "#35313a"); v.addColorStop(1, c ? "#121117" : "#28232a"); ctx.fillStyle = v; ctx.fill();
    p.forEach(([x, y, pico], k) => { if (!pico || !k || !p[k + 1]) return; ctx.fillStyle = c ? "rgba(196,170,145,.07)" : "rgba(226,190,150,.11)"; poligono([[x, y], p[k - 1], [x - 6, base + 14], [x + 3, y + 26]]); ctx.fill(); });
  });
  for (let k = 0; k < 5; k++) { const r = 100 + 50 * sf(k + 1500), x = ((T * (3 + 4 * sf(k + 1510)) + sf(k + 1520) * (W + 2 * r)) % (W + 2 * r)) - r; ctx.save(); ctx.translate(x, 205 + k * 12); ctx.scale(1, 0.22); brilhoRedondo(0, 0, r, "214,184,156", 0.1); ctx.restore(); }   // bruma entre a serra e o platô
  poligono([...PLATO_PEDRA.slice(0, 14), [CX - 150, 330], [CX - 96, 420], [CX - 30, 470], [CX + 40, 455], [CX + 110, 405], [CX + 160, 325]]);   // paredão que desce do platô
  { const v = ctx.createLinearGradient(0, 300, 0, 470); v.addColorStop(0, "#232128"); v.addColorStop(1, "rgba(15,14,18,0)"); ctx.fillStyle = v; ctx.fill(); }
  poligono(PLATO_PEDRA); { const v = ctx.createLinearGradient(40, 170, 300, 370); v.addColorStop(0, "#4d4a4d"); v.addColorStop(0.5, "#37353b"); v.addColorStop(1, "#26242a"); ctx.fillStyle = v; ctx.fill(); }
  ctx.strokeStyle = "rgba(222,204,180,.2)"; ctx.lineWidth = 1.4; ctx.stroke();
  for (let k = 0; k < 34; k++) { const a = sf(k + 1800) * 6.28, d = Math.sqrt(sf(k + 1840)) * 0.9, r = 1 + 3 * sf(k + 1880); ctx.fillStyle = k % 2 ? "rgba(14,13,17,.35)" : "rgba(214,200,180,.09)"; ctx.beginPath(); ctx.ellipse(CX + 172 * d * Math.cos(a), 266 + 98 * d * Math.sin(a), r * 1.8, r * 0.8, 0, 0, 7); ctx.fill(); }   // marcas da rocha
  VEIOS_PLATO.forEach((p, k) => { const l = 0.1 + 0.05 * Math.sin(T * 0.8 + k) + 0.6 * F; linhaPedra(p, "rgba(12,11,15,.7)", 2.2); linhaPedra(p, `rgba(255,120,30,${l * 0.35})`, 5); linhaPedra(p, `rgba(255,176,80,${l})`, 1); });   // acendem na ressonância
  for (let k = 0; k < 26; k++) {                    // poeira mineral suspensa
    const a = sf(k + 1700), b = sf(k + 1730), x = ((a * W + Math.sin(T * 0.3 + k) * 16) % W + W) % W, y = CHAO - ((T * (3 + 7 * b) + sf(k + 1760) * CHAO) % CHAO);
    ctx.fillStyle = k % 4 ? `rgba(205,196,180,${0.12 + 0.2 * b})` : `rgba(255,180,85,${0.35 + 0.35 * F})`; ctx.beginPath(); ctx.arc(x, y, 0.6 + 0.9 * a, 0, 7); ctx.fill();
  }
  ctx.restore();
}
