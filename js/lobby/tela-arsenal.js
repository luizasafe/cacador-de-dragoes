// Caçador de Dragão · aba Arsenal
const ABA_DECK = k => ({ x: 13 + k * 112, y: 64, w: 106, h: 26 });   // as 3 abas de deck do Arsenal (o desenho e o toque usam esta mesma medida)
function pilula(x, y, w, h, preench, contorno, larg) {   // Lobby 2.0: pílula de tinta com contorno fino
  caixaRedonda(x, y, w, h, h / 2); if (preench) { ctx.fillStyle = preench; ctx.fill(); }
  if (contorno) { ctx.strokeStyle = contorno; ctx.lineWidth = larg || 1; ctx.stroke(); }
}
function desenharMenuArmas() {
  const cd = corDragao();
  for (let k = 0; k < 3; k++) {                                       // abas DECK 1/2/3 (a escolhida é a usada nas partidas)
    const r = ABA_DECK(k), sel = k === deckSel; pressao("deck" + k, r.x, r.y, r.w, r.h);
    if (sel) { ctx.save(); ctx.shadowColor = corAlfa(cd, 0.8); ctx.shadowBlur = 9; pilula(r.x, r.y, r.w, r.h, corAlfa(cd, 0.14), cd, 1.4); ctx.restore(); }
    else pilula(r.x, r.y, r.w, r.h, "rgba(16,12,10,.45)", "rgba(242,227,198,.20)", 1);
    textoCentral("DECK " + (k + 1), r.x + r.w / 2, r.y + 18, "bold 13px system-ui, sans-serif", sel ? "#f2e3c6" : "#b5a891"); ctx.restore();
  }
  const msgTroca = aguardandoAlvo ? "Toque numa carta brilhando para trocar, ou em CANCELAR" : cartaPendente !== null ? "Toque em SUBSTITUIR para escolher a carta que sairá" : null;   // durante a troca, a instrução ocupa o lugar do resumo do deck
  if (msgTroca) textoCentral(msgTroca, CX, 102, "bold 10px system-ui, sans-serif", "#f2c45b");
  else textoCentral(deckArmas.length + " / " + TAMANHO_DECK + " EQUIPADAS  ·  MÍTICAS " + qtdClasse(deckArmas, 2) + "/" + LIMITE_CLASSE[2] + "  ·  HERÓICAS " + qtdClasse(deckArmas, 3) + "/" + LIMITE_CLASSE[3], CX, 102, "bold 9px system-ui, sans-serif", "#b5a891");
  // Deck em duas fileiras de quatro. Os espaços brilham quando a substituição está ativa.
  const abre = ARMAS_DECK.map(nivelDe).sort((a, b) => a - b);          // abre[k] = nível em que o espaço k do deck passa a existir
  for (let slot = 0; slot < TAMANHO_DECK; slot++) {
    const col = slot % 4, row = Math.floor(slot / 4), x = 13 + col * 86, y = 113 + row * 80;
    const i = deckArmas[slot];
    if (i === undefined) {                                             // espaço que ainda não existe: contorno tracejado, sem caixa; abre quando o jogador libera mais cartas
      ctx.save(); caixaRedonda(x + 0.5, y + 0.5, 77, 67, RAIO_CARTA); ctx.fillStyle = "rgba(16,12,10,.35)"; ctx.fill(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(242,227,198,.16)"; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      textoCentral("BLOQUEADO", x + 39, y + 31, "bold 9px system-ui, sans-serif", "#6f6556"); textoCentral("nível " + abre[slot], x + 39, y + 47, "9px system-ui, sans-serif", "#6f6556"); continue;
    }
    if (!slotVoando(slot)) desenharCarta(x, y, 78, 68, i, false, true, aguardandoAlvo);   // enquanto a carta voa até aqui, o espaço espera vazio
    ctx.fillStyle = "#cbbfa9"; ctx.font = "bold 8px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.fillText("" + (slot + 1), x + 6, y + 17);
    if (avisoRapido && idadeAviso() < DURACAO_AVISO && ARMAS[i].t === avisoRapido.t) {   // as cartas dessa raridade pulsam em vermelho: são as que podem ser trocadas
      const a = 0.5 + 0.5 * Math.sin(idadeAviso() * 9), fade = Math.min(1, DURACAO_AVISO - idadeAviso());
      ctx.save(); ctx.globalAlpha = fade; ctx.strokeStyle = `rgba(255,${90 + 60 * a | 0},70,${0.6 + 0.4 * a})`; ctx.lineWidth = 3; caixaRedonda(x - 1.5, y - 1.5, 81, 71, RAIO_CARTA + 1.5); ctx.stroke(); ctx.restore();
    }
  }
  { const PX = 2, PY = 272, PW = W - 4, PH = 298;                      // painel da COLEÇÃO: caixa escura com contorno fino, separada do deck
    caixaRedonda(PX, PY, PW, PH, 12); ctx.fillStyle = "#110e0c"; ctx.fill(); ctx.strokeStyle = corAlfa(cd, 0.35); ctx.lineWidth = 1; ctx.stroke();
    textoCentral("COLEÇÃO", CX, 292, "bold 14px system-ui, sans-serif", "#e8b23a");
    ctx.fillStyle = corAlfa(cd, 0.3); ctx.fillRect(PX + 14, 287, CX - 54 - PX - 20, 1); ctx.fillRect(CX + 54 + 6, 287, PX + PW - 14 - (CX + 54 + 6), 1); }
  scrollColecao = Math.max(0, Math.min(maxScrollColecao(), scrollColecao));
  ctx.save(); caixaRedonda(2, JANELA_COLECAO.topo, W - 4, JANELA_COLECAO.fim - JANELA_COLECAO.topo, 10); ctx.clip();      // só o que está dentro desta janela aparece: as cartas "entram" e "saem" ao rolar
  ARMAS_DECK.forEach((i, k) => {
    const C = COLECAO, col = k % C.colunas, row = Math.floor(k / C.colunas), x = C.x0 + col * C.passoX, y = C.y0 + row * C.passoY - scrollColecao;
    if (y + C.alt + 4 < JANELA_COLECAO.topo || y > JANELA_COLECAO.fim) return;                   // fora da janela da coleção: nem desenha (economiza muito)
    const noDeck = deckArmas.includes(i), pendente = cartaPendente === i;
    desenharCarta(x, y, C.larg, C.alt, i, pendente, noDeck, false);
    const etq = (txt, fundo, contorno, cor) => { pilula(x + 4, y + 77, C.larg - 8, 15, fundo, contorno, 1); textoCentral(txt, x + C.larg / 2, y + 87.5, "bold 7px system-ui, sans-serif", cor); };   // etiqueta em pílula embaixo da carta
    if (!liberada(i)) {                            // carta bloqueada: escurecida, com cadeado e o nível que a libera
      ctx.save(); caixaRedonda(x, y, C.larg, C.alt, RAIO_CARTA); ctx.fillStyle = "rgba(10,8,6,.72)"; ctx.fill(); ctx.restore();
      desenharCadeado(x + C.larg / 2, y + 32, 0.95, "#e8d9bb");
      etq("NÍVEL " + nivelDe(i), "rgba(16,12,10,.45)", "rgba(242,227,198,.20)", "#b5a891");
    } else if (pendente) {              // aba contextual que aparece somente na carta tocada
      etq(aguardandoAlvo ? "CANCELAR" : "SUBSTITUIR", aguardandoAlvo ? "rgba(122,42,36,.85)" : "rgba(155,61,36,.85)", "#f2c45b", "#fff2d5");
    } else if (noDeck) {
      etq("NO DECK", "rgba(108,154,104,.9)", null, "#fff");
    }
  });
  { const f1 = ctx.createLinearGradient(0, JANELA_COLECAO.topo, 0, JANELA_COLECAO.topo + 18); f1.addColorStop(0, "#110e0c"); f1.addColorStop(1, "rgba(17,14,12,0)"); ctx.fillStyle = f1; ctx.fillRect(2, JANELA_COLECAO.topo, W - 4, 18);      // as cartas somem suavemente nas bordas do painel
    const f2 = ctx.createLinearGradient(0, JANELA_COLECAO.fim, 0, JANELA_COLECAO.fim - 18); f2.addColorStop(0, "#110e0c"); f2.addColorStop(1, "rgba(17,14,12,0)"); ctx.fillStyle = f2; ctx.fillRect(2, JANELA_COLECAO.fim - 18, W - 4, 18); }
  ctx.restore();
  if (maxScrollColecao() > 0) {                    // barrinha à direita: mostra que dá para rolar e em que ponto você está
    const vis = JANELA_COLECAO.fim - JANELA_COLECAO.topo, total = vis + maxScrollColecao(), hBarra = Math.max(24, vis * vis / total), yBarra = JANELA_COLECAO.topo + scrollColecao / maxScrollColecao() * (vis - hBarra);
    ctx.fillStyle = "rgba(255,255,255,.06)"; caixaRedonda(W - 5, JANELA_COLECAO.topo, 3, vis, 1.5); ctx.fill();
    ctx.fillStyle = corAlfa(cd, 0.7); caixaRedonda(W - 5, yBarra, 3, hBarra, 1.5); ctx.fill();
  }
}
