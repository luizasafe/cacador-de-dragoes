// Caçador de Dragão · aba Perfil, instalação e créditos
const BOTAO_EXPORTAR = { x: 24, y: 412, w: 152, h: 44 }, BOTAO_IMPORTAR = { x: 184, y: 412, w: 152, h: 44 };   // pílulas principais (a área de toque é a própria pílula: 44 px)
const BOTAO_INSTALAR = { x: 50, y: 482, w: 260, h: 44 };                  // área de toque de "Adicionar à Tela Inicial" (a pílula desenhada é menor, no meio)
const BOTAO_CREDITOS = { x: 100, y: 526, w: 160, h: 44 };                 // área de toque de "Créditos"; termina em 570, acima da barra de baixo (578)
function desenharPerfil() {
  const p = perfilJogador, M = progressoAtual(), cd = corDragao();   // M = nível e recordes do dragão + dificuldade escolhidos; p = a conta (só para os desbloqueios)
  textoCentral("PERFIL DO JOGADOR", CX, 98, "bold 18px system-ui, sans-serif", "#e8b23a");
  textoCentral(DRAGOES[dragaoSel].nome.toUpperCase() + "  ·  " + D().nome.toUpperCase() + (infinito ? "  ·  INFINITO" : ""), CX, 114, "bold 10px system-ui, sans-serif", "#b5a891");
  // --- cartão do jogador: painel arredondado, contorno fino, fundo translúcido ---
  const y0 = 126;
  caixaRedonda(24, y0, 312, 94, 14); ctx.fillStyle = "rgba(24,19,15,.62)"; ctx.fill(); ctx.strokeStyle = corAlfa(cd, 0.35); ctx.lineWidth = 1; ctx.stroke();
  textoCentral("CAÇADOR", CX, y0 + 30, "bold 20px system-ui, sans-serif", "#fff0d2");
  textoCentral("NÍVEL " + M.nivel + "  ·  " + M.xp.toLocaleString("pt-BR") + " XP", CX, y0 + 50, "bold 13px system-ui, sans-serif", "#e8b23a");
  const ini = xpDoNivel(M.nivel), meta = xpDoNivel(M.nivel + 1), frac = Math.max(0, Math.min(1, (M.xp - ini) / (meta - ini)));   // quanto falta para o próximo nível
  caixaRedonda(48, y0 + 59, 264, 5, 2.5); ctx.fillStyle = "rgba(242,227,198,.14)"; ctx.fill();   // barra de XP fina
  { const w = 264 * frac * barraEntrada(); if (w > 0.5) { ctx.save(); ctx.shadowColor = corAlfa(cd, 0.85); ctx.shadowBlur = 8; caixaRedonda(48, y0 + 59, Math.max(5, w), 5, 2.5); ctx.fillStyle = cd; ctx.fill(); ctx.restore(); } }   // preenchimento na cor do dragão, com brilho
  const proxima = ARMAS_DECK.filter(i => nivelDe(i) > p.nivel).sort((a, b) => nivelDe(a) - nivelDe(b))[0];
  textoCentral("Conta: nível " + p.nivel + "  ·  " + (proxima !== undefined ? "Próxima carta: " + ARMAS[proxima].curto + " (nível " + nivelDe(proxima) + ")" : "Todas as cartas desbloqueadas!"), CX, y0 + 83, "9px system-ui, sans-serif", "#b5a891");
  // --- estatísticas: cartões leves na mesma grade de 2 colunas ---
  const mmss = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  const linhas = infinito ? [["PARTIDAS INFINITAS", M.derrotas], ["MELHOR PONTUAÇÃO", M.pontos.toLocaleString("pt-BR")], ["PARTES DESTRUÍDAS", M.partes.toLocaleString("pt-BR")], ["MAIOR TEMPO SOBREVIVIDO", mmss(M.tempo)]]   // Infinito: não existe vitória
    : [["VITÓRIAS", M.vitorias], ["DERROTAS", M.derrotas], ["MELHOR PONTUAÇÃO", M.pontos.toLocaleString("pt-BR")], ["PARTES DESTRUÍDAS", M.partes.toLocaleString("pt-BR")], ["MAIOR TEMPO SOBREVIVIDO", mmss(M.tempo)], ["VITÓRIA MAIS RÁPIDA", M.rapida ? mmss(M.rapida) : "—"]];
  linhas.forEach((v, k) => {
    const x = 24 + (k % 2) * 160, y = 232 + Math.floor(k / 2) * 58;
    caixaRedonda(x, y, 152, 50, 12); ctx.fillStyle = "rgba(24,19,15,.5)"; ctx.fill(); ctx.strokeStyle = "rgba(242,227,198,.12)"; ctx.lineWidth = 1; ctx.stroke();
    textoCentral(String(v[1]), x + 76, y + 25, "bold 18px system-ui, sans-serif", "#fff0d2");
    textoCentral(v[0], x + 76, y + 41, "bold 8px system-ui, sans-serif", "#8c7f6e");
  });
  // --- EXPORTAR / IMPORTAR: pílulas na cor do dragão (a lógica de exportar e importar não mudou) ---
  [["EXPORTAR PROGRESSO", BOTAO_EXPORTAR, "perfilExp"], ["IMPORTAR PROGRESSO", BOTAO_IMPORTAR, "perfilImp"]].forEach(([t, r, id]) => {
    pressao(id, r.x, r.y, r.w, r.h);
    ctx.save(); ctx.shadowColor = corAlfa(cd, 0.5); ctx.shadowBlur = 8; pilula(r.x, r.y, r.w, r.h, corAlfa(cd, 0.16), cd, 1.3); ctx.restore();
    textoCentral(t, r.x + r.w / 2, r.y + 26, "bold 10px system-ui, sans-serif", "#fff0d2"); ctx.restore();
  });
  textoCentral("Salvo neste aparelho. Exporte para não perder o progresso.", CX, 474, "9px system-ui, sans-serif", "#8c7f6e");
  // --- botões secundários: pílulas menores e discretas (a área de toque é maior que o desenho) ---
  [["ADICIONAR À TELA INICIAL", BOTAO_INSTALAR, "instalar", 220, 30], ["CRÉDITOS", BOTAO_CREDITOS, "creditos", 120, 28]].forEach(([t, r, id, w, h]) => {
    const px = r.x + (r.w - w) / 2, py = r.y + (r.h - h) / 2;
    pressao(id, r.x, r.y, r.w, r.h);
    pilula(px, py, w, h, "rgba(16,12,10,.45)", "rgba(242,227,198,.20)", 1);
    textoCentral(t, r.x + r.w / 2, py + h / 2 + 3.5, "bold 9px system-ui, sans-serif", "#b5a891"); ctx.restore();
  });
  if (creditosAbertos) desenharCreditos();
  if (instalarAberto) desenharInstalar();
}
let promptInstalar = null, pedidoInstalar = false, appInstalado = false;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); promptInstalar = e; });   // Android/Chrome: guarda o convite de instalação
addEventListener("appinstalled", () => { promptInstalar = null; appInstalado = true; });
const jaInstalado = () => appInstalado || navigator.standalone === true || ["standalone", "fullscreen", "minimal-ui"].some(m => matchMedia("(display-mode: " + m + ")").matches);
const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function abrirInstalar() {
  if (jaInstalado()) instalarAberto = "instalado";
  else if (ehIOS()) instalarAberto = "ios";
  else if (promptInstalar) pedidoInstalar = true;      // o convite só pode abrir dentro de um "click": veja o ouvinte abaixo
  else instalarAberto = "android";
}
addEventListener("click", () => {
  if (!pedidoInstalar) return; pedidoInstalar = false;
  const e = promptInstalar; promptInstalar = null; if (!e) return;
  try { e.prompt(); e.userChoice.then(r => { if (r.outcome === "accepted") appInstalado = true; }); } catch (err) { instalarAberto = "android"; }
});
function desenharInstalar() {                                              // cobre o Perfil inteiro; qualquer toque fecha
  ctx.fillStyle = "#14110f"; ctx.fillRect(0, 80, W, 498);
  textoCentral("TELA INICIAL", CX, 130, "bold 22px system-ui", "#e8b23a");
  ctx.fillStyle = "#72552b"; ctx.fillRect(CX - 40, 144, 80, 2);
  const T = { instalado: ["O jogo já está instalado", "neste aparelho.", "", "Abra-o pelo ícone na sua tela inicial."],
    ios: ["Para instalar no iPhone, abra este", "jogo pelo Safari e faça:", "", "1. Toque em Compartilhar (□↑)", "2. Role e toque em", "\"Adicionar à Tela de Início\"", "3. Toque em Adicionar"],
    android: ["Para instalar no Android:", "", "1. Abra o menu do navegador (⋮)", "2. Toque em \"Instalar aplicativo\"", "ou \"Adicionar à tela inicial\"", "3. Confirme"] }[instalarAberto] || [];
  T.forEach((l, k) => textoCentral(l, CX, 210 + k * 30, k < 2 && instalarAberto !== "android" || instalarAberto === "android" && k === 0 ? "bold 15px system-ui" : "15px system-ui", "#f2e3c6"));
  textoCentral("Toque para fechar", CX, 562, "9px system-ui", "#6f6556");
}
const COLABORADORES = ["Erick Terrinha", "Ricardo Gomes", "Isaque Coelho", "Eduardo Barbosa", "Lorena Camelo"];           // pode editar à vontade: só a assinatura é protegida
function desenharCreditos() {                                              // cobre o Perfil inteiro; qualquer toque fecha
  ctx.fillStyle = "#14110f"; ctx.fillRect(0, 80, W, 498);
  textoCentral("CRÉDITOS", CX, 130, "bold 22px system-ui", "#e8b23a");
  ctx.fillStyle = "#72552b"; ctx.fillRect(CX - 40, 144, 80, 2);
  textoCentral("DESENVOLVEDOR", CX, 192, "bold 10px system-ui", "#8c7f6e");
  const np = _n().split(" "); textoCentral(np[0] + " " + np[np.length - 1], CX, 224, "bold 26px system-ui", "#fff0d2");   // primeiro + último nome
  textoCentral("COLABORADORES", CX, 288, "bold 10px system-ui", "#8c7f6e");
  COLABORADORES.forEach((nome, k) => textoCentral(nome, CX, 322 + k * 34, "bold 19px system-ui", "#f2e3c6"));
  textoCentral("Caçador de Dragão  ·  v" + VERSAO, CX, 500, "10px system-ui", "#8c7f6e");
  textoCentral("© 2026 " + _n() + ". Todos os direitos reservados.", CX, 518, "9px system-ui", "#8c7f6e");
  textoCentral("Toque para fechar", CX, 562, "9px system-ui", "#6f6556");
}
function desenharAvisoRapido() {                  // faixa vermelha que desce do topo, fica um pouco e some
  const idade = idadeAviso(); if (!avisoRapido || idade > DURACAO_AVISO) return;
  const entra = Math.min(1, idade / 0.18), sai = Math.min(1, (DURACAO_AVISO - idade) / 0.35), y = 14 - 70 * (1 - (1 - (1 - entra) * (1 - entra)));
  ctx.save(); ctx.globalAlpha = sai; ctx.translate(0, y);
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 12; ctx.fillStyle = "#7a2a24"; ctx.fillRect(14, 0, 332, 56); ctx.shadowBlur = 0;
  ctx.strokeStyle = "#f2c45b"; ctx.lineWidth = 2; ctx.strokeRect(14, 0, 332, 56);
  ctx.fillStyle = "#f2c45b"; ctx.beginPath(); ctx.moveTo(34, 14); ctx.lineTo(46, 38); ctx.lineTo(22, 38); ctx.closePath(); ctx.fill();   // triângulo de alerta
  ctx.fillStyle = "#7a2a24"; ctx.fillRect(33, 22, 2.4, 9); ctx.fillRect(33, 33, 2.4, 2.4);
  ctx.textAlign = "left"; ctx.fillStyle = "#fff2d5"; ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillText(avisoRapido.texto, 58, 24);
  ctx.fillStyle = "#f0d9b5"; ctx.font = "10px system-ui, sans-serif"; ctx.fillText(avisoRapido.sub, 58, 42);
  ctx.restore();
}
