// Caçador de Dragão · heróis e arma inicial de cada um
// Heróis: cada um é um bloco de dados. Para criar um herói novo, é só acrescentar um bloco aqui (e a função que desenha ele).
// armas = nomes das armas iniciais que o herói pode usar (têm que existir em ARMAS); a primeira é a padrão; desenhar = função que desenha o herói no centro da tela.
// nivelArmas = nível do jogador que libera cada arma, na mesma ordem de "armas" (a primeira tem que ser 1);
// hab = habilidade do botão redondo: "pincelada" (padrão) ou "nova" (Esplendor); selo = desenho opcional embaixo do herói (senão vale a mancha de tinta);
// nivel = nível do jogador necessário para usar; emBreve = espaço reservado para um herói que ainda não foi criado (não dá para escolher).
const HEROIS = [
  { id: "tinta", nome: "Espírito da Tinta", desc: "Tinta viva guiada por um pincel dourado", nivel: 1, armas: ["Tinta", "Respingos", "Traço"], nivelArmas: [1, 20, 35], hab: "pincelada", desenhar: () => desenharHeroiTinta(),
    nomeAlto: "ESPÍRITO DA", nomeGrande: "TINTA", fala: "Cada traço meu é um golpe.", habNome: "PINCELADA", habTxt: () => "prende o dragão por " + SKILL.congela + " s · " + SKILL.cargas + " usos",
    tema: { acento: "#a98bff", claro: "#e6dcff", luz: "150,120,255", botao: "#5a3fb0" } },
  { id: "sol", nome: "Espírito da Rainha do Sol", desc: "Rainha de luz que incendeia tudo o que toca", nivel: 10, armas: ["Centelha Solar", "Fagulhas", "Corona"], nivelArmas: [1, 25, 40], hab: "nova", nomeAlto: "ESPÍRITO DA", nomeGrande: "RAINHA DO SOL", fala: "Onde eu toco, a luz queima.", habNome: "ESPLENDOR", habTxt: () => "ofusca o dragão por " + String(NOVA.ofusca).replace(".", ",") + " s e queima · " + NOVA.cargas + " usos",
    tema: { acento: "#ffb03a", claro: "#fff0b8", luz: "255,170,50", botao: "#b4551a" }, desenhar: () => desenharHeroiSol(), retrato: () => desenharRetratoSol(), selo: () => desenharSeloSol() },
  { id: "vaga3", nome: "???", desc: "Um novo espírito está adormecido", nivel: 20, emBreve: true, nomeAlto: "UM NOVO ESPÍRITO", nomeGrande: "???", fala: "Adormecido… por enquanto.", habNome: "HABILIDADE", habTxt: () => "ainda desconhecida", tema: { acento: "#8c8070", claro: "#cbbfa9", luz: "140,128,112", botao: "#3a3128" } }
];
let heroiSel = 0;                                  // índice do herói escolhido em HEROIS
let armaEscolhida = {};                            // arma inicial escolhida de cada herói: { id do herói: nome da arma }
const armaLiberada = (h, k) => h.nivelArmas[k] <= 1 || perfilJogador.nivel >= h.nivelArmas[k];   // o "<= 1 ||" evita ler o perfil antes de ele ser carregado
function armaDoHeroi(h) {                          // arma inicial que vale agora: a escolhida, se existir e estiver liberada; senão a primeira
  const k = h.armas.indexOf(armaEscolhida[h.id]);
  return h.armas[k >= 0 && armaLiberada(h, k) ? k : 0];
}
const indiceArma = nome => ARMAS.findIndex(a => a.nome === nome);
const NOVA = { cargas: 2, ofusca: 2.5, recuo: 110, dano: 6, queima: 0.5 };   // Esplendor (habilidade do Espírito da Rainha do Sol): usos por partida, segundos de dragão ofuscado, recuo (px), dano em cada parte visível (x dano base) e força da queimadura (fração desse dano por segundo)
const ehSol = () => (HEROIS[heroiSel].hab || "pincelada") === "nova";          // o herói em uso tem a Esplendor (senão tem a Pincelada)
const habNome = () => ehSol() ? "Esplendor" : "Pincelada";
