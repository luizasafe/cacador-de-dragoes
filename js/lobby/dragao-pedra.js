// Caçador de Dragão · Dragão de Pedra no lobby: movimento, cristais, núcleo e fundo
// O corpo é o mesmo dos outros dragões (dragao-desenho.js), com cores de pedra. Aqui fica só o que é dele: a ronda lenta, o rosto, as patas, os cristais
// de âmbar e o "coração mineral", uma luz que vai e volta pelo corpo.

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

// ----- cristais, seixos, patas e cauda -----
function haloCristal(x, y, r, luz) { if (luz <= 0.05) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; brilhoRedondo(x, y, r, "255,175,70", 0.42 * luz); ctx.restore(); }
function cristalPedra(x, y, ang, h, l, luz) {       // cristal de âmbar: gema comprida de cantos macios, metade clara e metade escura, com um reflexo
  const K = DRAGOES[dragaoSel].cores;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineJoin = "round"; ctx.lineCap = "round";
  const gema = () => poligono([[-h * 0.12, -l * 0.55], [h * 0.58, -l], [h, 0], [h * 0.58, l], [-h * 0.12, l * 0.55]]);
  gema(); ctx.strokeStyle = K.contorno; ctx.lineWidth = 3.2; ctx.stroke(); ctx.fillStyle = ctx.strokeStyle = "#f09a33"; ctx.lineWidth = 0.8; ctx.fill(); ctx.stroke();
  poligono([[-h * 0.12, 0], [-h * 0.12, -l * 0.55], [h * 0.58, -l], [h, 0]]); ctx.fillStyle = "#ffc766"; ctx.fill();
  if (luz > 0.05) { gema(); ctx.fillStyle = `rgba(255,246,214,${0.55 * luz})`; ctx.fill(); }
  ctx.strokeStyle = "rgba(255,250,232,.9)"; ctx.lineWidth = Math.max(0.8, l * 0.24); ctx.beginPath(); ctx.moveTo(h * 0.2, -l * 0.42); ctx.lineTo(h * 0.52, -l * 0.58); ctx.stroke();   // reflexo
  ctx.restore();
}
function caudaPedra(a, b) {                         // ponta da cauda: um cristal grande entre dois pequenos, abanando
  const D = dragLobby, ang = Math.atan2(a.y - b.y, a.x - b.x) + Math.sin(tempo * 2.4) * 0.3, luz = Math.max(0, 1 - D.pos * 5) * D.nucleo + D.reage * 0.5;
  haloCristal(a.x + Math.cos(ang) * 8, a.y + Math.sin(ang) * 8, 22, luz);
  for (const [k, h, l] of [[-0.75, 10, 3], [0.75, 10, 3], [0, 19, 5]]) cristalPedra(a.x, a.y, ang + k, h, l, luz);
}
function pataPedra(x, y, ang, K) {                  // patinha redonda com três dedos claros
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.1;
  ctx.fillStyle = K.focinho; for (const d of [-3.4, 0, 3.4]) { ctx.beginPath(); ctx.arc(5.6 - Math.abs(d) * 0.4, d * 1.05, 2.4, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = K.cabeca; ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 5.2, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
}
function detalhesPedra(P, TG) {                     // por cima do corpo: seixos nas costas, a luz do núcleo e os cristais
  const D = dragLobby, K = DRAGOES[dragaoSel].cores, n = P.length - 1, c = D.pos * n;
  const luzEm = i => { const d = (i - c) / 9; return Math.exp(-d * d) * D.nucleo; };
  ctx.save(); ctx.globalCompositeOperation = "lighter"; brilhoRedondo(P[Math.round(c)].x, P[Math.round(c)].y, 30 + 12 * D.reage, "255,165,70", 0.42 * D.nucleo); ctx.restore();
  for (let i = 6; i < n - 6; i += 4) {              // seixos: apagados são creme; acendem em âmbar quando o núcleo passa por baixo
    const luz = Math.max(luzEm(i), D.reage * 0.55), r = 1.3 + 1.5 * Math.min(1, i / 40);
    if (luz > 0.12) { ctx.fillStyle = `rgba(255,170,60,${0.4 * luz})`; ctx.beginPath(); ctx.arc(P[i].x, P[i].y, r + 3.2 * luz, 0, 7); ctx.fill(); }
    ctx.fillStyle = K.focinho; ctx.beginPath(); ctx.arc(P[i].x, P[i].y, r, 0, 7); ctx.fill();
    if (luz > 0.03) { ctx.fillStyle = `rgba(255,190,85,${Math.min(1, luz * 1.4)})`; ctx.fill(); }
  }
  for (const [u, h, l] of CRISTAIS_PEDRA) {
    const i = Math.round(u * n), [ux, uy] = TG[i], luz = Math.max(luzEm(i), D.reage * (0.75 + 0.25 * Math.sin(tempo * 4 + u * 9)));
    haloCristal(P[i].x - ux * h * 0.4, P[i].y - uy * h * 0.4, h * 0.8 + 9, luz);
    for (const [k, t] of h < 20 ? [[0, 1]] : [[-0.8, 0.6], [0.8, 0.6], [0, 1]]) cristalPedra(P[i].x, P[i].y, Math.atan2(-uy, -ux) + k, h * t, l * (k ? 0.72 : 1), luz * (k ? 0.3 : 1));   // o principal nasce com um menor de cada lado; todos apontam para a cauda
  }
}

// ----- cabeça (desenhada olhando para +x) -----
function cabecaPedra(K, ang) {                      // redonda, com focinho curto, olhos grandes que piscam e chifres curvos
  const T = tempo, D = dragLobby, F = D && D.id === "pedra" ? D.reage : 0, u = (T % 4.3) / 0.2, pisca = u < 1 ? Math.sin(Math.PI * u) : 0;   // pisca a cada 4,3 s
  const aberto = Math.max(0.06, (1 - pisca) * (1 + 0.1 * F)), forma = (pts, cor) => { ctx.beginPath(); pts(); ctx.closePath(); ctx.fillStyle = cor; ctx.fill(); ctx.stroke(); };
  ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = K.contorno; ctx.lineWidth = 1.8;
  for (const s of [-1, 1]) {
    forma(() => { ctx.moveTo(1, s * 10.5); ctx.bezierCurveTo(-9, s * 19, -21, s * 19, -30, s * 10); ctx.bezierCurveTo(-21, s * 12.5, -13, s * 10.5, -8, s * 4); }, K.focinho);   // chifre curvo
    forma(() => { ctx.moveTo(-19, s * 16.4); ctx.quadraticCurveTo(-25, s * 14.6, -30, s * 10); ctx.quadraticCurveTo(-24.5, s * 12, -19, s * 11.2); }, K.ouro);   // ponta de âmbar
  }
  forma(() => ctx.ellipse(1, 0, 15.5, 13, 0, 0, 7), K.cabeca);                      // crânio
  ctx.fillStyle = K.brilho; ctx.beginPath(); ctx.ellipse(-4, 0, 8, 6.5, 0, 0, 7); ctx.fill();   // luz no alto da cabeça
  ctx.lineWidth = 1; for (const s of [-1, 1]) forma(() => { ctx.moveTo(16.5, s * 6); ctx.lineTo(21.8, s * 10.8); ctx.lineTo(22.5, s * 5); }, "#fff");   // presinhas
  ctx.lineWidth = 1.8;
  forma(() => ctx.ellipse(16.5, 0, 9.8, 7.6, 0, 0, 7), K.cabeca);                   // focinho curto, com o alto claro
  ctx.fillStyle = K.focinho; ctx.beginPath(); ctx.ellipse(15.6, 0, 6.6, 3.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = K.contorno; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(23.2, s * 2.7, 1.2, 0.9, s * 0.4, 0, 7); ctx.fill(); }   // narinas
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(5.6, s * 7.6);
    if (F > 0.05) { ctx.globalCompositeOperation = "lighter"; brilhoRedondo(0, 0, 9, "255,180,80", 0.4 * F); ctx.globalCompositeOperation = "source-over"; }
    ctx.scale(aberto, 1); ctx.lineWidth = 1.5;                                                    // a pálpebra fecha no sentido do focinho
    ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, 7); ctx.fillStyle = K.olho; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#23151a"; ctx.beginPath(); ctx.ellipse(0.7, 0, 2.6, 2.9, 0, 0, 7); ctx.fill();
    ctx.restore();
    if (pisca < 0.5) { ctx.save(); ctx.translate(5.6, s * 7.6); ctx.rotate(-ang); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-1, -1.5, 1.35, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(1.3, 1.2, 0.6, 0, 7); ctx.fill(); ctx.restore(); }   // brilho do olho: sempre em cima, para onde quer que ele vire
  }
  cristalPedra(-0.5, 0, Math.PI, 7.5, 2.4, Math.max(F, D && D.pos ? Math.max(0, (D.pos - 0.8) * 5) * D.nucleo : 0));   // gema da testa
}

