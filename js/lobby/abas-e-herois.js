// Caçador de Dragão · abas do lobby e escolha de herói

// ===== 5. CONTROLE =====
// Modos de mira (engrenagem no canto): "dedo" mira para onde o dedo está; "joystick" usa o ponto do toque como centro.
const posToque = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / escala, y: (e.clientY - r.top) / escala - foraTopo }; };
const VELS = [1, 2, 3, 5, 7];   // multiplicadores de velocidade do dragão (botão abaixo da engrenagem)
const SCORE_MAX_1X = N_PARTES * 100 + 500; // partes destruídas + bônus por vitória, sem pontuação excedente
let tela = "lobby", menuArmas = false, menuPerfil = false, menuHerois = false, cartaDetalhe = null, creditosAbertos = false, instalarAberto = false;
// Aba Heróis: o desenho e o toque usam as mesmas medidas.
const MEDALHAO = i => ({ x: CX + (i - 1) * 58 - 22, y: 64, w: 44, h: 44 });   // os três medalhões que trocam de herói (no topo)
const SLOT_ARMA = { x: 20, y: 382, w: 100, h: 96, passo: 110 };     // os três espaços de arma, lado a lado
const BOTAO_USAR = { x: 60, y: 524, w: 240, h: 40 };
let avisoHeroi = "", heroiVisto = 0;               // heroiVisto = herói que está na tela (pode ser diferente do escolhido)
const slotArma = k => ({ x: SLOT_ARMA.x + k * SLOT_ARMA.passo, y: SLOT_ARMA.y, w: SLOT_ARMA.w, h: SLOT_ARMA.h });
const migrarArco = cartas => { if (cartas.Arco) { if (!cartas.Tinta) cartas.Tinta = cartas.Arco; delete cartas.Arco; } };   // o Arco virou Tinta: o nível salvo passa para ela
// Barra de abas: a lista é a única fonte da ordem; largura, desenho e toque são calculados a partir dela.
const ABAS = [{ id: "inicio", nome: "INÍCIO" }, { id: "arsenal", nome: "ARSENAL" }, { id: "herois", nome: "HERÓIS" }, { id: "perfil", nome: "PERFIL" }];
const abaTocada = p => ABAS[Math.max(0, Math.min(ABAS.length - 1, Math.floor(p.x / (W / ABAS.length))))].id;   // posição x do toque -> id da aba
function irPara(id) {                             // abre uma aba: liga só o menu dela ("inicio" deixa todos desligados)
  menuArmas = id === "arsenal"; menuHerois = id === "herois"; menuPerfil = id === "perfil"; creditosAbertos = false; instalarAberto = false;
  cartaPendente = null; aguardandoAlvo = false;
  if (menuHerois) { heroiVisto = heroiSel; avisoHeroi = ""; }
}
const dentroDe = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;   // o ponto p está dentro do retângulo r?
const heroiLiberado = h => !h.emBreve && perfilJogador.nivel >= h.nivel;
function aplicarHeroiSalvo() {                    // transforma o id salvo no perfil em heroiSel; se o id não existir ou estiver bloqueado, volta ao primeiro
  const i = HEROIS.findIndex(h => h.id === perfilJogador.heroi);
  heroiSel = i >= 0 && heroiLiberado(HEROIS[i]) ? i : 0;
  perfilJogador.heroi = HEROIS[heroiSel].id;
  armaEscolhida = { ...perfilJogador.armaHeroi };   // cópia; armaDoHeroi() ignora nomes inválidos
}
function escolherHeroi(i) {
  const h = HEROIS[i];
  if (!heroiLiberado(h)) { avisoHeroi = h.emBreve ? "Este herói ainda está sendo criado." : "Chegue ao nível " + h.nivel + " para liberar."; return; }
  heroiSel = i; perfilJogador.heroi = h.id; salvarPerfil();
  avisoHeroi = h.nome + " escolhido!"; som("carta");
}
function irParaHeroi(i) { if (i < 0 || i >= HEROIS.length || i === heroiVisto) return; heroiVisto = i; avisoHeroi = ""; som("carta"); }   // medalhão ou deslize: mostra o herói i (a troca anima sozinha)
function escolherArma(k) {
  const h = HEROIS[heroiVisto];
  if (!heroiLiberado(h)) return;
  if (!armaLiberada(h, k)) { avisoHeroi = h.armas[k] + " libera no nível " + h.nivelArmas[k] + " (você está no " + perfilJogador.nivel + ")."; return; }
  armaEscolhida[h.id] = h.armas[k]; perfilJogador.armaHeroi = { ...armaEscolhida }; salvarPerfil();
  avisoHeroi = h.armas[k] + " é a arma inicial!"; som("carta");
}
