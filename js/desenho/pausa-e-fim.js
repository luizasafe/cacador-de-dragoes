// Caçador de Dragão · painel de pausa e fim de partida
function desenharPainel() {                       // menu de pausa e opções, no estilo tinta preta e dourado
  ctx.fillStyle = "rgba(8,6,5,.84)"; pintarTudo();     // escurece o jogo por trás
  const cd = corDragao();                            // Lobby 2.0: painel leve, brilho e contorno na cor do dragão
  caixaRedonda(40, 136, 280, 384, 22); ctx.fillStyle = "rgba(13,10,9,.97)"; ctx.fill();
  ctx.save(); ctx.clip(); const gp = ctx.createRadialGradient(CX, 136, 6, CX, 136, 260); gp.addColorStop(0, corAlfa(cd, 0.2)); gp.addColorStop(1, corAlfa(cd, 0)); ctx.fillStyle = gp; ctx.fillRect(40, 136, 280, 384); ctx.restore();
  aureolaCaixa(40, 136, 280, 384, 22, cd, 0.55);
  caixaRedonda(40, 136, 280, 384, 22); ctx.strokeStyle = "rgba(232,178,58,.7)"; ctx.lineWidth = 1.2; ctx.stroke();
  textoCentral(painel === "pausa" ? "PAUSA" : painel === "estats" ? "ESTATÍSTICAS" : "OPÇÕES", CX, 183, "bold 24px system-ui, sans-serif", "#e8b23a");
  { const g = ctx.createLinearGradient(CX - 76, 0, CX + 76, 0); g.addColorStop(0, corAlfa(cd, 0)); g.addColorStop(0.5, corAlfa(cd, 0.95)); g.addColorStop(1, corAlfa(cd, 0));   // filete sob o título
    ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(CX - 76, 199); ctx.lineTo(CX + 76, 199); ctx.stroke(); ctx.lineCap = "butt"; }
  if (painel === "opcoes") textoCentral("MODO DE MIRA", CX, 388, "bold 10px system-ui, sans-serif", "#a99a83");
  for (const b of botoesPainel()) {
    pressao("painel_" + b.id, b.x, b.y, b.w, b.h);
    caixaRedonda(b.x, b.y, b.w, b.h, Math.min(16, b.h / 2)); ctx.fillStyle = b.destaque ? "#9b3d24" : b.marcado ? "rgba(232,178,58,.16)" : "rgba(242,227,198,.05)"; ctx.fill();
    ctx.strokeStyle = b.destaque || b.marcado || confirmar === b.id ? "#e8b23a" : "rgba(242,227,198,.2)"; ctx.lineWidth = b.marcado ? 1.6 : 1; ctx.stroke();
    const meio = b.y + b.h / 2 + 5;
    if (b.chave !== undefined) {                  // linha com interruptor: texto à esquerda, chave à direita
      ctx.textAlign = "left"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillStyle = "#f2e3c6"; ctx.fillText(b.texto, b.x + 16, meio);
      const x = b.x + b.w - 60, y = b.y + b.h / 2;
      ctx.lineCap = "round"; ctx.lineWidth = 22; ctx.strokeStyle = b.chave ? "#e8b23a" : "#4a4038"; ctx.beginPath(); ctx.moveTo(x + 11, y); ctx.lineTo(x + 33, y); ctx.stroke(); ctx.lineCap = "butt";
      ctx.fillStyle = "#14110f"; ctx.beginPath(); ctx.arc(x + (b.chave ? 33 : 11), y, 8, 0, 7); ctx.fill();   // bolinha: direita = ligado
    } else if (b.nivel) {                         // volume: texto à esquerda e três barrinhas; as acesas mostram o nível
      ctx.textAlign = "left"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillStyle = "#f2e3c6"; ctx.fillText(b.texto, b.x + 12, meio);
      for (let k = 1; k <= 3; k++) { const alt = 6 + 5 * k; caixaRedonda(b.x + 64 + 10 * k, b.y + b.h / 2 + 10 - alt, 6, alt, 2); ctx.fillStyle = k > b.nivel ? "#4a4038" : somLigado ? "#e8b23a" : "#8c7f6e"; ctx.fill(); }
    } else textoCentral(b.texto, b.x + b.w / 2, meio, "bold " + (b.texto.length > 18 ? 12 : 13) + "px system-ui, sans-serif", b.destaque || b.marcado ? "#fff0d2" : "#d6c8b1");
    ctx.restore();
  }
  if (painel === "pausa") textoCentral("Sair ou reiniciar não dá XP nem baú.", CX, 480, "11px system-ui, sans-serif", "#8c7f6e");
}
function desenharBotaoFim(texto) {                // botão das telas de fim; apagado enquanto a trava está ativa
  const B = BOTAO_FIM, ativo = performance.now() - fimDesde > BLOQUEIO_FIM;
  pressao("botaoFim", B.x, B.y, B.w, B.h, ativo);
  pilula(B.x, B.y, B.w, B.h, ativo ? "#9b3d24" : "rgba(242,227,198,.06)", ativo ? "#f2c45b" : "rgba(242,227,198,.18)", 1.4);
  textoCentral(texto, B.x + B.w / 2, B.y + B.h / 2 + 5, "bold 13px system-ui, sans-serif", ativo ? "#fff0d2" : "#8c7f6e");
  ctx.restore();
}
function desenharBauFinal() {                      // tela do baú do fim da partida: quantas cópias cada carta ganhou e se subiu de nível
  ctx.fillStyle = "rgba(10,8,6,.95)"; pintarTudo();
  textoCentral("BAÚ DA RODADA", CX, 80, "bold 22px system-ui, sans-serif", "#e8b23a");
  textoCentral(bauFinal.total + (bauFinal.total === 1 ? " carta encontrada" : " cartas encontradas"), CX, 104, "13px system-ui, sans-serif", "#cbbfa9");
  bauFinal.itens.forEach((it, k) => {
    const y = 128 + k * 46, A = ARMAS.find(a => a.nome === it.nome), subiu = it.depois > it.antes;
    caixaRedonda(30, y, 300, 40, 13); ctx.fillStyle = subiu ? "rgba(232,178,58,.16)" : "rgba(242,227,198,.055)"; ctx.fill(); ctx.strokeStyle = subiu ? "rgba(232,178,58,.55)" : "rgba(242,227,198,.09)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.textAlign = "left"; ctx.font = "bold 14px system-ui, sans-serif"; ctx.fillStyle = corDe(A); ctx.fillText(A.curto + "  ×" + it.ganhou, 40, y + 17);
    ctx.textAlign = "right"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillStyle = subiu ? "#ffcf55" : "#cbbfa9";
    ctx.fillText(subiu ? "NÍVEL " + it.antes + " → " + it.depois + "!" : "Nível " + it.depois, 320, y + 17);
    barraB(40, y + 27, 280, 6, Math.min(1, it.copias / it.custo), "#e8b23a", "rgba(242,227,198,.12)");   // progresso para o próximo nível
  });
  textoCentral("Cada nível: +" + Math.round(NIVEL_CARTA.dano * 100) + "% de dano e +" + Math.round(NIVEL_CARTA.cad * 100) + "% de cadência, sem limite", CX, 560, "11px system-ui, sans-serif", "#cbbfa9");
  desenharBotaoFim("VOLTAR AO INÍCIO");
}
