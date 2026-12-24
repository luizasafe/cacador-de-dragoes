// Caçador de Dragão · barra de baixo
// Ícones da barra, em traço fino, desenhados em volta do ponto (0,0) numa área de 20x20.
const ICONES_ABA = {
  inicio() { ctx.moveTo(-10, -1); ctx.lineTo(0, -10); ctx.lineTo(10, -1);                    // telhado
    ctx.moveTo(-7, -3); ctx.lineTo(-7, 9); ctx.lineTo(7, 9); ctx.lineTo(7, -3);             // paredes
    ctx.moveTo(-2.5, 9); ctx.lineTo(-2.5, 3); ctx.lineTo(2.5, 3); ctx.lineTo(2.5, 9); },    // porta
  arsenal() { for (const l of [1, -1]) {                                                    // duas espadas cruzadas (l espelha)
    ctx.moveTo(-9 * l, -9); ctx.lineTo(9 * l, 9); ctx.moveTo(2 * l, 8); ctx.lineTo(8 * l, 2); } },
  herois() { ctx.moveTo(0, -10); ctx.quadraticCurveTo(1.5, -1.5, 10, 0); ctx.quadraticCurveTo(1.5, 1.5, 0, 10);
    ctx.quadraticCurveTo(-1.5, 1.5, -10, 0); ctx.quadraticCurveTo(-1.5, -1.5, 0, -10); },    // estrela de 4 pontas
  perfil() { ctx.arc(0, -4, 4.5, 0, Math.PI * 2);                                           // cabeça
    ctx.moveTo(-8, 9); ctx.bezierCurveTo(-8, 0, 8, 0, 8, 9); }                               // ombros
};
function desenharNavegacao() {
  ctx.fillStyle = "rgba(10,8,7,.62)"; ctx.fillRect(-20, 578, W + 40, 62 + foraBase + 40);   // escuro translúcido: deixa passar um pouco do cenário; sangria lateral e embaixo
  ctx.fillStyle = "rgba(242,227,198,.12)"; ctx.fillRect(-20, 578, W + 40, 1);    // fio claro separando a barra da tela
  const larg = W / ABAS.length;                     // 4 abas: 360 / 4 = 90 de largura cada
  const atual = menuArmas ? "arsenal" : menuHerois ? "herois" : menuPerfil ? "perfil" : "inicio";
  ABAS.forEach((aba, i) => {
    const x = i * larg, cx = x + larg / 2, ativa = aba.id === atual;
    const apertada = toqueAtual !== null && dentroDe(toqueAtual, { x, y: 578, w: larg, h: 62 + foraBase });   // resposta ao toque que não depende de movimento
    popSeMudou("nav" + i, ativa);
    pressao("nav" + i, x, 578, larg, 62, !reduzirMov);     // com "reduzir movimento", o botão não encolhe
    ctx.save(); ctx.translate(cx, 599);
    ctx.strokeStyle = ativa ? "#f2c45b" : apertada ? "#f2e3c6" : "#b5a891"; ctx.lineWidth = 1.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (ativa) { ctx.shadowColor = "rgba(242,196,91,.9)"; ctx.shadowBlur = 9; }   // só o ícone da aba aberta fica "aceso"
    ctx.beginPath(); ICONES_ABA[aba.id](); ctx.stroke();
    ctx.restore();
    textoCentral(aba.nome, cx, 625, "bold 11px system-ui, sans-serif", ativa || apertada ? "#f2e3c6" : "#b5a891");
    if (ativa) { ctx.fillStyle = "#f2c45b"; ctx.fillRect(cx - 14, 631, 28, 1.5); }   // linha fina embaixo
    ctx.restore();                                         // fecha o grupo aberto por pressao
  });
}
const iconeDragao = i => { const d = i - dragaoSel; return { x: CX + (d === 0 ? -22 : d > 0 ? 22 : -66), y: 362, w: 44, h: 44 }; };   // área de toque: 44x44 em volta de cada círculo (vizinhos a 42 px do centro; a área deles cresce para fora, sem tomar a do centro)
const BOTAO_DIFIC = { x: 75, y: 408, w: 210, h: 32 };                                                      // abre a janela de escolha da dificuldade
function passarDragao(d) { dragaoSel = (dragaoSel + d + DRAGOES.length) % DRAGOES.length; guardar("dragaoSel", dragaoSel); while (dificSel > 0 && !dificLiberada(dificSel)) dificSel--; guardar("dificSel", dificSel); som("carta"); }   // se a dificuldade escolhida está trancada neste dragão (o Celestial tem progressão própria), desce para a maior liberada
