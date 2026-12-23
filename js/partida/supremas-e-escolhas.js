// Caçador de Dragão · Formas Supremas e cartas de melhoria
// FORMA SUPREMA: ao pegar o 4º nível de uma arma Básica ou Avançada, a tela treme, anéis dourados abrem e o nome da forma aparece
function formaSuprema(A) {
  partidaEst.suprema++; som("furia"); tremor = Math.max(tremor, 6);
  for (const r of [90, 170, 260]) efeitos.push({ x: CX, y: CY, r, t: 0.3, est: "supremo" });
  clarao("255,211,74", 0.4, 0.5);
  textos.push({ x: CX, y: 210, txt: "FORMA SUPREMA", t: 2.4, grande: true, crit: false, cor: "#ffd34a", tam: 26 });
  textos.push({ x: CX, y: 238, txt: EVO[A.nome].niveis[EVO[A.nome].niveis.length - 1].nome, t: 2.4, grande: false, crit: false, cor: "#fff0b8", tam: 18 });
  faisca(CX, CY, "#ffd34a", 50, 280, 0.9, 2.4); faisca(CX, CY, "#fff0b8", 30, 180, 0.7, 1.8);
}
// Mil Lâminas (Adagas, Forma Suprema): a cada N disparos, 20 adagas saem do herói em círculo
function novaLaminas(A, buff) {
  const n = 20, off = Math.random() * 6.283;
  for (let k = 0; k < n; k++) balas.push(balaBase(A, buff, CX, CY, off + k * 6.283 / n, A.vel * buff, 2));
  efeitos.push({ x: CX, y: CY, r: 70, t: 0.3, est: "supremo" }); som("pincelada"); tremor = Math.max(tremor, 2);
}
// Era Glacial (Lança de Gelo, Forma Suprema): a parte congelada que morre se estilhaça: congela as vizinhas e explode, que podem estilhaçar também (cada onda com 70% do dano)
const marcarEstilhaco = (p, d, dono) => { if (d > (p.estD || 0)) { p.estD = d; p.estDono = dono; } };   // a parte congelada guarda o dano do estilhaço e quem a congelou
function estilhacar(p) {
  const d = p.estD, dono = p.estDono; p.estD = 0;
  for (const q of vizinhas(p, 3)) { q.geloT = Math.max(q.geloT || 0, MARCA_GELO); marcarEstilhaco(q, d * 0.7, dono); }
  explodir(p.x, p.y, 42, d, "gelo", dono);
}
// UMA FORMA SUPREMA POR BATALHA: se já existe uma e o jogador escolhe outra, abre a caixa de confirmação.
// Substituir: a antiga volta ao nível anterior e sua Forma Suprema não aparece mais nesta batalha.
const BTN_SUP_SIM = { x: 44, y: 372, w: 128, h: 46 }, BTN_SUP_NAO = { x: 188, y: 372, w: 128, h: 46 };
const BTN_DESCARTA = { x: 90, y: 540, w: 180, h: 44 };
const descartavel = () => !!escolha && inf && meus.length >= maxArmas() && escolha.cartas.some(c => c.nova !== undefined);   // Infinito, espaços cheios, baú de arma: dá para descartar o baú
const SEL_Y = 128, BTN_SEL_NAO = { x: 100, y: 582, w: 160, h: 42 }, BTN_SEL_VOLTA = { x: 30, y: 582, w: 140, h: 42 }, BTN_SEL_DESC = { x: 190, y: 582, w: 140, h: 42 };
const abrirSeletor = (titulo, sub, itens, descartar = false) => { seletor = { titulo, sub, itens, descartar }; };   // descartar = mostra o botão que fecha o baú sem trocar nada
function abrirSeletorArma(c) {                      // Infinito, espaços cheios: qual das suas armas sai para a nova entrar
  abrirSeletor("QUAL ARMA SAI?", "Ela será trocada por " + c.nome, meus.map(j => { const A = ARMAS[j], nv = nivArma[A.nome] || 0;
    return { nome: A.nome, rot: (supremas.includes(A.nome) ? "★ " : "") + "nv " + nv + "/" + maxNiv(A), cor: corDe(A), f() {
      meus = meus.filter(x => x !== j); nivArma[A.nome] = 0; delete recargas[A.nome]; delete recargas[j]; supremas = supremas.filter(n => n !== A.nome); if (supremaDe === A.nome) supremaDe = null;
      c.aplicar(); if (armaSel === j) armaSel = c.nova; } }; }));
}
function abrirSeletorSup(c) {                       // Infinito, 3 Supremas já ativas: qual volta ao nível anterior
  abrirSeletor("QUAL SUPREMA VOLTA?", "Ela volta ao nível anterior e não aparece mais nesta batalha", supremas.map(n => { const A = ARMAS.find(a => a.nome === n);
    return { nome: nomeSupremaDe(n), rot: A.curto, cor: "#ffd34a", f() { trocarSuprema(c, n); } }; }));
}
const nomeSupremaDe = n => EVO[n].niveis[EVO[n].niveis.length - 1].nome;
function trocarSuprema(c, nome = supremaDe) {
  const velha = ARMAS.find(a => a.nome === nome);
  if (velha) nivArma[velha.nome] = maxNiv(velha) - 1;
  supremaBloq[nome] = true; supremas = supremas.filter(n => n !== nome);
  c.aplicar();                                      // aplicar() já marca a nova como a Forma Suprema atual
}
// Lista tudo que pode aparecer numa carta de melhoria agora: as melhorias gerais + a evolução de cada arma que você tem (até o nível máximo)
function opcoesMelhoria() {
  const lista = MELHORIAS.filter(m => !m.ok || m.ok()).map(m => ({ rotulo: "Melhoria", nome: m.nome, desc: m.desc, cor: "#ffc933", principal: !!m.principal, aplicar: m.f }));
  for (const i of meus) {
    const A = ARMAS[i], nv = nivArma[A.nome] || 0, max = maxNiv(A);
    if (nv >= max) continue;
    const N = EVO[A.nome].niveis, ultimo = temSuprema(A) && nv + 1 === max;
    if (ultimo && !supremaLiberada(A)) continue;               // Heróica: a Forma Suprema só aparece com a arma Básica/Avançada exigida (SUPREMA_EXIGE)
    if (ultimo && supremaBloq[A.nome]) continue;                // Forma Suprema que foi substituída nesta batalha: não aparece mais
    // formato novo: cada nível tem nome e texto próprios; o último é a FORMA SUPREMA
    if (N) lista.push({ rotulo: (ultimo ? "★ FORMA SUPREMA" : "Evolução") + " · " + A.curto + " (nível " + (nv + 1) + " de " + max + ")", nome: N[nv].nome, desc: N[nv].desc, cor: ultimo ? "#ffd34a" : corDe(A), baixa: true, suprema: ultimo, arma: A.nome, aplicar() { nivArma[A.nome] = nv + 1; if (ultimo) { supremaDe = A.nome; supremas.push(A.nome); formaSuprema(A); } else if (supremasBloqueadas().includes(A)) avisoSup("SUPREMA BLOQUEADA", A.curto + " precisa de: " + SUPREMA_EXIGE[A.nome].join(" ou "), "#ff9a7a"); } });
    else lista.push({ rotulo: "Evolução · " + A.curto + " (nível " + (nv + 1) + " de " + max + ")", nome: A.curto + ": " + EVO[A.nome].desc, desc: "Só vale para esta arma", cor: corDe(A), aplicar() { nivArma[A.nome] = nv + 1; } });
  }
  return lista;
}
// Monta as 3 cartas de um baú: baú de arma = 3 armas (a classe de cada uma é sorteada por CHANCE_CLASSE); baú de melhoria = 3 melhorias
function montarEscolha(q) {
  const cartas = [], naTela = [], pool = embaralhar(opcoesMelhoria());
  // Sorteio livre. Só há "piedade": se os últimos baús de melhoria vieram sem nenhuma das 4 clássicas (Dano, Cadência, Recuo, Perfuração), o próximo traz uma.
  if (q.tipo !== "arma" && semClassica >= PIEDADE) { const ip = pool.findIndex(c => c.principal); if (ip >= 0) cartas.push(pool.splice(ip, 1)[0]); }
  if (q.tipo !== "arma" && PIEDADE_EVO !== null && semEvo >= PIEDADE_EVO) { const ie = pool.findIndex(c => c.baixa); if (ie >= 0) cartas.push(pool.splice(ie, 1)[0]); }   // piedade da evolução (Básicas e Avançadas)
  for (let k = cartas.length; k < 3; k++) {
    const i = q.tipo === "arma" ? sortearArma(naTela) : null;   // baú de arma: cartas de arma; baú de melhoria: cartas de melhoria
    if (q.tipo === "arma" && i === null) break;                // baú azul só tem armas: se faltarem armas, mostra menos cartas (nunca melhorias)
    if (i !== null) {
      naTela.push(i); const a = ARMAS[i];
      cartas.push({ rotulo: "Arma " + TIERS[a.t].nome, nome: a.nome, desc: a.desc, cor: TIERS[a.t].cor, nova: i, aplicar() { const antes = supremasBloqueadas(); meus.push(i); for (const A of antes) if (supremaLiberada(A)) avisoSup("SUPREMA LIBERADA", A.curto + ": a Forma Suprema pode aparecer nos baús", "#ffd34a"); } });
    } else {
      cartas.push(pool.pop());
    }
  }
  if (q.tipo !== "arma") semEvo = cartas.some(c => c.baixa) ? 0 : semEvo + 1;                  // conta baús de melhoria seguidos sem evolução de Básica/Avançada
  if (q.tipo !== "arma") semClassica = cartas.some(c => c.principal) ? 0 : semClassica + 1;     // conta baús de melhoria seguidos sem clássica
  if (!cartas.length) return null;                             // baú azul sem nenhuma arma para oferecer: não abre
  return { titulo: q.tipo === "arma" ? "Escolha uma arma" : naTela.length === 3 ? "Escolha uma arma" : naTela.length === 0 ? "Escolha uma melhoria" : "Escolha uma carta", cartas };
}
