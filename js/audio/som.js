// Caçador de Dragão · sons sintetizados no aparelho

// ===== SOM (sintetizado no próprio aparelho, sem arquivos) =====
let audio = null, ultimoSom = {}, audioDestravado = false;
let saidaSom = null;                               // por onde passam TODOS os sons: é aqui que valem o volume e o botão de silenciar (Opções)
const VOLUMES = [0.3, 0.6, 1];                     // baixo, médio, alto (1 = o som original do jogo)
const nivelSaida = () => somLigado ? VOLUMES[volumeSom - 1] : 0;
function saida() { if (!saidaSom) { saidaSom = audio.createGain(); saidaSom.gain.value = nivelSaida(); saidaSom.connect(audio.destination); } return saidaSom; }
function aplicarVolume() { if (audio) saida().gain.setTargetAtTime(nivelSaida(), audio.currentTime, 0.015); }   // corta ou muda na hora até o que já está soando
function iniciarAudio() {                          // o iPhone só libera o som depois de um toque na tela (touchend/click)
  try {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) {}   // "ambient" mistura com a música de outros apps (Spotify) em vez de pará-la; com o iPhone no silencioso, os sons do jogo ficam mudos
    }
    const precisa = !audioDestravado || audio.state !== "running";
    if (audio.state !== "running") audio.resume();
    if (precisa) { const src = audio.createBufferSource(); src.buffer = audio.createBuffer(1, 1, 22050); src.connect(audio.destination); src.start(0); audioDestravado = true; }   // "destrava" o áudio (só na 1ª vez ou quando o iOS o interrompe; antes rodava em todo toque)
    prepararVozes();                               // js/audio/voz-dos-dragoes.js
  } catch (e) {}
}
function tom(f1, f2, dur, tipo, vol, atraso) {     // um bip que desliza da frequência f1 até f2
  if (!audio || !somLigado) return;
  if (audio.state !== "running") audio.resume();
  const t0 = audio.currentTime + (atraso || 0), o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(saida()); o.start(t0); o.stop(t0 + dur + 0.02);
}
function som(nome) {
  const agora = performance.now(), espera = { acerto: 70, morte: 60, critico: 70, explosao: 90 }[nome] || 0;   // sons muito frequentes têm intervalo mínimo
  if (agora - (ultimoSom[nome] || 0) < espera) return;
  ultimoSom[nome] = agora;
  if (nome === "acerto") tom(300, 180, 0.05, "square", 0.02);
  else if (nome === "critico") tom(900, 1400, 0.09, "square", 0.04);
  else if (nome === "morte") tom(220, 60, 0.18, "triangle", 0.12);
  else if (nome === "explosao") tom(160, 40, 0.3, "sawtooth", 0.1);
  else if (nome === "bau") { tom(660, 880, 0.12, "sine", 0.12); tom(880, 1320, 0.2, "sine", 0.12, 0.1); }
  else if (nome === "carta") tom(520, 780, 0.12, "sine", 0.1);
  else if (nome === "negado") tom(220, 150, 0.14, "square", 0.05);
  else if (nome === "pincelada") { tom(500, 120, 0.4, "sawtooth", 0.1); tom(900, 300, 0.3, "sine", 0.08, 0.05); }
  else if (nome === "aviso") tom(110, 90, 0.5, "sawtooth", 0.08);
  else if (nome === "mergulho") { tom(500, 120, 0.45, "sine", 0.1); tom(260, 70, 0.5, "triangle", 0.07, 0.08); }
  else if (nome === "emerge") { tom(120, 520, 0.35, "sine", 0.1); tom(300, 900, 0.25, "triangle", 0.06, 0.1); }
  else if (nome === "furia") tom(80, 200, 0.6, "sawtooth", 0.1);
  else if (nome === "derrota") tom(300, 80, 0.9, "sawtooth", 0.14);
  else if (nome === "vitoria") [523, 659, 784, 1046].forEach((f, k) => tom(f, f * 1.01, 0.25, "triangle", 0.12, k * 0.12));
}
function respingo(x, y) {                          // gotas de tinta que voam quando uma parte morre
  for (let k = 0; k < 8 && gotas.length < 150; k++) {
    const a = Math.random() * 6.283, v = 40 + Math.random() * 110;
    gotas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.5 + Math.random() * 0.4, r: 1.5 + Math.random() * 2.2, cor: ["#0b0b0e", "#0b0b0e", "#d9442a", "#e8b23a"][k % 4] });
  }
}

["touchend", "click", "pointerup", "keydown"].forEach(ev => addEventListener(ev, iniciarAudio, { passive: true }));   // o iOS só libera o som nesses eventos
