// Caçador de Dragão · estado da partida e reiniciar()

// ===== 4. ESTADO =====
const CAB_INI = LQ - 24, CAB_MIN = CAB_INI - 500;   // posição inicial da cabeça e o máximo que ela recua
let balas, premios, efeitos, partes, cabeca, mira, miraAlvo, meus, armaSel, nivDano, nivCad, recuo, furosExtra, semClassica, mortes, pontuacao, recargas, tempo, ciclo, fase, velMult, compVisivel, sprintRestante, textos, gotas, fx, tremor, maiorDano, cargas, congelado, ondaTinta, fim, restantes, fila, escolha, anelT, nivArma, bonusCrit, bonusDanoCrit, congelaExtra, congelaTotal, semEvo, supremaDe, supremaBloq, confirmaSup;
let minas = [], buracos = [], nuvens = [], ondasChoque = [], fenixes = [], pinceladas = [], lentoT = 0, contTiros = {}, retardos = [];   // estado das armas novas (zerado em reiniciar)
let danoArmas = {};   // dano desta partida por arma: { "nome da arma": total } (zerado em reiniciar)
let danoEfeitos = {}; // o mesmo dano, separado por efeito: { "nome da arma": { "efeito": total } } (zerado em reiniciar)
let danoAberto = null; // arma cujos efeitos estão abertos no painel (toque na linha da arma)
const ROTULO_DANO = { veneno: "veneno", fogo: "queimadura", nuvem: "nuvem", buraco: "puxão", onda: "onda", pincel: "pincelada", solar: "raio", tinta: "explosão", gelo: "estilhaço" };   // nome do efeito no painel, a partir do "modo" do ferir()
let verDano = false;  // painel de dano aberto? (a escolha fica salva no aparelho)
try { verDano = localStorage.getItem("verDano") === "1"; } catch (e) {}
// Topo da partida: uma barra só, com engrenagem | PONTOS (embaixo, FPS e PRESSÃO) | Dragão Nx | Dano | ?. Em telas altas ela sobe (folgaTopo) e deixa o caminho do dragão livre.
const BARRA = { get y() { return 22 - folgaTopo; }, engX: 30, ajudaX: 330, r: 16, pontosX: 54 };   // y = linha do meio da barra; engX e ajudaX = centro dos botões redondos
const BOTAO_VEL = { x: 170, get y() { return BARRA.y - 14; }, w: 70, h: 28 };   // botão de velocidade do dragão (1x, 2x, 3x, 5x, 7x)
const BOTAO_DANO = { x: 248, get y() { return BARRA.y - 14; }, w: 58, h: 28 };  // botão "Dano"; o desenho e o toque usam esta mesma área
let supremas = [], seletor = null, slotsDados = 0, partidaEst = { crit: 0, suprema: 0, pincel: 0, vel: 99 }, estatSomada = false, checkConqT = 0;   // partidaEst = contadores desta partida (conquistas); estatSomada = já foram somados ao perfil no fim   // Formas Supremas atuais (nomes das armas), tela de escolha "qual sai" e quantos espaços extras já foram anunciados
let mer = { est: 0, t: 0, prox: 30, sub: 0, rompe: 0, hx: 0, hy: 0 };   // Mergulho do Jade (est: 0 nada, 1 marolas/aviso, 2 submerso, 3 ofegante; sub = 0..1 quanto está debaixo da água; rompe = tempo da animação da Pincelada)
let rug = { est: 0, t: 0, prox: 30, hx: 0, hy: 0, raio: 0 }, duplaFeita = false, prepAtual = SPRINT.prep;   // Rugido Celestial do Branco (est: 0 nada, 1 anúncio, 2 onda, 3 vulnerável) e sprint duplo
let selo = novoSelo();   // Selos de Runa do Dragão de Pedra (js/partida/selos-de-runa.js)
const sprDe = () => Object.assign({}, SPRINT, DRAGOES[dragaoSel].sprint || {});   // sprint do dragão atual: o padrão, com os ajustes próprios dele
const _t = [65,115,97,102,101,32,76,117,105,122,32,82,97,109,97,108,104,111,32,84,101,105,120,101,105,114,97,124,67,97,99,97,100,111,114,32,100,101,32,68,114,97,103,97,111,124,50,48,50,54,45,49,50,45,48,55], _e = [3834252454, 1503962976];
const _f = (a, h) => { for (let i = 0; i < a.length; i++) { h ^= a[i]; h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
const _v = () => ((_f(_t, 2166136261) ^ _e[0]) | (_f(_t, 3735928559) ^ _e[1])) === 0 ? 1 : 0;
const _n = () => String.fromCharCode(..._t.slice(0, _t.indexOf(124)));
let _ok = _v();
let inf = false, proxI = 0, pontBase = 0;                        // inf = esta partida é infinita (guardado no começo da partida); proxI = número da próxima parte nova do rabo
function reiniciar() {
  _ok = _v(); inf = infinito; proxI = N_PARTES; pontBase = 0;
  montarCaminho(DRAGOES[dragaoSel].rota); selo = novoSelo();
  balas = []; premios = []; efeitos = []; fila = []; escolha = null; minas = []; buracos = []; nuvens = []; ondasChoque = []; fenixes = []; pinceladas = []; lentoT = 0; contTiros = {}; retardos = []; danoArmas = {}; danoEfeitos = {}; danoAberto = null;
  cabeca = CAB_INI; mira = miraAlvo = -Math.PI / 2;
  meus = [indiceArma(armaDoHeroi(HEROIS[heroiSel]))]; armaSel = meus[0]; partidaEst = { crit: 0, suprema: 0, pincel: 0, vel: 99 }; estatSomada = false; supremas = []; seletor = null; slotsDados = 0;   // armas que você já pegou; começa com a arma inicial escolhida para o herói
  nivDano = 0; nivCad = 0; recuo = 1; furosExtra = 0; semClassica = 0; mortes = 0; pontuacao = 0; recargas = {}; tempo = 0; ciclo = SPRINT.inicio.primeiro; fase = 0; duplaFeita = false; prepAtual = sprDe().prep; rug = { est: 0, t: 0, prox: (DRAGOES[dragaoSel].rugido || { primeiro: 30 }).primeiro, hx: 0, hy: 0, raio: 0 }; mer = { est: 0, t: 0, prox: (DRAGOES[dragaoSel].mergulho || { primeiro: 30 }).primeiro, sub: 0, rompe: 0, hx: 0, hy: 0 }; velMult = 0.8; compVisivel = 0; sprintRestante = 0; textos = []; gotas = []; fx = []; tremor = 0; maiorDano = 0; cargas = ehSol() ? NOVA.cargas : SKILL.cargas; congelado = 0; nivArma = {}; semEvo = 0; supremaDe = null; supremaBloq = {}; confirmaSup = null; bonusCrit = 0; bonusDanoCrit = 0; congelaExtra = 0; congelaTotal = ehSol() ? NOVA.ofusca : SKILL.congela; ondaTinta = 0; anelT = 0; fim = false; restantes = N_PARTES;
  partes = [];
  // As POSIÇÕES dos baús seguem o esquema BAUS, mas qual baú é de arma e qual é de melhoria é sorteado a cada partida
  // (a quantidade de cada tipo continua a mesma). Só garantimos que o 1º baú é de arma, para a partida não começar sem nenhuma arma nova.
  const posBaus = [], eraArma = [];
  for (let i = 0; i < N_PARTES; i++) {
    const arma = i >= BAUS.arma[0] && (i - BAUS.arma[0]) % BAUS.arma[1] === 0, mel = i >= BAUS.melhoria[0] && (i - BAUS.melhoria[0]) % BAUS.melhoria[1] === 0;
    if (arma || mel) { posBaus.push(i); eraArma.push(arma); }
  }
  const tiposBaus = posBaus.map(() => "melhoria");
  embaralhar(posBaus.map((_, k) => k)).slice(0, eraArma.filter(Boolean).length).forEach(k => tiposBaus[k] = "arma");
  if (tiposBaus[0] !== "arma") {                                // o primeiro baú é sempre azul: troca de lugar com um baú de arma qualquer (a quantidade de cada tipo não muda)
    const armas = tiposBaus.map((t, k) => t === "arma" ? k : -1).filter(k => k > 0);
    if (armas.length) { tiposBaus[armas[Math.floor(Math.random() * armas.length)]] = "melhoria"; tiposBaus[0] = "arma"; }
  }
  const tipoNaPosicao = {}; posBaus.forEach((pos, k) => tipoNaPosicao[pos] = tiposBaus[k]);
  let nBau = 0;
  for (let i = 0; i < N_PARTES; i++) {
    const tipo = tipoNaPosicao[i] || "normal";
    const inicio = tipo !== "normal" && nBau++ < BAU_INICIO.qtd ? BAU_INICIO.vida : 1;   // primeiros baús: vida reduzida
    const max = (3 + Math.floor(i / 150)) * (tipo === "normal" ? 1 : 2) * inicio * D().vida * (DRAGOES[dragaoSel].vida || 1);
    partes.push({ i, vida: max, max, tipo, viva: true, d: cabeca - i * SP, x: 0, y: -99, cab: false, livreEm: 0 });
  }
}
reiniciar();
const raio = p => p.cab ? 13 : (p.tipo !== "normal" ? 11 : 10);
function fmt(n) {                                  // 1234 -> "1.2K", 3400000 -> "3.4M"
  n = Math.round(n);
  if (n < 1000) return "" + n;
  const u = ["K", "M", "B", "T"]; let i = -1;
  while (n >= 1000 && i < 3) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(1) : Math.round(n)) + u[i];
}
