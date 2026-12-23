// Caçador de Dragão · efeitos de cada arma (veneno, gelo, mina, feixe...)
// Dez Anéis: giram em volta do herói e o raio de giro abre e fecha, varrendo as voltas do dragão
function pulsoSolar(A, buff) {                   // Coroa de Anéis (Suprema): duas ondas douradas saem do herói e ferem tudo (3x o dano dos anéis)
  const d = 0.9 * (1 + 0.2 * nivDano) * (1 + evo(A, "dano")) * (1 + NIVEL_CARTA.dano * nivelCarta(A)) * buff * DANO_ARMAS * 3;
  for (let k = 0; k < 2; k++) ondasChoque.push({ r: 14, vel: 470, espera: k * 0.25, dano: d, acertou: new Set(), empurrou: false, emp: 10, A, big: k === 1 });
  som("furia"); tremor = Math.max(tremor, 5); clarao("255,208,100", 0.3, 0.3); faisca(CX, CY, "#ffd34a", 36, 300, 0.8, 2.6); textoSup("PULSO SOLAR", "#ffd34a");
}
function posAneis(atraso = 0) {                  // atraso: quanto tempo para trás (usado no rastro de luz)
  const T = anelT - atraso;
  const AN = ARMAS.find(a => a.orbita), N = 10 + evo(AN, "aneis"), R = (80 + 40 * Math.sin(T * 1.6)) * (1 + evo(AN, "raioAneis"));   // evoluções: mais anéis (aneis) e órbita maior (raioAneis)
  const an = Array.from({ length: N }, (_, k) => { const a = T * 3 + k * 2 * Math.PI / N; return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) }; });
  if (evo(AN, "coroa") > 0) { const R2 = 215 + 25 * Math.sin(T * 1.1); for (let k = 0; k < 10; k++) { const a = -T * 2.1 + k * Math.PI / 5; an.push({ x: CX + R2 * Math.cos(a), y: CY + R2 * Math.sin(a) }); } }   // Coroa de Anéis (Suprema): 2º círculo gira ao contrário, bem longe
  return an;
}

