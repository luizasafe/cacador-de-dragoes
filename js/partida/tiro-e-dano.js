// Caçador de Dragão · tiro, dano e baús

// ===== 6. TIRO, DANO E CARTAS =====
function atirar(A, buff) {   // buff = 1.2 na arma principal (+20% em tudo)
  if (A.tempestade) { trovoada(A, buff); return; }          // Ira de Zeus não dispara tiros
  if (A.onda) { lancarOnda(A, buff); return; }
  if (A.fenix) { lancarFenix(A, buff); return; }
  if (A.pincel) { lancarPincelada(A, buff); return; }
  if (A.mina) { plantarMinas(A, buff); return; }
  if (A.lob) { lancarLob(A, buff); return; }
  const abre = evo(A, "n") > 0 ? Math.max(A.abre, 0.1) : A.abre;   // tiros extras de uma evolução abrem um leque mínimo (senão ficariam um em cima do outro)
  const cNova = evo(A, "nova"), cColosso = evo(A, "colosso"), cRei = evo(A, "rei"), cBaf = evo(A, "baforada"), nT = (cNova > 0 || cColosso > 0 || cRei > 0 || cBaf > 0) ? (contTiros[A.nome] = (contTiros[A.nome] || 0) + 1) : 0;   // conta os disparos (Forma Suprema das Adagas e da Lança)
  const rei = cRei > 0 && nT % cRei === 0, colosso = cColosso > 0 && nT % cColosso === 0, quica = evo(A, "quica") > 0, guia = evo(A, "guia") > 0, ciclos = evo(A, "ciclos");
  for (let k = 0; k < A.n + evo(A, "n"); k++) {
    const ang = mira + (Math.random() - 0.5) * abre;
    const b = { x: CX + Math.cos(ang) * 28, y: CY + Math.sin(ang) * 28, vx: Math.cos(ang) * A.vel * buff, vy: Math.sin(ang) * A.vel * buff,
                vida: quica ? 2.2 : guia ? 2.5 : (A.duracao || 99), dano: A.dano * (1 + 0.2 * nivDano) * (1 + evo(A, "dano")) * (1 + NIVEL_CARTA.dano * nivelCarta(A)) * buff * DANO_ARMAS, explode: (A.explode || 0) * (1 + evo(A, "explode")) * buff, furos: (A.atravessa || 1) + furosExtra + evo(A, "furos"), acertou: new Set(), rastro: [], giro: 0, idade: 0, larg: (A.larg || 3) + evo(A, "larg"), arma: A };   // idade: o Bumerangue precisa dela para voltar (sem ela virava NaN e ele nunca retornava)
    if (colosso) { b.dano *= 4; b.larg = 12; b.furos = 99; }
    if (rei && k === 0) { b.dano *= 3; b.explode *= 2.2; b.larg = 12; b.rei = true; }   // Meteoro Rei (Apocalipse de Fogo)   // Lança Celeste: o COLOSSO fura o dragão inteiro
    b.furos0 = b.furos;                                         // guarda os furos iniciais (Traço Eterno recupera a cada rebatida)
    if (quica) b.quica = true;                                  // Avalanche e Traço Eterno: o tiro rebate nas bordas
    if (guia) b.guia = true;                                    // Besta Fantasma: o virote persegue o dragão
    if (ciclos > 0) { b.ciclos = ciclos; b.furos = 99; }        // Tormenta de Bumerangues: atravessa tudo e faz viagens extras de ida e volta
    balas.push(b);
    faisca(CX + Math.cos(ang) * 28, CY + Math.sin(ang) * 28, corDe(A), 1, 70, 0.18, 1.4);   // faísca na ponta do pincel
  }
  if (colosso) { efeitos.push({ x: CX, y: CY, r: 46, t: 0.3, est: "supremo" }); som("pincelada"); tremor = Math.max(tremor, 2.5); clarao("255,220,120", 0.18, 0.18); }
  if (rei) { textoSup("METEORO REI", "#ff9a3d"); clarao("255,150,60", 0.15, 0.2); }
  if (cBaf > 0 && nT % cBaf === 0) baforada(A, buff);
  if (cNova > 0 && nT % cNova === 0) novaLaminas(A, buff);   // Mil Lâminas
}
// Hálito do Dragão Ancião (Sopro de Dragão, Forma Suprema): a cada N sopros, 36 chamas saem do herói em todas as direções
function baforada(A, buff) {
  const n = 36, off = Math.random() * 6.283;
  for (let k = 0; k < n; k++) balas.push(balaBase(A, buff, CX, CY, off + k * 6.283 / n, A.vel * 1.1 * buff, 0.8));
  efeitos.push({ x: CX, y: CY, r: 90, t: 0.35 }); efeitos.push({ x: CX, y: CY, r: 150, t: 0.3 });
  som("furia"); tremor = Math.max(tremor, 4); clarao("255,120,40", 0.28, 0.25); faisca(CX, CY, "#ff7a1a", 40, 300, 0.7, 2.6); faisca(CX, CY, "#ffd34a", 20, 200, 0.6, 2); textoSup("BAFORADA", "#ff9a3d");
}
// Ira de Zeus: a cada disparo, n raios caem do alto da tela sobre partes vivas que estão visíveis (sem precisar mirar); as vizinhas levam metade do dano
function trovoada(A, buff) {
  const vis = partes.filter(p => p.viva && p.x > 8 && p.x < W - 8 && p.y > 8 && p.y < H - 8);
  if (!vis.length) return;
  const d = A.dano * (1 + 0.2 * nivDano) * (1 + evo(A, "dano")) * (1 + NIVEL_CARTA.dano * nivelCarta(A)) * buff * DANO_ARMAS;
  som("explosao"); tremor = Math.max(tremor, 1.8);
  const cadeia = evo(A, "cadeia"), cJulga = evo(A, "julga"), nT = cJulga > 0 ? (contTiros[A.nome] = (contTiros[A.nome] || 0) + 1) : 0;
  for (let k = 0; k < A.n + evo(A, "n"); k++) {
    const alvo = vis[Math.floor(Math.random() * vis.length)];
    for (const q of partes) if (q.viva && q !== alvo && Math.hypot(q.x - alvo.x, q.y - alvo.y) < 24) ferir(q, d * 0.5, false, undefined, A);
    ferir(alvo, d, false, undefined, A);
    efeitos.push({ zeus: true, x: alvo.x, y: alvo.y, dx: (Math.random() - 0.5) * 70, seed: Math.random() * 100, t: 0.35 });
    faisca(alvo.x, alvo.y, "#dff3ff", 8, 130, 0.35, 2);
    if (cadeia > 0) {                                      // Julgamento de Zeus (Suprema): o raio salta para as partes mais próximas (60% do dano em cada salto)
      let ult = alvo; const usados = new Set([alvo]);
      for (let c = 0; c < cadeia; c++) {
        let prox = null, m = 130;
        for (const q of vis) if (q.viva && !usados.has(q)) { const dd = Math.hypot(q.x - ult.x, q.y - ult.y); if (dd < m) { m = dd; prox = q; } }
        if (!prox) break;
        usados.add(prox); ferir(prox, d * 0.6, false, "solar", A, "corrente");
        efeitos.push({ arco: true, x0: ult.x, y0: ult.y, x1: prox.x, y1: prox.y, x: prox.x, y: prox.y, r: 0, seed: Math.random() * 100, t: 0.3 });
        faisca(prox.x, prox.y, "#dff3ff", 5, 110, 0.3, 1.8); ult = prox;
      }
    }
  }
  if (cJulga > 0 && nT % cJulga === 0) {                   // JULGAMENTO: clarão divino que fere todas as partes visíveis
    for (const q of partes) if (q.viva && q.x > 8 && q.x < W - 8 && q.y > 8 && q.y < H - 8) { ferir(q, d * 1.2, false, "solar", A, "julgamento"); faisca(q.x, q.y, "#dff3ff", 3, 120, 0.4, 1.8); }
    clarao("200,225,255", 0.55, 0.4); tremor = Math.max(tremor, 9); som("furia"); textoSup("JULGAMENTO", "#bfe0ff");
  }
}
// Espíritos Caçadores: o tiro vira, aos poucos (até 5 rad/s), na direção da parte viva mais próxima que aparece na tela
function guiar(b, dt) {
  let alvo = null, menor = Infinity;
  for (const p of partes) {
    if (!p.viva || b.acertou.has(p.i) || p.x < 0 || p.x > W || p.y < 0 || p.y > H) continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < menor) { menor = d; alvo = p; }
  }
  if (!alvo) return;
  const vel = Math.hypot(b.vx, b.vy), ang = Math.atan2(b.vy, b.vx);
  let dif = Math.atan2(alvo.y - b.y, alvo.x - b.x) - ang; dif = Math.atan2(Math.sin(dif), Math.cos(dif));   // diferença de ângulo, entre -PI e PI
  const novo = ang + Math.max(-5 * dt, Math.min(5 * dt, dif));
  b.vx = Math.cos(novo) * vel; b.vy = Math.sin(novo) * vel;
}
// Chakram de Hélios: ao tocar a borda da tela, rebate; a lista de partes já acertadas é limpa, então ele pode cortar as mesmas partes de novo
function quicar(b) {
  const m = 10; let bateu = false;
  if ((b.x < m && b.vx < 0) || (b.x > W - m && b.vx > 0)) { b.vx = -b.vx; bateu = true; }
  if ((b.y < m && b.vy < 0) || (b.y > H - m && b.vy > 0)) { b.vy = -b.vy; bateu = true; }
  if (bateu) { b.acertou.clear(); if (b.furos0 !== undefined && evo(b.arma, "renova") > 0) b.furos = b.furos0; faisca(b.x, b.y, "#ffd35a", 6, 110, 0.3, 1.6); }   // Traço Eterno (Suprema): a cada rebatida recupera os furos e corta tudo de novo
}
function bonusVuln() { return rug.est === 3 ? DRAGOES[dragaoSel].rugido.bonus : mer.est === 3 ? DRAGOES[dragaoSel].mergulho.bonus : selo.est === 3 ? DRAGOES[dragaoSel].selos.bonus : 1; }   // dano extra enquanto o dragão está exausto (Rugido), ofegante (Mergulho) ou rachado (Selos de Runa)
function ferir(p, d, crit, modo, arma, rotulo) {   // rotulo (opcional) = nome do efeito no painel de dano (sem ele vem do modo; sem modo é "direto")
    // modo (opcional) = dano contínuo/em área: sem som e com número colorido (veja COR_DOT na seção 6B)
  if (mer.est === 2) { if (!modo && Math.random() < 0.35) faisca(p.x, p.y, "#9fe8ef", 2, 50, 0.3, 1.6); return; }   // Mergulho: submerso, nada o atinge
  if (selo.est === 2) { d *= DRAGOES[dragaoSel].selos.defesa; if (!modo && Math.random() < 0.5) faisca(p.x, p.y, "#d8d3c1", 2, 110, 0.3, 1.5); }   // Dragão de Pedra endurecido: pouco dano passa, e saltam lascas
  if (!modo) som(crit ? "critico" : "acerto");
  p.flash = modo ? 0.05 : 0.1; maiorDano = Math.max(maiorDano, d * NUM);   // a parte pisca ao ser atingida
  if (textos.length < 40 && (!modo || (textos.length < 26 && Math.random() < 0.4))) textos.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y - 8, txt: fmt(d * NUM), t: crit ? 0.95 : 0.7, grande: d * NUM >= 500, crit, cor: modo ? COR_DOT[modo] : undefined });   // número de dano que sobe e some
  if (crit) partidaEst.crit++;
  const dono = arma ? (arma.nome || arma) : "Outros";                       // quem bateu (sem etiqueta = "Outros")
  danoArmas[dono] = (danoArmas[dono] || 0) + d * NUM;             // soma o mesmo número que sobe na tela
  const rot = rotulo || ROTULO_DANO[modo] || "direto", de = danoEfeitos[dono] || (danoEfeitos[dono] = {});
  de[rot] = (de[rot] || 0) + d * NUM;                              // e separa por efeito
  p.vida -= d / fatorVida() * bonusVuln();   // quanto mais partes mortas, mais dano é preciso (vida efetiva maior)
  if (p.vida <= 0 && p.viva) {
    p.viva = false; mortes++; pontuacao += 100 * VELS[velIdx]; pontBase += 100;
    respingo(p.x, p.y); som("morte"); tremor = Math.max(tremor, 1.6);   // respingo de tinta, som e tremida leve
    cabeca = Math.max(CAB_MIN, cabeca - SP * recuo);   // cada parte destruída empurra o dragão para trás
    if (p.venT > 0 && temEvo("contagio")) contagiar(p);   // Dardos (nível 3): o veneno salta para as vizinhas
    if (p.venT > 0 && temEvo("peste")) { const forte = efeitoForte(p, "ven"); nuvens.push({ x: p.x, y: p.y, t: 4, t0: 4, r: 46, dano: forte.dps * 0.35, dono: forte.dono, tick: 0.2, seed: Math.random() * 10 }); if (nuvens.length > 9) nuvens.shift(); }   // Praga Negra (Suprema): nuvem tóxica onde a parte envenenada morreu
    if (p.geloT > 0 && p.estD) estilhacar(p);              // Era Glacial (Suprema): a parte congelada se estilhaça
    if (p.tipo !== "normal") premios.push({ x: p.x, y: p.y, tipo: p.tipo, v: 60 });
  }
}
function explodir(x, y, r, d, est, arma) {   // arma (opcional) = quem causou a explosão (objeto da arma ou nome), para o painel de dano
    // est (opcional): "tinta" (minas) ou "buraco": explosão colorida e sem um som por parte
  som("explosao"); tremor = Math.max(tremor, 3); faisca(x, y, est === "buraco" ? "#c9a6ff" : est === "tinta" ? "#e8b23a" : est === "gelo" ? "#bfeaff" : est === "supremo" ? "#ffd34a" : "#ffb347", 16, 170, 0.5, 2.2);
  efeitos.push({ x, y, r, t: 0.3, est });
  for (const p of partes) if (p.viva && Math.hypot(p.x - x, p.y - y) < r + raio(p)) ferir(p, d, false, est, arma, est === "gelo" ? "estilhaço" : "explosão");
}
// Sorteia uma arma: primeiro a classe (pelas porcentagens de CHANCE_CLASSE), depois uma arma dessa classe que você ainda não tem
const armasCompletas = () => (!inf && meus.length >= maxArmas()) || !deckArmas.some(i => !meus.includes(i));   // não há mais nenhuma arma para pegar nesta partida
function sortearArma(naTela) {
  if (!inf && meus.length >= maxArmas()) return null;   // no Infinito, com os espaços cheios o baú azul ainda oferece armas (para trocar)
  const livres = deckArmas.filter(i => !meus.includes(i) && !naTela.includes(i));
  let r = Math.random() * 100, classe = 0;
  for (; classe < 3; classe++) { if (r < CHANCE_CLASSE[classe]) break; r -= CHANCE_CLASSE[classe]; }
  let cand = livres.filter(i => ARMAS[i].t === classe);
  for (let d = 1; !cand.length && d < 4; d++) cand = livres.filter(i => Math.abs(ARMAS[i].t - classe) === d);   // classe esgotada: usa a mais próxima
  return cand.length ? cand[Math.floor(Math.random() * cand.length)] : null;
}
