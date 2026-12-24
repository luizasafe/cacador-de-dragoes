// Caçador de Dragão · constantes de balanceamento (dano, baús, chances, crítico...)
const N_PARTES = 800;      // tamanho do dragão
const SP = 14;             // distância entre partes
const VEL = 50;            // velocidade com que o dragão avança (px/s). 50 = o antigo "5x"; o botão "Dragão" multiplica isso por 1, 2, 3, 5 ou 7
const ONDA = 4, COMP_ONDA = 80;   // ondulação do corpo: ONDA = quanto ele desvia de lado (px), COMP_ONDA = distância entre uma onda e outra (px)
const SPRINT = { calmo: [7, 12], inicio: { extra: 1.0, duracao: 90, primeiro: 16 }, prep: 0.9, mult: 3.5, frac: 0.3, max: Infinity };   // calmaria (s, mín e máx; no início da partida ela é mais longa: começa com +"extra" (1.0 = o dobro) e volta ao normal em "duracao" segundos; "primeiro" = quando vem o 1º sprint), preparação (o dragão recua), velocidade do sprint; o sprint avança no máximo "frac" (0.5 = metade) do comprimento do dragão que aparece na tela, e "max" limita em px (Infinity = sem limite)
const DANO_ARMAS = 0.75;                       // multiplicador do dano de todas as armas (1 = dano original, 0.5 = metade; agora 0.75)
const BAU_INICIO = { qtd: 3, vida: 0.3 };   // os primeiros "qtd" baús da partida têm só esta fração da vida normal; o 1º baú é sempre azul (arma)
const BAUS = { arma: [60, 120], melhoria: [30, 40] };   // [primeira parte com baú, a cada quantas partes] de cada tipo de baú
const CHANCE_CLASSE = [40, 30, 20, 10];        // % da arma sorteada ser Básica, Avançada, Mítica ou Heróica (soma 100)
const DPR_MAX = 2;                            // densidade máxima de pixels do canvas (iPhone = 3x; 2x é bem mais leve e quase não muda o visual)
const geoArmas = () => { const n = Math.max(5, maxArmas()), w = Math.min(60, (332 - 8 * (n - 1)) / n); return { n, w, passo: w + 8, x: 14, y: H - 50 + folgaBase, h: 40 }; };   // barra de armas: 5 espaços de 60 px; com extras os espaços ficam mais estreitos
const MAX_ARMAS = 5;                          // limite de armas ao mesmo tempo durante a batalha
const CRIT = 0.1;                             // chance de acerto crítico (dobra o dano; o número fica vermelho e grande)
const NUM = 100;                              // só visual: multiplica os números mostrados (vida e dano) para dar a sensação de números grandes
const CRESCE_TEMPO = 0.01;                    // a vida das partes também cresce com o tempo da partida: +1% por segundo
const SKILL = { x: 320, get y() { return 550 + folgaBase; }, cargas: 2, congela: 4, recuo: 140 };   // habilidade "Pincelada": posição do botão, usos por partida, segundos de dragão preso, recuo (px)
const CRESCE_VIDA = 0.004;                    // cada parte destruída aumenta em 0,4% a vida das que sobram
const TIERS = [{ nome: "Básica", cor: "#cfcfcf" }, { nome: "Avançada", cor: "#4aa3ff" }, { nome: "Mítica", cor: "#b377ff" }, { nome: "Heróica", cor: "#ffb000" }];
