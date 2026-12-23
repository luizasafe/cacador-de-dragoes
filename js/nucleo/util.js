// Caçador de Dragão · funções de apoio (carregadas antes de quem as usa na abertura)
function embaralhar(lista) {                       // Fisher-Yates: embaralha de verdade (o sort com Math.random favorece algumas posições)
  for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
  return lista;
}
