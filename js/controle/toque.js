// Caçador de Dragão · toque e mira: aoTocar decide o que cada toque faz
function apontar(p) {
  if (modo === "dedo") { miraAlvo = Math.atan2(p.y - CY, p.x - CX); return; }
  dedo = p;
  if (Math.hypot(p.x - base.x, p.y - base.y) > 8) miraAlvo = Math.atan2(p.y - base.y, p.x - base.x);
}
function aoTocar(e) {                             // o que cada toque faz (menus, jogo...); chamado na hora ou, nos botões de menu, um instante depois
  if (!caixa.hidden) return;                      // caixa de exportar/importar aberta: os toques são dela, não do jogo
  iniciarAudio();
  const p = posToque(e);
  if (tela === "lobby") {
    if (painel) {
      const botao = botoesPainel().find(b => dentroDe(p, b));
      if (botao) { if (botao.id !== confirmar) confirmar = null; botao.acao(); }
      return;
    }
    if (p.x < 40 && p.y < 40) { abrirPainel("opcoes"); return; }   // engrenagem de configurações também no lobby
    if (cartaDetalhe !== null) {
      if (dentroDe(p, BOTAO_DETALHE) && liberada(cartaDetalhe)) { cartaPendente = cartaDetalhe; aguardandoAlvo = true; }   // já entra no modo de escolher quem sai
      cartaDetalhe = null; return;
    }
    if (menuHerois) {
      if (p.y >= 578) { irPara(abaTocada(p)); return; }
      const m = [0, 1, 2].find(k => dentroDe(p, MEDALHAO(k)));
      if (m !== undefined) irParaHeroi(m);
      else if (dentroDe(p, BOTAO_USAR)) escolherHeroi(heroiVisto);
      else { const k = [0, 1, 2].find(k => dentroDe(p, slotArma(k))); if (k !== undefined) escolherArma(k); }
      return;
    }
    if (menuPerfil) {
      if (creditosAbertos) { creditosAbertos = false; if (p.y >= 578) irPara(abaTocada(p)); return; }   // créditos abertos: qualquer toque fecha
      if (instalarAberto) { instalarAberto = false; if (p.y >= 578) irPara(abaTocada(p)); return; }   // instruções abertas: qualquer toque fecha
      if (dentroDe(p, BOTAO_INSTALAR)) { som("carta"); abrirInstalar(); return; }
      if (dentroDe(p, BOTAO_CREDITOS)) { creditosAbertos = true; som("carta"); return; }
      if (dentroDe(p, BOTAO_EXPORTAR)) { abrirCaixa("exportar"); return; }
      if (dentroDe(p, BOTAO_IMPORTAR)) { abrirCaixa("importar"); return; }
      if (p.y >= 578) irPara(abaTocada(p));
      return;
    }
    if (menuArmas) {
      // Navegação inferior (tocar na própria aba Arsenal não faz nada).
      if (p.y >= 578) { if (abaTocada(p) !== "arsenal") irPara(abaTocada(p)); return; }
      for (let k = 0; k < 3; k++) if (dentroDe(p, ABA_DECK(k))) { trocarDeck(k); return; }   // abas DECK 1/2/3
      // Seleciona um dos oito espaços somente depois de tocar em SUBSTITUIR.
      if (aguardandoAlvo && p.y >= 150 && p.y < 310) {
        const col = Math.floor((p.x - 13) / 86), row = Math.floor((p.y - 113) / 80), slot = row * 4 + col;
        if (col >= 0 && col < 4 && row >= 0 && row < 2 && slot < deckArmas.length && p.x <= 13 + col * 86 + 78 && p.y <= 113 + row * 80 + 68) {
          trocarCartaDeck(slot, cartaPendente); return;
        }
      }
      // Tocar em um espaço do deck abre os detalhes da carta.
      if (!aguardandoAlvo && p.y >= 113 && p.y < 273) {
        const col = Math.floor((p.x - 13) / 86), row = Math.floor((p.y - 113) / 80), slot = row * 4 + col;
        if (col >= 0 && col < 4 && row >= 0 && row < 2 && slot < deckArmas.length) { cartaDetalhe = deckArmas[slot]; return; }
      }
      // Coleção: cada carta tem uma pequena aba SUBSTITUIR logo abaixo.
      // Coleção: arrastar para cima/baixo rola as cartas. O toque só vale se o dedo não arrastou, então ele é tratado ao soltar (veja pointerup).
      if (p.y >= JANELA_COLECAO.topo && p.y < JANELA_COLECAO.fim) arrasto = { x: p.x, y: p.y, rolagem0: scrollColecao, moveu: false, ultimoY: p.y, t: performance.now(), ignorar: Math.abs(velColecao) > 30 }; velColecao = 0;   // tocar numa coleção que ainda desliza só a segura (ignorar = não abre carta)
      return;
    }
    if (dificAberta) {                              // janela de dificuldade: escolher fecha; tocar fora também
      const k = [0, 1, 2].find(i => dentroDe(p, cartaoDific(i)));
      if (k !== undefined) {
        if (dificTrancada(k)) { dificTremor = { k, t0: performance.now() }; som("negado"); }   // trancada: o cartão treme e a janela continua aberta
        else { dificSel = k; guardar("dificSel", k); som("carta"); dificAberta = false; }
      }
      else if (dentroDe(p, INFINITO_DIFIC)) { infinito = !infinito; guardar("infinito", infinito ? "1" : "0"); som("carta"); }   // liga/desliga e a janela continua aberta
      else if (dentroDe(p, FECHAR_DIFIC) || p.x < 26 || p.x > 334 || p.y < 112 || p.y > 532) dificAberta = false;
      return;
    }
    if (conquistasAbertas) {                        // conquistas abertas: fechar ou arrastar a lista (usa a mesma rolagem das Novidades)
      if (dentroDe(p, FECHAR_NOVIDADES)) conquistasAbertas = false; else arrastoNov = { y: p.y, rolagem0: rolagemNov, ultimoY: p.y, t: performance.now() }; velNov = 0;
      return;
    }
    if (novidadesAbertas) {                         // novidades abertas: fechar ou arrastar a lista
      if (dentroDe(p, FECHAR_NOVIDADES)) { novidadesAbertas = false; marcarVista(); }
      else arrastoNov = { y: p.y, rolagem0: rolagemNov, ultimoY: p.y, t: performance.now() }; velNov = 0;
      return;
    }
    if (!menuArmas && !menuHerois && !menuPerfil && p.x > 318 && p.y < 44) { conquistasAbertas = true; rolagemNov = 0; conqVistas = Object.keys(perfilJogador.conquistas).length; guardar("conqVistas", String(conqVistas)); som("carta"); return; }   // botão ★ de conquistas (só no início)
    if (dentroDe(p, BOTAO_NOVIDADES)) { novidadesAbertas = true; rolagemNov = 0; marcarVista(); return; }
    // Abas inferiores. O botão grande BATALHAR é a única chamada para iniciar.
    if (p.y >= 578) { irPara(abaTocada(p)); return; }
    if (dentroDe(p, BOTAO_DIFIC)) { dificAberta = true; som("carta"); iniciarAnimDific(); return; }
    if (p.y >= 485 && p.y < 560 && p.x >= 56 && p.x <= 304) { if (!dragaoLiberado(dragaoSel) || !batalhaPronta()) { som("carta"); return; } iniciarAudio(); reiniciar(); registrarPartida(); tela = "jogo"; return; }
    return;
  }
  if (ajuda) {                                    // tela de ajuda: navegar entre as páginas ou fechar
    if (p.y > 566) { if (p.x < 120) paginaAjuda = Math.max(0, paginaAjuda - 1); else if (p.x > 240) paginaAjuda = Math.min(AJUDA.length - 1, paginaAjuda + 1); else fecharAjuda(); }
    else if (p.x > 300 && p.y < 54) fecharAjuda();
    return;
  }
  if (escolha) {                                  // tela de cartas: só dá para sair escolhendo uma
    if (seletor) {                                // tela "qual sai": tocar numa linha confirma, MANTER volta às cartas
      const k = Math.floor((p.y - SEL_Y) / 40);
      if (seletor.descartar && dentroDe(p, BTN_SEL_DESC)) { seletor = null; escolha = null; som("carta"); textos.push({ x: CX, y: 180, txt: "Troca descartada", t: 1.4, grande: false, crit: false, cor: "#ffb4a3" }); }   // fecha o baú sem trocar nada
      else if (dentroDe(p, seletor.descartar ? BTN_SEL_VOLTA : BTN_SEL_NAO)) { seletor = null; som("carta"); }
      else if (k >= 0 && k < seletor.itens.length && (p.y - SEL_Y) % 40 < 36 && p.x > 30 && p.x < 330) { const it = seletor.itens[k]; seletor = null; it.f(); escolha = null; som("carta"); }
      return;
    }
    if (confirmaSup) {                            // caixa "só uma Forma Suprema por batalha": substituir ou manter a atual
      if (dentroDe(p, BTN_SUP_SIM)) { const c = confirmaSup; confirmaSup = null; trocarSuprema(c); escolha = null; som("carta"); }
      else if (dentroDe(p, BTN_SUP_NAO)) { confirmaSup = null; som("carta"); }
      return;
    }
    if (descartavel() && dentroDe(p, BTN_DESCARTA)) { escolha = null; som("carta"); textos.push({ x: CX, y: 180, txt: "Baú descartado", t: 1.4, grande: false, crit: false, cor: "#ffb4a3" }); return; }   // fecha o baú sem pegar nada
    const k = Math.floor((p.y - 120) / 136);
    if (k >= 0 && k < escolha.cartas.length && (p.y - 120) % 136 < 120 && p.x > 30 && p.x < 330) {
      const c = escolha.cartas[k];
      if (c.suprema && supremas.length >= limSup()) { if (limSup() === 1) confirmaSup = c; else abrirSeletorSup(c); som("carta"); return; }   // já tem o máximo de Supremas: pergunta antes
      if (c.nova !== undefined && meus.length >= maxArmas()) { abrirSeletorArma(c); som("carta"); return; }   // espaços cheios (só no Infinito): escolhe qual arma sai   // já tem uma Suprema: pergunta antes
      c.aplicar(); escolha = null; som("carta");
    }
    return;
  }
  if (painel) {                                   // menu de pausa aberto: só os botões dele respondem
    const botao = botoesPainel().find(b => dentroDe(p, b));
    if (botao) { if (botao.id !== confirmar) confirmar = null; botao.acao(); }
    return;
  }
  if (Math.hypot(p.x - BARRA.ajudaX, p.y - BARRA.y) < 22) { ajuda = true; paginaAjuda = 0; return; }   // botão ? abre a ajuda
  if (!fim && Math.hypot(p.x - BARRA.engX, p.y - BARRA.y) < 24) { abrirPainel("pausa"); return; }                   // engrenagem
  if (!fim && dentroDe(p, BOTAO_DANO)) { verDano = !verDano; guardar("verDano", verDano ? "1" : "0"); som("carta"); return; }   // botão "Dano": abre/fecha o painel (o jogo não pausa)
  if (!fim && verDano) { const P = PAINEL_DANO; if (p.x >= P.x && p.x <= P.x + P.w && p.y >= P.y && p.y <= P.y + linhasDano().altura) { tocarPainelDano(p); return; } }   // toque na lista de dano
  if (fim) {                                      // telas de fim: só o botão embaixo avança, e só depois da trava
    const B = BOTAO_FIM;
    if (performance.now() - fimDesde > BLOQUEIO_FIM && p.x >= B.x && p.x <= B.x + B.w && p.y >= B.y && p.y <= B.y + B.h) {
      if (bauFinal && !bauVisto) { bauVisto = true; fimDesde = performance.now(); }   // 1º botão: abre o baú da rodada
      else { tela = "lobby"; fim = false; }                                            // 2º botão: volta ao início
    }
    return;
  }
  if (Math.hypot(p.x - SKILL.x, p.y - SKILL.y) < 30) { usarHabilidade(); return; }   // botão da Pincelada
  if (dentroDe(p, BOTAO_VEL)) { velIdx = (velIdx + 1) % VELS.length; return; }   // 1x, 2x, 3x, 5x, 7x e volta ao 1x
  const GA = geoArmas();
  if (p.y > GA.y - 6) { const s = Math.floor((p.x - GA.x) / GA.passo); if (s >= 0 && s < meus.length) armaSel = meus[s]; return; }
  mirando = true; base = p; apontar(p);
  return "mira";                                  // avisa quem chamou que este toque foi de mira (não de botão)
}
const ONDA_AO_MIRAR = false;                      // true = a onda também aparece nos toques de mira dentro do jogo
addEventListener("pointerdown", e => {
  if (!caixa.hidden) return;
  const p = posToque(e), onda = () => ondas.push({ x: p.x, y: p.y, t: 0 });
  toqueAtual = p; dedoMinimo = performance.now() + APERTO_MINIMO;               // começa o "apertar"
  if (precisaAtraso(p)) { onda(); iniciarAudio(); setTimeout(() => aoTocar(e), ATRASO_TOQUE); }
  else if (aoTocar(e) !== "mira" || ONDA_AO_MIRAR) onda();                       // toque de mira dentro do jogo: sem onda
});
addEventListener("pointermove", e => { if (toqueAtual !== null) toqueAtual = posToque(e); if (mirando) apontar(posToque(e)); if (arrasto) arrastarColecao(posToque(e)); if (arrastoNov) arrastarNov(posToque(e)); });
addEventListener("pointerup", () => { soltarNov(); mirando = false; soltarColecao(); soltarDedo(); });
addEventListener("pointercancel", () => { arrastoNov = null; velNov = 0; mirando = false; arrasto = null; velColecao = 0; toqueAtual = null; });
