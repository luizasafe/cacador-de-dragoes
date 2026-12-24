// Caçador de Dragão · a voz de cada dragão, sintetizada no aparelho (nenhum arquivo de áudio)
// Cada voz é montada uma única vez, fora do jogo (OfflineAudioContext), e guardada pronta: na partida só é tocada, sem pesar no quadro.
// Onde toca: no lobby, quando o dragão aparece (vigiarVozes); na batalha, no poder dele (vozDragao, chamada em js/partida/atualizar.js).
// Para ajustar: "vol" = altura da voz (pico, de 0 a 1), "dur" = duração em segundos. Dragão novo: acrescente o id dele em VOZES.

// ----- peças para montar as vozes. m = mesa: { c: contexto, seco: saída direta, eco: saída com eco, sorte(): 0 a 1, sempre a mesma sequência } -----
function envelope(m, destino, t, dur, vol, sobe) {   // volume que sobe em "sobe" segundos e some aos poucos até "dur"
  const g = m.c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + sobe); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(destino); return g;
}
function folego(m, destino, t, dur, vol, sobe) {     // para sons sustentados: sobe e desce por igual, como uma respiração
  const g = m.c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + sobe); g.gain.linearRampToValueAtTime(vol * 0.6, t + sobe + (dur - sobe) * 0.45); g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(destino); return g;
}
function filtro(m, destino, tipo, freq, q) { const f = m.c.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q || 0.7; f.connect(destino); return f; }
function onda(m, destino, tipo, f1, f2, t, dur) {
  const o = m.c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  o.connect(destino); o.start(t); o.stop(t + dur); return o;
}
function chiado(m, destino, t, dur) { const s = m.c.createBufferSource(); s.buffer = m.ruido; s.loop = true; s.connect(destino); s.start(t, m.sorte()); s.stop(t + dur); }
function sino(m, f, t, dur, vol, parciais) {         // parciais: [quantas vezes a nota, força, quanto dura]
  for (const [k, forca, d] of parciais) { const g = envelope(m, m.eco, t, dur * d, vol * forca, 0.006); onda(m, g, "sine", f * k, f * k, t, dur * d); onda(m, g, "sine", f * k * 1.0025, f * k * 1.0025, t, dur * d); }   // duas ondas quase iguais: o som "respira"
}
const SINO_JADE = [[1, 1, 1], [2, 0.35, 0.6], [2.76, 0.18, 0.4], [5.4, 0.05, 0.15]], TIGELA_TEMPLO = [[0.5, 0.35, 1], [1, 1, 1], [2.71, 0.3, 0.55], [5.15, 0.08, 0.2]];

