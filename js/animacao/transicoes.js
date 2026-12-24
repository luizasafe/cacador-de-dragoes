// Caçador de Dragão · transições de abas e janelas

// ===== TRANSIÇÕES E ANIMAÇÕES (camada de movimento) =====
// O jogo desenha tudo num canvas, então não existe "CSS transition" nas telas. Esta camada observa o estado (aba, janelas abertas,
// dragão/herói em tela, deck) e, quando algo muda, guarda uma "foto" do quadro anterior e anima a troca por cima do quadro novo.
// Tipos: EMPURRAR (abas e subtelas: a tela velha sai e a nova entra junto, barra de baixo parada), CONTEÚDO (dragão/herói: dissolver com laterais
// desfocadas + clima do dragão), DECK (o card velho some e o novo VOA até o espaço), JANELA (pop-ups: escala com leve overshoot na entrada, recuo na saída).
// Regra de ritmo: a IDA (abrir, avançar) é mais rápida; a VOLTA (fechar, voltar) é mais lenta. Só roda durante a troca e nunca mexe em regra ou atributo.
// Respeita "reduzir movimento" do aparelho (prefers-reduced-motion): com ele ligado, tudo troca na hora.
const MOV = { empurra: [230, 330], conteudo: [300, 420], dragao: [360, 480], deck: [220, 220], popup: [160, 260], janelaSaida: 260, janelaMax: 420, voo: 340,   // durações em ms: [ida, volta]
  deslize: 18, topo: 76, topoAba: 0, topoPop: 56, topoHerois: 112, borda: 80, esmaece: 26 };   // deslize/borda/esmaece em px lógicos; topo = faixa do título, que não se move
