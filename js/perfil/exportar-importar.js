// Caçador de Dragão · exportar e importar o progresso

// ===== EXPORTAR / IMPORTAR PROGRESSO =====
// O progresso vira um texto ("código") que o jogador copia e guarda. O código leva um número de versão (v) para
// poder mudar de formato no futuro, e o deck vai pelo NOME das armas (e não pelo número), então novas armas não quebram códigos antigos.
const PREFIXO = "CDD1.";                                    // marca do formato (versão 1)
function gerarCodigo() {
  decks[deckSel] = deckArmas;
  const dados = { v: 2, deck: deckArmas.map(i => ARMAS[i].nome), decks: decks.map(d => d.map(i => ARMAS[i].nome)), deckSel, perfil: { ...perfilJogador } };   // "deck" = o escolhido (códigos antigos); "decks" = os 3   // v2: o progresso de cada modo (com os recordes) vai dentro do perfil, em perfil.modos
  return PREFIXO + btoa(unescape(encodeURIComponent(JSON.stringify(dados))));   // JSON -> texto seguro para copiar (base64)
}
const numero = v => Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), 1e12) : 0;   // número válido e não negativo, senão 0
function lerCodigo(texto) {       // o texto colado é "entrada de fora": valida tudo antes de mexer no jogo
  texto = String(texto).replace(/\s+/g, "");
  if (!texto.startsWith(PREFIXO)) return { erro: "Esse código não é do Caçador de Dragão." };
  let d;
  try { d = JSON.parse(decodeURIComponent(escape(atob(texto.slice(PREFIXO.length))))); } catch (e) { return { erro: "Código incompleto ou corrompido. Copie de novo, inteiro." }; }
  if (!d || (d.v !== 1 && d.v !== 2)) return { erro: "Versão do código desconhecida." };   // código v1 (antigo) não tem progresso por modo: o recorde dele é ignorado
  const lerDeck = nomes => {                                                                // nomes -> números, ignorando armas que não existem
    const nd = [];
    for (const nome of (Array.isArray(nomes) ? nomes : []).slice(0, TAMANHO_DECK)) { const i = ARMAS_DECK.find(j => ARMAS[j].nome === nome); if (i !== undefined && !nd.includes(i)) nd.push(i); }
    for (const i of ARMAS_DECK) if (nd.length < TAMANHO_DECK && !nd.includes(i)) nd.push(i);   // completa se faltar carta
    return nd;
  };
  const novoDeck = lerDeck(d.deck);
  const novosDecks = [0, 1, 2].map(k => Array.isArray(d.decks) && Array.isArray(d.decks[k]) ? lerDeck(d.decks[k]) : novoDeck.slice());   // código antigo (só "deck"): os 3 decks começam iguais
  const novoSel = Number.isInteger(d.deckSel) && d.deckSel >= 0 && d.deckSel < 3 ? d.deckSel : 0;
  const p = d.perfil || {}, xp = numero(p.xp), cartas = {}, modos = {};
  if (p.cartas && typeof p.cartas === "object") migrarArco(p.cartas);                      // códigos antigos ainda falam em "Arco"
  if (p.cartas && typeof p.cartas === "object") for (const a of ARMAS) { const c = p.cartas[a.nome]; if (c && typeof c === "object") cartas[a.nome] = { nivel: numero(c.nivel), copias: numero(c.copias) }; }   // só armas que existem
  if (p.modos && typeof p.modos === "object") for (const dr of DRAGOES) for (const df of DIFICULDADES) for (const suf of ["", "|inf"]) {   // só os modos que existem (e o Infinito de cada um); tudo vira número válido
    const k = dr.id + "|" + df.id + suf, m = p.modos[k];
    if (m && typeof m === "object") modos[k] = { xp: numero(m.xp), nivel: nivelDoXp(numero(m.xp)), vitorias: numero(m.vitorias), derrotas: numero(m.derrotas), tempo: numero(m.tempo), partes: numero(m.partes), pontos: numero(m.pontos), rapida: numero(m.rapida) };
  }
  decks = novosDecks; deckSel = novoSel; deckArmas = decks[deckSel]; salvarDeck();                                                      // só aqui, com tudo validado, o jogo é alterado
  perfilJogador = { partidas: numero(p.partidas), vitorias: numero(p.vitorias), derrotas: numero(p.derrotas), xp, cartas, nivel: nivelDoXp(xp), modos, heroi: p.heroi, armaHeroi: p.armaHeroi && typeof p.armaHeroi === "object" ? { ...p.armaHeroi } : {}, conquistas: limparConq(p.conquistas), estat: limparEstat(p.estat) };
  aplicarHeroiSalvo();                                                                     // valida o id vindo do código (códigos antigos não têm herói)
  ajustarDificuldades();                                                                   // o progresso importado decide o que está liberado
  salvarPerfil();
  garantirDeckLiberado();                                                                  // o código pode ter cartas que este perfil ainda não liberou
  return { ok: true };
}
const caixa = document.getElementById("saveBox"), caixaTxt = document.getElementById("saveTxt"), caixaAcao = document.getElementById("saveAcao"), caixaMsg = document.getElementById("saveMsg");
let caixaModo = null;
function abrirCaixa(modo) {
  caixaModo = modo; caixaMsg.textContent = "";
  document.getElementById("saveTitulo").textContent = modo === "exportar" ? "Exportar progresso" : "Importar progresso";
  document.getElementById("saveDica").textContent = modo === "exportar" ? "Copie o código e guarde onde quiser (notas, chat...). Para restaurar, use Importar."
    : "Cole aqui o código que você exportou. Isso substitui o progresso deste aparelho.";
  caixaTxt.readOnly = modo === "exportar"; caixaTxt.value = modo === "exportar" ? gerarCodigo() : "";
  caixaAcao.textContent = modo === "exportar" ? "Copiar código" : "Importar";
  caixa.hidden = false;
}
function mensagemCaixa(txt, ok) { caixaMsg.textContent = txt; caixaMsg.style.color = ok ? "#8fd18a" : "#ff8a7a"; }
caixaAcao.addEventListener("click", async () => {
  if (caixaModo === "exportar") {
    caixaTxt.focus(); caixaTxt.select(); caixaTxt.setSelectionRange(0, caixaTxt.value.length);
    try { await navigator.clipboard.writeText(caixaTxt.value); mensagemCaixa("Copiado!", true); }
    catch (e) { mensagemCaixa(document.execCommand("copy") ? "Copiado!" : "Não deu para copiar sozinho: segure no texto e toque em Copiar.", true); }
  } else {
    const r = lerCodigo(caixaTxt.value);
    if (r.erro) mensagemCaixa(r.erro, false); else { caixaTxt.value = ""; mensagemCaixa("Progresso importado!", true); }
  }
});
document.getElementById("saveFechar").addEventListener("click", () => { caixa.hidden = true; });
