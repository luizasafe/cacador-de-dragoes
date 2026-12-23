// Caçador de Dragão · caminho por onde o dragão anda

// ===== 3. O CAMINHO DO DRAGÃO =====
// A rota é uma curva suave que passa pelos pontos de ROTA (x, y na tela de 360x640): entra pelo canto de cima
// e termina no herói. Para mudar o caminho do dragão, é só mexer nesses pontos.
const LQ = N_PARTES * SP + 800;
const ROTA = [[340,87],[310,100],[304,126],[329,169],[342,230],[338,294],[307,328],[277,361],[284,407],[310,458],[321,499],[301,540],[262,570],[223,568],[184,542],[147,519],[108,519],[83,542],[63,563],[38,552],[18,511],[24,460],[43,430],[88,412],[111,384],[102,345],[80,307],[43,271],[24,230],[35,179],[57,141],[108,108],[147,72],[155,49],[209,44],[248,62],[245,93],[216,123],[216,151],[268,182],[299,210],[292,246],[256,257],[217,248],[186,215],[169,164],[155,137],[125,154],[111,205],[116,238],[153,256],[169,279],[161,357],[155,389],[133,432],[88,455],[73,481],[108,494],[147,486],[195,473],[206,494],[233,527],[262,517],[272,481],[237,453],[217,412],[228,376],[231,348],[224,344],[180,320]];
function suavizar(pts, n) {                        // Catmull-Rom: curva que passa por todos os pontos, sem quinas
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, c = j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      out.push([c(0), c(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
let caminho, acum, TOTAL;
function montarCaminho(rota) {                     // monta a curva do dragão escolhido (chamada em reiniciar)
  const denso = suavizar(rota, 8);
  const dx0 = denso[0][0] - denso[6][0], dy0 = denso[0][1] - denso[6][1], l0 = Math.hypot(dx0, dy0);
  caminho = [[denso[0][0] + dx0 / l0 * LQ, denso[0][1] + dy0 / l0 * LQ], ...denso];   // fila reta (fora da tela) + a rota
  acum = [0];
  for (let i = 1; i < caminho.length; i++) acum.push(acum[i-1] + Math.hypot(caminho[i][0] - caminho[i-1][0], caminho[i][1] - caminho[i-1][1]));
  TOTAL = acum[acum.length - 1];
}