function rugidoDeFogo(m, t, dur, tom) {              // garganta rouca: ondas graves tremendo, passadas por três "bocas"
  const boca = folego(m, m.seco, t, dur, 1, dur * 0.22), treme = m.c.createGain(); treme.gain.value = 0.6;
  for (const [f, v] of [[190, 0.8], [430, 1], [980, 0.45]]) { const g = m.c.createGain(); g.gain.value = v; g.connect(boca); treme.connect(filtro(m, g, "bandpass", f, 1.1)); }
  const lfo = m.c.createGain(); lfo.gain.value = 0.4; lfo.connect(treme.gain); onda(m, lfo, "triangle", 31, 17, t, dur);
  for (const k of [1, 1.012, 1.5]) { const g = m.c.createGain(); g.gain.value = k === 1.5 ? 0.35 : 0.6; g.connect(treme); onda(m, g, "sawtooth", tom * k, tom * k * 0.62, t, dur); }
  const ar = m.c.createGain(); ar.gain.value = 0.35; ar.connect(treme); chiado(m, ar, t, dur);
}
function estalosDeChama(m, t, dur, n) {              // a chama: um sopro baixo e estalinhos secos
  chiado(m, filtro(m, folego(m, m.seco, t, dur, 0.16, dur * 0.3), "bandpass", 700, 0.5), t, dur);
  for (let k = 0; k < n; k++) { const q = t + dur * 0.85 * m.sorte(), d = 0.008 + 0.02 * m.sorte(); chiado(m, filtro(m, envelope(m, m.seco, q, d, 0.6 + 1.2 * m.sorte(), 0.001), "bandpass", 1300 + 2600 * m.sorte(), 1.5), q, d); }
}
function aguaCorrendo(m, t, dur, n, sobe) {          // riacho: água baixinha e bolhas ("sobe" = para onde vai a altura delas)
  chiado(m, filtro(m, folego(m, m.seco, t, dur, 0.18, dur * 0.35), "bandpass", 1100, 0.8), t, dur);
  for (let k = 0; k < n; k++) { const q = t + dur * 0.85 * (k + m.sorte()) / n, f = 420 + 700 * m.sorte(), d = 0.05 + 0.06 * m.sorte(); onda(m, envelope(m, m.eco, q, d, 0.07 + 0.12 * m.sorte(), 0.008), "sine", f, f * sobe, q, d); }
}
function espirro(m, t, dur, f1, f2, vol) {           // água batendo: chiado que desliza de f1 até f2
  const f = filtro(m, envelope(m, m.eco, t, dur, vol, 0.03), "lowpass", f1, 0.8); f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur); chiado(m, f, t, dur);
}
function coro(m, t, dur, notas, vol) {               // vozes cantando "ah": três filtros fazem a vogal
  const canto = folego(m, m.eco, t, dur, vol, dur * 0.35), soma = m.c.createGain(); soma.gain.value = 1 / notas.length;
  for (const [f, v] of [[760, 1], [1180, 0.55], [2850, 0.16]]) { const g = m.c.createGain(); g.gain.value = v; g.connect(canto); soma.connect(filtro(m, g, "bandpass", f, 3)); }
  for (const f of notas) for (const d of [0.996, 1.004]) { const o = onda(m, soma, "sawtooth", f * d, f * d, t, dur), v = m.c.createGain(); v.gain.value = f * 0.006; v.connect(o.frequency); onda(m, v, "sine", 4.6 + m.sorte(), 5.4, t, dur); }   // cada voz com o seu vibrato
}
function brilhos(m, t, dur, n, vol) {                // cristais: pontinhos agudos, sempre em notas que combinam com o coro
  const N = [1760, 2217, 2637, 3322, 3520]; for (let k = 0; k < n; k++) { const q = t + dur * (k + 0.6 * m.sorte()) / n, f = N[Math.floor(m.sorte() * N.length)]; onda(m, envelope(m, m.eco, q, 0.45, vol * (0.5 + 0.5 * m.sorte()), 0.004), "sine", f, f, q, 0.45); }
}
function rochaArrastando(m, t, dur, vol) {           // atrito: o chiado grave engasga em pedacinhos, como pedra raspando no chão
  const g = folego(m, m.seco, t, dur, vol, dur * 0.25), engasgo = m.c.createGain(); for (const [f, v] of [[190, 0.7], [430, 1.1], [950, 0.8], [1900, 0.3]]) { const s = m.c.createGain(); s.gain.value = v; s.connect(g); engasgo.connect(filtro(m, s, "bandpass", f, 1.4)); }
  for (let q = 0; q < dur; q += 0.03 + 0.05 * m.sorte()) engasgo.gain.setTargetAtTime(0.2 + 0.8 * m.sorte() ** 2, t + q, 0.008);
  chiado(m, engasgo, t, dur);
}
function baque(m, t, vol) { onda(m, envelope(m, m.seco, t, 0.32, vol, 0.004), "triangle", 150, 48, t, 0.32); chiado(m, filtro(m, envelope(m, m.seco, t, 0.12, vol * 0.7, 0.002), "lowpass", 700), t, 0.12); }

