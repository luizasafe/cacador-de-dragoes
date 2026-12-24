// Caçador de Dragão · Dragão de Pedra no lobby: movimento, cristais, núcleo e fundo
// O corpo e a cabeça são os mesmos dos outros dragões (dragao-desenho.js e cabeca-do-dragao.js), com cores de pedra. Aqui fica só o que é dele: a ronda
// lenta, os cristais de âmbar no dorso e o "coração mineral", uma luz que vai e volta pelo corpo.

const PEDRA_ANDA = { centro: [180, 266], rx: 104, ry: 66, vel: 28 };   // centro/rx/ry = curva por onde a cabeça passa; vel = velocidade (px/s)
// O Despertar da Montanha: duração (s) de cada fase. repouso = anda; sinal = freia, e o núcleo acende antes do corpo; ressonancia = o corpo responde (cristais e fundo acendem); retorno = tudo assenta.
const DESPERTAR_PEDRA = { repouso: 7, sinal: 1.6, ressonancia: 3.6, retorno: 2.2 };
const PROXIMA_FASE_PEDRA = { repouso: "sinal", sinal: "ressonancia", ressonancia: "retorno", retorno: "repouso" };
const ALVOS_PEDRA = {                               // para onde cada valor caminha em cada fase: vel (0 a 1), nucleo = brilho do núcleo, corpo = reação do corpo, ritmo = velocidade do núcleo (corpos por segundo)
  repouso: { vel: 1, nucleo: 0.45, corpo: 0, ritmo: 0.2 }, sinal: { vel: 0.15, nucleo: 1, corpo: 0, ritmo: 0.12 },
  ressonancia: { vel: 0.15, nucleo: 1, corpo: 1, ritmo: 0.6 }, retorno: { vel: 0.7, nucleo: 0.5, corpo: 0, ritmo: 0.25 }
};
const CRISTAIS_PEDRA = [[0.4, 13, 3.2], [0.62, 27, 5], [0.82, 14, 3.4]];   // cristais do dorso: lugar no corpo (0 = cauda, 1 = cabeça), altura e largura; o do meio é o principal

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
  dragLobby = { id: "pedra", corpo, a: 5.6, ang: 0, fase: "repouso", relogio: 2.5, vel: 1, passo: 0, nucleo: 0.45, reage: 0, ritmo: 0.2, pos: 0.3, sentido: 1 };   // pos = lugar do núcleo no corpo; passo = relógio das pernas (anda junto com a velocidade)
}
function moverPedra(D, h, dt) {
  dt = Math.min(dt, 0.1);
  if (reduzirMov) { D.fase = "repouso"; D.relogio = 0; }   // sem despertar: só o andar calmo e o núcleo devagar
  else { D.relogio += dt; if (D.relogio >= DESPERTAR_PEDRA[D.fase]) { D.fase = PROXIMA_FASE_PEDRA[D.fase]; D.relogio = 0; } }
  const A = ALVOS_PEDRA[D.fase], vai = (de, ate, q) => de + (ate - de) * (1 - Math.exp(-dt * q));
  D.vel = vai(D.vel, A.vel, 2.2); D.nucleo = vai(D.nucleo, A.nucleo, 2.4); D.reage = vai(D.reage, A.corpo, 2); D.ritmo = vai(D.ritmo, reduzirMov ? 0.05 : A.ritmo, 2);
  D.passo += dt * D.vel;
  D.pos += D.sentido * D.ritmo * dt;                // o núcleo vai e volta da cauda à cabeça
  if (D.pos > 0.95) { D.pos = 0.95; D.sentido = -1; } else if (D.pos < 0.08) { D.pos = 0.08; D.sentido = 1; }
  D.a = avancarNaRondaPedra(D.a, PEDRA_ANDA.vel * D.vel * dt) % (2 * Math.PI); Object.assign(h, pontoDaRondaPedra(D.a));
}