// ===== 6B. ARMAS NOVAS =====
// Bumerangue, Dardos Venenosos, Lança de Gelo, Flecha Dividida, Minas de Tinta, Buraco Negro, Nuvem Tóxica, Raio Solar, Onda de Choque, Fênix e Pincelada Divina.
// Os dados de cada uma ficam em ARMAS; aqui fica o comportamento. As chamadas: atirar() (disparo), armasNovas(dt) (efeitos que duram), desenharArmasNovas() (desenho).
const danoDe = (A, buff) => A.dano * (1 + 0.2 * nivDano) * (1 + evo(A, "dano")) * (1 + NIVEL_CARTA.dano * nivelCarta(A)) * buff * DANO_ARMAS;   // mesma conta de dano das outras armas
const COR_DOT = { veneno: "#8be04a", nuvem: "#b4e04a", fogo: "#ff9a3d", solar: "#fff0a6", buraco: "#c9a6ff", onda: "#ffe08a", pincel: "#ffe08a", tinta: "#ffe08a" };   // cor do número de dano de cada efeito contínuo
const dentroTela = (p, m = 10) => p.x > -m && p.x < W + m && p.y > -m && p.y < H + m;
function distSeg(px, py, ax, ay, bx, by) {          // distância de um ponto a um segmento de reta
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function balaBase(A, buff, x, y, ang, vel, vida) {  // um tiro completo (igual aos de atirar), usado pelas armas novas
  const f = (A.atravessa || 1) + furosExtra + evo(A, "furos");
  return { x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, vida, dano: danoDe(A, buff), explode: 0, furos: f, furos0: f, acertou: new Set(), rastro: [], giro: 0, idade: 0, larg: (A.larg || 3) + evo(A, "larg"), arma: A };
}

// Bumerangue: vai por "ida" segundos, limpa a lista de partes acertadas e volta até o herói: dá para acertar a mesma parte duas vezes
function tickBumerangue(b, dt) {
  if (b.furos0 === undefined) b.furos0 = b.furos;
  b.idade += dt;
  if (!b.volta && b.idade >= b.arma.ida) { b.volta = true; b.acertou.clear(); b.furos = b.furos0; faisca(b.x, b.y, "#e0a85c", 5, 90, 0.3, 1.6); }
  if (b.volta) {
    const dx = CX - b.x, dy = CY - b.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(b.vx, b.vy);
    b.vx = dx / d * v; b.vy = dy / d * v;
    if (d < 20) {
      if (b.ciclos > 0) {                          // Tormenta de Bumerangues (Suprema): chegou no herói e sai de novo, na direção da mira
        b.ciclos--; b.volta = false; b.idade = 0; b.acertou.clear(); b.furos = b.furos0; b.vida = b.arma.duracao;
        b.vx = Math.cos(mira) * v; b.vy = Math.sin(mira) * v; faisca(b.x, b.y, "#ffd34a", 6, 100, 0.3, 1.7);
      } else b.vida = 0;
    }
  }
}
// MARCAS nas partes do dragão: gelo (geloT), veneno (venT) e queimadura (queT). Quem aplica: Dardos (veneno), Lança de Gelo (gelo) e as evoluções com mVeneno, mGelo e mQueima.
// Quem aproveita: as evoluções com cVeneno, cGelo, cQueima (mais dano) e critM (mais crítico) contra partes marcadas.
const MARCA_GELO = 1.5, MARCA_QUEIMA = 3;          // quanto tempo (s) a marca de gelo e a de queimadura duram na parte
const marcada = p => p.venT > 0 || p.geloT > 0 || p.queT > 0;
const temEvo = k => meus.some(i => evo(ARMAS[i], k) > 0);   // alguma arma sua tem esse efeito de evolução?
const vizinhas = (p, n = 2) => { const r = [], o = partes[0].i; for (let j = Math.max(o, p.i - n); j <= Math.min(o + partes.length - 1, p.i + n); j++) if (j !== p.i && partes[j - o].viva) r.push(partes[j - o]); return r; };   // o = número da primeira parte da lista (no modo infinito as mortas do começo são podadas)   // partes vivas vizinhas no corpo (por posição na fila)
function bonusMarca(A, p) {                         // dano extra (fração) do tiro contra as marcas que a parte tem
  if (!marcada(p) || !EVO[A.nome].niveis) return 0;
  return (p.geloT > 0 ? evo(A, "cGelo") : 0) + (p.venT > 0 ? evo(A, "cVeneno") : 0) + (p.queT > 0 ? evo(A, "cQueima") : 0);
}
// EFEITOS POR ARMA: cada parte guarda o veneno (p.ven) e a queimadura (p.que) separados por arma: { "nome da arma": { t: tempo restante, dps, ac } }.
// Cada arma causa o próprio dano e leva o crédito no painel. p.venT e p.queT guardam o MAIOR tempo restante (para as checagens rápidas "tem veneno / queimadura").
const REDUCAO_SOMA = 1;   // dano dos efeitos do mesmo tipo que chegam depois do primeiro (1 = sem redução; 0.5 = metade até o primeiro acabar)
function marcarEfeito(p, tipo, dono, dur, dps) {     // tipo: "ven" (veneno) ou "que" (queimadura); a mesma arma aplicando de novo só renova o efeito dela
  const m = p[tipo] || (p[tipo] = {});
  const e = m[dono] || (m[dono] = { t: 0, dps: 0, ac: 0 });
  e.t = Math.max(e.t, dur); e.dps = Math.max(e.dps, dps);
  p[tipo + "T"] = Math.max(p[tipo + "T"] || 0, e.t);
}
function efeitoForte(p, tipo) {                      // o efeito de maior dano por segundo na parte (dono e dps)
  let dono = "Outros", dps = 0;
  const m = p[tipo]; if (m) for (const k in m) if (m[k].dps > dps) { dps = m[k].dps; dono = k; }
  return { dono, dps };
}
function tickEfeitos(p, tipo, dt, modo) {            // roda a cada quadro: conta o tempo e fere a cada 0,5 s, creditando cada arma
  const m = p[tipo]; if (!m) return;
  let maior = 0;
  for (const k in m) { const e = m[k]; e.t -= dt; e.ac += dt; if (e.t > maior) maior = e.t; }
  p[tipo + "T"] = maior;
  let primeiro = true;
  for (const k in m) {
    const e = m[k];
    if (e.ac >= 0.5) { e.ac -= 0.5; ferir(p, e.dps * 0.5 * (primeiro ? 1 : REDUCAO_SOMA), false, modo, k); if (!p.viva) return; }
    primeiro = false;
  }
  for (const k in m) if (m[k].t <= 0) delete m[k];
}
function contagiar(p) {                             // Epidemia (Dardos, nível 3): o veneno de uma parte que morreu passa para as vizinhas (cada arma passa o próprio veneno)
  const m = p.ven; if (!m) return;
  for (const q of vizinhas(p)) {
    for (const k in m) if (m[k].t > 0) marcarEfeito(q, "ven", k, Math.min(m[k].t, 3) + 1, m[k].dps);
    faisca(q.x, q.y, "#8be04a", 3, 60, 0.3, 1.5);
  }
}
// Efeitos extras de um acerto: veneno (Dardos e evoluções), gelo (Lança de Gelo e evoluções), queimadura, divisão (Flecha Dividida), recuo (Lança) e gelo em área (Nevasca)
function efeitoAcerto(b, p) {
  const A = b.arma;
  if ((A.veneno || evo(A, "mVeneno") > 0) && p.viva) {
    marcarEfeito(p, "ven", A.nome, (A.veneno ? A.veneno.dur : 3) * (1 + evo(A, "venenoDur")), b.dano * (A.veneno ? A.veneno.mult : 2) * (1 + evo(A, "venenoDps")));
  }
  if (A.queima && p.viva) marcarEfeito(p, "que", A.nome, MARCA_QUEIMA, b.dano * 1.5 * A.queima);   // armas do Sol: o próprio tiro incendeia (A.queima = fração da queimadura padrão)
  if (evo(A, "mQueima") > 0 && p.viva) marcarEfeito(p, "que", A.nome, MARCA_QUEIMA, b.dano * 1.5);
  if (evo(A, "mGelo") > 0 && p.viva) { p.geloT = MARCA_GELO; faisca(p.x, p.y, "#bfeaff", 3, 70, 0.3, 1.5); }   // marca de gelo sem lentidão (Bumerangue Gélido)
  if (evo(A, "recua") > 0) cabeca = Math.max(CAB_MIN, cabeca - evo(A, "recua"));                                  // Lança (nível 2): cada parte furada empurra o dragão
  if (evo(A, "respinga") > 0 && !b.filha && balas.length < 300) {   // Dilúvio de Tinta (Suprema): cada gota que acerta espirra gotinhas em volta (com 45% do dano; as gotinhas não espirram de novo)
    const n = evo(A, "respinga"), a0 = Math.atan2(b.vy, b.vx), v = Math.hypot(b.vx, b.vy);
    for (let k = 0; k < n; k++) {
      const c = balaBase(A, 1, p.x, p.y, a0 + (k - (n - 1) / 2) * 1.3 + (Math.random() - 0.5) * 0.6, v * 0.8, 0.9);
      c.dano = b.dano * 0.45; c.furos = c.furos0 = 1; c.filha = 1; c.acertou.add(p.i); balas.push(c);
    }
    faisca(p.x, p.y, "#ffd34a", 4, 90, 0.3, 1.6);
  }
  if (evo(A, "almas") > 0 && p.viva) {   // Legião Espectral (Suprema): congela a parte e as vizinhas; a que morrer congelada se estilhaça
    p.geloT = MARCA_GELO; marcarEstilhaco(p, b.dano * 0.9, A.nome);
    for (const q of vizinhas(p, 2 + evo(A, "geloRaio"))) { q.geloT = MARCA_GELO; marcarEstilhaco(q, b.dano * 0.5, A.nome); }
    faisca(p.x, p.y, "#bfeaff", 3, 70, 0.3, 1.5);
  }
  if (A.gelo) {
    lentoT = Math.max(lentoT, A.gelo * (1 + evo(A, "gelo"))); p.geloT = MARCA_GELO; faisca(p.x, p.y, "#bfeaff", 3, 70, 0.3, 1.5);
    if (evo(A, "geloArea") > 0) for (const q of vizinhas(p, 2 + evo(A, "geloRaio"))) { q.geloT = MARCA_GELO; if (evo(A, "estilhaco") > 0) marcarEstilhaco(q, b.dano * 0.5, A.nome); }   // Nevasca: congela as vizinhas (na Era Glacial, mais vizinhas)
    if (evo(A, "estilhaco") > 0) marcarEstilhaco(p, b.dano * 0.9, A.nome);   // Era Glacial (Suprema): a parte congelada guarda o dano do estilhaço
  }
  if (A.divide && (!b.filha || (b.filha === 1 && evo(A, "rec") > 0))) {   // ao furar a primeira parte, vira 3 flechas em leque (cada uma com 60% do dano); na Chuva Infinita as filhas (filha = 1) também se dividem em netas (filha = 2)
    const neta = !!b.filha, n = neta ? 3 : 3 + evo(A, "filhas"), ang = Math.atan2(b.vy, b.vx), v = Math.hypot(b.vx, b.vy);
    for (let k = 0; k < n; k++) {
      const c = balaBase(A, 1, p.x, p.y, ang + (k - (n - 1) / 2) * 0.4, v, 1.6);
      c.dano = b.dano * (neta ? 0.55 : 0.6 + evo(A, "filhaDano")); c.furos = c.furos0 = (neta ? 1 : 2) + furosExtra; c.filha = neta ? 2 : 1; c.acertou.add(p.i); balas.push(c);
    }
    faisca(p.x, p.y, "#4aa3ff", 8, 120, 0.3, 1.6); b.vida = 0;
  }
}
// Buraco Negro e Nuvem Tóxica: o disparo voa uns instantes na direção da mira e então "pousa" (vira o buraco ou a nuvem)
function lancarLob(A, buff) {
  for (let k = 0; k < A.n + evo(A, "n"); k++) {   // evolução "n": projéteis extras por disparo
    const ang = mira + (Math.random() - 0.5) * (A.lob === "nuvem" ? 0.5 : 0.15);
    const b = balaBase(A, buff, CX + Math.cos(ang) * 28, CY + Math.sin(ang) * 28, ang, A.vel * buff, A.voo * (0.8 + Math.random() * 0.4));
    b.lob = A.lob; balas.push(b);
  }
}
function pousarLob(b) {
  const A = b.arma;
  if (A.lob === "buraco") {
    if (buracos.length < 3 + (evo(A, "eco") > 0 ? 2 : 0)) buracos.push({ x: b.x, y: b.y, t: 0, dur: A.duracao, dano: b.dano, dono: A.nome, R: 100 * (1 + evo(A, "puxa")), r: A.explode * (1 + evo(A, "area")), tick: 0.35, eco: evo(A, "eco") > 0 });
    som("aviso");
  } else {
    nuvens.push({ x: b.x, y: b.y, t: A.duracao, t0: A.duracao, r: A.raio * (1 + evo(A, "area")), dano: b.dano, dono: A.nome, tick: 0.2, seed: Math.random() * 10, ven: evo(A, "toxina") > 0 });
    if (nuvens.length > 7) nuvens.shift();
  }
  faisca(b.x, b.y, A.lob === "buraco" ? "#c9a6ff" : "#a8e04a", 8, 80, 0.4, 2);
}
// Minas de Tinta: escolhe pontos do caminho que o dragão AINDA vai percorrer (à frente da cabeça) e planta uma mina em cada; explode quando uma parte chega perto
function plantarMinas(A, buff) {
  const n = A.n + evo(A, "n"), d = danoDe(A, buff);
  for (let k = 0; k < n; k++) {
    for (let tent = 0; tent < 12; tent++) {
      const q = pontoNoCaminho(Math.min(TOTAL, cabeca + 20 + Math.random() * 380));
      if (q.x < 14 || q.x > W - 14 || q.y < 60 || q.y > H - 70 || Math.hypot(q.x - CX, q.y - CY) < 50) continue;
      minas.push({ x: q.x, y: q.y, t: 0, vida: 40, dano: d, r: A.explode * (1 + evo(A, "explode")), queima: evo(A, "mQueima") > 0, dono: A.nome, cacho: evo(A, "cacho") });
      faisca(q.x, q.y, "#e8b23a", 4, 60, 0.3, 1.6); break;
    }
  }
  while (minas.length > 12 + (evo(A, "cacho") > 0 ? 6 : 0)) minas.shift();
}
// Raio Solar: feixe contínuo na direção da mira; fere todas as partes que ele cruza a cada 0,15 s
const angFeixes = A => evo(A, "feixes") > 0 ? [0, -0.32, 0.32] : [0];   // ângulos dos feixes em relação à mira (Coroa Solar tem 3)
function raioSolar(A, buff, dt, i) {
  recargas[i] = (recargas[i] || 0) - dt; if (recargas[i] > 0) return;
  recargas[i] = 0.15 * Math.pow(0.92, nivCad) * cadEvo(A) / buff;
  const x0 = CX + Math.cos(mira) * 28, y0 = CY + Math.sin(mira) * 28, d = danoDe(A, buff);
  for (const p of partes) {
    if (!p.viva || !dentroTela(p)) continue;
    for (const off of angFeixes(A)) {   // Coroa Solar (Suprema): 3 feixes em leque; os outros têm só 1
      const c = Math.cos(mira + off), s = Math.sin(mira + off), dx = p.x - x0, dy = p.y - y0, t = dx * c + dy * s;
      if (t < 0 || t > 560) continue;
      if (Math.abs(-dx * s + dy * c) < raio(p) + A.larg + evo(A, "larg")) {
        ferir(p, d * (1 + bonusMarca(A, p)), false, "solar", A); faisca(p.x, p.y, "#ffe27a", 1, 60, 0.2, 1.5);
        if (evo(A, "mQueima") > 0 && p.viva) marcarEfeito(p, "que", A.nome, MARCA_QUEIMA, d * 1.5);   // Calor Abrasador: o feixe incendeia
        break;   // cada parte leva 1 acerto por pulso, mesmo se dois feixes a cruzarem
      }
    }
  }
}
// Onda de Choque: anel que cresce a partir do herói; fere cada parte uma vez, joga a parte para fora e empurra o dragão para trás
function lancarOnda(A, buff) {
  const N = 1 + evo(A, "ondas"), emp = A.empurra * (1 + evo(A, "empurra"));   // Cataclismo (Suprema): 3 ondas em sequência, a última maior; recuo do dragão dobrado
  for (let k = 0; k < N; k++) { const big = N > 1 && k === N - 1; ondasChoque.push({ r: 14, vel: A.vel * (1 + 0.2 * k), espera: k * 0.22, dano: danoDe(A, buff) * (big ? 1.5 : 1), acertou: new Set(), empurrou: false, emp, A, big }); }
  som("pincelada"); tremor = Math.max(tremor, N > 1 ? 4 : 2.5); if (N > 1) clarao("255,224,140", 0.18, 0.2);
}
// Fênix: voa em espiral para fora do herói e deixa um rastro de fogo (que também queima)
function lancarFenix(A, buff) {
  const n = A.n + evo(A, "n"), d = danoDe(A, buff);
  const ren = evo(A, "renasce") > 0;                 // Renascimento Eterno (Suprema): explode no fim do voo, renasce uma vez e o rastro dura o dobro
  for (let k = 0; k < n; k++) fenixes.push({ t: 0, dur: A.duracao, ang: mira + k * Math.PI * 2 / n, r: 22, x: CX, y: CY, dano: d, dono: A.nome, trilha: [], acc: 0, renasce: ren, tt: ren ? 3 : 1.5 });
  som("aviso");
}
// Pincelada Divina: um traço curvo enorme, perpendicular à mira, que cruza a tela; ele aparece em 0,18 s e fere tudo que está embaixo dele
function lancarPincelada(A, buff) {
  const dist = 60 + Math.random() * 120, mx = CX + Math.cos(mira) * dist, my = CY + Math.sin(mira) * dist, cruz = evo(A, "cruz") > 0, fica = evo(A, "fica");   // Obra Divina (Suprema): pincelada em X e tinta que fica na tela
  const curva0 = (Math.random() < 0.5 ? 1 : -1) * (40 + Math.random() * 50);
  for (const m0 of cruz ? [mira, mira + Math.PI / 2] : [mira]) {
    const c = Math.cos(m0), s = Math.sin(m0), px = -s, py = c, L = 340, curva = m0 === mira ? curva0 : -curva0;
    const x0 = mx - px * L, y0 = my - py * L, x1 = mx + px * L, y1 = my + py * L, qx = mx + c * curva * 2, qy = my + s * curva * 2, pts = [];
    for (let k = 0; k <= 28; k++) { const u = k / 28, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, e = u * u; pts.push({ x: a * x0 + b * qx + e * x1, y: a * y0 + b * qy + e * y1 }); }
    pinceladas.push({ pts, t: 0, dur: 0.9 + fica, fica, larg: A.larg, dano: danoDe(A, buff), dono: A.nome, feito: false });
  }
  som("pincelada"); if (cruz) clarao("255,224,140", 0.14, 0.18);
}
