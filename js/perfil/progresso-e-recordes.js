// Caçador de Dragão · progresso, recordes, baú final e habilidade
if (!perfilJogador.cartas || typeof perfilJogador.cartas !== "object") perfilJogador.cartas = {};   // perfis antigos não tinham níveis de carta
if (!perfilJogador.modos || typeof perfilJogador.modos !== "object") perfilJogador.modos = {};       // perfis antigos não tinham progresso por modo
// Progresso por MODO = dragão + dificuldade (6 combinações). Cada modo tem o seu nível, XP, vitórias/derrotas e recordes, e todos começam do zero.
// O XP também soma no nível da CONTA (perfilJogador.nivel), que continua sendo quem libera cartas, armas e heróis: assim trocar de modo nunca trava o seu deck.
// tempo = MAIOR tempo sobrevivido (só partidas perdidas); rapida = vitória MAIS RÁPIDA (0 = ainda nenhuma; aqui menos é melhor)
const chaveModo = () => DRAGOES[dragaoSel].id + "|" + D().id + ((tela === "jogo" ? inf : infinito) ? "|inf" : "");   // o Infinito tem o seu próprio registro (nível e recordes): "jade|medio|inf"; na partida vale o que estava ligado quando ela começou                        // ex.: "jade|medio"
const modoVazio = () => ({ xp: 0, nivel: 1, vitorias: 0, derrotas: 0, tempo: 0, partes: 0, pontos: 0, rapida: 0 });
function progressoAtual() { const k = chaveModo(); return perfilJogador.modos[k] || (perfilJogador.modos[k] = modoVazio()); }   // o modo escolhido agora (criado na primeira vez que é usado)
// Dificuldades liberadas no Dragão de Fogo: Aguada desde o início; Sumi no nível 5 da CONTA; Nanquim depois de vencer uma partida na Sumi (em qualquer dragão). Jade e Celestial têm progressão própria (veja dificLiberada).
// Nada disso é guardado como "trava": é calculado a partir do progresso que já existe (nível da conta e vitórias por modo). Por isso quem já
// tinha jogado na Sumi ou no Nanquim antes desta versão continua com elas liberadas, e exportar/importar progresso funciona sem mudar nada.
const NIVEL_SUMI = 5;
const modosDe = id => DRAGOES.map(dr => perfilJogador.modos[dr.id + "|" + id]).filter(Boolean);
const jaJogou = id => modosDe(id).some(m => m.xp > 0 || m.vitorias > 0 || m.derrotas > 0 || m.pontos > 0);
const PROG_PROPRIA = { jade: "Jade", branco: "Celestial", pedra: "de Pedra" };   // dragões com progressão de dificuldade PRÓPRIA (valor = nome curto usado nos avisos); o de Fogo usa a progressão da conta
function dificLiberada(k, dr = dragaoSel) {       // "dr" = índice do dragão (o escolhido, se omitido)
  const id = DIFICULDADES[k].id;
  if (PROG_PROPRIA[DRAGOES[dr].id]) {              // Jade e Celestial: progressão própria. Aguada desde que o dragão acorda; Sumi depois de vencê-lo na Aguada; Nanquim depois de vencê-lo na Sumi. Quem já jogou nele na Sumi ou no Nanquim continua com elas
    const m = i => perfilJogador.modos[DRAGOES[dr].id + "|" + i], venceu = i => !!m(i) && m(i).vitorias > 0, jogou = i => !!m(i) && (m(i).xp > 0 || m(i).vitorias > 0 || m(i).derrotas > 0 || m(i).pontos > 0);
    if (id === "facil") return true;
    if (id === "medio") return venceu("facil") || jogou("medio") || jogou("dificil");
    return venceu("medio") || jogou("dificil");
  }
  if (id === "facil") return true;
  if (id === "medio") return perfilJogador.nivel >= NIVEL_SUMI || jaJogou("medio") || jaJogou("dificil");
  return modosDe("medio").some(m => m.vitorias > 0) || jaJogou("dificil");
}
// Dragão de Jade: liberado depois de derrotar o Dragão de Fogo no Nanquim. Também calculado do progresso (quem já jogou com o Jade antes continua com ele).
const dragaoLiberado = k => DRAGOES[k].id === "branco" ? brancoLiberado() : DRAGOES[k].id === "pedra" ? pedraLiberado() : DRAGOES[k].id !== "jade" || DIFICULDADES.some(d => { const m = perfilJogador.modos["jade|" + d.id]; return m && (m.xp > 0 || m.vitorias > 0 || m.derrotas > 0 || m.pontos > 0); }) || !!(perfilJogador.modos["fogo|dificil"] && perfilJogador.modos["fogo|dificil"].vitorias > 0);
// Dragão Celestial (id "branco"): liberado depois de derrotar o Dragão de Jade no Nanquim; as dificuldades dele abrem uma a uma (veja dificLiberada). Calculado só do progresso (nada fica gravado fora do save): quem já jogou nele continua com ele.
const brancoLiberado = () => DIFICULDADES.some(d => { const m = perfilJogador.modos["branco|" + d.id]; return m && (m.xp > 0 || m.vitorias > 0 || m.derrotas > 0 || m.pontos > 0); }) || !!(perfilJogador.modos["jade|dificil"] && perfilJogador.modos["jade|dificil"].vitorias > 0);   // só pelo progresso (como o Jade): vitória no Jade em Nanquim, ou já ter jogado no Celestial
// Dragão de Pedra: liberado depois de derrotar o Celestial no Nanquim, seguindo a mesma fila (Fogo, Jade, Celestial, Pedra). Quem já jogou nele continua com ele.
const pedraLiberado = () => DIFICULDADES.some(d => { const m = perfilJogador.modos["pedra|" + d.id]; return m && (m.xp > 0 || m.vitorias > 0 || m.derrotas > 0 || m.pontos > 0); }) || !!(perfilJogador.modos["branco|dificil"] && perfilJogador.modos["branco|dificil"].vitorias > 0);
const chaveVista = (k, dr = dragaoSel) => (PROG_PROPRIA[DRAGOES[dr].id] ? DRAGOES[dr].id + "|" : "") + DIFICULDADES[k].id;   // o que fica gravado em dificVistas: o id da dificuldade (e "dragão|id" para Jade e Celestial, que têm progressão própria)
const dificPendentes = () => DIFICULDADES.map((d, k) => k).filter(k => dificLiberada(k) && !perfilJogador.dificVistas.includes(chaveVista(k)));   // liberadas, mas a animação de conquista ainda não rodou
function ajustarDificuldades() {                  // roda ao abrir o jogo e depois de importar progresso
  if (!Array.isArray(perfilJogador.dificVistas)) { perfilJogador.dificVistas = DIFICULDADES.filter((d, k) => dificLiberada(k, 0)).map(d => d.id); salvarPerfil(); }   // perfil antigo ou importado: o que já está liberado conta como visto (sem animação)
  { let mudou = false;   // quem já jogou o Jade ou o Celestial numa dificuldade: ela conta como vista (sem animação)
    DRAGOES.forEach((dg, ib) => { if (!PROG_PROPRIA[dg.id]) return;
      DIFICULDADES.forEach((d, k) => { const m = perfilJogador.modos[dg.id + "|" + d.id], c = dg.id + "|" + d.id; if (m && (m.xp > 0 || m.vitorias > 0 || m.derrotas > 0 || m.pontos > 0) && dificLiberada(k, ib) && !perfilJogador.dificVistas.includes(c)) { perfilJogador.dificVistas.push(c); mudou = true; } }); });
    if (mudou) salvarPerfil(); }
  if (!dragaoLiberado(dragaoSel)) { dragaoSel = 0; guardar("dragaoSel", 0); }   // dragão guardado ainda trancado: volta para o de Fogo
  if (!dificLiberada(dificSel)) { dificSel = 0; guardar("dificSel", 0); }   // a dificuldade guardada ainda está trancada (jogador novo): volta para a Aguada
}
migrarArco(perfilJogador.cartas);
garantirDeckLiberado();                           // o perfil já foi carregado: o deck salvo não pode ter cartas bloqueadas
aplicarHeroiSalvo();                              // idem para o herói escolhido
ajustarDificuldades();                            // dificuldade guardada trancada -> Aguada; perfil sem "vistas" -> o que já está liberado não anima
let bauFinal = null, bauVisto = false, fimDesde = 0;   // fimDesde: quando a tela de fim atual apareceu            // baú do fim da partida e se o jogador já passou para a tela dele
// Modo Infinito: freio da recompensa. Até "ref" (um dragão inteiro) conta tudo; depois disso cresce só com o logaritmo, para uma partida de horas não render cartas e XP sem limite. No XP o freio é calculado sobre a pontuação "como se tudo fosse 1x" (pontBase), para não depender da velocidade ligada no fim da partida.
const freioInfinito = (v, ref) => v <= ref ? v : ref * (1 + Math.log(v / ref));
function gerarBauFinal() {                        // sorteia as cartas do baú, soma as cópias e sobe de nível o que der
  const total = BAU_FINAL.base + Math.floor((inf ? freioInfinito(mortes, N_PARTES) : mortes) / BAU_FINAL.porPartes) + (fim === "vitoria" ? BAU_FINAL.vitoria : 0);
  const alvos = [indiceArma(armaDoHeroi(HEROIS[heroiSel])), ...deckArmas].map(i => ARMAS[i].nome), ganhos = {};
  for (let k = 0; k < total; k++) { const n = alvos[Math.floor(Math.random() * alvos.length)]; ganhos[n] = (ganhos[n] || 0) + 1; }
  const itens = Object.keys(ganhos).sort((a, b) => ganhos[b] - ganhos[a]).map(nome => {
    const c = perfilJogador.cartas[nome] || (perfilJogador.cartas[nome] = { nivel: 0, copias: 0 }), antes = c.nivel;
    c.copias += ganhos[nome];
    while (c.copias >= custoNivel(c.nivel)) { c.copias -= custoNivel(c.nivel); c.nivel++; }   // sobe quantos níveis as cópias pagarem
    return { nome, ganhou: ganhos[nome], antes, depois: c.nivel, copias: c.copias, custo: custoNivel(c.nivel) };
  });
  salvarPerfil();
  return { total, itens };
}
let resumoNivel = { antes: 1, depois: 1, cartas: [], modoAntes: 1, modoDepois: 1 };   // o que mudou de nível na última partida (para a tela de fim)
function registrarPartida() { perfilJogador.partidas++; salvarPerfil(); }
function registrarRecorde() {                      // salva XP, nível, vitórias e recordes do modo atual (dragão + dificuldade)
  const libAntes = DIFICULDADES.map((d, k) => dificLiberada(k));   // o que já estava liberado antes desta partida
  const nivelAntes = perfilJogador.nivel, M = progressoAtual(), modoAntes = M.nivel;   // M = o modo desta partida
  if (fim === "vitoria") { perfilJogador.vitorias++; M.vitorias++; }
  if (fim === "derrota") { perfilJogador.derrotas++; M.derrotas++; }
  const xpGanho = Math.max(0, Math.floor((inf && pontBase > 0 ? pontuacao * freioInfinito(pontBase, SCORE_MAX_1X) / pontBase : pontuacao) * D().xp)); perfilJogador.xp += xpGanho; M.xp += xpGanho;   // o XP vai para a conta e para o modo;   // fácil e médio rendem menos XP
  perfilJogador.nivel = nivelDoXp(perfilJogador.xp); M.nivel = nivelDoXp(M.xp);
  garantirDeckLiberado();                                                  // as cartas liberadas agora entram nos espaços novos do deck
  bauFinal = gerarBauFinal(); bauVisto = false; fimDesde = performance.now();
  const novo = n => n > nivelAntes && n <= perfilJogador.nivel;   // esse nível foi alcançado nesta partida?
  const cartasNovas = ARMAS_DECK.filter(i => novo(nivelDe(i))).map(i => ARMAS[i].curto);
  const armasNovas = HEROIS.filter(heroiLiberado).flatMap(h => h.armas.filter((_, k) => novo(h.nivelArmas[k])));   // armas iniciais liberadas agora
  resumoNivel = { antes: nivelAntes, depois: perfilJogador.nivel, cartas: [...cartasNovas, ...armasNovas], modoAntes, modoDepois: M.nivel };   // antes/depois = nível da conta (libera cartas); modoAntes/modoDepois = nível do modo
  salvarPerfil();
  const pts = Math.floor(pontuacao);
  novosRecordes.novos = {                              // agora todas as dificuldades valem, cada modo com o seu recorde. Cada recorde é comparado separadamente
    pontos: pts > M.pontos,
    partes: mortes > M.partes,
    tempo: fim === "derrota" && tempo > M.tempo,                      // quanto mais tempo sobreviveu, melhor
    rapida: fim === "vitoria" && (M.rapida === 0 || tempo < M.rapida) // vencendo, menos tempo é melhor
  };
  novosRecordes.novo = Object.values(novosRecordes.novos).some(Boolean);
  if (novosRecordes.novos.pontos) M.pontos = pts;
  if (novosRecordes.novos.partes) M.partes = mortes;
  if (novosRecordes.novos.tempo) M.tempo = tempo;
  if (novosRecordes.novos.rapida) M.rapida = tempo;
  checarConquistas();                                  // conquistas do que aconteceu nesta partida (ainda com os valores dela)
  { const e = perfilJogador.estat; e.partes = (e.partes || 0) + mortes; for (const k of ["crit", "suprema", "pincel"]) e[k] = (e[k] || 0) + partidaEst[k]; estatSomada = true; }
  checarConquistas();                                  // conquistas de total (somando esta partida)
  desbloqueioFim = DIFICULDADES.filter((d, k) => dificLiberada(k) && !libAntes[k]).map(d => d.nome);   // liberadas nesta partida (para a faixa da tela de fim)
  salvarPerfil();                                      // os recordes moram dentro do perfil (perfilJogador.modos): salva só depois de atualizá-los
}
function novaSolar() {                             // Esplendor: explosão de luz que fere e queima tudo na tela, empurra o dragão e o ofusca por alguns segundos
  cargas--; partidaEst.pincel++; congelaTotal = NOVA.ofusca + congelaExtra; congelado = congelaTotal; ondaTinta = 0.0001; tremor = Math.max(tremor, 6);
  cabeca = Math.max(CAB_MIN, cabeca - NOVA.recuo);
  const d = NOVA.dano * (1 + 0.2 * nivDano) * DANO_ARMAS;
  for (const p of partes) {
    if (!p.viva || !dentroTela(p, 0)) continue;
    ferir(p, d, false, "solar", "Esplendor", "golpe");
    if (p.viva) marcarEfeito(p, "que", "Esplendor", MARCA_QUEIMA, d * NOVA.queima);
  }
  faisca(CX, CY, "#ffd34a", 24, 260, 0.7, 2.4);
  som("explosao");
}
function usarHabilidade() {                        // Pincelada: a tinta prende o dragão por alguns segundos e o empurra para trás
  if (cargas <= 0 || congelado > 0) return;
  if (ehSol()) { novaSolar(); return; }
  cargas--; partidaEst.pincel++; congelaTotal = SKILL.congela + congelaExtra; congelado = congelaTotal; ondaTinta = 0.0001; tremor = Math.max(tremor, 5);
  cabeca = Math.max(CAB_MIN, cabeca - SKILL.recuo);
  for (let k = 0; k < 5; k++) respingo(CX + (Math.random() - 0.5) * 30, CY + (Math.random() - 0.5) * 30);
  som("pincelada");
}
