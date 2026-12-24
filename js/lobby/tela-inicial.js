// Caçador de Dragão · desenharLobby(): a tela inicial
function desenharLobby() {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.fillStyle = "#14110f"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();   // limpa o canvas inteiro em pixels reais: o tremor não deixa mais resto de luz ("lighter") nas bordas
  ctx.save();
  const baseTela = ctx.getTransform();                 // matriz "normal" da tela: a barra de baixo é sempre desenhada com ela (nunca treme nem dá zoom)
  let tremX = 0, tremY = 0;
  if (!menuArmas && !menuPerfil && !menuHerois && dragLobby && dragLobby.id === "fogo" && dragLobby.fase === "baforada") {   // a baforada faz a tela tremer um pouquinho
    const u = dragLobby.relogio / CACA_FOGO.baforada, f = Math.max(0, Math.min(1, u * 5 - 0.6, (1 - u) * 3));   // mesma força do jato: sobe, segura e some
    tremX = (Math.random() - 0.5) * 3 * f; tremY = (Math.random() - 0.5) * 3 * f;
    ctx.translate(tremX, tremY);
  }
  if (menuArmas && idadeAviso() < 0.4) {               // aviso de limite: a tela treme um instante para mostrar que está errado
    const u = idadeAviso() / 0.4, f = (1 - u) * (1 - u);
    ctx.translate(Math.sin(idadeAviso() * 70) * 7 * f, 0);
  }
  if (!menuArmas && !menuPerfil && !menuHerois && dragLobby && dragLobby.id === "jade" && dragLobby.respira > 0) {   // a pérola faz a tela "respirar": zoom bem leve
    const z = 1 + 0.012 * dragLobby.respira; ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY);
  }
  if (menuArmas || menuPerfil || menuHerois) {
    ctx.fillStyle = "#14110f"; ctx.fillRect(-20, -20, W + 40, H + 40);
    if (menuArmas || menuHerois || menuPerfil) {       // Lobby 2.0: sem as linhas douradas; só um brilho suave no topo e outro embaixo, na cor do dragão escolhido
      const cd = menuHerois ? HEROIS[heroiVisto].tema.acento : corDragao(), g1 = ctx.createRadialGradient(CX, menuHerois ? 230 : 60, 10, CX, menuHerois ? 230 : 60, 300); g1.addColorStop(0, corAlfa(cd, 0.16)); g1.addColorStop(1, corAlfa(cd, 0));
      ctx.fillStyle = g1; ctx.fillRect(-20, -20, W + 40, H + 40);
      const g2 = ctx.createRadialGradient(CX, 560, 10, CX, 560, 240); g2.addColorStop(0, corAlfa(cd, 0.08)); g2.addColorStop(1, corAlfa(cd, 0));
      ctx.fillStyle = g2; ctx.fillRect(-20, 330, W + 40, H + 40 - 330);   // vai até o fim da tela: antes parava em y=590 e, vista através da barra (translúcida), fazia um degrau de dois tons
    } else {
    ctx.strokeStyle = "rgba(232,178,58,.10)"; ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
  } else desenharClimaLobby();
  textoCentral("CAÇADOR DE DRAGÃO", CX, 48, "bold 22px system-ui, sans-serif", "#e8b23a");
  const noInicio = !menuArmas && !menuPerfil && !menuHerois;
  if (!menuArmas && !menuHerois) textoCentral("v" + VERSAO + (noInicio ? (temNovidade() ? "  ·  ● NOVIDADES ›" : "  ·  NOVIDADES ›") : ""), CX, 68, "bold 11px system-ui, sans-serif", noInicio ? "#e8b23a" : "#8c7f6e");
  if (menuArmas) {
    desenharMenuArmas(); ctx.save(); ctx.setTransform(baseTela); desenharNavegacao(); ctx.restore();   // a barra de baixo não treme
    if (cartaDetalhe !== null) desenharDetalheCarta(cartaDetalhe);
    ctx.save(); ctx.setTransform(baseTela); desenharAvisoRapido(); ctx.restore(); ctx.restore(); return;
  }
  if (menuPerfil) { desenharPerfil(); desenharNavegacao(); ctx.restore(); return; }
  if (menuHerois) { desenharSelecaoHeroi(); desenharNavegacao(); ctx.restore(); return; }
  const M = progressoAtual();   // nível e recorde do dragão + dificuldade escolhidos
  textoCentral("DECK " + (deckSel + 1), CX, 458, "bold 10px system-ui, sans-serif", "#cbbfa9");   // qual deck vale na próxima partida (troca no Arsenal)
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.85)"; ctx.shadowBlur = 4;   // sem caixa: a sombra mantém o texto legível sobre o fundo animado
  textoCentral("NÍVEL " + M.nivel + (infinito ? "  ·  ∞" : ""), CX, 105, "bold 26px system-ui, sans-serif", "#f2e3c6");
  { const ini = xpDoNivel(M.nivel), meta = xpDoNivel(M.nivel + 1), frac = Math.max(0, Math.min(1, (M.xp - ini) / (meta - ini)));   // XP até o próximo nível deste modo
    ctx.fillStyle = "rgba(242,227,198,.18)"; caixaRedonda(100, 114, 160, 4, 2); ctx.fill();
    if (frac > 0) { ctx.fillStyle = corDragao(); caixaRedonda(100, 114, Math.max(4, 160 * frac), 4, 2); ctx.fill(); } }
  const base = Math.min(M.pontos, SCORE_MAX_1X), pct = Math.min(100, base / SCORE_MAX_1X * 100), extra = Math.max(0, M.pontos - SCORE_MAX_1X);
  if (infinito) { const mm = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");   // Infinito: o recorde é de partes e tempo (não existe "100%")
    textoCentral("RECORDE INFINITO  " + M.partes.toLocaleString("pt-BR") + " partes  ·  " + mm(M.tempo), CX, 133, "9px system-ui, sans-serif", "#b5a891");
    textoCentral("PONTUAÇÃO  " + M.pontos.toLocaleString("pt-BR"), CX, 146, "9px system-ui, sans-serif", "#c29a48"); } else {
  textoCentral("RECORDE 1X  " + base.toLocaleString("pt-BR") + " / " + SCORE_MAX_1X.toLocaleString("pt-BR") + "  ·  " + pct.toFixed(1).replace(".", ",") + "%", CX, 133, "9px system-ui, sans-serif", "#b5a891");
  textoCentral("PONTUAÇÃO EXTRA  +" + extra.toLocaleString("pt-BR"), CX, 146, "9px system-ui, sans-serif", "#c29a48"); }
  ctx.restore();
  const dragTrancado = !dragaoLiberado(dragaoSel), temFiltro = false;   // ctx.filter é lento no Chrome (PC e Android) e o Safari ignora: o escurecimento vem só do gradiente abaixo
  ctx.save(); if (dragTrancado && temFiltro) ctx.filter = "brightness(0.55) saturate(0.55)";   // adormecido: apagadinho (escuro e sem muita cor)
  desenharDragaoLobby();
  ctx.restore();
  if (dragTrancado && !temFiltro) { const g = ctx.createRadialGradient(CX, 285, 20, CX, 285, 130); g.addColorStop(0, "rgba(10,10,8,0.5)"); g.addColorStop(1, "rgba(10,10,8,0)"); ctx.fillStyle = g; ctx.fillRect(40, 150, 280, 270); }   // navegadores sem ctx.filter: só escurece em volta
  if (dragTrancado) {                               // dragão ainda trancado: escurece, mostra o cadeado e o que falta
    desenharCadeado(CX, 172, 1.2, "#e8b23a");
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.9)"; ctx.shadowBlur = 4;   // o aviso fica ACIMA do dragão (entre o cadeado e o topo da espiral), sem cobrir o corpo dele; a sombra mantém a leitura sobre o fundo
    textoCentral("ADORMECIDO", CX, 203, "bold 12px system-ui, sans-serif", "#f2e3c6");
    textoCentral("Derrote o " + ({ branco: "Dragão de Jade", pedra: "Dragão Celestial" }[DRAGOES[dragaoSel].id] || "Dragão de Fogo") + " no Nanquim para acordá-lo", CX, 216, "bold 9px system-ui, sans-serif", "#cbbfa9");
    ctx.restore();
  }
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.9)"; ctx.shadowBlur = 4;
  textoCentral(DRAGOES[dragaoSel].nome.toUpperCase(), CX, 358, "bold 11px system-ui, sans-serif", "#f2e3c6");
  ctx.restore();
  if (!(movAnim && movAnim.clima && lobbyInicioLivre())) desenharSeletorDragao();   // durante a troca, ele é desenhado por cima (veja movDepois)
  { const r = BOTAO_DIFIC, d = D();
    const apertado = toqueLobby("dific", r);
    caixaRedonda(r.x, r.y, r.w, r.h, r.h / 2);
    ctx.fillStyle = "rgba(16,12,10,.45)"; ctx.fill();
    ctx.strokeStyle = corDragao();
    if (apertado) { ctx.globalAlpha = 0.35; ctx.lineWidth = 6; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.lineWidth = 1.2; ctx.stroke();
    desenharGota(r.x + 22, r.y + 17, dificSel, 0.85);   // a dificuldade aparece só pela gota que enche; o nome fica na cor do resto do lobby
    textoCentral(d.nome.toUpperCase() + (infinito ? "  ·  ∞" : ""), CX + 14, r.y + 21, "bold 14px system-ui, sans-serif", "#f2e3c6");
    textoCentral("▾", r.x + r.w - 18, r.y + 21, "bold 14px system-ui, sans-serif", "#e8b23a");
    if (dificPendentes().length) { ctx.fillStyle = "#e8b23a"; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 260); ctx.beginPath(); ctx.arc(r.x + r.w - 8, r.y + 3, 4.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }   // há dificuldade nova: toque para ver
    ctx.restore(); }
  pressao("batalhar", 72, 485, 215, 72);
  desenharBotaoBatalha(dragTrancado);
  ctx.restore();
  ctx.save(); ctx.setTransform(baseTela); desenharNavegacao(); ctx.restore();   // a barra de baixo não acompanha o tremor nem o zoom
  ctx.save(); ctx.setTransform(baseTela);           // janelas (Novidades, Conquistas, Dificuldade) com a matriz normal da tela: não tremem com a baforada do Fogo nem dão zoom com a pérola do Jade
  if (novidadesAbertas) desenharNovidades();
  if (conquistasAbertas) desenharConquistas();
  if (dificAberta) desenharJanelaDific();
  ctx.restore();
  // A mesma engrenagem da partida, agora acessível no lobby antes de batalhar.
  if (!fixosFrame) {                                // (na troca de aba, engrenagem e estrela ficam de fora do quadro: são desenhadas fixas, por cima, depois da animação)
    guardarFixos();
    pressao("engrenagemLobby", 4, 4, 36, 36);   // pressao() já abre o ctx.save(); um save extra aqui deixava 1 save sem restore por quadro (o tremor se acumulava)
    engrenagemTraco(); ctx.restore();
    if (!menuArmas && !menuHerois && !menuPerfil) desenharBotaoConq();
  }
  if (painel) desenharPainel();
  ctx.restore();
}
