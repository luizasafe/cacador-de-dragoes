// Caçador de Dragão · como cada dragão se move no lobby
// Dragão do lobby: ele "anda" pelo meio da tela, sem rota fixa. A cabeça vai até destinos sorteados (vira um pouco para um lado, depois para o outro)
// e o corpo vai atrás como o de uma cobra: cada ponto fica sempre a PASSO_LOBBY px do ponto da frente. Quando ele cruza o próprio corpo, o trecho
// mais perto da cabeça passa sempre por cima.
const LOBBY_ANDA = { centro: [180, 280], rx: 108, ry: 88, vel: 38, giroMax: 0.85, pontos: 120, larg: 20, cabeca: 1.45 };   // centro/rx/ry = área por onde a cabeça passeia; vel = velocidade (px/s); giroMax = curva mais fechada (rad/s); pontos = tamanho do corpo (cada um a 3 px); larg = grossura do corpo; cabeca = tamanho da cabeça
const PASSO_LOBBY = 3;                              // distância entre os pontos do corpo (px)
let dragLobby = null;                               // { corpo: pontos da cauda até a cabeça, ang: direção da cabeça, giro: balanço aleatório (rad/s), alvo: destino atual }
function iniciarDragaoLobby() {                     // começa enrolado numa espiral, com a cabeça no topo da volta de fora olhando para a direita
  const { centro, pontos } = LOBBY_ANDA, corpo = [];
  for (let i = 0; i <= pontos; i++) { const t = i / pontos, a = -Math.PI / 2 - (1 - t) * 2 * Math.PI * 0.9, r = 50 + 30 * t; corpo.push({ x: centro[0] + r * Math.cos(a), y: centro[1] + r * Math.sin(a) }); }
  dragLobby = { id: "fogo", fase: "ronda", relogio: 0, calor: 0, corpo, ang: 0, giro: 0, alvo: null };
}
function novoAlvoLobby(h) {                         // sorteia um ponto qualquer da área, a pelo menos 70 px da cabeça
  const { centro, rx, ry } = LOBBY_ANDA;
  for (let k = 0; k < 20; k++) {
    const a = Math.random() * 2 * Math.PI, r = Math.sqrt(Math.random()) * 0.85, x = centro[0] + Math.cos(a) * rx * r, y = centro[1] + Math.sin(a) * ry * r;
    if (Math.hypot(x - h.x, y - h.y) >= 70) return { x, y };
  }
  return { x: centro[0], y: centro[1] };
}
// Jade: em vez de passear ao acaso, ele voa desenhando um "8" deitado, atrás de uma pérola que vai um pouco à frente.
const VOO_JADE = { rx: 100, ry: 62, vel: 62, frente: 0.85 };   // rx/ry = tamanho do 8; vel = velocidade (px/s); frente = quanto a pérola vai adiante (em radianos da curva)
const pontoDoOito = a => ({ x: LOBBY_ANDA.centro[0] + VOO_JADE.rx * Math.sin(a), y: LOBBY_ANDA.centro[1] + VOO_JADE.ry * Math.sin(2 * a) });
function avancarNoOito(a, dist) {                   // anda "dist" px pela curva (dist negativa = para trás), em passos de 1 px
  const sinal = Math.sign(dist);
  for (let resto = Math.abs(dist); resto > 0; resto -= 1) a += sinal * Math.min(1, resto) / Math.hypot(VOO_JADE.rx * Math.cos(a), 2 * VOO_JADE.ry * Math.cos(2 * a));
  return a;
}
function iniciarVooJade() {                         // já começa com o corpo esticado ao longo do 8
  const corpo = []; let a = 1.2;
  for (let i = 0; i <= LOBBY_ANDA.pontos; i++) { corpo.unshift(pontoDoOito(a)); a = avancarNoOito(a, -PASSO_LOBBY); }
  dragLobby = { id: "jade", corpo, a: 1.2, pa: 1.2 + VOO_JADE.frente, m: 1, pv: 1, rad: 0, rv: 0, w: 0, fase: "voo", relogio: 0, sub: 0, dardo: 0, vis: 1, carga: 0, respira: 0, onda: null, pCap: null, pp: null, th: 0, r0: 0, sgn: 1, saindo: false, ang: 0, mira: false, flash: 0 };   // pa = posição da pérola na curva
}
// Jade: ciclo voo -> caça -> enrola -> brilho -> solta. No voo ele segue a pérola pelo 8; na caça ela dispara para longe e ele acelera atrás dela;
// ao pegá-la ele se enrola em círculo em volta dela, no meio da tela; recua como uma mola e dá o bote no brilhinho; na hora do bote a pérola explode em luz
// que sai do centro até as bordas (a tela "respira" de leve); depois ele se desenrola e volta ao 8.
const CICLO_JADE = { voo: 5, enrola: 1.6, recuo: 0.5, bote: 0.32, brilho: 2.2, solta: 0.9, cacaMax: 8, raio: 54 };   // segundos de cada fase (cacaMax = limite de segurança da caça); raio = raio do círculo em px
const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const posCirculo = (th, r) => ({ x: LOBBY_ANDA.centro[0] + r * Math.cos(th), y: LOBBY_ANDA.centro[1] + r * Math.sin(th) });
function cacarJade(D, h, dt) {
  dt = Math.min(dt, 0.1); D.relogio += dt; const h0x = h.x, h0y = h.y;
  const vel = VOO_JADE.vel, F = VOO_JADE.frente, C = CICLO_JADE, [cx, cy] = LOBBY_ANDA.centro; let mult = 1;
  const mola = (alvo, om) => { const k = Math.ceil(dt / 0.008), q = dt / k; for (let i = 0; i < k; i++) { D.rv += (om * om * (alvo - D.rad) - 2 * om * D.rv) * q; D.rad += D.rv * q; } };   // raio preso a uma mola amortecida: acelera e freia sem trancos
  const gira = vel => { D.w += (D.sgn * vel / Math.max(D.rad, 30) - D.w) * Math.min(1, dt * 3); D.th += D.w * dt; };   // velocidade angular sempre contínua
  D.onda = null; D.respira = 0; D.carga = 0;
  if (D.fase === "pegar") {                                      // enrola -> recuo -> bote -> brilho -> solta
    const t = D.relogio, T1 = C.enrola, T2 = T1 + C.recuo, T3 = T2 + C.bote, T4 = T3 + C.brilho, tsol = t - T4, R = C.raio;
    const c = D.corpo, n = c.length - 1;
    D.mira = false; D.flash = t >= T3 ? Math.max(0, 1 - (t - T3) / 0.6) : 0;
    if (t < T1) {                                                // espiral para dentro até o círculo, rápido no começo e freando
      mola(R, 4.6); gira(280 - 240 * suave((t - 0.8) / 0.8)); Object.assign(h, posCirculo(D.th, D.rad));
      D.carga = suave(t / T1);
    } else if (t < T2) {                                         // recuo: puxa a cabeça para fora, como mola, olhando para a pérola
      mola(R + 26, 7); gira(34); Object.assign(h, posCirculo(D.th, D.rad));
      D.mira = true; D.carga = 1;
    } else if (t < T3) {                                         // bote: dispara para dentro, passa da pérola e acerta o brilhinho
      mola(0, 14); gira(34); Object.assign(h, posCirculo(D.th, D.rad));   // o bote vai até a pérola: único toque, no fim
      D.mira = true; D.carga = 1;
    } else if (tsol < 0) {                                       // brilho: a luz sai do centro; a cabeça volta devagar para o círculo
      const v = (t - T3) / C.brilho;
      mola(R, 2.4); gira(38); Object.assign(h, posCirculo(D.th, D.rad));   // sai de cima da pérola e volta ao círculo
      D.mira = D.rad < R * 0.9; D.carga = 1;
      D.onda = { x: LOBBY_ANDA.centro[0], y: LOBBY_ANDA.centro[1], r: 12 + 345 * v, f: Math.min(1, v * 8) * Math.pow(1 - Math.min(1, v), 1.3), r2: 12 + 345 * Math.max(0, (v - 0.22) / 0.78), f2: v > 0.22 ? 0.6 * Math.pow(1 - (v - 0.22) / 0.78, 1.3) : 0 };
      D.respira = Math.max(0.7 * Math.sin(Math.PI * suave(v)), Math.pow(Math.max(0, 1 - v * 4), 2));   // um pulso forte no impacto e depois um respirar suave
    } else {                                                     // solta: escolhe o ponto do 8 mais perto (na mesma direção) e vai para lá aos poucos
      if (!D.saindo) {
        D.saindo = true; let melhor = 1e9, aMelhor = 0; const tc = [-Math.sin(D.th) * D.sgn, Math.cos(D.th) * D.sgn];
        for (let a = 0; a < 2 * Math.PI; a += 0.02) {
          const p0 = pontoDoOito(a), p1 = pontoDoOito(a + 0.02), l = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
          const sc = Math.hypot(p0.x - h.x, p0.y - h.y) - 25 * (((p1.x - p0.x) * tc[0] + (p1.y - p0.y) * tc[1]) / l);
          if (sc < melhor) { melhor = sc; aMelhor = a; }
        }
        D.a = aMelhor;
      }
      mola(R, 2.4); gira(38); D.a = avancarNoOito(D.a, vel * dt);
      const e = suave(tsol / C.solta), pc = posCirculo(D.th, D.rad), pt = pontoDoOito(D.a);
      h.x = pc.x + (pt.x - pc.x) * e; h.y = pc.y + (pt.y - pc.y) * e;
      D.carga = 1 - suave(tsol / 0.5); D.vis = 1 - suave(tsol / 0.5);   // a pérola se apaga no meio
      if (tsol >= C.solta) { D.fase = "voo"; D.relogio = 0; D.m = 1; D.pv = 1; D.pa = D.a + F; D.vis = 0; D.saindo = false; D.carga = 0; D.flash = 0; }
    }
    const natural = Math.atan2(c[n].y - c[n - 4].y, c[n].x - c[n - 4].x);   // a cabeça olha para a pérola quando está mirando; senão, para onde o corpo vai
    D.ang = virarPara(D.ang, D.mira ? Math.atan2(cy - h.y, cx - h.x) : natural, dt * 9);
    const e = suave(t / 0.5);                                    // a pérola vai da curva até o meio do círculo e flutua de leve
    D.pp = { x: D.pCap.x + (cx - D.pCap.x) * e, y: D.pCap.y + (cy - D.pCap.y) * e + Math.sin(tempo * 2) * 2 * e };
    return;
  }
  if (D.fase === "voo") {
    D.m += (1 - D.m) * Math.min(1, dt * 2.2); mult = D.m; D.pv = 1;
    D.vis = Math.min(1, D.vis + dt / 0.8);                       // a pérola reaparece aos poucos
    if (D.relogio >= C.voo) { D.fase = "caca"; D.relogio = 0; D.sub = 0; D.dardo = 0; }
  } else {                                                       // caça
    let pv = 1, mAlvo = 4.2;                                       // pv = velocidade da pérola (1 = normal)
    if (D.sub === 0) { mAlvo = 3.4; if (D.pa - D.a < 0.8) { D.sub = 1; D.dardo = 0.5; } }                  // acelera até chegar perto, sem encostar
    else if (D.sub === 1) { mAlvo = 2; pv = 3.4; D.dardo -= dt; if (D.dardo <= 0) D.sub = 2; }           // a pérola escapa num disparo
    D.pv += (pv - D.pv) * Math.min(1, dt * 5); mult = D.m += (mAlvo - D.m) * Math.min(1, dt * 2.8);          // velocidades mudam aos poucos
    D.pa = avancarNoOito(D.pa, vel * D.pv * dt);
  }
  D.a = avancarNoOito(D.a, vel * mult * dt); Object.assign(h, pontoDoOito(D.a));
  if (D.fase === "voo") D.pa = D.a + F;
  else if (D.pa - D.a <= 0.6 || D.relogio > C.cacaMax) {        // pegou: começa a se enrolar em volta do meio
    const c = D.corpo, n = c.length - 1, vx = c[n].x - c[n - 4].x, vy = c[n].y - c[n - 4].y;
    D.fase = "pegar"; D.relogio = 0; D.pCap = pontoDoOito(D.pa); D.dardo = 0; D.saindo = false; D.vis = 1;
    D.th = Math.atan2(h.y - cy, h.x - cx); D.rad = Math.hypot(h.x - cx, h.y - cy); D.r0 = D.rad;
    const ux = (h.x - h0x) / dt, uy = (h.y - h0y) / dt;   // a velocidade que ele já tinha vira velocidade do raio e do giro: sem tranco na entrada
    D.rv = ux * Math.cos(D.th) + uy * Math.sin(D.th); D.w = (-ux * Math.sin(D.th) + uy * Math.cos(D.th)) / Math.max(D.rad, 30);
    D.sgn = D.w >= 0 ? 1 : -1; D.w = Math.abs(D.w) * D.sgn;
    D.pp = { x: D.pCap.x, y: D.pCap.y }; D.ang = Math.atan2(vy, vx); D.mira = false; D.flash = 0;
  }
}
function desenharPerola() {                         // a pérola do Jade: na curva durante o voo e a caça; no meio do círculo quando ele se enrola
  const D = dragLobby, vis = D.vis;
  if (vis <= 0.01) return;
  const p = D.fase === "pegar" ? D.pp : pontoDoOito(D.pa), passo = 0.05 * (D.dardo > 0 ? 2.6 : 1);   // no disparo o rastro fica mais comprido
  const pulso = 0.5 + 0.5 * Math.sin(tempo * 4), carga = D.fase === "pegar" ? D.carga : 0;
  ctx.save(); ctx.globalAlpha = vis; ctx.globalCompositeOperation = "lighter";
  if (D.fase !== "pegar") for (let k = 8; k >= 1; k--) { const q = pontoDoOito(D.pa - k * passo); ctx.fillStyle = `rgba(150,255,220,${0.22 * (1 - k / 9)})`; ctx.beginPath(); ctx.arc(q.x, q.y, 5 * (1 - k / 11), 0, 7); ctx.fill(); }
  const fl = D.fase === "pegar" ? D.flash : 0;               // clarão curto no momento do bote
  brilhoRedondo(p.x, p.y, 20 + 5 * pulso + 42 * carga + 70 * fl, "170,255,225", Math.min(1, 0.6 + 0.3 * carga + 0.4 * fl));
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#eafff6"; ctx.beginPath(); ctx.arc(p.x, p.y, 5.5 + 2 * carga + 3 * fl, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(p.x - 1.8, p.y - 1.8, 1.8, 0, 7); ctx.fill();
  ctx.restore();
}
// Fogo: caçador. Ciclo ronda -> preparo -> bote -> baforada (duração de cada fase em segundos)
const CACA_FOGO = { ronda: 4.5, preparo: 1.2, bote: 0.9, baforada: 1.8 };
const virarPara = (de, ate, quanto) => de + Math.atan2(Math.sin(ate - de), Math.cos(ate - de)) * Math.min(1, quanto);   // gira o ângulo "de" na direção de "ate"
function cacarFogo(D, h, dt) {                      // cuida das fases paradas e do bote; devolve false na ronda (aí vale o passeio normal)
  const { centro, rx, ry } = LOBBY_ANDA;
  D.relogio += Math.min(dt, 0.1);
  if (D.relogio >= CACA_FOGO[D.fase]) {
    D.relogio = 0;
    if (D.fase === "ronda") {                       // escolhe onde vai cair o bote: do outro lado da área
      let a = Math.atan2((centro[1] - h.y) / ry, (centro[0] - h.x) / rx);
      if (Math.hypot(h.x - centro[0], h.y - centro[1]) < 25) a = D.ang;
      D.fase = "preparo"; D.de = { x: h.x, y: h.y }; D.ate = { x: centro[0] + Math.cos(a) * rx * 0.85, y: centro[1] + Math.sin(a) * ry * 0.85 };
    } else if (D.fase === "preparo") { D.fase = "bote"; D.de = { x: h.x, y: h.y };
      const dx = D.ate.x - h.x, dy = D.ate.y - h.y; D.meio = { x: h.x + dx / 2 - dy * 0.22, y: h.y + dy / 2 + dx * 0.22 };   // ponto que curva o bote
    }
    else if (D.fase === "bote") D.fase = "baforada";
    else { D.fase = "ronda"; D.alvo = null; }
  }
  const u = D.relogio / CACA_FOGO[D.fase];
  D.calor = D.fase === "preparo" ? u : D.fase === "ronda" ? Math.max(0, D.calor - dt) : 1;   // aquece o fundo
  if (D.fase === "ronda") return false;
  if (D.fase === "preparo") {
    const dx = D.ate.x - D.de.x, dy = D.ate.y - D.de.y;
    D.ang = virarPara(D.ang, Math.atan2(dy, dx) + 0.4, dt * 4);   // mira o começo do arco
    const recuo = 12 * Math.sin(u * Math.PI / 2), l = Math.hypot(dx, dy) || 1;   // puxa a cabeça para trás, como mola
    h.x = D.de.x - dx / l * recuo; h.y = D.de.y - dy / l * recuo;
  }
  else if (D.fase === "bote") {
    const e = u * u * (3 - 2 * u);                  // arranca, dispara e freia
    const v = 1 - e, x = v * v * D.de.x + 2 * v * e * D.meio.x + e * e * D.ate.x, y = v * v * D.de.y + 2 * v * e * D.meio.y + e * e * D.ate.y;
    D.ang = Math.atan2(v * (D.meio.y - D.de.y) + e * (D.ate.y - D.meio.y), v * (D.meio.x - D.de.x) + e * (D.ate.x - D.meio.x));   // olha para onde a curva vai
    h.x = x; h.y = y;
  } else D.ang = virarPara(D.ang, Math.atan2(centro[1] - h.y, centro[0] - h.x), dt * 4);     // vira para o meio da tela para soltar o fogo
  return true;
}
function desenharBaforada(x, y, ang) {              // jato de fogo saindo da boca, com um clarão suave
  const u = dragLobby.relogio / CACA_FOGO.baforada, forca = Math.max(0, Math.min(1, u * 5 - 0.6, (1 - u) * 3));   // espera a cabeça virar, acende e apaga aos poucos
  if (forca <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  brilhoRedondo(x + Math.cos(ang) * 50, y + Math.sin(ang) * 50, 150, "255,120,30", 0.22 * forca);
  for (let k = 0; k < 60; k++) {
    const c = tempo * 2.2 + sorteioFixo(k + 501), t = c - Math.floor(c), abre = (sorteioFixo(k + 601) - 0.5) * 0.6, d = t * 115;
    ctx.fillStyle = `rgba(255,${Math.round(220 - 170 * t)},${Math.round(90 - 80 * t)},${0.55 * (1 - t) * forca})`;
    ctx.beginPath(); ctx.arc(x + Math.cos(ang + abre) * d, y + Math.sin(ang + abre) * d, 3 + 10 * t, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function dormirDragao(D) {                          // trancado = adormecido: enrolado em espiral, parado, só respirando devagar (tudo o que é da caça da pérola fica desligado)
  const c = D.corpo, n = c.length - 1, [cx, cy] = LOBBY_ANDA.centro, b = 3.6, resp = 1 + 0.022 * Math.sin(tempo * 1.1);
  let th = 0, r = 8;
  for (let i = 0; i <= n; i++) {                    // cauda no miolo da espiral, cabeça na ponta de fora, apoiada nas voltas
    c[i].x = cx + Math.sin(tempo * 0.35) * 1.2 + Math.cos(th + 0.6) * r * resp; c[i].y = cy + 18 + Math.sin(tempo * 0.5) * 1.8 + Math.sin(th + 0.6) * r * 0.9 * resp;   // boia de leve na água
    th += PASSO_LOBBY / Math.hypot(r, b); r = 8 + b * th;
  }
  D.vis = 0; D.onda = null; D.respira = 0; D.carga = 0; D.fase = "voo"; D.relogio = 0; D.mira = false; D.m = 1; D.pv = 1;
}
// Branco: passeia devagar, majestoso, pelo meio da tela. De tempos em tempos ele RUGE: quase para, a juba se abre toda e um anel de luz atravessa a tela.
const CICLO_BRANCO = { primeiro: 3.5, calma: [8, 13], rugido: 3.4, vel: 0.85, velRugido: 0.12 };
function iniciarBranco() { iniciarDragaoLobby(); Object.assign(dragLobby, { id: "branco", fase: "ronda", relogio: 0, prox: CICLO_BRANCO.primeiro, juba: 0, vm: CICLO_BRANCO.vel, onda: null, ox: 0, oy: 0 }); }
function rugidoBranco(D, h, dt) {
  dt = Math.min(dt, 0.1); D.relogio += dt; const C = CICLO_BRANCO;
  D.vm += ((D.fase === "rugido" ? C.velRugido : C.vel) - D.vm) * Math.min(1, dt * 3);   // freia e acelera sem trancos
  if (D.fase === "ronda") { D.juba = 0; D.onda = null; if (D.relogio > D.prox) { D.fase = "rugido"; D.relogio = 0; D.ox = h.x; D.oy = h.y; } return; }
  const t = D.relogio, u = (t - 0.35) / (C.rugido - 0.35);
  D.juba = suave(Math.min(t / 0.5, (C.rugido - t) / 1.2));
  D.onda = u > 0 && u < 1 ? { x: D.ox, y: D.oy, r: u * 320, f: Math.sin(Math.PI * u) } : null;
  if (t >= C.rugido) { D.fase = "ronda"; D.relogio = 0; D.prox = C.calma[0] + Math.random() * (C.calma[1] - C.calma[0]); D.juba = 0; D.onda = null; }
}
function moverDragaoLobby(dt) {                     // o dragão escolhe um destino ao acaso, anda até ele (curvando aos poucos) e então escolhe outro
  const id = DRAGOES[dragaoSel].id;
  const dorme = !dragaoLiberado(dragaoSel);          // adormecido: o dragão ainda está trancado
  if (!dragLobby || dragLobby.id !== id || (dragLobby.adormecido && !dorme)) { if (id === "jade") iniciarVooJade(); else if (id === "branco") iniciarBranco(); else if (id === "pedra") iniciarPedra(); else iniciarDragaoLobby(); }   // trocou de dragão (ou ele acabou de acordar): recomeça a animação dele
  const D = dragLobby, { centro, rx, ry, vel, giroMax } = LOBBY_ANDA, c = D.corpo, n = c.length - 1, h = c[n];
  D.adormecido = dorme;
  if (D.adormecido) { dormirDragao(D); return; }
  if (id === "jade") {                              // voo em 8: a cabeça segue a curva
    cacarJade(D, h, dt);
  } else if (id === "pedra") {                      // ronda lenta e o Despertar da Montanha (js/lobby/dragao-pedra.js)
    moverPedra(D, h, dt);
  } else if (id === "branco" ? (rugidoBranco(D, h, dt), true) : !cacarFogo(D, h, dt)) {
  if (!D.alvo || Math.hypot(D.alvo.x - h.x, D.alvo.y - h.y) < 30) D.alvo = novoAlvoLobby(h);   // chegou perto: sorteia outro destino
  D.giro += -1.1 * D.giro * dt + (Math.random() - 0.5) * 2.2 * Math.sqrt(dt);                  // balanço aleatório pequeno, só para o andar não ficar certinho demais
  const ate = Math.atan2(D.alvo.y - h.y, D.alvo.x - h.x), dif = Math.atan2(Math.sin(ate - D.ang), Math.cos(ate - D.ang));   // quanto falta virar para olhar o destino
  D.ang += Math.max(-giroMax, Math.min(giroMax, dif * 2.5 + D.giro * 0.6)) * dt;
  const v = vel * (id === "branco" ? D.vm : 1) * (1 + 0.25 * Math.sin(tempo * 0.8));   // anda numa velocidade que varia de leve
  h.x += Math.cos(D.ang) * v * dt; h.y += Math.sin(D.ang) * v * dt;
  const ex = (h.x - centro[0]) / rx, ey = (h.y - centro[1]) / ry, d = ex * ex + ey * ey;
  if (d > 1.15) { const k = Math.sqrt(1.15 / d); h.x = centro[0] + (h.x - centro[0]) * k; h.y = centro[1] + (h.y - centro[1]) * k; }   // trava de segurança: a cabeça nunca sai da área
  }
  for (let i = n - 1; i >= 0; i--) {                // cada ponto é puxado para ficar a PASSO_LOBBY do ponto da frente
    const fx = c[i].x - c[i + 1].x, fy = c[i].y - c[i + 1].y, l = Math.hypot(fx, fy) || 1;
    c[i].x = c[i + 1].x + fx / l * PASSO_LOBBY; c[i].y = c[i + 1].y + fy / l * PASSO_LOBBY;
  }
}
const FAISCAS_LOBBY = [[70,200],[300,215],[48,300],[318,330],[120,372],[250,190],[208,372],[92,258]];   // posições das estrelinhas que piscam em volta do dragão
// Lobby 2.0: cor de detalhe do dragão escolhido (o Celestial usa o violeta, porque o "brilho" dele é branco)
const corDragao = () => { const K = DRAGOES[dragaoSel].cores; return K.destaque || K.violeta || K.brilho; };
const corAlfa = (hex, a) => { const n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; };   // "#rrggbb" + transparência -> "rgba(...)" (para brilhos e gradientes)