// ----- as vozes. lobby = ele aparece; as outras são os momentos do poder na batalha -----
const VOZES = {
  fogo: {
    lobby: { dur: 1.5, vol: 0.2, monta(m) { rugidoDeFogo(m, 0, 1.25, 104); estalosDeChama(m, 0.2, 1.3, 22); } },
    ataque: { dur: 1.1, vol: 0.24, monta(m) { rugidoDeFogo(m, 0, 0.95, 128); estalosDeChama(m, 0.05, 1, 14); } }          // o sprint
  },
  jade: {
    lobby: { dur: 2, vol: 0.13, monta(m) { sino(m, 659, 0, 1.6, 0.3, SINO_JADE); sino(m, 988, 0.24, 1.4, 0.16, SINO_JADE); aguaCorrendo(m, 0.1, 1.8, 13, 1.7); } },
    mergulho: { dur: 1.2, vol: 0.18, monta(m) { sino(m, 784, 0, 0.7, 0.22, SINO_JADE); sino(m, 523, 0.14, 0.9, 0.24, SINO_JADE); espirro(m, 0.02, 0.8, 3200, 260, 0.4); aguaCorrendo(m, 0.3, 0.85, 8, 0.6); } },
    emerge: { dur: 1.3, vol: 0.18, monta(m) { espirro(m, 0, 0.6, 500, 4200, 0.35); aguaCorrendo(m, 0.1, 1, 9, 1.8); sino(m, 659, 0.12, 0.8, 0.2, SINO_JADE); sino(m, 988, 0.26, 0.95, 0.2, SINO_JADE); } }
  },
  branco: {
    lobby: { dur: 2.1, vol: 0.12, monta(m) { coro(m, 0, 1.8, [440, 554.4, 659.3], 0.9); brilhos(m, 0.3, 1.4, 7, 0.07); } },
    ataque: { dur: 0.95, vol: 0.13, monta(m) { coro(m, 0, 0.8, [554.4, 659.3, 880], 0.9); brilhos(m, 0, 0.5, 5, 0.05); } },   // o sprint
    rugido: { dur: 1.9, vol: 0.15, monta(m) { coro(m, 0, 1.7, [220, 440, 659.3, 880], 1); brilhos(m, 0.05, 1.2, 12, 0.05); } }
  },
  pedra: {
    runa: { dur: 1.5, vol: 0.07, monta(m) { sino(m, 523.3, 0, 1.4, 0.3, TIGELA_TEMPLO); } },   // primeiro da lista: o lobby também usa
    lobby: { dur: 1.3, vol: 0.2, monta(m) { rochaArrastando(m, 0, 1.05, 1); baque(m, 0.95, 0.35); } },
    endurece: { dur: 0.95, vol: 0.24, monta(m) { rochaArrastando(m, 0, 0.6, 1); baque(m, 0.5, 0.6); } },
    racha: { dur: 0.9, vol: 0.24, monta(m) { for (const [t, v] of [[0, 1], [0.07, 0.6], [0.16, 0.8]]) chiado(m, filtro(m, envelope(m, m.seco, t, 0.09, v, 0.001), "bandpass", 1500, 0.6), t, 0.09); baque(m, 0.02, 0.8); rochaArrastando(m, 0.15, 0.7, 0.5); } }
  }
};

// ----- preparo: monta as vozes uma por vez, começando pelas do dragão escolhido -----
let filaVozes = null;
function prepararVozes() {                           // chamada por iniciarAudio() no primeiro toque
  if (filaVozes) return;
  const daVez = id => id === DRAGOES[dragaoSel].id ? 0 : 1;
  filaVozes = Object.keys(VOZES).sort((a, b) => daVez(a) - daVez(b)).flatMap(id => Object.values(VOZES[id]));
  montarProximaVoz();
}
function montarProximaVoz() {
  const v = filaVozes.shift(); if (!v) return;
  try {
    const taxa = 44100, c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil((v.dur + 0.35) * taxa), taxa);
    let s = 20261224; const sorte = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;   // sorteio com começo fixo: a voz sai igual em todo aparelho
    const encher = (dur, f) => { const b = c.createBuffer(1, Math.ceil(dur * taxa), taxa), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (sorte() * 2 - 1) * f(i / d.length); return b; };
    const seco = c.createGain(), eco = c.createGain(), sala = c.createConvolver(), nivelEco = c.createGain();
    seco.connect(c.destination); eco.connect(c.destination); nivelEco.gain.value = 0.45; sala.buffer = encher(0.9, u => (1 - u) ** 4); eco.connect(sala); sala.connect(nivelEco); nivelEco.connect(c.destination);
    v.monta({ c, seco, eco, sorte, ruido: encher(2, () => 1) });
    c.oncomplete = e => {
      const d = e.renderedBuffer.getChannelData(0), fim = d.length, cauda = 0.15 * taxa; let pico = 0;
      for (let i = 0; i < fim; i++) { if (i > fim - cauda) d[i] *= (fim - i) / cauda; pico = Math.max(pico, Math.abs(d[i])); }   // o fim some aos poucos, sem estalo
      v.ganho = v.vol / (pico || 1); v.pronta = e.renderedBuffer; montarProximaVoz();
    };
    c.startRendering();
  } catch (e) { montarProximaVoz(); }                // aparelho sem suporte: vale o som comum (veja vozDragao)
}

