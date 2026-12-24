// Caçador de Dragão · preferências do aparelho e menu de pausa
let mirando = false, painel = false, modo = "dedo", somLigado = true, velIdx = 0, base = { x: 0, y: 0 }, dedo = { x: 0, y: 0 };
try { if (localStorage.getItem("modoMira") === "joystick") modo = "joystick"; } catch (e) {}
try { if (localStorage.getItem("som") === "0") somLigado = false; } catch (e) {}
let volumeSom = 3;                                  // 1 = baixo, 2 = médio, 3 = alto (veja VOLUMES em js/audio/som.js)
try { const v = parseInt(localStorage.getItem("volume")); if (v >= 1 && v <= 3) volumeSom = v; } catch (e) {}
let mostrarFps = false;                             // o contador de FPS vem desligado; liga em Opções
try { mostrarFps = localStorage.getItem("fps") === "1"; } catch (e) {}
const guardar = (chave, valor) => { try { localStorage.setItem(chave, valor); } catch (e) {} };

// ===== MENU DE PAUSA (engrenagem) =====
// painel: false = fechado; "pausa" = menu principal; "opcoes" = opções. Com o menu aberto o jogo fica parado.
let confirmar = null;                               // "reiniciar" ou "menu" esperando o segundo toque, para ninguém perder a partida sem querer
function abrirPainel(qual) { painel = qual; confirmar = null; mirando = false; }
function comConfirmacao(id, acao) { if (confirmar !== id) { confirmar = id; return; } abrirPainel(false); acao(); }
// Cada botão é um dado: onde fica (x, y, w, h), o que mostra e o que faz. O desenho e o toque usam esta mesma lista.
// Estatísticas do topo da tela: cada linha da lista abaixo é uma linha na partida. O jogador liga e desliga em Opções > Estatísticas.
const ESTATS = [
  [{ id: "principal", nome: "Principal", texto: () => `Principal: ${ARMAS[armaSel].nome}` }, { id: "partes", nome: "Partes", texto: () => inf ? `Destruídas: ${mortes}` : `Partes: ${restantes}` }],
  [{ id: "dano", nome: "Dano", texto: () => `Dano +${nivDano * 20}%` }, { id: "cadencia", nome: "Cadência", texto: () => `Cadência +${((Math.pow(1 / 0.92, nivCad) - 1) * 100).toFixed(1).replace(".", ",")}%` }, { id: "vida", nome: "Vida", texto: () => `Vida ×${fatorVida().toFixed(1)}` }],
  [{ id: "critico", nome: "Crítico", texto: () => `Crítico ${Math.round((CRIT + bonusCrit) * 100)}%` }, { id: "danocrit", nome: "Dano crítico", texto: () => `Dano crítico ${(2 + bonusDanoCrit).toFixed(2).replace(".", ",")}x` }],
  [{ id: "perfuracao", nome: "Perfuração", texto: () => `Perfuração +${furosExtra}` }, { id: "recuo", nome: "Recuo", texto: () => `Recuo +${Math.round((recuo - 1) * 100)}%` }, { id: "tempo", nome: "Tempo", texto: () => `Tempo ${Math.floor(tempo / 60)}:${String(Math.floor(tempo % 60)).padStart(2, "0")}` }]
];
let estatsOcultas = ESTATS.flat().map(e => e.id);   // ids desligados (salvos no aparelho); por padrão tudo começa DESLIGADO: o jogador liga o que quiser em Opções > Estatísticas
try {
  const v = JSON.parse(localStorage.getItem("estatsOcultas")), padraoNovo = localStorage.getItem("estatsPadrao") === "1";
  if (Array.isArray(v) && padraoNovo) estatsOcultas = v;                        // já escolheu depois da mudança: respeita
  else { localStorage.setItem("estatsOcultas", JSON.stringify(estatsOcultas)); localStorage.setItem("estatsPadrao", "1"); }   // primeira vez com o padrão novo (inclui quem tinha tudo ligado): começa desligado
} catch (e) {}
function alternarEstat(id) {
  estatsOcultas = estatsOcultas.includes(id) ? estatsOcultas.filter(x => x !== id) : [...estatsOcultas, id];
  guardar("estatsOcultas", JSON.stringify(estatsOcultas));
}
function botoesPainel() {
  const linha = (id, y, texto, acao, extra) => ({ id, x: 64, y, w: 232, h: 48, texto, acao, ...extra });
  if (painel === "pausa") return [
    linha("continuar", 224, "CONTINUAR", () => abrirPainel(false), { destaque: true }),
    linha("opcoes", 284, "OPÇÕES", () => abrirPainel("opcoes")),
    linha("reiniciar", 344, confirmar === "reiniciar" ? "TOQUE DE NOVO: REINICIAR" : "REINICIAR", () => comConfirmacao("reiniciar", () => { reiniciar(); registrarPartida(); })),
    linha("menu", 404, confirmar === "menu" ? "TOQUE DE NOVO: SAIR" : "VOLTAR AO MENU", () => comConfirmacao("menu", () => { reiniciar(); tela = "lobby"; irPara("inicio"); }))
  ];
  if (painel === "estats") return [
    ...ESTATS.flat().map((e, k) => { const ligada = !estatsOcultas.includes(e.id); return { id: e.id, x: 56 + (k % 2) * 128, y: 214 + Math.floor(k / 2) * 46, w: 120, h: 40, texto: (ligada ? "✓ " : "") + e.nome, marcado: ligada, acao: () => alternarEstat(e.id) }; }),
    linha("voltar", 456, "VOLTAR", () => abrirPainel("opcoes"), { destaque: true })
  ];
  const mira = (id, x, texto) => ({ id, x, y: 400, w: 112, h: 42, texto, marcado: modo === id, acao: () => { modo = id; guardar("modoMira", modo); } });
  return [
    linha("som", 212, "Som", () => { somLigado = !somLigado; guardar("som", somLigado ? "1" : "0"); aplicarVolume(); if (somLigado) { iniciarAudio(); som("bau"); } }, { w: 112, chave: somLigado }),
    linha("volume", 212, "Volume", () => { volumeSom = volumeSom % 3 + 1; guardar("volume", String(volumeSom)); aplicarVolume(); som("bau"); }, { x: 184, w: 112, nivel: volumeSom }),   // cada toque passa para o próximo nível
    linha("fps", 266, "Contador de FPS", () => { mostrarFps = !mostrarFps; guardar("fps", mostrarFps ? "1" : "0"); }, { chave: mostrarFps }),
    linha("estats", 320, "ESTATÍSTICAS ›", () => abrirPainel("estats")),
    mira("dedo", 64, "Seguir o dedo"), mira("joystick", 184, "Joystick"),
    linha("voltar", 456, "VOLTAR", () => abrirPainel(tela === "jogo" ? "pausa" : false), { destaque: true })
  ];
}
let ajuda = false, paginaAjuda = 0;                 // tela de ajuda: abre sozinha na primeira vez em cada aparelho
try { if (!localStorage.getItem("ajudaVista")) ajuda = true; } catch (e) {}
