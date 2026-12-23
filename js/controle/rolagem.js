// Caçador de Dragão · listas que rolam com inércia
function arrastarNov(p) {                           // dedo andando na lista de Novidades/Conquistas: rola junto e mede a velocidade
  const agora = performance.now(), dtm = (agora - arrastoNov.t) / 1000;
  rolarNovidades(arrastoNov.rolagem0 + arrastoNov.y - p.y);
  if (dtm > 0) velNov = Math.max(-2500, Math.min(2500, velNov * 0.6 + (arrastoNov.ultimoY - p.y) / dtm * 0.4));   // velocidade do dedo (px/s), suavizada
  arrastoNov.ultimoY = p.y; arrastoNov.t = agora;
}
function soltarNov() { if (arrastoNov && performance.now() - arrastoNov.t > 100) velNov = 0; arrastoNov = null; }   // parou antes de soltar: sem empurrão
function inerciaNov(dt) {                           // roda todo quadro: depois que o dedo solta, a lista continua deslizando e vai freando (mesmo atrito do Arsenal)
  if (!(novidadesAbertas || conquistasAbertas)) { velNov = 0; return; }
  if (arrastoNov || velNov === 0) return;
  rolarNovidades(rolagemNov + velNov * dt); velNov *= Math.pow(ATRITO_COLECAO, dt);
  if ((rolagemNov <= 0 && velNov < 0) || (rolagemNov >= maxRolagemNov && velNov > 0) || Math.abs(velNov) < 8) velNov = 0;
}
function arrastarColecao(p) {                       // dedo andando: depois de 8 px vira arrasto e a coleção rola junto com ele
  const dy = p.y - arrasto.y, agora = performance.now(), dtm = (agora - arrasto.t) / 1000;
  if (Math.abs(dy) > 8) arrasto.moveu = true;
  if (arrasto.moveu) {
    scrollColecao = Math.max(0, Math.min(maxScrollColecao(), arrasto.rolagem0 - dy));
    if (dtm > 0) velColecao = Math.max(-2500, Math.min(2500, velColecao * 0.6 + (arrasto.ultimoY - p.y) / dtm * 0.4));   // velocidade do dedo (px/s), suavizada
  }
  arrasto.ultimoY = p.y; arrasto.t = agora;
}
function soltarColecao() {                          // dedo levantado: se arrastou, a coleção continua deslizando (inércia); senão, foi um toque numa carta
  if (!arrasto) return;
  if (arrasto.moveu && performance.now() - arrasto.t > 100) velColecao = 0;      // parou de mexer o dedo antes de soltar: sem empurrão
  if (!arrasto.moveu && !arrasto.ignorar && tela === "lobby" && menuArmas && cartaDetalhe === null) tocarColecao(arrasto);
  arrasto = null;
}
const ATRITO_COLECAO = 0.1;                         // fração da velocidade que sobra depois de 1 segundo (menor = para mais rápido)
function inerciaColecao(dt) {                       // roda todo quadro: depois que o dedo solta, a rolagem continua e vai freando
  if (arrasto || velColecao === 0) return;
  scrollColecao += velColecao * dt;
  velColecao *= Math.pow(ATRITO_COLECAO, dt);
  if (scrollColecao < 0 || scrollColecao > maxScrollColecao()) { scrollColecao = Math.max(0, Math.min(maxScrollColecao(), scrollColecao)); velColecao = 0; }   // bateu na ponta: para
  if (Math.abs(velColecao) < 8) velColecao = 0;
}
function tocarColecao(p) {                          // toque numa carta da coleção (p já considera a rolagem atual)
  const C = COLECAO, col = Math.floor((p.x - C.x0) / C.passoX), row = Math.floor((p.y + scrollColecao - C.y0) / C.passoY), idx = ARMAS_DECK[row * C.colunas + col];
  if (col < 0 || col >= C.colunas || row < 0 || idx === undefined) return;
  const y = C.y0 + row * C.passoY - scrollColecao;
  if (p.y >= y + 76 && p.y <= y + 96 && cartaPendente === idx) {      // aba CANCELAR, embaixo da carta escolhida
    cartaPendente = null; aguardandoAlvo = false;
  } else if (p.y >= y && p.y <= y + 73) {
    cartaDetalhe = idx;
  }
}
