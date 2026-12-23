// Caçador de Dragão · tabela de armas (a ordem não muda: os decks guardam o número)
// t = classe (-1 = arma inicial). cad = segundos entre tiros, abre = dispersão, atravessa = partes furadas,
// explode = raio da explosão, larg = tamanho do tiro, vida = (não usado: alcance infinito, o tiro só some ao sair da tela)
const ARMAS = [
  { nome: "Tinta", estilo: "tinta", curto: "Tinta", t: -1, cad: 0.35, dano: 1, vel: 520, n: 1, abre: 0, vida: 2, desc: "Gota de tinta precisa e equilibrada" },
  { nome: "Machado de Arremesso", estilo: "machado", curto: "Machado", t: 0, cad: 0.8, dano: 2.2, vel: 380, n: 1, abre: 0, vida: 2, atravessa: 2, larg: 5, desc: "Pesado, fura 2 partes" },
  { nome: "Adagas Rápidas", estilo: "adaga", curto: "Adagas", t: 0, cad: 0.11, dano: 0.45, vel: 560, n: 1, abre: 0.12, vida: 2, desc: "Muito rápidas, dano baixo" },
  { nome: "Funda de Pedras", estilo: "pedra", curto: "Funda", t: 0, cad: 0.75, dano: 0.7, vel: 520, n: 6, abre: 0.7, vida: 0.3, desc: "Vários tiros em leque" },
  { nome: "Lança de Caça", estilo: "lanca", curto: "Lança", t: 1, cad: 1, dano: 2.2, vel: 900, n: 1, abre: 0, vida: 2, atravessa: 6, desc: "Atravessa 6 partes" },
  { nome: "Balista", estilo: "balista", curto: "Balista", t: 1, cad: 1.5, dano: 5, vel: 700, n: 1, abre: 0, vida: 2, atravessa: 3, larg: 5, desc: "Tiro lento, muito dano" },
  { nome: "Besta Repetidora", estilo: "virote", curto: "Besta", t: 1, cad: 0.15, dano: 0.9, vel: 620, n: 1, abre: 0.08, vida: 2, desc: "Rajada rápida e precisa" },
  { nome: "Cajado de Fogo", estilo: "bola", fogo: true, curto: "Cajado", t: 2, cad: 1.2, dano: 3, vel: 320, n: 1, abre: 0.04, vida: 2.5, explode: 46, larg: 5, desc: "Bola de fogo em área" },
  { nome: "Sopro de Dragão", estilo: "chama", fogo: true, curto: "Sopro", t: 3, cad: 0.2, dano: 0.3, vel: 480, n: 5, abre: 0.5, vida: 0.28, atravessa: 3, desc: "Chamas que furam 3 partes" },
  { nome: "Corrente de Raios", estilo: "raio", curto: "Raios", t: 2, cad: 0.6, dano: 1.5, vel: 1100, n: 1, abre: 0.05, vida: 0.5, atravessa: 10, desc: "Raio que atravessa tudo" },
  { nome: "Dez Anéis", curto: "Anéis", t: 3, orbita: true, desc: "Dez anéis giram e cortam o dragão" },
  { nome: "Lâmina Sagrada", estilo: "lamina", curto: "Lâmina", t: 3, cad: 1.1, dano: 6, vel: 600, n: 1, abre: 0, vida: 2, atravessa: 12, larg: 9, desc: "Onda enorme que fura 12 partes" },
  { nome: "Chuva de Meteoros", estilo: "meteoro", fogo: true, curto: "Meteoros", t: 3, cad: 0.9, dano: 3.5, vel: 360, n: 3, abre: 0.5, vida: 2.5, explode: 40, larg: 5, desc: "3 meteoros explosivos" },
  // Armas míticas: cada uma muda COMO o tiro se comporta. duracao = quantos segundos o tiro vive; quica = rebate nas bordas; guiada = persegue o dragão; tempestade = não é tiro, são raios que caem do céu.
  { nome: "Chakram de Hélios", estilo: "chakram", curto: "Chakram", t: 2, quica: true, cad: 1.1, dano: 2.2, vel: 420, n: 1, abre: 0.05, duracao: 5, atravessa: 14, larg: 6, desc: "Disco solar que quica nas bordas da tela" },
  { nome: "Espíritos Caçadores", estilo: "espirito", curto: "Espíritos", t: 2, guiada: true, cad: 1.0, dano: 1.3, vel: 330, n: 3, abre: 1.2, duracao: 4, atravessa: 2, larg: 4, desc: "Três espíritos que perseguem o dragão" },
  { nome: "Ira de Zeus", estilo: "zeus", curto: "Zeus", t: 3, tempestade: true, cad: 0.9, dano: 3.4, n: 3, desc: "Raios divinos caem do céu, sem mirar" },
  // Outras armas iniciais do Espírito da Tinta (t: -1). Ficam no FIM da lista para não mudar o número das armas que já existiam.
  { nome: "Respingos", estilo: "respingo", curto: "Respingos", t: -1, cad: 0.55, dano: 0.48, vel: 480, n: 4, abre: 0.38, vida: 2, desc: "Quatro gotas em leque" },
  { nome: "Traço", estilo: "traco", curto: "Traço", t: -1, cad: 1.1, dano: 1.7, vel: 600, n: 1, abre: 0, vida: 2, atravessa: 2, larg: 5, desc: "Lento, forte e fura 2 partes" },
  // ----- ARMAS NOVAS. Cada uma liga uma "bandeira" que o código da seção 6B entende: bumerangue, veneno, gelo, divide, mina, lob, feixe, onda, fenix, pincel.
  // semCrit = não dá acerto crítico (efeito em área ou contínuo); especial = texto da carta; os números (dano, cad...) são para você balancear.
  // Básicas
  { nome: "Bumerangue", estilo: "bumerangue", curto: "Bumerangue", t: 0, bumerangue: true, ida: 0.45, cad: 1.0, dano: 1.5, vel: 400, n: 1, abre: 0, duracao: 3, atravessa: 3, larg: 6, especial: "Vai e volta", desc: "Vai, volta e acerta a mesma parte duas vezes" },
  { nome: "Dardos Venenosos", estilo: "dardo", curto: "Dardos", t: 0, cad: 0.3, dano: 0.3, vel: 560, n: 1, abre: 0.1, vida: 2, veneno: { dur: 3.5, mult: 2 }, especial: "Envenena", desc: "Dano baixo, mas o veneno continua ferindo por alguns segundos" },
  // Avançadas
  { nome: "Lança de Gelo", estilo: "gelo", curto: "Lança Gelo", t: 1, cad: 0.9, dano: 1.5, vel: 820, n: 1, abre: 0, vida: 2, atravessa: 4, larg: 4, gelo: 0.7, especial: "Deixa o dragão lento", desc: "Cada acerto deixa o dragão mais lento por um instante" },
  { nome: "Flecha Dividida", estilo: "flechadiv", curto: "Flecha", t: 1, cad: 0.8, dano: 1.6, vel: 700, n: 1, abre: 0.03, vida: 2, larg: 4, divide: true, especial: "Vira 3 flechas", desc: "Ao furar a primeira parte, vira 3 flechas em leque" },
  { nome: "Minas de Tinta", estilo: "mina", curto: "Minas", t: 1, mina: true, semCrit: true, cad: 1.6, dano: 3, n: 2, explode: 44, especial: "Minas no caminho", desc: "Planta explosivos no caminho que o dragão vai percorrer" },
  // Míticas
  { nome: "Buraco Negro", estilo: "buraco", curto: "Buraco", t: 2, lob: "buraco", semCrit: true, cad: 4, dano: 4, vel: 320, n: 1, voo: 0.5, duracao: 2.2, explode: 60, larg: 5, especial: "Puxa e explode", desc: "Puxa as partes para o centro e explode" },
  { nome: "Nuvem Tóxica", estilo: "nuvem", curto: "Nuvem", t: 2, lob: "nuvem", semCrit: true, cad: 2.2, dano: 0.9, vel: 300, n: 1, voo: 0.45, duracao: 6, raio: 40, larg: 4, especial: "Mancha tóxica", desc: "Deixa uma mancha na tela que fere as partes que passam por ela" },
  { nome: "Raio Solar", estilo: "solar", curto: "Raio Solar", t: 2, feixe: true, semCrit: true, dano: 0.5, larg: 5, especial: "Feixe contínuo", desc: "Feixe contínuo que gira junto com a mira" },
  // Heróicas
  { nome: "Onda de Choque", estilo: "onda", curto: "Onda", t: 3, onda: true, semCrit: true, cad: 3.0, dano: 2.0, vel: 380, n: 1, empurra: 60, especial: "Empurra tudo", desc: "Um anel que sai do herói, empurra e fere tudo" },
  { nome: "Fênix", estilo: "fenix", curto: "Fênix", t: 3, fenix: true, semCrit: true, cad: 4.0, dano: 3.0, n: 1, duracao: 5, especial: "Rastro de fogo", desc: "Voa em espiral pela tela e deixa um rastro de fogo" },
  { nome: "Pincelada Divina", estilo: "pincel", curto: "Pincel", t: 3, pincel: true, semCrit: true, cad: 2.6, dano: 5.5, n: 1, larg: 34, especial: "Corta a tela inteira", desc: "Um traço enorme de pincel que corta a tela inteira" },
  // Armas iniciais do Espírito da Rainha do Sol (t: -1). Ficam no FIM da lista para não mudar o número das armas que já existiam. queima = a parte atingida pega fogo (força da queimadura = fração do padrão).
  { nome: "Centelha Solar", estilo: "centelha", curto: "Centelha", t: -1, fogo: true, queima: 0.2, cad: 0.4, dano: 0.65, vel: 560, n: 1, abre: 0, vida: 2, especial: "Queima", desc: "Centelha precisa que deixa a parte em chamas" },
  { nome: "Fagulhas", estilo: "fagulha", curto: "Fagulhas", t: -1, fogo: true, queima: 0.15, cad: 0.5, dano: 0.3, vel: 500, n: 5, abre: 0.55, duracao: 0.6, vida: 2, especial: "Queima", desc: "Cinco fagulhas em leque, de curto alcance, que deixam brasa" },
  { nome: "Corona", estilo: "corona", curto: "Corona", t: -1, fogo: true, queima: 0.35, cad: 1.2, dano: 1.9, vel: 600, n: 1, abre: 0, vida: 2, atravessa: 3, larg: 6, especial: "Queima", desc: "Disco solar lento e forte: fura 3 partes e queima" }
];
const corDe = a => a.t >= 0 ? TIERS[a.t].cor : "#ffffff";
