// Caçador de Dragão · Selos de Runa: o poder do Dragão de Pedra
// Ele para e as runas acendem da cauda até a cabeça. Enquanto isso, algumas partes ganham um selo: quem quebrar todas a tempo racha o dragão (dano extra);
// se sobrar algum selo, ele vira pedra (quase não leva dano) e avança. Os números ficam em "selos", em js/dados/dragoes.js.

// est: 0 nada, 1 selos acendendo, 2 virou pedra, 3 rachado. partes = partes com selo; pele = quanto o corpo já endureceu (0 a 1); reage e giro = anel da cabeça; tEst = duração da fase atual
function novoSelo() { const Z = DRAGOES[dragaoSel].selos; return { est: 0, t: 0, tEst: 1, prox: Z ? Z.primeiro : 30, partes: [], quebrados: 0, dist: 0, lim: 0, pele: 0, reage: 0, giro: 0 }; }

// Partes que podem ganhar selo: visíveis, sem baú, longe dos botões e do aviso (medidas da tela 360x640, iguais em todo aparelho) e com a linha de tiro livre (nenhuma outra parte entre ela e o herói)
function partesParaSelo() {
  const vis = partes.filter(p => p.viva && dentroTela(p));
  return vis.filter(p => !p.cab && p.rank > 3 && p.tipo === "normal" && p.x > 14 && p.x < W - 14 && p.y > 50 && p.y < H - 66 && !(p.y < 140 && p.x > 58 && p.x < 302) && Math.hypot(p.x - 320, p.y - 550) > 60
    && !vis.some(q => Math.abs(q.rank - p.rank) > 2 && Math.hypot(q.x - CX, q.y - CY) < Math.hypot(p.x - CX, p.y - CY) && distSeg(q.x, q.y, CX, CY, p.x, p.y) < raio(q) + 4));
}
function escolherSelos(n) {                         // sorteia a primeira e pega as outras o mais longe possível em ângulo: o jogador precisa girar a mira
  const ang = p => Math.atan2(p.y - CY, p.x - CX), longe = (p, q) => Math.abs(Math.atan2(Math.sin(ang(p) - ang(q)), Math.cos(ang(p) - ang(q))));
  const livres = partesParaSelo(), sel = [];
  if (livres.length) sel.push(livres[Math.floor(Math.random() * livres.length)]);
  while (sel.length && sel.length < n) {
    let melhor = null, m = 0.35;                    // separação mínima entre dois selos (rad)
    for (const p of livres) { const d = Math.min(...sel.map(q => longe(p, q))); if (d > m) { m = d; melhor = p; } }
    if (!melhor) break;
    sel.push(melhor);
  }
  return sel;
}
function faseDoSelo(est, t) { selo.est = est; selo.t = selo.tEst = t; }
function racharPedra(t, txt) {
  selo.partes = []; faseDoSelo(3, t); som("explosao"); tremor = Math.max(tremor, 3);
  for (const q of partes) if (q.viva && q.i % 3 === 0 && dentroTela(q, 0)) faisca(q.x, q.y, "#e6e1d0", 3, 130, 0.55, 2.1);   // lascas pelo corpo
  if (txt) textos.push({ x: CX, y: 150, txt, t: 1.2, grande: false, crit: false, cor: "#bdeeff" });
}
function atualizarSelos(Z, dt) {
  const perto = (de, ate, q) => de + (ate - de) * (1 - Math.exp(-dt * q));
  selo.pele = perto(selo.pele, selo.est === 2 ? 1 : 0, 9); selo.reage = perto(selo.reage, selo.est === 1 || selo.est === 2 ? 1 : 0, 3); selo.giro += dt * (0.3 + 1.6 * selo.reage);
  if (selo.est === 0) {
    selo.prox -= dt;
    if (selo.prox > 0 || compVisivel <= 150 || congelado > 0) return;
    selo.partes = escolherSelos(Z.qtd[dificSel]);
    if (!selo.partes.length) { selo.prox = 1; return; }                          // nenhuma parte com a mira livre agora: tenta de novo daqui a pouco
    for (const p of selo.partes) p.vida = Math.min(p.vida, p.max * Z.vida);
    selo.quebrados = 0; faseDoSelo(1, Z.carga); som("aviso"); return;
  }
  selo.t -= dt;
  if (selo.est < 3 && congelado > 0) { racharPedra(Z.racha * 0.6, "Runas interrompidas!"); return; }   // a habilidade do herói quebra o poder
  if (selo.est === 1) {
    for (const p of selo.partes) if (!p.viva) { selo.quebrados++; som("critico"); faisca(p.x, p.y, "#8fe6ff", 18, 190, 0.6, 2.4); efeitos.push({ x: p.x, y: p.y, r: 24, t: 0.3, est: "gelo" }); }
    selo.partes = selo.partes.filter(p => p.viva);
    if (!selo.partes.length) racharPedra(Z.racha);
    else if (selo.t <= 0) {                                                      // sobrou selo: vira pedra; cada selo quebrado encurta o tempo
      faseDoSelo(2, Z.pedra * selo.partes.length / (selo.partes.length + selo.quebrados)); selo.partes = []; selo.dist = 0; selo.lim = compVisivel * Z.frac; som("furia"); tremor = Math.max(tremor, 4);
    }
  } else if (selo.t <= 0) {
    faseDoSelo(0, 1); selo.prox = (Z.intervalo[0] + Math.random() * (Z.intervalo[1] - Z.intervalo[0])) * (1 + SPRINT.inicio.extra * Math.max(0, 1 - tempo / SPRINT.inicio.duracao)) * apInt();
  }
}
// Velocidade em cada fase (null = o ritmo normal): parado acendendo, rápido como pedra, quase parado rachado
const velDosSelos = Z => selo.est === 1 ? 0 : selo.est === 2 ? 1 + (Z.vel - 1) * D().sprint * apSprint() : selo.est === 3 ? 0.12 : null;
