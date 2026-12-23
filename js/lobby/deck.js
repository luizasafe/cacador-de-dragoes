// Caçador de Dragão · deck de armas, níveis das cartas e troca de cartas
// Coleção com todas as armas. As armas iniciais dos heróis (t: -1) não ocupam espaço do deck.
const ARMAS_DECK = ARMAS.map((a, i) => i).filter(i => ARMAS[i].t >= 0).sort((a, b) => ARMAS[a].t - ARMAS[b].t || a - b);   // ordenada por raridade (o sort é estável: dentro da raridade vale a ordem de ARMAS)   // coleção: todas as armas, menos as iniciais
// Progressão: nível do jogador necessário para usar cada carta. O deck tem até 8 espaços, mas só cresce conforme as cartas são liberadas.
const DESBLOQUEIO = {   // Quem não aparece aqui já vem liberada no nível 1: as 4 Básicas iniciais. Cada classe é liberada em ordem: Avançadas, depois Míticas, depois Heróicas.
  "Dardos Venenosos": 2, "Lança de Caça": 3, "Balista": 4, "Besta Repetidora": 5, "Lança de Gelo": 6, "Flecha Dividida": 8, "Minas de Tinta": 10,                                                                   // Avançadas
  "Cajado de Fogo": 12, "Corrente de Raios": 16, "Buraco Negro": 18, "Nuvem Tóxica": 20, "Chakram de Hélios": 22, "Raio Solar": 24, "Espíritos Caçadores": 26,   // Míticas
  "Dez Anéis": 28, "Lâmina Sagrada": 30, "Chuva de Meteoros": 32, "Onda de Choque": 34, "Fênix": 36, "Pincelada Divina": 38, "Ira de Zeus": 40, "Sopro de Dragão": 42                                          // Heróicas
};
// Nível das cartas (permanente): ao fim de cada partida um baú dá cópias das cartas do deck (e da arma inicial). Juntando cópias a carta sobe de nível, sem limite.
const linhasColecao = () => Math.ceil(ARMAS_DECK.length / COLECAO.colunas);
const JANELA_COLECAO = { topo: 300, fim: 568 };      // janela onde a coleção aparece (y)
const maxScrollColecao = () => Math.max(0, (linhasColecao() - 1) * COLECAO.passoY + COLECAO.alt + 24 - (JANELA_COLECAO.fim - JANELA_COLECAO.topo) + 6);   // até a última linha (carta + etiqueta) caber inteira na janela
const NIVEL_CARTA = { dano: 0.05, cad: 0.02 };                  // cada nível da carta: +5% de dano e +2% de cadência
const custoNivel = n => 2 + n;                                  // cópias para sair do nível n e chegar ao n+1
const BAU_FINAL = { base: 1, porPartes: 40, vitoria: 5 };       // cartas do baú: base + 1 a cada "porPartes" partes destruídas + bônus se vencer
const nivelCarta = A => (perfilJogador.cartas[A.nome] || {}).nivel || 0;     // nível permanente da arma A
// Botão das telas de fim de partida: só ele avança (toques soltos na tela não fazem nada) e fica travado por um instante
// depois que a tela aparece, para um toque dado no meio da partida não passar a tela sem querer.
const BOTAO_FIM = { x: 90, y: 572, w: 180, h: 44 }, BLOQUEIO_FIM = 1200;   // posição (embaixo, no meio) e tempo de trava em ms
const xpDoNivel = n => 500 * (n - 1) ** 2;                    // XP em que o nível n começa
const nivelDoXp = xp => Math.max(1, Math.floor(Math.sqrt(xp / 500)) + 1);   // a conta inversa: o nível de quem tem esse XP
const nivelDe = i => DESBLOQUEIO[ARMAS[i].nome] || 1;          // nível que libera a carta i
const liberada = i => perfilJogador.nivel >= nivelDe(i);       // o jogador já pode usar a carta i?
const tamanhoDeck = () => Math.min(TAMANHO_DECK, ARMAS_DECK.filter(liberada).length);   // o deck cresce junto com as cartas liberadas, até o máximo de 8
const LIMITE_CLASSE = { 2: 3, 3: 2 };                          // limite no deck por raridade: até 3 Míticas (roxas) e até 2 Heróicas (douradas); Básicas e Avançadas não têm limite
const nomeClasse = { 2: "Míticas", 3: "Heróicas" };
const limiteDe = i => LIMITE_CLASSE[ARMAS[i].t];               // undefined = sem limite
const qtdClasse = (lista, t) => lista.filter(i => ARMAS[i].t === t).length;
function ajustarDeck() {                                        // ajusta UM deck (o que está em deckArmas): tira bloqueadas, enche espaços novos e aplica os limites                              // tira do deck as cartas ainda bloqueadas e preenche os espaços novos com cartas liberadas
  const livres = ARMAS_DECK.filter(i => liberada(i) && !deckArmas.includes(i)), antes = deckArmas.join();
  deckArmas = deckArmas.map(i => liberada(i) ? i : livres.shift()).filter(i => i !== undefined);   // bloqueada vira uma carta liberada (se não houver, o espaço some)
  while (deckArmas.length < tamanhoDeck() && livres.length) deckArmas.push(livres.shift());        // espaço novo: entra uma carta recém-liberada
  const comuns = ARMAS_DECK.filter(i => liberada(i) && limiteDe(i) === undefined && !deckArmas.includes(i)), vistas = {};   // deck acima do limite (save antigo ou código importado): as cartas que passam dele viram cartas sem limite
  deckArmas = deckArmas.map(i => { const t = ARMAS[i].t; if (limiteDe(i) === undefined) return i; vistas[t] = (vistas[t] || 0) + 1; return vistas[t] > LIMITE_CLASSE[t] ? comuns.shift() : i; }).filter(i => i !== undefined);
  if (deckArmas.join() !== antes) salvarDeck();
}
function garantirDeckLiberado() {                              // roda o ajuste nos 3 decks (cada um vira "o deck atual" por um instante)
  decks[deckSel] = deckArmas; const orig = deckSel;
  for (let k = 0; k < decks.length; k++) { deckSel = k; deckArmas = decks[k]; ajustarDeck(); decks[k] = deckArmas; }
  deckSel = orig; deckArmas = decks[orig];
}
// Medidas da grade da coleção: o desenho e o toque usam estas mesmas medidas, então nunca ficam fora de sincronia
let scrollColecao = 0, velColecao = 0, arrasto = null;                          // rolagem da coleção (em px) e o arrasto em andamento: { x, y (onde o dedo tocou), rolagem0, moveu }
const COLECAO = { colunas: 5, x0: 7, passoX: 70, larg: 66, y0: 300, passoY: 108, alt: 72 };
const TAMANHO_DECK = 8;
let decks = [], deckSel = 0;                       // 3 decks (listas de armas); deckSel = o deck escolhido, que é o usado nas partidas. deckArmas é sempre o deck escolhido
let deckArmas = ARMAS_DECK.filter(i => nivelDe(i) <= 1).slice(0, TAMANHO_DECK);   // deck inicial: as cartas liberadas no nível 1 (as 4 Básicas iniciais)
let cartaPendente = null, aguardandoAlvo = false;
let avisoRapido = null;                          // aviso rápido no topo do Arsenal: { t (raridade), texto, sub, t0 }; a tela também treme
const DURACAO_AVISO = 2.6;
function avisarLimiteDeck(t) {
  avisoRapido = { t, texto: "LIMITE DE " + LIMITE_CLASSE[t] + " " + nomeClasse[t].toUpperCase() + " NO DECK", sub: "Só dá para trocar uma " + (t === 3 ? "Heróica" : "Mítica") + " por outra carta.", t0: performance.now() };
  som("negado");
}
const idadeAviso = () => avisoRapido ? (performance.now() - avisoRapido.t0) / 1000 : 99;
try {
  const salvas = JSON.parse(localStorage.getItem("deckArmas"));
  if (Array.isArray(salvas)) {
    const validas = ARMAS_DECK.filter(i => salvas.includes(i)).slice(0, TAMANHO_DECK);
    if (validas.length) deckArmas = validas;
  } else {
    // Migra a seleção antiga, caso exista, para os oito primeiros espaços.
    const antigas = JSON.parse(localStorage.getItem("armasHabilitadas"));
    if (Array.isArray(antigas)) {
      const validas = ARMAS_DECK.filter(i => antigas.includes(i)).slice(0, TAMANHO_DECK);
      if (validas.length) deckArmas = validas;
    }
  }
} catch (e) {}
decks = [0, 1, 2].map(() => deckArmas.slice());      // quem só tinha um deck: ele vira o DECK 1 e os outros dois começam como cópia
try {
  const sv = JSON.parse(localStorage.getItem("decks"));
  if (Array.isArray(sv)) sv.slice(0, 3).forEach((d, k) => { if (Array.isArray(d)) { const v = ARMAS_DECK.filter(i => d.includes(i)).slice(0, TAMANHO_DECK); if (v.length) decks[k] = v; } });
  const ds = parseInt(localStorage.getItem("deckSel")); if (ds >= 0 && ds < 3) deckSel = ds;
} catch (e) {}
deckArmas = decks[deckSel];
function salvarDeck() { try { decks[deckSel] = deckArmas; localStorage.setItem("deckArmas", JSON.stringify(deckArmas)); localStorage.setItem("decks", JSON.stringify(decks)); localStorage.setItem("deckSel", String(deckSel)); } catch (e) {} }   // "deckArmas" guarda o deck escolhido (como nas versões antigas)
function trocarDeck(k) {                             // escolhe o deck 1, 2 ou 3: é o que vale nas partidas
  if (k < 0 || k >= decks.length || k === deckSel) return;
  decks[deckSel] = deckArmas; deckSel = k; deckArmas = decks[k];
  cartaPendente = null; aguardandoAlvo = false; salvarDeck(); som("carta");
}
function trocarCartaDeck(slot, carta) {
  if (slot < 0 || slot >= deckArmas.length || !ARMAS_DECK.includes(carta) || !liberada(carta)) return;
  const outro = deckArmas.indexOf(carta);
  const t = ARMAS[carta].t;
  if (outro === -1 && limiteDe(carta) !== undefined && ARMAS[deckArmas[slot]].t !== t && qtdClasse(deckArmas, t) >= LIMITE_CLASSE[t]) {   // passaria do limite da raridade: não deixa
    avisarLimiteDeck(t);
    return;
  }
  if (outro !== -1 && outro !== slot) {
    const antiga = deckArmas[slot]; deckArmas[slot] = carta; deckArmas[outro] = antiga;
  } else deckArmas[slot] = carta;
  cartaPendente = null; aguardandoAlvo = false; salvarDeck();
}
