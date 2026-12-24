// Caçador de Dragão · atualização da partida a cada quadro

// ===== 7. ATUALIZAÇÃO =====
function atualizar(dt) {
  if (tela !== "jogo") { tempo += dt; return; }
  if (armasCompletas()) for (const p of partes) if (p.tipo === "arma") p.tipo = "normal";   // já tem todas as armas: os baús azuis que sobraram somem (viram partes normais, sem trocar por dourados)
  if (!escolha && !fim && fila.length) escolha = montarEscolha(fila.shift());
  if (ondaTinta > 0) { ondaTinta += dt; if (ondaTinta > 0.7) ondaTinta = 0; }   // onda de tinta da habilidade
  if (fim || painel || escolha || ajuda) return;           // painel ou cartas abertos = jogo pausado
  mira += Math.atan2(Math.sin(miraAlvo - mira), Math.cos(miraAlvo - mira)) * Math.min(1, dt * 16);
  // Dragão: cada parte viva busca a sua vaga (0, 1, 2... entre as vivas). Se a cabeça chega ao herói, você perde.
  tempo += dt; pontuacao += dt * 10 * VELS[velIdx]; pontBase += dt * 10;
  if ((checkConqT -= dt) <= 0) { checkConqT = 0.5; partidaEst.vel = Math.min(partidaEst.vel, VELS[velIdx]); checarConquistas(); }   // conquistas que se cumprem durante a partida
  if (slotsExtra() > slotsDados) { slotsDados = slotsExtra(); som("carta"); textos.push({ x: CX, y: 180, txt: "NOVO ESPAÇO DE ARMA", t: 2.2, grande: true, crit: false, cor: "#7fd4ff", tam: 22 }); } if (congelado > 0) congelado -= dt; else if (!rug.est && mer.est !== 1 && mer.est !== 2) ciclo -= dt;   // ritmo: calmaria -> preparação (recua) -> sprint -> calmaria...
  const S = sprDe(), calma = () => apInt() * (S.calmo[0] + Math.random() * (S.calmo[1] - S.calmo[0])) * (1 + S.inicio.extra * Math.max(0, 1 - tempo / SPRINT.inicio.duracao));   // calmaria mais longa no início, encurtando até o normal
  if (fase !== 2 && ciclo <= 0) {
    fase = (fase + 1) % 3;
    if (fase === 1 && (DRAGOES[dragaoSel].mergulho || DRAGOES[dragaoSel].selos || compVisivel * S.frac < 20)) fase = 0;   // o Jade e o de Pedra não fazem o sprint comum: o Mergulho e os Selos são os ataques deles                 // dragão curto demais na tela: sem sprint desta vez
    if (fase === 1) som("aviso");
    else if (fase === 2) {                                                       // o sprint avança no máximo uma fração do comprimento que aparece na tela
      som("furia"); tremor = Math.max(tremor, 5);
      sprintRestante = Math.min(S.max, compVisivel * S.frac * (duplaFeita ? 0.6 : 1));
    }
    ciclo = fase === 1 ? S.prep : calma(); if (fase === 1) prepAtual = S.prep;
  }
  const R = DRAGOES[dragaoSel].rugido;
  if (R) {                                                                       // Rugido Celestial: anúncio -> onda -> janela de vulnerabilidade
    if (rug.est === 0) { rug.prox -= dt; if (rug.prox <= 0 && fase === 0 && ciclo > 4 && compVisivel > 150 && congelado <= 0) { rug.est = 1; rug.t = R.aviso; som("aviso"); } }
    else {
      rug.t -= dt;
      if (rug.est === 1 && congelado > 0) { rug.est = 3; rug.t = R.vuln * 0.6; som("pincelada"); textos.push({ x: CX, y: 150, txt: "Rugido interrompido!", t: 1.2, grande: false, crit: false, cor: "#bfe3ff" }); }   // a Pincelada interrompe o anúncio
      else if (rug.est === 1 && rug.t <= 0) { const hp = partes.find(p => p.viva && p.cab); rug.est = 2; rug.t = R.onda; rug.dist = 0; rug.lim = compVisivel * R.frac; rug.hx = hp ? hp.x : CX; rug.hy = hp ? hp.y : 0; rug.raio = 0; som("furia"); tremor = Math.max(tremor, 6); }
      else if (rug.est === 2) {
        rug.raio = (1 - Math.max(0, rug.t) / R.onda) * 430;
        balas = balas.filter(b => b.lob || Math.abs(Math.hypot(b.x - rug.hx, b.y - rug.hy) - rug.raio) > 22);   // a frente da onda dissipa os tiros que toca
        if (rug.t <= 0) { rug.est = 3; rug.t = R.vuln; }
      } else if (rug.est === 3 && rug.t <= 0) { rug.est = 0; rug.prox = R.intervalo[0] + Math.random() * (R.intervalo[1] - R.intervalo[0]); ciclo = Math.max(ciclo, 3); }
    }
  }
  const M = DRAGOES[dragaoSel].mergulho;
  if (M) {                                                                       // Mergulho do Jade: marolas -> submerso -> ofegante
    const hp = partes.find(p => p.viva && p.cab);
    mer.sub += ((mer.est === 2 ? 1 : 0) - mer.sub) * Math.min(1, dt * (mer.est === 2 ? 7 : 9));
    if (mer.rompe > 0) mer.rompe -= dt;
    if (mer.est === 0) { mer.prox -= dt; if (mer.prox <= 0 && fase === 0 && compVisivel > 150 && congelado <= 0) { mer.est = 1; mer.t = M.aviso; som("aviso"); } }
    else {
      mer.t -= dt;
      if (mer.est < 3 && congelado > 0) {                                        // a Pincelada interrompe: o dragão é puxado para fora e fica ofegante
        mer.rompe = 0.9; mer.hx = hp ? hp.x : CX; mer.hy = hp ? hp.y : CY / 2;
        mer.est = 3; mer.t = M.ofega * 0.6; som("pincelada"); tremor = Math.max(tremor, 4);
        for (const q of partes) if (q.viva && q.x > 0 && q.x < W && q.y > 0 && q.y < H && q.i % 3 === 0) faisca(q.x, q.y, "#9fe8ef", 3, 120, 0.5, 2);
        textos.push({ x: CX, y: 150, txt: "Mergulho interrompido!", t: 1.2, grande: false, crit: false, cor: "#9fe8ef" });
      }
      else if (mer.est === 1 && mer.t <= 0) { mer.est = 2; mer.t = M.sub; mer.dist = 0; mer.lim = compVisivel * M.frac; som("mergulho"); tremor = Math.max(tremor, 3); if (hp) { mer.hx = hp.x; mer.hy = hp.y; for (let k = 0; k < 14; k++) faisca(hp.x, hp.y, "#9fe8ef", 1, 150, 0.6, 2.4); } }
      else if (mer.est === 2 && mer.t <= 0) { mer.est = 3; mer.t = M.ofega; som("emerge"); tremor = Math.max(tremor, 5); for (const q of partes) if (q.viva && q.x > 0 && q.x < W && q.y > 0 && q.y < H && q.i % 2 === 0) faisca(q.x, q.y, "#bff5ff", 3, 140, 0.6, 2.2); }   // emerge com um respingo
      else if (mer.est === 3) { if (mer.t > 0 && Math.random() < dt * 14) { const q = partes.find(o => o.viva && o.rank === Math.floor(Math.random() * Math.min(restantes, 30))); if (q) faisca(q.x, q.y, "#bff5ff", 1, 30, 0.7, 1.8); } if (mer.t <= 0) { mer.est = 0; mer.prox = Math.max(M.minimo, (M.intervalo[0] + Math.random() * (M.intervalo[1] - M.intervalo[0])) * (D().id === "dificil" ? M.nanquim : 1) * (1 + S.inicio.extra * Math.max(0, 1 - tempo / SPRINT.inicio.duracao)) * apInt()); ciclo = Math.max(ciclo, 3); } }   // pingando água; ao acabar, recomeça a contar (no Nanquim com um intervalo um pouco menor)
    }
  }
  const Z = DRAGOES[dragaoSel].selos; if (Z) atualizarSelos(Z, dt);               // Selos de Runa do Dragão de Pedra
  const rv = Z ? velDosSelos(Z) : M ? (mer.est === 1 ? -0.5 : mer.est === 2 ? 1 + (M.vel - 1) * D().sprint * apSprint() : mer.est === 3 ? 0.15 : null) : !R ? null : rug.est === 1 ? -0.5 : rug.est === 2 ? 1 + R.avanco * D().sprint * apSprint() : rug.est === 3 ? 0.12 : null;   // recua ao inspirar, avança com o rugido, quase para quando vulnerável
  const alvoVel = (congelado > 0 ? 0 : rv !== null ? rv : [(S.base !== undefined ? S.base : 0.8) + (S.amp !== undefined ? S.amp : 0.25) * Math.sin(tempo * 1.3) + (S.amp2 || 0) * Math.sin(tempo * 0.43), -0.6, 1 + (S.mult - 1) * D().sprint * apSprint()][fase]) * (lentoT > 0 && fase !== 1 && rug.est !== 1 && mer.est !== 1 && selo.est !== 1 ? 0.5 : 1);   // Lança de Gelo: metade da velocidade enquanto durar a lentidão   // na calmaria a velocidade "respira"
  velMult += (alvoVel - velMult) * Math.min(1, dt * 4);                            // troca de ritmo aos poucos, sem trancos
  const antes = cabeca;
  cabeca = Math.max(CAB_MIN, Math.min(TOTAL, cabeca + VEL * D().vel * apVel() * VELS[velIdx] * velMult * dt));
  if (R && rug.est === 2) {                                                      // Rugido: o avanço da onda também tem limite (fração do dragão visível); chegou lá, ele para de andar até a onda acabar
    const passo = cabeca - antes, livre = Math.max(0, rug.lim - rug.dist);
    if (passo > livre) cabeca = antes + livre;
    if (passo > 0) rug.dist += Math.min(passo, livre);
  }
  if (M && mer.est === 2) {                                                      // Mergulho: limite de avanço submerso (fração do dragão visível, como o sprint); chegou lá, emerge ofegante
    mer.dist += Math.max(0, cabeca - antes);
    const freioM = Math.max(0, velMult - 0.8) * VEL * D().vel * apVel() * VELS[velIdx] / 4;   // distância extra até desacelerar
    if (mer.dist + freioM >= mer.lim) mer.t = 0;
  }
  if (Z && selo.est === 2) {                                                     // virou pedra: mesmo limite de avanço do Mergulho; chegou lá, para e só espera a pedra passar
    const passo = cabeca - antes, livre = Math.max(0, selo.lim - selo.dist);
    if (passo > livre) cabeca = antes + livre;
    selo.dist += Math.max(0, Math.min(passo, livre));
  }
  if (fase === 2) {                                                              // conta quanto o sprint já avançou
    sprintRestante -= Math.max(0, cabeca - antes);
    const freio = Math.max(0, velMult - 0.8) * VEL * apVel() * VELS[velIdx] / 4;           // distância extra que ele ainda anda até desacelerar
    if (sprintRestante <= freio || cabeca >= TOTAL) {
      if (S.dupla && !duplaFeita && cabeca < TOTAL && Math.random() < S.dupla) { duplaFeita = true; fase = 1; ciclo = prepAtual = S.prepDupla; som("aviso"); }   // Branco: às vezes dá um segundo sprint, mais curto, com aviso mais rápido
      else { duplaFeita = false; fase = 0; ciclo = calma(); }
    }
  }
  let rank = 0, cMin = Infinity, cMax = -Infinity;
  for (const p of partes) {
    if (!p.viva) continue;
    p.cab = rank === 0; p.rank = rank; if (p.flash > 0) p.flash -= dt;
    const alvo = cabeca - rank * SP; rank++;
    p.d += (alvo - p.d) * Math.min(1, dt * 8);   // desliza suave até a vaga, sem velocidade fixa
    const pos = pontoNoCaminho(p.d); p.x = pos.x; p.y = pos.y;
    if (p.y > -30 && p.y < H + 30 && p.x > -30 && p.x < W + 30) {   // ondinhas: o corpo desvia de lado e a onda viaja pelo corpo
      const a = pontoNoCaminho(p.d - 4), b = pontoNoCaminho(p.d + 4), tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
      const off = ONDA * Math.sin(p.d * 2 * Math.PI / COMP_ONDA - tempo * 3);
      p.x += -ty / len * off; p.y += tx / len * off;
    }
    if (p.x > -10 && p.x < W + 10 && p.y > -10 && p.y < H + 10) { if (p.d < cMin) cMin = p.d; if (p.d > cMax) cMax = p.d; }   // mede o comprimento que aparece na tela
    if (p.cab && Math.hypot(p.x - CX, p.y - CY) < 26) { fim = "derrota"; som("derrota"); tremor = 8; registrarRecorde(); }
  }
  restantes = rank; compVisivel = cMax > cMin ? cMax - cMin : 0;
  if (inf) {                                                                       // Modo Infinito: toda parte destruída é reposta no rabo, com mais vida que a anterior (a vida base sobe a cada 150 partes, para sempre)
    while (restantes < N_PARTES) {
      const i = proxI++, arma = i >= BAUS.arma[0] && (i - BAUS.arma[0]) % BAUS.arma[1] === 0, mel = i >= BAUS.melhoria[0] && (i - BAUS.melhoria[0]) % BAUS.melhoria[1] === 0;
      const tipo = arma ? "arma" : mel ? "melhoria" : "normal", max = (3 + Math.floor(i / 150)) * (tipo === "normal" ? 1 : 2) * D().vida * (DRAGOES[dragaoSel].vida || 1);
      partes.push({ i, vida: max, max, tipo, viva: true, d: cabeca - restantes * SP, x: 0, y: -99, cab: false, livreEm: 0, rank: restantes }); restantes++;
    }
    let n = 0; while (n < partes.length && !partes[n].viva) n++;                  // poda: tira do começo da lista as partes mortas (senão a lista cresceria sem parar)
    if (n > 300) partes.splice(0, n);
  }
  armasNovas(dt);                                  // efeitos que duram das armas novas (veneno, buraco negro, nuvem, minas, ondas, fênix, pincelada)
  for (const i of meus) {                          // todas as armas que você tem atuam ao mesmo tempo
  const A = ARMAS[i], buff = i === armaSel ? 1.2 : 1;   // a arma principal ganha +20% em tudo
  if (A.feixe) raioSolar(A, buff, dt, i);                              // Raio Solar: feixe contínuo
  else if (A.orbita) { anelT += dt * buff;
    if (evo(A, "coroa") > 0) { contTiros.pulsoAneis = (contTiros.pulsoAneis === undefined ? 3 : contTiros.pulsoAneis) - dt * buff; if (contTiros.pulsoAneis <= 0) { contTiros.pulsoAneis = 4.5; pulsoSolar(A, buff); } }   // Coroa de Anéis: a cada 4,5 s um pulso varre a tela                                  // anéis: dano por contato, com intervalo de 0,25 s por parte
    for (const a of posAneis()) for (const p of partes) {
      if (!p.viva || anelT < p.livreEm || p.y < -14 || p.y > H + 14) continue;
      if (Math.hypot(p.x - a.x, p.y - a.y) < raio(p) + 9 + 3 * evo(A, "larg")) { ferir(p, 0.9 * (1 + 0.2 * nivDano) * (1 + evo(A, "dano")) * (1 + NIVEL_CARTA.dano * nivelCarta(A)) * buff * DANO_ARMAS, false, undefined, A); faisca(p.x, p.y, "#ffcf55", 2, 70, 0.25, 1.5); p.livreEm = anelT + 0.25 / (1 + evo(A, "toque")); }   // toque: os anéis cortam mais vezes por segundo
    }
  } else {                                         // cada arma tem a sua própria recarga
    recargas[i] = (recargas[i] || 0) - dt;
    if (recargas[i] <= 0) { atirar(A, buff); recargas[i] = A.cad * Math.pow(0.92, nivCad) * cadEvo(A) / buff / (1 + NIVEL_CARTA.cad * nivelCarta(A)); }
  }
  }
  for (const b of balas) {
    if (b.arma.guiada || b.guia) guiar(b, dt);
    if (b.arma.bumerangue) tickBumerangue(b, dt);
    b.x += b.vx * dt; b.y += b.vy * dt; b.vida -= dt; b.giro += dt * 16;
    if (b.arma.quica || b.quica) quicar(b);
    { const o = b.rastro.length >= 7 ? b.rastro.shift() : {}; o.x = b.x; o.y = b.y; b.rastro.push(o); }   // reaproveita o ponto mais antigo (menos lixo para o coletor de memória)
    if (b.lob) { if (b.vida <= 0) pousarLob(b); continue; }   // Buraco Negro / Nuvem: não acertam nada pelo caminho, só pousam no fim
    if (b.arma.fogo && Math.random() < 0.7) faisca(b.x, b.y, "#ff9a3d", 1, 25, 0.35, 2.2);   // armas de fogo deixam brasas
    if (mer.est === 2) continue;                       // Mergulho: com o dragão submerso os tiros passam direto (não acertam nem gastam furos)
    for (const p of partes) {
      if (b.vida <= 0) break;
      if (!p.viva || b.acertou.has(p.i) || p.y < -14 || p.y > H + 14 || p.x < -14 || p.x > W + 14) continue;
      if (Math.hypot(p.x - b.x, p.y - b.y) < raio(p) + (b.larg || b.arma.larg || 3)) {
        if (b.arma.explode) {
          explodir(b.x, b.y, b.explode, b.dano, undefined, b.arma); b.vida = 0;
          if (b.rei) { clarao("255,150,60", 0.4, 0.35); tremor = Math.max(tremor, 10); efeitos.push({ x: b.x, y: b.y, r: b.explode * 1.4, t: 0.3, est: "supremo" }); faisca(b.x, b.y, "#ffd34a", 40, 330, 0.9, 3); som("furia"); }   // Meteoro Rei: a explosão sacode a tela
          const A2 = b.arma, ck = evo(A2, "cacho");
          if (evo(A2, "incendeia") > 0) for (const q of partes) if (q.viva && Math.hypot(q.x - b.x, q.y - b.y) < b.explode + raio(q)) marcarEfeito(q, "que", A2.nome, MARCA_QUEIMA, b.dano * 1.2);   // Meteoro Infernal (Suprema): a explosão incendeia
          if (ck > 0) for (let k = 0; k < ck; k++) { const ag = k * 6.283 / ck + Math.random() * 0.5; retardos.push({ x: b.x + Math.cos(ag) * b.explode * 0.9, y: b.y + Math.sin(ag) * b.explode * 0.9, r: b.explode * 0.6, dano: b.dano * 0.5, dono: A2.nome, t: 0.12 + k * 0.07 }); }   // Meteoro Infernal (Suprema): explosões menores em volta
        }
        else { const A = b.arma, crit = Math.random() < Math.min(0.75, CRIT + bonusCrit + evo(A, "crit") + (marcada(p) ? evo(A, "critM") : 0));
        const d = b.dano * (1 + bonusMarca(A, p) + (b.volta ? evo(A, "volta") : 0));   // evoluções: mais dano contra partes marcadas e na volta do Bumerangue
        ferir(p, crit ? d * (2 + bonusDanoCrit) : d, crit, undefined, A); b.acertou.add(p.i); efeitoAcerto(b, p);
        faisca(b.x, b.y, corDe(b.arma), crit ? 8 : 3, 90, 0.3, 1.5);   // faíscas do impacto
        if (crit && evo(A, "critBoom") > 0) explodir(b.x, b.y, 36, b.dano * evo(A, "critBoom"), "tinta", A);   // Machado do Carrasco (Suprema): o crítico explode
        if ((b.acertou.size === 1 || evo(A, "boomTodos") > 0) && evo(A, "boom") > 0) explodir(b.x, b.y, 38 * (1 + evo(A, "boomR")), b.dano * evo(A, "boom"), "tinta", A);   // Balista (nível 2): explode no primeiro acerto; na Suprema, em todo acerto
        if (--b.furos <= 0) b.vida = 0; }
      }
    }
  }
  balas = balas.filter(b => b.vida > 0 && b.x > -30 && b.x < W + 30 && b.y > -30 && b.y < H + 30);
  for (const q of premios) {                       // prêmios voam até o herói e, ao chegar, abrem as cartas
    const dx = CX - q.x, dy = CY - q.y, dist = Math.hypot(dx, dy);
    q.v = Math.min(520, q.v + 400 * dt);
    if (dist < 16) { q.ok = true; fila.push(q); som("bau"); }
    else { q.x += dx / dist * q.v * dt; q.y += dy / dist * q.v * dt; }
  }
  premios = premios.filter(q => !q.ok);
  for (const e of efeitos) e.t -= dt;
  for (const n of textos) { n.y -= 30 * dt; n.t -= dt; }
  textos = textos.filter(n => n.t > 0);
  for (const g of gotas) { g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= 1 - 3 * dt; g.vy *= 1 - 3 * dt; g.t -= dt; }
  gotas = gotas.filter(g => g.t > 0);
  for (const f of fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - 4 * dt; f.vy *= 1 - 4 * dt; f.t -= dt; }
  fx = fx.filter(f => f.t > 0);
  efeitos = efeitos.filter(e => e.t > 0);
  if (restantes === 0 && !fim) { pontuacao += 500 * VELS[velIdx]; fim = "vitoria"; som("vitoria"); registrarRecorde(); }
}
