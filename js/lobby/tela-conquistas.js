// Caçador de Dragão · botão fixo e lista de conquistas
// ===== Engrenagem e estrela FIXAS na troca de aba =====
// Na troca de aba o quadro inteiro (título e versão incluídos) desliza. A engrenagem e a estrela não: elas ficam de fora dos dois quadros que deslizam
// e são desenhadas por cima, paradas. Como só o Início as tem, elas aparecem/somem com fade, na mesma curva do deslizamento.
const FIXOS = { gear: { x: 0, y: 0, w: 44, h: 44 }, star: { x: 312, y: 0, w: 48, h: 52 } };
const bkFixos = { gear: document.createElement("canvas"), star: document.createElement("canvas"), t: -1e9 };
let fixosFrame = null;                              // durante uma troca de aba: { de, para, t0, dur, ida, agora }; calculado UMA vez por quadro, para a cena e o desenho fixo concordarem
function guardarFixos() {                           // guarda o que está embaixo da engrenagem e da estrela (antes de desenhá-las): serve para limpar a "foto" do quadro antigo
  const k = cv.width / W;
  ["gear", "star"].forEach(n => {
    const r = FIXOS[n], c = bkFixos[n], w = Math.round(r.w * k), h = Math.round(r.h * k);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.drawImage(cv, Math.round(r.x * k), Math.round(r.y * k), w, h, 0, 0, w, h);
  });
  bkFixos.t = performance.now();
}
function calcFixosFrame() {
  const m = movAnim, agora = performance.now();
  fixosFrame = m && m.tipo === "empurra" && m.baseDe !== m.basePara && agora - m.t0 < m.dur ? { de: m.baseDe, para: m.basePara, t0: m.t0, dur: m.dur, ida: m.ida, agora } : null;
}
function engrenagemTraco() {
  ctx.strokeStyle = "#cbbfa9"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(22, 22, 6, 0, 7);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.moveTo(22 + Math.cos(a) * 8, 22 + Math.sin(a) * 8); ctx.lineTo(22 + Math.cos(a) * 11, 22 + Math.sin(a) * 11); }
  ctx.stroke();
}
function desenharFixosAba() {                       // roda depois de movDepois(): engrenagem e estrela paradas por cima da troca
  const f = fixosFrame; if (!f) return;
  const u = Math.min(1, (f.agora - f.t0) / f.dur), pp = facil(u, f.ida), de = f.de === "inicio" ? 1 : 0, para = f.para === "inicio" ? 1 : 0, a = de + (para - de) * pp;
  if (a < 0.01) return;
  guardarFixos();                                   // se houver outra troca no meio desta, a foto sai limpa também
  const k = cv.width / W;
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.globalAlpha = a;
  pressao("engrenagemLobby", 4, 4, 36, 36); engrenagemTraco(); ctx.restore();
  desenharBotaoConq();
  ctx.restore();
}
function desenharBotaoConq() {                     // botão ★ discreto no canto de cima do lobby; a bolinha avisa que há conquistas novas
  pressao("conquistas", 320, 6, 36, 36);
  ctx.fillStyle = "#211b16"; ctx.beginPath(); ctx.arc(338, 24, 15, 0, 7); ctx.fill(); ctx.strokeStyle = "#72552b"; ctx.lineWidth = 1.5; ctx.stroke();
  textoCentral("★", 338, 30, "bold 16px system-ui, sans-serif", "#e8b23a");
  if (Object.keys(perfilJogador.conquistas).length > conqVistas) { ctx.fillStyle = "#e8b23a"; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(performance.now() / 260); ctx.beginPath(); ctx.arc(351, 13, 4.5, 0, 7); ctx.fill(); }
  ctx.restore();
}
function desenharConquistas() {                    // janela com a lista (mesma rolagem e botão FECHAR das Novidades)
  ctx.fillStyle = "rgba(8,6,5,.82)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#211b16"; ctx.fillRect(25, 90, 310, 475); ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 2; ctx.strokeRect(25, 90, 310, 475);
  const feitas = perfilJogador.conquistas, n = CONQUISTAS.filter(c => feitas[c.id]).length;
  textoCentral("CONQUISTAS", CX, 122, "bold 22px system-ui, sans-serif", "#e8b23a");
  textoCentral(n + " de " + CONQUISTAS.length, CX, 140, "12px system-ui, sans-serif", "#cbbfa9");
  ctx.save(); ctx.beginPath(); ctx.rect(27, LISTA_NOV.y, 306, LISTA_NOV.h); ctx.clip();
  const inicio = LISTA_NOV.y + 20 - rolagemNov; let y = inicio;
  const af = (yc, m) => Math.max(0, Math.min(1, (yc - LISTA_NOV.y - m) / 14, (LISTA_NOV.y + LISTA_NOV.h - m - yc) / 14));   // opacidade de um item que chega na borda da lista: yc = meio do item, m = metade da altura dele. Vai de 0 a 1 em 14 px e chega a 0 ANTES de o item ser cortado, então círculo, ✓ e textos somem inteiros e por igual (sem ficar pela metade nem com degradê)
  for (const g of GRUPOS_CONQ) {
    ctx.globalAlpha = af(y - 4, 7); ctx.textAlign = "left"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillStyle = "#8c7f6e"; ctx.fillText(g.toUpperCase(), 45, y); y += 14;
    for (const c of CONQUISTAS.filter(q => q.g === g)) {
      const ok = !!feitas[c.id]; ctx.font = "12px system-ui, sans-serif"; const ls = quebrar(c.desc, 205);
      ctx.globalAlpha = af(y + 12, 12); ctx.beginPath(); ctx.arc(55, y + 12, 10, 0, 7); ctx.fillStyle = ok ? "#e8b23a" : "#2a231d"; ctx.fill(); ctx.strokeStyle = ok ? "#ffd36b" : "#5a4a35"; ctx.lineWidth = 1.5; ctx.stroke();
      textoCentral(ok ? "✓" : "·", 55, y + 17, "bold 13px system-ui, sans-serif", ok ? "#211b16" : "#8c7f6e");
      ctx.globalAlpha = af(y + 6, 7); ctx.textAlign = "left"; ctx.font = "bold 14px system-ui, sans-serif"; ctx.fillStyle = ok ? "#f2e3c6" : "#9a8c78"; ctx.fillText(c.nome, 75, y + 10, 170);
      ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = ok ? "#cbbfa9" : "#7d7163"; ls.forEach((ln, j) => { ctx.globalAlpha = af(y + 23 + j * 15, 7); ctx.fillText(ln, 75, y + 27 + j * 15); });
      ctx.globalAlpha = af(y + 6, 7);
      if (!ok && c.m) { ctx.textAlign = "right"; ctx.fillStyle = "#e8b23a"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillText(Math.min(c.p(), c.m).toLocaleString("pt-BR") + "/" + c.m.toLocaleString("pt-BR"), 322, y + 10); }
      ctx.globalAlpha = 1; y += 26 + ls.length * 15;
    }
    y += 12;
  }
  ctx.restore(); ctx.textAlign = "left";
  maxRolagemNov = Math.max(0, y - inicio - LISTA_NOV.h); rolarNovidades(rolagemNov);
  if (maxRolagemNov > 0) { const alt = LISTA_NOV.h * LISTA_NOV.h / (LISTA_NOV.h + maxRolagemNov); ctx.fillStyle = "#72552b"; ctx.fillRect(325, LISTA_NOV.y + (LISTA_NOV.h - alt) * rolagemNov / maxRolagemNov, 4, alt); }
  const r = FECHAR_NOVIDADES; ctx.fillStyle = "#9b3d24"; ctx.fillRect(r.x, r.y, r.w, r.h);
  textoCentral("FECHAR", r.x + r.w / 2, r.y + 26, "bold 15px system-ui, sans-serif", "#fff0d2");
}
