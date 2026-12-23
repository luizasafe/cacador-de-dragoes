// Caçador de Dragão · regras do modo Infinito e ponto no caminho
// Pressão do Modo Infinito: depois de "inicio" s o dragão aperta. m = minutos passados desse ponto × fator "aperta" da dificuldade. Tudo abaixo depende só de m: é aqui que se regula.
const INF_ARMAS = { pontos: 500000, max: 8, supremas: 3 };   // Infinito: a cada "pontos" libera 1 espaço de arma extra (até "max" no total) e permite "supremas" Formas Supremas ao mesmo tempo
const slotsExtra = () => inf ? Math.min(INF_ARMAS.max - MAX_ARMAS, Math.floor(pontuacao / INF_ARMAS.pontos)) : 0;
const maxArmas = () => MAX_ARMAS + slotsExtra();
const limSup = () => inf ? INF_ARMAS.supremas : 1;
const APERTA = { inicio: 120, vel: 0.12, velMax: 2.5, vida: 1.25, intervalo: 0.05, intervaloMin: 0.6, sprint: 0.03, sprintMax: 1.3 };   // vel = +12%/min (teto ×2,5); vida = ×1,25 por min; intervalo = -5%/min (mínimo 60%); sprint = +3%/min (teto ×1,3)
const minAperta = () => inf ? Math.max(0, (tempo - APERTA.inicio) / 60) * (D().aperta || 1) : 0;
const apVel = () => Math.min(APERTA.velMax, 1 + APERTA.vel * minAperta());
const apInt = () => Math.max(APERTA.intervaloMin, 1 - APERTA.intervalo * minAperta());
const apSprint = () => Math.min(APERTA.sprintMax, 1 + APERTA.sprint * minAperta());
function pontoNoCaminho(d) {   // distância percorrida -> x,y (busca binária)
  d = Math.max(0, Math.min(d, TOTAL));
  let lo = 1, hi = acum.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (acum[m] < d) lo = m + 1; else hi = m; }
  const t = (d - acum[lo-1]) / (acum[lo] - acum[lo-1]);
  return { x: caminho[lo-1][0] + (caminho[lo][0] - caminho[lo-1][0]) * t, y: caminho[lo-1][1] + (caminho[lo][1] - caminho[lo-1][1]) * t };
}
