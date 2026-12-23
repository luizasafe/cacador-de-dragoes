// Caçador de Dragão · janela de Dificuldade
let dificAberta = false, animDific = null, dificTremor = null, desbloqueioFim = [];   // animDific = conquista rodando; dificTremor = cartão trancado que foi tocado; desbloqueioFim = nomes liberados na última partida
const cartaoDific = k => ({ x: 42, y: 176 + k * 96, w: 276, h: 84 });
const FECHAR_DIFIC = { x: 188, y: 476, w: 132, h: 38 }, INFINITO_DIFIC = { x: 40, y: 476, w: 138, h: 38 };   // INFINITO liga/desliga o Modo Infinito; FECHAR fica ao lado
const TEXTO_DIFIC = ["Tinta diluída: dragão lento e frágil.", "Tinta no ponto: desafio equilibrado.", "Tinta pura: o jogo completo."];
function desenharGota(x, y, nivel, escala) {   // gota de tinta que vai enchendo: nível 0 = 1/3, 1 = 2/3, 2 = cheia (sem cor para diferenciar)
  ctx.save(); ctx.translate(x, y); ctx.scale(escala, escala);
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(11, -1, 5, 4); ctx.quadraticCurveTo(0, 8, -5, 4); ctx.quadraticCurveTo(-11, -1, 0, -13);
  ctx.fillStyle = "#0b0b0e"; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = "#e8b23a"; const h = 21 * (nivel + 1) / 3; ctx.fillRect(-12, 8 - h, 24, h); ctx.restore();   // a tinta dourada sobe de baixo para cima
  ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 1.4 / escala; ctx.stroke(); ctx.restore();
}
const DURACAO_ANIM_DIFIC = 1.8, TRANCA_ANIM_DIFIC = 0.5;   // segundos: a conquista inteira, e quanto tempo o cadeado fica balançando antes de abrir
const easeBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };   // começa em 0, passa um pouco de 1 e assenta em 1 (efeito de "pulinho")
const tempoAnimDific = k => animDific && animDific.ks.includes(k) ? (performance.now() - animDific.t0) / 1000 : -1;   // segundos desde o começo da conquista deste cartão (-1 = sem animação)
const dificTrancada = k => !dificLiberada(k) || (tempoAnimDific(k) >= 0 && tempoAnimDific(k) < TRANCA_ANIM_DIFIC);   // durante o balançar do cadeado o cartão ainda conta como trancado
function iniciarAnimDific() {                      // ao abrir a janela: dificuldades liberadas que o jogador ainda não "viu" ganham a animação
  const novas = dificPendentes();
  if (!novas.length) return;
  animDific = { ks: novas, t0: performance.now() };
  setTimeout(() => som("bau"), TRANCA_ANIM_DIFIC * 1000);   // o som toca quando o cadeado abre
}
function desenharCadeado(x, y, escala, cor, abre = 0) {   // cadeado de traços: corpo cheio + argola (abre > 0 levanta a argola)
  ctx.save(); ctx.translate(x, y); ctx.scale(escala, escala);
  ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -2 - abre * 5); ctx.lineTo(-6, -7 - abre * 5); ctx.arc(0, -7 - abre * 5, 6, Math.PI, 0); ctx.lineTo(6, -2 - (abre ? abre * 5 : 0)); ctx.stroke();
  ctx.fillRect(-9, -2, 18, 14);
  ctx.fillStyle = "#14110f"; ctx.beginPath(); ctx.arc(0, 4, 2.2, 0, 7); ctx.fill(); ctx.fillRect(-0.9, 4, 1.8, 4.5);
  ctx.restore();
}
function aureolaCaixa(x, y, w, h, raio, cor, forca) {   // brilho barato (sem shadowBlur): três contornos largos e bem transparentes em volta da caixa
  ctx.save(); ctx.strokeStyle = cor;
  [[8, 0.05], [5, 0.08], [2.6, 0.13]].forEach(([lw, a]) => { ctx.globalAlpha = a * forca; ctx.lineWidth = lw; caixaRedonda(x, y, w, h, raio); ctx.stroke(); });
  ctx.restore();
}
function desenharJanelaDific() {                    // Lobby 2.0: janela leve (tinta preta, contorno fino, cantos redondos); um cartão por dificuldade; gota = quão difícil é; trancadas mostram cadeado e o que falta
  const OURO = "#e8b23a", cd = corDragao();         // dourado = marca; cd = cor do dragão escolhido (detalhes e brilho)
  ctx.fillStyle = "rgba(8,6,5,.82)"; ctx.fillRect(0, 0, W, H);
  caixaRedonda(26, 112, 308, 420, 22); ctx.fillStyle = "rgba(13,10,9,.97)"; ctx.fill();
  ctx.save(); ctx.clip();                           // um clarão do dragão escolhido vindo do alto, só por dentro do painel
  const gp = ctx.createRadialGradient(CX, 112, 6, CX, 112, 260); gp.addColorStop(0, corAlfa(cd, 0.2)); gp.addColorStop(1, corAlfa(cd, 0));
  ctx.fillStyle = gp; ctx.fillRect(26, 112, 308, 420); ctx.restore();
  aureolaCaixa(26, 112, 308, 420, 22, cd, 0.55);
  caixaRedonda(26, 112, 308, 420, 22); ctx.strokeStyle = corAlfa(OURO, 0.7); ctx.lineWidth = 1.2; ctx.stroke();
  textoCentral("DIFICULDADE", CX, 152, "bold 21px system-ui, sans-serif", OURO);
  { const g = ctx.createLinearGradient(CX - 76, 0, CX + 76, 0); g.addColorStop(0, corAlfa(cd, 0)); g.addColorStop(0.5, corAlfa(cd, 0.95)); g.addColorStop(1, corAlfa(cd, 0));   // filete de pincel sob o título, na cor do dragão
    ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(CX - 76, 164); ctx.lineTo(CX + 76, 164); ctx.stroke(); }
  const agora = performance.now();
  DIFICULDADES.forEach((d, k) => {
    const r = cartaoDific(k), trancada = dificTrancada(k), sel = k === dificSel && !trancada, an = tempoAnimDific(k);
    const tremor = dificTremor && dificTremor.k === k && agora - dificTremor.t0 < 320 ? Math.sin((agora - dificTremor.t0) / 22) * 6 * (1 - (agora - dificTremor.t0) / 320) : 0;   // balançada de lado quando toca num trancado
    pressao("dific" + k, r.x, r.y, r.w, r.h, !trancada);
    ctx.translate(tremor, 0);
    caixaRedonda(r.x, r.y, r.w, r.h, 16);
    ctx.fillStyle = trancada ? "rgba(242,227,198,.02)" : "rgba(242,227,198,.045)"; ctx.fill();
    if (sel) { ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = cd; ctx.fill(); ctx.restore(); aureolaCaixa(r.x, r.y, r.w, r.h, 16, cd, 1); }   // escolhida: leve tom e brilho do dragão
    caixaRedonda(r.x, r.y, r.w, r.h, 16);
    ctx.strokeStyle = sel ? cd : trancada ? "rgba(242,227,198,.14)" : corAlfa(OURO, 0.38); ctx.lineWidth = sel ? 1.6 : 1; ctx.stroke();
    ctx.textAlign = "left";
    ctx.font = "bold 18px system-ui, sans-serif"; ctx.fillStyle = trancada ? "#8c7f6e" : sel ? cd : "#f2e3c6"; ctx.fillText(d.nome.toUpperCase(), r.x + 18, r.y + 28);
    if (trancada) {                                  // o que falta para liberar
      const P = perfilJogador, sumiLib = dificLiberada(1);
      ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = "#cbbfa9";
      const cel = !!PROG_PROPRIA[DRAGOES[dragaoSel].id], nomeDrag = PROG_PROPRIA[DRAGOES[dragaoSel].id];   // no Jade e no Celestial a liberação é pelo progresso do próprio dragão
      ctx.fillText(cel ? "Vença o " + nomeDrag + " na " + (d.id === "medio" ? "Aguada." : "Sumi.") : d.id === "medio" ? "Alcance o nível " + NIVEL_SUMI + " da conta." : "Vença uma partida na Sumi.", r.x + 18, r.y + 49);
      ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillStyle = OURO;
      ctx.fillText(cel ? (d.id === "medio" ? "Ainda sem vitórias na Aguada" : sumiLib ? "Ainda sem vitórias na Sumi" : "Libere a Sumi primeiro") : d.id === "medio" ? "Nível da conta: " + Math.min(P.nivel, NIVEL_SUMI) + " / " + NIVEL_SUMI : sumiLib ? "Ainda sem vitórias na Sumi" : "Libere a Sumi primeiro", r.x + 18, r.y + 69);
      const ang = an >= 0 ? Math.sin(an * 55) * 0.3 * (1 - an / TRANCA_ANIM_DIFIC) : 0;   // cadeado balança antes de abrir (só durante a conquista)
      ctx.save(); ctx.translate(r.x + r.w - 34, r.y + 42); ctx.rotate(ang); desenharCadeado(0, 0, 1.5, "#8c7f6e"); ctx.restore();
    } else {
      ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = "#f2e3c6"; ctx.fillText(TEXTO_DIFIC[k], r.x + 18, r.y + 49);
      ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillStyle = "#cbbfa9";
      ctx.fillText("XP " + d.xp * 100 + "%  ·  " + "recorde e nível próprios", r.x + 18, r.y + 69);   // cada dificuldade (e cada dragão) tem o seu recorde e o seu nível
      const t = an - TRANCA_ANIM_DIFIC;              // t = segundos desde que o cadeado abriu (só existe durante a conquista)
      desenharGota(r.x + r.w - 34, r.y + 42, k, 1.7 * (an >= 0 && t < 0.4 ? easeBack(Math.max(0, t) / 0.4) : 1));   // a gota "pula" ao ser liberada
      if (an >= 0 && t >= 0 && t < 1.3) {            // efeitos da conquista: cadeado que se abre e sobe, anel dourado, faíscas e borda piscando
        const cx = r.x + r.w - 34, cy = r.y + 42, f = t / 1.3;
        if (t < 0.3) { ctx.save(); ctx.globalAlpha = 1 - t / 0.3; desenharCadeado(cx, cy - t * 70, 1.5, "#e8b23a", Math.min(1, t * 8)); ctx.restore(); }
        ctx.strokeStyle = "#ffe08a"; ctx.globalAlpha = 0.85 * (1 - f); ctx.lineWidth = 3 - 2 * f; ctx.beginPath(); ctx.arc(cx, cy, 10 + f * 50, 0, 7); ctx.stroke();
        ctx.fillStyle = "#ffe08a"; for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4 + 0.3, dist = 14 + f * 42; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 2.4 * (1 - f), 0, 7); ctx.fill(); }
        ctx.globalAlpha = 0.9 * (1 - f); ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 3; caixaRedonda(r.x, r.y, r.w, r.h, 16); ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (an >= 1 && !perfilJogador.dificVistas.includes(chaveVista(k))) { perfilJogador.dificVistas.push(chaveVista(k)); salvarPerfil(); }   // a conquista já rodou o bastante: marca como vista
    }
    ctx.restore();
  });
  if (animDific && (agora - animDific.t0) / 1000 > DURACAO_ANIM_DIFIC) animDific = null;   // acabou
  { const r = FECHAR_DIFIC; caixaRedonda(r.x, r.y, r.w, r.h, r.h / 2); ctx.fillStyle = "rgba(242,227,198,.05)"; ctx.fill(); ctx.strokeStyle = corAlfa(OURO, 0.65); ctx.lineWidth = 1.2; ctx.stroke();   // FECHAR: pílula de contorno dourado fino, como o botão de dificuldade do lobby
    textoCentral("FECHAR", r.x + r.w / 2, r.y + 25, "bold 14px system-ui, sans-serif", "#fff0d2"); }
  { const q = INFINITO_DIFIC;                       // opção INFINITO: pílula que ganha o brilho e a cor do dragão, com a caixinha marcada, quando ligada
    if (infinito) aureolaCaixa(q.x, q.y, q.w, q.h, q.h / 2, cd, 1);
    caixaRedonda(q.x, q.y, q.w, q.h, q.h / 2); ctx.fillStyle = "rgba(242,227,198,.05)"; ctx.fill();
    if (infinito) { ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = cd; ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = infinito ? cd : corAlfa(OURO, 0.4); ctx.lineWidth = infinito ? 1.6 : 1; ctx.stroke();
    caixaRedonda(q.x + 14, q.y + 11, 16, 16, 5); ctx.fillStyle = infinito ? cd : "rgba(8,6,5,.6)"; ctx.fill(); ctx.strokeStyle = infinito ? cd : corAlfa(OURO, 0.85); ctx.lineWidth = 1.4; ctx.stroke();
    if (infinito) { ctx.beginPath(); ctx.moveTo(q.x + 17.5, q.y + 19); ctx.lineTo(q.x + 21.5, q.y + 23.5); ctx.lineTo(q.x + 27, q.y + 14.5); ctx.strokeStyle = "#0d0a09"; ctx.lineWidth = 2.3; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); }
    textoCentral("INFINITO", q.x + 84, q.y + 25, "bold 14px system-ui, sans-serif", infinito ? "#fff0d2" : "#f2e3c6"); }
}
