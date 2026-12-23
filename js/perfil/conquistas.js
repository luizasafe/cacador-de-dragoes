// Caçador de Dragão · perfil salvo e conquistas

// ===== VIDA DO DRAGÃO, RECORDES E HABILIDADE ATIVA =====
function fatorVida() { return (1 + (mortes * CRESCE_VIDA + tempo * CRESCE_TEMPO) * D().cresce) * Math.pow(APERTA.vida, minAperta()); }   // quanto mais partes mortas e mais tempo, mais forte o dragão
let novosRecordes = { novo: false, novos: {} };   // o que foi batido na última partida (só para a tela de fim). Os recordes em si ficam dentro de cada modo (veja progressoAtual() logo abaixo)
let perfilJogador = { partidas: 0, vitorias: 0, derrotas: 0, xp: 0, nivel: 1, cartas: {}, heroi: "tinta", armaHeroi: {}, modos: {}, conquistas: {}, estat: {} };   // xp/nivel = nível da CONTA (soma de todos os modos; é ele que libera cartas, armas e heróis); cartas: { nome da arma: { nivel, copias } }; heroi: id do herói escolhido; modos: progresso de cada dragão + dificuldade (veja progressoAtual())
try { const salvo = JSON.parse(localStorage.getItem("perfilJogador")); if (salvo) perfilJogador = { ...perfilJogador, ...salvo }; } catch (e) {}
function salvarPerfil() { try { localStorage.setItem("perfilJogador", JSON.stringify(perfilJogador)); } catch (e) {} }
// ===== CONQUISTAS =====
// Cada conquista: id (não muda: é o que fica salvo), g = grupo, nome, desc, ok() = condição, e (opcional) p() e m = progresso atual e meta. perfilJogador.conquistas = { id: quando }; perfilJogador.estat = totais de todas as partidas.
const GRUPOS_CONQ = ["Progresso", "Batalha", "Infinito", "Desafios"];
const T = k => (perfilJogador.estat[k] || 0) + (tela === "jogo" && !estatSomada ? (k === "partes" ? mortes : partidaEst[k]) : 0);   // total de todas as partidas, já contando a atual
const emJogo = () => tela === "jogo" && !estatSomada, venceu = () => fim === "vitoria";
const vit = (d, f) => ((perfilJogador.modos[d + "|" + f] || {}).vitorias || 0) > 0;
const Q = (id, g, nome, desc, ok, p, m) => ({ id, g, nome, desc, ok: m ? () => p() >= m : ok, p, m });
const CONQUISTAS = [
  Q("p_primeira", "Progresso", "Primeira Pincelada", "Vença uma partida.", () => perfilJogador.vitorias >= 1),
  ...DRAGOES.filter(d => !d.emConstrucao).flatMap(d => DIFICULDADES.map(f => Q("p_" + d.id + "_" + f.id, "Progresso", d.nome + " · " + f.nome, "Vença o " + d.nome + " na dificuldade " + f.nome + ".", () => vit(d.id, f.id)))),
  Q("p_mestre", "Progresso", "Mestre dos Dragões", "Vença todos os dragões no Nanquim.", () => DRAGOES.every(d => d.emConstrucao || vit(d.id, "dificil"))),
  Q("p_n10", "Progresso", "Aprendiz", "Chegue ao nível 10 da conta.", 0, () => perfilJogador.nivel, 10),
  Q("p_n25", "Progresso", "Artista", "Chegue ao nível 25 da conta.", 0, () => perfilJogador.nivel, 25),
  Q("p_n50", "Progresso", "Grão-Mestre", "Chegue ao nível 50 da conta.", 0, () => perfilJogador.nivel, 50),
  Q("b_partes1", "Batalha", "Caçador Iniciante", "Destrua 500 partes de dragão.", 0, () => T("partes"), 500),
  Q("b_partes2", "Batalha", "Caçador Veterano", "Destrua 5.000 partes de dragão.", 0, () => T("partes"), 5000),
  Q("b_partes3", "Batalha", "Caçador Lendário", "Destrua 50.000 partes de dragão.", 0, () => T("partes"), 50000),
  Q("b_crit1", "Batalha", "Mira Afiada", "Acerte 200 críticos.", 0, () => T("crit"), 200),
  Q("b_crit2", "Batalha", "Golpe de Mestre", "Acerte 3.000 críticos.", 0, () => T("crit"), 3000),
  Q("b_sup1", "Batalha", "Forma Suprema", "Desperte uma Forma Suprema.", 0, () => T("suprema"), 1),
  Q("b_sup2", "Batalha", "Suprema Habitual", "Desperte 10 Formas Supremas.", 0, () => T("suprema"), 10),
  Q("b_arsenal", "Batalha", "Arsenal Cheio", "Tenha 5 armas ao mesmo tempo em uma partida.", () => emJogo() && meus.length >= 5),
  Q("b_part10", "Batalha", "Veterano", "Jogue 10 partidas.", 0, () => perfilJogador.partidas, 10),
  Q("b_part100", "Batalha", "Incansável", "Jogue 100 partidas.", 0, () => perfilJogador.partidas, 100),
  Q("i_t5", "Infinito", "Maratona", "Sobreviva 5 minutos no Infinito.", () => emJogo() && inf && tempo >= 300),
  Q("i_t10", "Infinito", "Sem Fôlego", "Sobreviva 10 minutos no Infinito.", () => emJogo() && inf && tempo >= 600),
  Q("i_t20", "Infinito", "Imparável", "Sobreviva 20 minutos no Infinito.", () => emJogo() && inf && tempo >= 1200),
  Q("i_n10", "Infinito", "Infinito no Nanquim", "Sobreviva 10 minutos no Infinito na dificuldade Nanquim.", () => emJogo() && inf && D().id === "dificil" && tempo >= 600),
  Q("i_pr5", "Infinito", "Sob Pressão", "Chegue à Pressão 5 no Infinito.", () => emJogo() && inf && minAperta() >= 4),
  Q("i_pr10", "Infinito", "Pressão Máxima", "Chegue à Pressão 10 no Infinito.", () => emJogo() && inf && minAperta() >= 9),
  Q("i_pts", "Infinito", "Cem Mil", "Faça 100.000 pontos no Infinito.", () => emJogo() && inf && pontuacao >= 100000),
  Q("i_slot1", "Infinito", "Espaço Extra", "Libere o primeiro espaço extra de arma.", () => emJogo() && inf && slotsExtra() >= 1),
  Q("i_slot3", "Infinito", "Arsenal Total", "Libere os 3 espaços extras de arma.", () => emJogo() && inf && slotsExtra() >= 3),
  Q("i_p1k", "Infinito", "Mil Partes", "Destrua 1.000 partes em uma partida infinita.", () => emJogo() && inf && mortes >= 1000),
  Q("i_p5k", "Infinito", "Cinco Mil Partes", "Destrua 5.000 partes em uma partida infinita.", () => emJogo() && inf && mortes >= 5000),
  Q("i_sup3", "Infinito", "Trindade Suprema", "Tenha 3 Formas Supremas ao mesmo tempo.", () => emJogo() && inf && supremas.length >= 3),
  Q("d_pincel", "Desafios", "Pincel Guardado", "Vença uma partida sem usar a Pincelada.", () => venceu() && partidaEst.pincel === 0),
  Q("d_basicas", "Desafios", "Arsenal Humilde", "Vença usando só armas Básicas e Avançadas.", () => venceu() && meus.every(i => ARMAS[i].t <= 1)),
  Q("d_7x", "Desafios", "Sem Tempo a Perder", "Vença com o dragão em 7x o tempo todo.", () => venceu() && partidaEst.vel >= 7),
  Q("d_suprema", "Desafios", "Vitória Suprema", "Vença com uma Forma Suprema ativa.", () => venceu() && supremas.length >= 1),
  Q("d_nanquim", "Desafios", "Nanquim Puro", "Vença no Nanquim sem usar a Pincelada.", () => venceu() && D().id === "dificil" && partidaEst.pincel === 0),
  Q("d_celestial", "Desafios", "Desafio Celestial", "Vença o Dragão Celestial no Nanquim sem usar a Pincelada.", () => venceu() && DRAGOES[dragaoSel].id === "branco" && D().id === "dificil" && partidaEst.pincel === 0)
];
const limparConq = o => { const r = {}; if (o && typeof o === "object") for (const c of CONQUISTAS) if (Number.isFinite(+o[c.id]) && +o[c.id] > 0) r[c.id] = +o[c.id]; return r; };
const limparEstat = o => { const r = {}; for (const k of ["partes", "crit", "suprema", "pincel"]) r[k] = o && Number.isFinite(+o[k]) && +o[k] > 0 ? Math.floor(+o[k]) : 0; return r; };
let avisosConq = [], avisoConq = null, conquistasAbertas = false, conqVistas = 0;
try { conqVistas = parseInt(localStorage.getItem("conqVistas")) || 0; } catch (e) {}
function checarConquistas(silenciosa) {            // marca as conquistas cumpridas e põe o aviso na fila (silenciosa = ao abrir o jogo, para quem já tinha progresso)
  const feitas = perfilJogador.conquistas; let novo = false;
  for (const c of CONQUISTAS) { if (feitas[c.id]) continue; let ok = false; try { ok = !!c.ok(); } catch (e) {} if (ok) { feitas[c.id] = Date.now(); novo = true; if (!silenciosa) avisosConq.push(c); } }
  if (novo) salvarPerfil();
}
function desenharAvisoConq() {                     // faixa "CONQUISTA DESBLOQUEADA" que entra e sai (uma por vez)
  const agora = performance.now();
  if (!avisoConq && avisosConq.length) { avisoConq = { c: avisosConq.shift(), t0: agora }; som("carta"); }
  if (!avisoConq) return;
  const u = (agora - avisoConq.t0) / 3400; if (u >= 1) { avisoConq = null; return; }
  const ent = Math.max(0, Math.min(1, u / 0.08, (1 - u) / 0.08)), noJogo = tela === "jogo", y0 = noJogo ? H - 108 : 6, y = y0 + (noJogo ? 1 : -1) * (1 - ent) * 70;
  ctx.save(); const dpr = Math.min(devicePixelRatio || 1, DPR_MAX); ctx.setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0); ctx.globalAlpha = Math.min(1, ent * 1.5);   // mesma matriz base da tela (sem tremor nem zoom)
  ctx.fillStyle = "rgba(33,27,22,.96)"; ctx.fillRect(40, y, 280, 50); ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 2; ctx.strokeRect(40, y, 280, 50);
  ctx.beginPath(); ctx.arc(66, y + 25, 14, 0, 7); ctx.fillStyle = "#e8b23a"; ctx.fill();
  textoCentral("★", 66, y + 31, "bold 16px system-ui, sans-serif", "#211b16");
  ctx.textAlign = "left"; ctx.fillStyle = "#e8b23a"; ctx.font = "bold 10px system-ui, sans-serif"; ctx.fillText("CONQUISTA DESBLOQUEADA", 88, y + 18);
  ctx.fillStyle = "#f2e3c6"; ctx.font = "bold 14px system-ui, sans-serif"; ctx.fillText(avisoConq.c.nome, 88, y + 37, 222);
  ctx.restore();
}
