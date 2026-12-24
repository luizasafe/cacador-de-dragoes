// Caçador de Dragão · medidor de FPS e painel de dano

// ===== 9. LOOP =====
// Contador de FPS (quadros por segundo): conta quantas vezes o loop rodou e, a cada meio segundo, divide pelo tempo que passou.
let fps = 0, quadros = 0, inicioContagem = performance.now();
function medirFps(agora) {
  quadros++;
  const passou = agora - inicioContagem;           // milissegundos desde o começo desta contagem
  if (passou >= 500) { fps = Math.round(quadros * 1000 / passou); quadros = 0; inicioContagem = agora; }
}
// Painel de dano (só no jogo): lista ao vivo do dano de cada arma nesta partida, do maior para o menor.
// Abre embaixo da barra do topo ou, com as estatísticas ligadas, embaixo delas.
// Cada linha: ícone, nome, valor, % do total e uma barra de fundo (a maior arma enche a linha toda). Vazio = "Sem dano ainda".
const PAINEL_DANO = { x: W - 14 - 168, get y() { const n = linhasEstats().length; return BARRA.y + 24 + (n ? n * 15 + 14 : 0); }, w: 168, linha: 20, maxLinhas: 6 };
function linhasDano() {                             // monta as linhas do painel (o desenho e o toque usam esta mesma conta)
  const P = PAINEL_DANO;
  let lista = Object.entries(danoArmas).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = lista.reduce((t, [, v]) => t + v, 0);
  if (lista.length > P.maxLinhas) {                         // muitas armas (Infinito): as menores viram uma linha só
    const resto = lista.slice(P.maxLinhas - 1);
    lista = lista.slice(0, P.maxLinhas - 1).concat([["+" + resto.length + " outras", resto.reduce((t, [, v]) => t + v, 0)]]);
  }
  const linhas = [];
  for (const [nome, v] of lista) {
    linhas.push({ nome, v, sub: false });
    if (nome === danoAberto && danoEfeitos[nome]) for (const [r, x] of Object.entries(danoEfeitos[nome]).filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1])) linhas.push({ nome: r, v: x, sub: true, base: v, dono: nome });
  }
  const dica = danoAberto === null && lista.length ? 14 : 0;
  return { lista, total, linhas, dica, altura: 26 + Math.max(1, linhas.length) * P.linha + 4 + dica };
}
function tocarPainelDano(p) {                       // toque dentro do painel: numa arma abre/fecha os efeitos dela
  const P = PAINEL_DANO, ln = linhasDano().linhas[Math.floor((p.y - P.y - 26) / P.linha)];
  if (ln && !ln.sub && ln.nome[0] !== "+") { danoAberto = danoAberto === ln.nome ? null : ln.nome; som("carta"); }
}
function desenharDano(TB) {
  const B = BOTAO_DANO;
  pressao("dano", B.x, B.y, B.w, B.h, !fim);
  pilulaB(B.x, B.y, B.w, B.h, corDragao(), verDano, TB.ativo);
  ctx.fillStyle = verDano ? TB.ativo : TB.texto; ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("Dano " + (verDano ? "▴" : "▾"), B.x + B.w / 2, B.y + 18); ctx.textAlign = "left"; ctx.restore();
  if (!verDano || fim) return;
  const P = PAINEL_DANO;
  const L = linhasDano(), lista = L.lista, total = L.total, linhas = L.linhas, altura = L.altura;
  ctx.save();
  caixaRedonda(P.x, P.y, P.w, altura, 14); ctx.fillStyle = "rgba(13,10,9,.94)"; ctx.fill();
  caixaRedonda(P.x + 0.5, P.y + 0.5, P.w - 1, altura - 1, 14); ctx.strokeStyle = corAlfa(corDragao(), 0.5); ctx.lineWidth = 1; ctx.stroke();
  caixaRedonda(P.x, P.y, P.w, altura, 14); ctx.clip();   // as barras de cada arma ficam dentro dos cantos redondos
  ctx.textAlign = "left"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillStyle = TB.ativo; ctx.fillText("DANO TOTAL", P.x + 8, P.y + 17);
  ctx.textAlign = "right"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillStyle = "#f2e3c6"; ctx.fillText(fmt(total), P.x + P.w - 8, P.y + 17);
  if (!linhas.length) { ctx.textAlign = "left"; ctx.font = "11px system-ui, sans-serif"; ctx.fillStyle = "#8c7f6e"; ctx.fillText("Sem dano ainda", P.x + 8, P.y + 26 + 14); }
  const maior = lista.length ? lista[0][1] : 1;
  linhas.forEach((ln, k) => {
    const y = P.y + 26 + k * P.linha, A = ARMAS.find(a => a.nome === (ln.sub ? ln.dono : ln.nome)), cor = A ? corDe(A) : "#a99a83";
    if (ln.sub) {                                          // linha de efeito (dentro da arma aberta): recuada, sem ícone, % em relação à arma
      ctx.globalAlpha = 0.22; ctx.fillStyle = cor; ctx.fillRect(P.x + 14, y + 1, (P.w - 18) * (ln.v / ln.base), P.linha - 2); ctx.globalAlpha = 1;
      ctx.textAlign = "left"; ctx.font = "10px system-ui, sans-serif"; ctx.fillStyle = "#e2d4ba"; ctx.fillText("· " + ln.nome.charAt(0).toUpperCase() + ln.nome.slice(1), P.x + 20, y + 14, 84);
      ctx.textAlign = "right"; ctx.fillStyle = "#fff0d2"; ctx.fillText(fmt(ln.v), P.x + P.w - 36, y + 14);
      ctx.fillStyle = "#cbbfa9"; ctx.fillText(Math.round(ln.v / ln.base * 100) + "%", P.x + P.w - 6, y + 14);
      return;
    }
    ctx.globalAlpha = 0.3; ctx.fillStyle = cor; ctx.fillRect(P.x + 4, y + 1, (P.w - 8) * (ln.v / maior), P.linha - 2); ctx.globalAlpha = 1;   // barra
    if (ln.nome === danoAberto) { ctx.strokeStyle = cor; ctx.lineWidth = 1; ctx.strokeRect(P.x + 4.5, y + 1.5, P.w - 9, P.linha - 3); }   // arma aberta
    if (A) desenharArmaCarta(A.orbita ? "aneis" : (A.estilo || "flecha"), P.x + 15, y + P.linha / 2, 0.26);   // ícone pequeno da arma
    ctx.textAlign = "left"; ctx.font = "11px system-ui, sans-serif"; ctx.fillStyle = "#f2e3c6"; ctx.fillText(A ? A.curto : ln.nome, P.x + 28, y + 14, 72);
    ctx.textAlign = "right"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillStyle = "#fff0d2"; ctx.fillText(fmt(ln.v), P.x + P.w - 36, y + 14);
    ctx.font = "10px system-ui, sans-serif"; ctx.fillStyle = "#cbbfa9"; ctx.fillText(Math.round(ln.v / total * 100) + "%", P.x + P.w - 6, y + 14);
  });
  if (L.dica) { ctx.textAlign = "left"; ctx.font = "9px system-ui, sans-serif"; ctx.fillStyle = "#8c7f6e"; ctx.fillText("Toque numa arma para ver os efeitos", P.x + 8, P.y + altura - 6); }
  ctx.restore(); ctx.textAlign = "left";
}