// ----- núcleo e cristais (desenhados por cima do corpo) -----
function cristalPedra(x, y, ang, h, l, luz) {       // cristal de âmbar: um losango comprido, metade clara e metade escura
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = "round";
  if (luz > 0.05) { ctx.globalCompositeOperation = "lighter"; brilhoRedondo(h * 0.45, 0, h + 6, "255,165,60", 0.45 * luz); ctx.globalCompositeOperation = "source-over"; }
  poligono([[-2, -l * 0.6], [h * 0.6, -l], [h, 0], [h * 0.6, l], [-2, l * 0.6]]); ctx.fillStyle = "#e8962e"; ctx.fill(); ctx.strokeStyle = DRAGOES[dragaoSel].cores.contorno; ctx.lineWidth = 1.6; ctx.stroke();
  poligono([[-1, 0], [-1, -l * 0.5], [h * 0.58, -l * 0.8], [h - 1, 0]]); ctx.fillStyle = "#ffcf7a"; ctx.fill();
  ctx.restore();
}
function detalhesPedra(P, TG) {
  const D = dragLobby, n = P.length - 1, c = D.pos * n, w = 16;
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";      // núcleo: trecho aceso que corre por dentro do corpo
  if (!reduzirMov) for (const [lw, al] of [[15, 0.16], [5, 0.42]]) for (let i = Math.max(1, Math.ceil(c - w)); i <= Math.min(n, Math.floor(c + w)); i++) { ctx.strokeStyle = `rgba(255,170,70,${al * D.nucleo * (1 - Math.abs(i - c) / w)})`; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(P[i - 1].x, P[i - 1].y); ctx.lineTo(P[i].x, P[i].y); ctx.stroke(); }
  const q = P[Math.round(c)]; brilhoRedondo(q.x, q.y, 30 + 14 * D.reage, "255,160,60", 0.3 * D.nucleo);
  ctx.restore();
  for (const [u, h, l] of CRISTAIS_PEDRA) {
    const i = Math.round(u * n), [ux, uy] = TG[i], d = (u - D.pos) / 0.09, luz = Math.max(Math.exp(-d * d) * D.nucleo, D.reage * 0.8);
    for (const [k, t] of [[-0.62, 0.62], [0.62, 0.62], [0, 1]]) { if (k && h < 15) continue; cristalPedra(P[i].x, P[i].y, Math.atan2(-uy, -ux) + k, h * t, l * (k ? 0.75 : 1), luz * (k ? 0.4 : 1)); }   // o principal nasce com um menor de cada lado; todos apontam para a cauda
  }
}

// ----- pedra lascada: usada no botão BATALHAR dele -----
function poligono(pts) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
function fissuraPedra(pts, luz) {                   // rachadura: escura por baixo, âmbar por cima
  for (const [cor, larg] of [["rgba(14,12,14,.75)", 1.5], [`rgba(255,150,40,${0.22 + 0.78 * luz})`, 0.8 + 0.5 * luz]]) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.stroke(); }
}

// ----- fundo do lobby: serra ao entardecer, bruma e poeira -----
const SERRAS_PEDRA = [["#24222a", 400, 95, 0], ["#1a191f", 490, 80, 40]].map(([cor, base, alt, sem]) => ({ cor, p: Array.from({ length: 9 }, (_, k) => [-20 + k * 50 + 24 * sorteioFixo(k + sem + 1480), base - alt * (k % 2 ? 0.55 + 0.45 * sorteioFixo(k + sem + 1400) : 0.3 * sorteioFixo(k + sem + 1450))]) }));
function desenharClimaPedra() {
  const T = reduzirMov ? 0 : tempo, CHAO = 578, sf = sorteioFixo, F = dragLobby && dragLobby.id === "pedra" ? dragLobby.reage : 0;
  const g = ctx.createLinearGradient(0, 0, 0, CHAO); ["#111116", "#1c1b21", "#3a2c24"].forEach((c, i) => g.addColorStop(i / 2, c));
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  ctx.save(); brilhoRedondo(CX, 400, 230, "230,150,70", 0.12 + 0.05 * Math.sin(T * 0.8) + 0.14 * F);
  for (const { cor, p } of SERRAS_PEDRA) {          // montanhas simples, só a silhueta
    ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(-20, CHAO + 4); p.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(W + 20, CHAO + 4); ctx.closePath(); ctx.fill();
  }
  for (let k = 0; k < 8; k++) { const r = 80 + 60 * sf(k + 1500), x = ((T * (4 + 6 * sf(k + 1510)) + sf(k + 1520) * (W + 2 * r)) % (W + 2 * r)) - r; ctx.save(); ctx.translate(x, 260 + k * 38); ctx.scale(1, 0.4); brilhoRedondo(0, 0, r, "200,180,160", 0.07); ctx.restore(); }   // bruma
  for (let k = 0; k < 24; k++) {                    // poeira mineral subindo, com alguns grãos de âmbar
    const a = sf(k + 1700), b = sf(k + 1730), x = ((a * W + Math.sin(T * 0.4 + k) * 16) % W + W) % W, y = CHAO - ((T * (5 + 9 * b) + sf(k + 1760) * CHAO) % CHAO);
    ctx.fillStyle = k % 3 ? `rgba(210,200,185,${0.15 + 0.25 * b})` : `rgba(255,185,90,${0.45 + 0.4 * F})`; ctx.beginPath(); ctx.arc(x, y, 0.8 + 1.1 * a, 0, 7); ctx.fill();
  }
  ctx.restore();
}
