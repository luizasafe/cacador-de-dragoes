// Caçador de Dragão · textos e janela de ajuda

// ===== AJUDA =====
const AJUDA = [
  { titulo: "O jogo", itens: [
    `Você é um espírito (de tinta ou de ouro), parado no centro da tela. Um dragão gigante, com ${N_PARTES} partes, se enrola pela tela em direção a você.`,
    "Destrua as partes do dragão antes que a cabeça dele te alcance.",
    "Cada parte destruída empurra o dragão para trás.",
    "Se a cabeça chegar no herói, você perde. O jogo é difícil de propósito!"] },
  { titulo: "Controles", itens: [
    "O herói atira sozinho. Você só escolhe a direção da mira.",
    "Modo Seguir o dedo: ele mira para onde o seu dedo está.",
    "Modo Joystick: encoste em qualquer lugar da tela e arraste.",
    "A engrenagem, no canto superior esquerdo, pausa o jogo. Em Opções você troca o modo de mira, o som e o contador de FPS."] },
  { titulo: "Armas", itens: [
    `As armas que você encontra durante a partida atiram ao mesmo tempo (no máximo ${MAX_ARMAS}). Você nunca pega a mesma arma duas vezes.`,
    "A barra de baixo mostra as suas armas. Toque numa para torná-la a principal: ela ganha +20% em tudo.",
    "O deck do Arsenal define quais 8 armas podem aparecer nos baús. São 3 decks (DECK 1, 2 e 3): o que estiver escolhido é o usado na partida. Sua arma inicial é escolhida na aba Heróis. As armas têm 4 raridades: Básica, Avançada, Mítica e Heróica. No deck cabem até 3 cartas Míticas e até 2 Heróicas, cada limite por conta própria; o resto é Básica ou Avançada, à sua escolha.",
    "Nos baús de melhoria aparecem evoluções das armas que você já tem. As armas do herói (Tinta, Respingos e Traço), as Básicas, as Avançadas têm 4 evoluções próprias e as Míticas têm 5, todas bem fortes: a última é a FORMA SUPREMA (carta dourada), um poder único de cada arma.",
    "Gelo (azul), veneno (verde) e queimadura (laranja) marcam a parte do dragão. Algumas evoluções causam mais dano ou mais crítico nas partes marcadas: combine armas que marcam com armas que aproveitam.",
    "O número que sobe quando você acerta é o dano. Número grande e vermelho é acerto crítico!"] },
  { titulo: "Baús", itens: [
    "Algumas partes do dragão carregam um baú. Destrua a parte para pegar o prêmio.",
    "Baú azul: você escolhe 1 entre 3 armas. Quando você já tem todas as armas, os baús azuis desaparecem.",
    "Baú dourado: você escolhe 1 entre 3 melhorias (dano, cadência, recuo do dragão, perfuração).",
    "O jogo pausa para você escolher, e não dá para sair sem escolher uma carta."] },
  { titulo: "Progressão", itens: [
    "No fim de cada partida você ganha XP igual à pontuação, e o XP faz o seu nível subir. Cada dragão e cada dificuldade têm o seu nível e os seus recordes.",
    "Dificuldades: no Dragão de Fogo, a Aguada está liberada desde o início, a Sumi abre no nível 5 da conta e o Nanquim abre depois de você vencer uma partida na Sumi. O Jade, o Celestial e o de Pedra têm progressão própria: ao acordar, só a Aguada abre; vencer o dragão na Aguada libera a Sumi, e vencê-lo na Sumi libera o Nanquim.",
    "Algumas cartas começam bloqueadas (cadeado no Arsenal) e são liberadas ao chegar no nível indicado. Para isso vale o nível da conta, a soma do XP de todos os modos.",
    "No fim de cada partida você ganha um baú com cópias das cartas do seu deck (e da sua arma inicial). Juntando cópias, a carta sobe de nível: mais dano e mais cadência, sem limite.",
    "O Perfil mostra a barra do próximo nível e deixa exportar e importar o progresso."] },
  { titulo: "O dragão", itens: [
    "De tempos em tempos ele recua e depois dispara num sprint. Aparece um aviso antes. Nos primeiros 90 segundos os sprints são mais espaçados.",
    "O Dragão Celestial é mais resistente (vida ×4; o Jade é ×2), às vezes dá um segundo sprint e usa o Rugido Celestial: a juba se abre, uma onda dissipa seus tiros e ele avança. Depois do rugido ele fica exausto e leva mais dano. A habilidade do herói interrompe o rugido. Nele, as dificuldades abrem uma de cada vez: a Sumi depois de vencê-lo na Aguada e o Nanquim depois de vencê-lo na Sumi.",
    "O Dragão de Jade não faz o sprint comum: o ataque dele é o Mergulho. Ele recua, marolas aparecem no corpo e ele afunda no lago por uns 3 segundos. Submerso, seus tiros passam direto e ele avança rápido, como num sprint. Ao emergir fica ofegante e leva mais dano. A habilidade do herói interrompe o mergulho e o faz emergir na hora. No Nanquim o Mergulho vem um pouco mais seguido.",
    "O Dragão de Pedra (vida ×5) também não faz o sprint: ele para e acende os Selos de Runa. Mire nas partes marcadas e quebre todas antes do tempo acabar: o corpo racha e leva mais dano. Se sobrar algum selo, ele vira pedra, quase não sente os tiros e avança. Cada selo quebrado encurta esse tempo. A habilidade do herói racha o dragão na hora.",
    "A vida das partes cresce com o tempo e a cada parte destruída. O “Vida ×” no topo mostra o quanto.",
    "O número branco em cima de uma parte é a vida que falta nela."] },
  { titulo: "Botões", itens: [
    `Botão redondo (habilidade do herói): ${SKILL.cargas} usos por partida. Espírito da Tinta, Pincelada: a tinta prende o dragão por ${SKILL.congela} segundos e o empurra para trás. Espírito da Rainha do Sol, Esplendor: uma explosão de luz fere e queima todas as partes na tela, empurra o dragão para trás e o ofusca por ${NOVA.ofusca} segundos.`,
    "Botão Dragão: escolha 1x, 2x, 3x, 5x ou 7x. A pontuação de sobrevivência e das partes destruídas acompanha esse multiplicador; vencer também dá bônus de 500 × velocidade.",
    "Engrenagem: pausa, opções, reiniciar e voltar ao menu.",
    "Botão ?: abre esta ajuda de novo.",
    "Quando você perde, aparece o resumo da partida e o seu recorde."] }
];
function quebrar(texto, larg) {                    // quebra o texto em linhas que cabem na largura (usa a fonte atual)
  const linhas = []; let atual = "";
  for (const palavra of texto.split(" ")) {
    const teste = atual ? atual + " " + palavra : palavra;
    if (ctx.measureText(teste).width > larg && atual) { linhas.push(atual); atual = palavra; } else atual = teste;
  }
  if (atual) linhas.push(atual);
  return linhas;
}
function fecharAjuda() { ajuda = false; try { localStorage.setItem("ajudaVista", "1"); } catch (e) {} }
