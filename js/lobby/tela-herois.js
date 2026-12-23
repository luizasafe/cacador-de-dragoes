// Caçador de Dragão · aba Heróis
function auraHeroi(h, cx, cy) {                     // detalhe vivo atrás do brasão: tudo calculado de "tempo" (nada guardado); cada herói tem o seu
  const T = tempo, id = h.id;
  ctx.save();
  if (id === "sol") {                               // raios de luz girando bem devagar + brasas subindo
    ctx.translate(cx, cy); ctx.rotate(T * 0.06);
    for (let k = 0; k < 12; k++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(-5, -62); ctx.lineTo(5, -62); ctx.lineTo(16, -168); ctx.lineTo(-16, -168); ctx.closePath(); ctx.fillStyle = "rgba(255,190,70," + (0.035 + 0.03 * Math.sin(T * 0.9 + k * 1.7)) + ")"; ctx.fill(); }
  }
  ctx.restore(); ctx.save();
  const N = id === "tinta" ? 18 : id === "sol" ? 22 : 10;
  for (let j = 0; j < N; j++) {
    const vel = id === "sol" ? 0.11 : id === "tinta" ? 0.06 : 0.04, u = (T * vel + sorteioFixo(j + 500)) % 1;
    const x = cx + (sorteioFixo(j + 520) - 0.5) * 230 + Math.sin(T * 0.8 + j * 2.1) * 7, y = cy + 110 - u * 230, a = Math.sin(u * Math.PI);
    const r = 1 + sorteioFixo(j + 540) * (id === "tinta" ? 3 : 2.2);
    if (id === "tinta") {                           // gotas de tinta: violeta e brancas, as maiores alongadas
      ctx.fillStyle = j % 3 ? "rgba(169,139,255," + (a * 0.55) + ")" : "rgba(255,255,255," + (a * 0.35) + ")";
      ctx.beginPath(); ctx.ellipse(x, y, r, r * (j % 4 ? 1 : 1.7), 0, 0, 7); ctx.fill();
    } else if (id === "sol") {                      // brasas douradas
      ctx.fillStyle = "rgba(" + (j % 2 ? "255,200,90" : "255,140,50") + "," + (a * 0.7) + ")"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    } else { ctx.fillStyle = "rgba(190,175,150," + (a * 0.25) + ")"; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.fill(); }   // ???: poeira cinza
  }
  ctx.restore();
}
function glifoMedalhao(h, cx, cy, r, cor) {         // símbolo pequeno de cada herói, para o medalhão
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (h.id === "tinta") { ctx.beginPath(); ctx.moveTo(0, -r * 0.55); ctx.quadraticCurveTo(r * 0.55, r * 0.05, 0, r * 0.5); ctx.quadraticCurveTo(-r * 0.55, r * 0.05, 0, -r * 0.55); ctx.closePath(); ctx.fill(); }   // gota de tinta
  else if (h.id === "sol") { ctx.beginPath(); ctx.arc(0, 0, r * 0.26, 0, 7); ctx.fill(); ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.moveTo(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); } ctx.stroke(); }   // sol com raios
  else { ctx.font = "bold " + Math.round(r * 1.0) + "px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("?", 0, r * 0.34); }
  ctx.restore();
}
function desenharSelecaoHeroi() {
  const h = HEROIS[heroiVisto], livre = heroiLiberado(h), T = h.tema, cd = T.acento, bob = reduzirMov ? 0 : Math.sin(tempo * 1.3) * 2.5;
  // --- medalhões no topo: trocam de herói (o escolhido fica maior e aceso; o ponto dourado marca o herói em uso) ---
  HEROIS.forEach((H, i) => {
    const r = MEDALHAO(i), cx = r.x + r.w / 2, cy = r.y + r.h / 2, sel = i === heroiVisto, lib = heroiLiberado(H), uso = i === heroiSel, TT = H.tema;
    popSeMudou("medalhao" + i, sel); pressao("medalhao" + i, r.x, r.y, r.w, r.h);
    ctx.globalAlpha = sel ? 1 : 0.62;
    ctx.save(); if (sel) { ctx.shadowColor = corAlfa(TT.acento, 0.85); ctx.shadowBlur = 12; }
    ctx.beginPath(); ctx.arc(cx, cy, sel ? 19 : 16, 0, 7); ctx.fillStyle = "#0b0907"; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, sel ? 19 : 16, 0, 7); ctx.strokeStyle = sel ? TT.acento : corAlfa(TT.acento, 0.55); ctx.lineWidth = sel ? 2 : 1.2; ctx.stroke();
    if (lib || H.emBreve) glifoMedalhao(H, cx, cy, sel ? 19 : 16, sel ? TT.claro : TT.acento); else desenharCadeado(cx, cy - 1, 0.7, "#cbbfa9");
    ctx.globalAlpha = 1;
    if (uso) { ctx.fillStyle = "#e8b23a"; ctx.beginPath(); ctx.arc(cx, r.y + r.h + 1, 2.4, 0, 7); ctx.fill(); }
    ctx.restore();
  });
  // --- nome em dois níveis e a fala do herói ---
  const esp = t => [...t].join("\u200A");
  textoCentral(esp(h.nomeAlto), CX, 132, "bold 10px system-ui, sans-serif", corAlfa(T.claro, 0.8));
  ctx.fillStyle = corAlfa(cd, 0.35); { const w = ctx.measureText(esp(h.nomeAlto)).width / 2; ctx.fillRect(22, 128, CX - w - 10 - 22, 1); ctx.fillRect(CX + w + 10, 128, W - 22 - (CX + w + 10), 1); }
  ctx.save(); ctx.shadowColor = corAlfa(cd, 0.8); ctx.shadowBlur = 12;
  textoCentral(h.nomeGrande, CX, 160, "bold " + (h.nomeGrande.length > 8 ? 26 : 32) + "px system-ui, sans-serif", T.claro);
  ctx.restore();
  textoCentral("“" + h.fala + "”", CX, 180, "italic 11px system-ui, sans-serif", "#cbbfa9");
  // --- brasão (menor, para sobrar espaço) com o detalhe vivo atrás ---
  const CYB = 258;
  auraHeroi(h, CX, CYB + bob);
  if (h.retrato && !h.emBreve) { ctx.save(); ctx.translate(CX, CYB + bob); ctx.scale(0.76, 0.76); ctx.translate(-CX, -218); h.retrato(); ctx.restore(); }
  else { ctx.save(); ctx.translate(CX, CYB + bob); ctx.scale(1.7, 1.7); ctx.translate(-CX, -CY); (h.selo || desenharSelo)(); if (!h.emBreve) h.desenhar(); ctx.restore(); }
  if (h.emBreve) textoCentral("?", CX, CYB + 18, "bold 52px system-ui, sans-serif", "#8c7f6e");
  // --- habilidade ---
  { const y = 330, hh = 26; pilula(24, y, 312, hh, "rgba(16,12,10,.45)", corAlfa(cd, 0.45), 1);
    ctx.font = "bold 11px system-ui, sans-serif"; const w1 = ctx.measureText(h.habNome).width; ctx.font = "10px system-ui, sans-serif"; const dt = " · " + h.habTxt(), w2 = ctx.measureText(dt).width, x0 = CX - (w1 + w2) / 2;
    ctx.textAlign = "left"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillStyle = T.claro; ctx.fillText(h.habNome, x0, y + 17);
    ctx.font = "10px system-ui, sans-serif"; ctx.fillStyle = "#cbbfa9"; ctx.fillText(dt, x0 + w1, y + 17); }
  textoCentral("ARMA INICIAL", CX, 374, "bold 11px system-ui, sans-serif", "#b5a891");
  ctx.fillStyle = corAlfa(cd, 0.3); ctx.fillRect(20, 370, CX - 64 - 20, 1); ctx.fillRect(CX + 64, 370, W - 20 - (CX + 64), 1);
  for (let k = 0; k < 3; k++) {
    const r = slotArma(k), nome = livre ? h.armas[k] : null, marcada = livre && armaDoHeroi(h) === nome, aberta = livre && armaLiberada(h, k), cx = r.x + r.w / 2;
    popSeMudou("slotArma" + k, marcada);              // trocou a arma inicial: o espaço dá um pulinho
    pressao("slotArma" + k, r.x, r.y, r.w, r.h, aberta);
    if (marcada) { ctx.save(); ctx.shadowColor = corAlfa(cd, 0.75); ctx.shadowBlur = 10; caixaRedonda(r.x, r.y, r.w, r.h, 10); ctx.fillStyle = "#211a14"; ctx.fill(); ctx.restore(); }
    else { caixaRedonda(r.x, r.y, r.w, r.h, 10); ctx.fillStyle = "#171412"; ctx.fill(); }
    caixaRedonda(r.x, r.y, r.w, r.h, 10); ctx.strokeStyle = marcada ? T.claro : "rgba(242,227,198,.22)"; ctx.lineWidth = marcada ? 1.8 : 1; ctx.stroke();
    if (nome) {
      const A = ARMAS[indiceArma(nome)], nv = nivelCarta(A);
      ctx.globalAlpha = aberta ? 1 : 0.28;          // arma bloqueada aparece apagada, para você ver o que vem
      desenharArmaCarta(A.estilo, cx, r.y + 38, 0.95);
      ctx.globalAlpha = 1;
      if (!aberta) desenharCadeado(cx, r.y + 38, 1, "#e8d9bb");
      textoCentral(A.curto, cx, r.y + (aberta ? 84 : 74), "bold 11px system-ui, sans-serif", aberta ? "#f7ead2" : "#8c7f6e");
      if (!aberta) textoCentral("NÍVEL " + h.nivelArmas[k], cx, r.y + 88, "bold 10px system-ui, sans-serif", "#e8b23a");
      if (nv > 0) textoCentral("Nv" + nv, r.x + r.w - 16, r.y + 14, "bold 9px system-ui, sans-serif", "#ffcf55");
    } else desenharCadeado(cx, r.y + 46, 1, "#8c7f6e");
    ctx.restore();
  }
  textoCentral(livre ? ARMAS[indiceArma(armaDoHeroi(h))].desc : "Armas ainda desconhecidas", CX, 497, "12px system-ui, sans-serif", "#d6c8b1");
  textoCentral(avisoHeroi, CX, 514, "11px system-ui, sans-serif", "#e8b23a");
  const B = BOTAO_USAR, usando = heroiVisto === heroiSel;
  popSeMudou("usarHeroi", usando);
  pressao("usarHeroi", B.x, B.y, B.w, B.h, livre && !usando);
  if (livre && !usando) pilula(B.x, B.y, B.w, B.h, corAlfa(T.botao, 0.92), T.claro, 1.2);   // pode usar: pílula na cor do herói
  else pilula(B.x, B.y, B.w, B.h, "rgba(16,12,10,.45)", usando ? corAlfa(cd, 0.7) : "rgba(242,227,198,.2)", 1.2);
  textoCentral(usando ? "✓ HERÓI EM USO" : livre ? "USAR ESTE HERÓI" : "NÍVEL " + h.nivel + " · EM BREVE", CX, B.y + 25, "bold 13px system-ui, sans-serif", livre ? "#fff0d2" : "#a99a83");
  ctx.restore();
}