const mqMov = matchMedia("(prefers-reduced-motion: reduce)");
let reduzirMov = mqMov.matches, cursorMouse = null, movCena = null, movAnim = null, movBaseT = performance.now(), movLarg = 0;
const voos = [];                                    // cartas voando do acervo (ou de outro espaço) até o espaço do deck
const aoMudarMov = e => { reduzirMov = e.matches; if (reduzirMov) { movAnim = null; voos.length = 0; } };
if (mqMov.addEventListener) mqMov.addEventListener("change", aoMudarMov); else if (mqMov.addListener) mqMov.addListener(aoMudarMov);
addEventListener("pointermove", e => { cursorMouse = e.pointerType === "mouse" ? posToque(e) : null; });   // hover só existe com mouse
document.addEventListener("mouseleave", () => { cursorMouse = null; });
const foto = document.createElement("canvas"), fctx = foto.getContext("2d");   // foto do quadro anterior
const novaC = document.createElement("canvas"), xNova = novaC.getContext("2d");   // miolo do quadro novo (para empurrar)
const camN = document.createElement("canvas"), xN = camN.getContext("2d"), camB = document.createElement("canvas"), xB = camB.getContext("2d"), mini = document.createElement("canvas"), xM = mini.getContext("2d");
const camJ = document.createElement("canvas"), xJ = camJ.getContext("2d");     // camada onde a janela é desenhada antes de ser escalada
const ordemAba = id => ABAS.findIndex(a => a.id === id);
const facil = (u, ida) => ida ? 1 - Math.pow(1 - u, 3) : (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);   // ida: arranca rápido e freia; volta: sai e chega devagar
const suaveMov = u => u * u * (3 - 2 * u);
const rectSlot = s => ({ x: 13 + (s % 4) * 86, y: 113 + Math.floor(s / 4) * 80, w: 78, h: 68 });   // mesmas medidas do deck no desenharMenuArmas
const slotVoando = s => voos.length > 0 && voos.some(v => v.slot === s);   // o espaço fica vazio enquanto a carta ainda está a caminho
const ENTRADA_PROPRIA = ["novidades", "dific", "detalhe", "painel", "escolha", "fim", "bau", "ajuda"];   // pop-ups que já entram com mola
const JANELA_DE = { novidades: "desenharNovidades", dific: "desenharJanelaDific", detalhe: "desenharDetalheCarta", painel: "desenharPainel" };   // pop-ups que ganham a escala animada
function cenaAtual() {                              // resume "onde o jogador está" em três pedaços: aba, janelas abertas e conteúdo mostrado
  const lobby = tela === "lobby";
  const base = lobby ? (menuArmas ? "arsenal" : menuHerois ? "herois" : menuPerfil ? "perfil" : "inicio") : "jogo";
  const pops = [];
  if (painel) pops.push("painel"); if (ajuda) pops.push("ajuda"); if (escolha) pops.push("escolha"); if (fim) pops.push(bauFinal && !bauVisto ? "bau" : "fim");
  if (novidadesAbertas) pops.push("novidades"); if (conquistasAbertas) pops.push("conquistas"); if (dificAberta) pops.push("dific"); if (cartaDetalhe !== null) pops.push("detalhe"); if (creditosAbertos) pops.push("creditos"); if (instalarAberto) pops.push("instalar");
  let cont = "", n = 0, tot = 1, deck = null;       // n/tot = posição na lista (dragão, herói, página), para saber se foi para a esquerda ou para a direita
  if (!lobby) { if (ajuda) { cont = "aj" + paginaAjuda; n = paginaAjuda; tot = 99; } }
  else if (menuHerois) { cont = "h" + heroiVisto; n = heroiVisto; tot = HEROIS.length; }
  else if (menuArmas) { deck = deckArmas.slice(); cont = "d" + deck.join(","); }
  else if (!menuPerfil) { cont = "g" + dragaoSel + "-" + dificSel; n = dragaoSel; tot = DRAGOES.length; }
  return { base, pop: pops.join("|"), pops, cont, n, tot, deck, ds: deckSel, scroll: scrollColecao, pv: painel };
}
function direcaoMov(de, para, tot) {                // +1 = foi para o próximo, -1 = voltou (a lista dá a volta: do último para o primeiro conta como "próximo")
  if (de === para) return 0;
  const d = (para - de + tot) % tot;
  return d === 1 ? 1 : d === tot - 1 ? -1 : para > de ? 1 : -1;
}
function faixaDegrade(c, x, larg, h, de, ate) {      // apaga (destination-out) um degradê horizontal: opaco em "de", transparente em "ate"
  const g = c.createLinearGradient(x, 0, x + larg, 0); g.addColorStop(0, `rgba(0,0,0,${de})`); g.addColorStop(1, `rgba(0,0,0,${ate})`);
  c.fillStyle = g; c.fillRect(x, 0, larg, h);
}
function prepararFaixas(y0, y1, k, suaviza = 0) {                 // laterais borradas: camB = faixa do miolo desfocada e com a borda esmaecida; camN = a mesma faixa nítida, que some perto das laterais
  const fw = foto.width, bh = y1 - y0, zona = Math.round(MOV.borda * k), borda = Math.round(MOV.esmaece * k);
  camN.width = camB.width = fw; camN.height = camB.height = bh;
  mini.width = Math.max(1, fw >> 3); mini.height = Math.max(1, bh >> 3);   // 1/8 do tamanho: reduzir e ampliar de volta é um desfoque barato e funciona em qualquer navegador
  xM.imageSmoothingQuality = "high"; xM.drawImage(foto, 0, y0, fw, bh, 0, 0, mini.width, mini.height);
  xB.imageSmoothingQuality = "high"; xB.drawImage(mini, 0, 0, mini.width, mini.height, 0, 0, fw, bh);
  xB.globalCompositeOperation = "destination-out"; faixaDegrade(xB, 0, borda, bh, 1, 0); faixaDegrade(xB, fw - borda, borda, bh, 0, 1); xB.globalCompositeOperation = "source-over";
  xN.drawImage(foto, 0, y0, fw, bh, 0, 0, fw, bh);
  xN.globalCompositeOperation = "destination-out"; faixaDegrade(xN, 0, zona, bh, 1, 0); faixaDegrade(xN, fw - zona, zona, bh, 0, 1); xN.globalCompositeOperation = "source-over";
  if (suaviza > 0) [xB, xN].forEach(x => {          // borda de cima esmaecida: sem emenda reta entre o topo ao vivo e a faixa que desliza
    const f = Math.round(suaviza * k), g = x.createLinearGradient(0, 0, 0, f); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
    x.globalCompositeOperation = "destination-out"; x.fillStyle = g; x.fillRect(0, 0, fw, f); x.globalCompositeOperation = "source-over";
  });
}
function prepararClima(id) {                        // partículas sorteadas uma vez por troca: brasas (Fogo) ou vaga-lumes na névoa (Jade)
  const ps = [];
  if (id === "fogo") for (let j = 0; j < 30; j++) ps.push({ x: 20 + Math.random() * 320, y: 340 + Math.random() * 250, v: 110 + Math.random() * 230, r: 1.2 + Math.random() * 2.4, f: Math.random() * 6.28 });
  else if (id === "branco") for (let j = 0; j < 26; j++) ps.push({ x: 20 + Math.random() * 320, y: 40 + Math.random() * 330, v: 14 + Math.random() * 34, r: 1.2 + Math.random() * 2, f: Math.random() * 6.28 });
  else if (id === "jade") for (let j = 0; j < 16; j++) ps.push({ x: 20 + Math.random() * 320, y: 150 + Math.random() * 380, v: 18 + Math.random() * 40, r: 1.5 + Math.random() * 2, f: Math.random() * 6.28 });
  else if (id === "pedra") for (let j = 0; j < 24; j++) ps.push({ x: 20 + Math.random() * 320, y: 90 + Math.random() * 300, v: 30 + Math.random() * 60, r: 0.9 + Math.random() * 1.8, f: Math.random() * 6.28 });
  const k = cv.width / W, sw = 260, sh = 130, spr = [], cor = id === "fogo" ? ["255,228,205", "196,112,72"] : id === "branco" ? ["255,240,205", "150,110,210"] : id === "pedra" ? ["206,216,218", "88,110,124"] : ["226,255,243", "104,188,162"];   // nuvem clara + sombra, tingidas pelo dragão que chega
  for (let n = 0; n < 3; n++) {                     // 3 formatos de nuvem, feitos com bolhas macias; desenhados uma vez e reaproveitados em todos os quadros
    const c = document.createElement("canvas"); c.width = Math.round(sw * k); c.height = Math.round(sh * k); const x = c.getContext("2d"); x.scale(k, k);
    [[cor[1], 8], [cor[0], 0]].forEach(([rgb, baixo]) => { for (let j = 0; j < 7; j++) { const t = j / 6, cx = sw * (0.16 + 0.68 * t), cy = sh * (0.58 - 0.22 * Math.sin(Math.PI * t) * (0.7 + 0.3 * Math.random())) + baixo, r = sh * (0.22 + 0.2 * Math.random()), g = x.createRadialGradient(cx, cy, 1, cx, cy, r); g.addColorStop(0, `rgba(${rgb},.9)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); } });
    spr.push(c);
  }
  const nuv = []; for (let j = 0; j < 9; j++) nuv.push({ s: j % 3, y: 110 + Math.random() * 420, z: 0.9 + Math.random() * 0.9, d: Math.random() * 0.25, dd: 0.55 + Math.random() * 0.2 });   // z = tamanho; d/dd = quando começa e quanto dura a travessia
  return { id, ps, spr, nuv, sw, sh };
}
function criarVoos(a, c, agora) {                   // compara o deck de antes e o de agora: cada espaço que ganhou carta recebe uma carta voando até ele
  if (reduzirMov || !a.deck || !c.deck || a.deck.length !== c.deck.length || a.ds !== c.ds) return;   // trocar de deck (aba) não faz as cartas voarem
  const C = COLECAO;
  c.deck.forEach((carta, s) => {
    if (carta === a.deck[s]) return;
    const antes = a.deck.indexOf(carta);            // já estava no deck (troca de lugar)? sai do espaço antigo
    let de;
    if (antes >= 0) de = rectSlot(antes);
    else { const k = ARMAS_DECK.indexOf(carta); if (k < 0) return; de = { x: C.x0 + (k % C.colunas) * C.passoX, y: Math.max(274, Math.min(566, C.y0 + Math.floor(k / C.colunas) * C.passoY - a.scroll)), w: C.larg, h: C.alt }; }
    voos.push({ carta, slot: s, de, para: rectSlot(s), t0: agora, dur: MOV.voo });
  });
}
function movAntes() {                               // roda ANTES de desenhar: o canvas ainda tem o quadro anterior, então é a hora de tirar a foto
  const agora = performance.now(), c = cenaAtual(), a = movCena; movCena = c;
  if (!a || c.base !== a.base) { movBaseT = agora; voos.length = 0; }
  const redimensionou = cv.width !== movLarg; movLarg = cv.width;   // redimensionar apaga o canvas: sem foto útil neste quadro
  if (!a || reduzirMov || redimensionou) return;
  const lobby = c.base !== "jogo" && a.base !== "jogo";
  let tipo = null, dir = 0, ida = true, nome = null, clima = null, pv = null;
  if (c.base !== a.base) {                          // trocou de aba (ou entrou/saiu da partida)
    if (lobby) { tipo = "empurra"; dir = Math.sign(ordemAba(c.base) - ordemAba(a.base)); ida = dir > 0; } else { tipo = "popup"; ida = c.base === "jogo"; }
  } else if (c.pop !== a.pop) {                     // abriu ou fechou alguma janela
    const abriu = c.pops.filter(p => !a.pops.includes(p)), fechou = a.pops.filter(p => !c.pops.includes(p)), fechouJ = fechou.find(p => JANELA_DE[p]);
    if (fechouJ) { tipo = "fantasma"; nome = JANELA_DE[fechouJ]; ida = false; pv = a.pv; }   // a janela é desenhada mais uma vez, encolhendo e sumindo
    else if (abriu.length && abriu.every(p => ENTRADA_PROPRIA.includes(p))) tipo = null;   // a própria janela faz a entrada com mola (envolta abaixo ou via janelaIni na partida)
    else if (lobby && abriu.concat(fechou).every(p => p === "creditos" || p === "instalar")) { tipo = "empurra"; dir = abriu.length ? 1 : -1; ida = dir > 0; }
    else { tipo = "popup"; ida = abriu.length >= fechou.length; }
  } else if (c.cont !== a.cont) {                   // mesma tela, conteúdo diferente
    if (c.base === "arsenal") { tipo = "deck"; criarVoos(a, c, agora); }
    else if (lobby) { tipo = "conteudo"; dir = direcaoMov(a.n, c.n, c.tot); ida = dir >= 0; if (c.base === "inicio" && c.n !== a.n) clima = prepararClima(DRAGOES[dragaoSel].id); }
    else { tipo = "popup"; ida = direcaoMov(a.n, c.n, c.tot) >= 0; }
  }
  if (!tipo) return;
  if (foto.width !== cv.width || foto.height !== cv.height) { foto.width = cv.width; foto.height = cv.height; }
  fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, foto.width, foto.height); fctx.drawImage(cv, 0, 0);   // se já havia uma troca rodando, a foto inclui o pedaço dela: sem salto
  const k = cv.width / W;
  if (tipo === "empurra" && c.base !== a.base && performance.now() - bkFixos.t < 100) {   // troca de aba: tira da foto a engrenagem e a estrela (elas são desenhadas fixas depois)
    ["gear", "star"].forEach(n => fctx.drawImage(bkFixos[n], Math.round(FIXOS[n].x * k), Math.round(FIXOS[n].y * k)));
  }
  const topoAnim = tipo === "empurra" ? (c.base !== a.base ? MOV.topoAba : MOV.topoPop) : c.base === "herois" ? MOV.topoHerois : MOV.topo;   // aba inteira desliza (topoAba = 0); créditos/instalar deixam o título parado; em Heróis, os medalhões (botões) ficam fora da animação: mudam na hora; só o conteúdo abaixo deles desliza
  if (tipo === "conteudo" && dir) prepararFaixas(Math.round(topoAnim * k), Math.round(578 * k), k, c.base === "herois" ? 22 : 0);   // laterais borradas
  const dur = tipo === "fantasma" ? MOV.janelaSaida : ((tipo === "conteudo" && clima) ? MOV.dragao : MOV[tipo])[ida ? 0 : 1];
  movAnim = { t0: agora, dur, tipo, dir, ida, nome, clima, pv, topo: topoAnim, topoVivo: c.base === "herois", baseDe: a.base, basePara: c.base };
}
function janelaComeca(ms, saida) {                  // a janela passa a ser desenhada numa camada à parte; o fundo escuro de tela cheia não encolhe junto
  let esc, alfa;
  if (saida) { const e = suaveMov(Math.min(1, ms / MOV.janelaSaida)); esc = 1 - 0.05 * e; alfa = 1 - e; }   // volta: recua um pouco e some (mais lenta)
  else { const t = ms / 1000, w0 = 32, z = 0.45, wd = w0 * Math.sqrt(1 - z * z); esc = 1 - 0.14 * Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); alfa = Math.min(1, ms / 120); }   // ida: mola que passa ~3% do tamanho e assenta
  if (camJ.width !== cv.width || camJ.height !== cv.height) { camJ.width = cv.width; camJ.height = cv.height; } else { xJ.setTransform(1, 0, 0, 1, 0, 0); xJ.clearRect(0, 0, camJ.width, camJ.height); }
  const principal = ctx, base = ctx.getTransform(), fr = CanvasRenderingContext2D.prototype.fillRect;
  xJ.setTransform(base); xJ.save();
  xJ.translate(CX, CY); xJ.scale(esc, esc); xJ.translate(-CX, -CY);
  xJ.fillRect = function (x, y, w, h) {             // retângulo de tela cheia = fundo escuro: desenhado sem a escala
    if (w >= W && h >= H && x <= 0 && y <= 0) { xJ.save(); xJ.setTransform(base); fr.call(xJ, x, y, w, h); xJ.restore(); } else fr.call(xJ, x, y, w, h);
  };
  ctx = xJ;                                         // as funções de desenho usam "ctx": trocamos para a camada só durante a janela
  return { principal, alfa };
}
function janelaTermina(e) {                         // devolve o ctx e cola a camada na tela, com o fade
  ctx = e.principal; delete xJ.fillRect; xJ.restore();
  e.principal.save(); e.principal.setTransform(1, 0, 0, 1, 0, 0); e.principal.globalAlpha = e.alfa; e.principal.drawImage(camJ, 0, 0); e.principal.restore();
}
function janelaAnimada(orig, args, ms, saida) { const e = janelaComeca(ms, saida); try { orig.apply(null, args); } finally { janelaTermina(e); } }
const janelaT = {};
function janelaIni(chave) {                         // para telas da partida desenhadas direto no desenhar(): abre a mesma entrada com mola (devolve null depois dos primeiros instantes)
  const agora = performance.now(), j = janelaT[chave] || (janelaT[chave] = { ult: 0, t0: 0 });
  if (agora - j.ult > 150) j.t0 = agora;            // não estava na tela no quadro anterior: acabou de abrir
  j.ult = agora;
  const ms = agora - j.t0;
  return reduzirMov || ms > MOV.janelaMax ? null : janelaComeca(ms, false);
}
const janelaFim = e => { if (e) janelaTermina(e); };
const janelaInfo = {};
Object.keys(JANELA_DE).forEach(k => {               // envolve cada pop-up: nada muda dentro dele, só a forma como é desenhado nos primeiros instantes
  const nome = JANELA_DE[k], orig = window[nome], info = janelaInfo[nome] = { orig, ult: 0, t0: 0, args: [] };
  window[nome] = function (...a) {
    const agora = performance.now(); info.args = a;
    if (agora - info.ult > 150) info.t0 = agora;    // não estava na tela no quadro anterior: acabou de abrir
    info.ult = agora;
    const ms = agora - info.t0;
    if (reduzirMov || ms > MOV.janelaMax) return orig.apply(this, a);
    janelaAnimada(orig, a, ms, false);
  };
});
function empurrar(m, u) {                           // a tela velha sai e a nova entra junto (carrossel); na troca de aba tudo acima da barra de baixo desliza (título e versão incluídos)
  const k = cv.width / W, y0 = Math.round((m.topo !== undefined ? m.topo : MOV.topoAba) * k), y1 = Math.round(578 * k), bh = y1 - y0, Wp = cv.width, fh = foto.height, p = facil(u, m.ida), dir = m.dir;
  if (novaC.width !== Wp || novaC.height !== bh) { novaC.width = Wp; novaC.height = bh; }
  xNova.setTransform(1, 0, 0, 1, 0, 0); xNova.drawImage(cv, 0, y0, Wp, bh, 0, 0, Wp, bh);   // pega o miolo novo ANTES de mexer no canvas
  const r = Math.round(Wp * p);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.drawImage(foto, 0, y0, Wp, bh, -dir * r, y0, Wp, bh);   // velha: sai para o lado oposto
  ctx.drawImage(novaC, dir * (Wp - r), y0);                   // nova: entra do lado da aba escolhida
  const s = Math.round(24 * k), borda = dir > 0 ? Wp - r : r, x0 = dir > 0 ? borda - s : borda;   // sombra na borda da frente da tela nova: dá profundidade
  const g = ctx.createLinearGradient(x0, 0, x0 + s, 0); g.addColorStop(0, dir > 0 ? "rgba(0,0,0,0)" : "rgba(0,0,0,.4)"); g.addColorStop(1, dir > 0 ? "rgba(0,0,0,.4)" : "rgba(0,0,0,0)");
  ctx.globalAlpha = 1 - p; ctx.fillStyle = g; ctx.fillRect(x0, y0, s, bh);
  ctx.drawImage(foto, 0, y1, Wp, fh - y1, 0, y1, Wp, fh - y1);   // barra de baixo: o destaque da aba troca com fade (o topo não dissolve: o texto da versão duplicava)
  ctx.restore();
}
function nuvensTroca(m, u) {                        // nuvens rápidas atravessam a tela no sentido da troca; a troca de dragão acontece escondida atrás delas
  const cl = m.clima, k = cv.width / W, dir = m.dir >= 0 ? 1 : -1;
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.beginPath(); ctx.rect(0, 0, W, 578); ctx.clip();
  cl.nuv.forEach(n => {
    const p = Math.min(1, Math.max(0, (u - n.d) / n.dd)); if (p <= 0 || p >= 1) return;
    const w = cl.sw * n.z, h = cl.sh * n.z, de = dir > 0 ? W + w / 2 : -w / 2, para = dir > 0 ? -w / 2 : W + w / 2;
    ctx.globalAlpha = Math.min(1, Math.sin(Math.PI * p) * 1.6);
    ctx.drawImage(cl.spr[n.s], de + (para - de) * p - w / 2, n.y - h / 2, w, h);
  });
  ctx.restore();
}
function climaTroca(m, u) {                         // clima do dragão que chegou: brasas e clarão no Fogo; névoa e vaga-lumes no Jade
  const cl = m.clima, k = cv.width / W, pico = Math.sin(Math.PI * Math.max(0, (u - 0.35) / 0.65)), tt = u * m.dur / 1000, e = facil(u, true), dir = m.dir >= 0 ? 1 : -1;
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.beginPath(); ctx.rect(0, 0, W, 578); ctx.clip();
  if (cl.id === "fogo") {
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(CX, 330, 10, CX, 330, 290); g.addColorStop(0, `rgba(255,170,70,${0.5 * pico})`); g.addColorStop(0.5, `rgba(210,70,20,${0.26 * pico})`); g.addColorStop(1, "rgba(120,20,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 578);
    cl.ps.forEach(p => { ctx.fillStyle = `rgba(255,${130 + (p.f * 20 | 0)},50,${0.9 * pico})`; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.f + tt * 7) * 10, p.y - p.v * tt, p.r, 0, 7); ctx.fill(); });
  } else if (cl.id === "branco") {                 // clarão de nebulosa e estrelas cadentes
    const g = ctx.createRadialGradient(CX, 250, 10, CX, 250, 300); g.addColorStop(0, `rgba(255,232,185,${0.34 * pico})`); g.addColorStop(1, "rgba(150,110,230,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 578);
    ctx.globalCompositeOperation = "lighter";
    cl.ps.forEach(p => { ctx.fillStyle = `rgba(255,236,190,${0.85 * pico})`; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.f + tt * 2) * 12 + dir * p.v * tt * 0.6, (p.y + p.v * tt * 3.2) % 578, p.r, 0, 7); ctx.fill(); });
  } else if (cl.id === "pedra") {                  // brilho azul e lascas de pedra caindo
    ctx.globalCompositeOperation = "lighter"; brilhoRedondo(CX, 270, 280, "90,205,255", 0.26 * pico); ctx.globalCompositeOperation = "source-over";
    cl.ps.forEach(p => { ctx.fillStyle = `rgba(200,192,178,${0.8 * pico})`; ctx.fillRect(p.x + dir * p.v * tt * 0.5, p.y + p.v * tt * 2, p.r * 1.7, p.r * 1.2); });
  } else if (cl.id === "jade") {
    for (let b = 0; b < 3; b++) {                   // três bancos de névoa atravessam a tela no sentido da troca
      const cx = dir > 0 ? -120 + (W + 240) * e + b * 40 - 40 : W + 120 - (W + 240) * e - b * 40 + 40, cy = 230 + b * 110, g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 190);
      g.addColorStop(0, `rgba(170,245,215,${0.3 * pico})`); g.addColorStop(1, "rgba(60,170,130,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 578);
    }
    ctx.globalCompositeOperation = "lighter";
    cl.ps.forEach(p => { ctx.fillStyle = `rgba(190,255,225,${0.8 * pico})`; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.f + tt * 3) * 14 + dir * p.v * tt, p.y + Math.cos(p.f + tt * 2) * 8, p.r, 0, 7); ctx.fill(); });
  }
  ctx.restore();
}
function desenharVoos(agora) {                      // cartas voando: sobem em arco, crescem um pouco no meio do caminho e pousam no espaço do deck
  if (!voos.length) return;
  const k = cv.width / W;
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0);
  for (let j = voos.length - 1; j >= 0; j--) {
    const v = voos[j], u = (agora - v.t0) / v.dur;
    if (u >= 1) { const id = "carta" + v.carta + "_78", m = molas[id] || (molas[id] = { s: 1, v: 0 }); m.v += 4; voos.splice(j, 1); continue; }   // pousou: a carta dá um pulinho
    const e = 1 - Math.pow(1 - u, 3), lift = Math.sin(Math.PI * u), x = v.de.x + (v.para.x - v.de.x) * e, y = v.de.y + (v.para.y - v.de.y) * e - 26 * lift, w = v.de.w + (v.para.w - v.de.w) * e, h = v.de.h + (v.para.h - v.de.h) * e, z = 1 + 0.14 * lift;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(z, z); ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 16 * lift + 4; ctx.shadowOffsetY = 6 * lift;
    desenharCartaCorpo(x, y, w, h, v.carta, false, true, false);
    ctx.restore();
  }
  ctx.restore();
}
function movDepois() {                              // roda DEPOIS de desenhar: anima a troca por cima do quadro novo
  if (reduzirMov) { movAnim = null; voos.length = 0; return; }
  const agora = performance.now(), m = movAnim;
  if (m) {
    const u = (agora - m.t0) / m.dur;
    if (u >= 1) movAnim = null;
    else {
      let tipo = m.tipo;
      if (tipo === "fantasma") {                    // pop-up que acabou de fechar: redesenha ele encolhendo; se der erro, cai no dissolver simples
        const salvo = painel; try { const i = janelaInfo[m.nome]; if (m.nome === "desenharPainel") painel = m.pv; janelaAnimada(i.orig, i.args, agora - m.t0, true); } catch (e) { m.tipo = tipo = "popup"; } finally { painel = salvo; }   // o painel volta ao valor de antes de fechar só durante este desenho
      }
      if (tipo === "empurra") empurrar(m, u);
      else if (tipo !== "fantasma") {
        const sai = facil(u, m.ida), k = cv.width / W, fw = foto.width, fh = foto.height;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1 - suaveMov(m.clima ? Math.min(1, Math.max(0, (u - 0.3) / 0.4)) : u);   // com nuvens: o dragão antigo some no meio da travessia
        if (tipo === "deck") { const y = Math.round(138 * k), h = Math.round(170 * k); ctx.drawImage(foto, 0, y, fw, h, 0, y, fw, h); }   // só a grade do deck dissolve; a coleção que rola não "fantasma"
        else if (tipo === "conteudo" && m.dir) {    // título e barra de baixo ficam parados; só o miolo desliza, com as laterais desfocadas
          const y0 = Math.round((m.topo || MOV.topo) * k), y1 = Math.round(578 * k), dx = Math.round(-m.dir * MOV.deslize * sai * k);
          if (!m.topoVivo) ctx.drawImage(foto, 0, 0, fw, y0, 0, 0, fw, y0);   // título parado (em Heróis o topo fica ao vivo, com os medalhões já no estado novo)
          ctx.drawImage(camB, dx, y0); ctx.drawImage(camN, dx, y0);
          ctx.drawImage(foto, 0, y1, fw, fh - y1, 0, y1, fw, fh - y1);
        } else ctx.drawImage(foto, 0, 0);
        ctx.restore();
      }
      if (m.clima && movAnim) { nuvensTroca(m, u); climaTroca(m, u); }   // nuvens primeiro; brasas/névoa surgem quando elas abrem
    }
  }
  if (m && m.clima && lobbyInicioLivre()) {          // carrossel por cima do quadro antigo e das nuvens, para o deslizamento aparecer
    const k = cv.width / W; ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); desenharSeletorDragao(); ctx.restore();
  }
  desenharVoos(agora);
}
const _pop = {};
function popSeMudou(id, valor, forca = 3) {         // "pulinho" na mola do elemento quando o estado dele muda (selecionou, equipou, ativou); reaproveita a mola do apertar
  const agora = performance.now(), a = _pop[id];
  if (a && a.v !== valor && agora - a.t < 250 && !reduzirMov) { const m = molas[id] || (molas[id] = { s: 1, v: 0 }); m.v += forca; }   // < 250 ms: só se o elemento estava na tela (não dispara ao voltar de outra aba)
  _pop[id] = { v: valor, t: agora };
}
function barraEntrada() {                           // 0 -> 1 logo depois de abrir a aba: a barra de XP do Perfil enche suavemente
  if (reduzirMov) return 1;
  const u = Math.max(0, Math.min(1, ((performance.now() - movBaseT) / 1000 - 0.1) / 0.55));
  return 1 - Math.pow(1 - u, 3);
}
