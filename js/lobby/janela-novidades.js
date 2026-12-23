// Caçador de Dragão · janela de Novidades
const BOTAO_NOVIDADES = { x: 105, y: 55, w: 150, h: 24 };
const FECHAR_NOVIDADES = { x: 110, y: 508, w: 140, h: 40 };
const LISTA_NOV = { y: 145, h: 350 };               // área visível da lista (o que passa dela é cortado)
// Versão que o jogador já viu: se for diferente da atual, as Novidades abrem sozinhas uma vez (quem joga pela 1ª vez não vê o aviso). Não mexe nos saves.
const CHAVE_VISTA = "cacador-versao-vista";
let versaoVista = null; try { versaoVista = localStorage.getItem(CHAVE_VISTA); } catch (e) {}
if (versaoVista === null) {                       // sem registro: quem já jogou antes (tem saves) é jogador antigo e vê o aviso; instalação nova só registra a versão
  try { const antigo = ["ajudaVista", "deckArmas", "dragaoSel", "dificSel", "modoMira"].some(k => localStorage.getItem(k) !== null); if (!antigo) { localStorage.setItem(CHAVE_VISTA, VERSAO); versaoVista = VERSAO; } else versaoVista = "antes"; } catch (e) {}
}
const marcarVista = () => { versaoVista = VERSAO; try { localStorage.setItem(CHAVE_VISTA, VERSAO); } catch (e) {} };
const temNovidade = () => versaoVista !== null && versaoVista !== VERSAO;
let novidadesAbertas = temNovidade(), rolagemNov = 0, maxRolagemNov = 0, arrastoNov = null, velNov = 0;   // arrastoNov = { y do dedo, rolagem no começo do arrasto }
const rolarNovidades = v => { rolagemNov = Math.max(0, Math.min(maxRolagemNov, v)); };
function desenharNovidades() {                      // todas as versões numa lista só, da mais nova para a mais antiga
  ctx.fillStyle = "rgba(8,6,5,.82)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#211b16"; ctx.fillRect(25, 90, 310, 475); ctx.strokeStyle = "#e8b23a"; ctx.lineWidth = 2; ctx.strokeRect(25, 90, 310, 475);
  textoCentral("NOVIDADES", CX, 128, "bold 22px system-ui, sans-serif", "#e8b23a");
  ctx.save(); ctx.beginPath(); ctx.rect(27, LISTA_NOV.y, 306, LISTA_NOV.h); ctx.clip();
  ctx.textAlign = "left";
  const inicio = LISTA_NOV.y + 22 - rolagemNov;
  let y = inicio;
  for (const V of NOVIDADES) {
    ctx.font = "bold 15px system-ui, sans-serif"; ctx.fillStyle = "#e8b23a"; ctx.fillText("Versão " + V.versao, 45, y); y += 25;
    ctx.font = "14px system-ui, sans-serif";
    for (const item of V.itens) {
      ctx.fillStyle = "#e8b23a"; ctx.fillText("•", 45, y); ctx.fillStyle = "#f2e3c6";
      let linha = "";
      for (const palavra of item.split(" ")) {      // quebra o texto para caber na largura
        const teste = linha ? linha + " " + palavra : palavra;
        if (linha && ctx.measureText(teste).width > 255) { ctx.fillText(linha, 60, y); y += 20; linha = palavra; } else linha = teste;
      }
      ctx.fillText(linha, 60, y); y += 28;
    }
    y += 14;
  }
  ctx.restore();
  maxRolagemNov = Math.max(0, y - inicio - LISTA_NOV.h); rolarNovidades(rolagemNov);
  if (maxRolagemNov > 0) {                          // barrinha mostrando onde está na lista
    const alt = LISTA_NOV.h * LISTA_NOV.h / (LISTA_NOV.h + maxRolagemNov);
    ctx.fillStyle = "#72552b"; ctx.fillRect(325, LISTA_NOV.y + (LISTA_NOV.h - alt) * rolagemNov / maxRolagemNov, 4, alt);
  }
  const r = FECHAR_NOVIDADES; ctx.fillStyle = "#9b3d24"; ctx.fillRect(r.x, r.y, r.w, r.h);
  textoCentral("FECHAR", r.x + r.w / 2, r.y + 26, "bold 15px system-ui, sans-serif", "#fff0d2");
}
addEventListener("wheel", e => {
  if (novidadesAbertas || conquistasAbertas) rolarNovidades(rolagemNov + e.deltaY * 0.5);
  else if (tela === "lobby" && menuArmas && cartaDetalhe === null && !painel && !ajuda && !arrasto) { scrollColecao = Math.max(0, Math.min(maxScrollColecao(), scrollColecao + e.deltaY * 0.6)); velColecao = 0; e.preventDefault(); }   // Arsenal: roda do mouse rola a coleção
}, { passive: false });   // no computador, rola com a roda do mouse