// ----- tocar -----
let vozesNoLobby = [];                               // vozes do lobby ainda soando: somem quando o jogador troca de dragão ou começa a partida
function tocarVoz(v, atraso, altura) {
  const t = audio.currentTime + (atraso || 0), s = audio.createBufferSource(), g = audio.createGain();
  s.buffer = v.pronta; s.playbackRate.value = (altura || 1) * (0.98 + 0.04 * Math.random());   // cada vez sai um pouquinho diferente: cansa menos
  g.gain.value = v.ganho; s.connect(g); g.connect(saida()); s.start(t);
  return { s, g };
}
function vozDragao(momento, comum, altura) {         // voz do dragão da partida; "comum" = som usado se ele não tiver essa voz
  const v = (VOZES[DRAGOES[dragaoSel].id] || {})[momento];
  if (!v || !v.pronta) { if (comum) som(comum); return; }
  if (audio && somLigado) tocarVoz(v, 0, altura);
}
function calarLobby() {
  for (const { s, g } of vozesNoLobby) try { g.gain.setTargetAtTime(0, audio.currentTime, 0.05); s.stop(audio.currentTime + 0.3); } catch (e) {}
  vozesNoLobby = [];
}

// ----- vigia: chamada a cada quadro pelo loop -----
const ESPERA_VOZ = 0.25;                             // segundos com o mesmo dragão na tela antes de ele soar: quem passa depressa pelo carrossel não ouve todos
let dragaoOuvido = null, dragaoNaTela = null, paradoHa = 0;   // dragaoOuvido = quem já se anunciou: só volta a soar ao trocar de dragão ou voltar da batalha
function vigiarVozes(dt) {
  if (tela === "lobby") vozNoLobby(dt); else { if (vozesNoLobby.length) calarLobby(); dragaoOuvido = dragaoNaTela = null; }
  vozDosSelos();
}
function vozNoLobby(dt) {
  const id = DRAGOES[dragaoSel].id;
  if (id !== dragaoNaTela) { dragaoNaTela = id; dragaoOuvido = null; paradoHa = 0; calarLobby(); }
  if (id === dragaoOuvido || !lobbyInicioLivre() || !dragaoLiberado(dragaoSel)) { paradoHa = 0; return; }   // dragão adormecido não faz som; ao acordar, faz
  const v = (VOZES[id] || {}).lobby;
  if ((paradoHa += dt) < ESPERA_VOZ || !v || !v.pronta || !audio || audio.state !== "running") return;
  dragaoOuvido = id; if (!somLigado) return;
  vozesNoLobby.push(tocarVoz(v));
  if (id === "pedra" && VOZES.pedra.runa.pronta) {                             // três toques de templo, junto com runas que acendem nas costas dele (só nesta primeira vez, não a cada volta da animação)
    const D = dragLobby, acende = !reduzirMov && D && D.id === "pedra" && D.fase === "acende" ? [0.28, 0.53, 0.78].map(u => u / 1.1 * DESPERTAR_PEDRA.acende - D.relogio).filter(t => t > 0.3) : [];
    (acende.length ? acende : [1.1]).forEach((t, k) => vozesNoLobby.push(tocarVoz(VOZES.pedra.runa, t, NOTAS_RUNA[k])));
  }
}
const NOTAS_RUNA = [1, 1.125, 1.5, 2];               // altura de cada toque de templo: vão subindo
// Selos de Runa (batalha do Dragão de Pedra): acompanha a variável "selo" de js/partida/selos-de-runa.js. Enquanto essa batalha não estiver no jogo, não faz nada.
let seloAntes = 0, runasTocadas = 0;
function vozDosSelos() {
  if (typeof selo === "undefined") return;
  if (selo.est !== seloAntes) { seloAntes = selo.est; runasTocadas = 0; if (tela === "jogo" && selo.est > 1) vozDragao(selo.est === 2 ? "endurece" : "racha"); }
  if (selo.est === 1 && (1 - selo.t / selo.tEst) * NOTAS_RUNA.length > runasTocadas) vozDragao("runa", null, NOTAS_RUNA[runasTocadas++]);   // quatro toques enquanto as runas acendem: dá para ouvir o tempo acabando
}