// ----- pedra lascada: usada no botão BATALHAR dele -----
function poligono(pts) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
function fissuraPedra(pts, luz) {                   // rachadura: escura por baixo, âmbar por cima
  for (const [cor, larg] of [["rgba(14,12,14,.75)", 1.5], [`rgba(255,150,40,${0.22 + 0.78 * luz})`, 0.8 + 0.5 * luz]]) { ctx.beginPath(); pts.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.stroke(); }
}

// ----- fundo do lobby: serra ao entardecer, bruma e poeira -----
const SERRAS_PEDRA = [["#2a2a38", 400, 95, 0], ["#1d1d28", 490, 80, 40]].map(([cor, base, alt, sem]) => ({ cor, p: Array.from({ length: 9 }, (_, k) => [-20 + k * 50 + 24 * sorteioFixo(k + sem + 1480), base - alt * (k % 2 ? 0.55 + 0.45 * sorteioFixo(k + sem + 1400) : 0.3 * sorteioFixo(k + sem + 1450))]) }));
function desenharClimaPedra() {
  const T = reduzirMov ? 0 : tempo, CHAO = 578, sf = sorteioFixo, F = dragLobby && dragLobby.id === "pedra" ? dragLobby.reage : 0;
  const g = ctx.createLinearGradient(0, 0, 0, CHAO); ["#12131b", "#1f202c", "#43342d"].forEach((c, i) => g.addColorStop(i / 2, c));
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
