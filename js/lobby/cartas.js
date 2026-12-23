// Caçador de Dragão · desenho das cartas e detalhe da carta
// Ilustrações próprias em Canvas: cada arma tem silhueta, material e efeitos distintos.
// Assim as cartas continuam nítidas mesmo em telas pequenas, sem depender de emojis.
function desenharArmaCarta(estilo, cx, cy, escala=1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(escala, escala);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const metal = "#dce8f2", luz = "#fff4c4", cabo = "#8b542e", ouro = "#f4c45b";
  const linha = (pts, cor, largura) => { ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(let j=1;j<pts.length;j++) ctx.lineTo(pts[j][0],pts[j][1]); ctx.strokeStyle=cor; ctx.lineWidth=largura; ctx.stroke(); };
  if (estilo === "machado") {
    linha([[0,22],[0,-18]],cabo,6); linha([[-2,-5],[13,-22],[22,-17],[19,-2],[5,4]],metal,5); linha([[13,-19],[19,-15],[15,-4]],luz,2);
  } else if (estilo === "adaga") {
    ctx.rotate(-.32); linha([[0,21],[0,-7]],"#684027",7); linha([[-7,-7],[7,-7]],ouro,3);
    ctx.beginPath();ctx.moveTo(-5,-8);ctx.quadraticCurveTo(-10,-21,0,-39);ctx.quadraticCurveTo(9,-25,5,-8);ctx.closePath();ctx.fillStyle=metal;ctx.fill();ctx.strokeStyle=luz;ctx.lineWidth=2;ctx.stroke();
    linha([[0,-12],[1,-33]],"#fff",1.4);ctx.beginPath();ctx.arc(0,18,3,0,Math.PI*2);ctx.fillStyle=ouro;ctx.fill();
  } else if (estilo === "pedra") {
    ctx.rotate(-.2); ctx.beginPath();ctx.moveTo(-17,-6);ctx.lineTo(-11,-22);ctx.lineTo(4,-28);ctx.lineTo(19,-17);ctx.lineTo(15,0);ctx.lineTo(-2,7);ctx.closePath();ctx.fillStyle="#9ca9b5";ctx.fill();ctx.strokeStyle="#e1e8ec";ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.ellipse(-5,-13,5,3,-.4,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();
    linha([[-19,14],[-12,7]],cabo,3);linha([[17,12],[22,5]],cabo,3);
  } else if (estilo === "lanca") {
    linha([[0,25],[0,-24]],cabo,5);ctx.beginPath();ctx.moveTo(0,-39);ctx.lineTo(-9,-20);ctx.lineTo(0,-24);ctx.lineTo(9,-20);ctx.closePath();ctx.fillStyle=metal;ctx.fill();ctx.strokeStyle=luz;ctx.lineWidth=2;ctx.stroke();linha([[0,-35],[0,-24]],"#fff",1.5);
  } else if (estilo === "balista") {
    // Miniatura de uma balista de cerco: base, suporte, braços e corda tensionada.
    linha([[-21,18],[21,18]],"#704322",7); linha([[-13,15],[-9,-2],[9,-2],[13,15]],"#a66b38",5);
    linha([[-25,-22],[0,-7],[25,-22]],"#8c552d",5); linha([[-25,-22],[-20,-7]],ouro,2.5); linha([[25,-22],[20,-7]],ouro,2.5);
    linha([[-21,-21],[21,-21]],"#f2dfb7",1.8); linha([[0,-22],[0,15]],metal,3);
    ctx.beginPath();ctx.moveTo(0,-35);ctx.lineTo(-4,-24);ctx.lineTo(4,-24);ctx.closePath();ctx.fillStyle=luz;ctx.fill();
    ctx.beginPath();ctx.arc(0,13,3,0,Math.PI*2);ctx.fillStyle=ouro;ctx.fill();
  } else if (estilo === "virote") {
    linha([[-16,18],[16,-18]],cabo,4); linha([[-12,-18],[12,18]],metal,2.5); linha([[-20,-22],[-10,-18],[-16,-10]],ouro,2.5); linha([[20,22],[10,18],[16,10]],ouro,2.5);
    ctx.beginPath();ctx.moveTo(16,-18);ctx.lineTo(24,-26);ctx.lineTo(19,-15);ctx.closePath();ctx.fillStyle=luz;ctx.fill();
  } else if (estilo === "aneis") {
    ctx.shadowColor="#ffd65c";ctx.shadowBlur=10;
    for(let k=0;k<10;k++){const a=k*Math.PI*2/10;ctx.save();ctx.translate(Math.cos(a)*14,Math.sin(a)*14);ctx.rotate(a*.35);ctx.beginPath();ctx.ellipse(0,0,7,4,0,0,Math.PI*2);ctx.strokeStyle=k%2?"#ffe99a":"#e9a927";ctx.lineWidth=2.7;ctx.stroke();ctx.beginPath();ctx.ellipse(-1,-1,4.5,2.3,0,0,Math.PI*2);ctx.strokeStyle="#fff3c2";ctx.lineWidth=.8;ctx.stroke();ctx.restore();}
    ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fillStyle="#fff0a6";ctx.fill();
  } else if (estilo === "bola") {
    ctx.beginPath();ctx.arc(0,2,16,0,Math.PI*2);ctx.fillStyle="#e65b25";ctx.fill();ctx.strokeStyle="#ffca55";ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.moveTo(-7,10);ctx.quadraticCurveTo(-19,-10,1,-23);ctx.quadraticCurveTo(0,-9,12,-13);ctx.quadraticCurveTo(17,2,5,15);ctx.closePath();ctx.fillStyle="#ffb52e";ctx.fill();ctx.beginPath();ctx.arc(-5,-3,5,0,Math.PI*2);ctx.fillStyle="#fff1a3";ctx.fill();
  } else if (estilo === "chama") {
    ctx.beginPath();ctx.moveTo(0,25);ctx.bezierCurveTo(-23,7,-15,-8,-4,-25);ctx.bezierCurveTo(-3,-10,8,-13,8,-31);ctx.bezierCurveTo(29,-8,21,15,0,25);ctx.fillStyle="#e94b28";ctx.fill();ctx.strokeStyle="#ff9d37";ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.moveTo(0,16);ctx.quadraticCurveTo(-9,0,5,-13);ctx.quadraticCurveTo(15,4,0,16);ctx.fillStyle="#ffe36a";ctx.fill();
  } else if (estilo === "raio") {
    ctx.shadowColor="#62dfff";ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(7,-34);ctx.lineTo(-17,1);ctx.lineTo(-3,1);ctx.lineTo(-10,31);ctx.lineTo(19,-8);ctx.lineTo(4,-8);ctx.closePath();ctx.fillStyle="#73e8ff";ctx.fill();ctx.strokeStyle="#eaffff";ctx.lineWidth=2;ctx.stroke();
  } else if (estilo === "lamina") {
    ctx.rotate(.35);linha([[0,24],[0,-24]],ouro,7);ctx.beginPath();ctx.moveTo(0,-38);ctx.lineTo(-8,-18);ctx.lineTo(0,-23);ctx.lineTo(8,-18);ctx.closePath();ctx.fillStyle="#fff1a6";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();linha([[-13,-7],[13,-7]],metal,4);ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();
  } else if (estilo === "meteoro") {
    ctx.rotate(-.55);ctx.shadowColor="#ff6b32";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(5,0,13,0,Math.PI*2);ctx.fillStyle="#a94a32";ctx.fill();ctx.strokeStyle="#ffb24e";ctx.lineWidth=3;ctx.stroke();linha([[-25,-8],[-8,-4]],"#ffdb75",5);linha([[-28,3],[-9,2]],"#f46a35",4);linha([[-20,13],[-7,8]],"#ff9b43",3);ctx.beginPath();ctx.arc(1,-4,4,0,Math.PI*2);ctx.fillStyle="#ffe5a0";ctx.fill();
  } else if (estilo === "chakram") {
    ctx.shadowColor="#ffd35a";ctx.shadowBlur=12;ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.strokeStyle=ouro;ctx.lineWidth=6;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.strokeStyle="#fff1a6";ctx.lineWidth=2.5;ctx.stroke();
    for(let k=0;k<8;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*22,Math.sin(a)*22);ctx.lineTo(Math.cos(a+.2)*35,Math.sin(a+.2)*35);ctx.lineTo(Math.cos(a+.4)*22,Math.sin(a+.4)*22);ctx.fillStyle="#fff1a6";ctx.fill();}
    ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();
  } else if (estilo === "espirito") {
    ctx.shadowColor="#8fe3ff";ctx.shadowBlur=14;
    [[-17,12,9],[7,-14,11],[19,11,7]].forEach(([x,y,r])=>{linha([[x,y],[x-8,y+14],[x-13,y+27]],"rgba(143,227,255,.55)",4);const g=ctx.createRadialGradient(x,y,1,x,y,r*1.7);g.addColorStop(0,"#ffffff");g.addColorStop(.55,"#8fe3ff");g.addColorStop(1,"rgba(143,227,255,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*1.7,0,Math.PI*2);ctx.fill();});
  } else if (estilo === "zeus") {
    ctx.shadowColor="#bfe3ff";ctx.shadowBlur=14;ctx.fillStyle="#56627a";
    [[-14,-24,17,9],[8,-28,19,10],[-2,-18,20,8]].forEach(([x,y,rx,ry])=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();});
    ctx.beginPath();ctx.moveTo(5,-18);ctx.lineTo(-9,5);ctx.lineTo(1,5);ctx.lineTo(-7,33);ctx.lineTo(15,-3);ctx.lineTo(5,-3);ctx.closePath();ctx.fillStyle="#fff4b0";ctx.fill();ctx.strokeStyle="#ffe066";ctx.lineWidth=2;ctx.stroke();
  } else if (estilo === "tinta" || estilo === "respingo" || estilo === "traco") {
    const gota = (x, y, r, ang) => {              // gota preta de borda dourada; a ponta fina fica para trás
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-r, r * 0.7, -r * 2.6, 0); ctx.quadraticCurveTo(-r, -r * 0.7, 0, -r);
      ctx.fillStyle = "#0b0b0e"; ctx.fill(); ctx.strokeStyle = ouro; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
    };
    if (estilo === "tinta") { gota(8, -10, 13, -0.8); gota(-18, 18, 3, -0.8); }
    else if (estilo === "respingo") { gota(-15, -14, 7, -2.0); gota(2, -22, 8, -1.5); gota(18, -10, 7, -0.9); gota(4, 4, 5, -1.2); }
    else { ctx.beginPath(); ctx.moveTo(-27, 22); ctx.quadraticCurveTo(-16, -8, 25, -29); ctx.quadraticCurveTo(11, 0, -27, 22); ctx.closePath(); ctx.fillStyle = "#0b0b0e"; ctx.fill(); ctx.strokeStyle = ouro; ctx.lineWidth = 2; ctx.stroke(); gota(18, 14, 4, -0.8); }
  } else if (estilo === "centelha" || estilo === "fagulha" || estilo === "corona") {   // armas do Espírito da Rainha do Sol: ouro, luz e brasas
    ctx.shadowColor = "#ffb52e"; ctx.shadowBlur = 12;
    const brasa = (x, y, r, ang) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-r, r * 0.7, -r * 2.8, 0); ctx.quadraticCurveTo(-r, -r * 0.7, 0, -r); ctx.fillStyle = "#fff2b8"; ctx.fill(); ctx.strokeStyle = "#ffb52e"; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore(); };
    const raios = (x, y, r1, r2, n, rot) => { ctx.beginPath(); for (let k = 0; k < n; k++) { const a = rot + k * Math.PI * 2 / n; ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); } ctx.strokeStyle = "#ffd34a"; ctx.lineWidth = 2.4; ctx.stroke(); };
    if (estilo === "centelha") { linha([[-26, 24], [10, -12]], "rgba(255,181,46,.6)", 8); linha([[-26, 24], [10, -12]], "#ffe08a", 3.5); raios(15, -17, 11, 17, 8, 0.2); const g = ctx.createRadialGradient(15, -17, 1, 15, -17, 10); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#ffb52e"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(15, -17, 9, 0, Math.PI * 2); ctx.fill(); }
    else if (estilo === "fagulha") { brasa(10, -20, 6, -1.1); brasa(20, -6, 6, -0.6); brasa(-4, -26, 5, -1.6); brasa(22, 10, 5, -0.15); brasa(-14, -12, 4.5, -2.0); }
    else { ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.strokeStyle = "#ffd34a"; ctx.lineWidth = 5; ctx.stroke(); raios(0, 0, 19, 29, 12, 0.1); ctx.fillStyle = "#fff6d0"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); }
  } else if (estilo === "bumerangue") {
    ctx.rotate(-.35); ctx.setLineDash([3,4]); ctx.strokeStyle="rgba(255,255,255,.35)"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(0,4,28,3.6,5.9); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle="#a8692c"; ctx.lineWidth=10; ctx.beginPath(); ctx.moveTo(-24,-14); ctx.quadraticCurveTo(-6,22,26,-6); ctx.stroke();
    ctx.strokeStyle="#e0a85c"; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(-24,-14); ctx.quadraticCurveTo(-6,22,26,-6); ctx.stroke();
    ctx.strokeStyle="#ffe3a8"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(-22,-14); ctx.quadraticCurveTo(-6,18,22,-6); ctx.stroke();
  } else if (estilo === "dardo") {
    ctx.rotate(-.75); linha([[0,24],[0,-14]],"#8b6a3a",3); ctx.beginPath();ctx.moveTo(0,-34);ctx.lineTo(-6,-14);ctx.lineTo(6,-14);ctx.closePath();ctx.fillStyle="#9bf04a";ctx.fill();ctx.strokeStyle="#e3ffb0";ctx.lineWidth=1.5;ctx.stroke();
    linha([[0,22],[-7,30]],"#6fc43a",3); linha([[0,22],[7,30]],"#6fc43a",3); linha([[0,16],[-6,23]],"#6fc43a",2.5); linha([[0,16],[6,23]],"#6fc43a",2.5);
    [[14,-6,3],[19,6,2.2],[11,12,2]].forEach(([x,y,r])=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle="#b6ff5a";ctx.fill();});
  } else if (estilo === "gelo") {
    ctx.rotate(.4); linha([[0,26],[0,-14]],"#7f95ad",5); ctx.beginPath();ctx.moveTo(0,-40);ctx.lineTo(-9,-22);ctx.lineTo(-4,-14);ctx.lineTo(4,-14);ctx.lineTo(9,-22);ctx.closePath();ctx.fillStyle="#9fe3ff";ctx.fill();ctx.strokeStyle="#effcff";ctx.lineWidth=2;ctx.stroke();linha([[0,-36],[0,-17]],"#fff",1.5);
    ctx.shadowColor="#8fe3ff"; ctx.shadowBlur=8; [[-16,-6],[15,-2],[-12,12]].forEach(([x,y])=>{ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+3,y);ctx.lineTo(x,y+5);ctx.lineTo(x-3,y);ctx.closePath();ctx.fillStyle="#cfefff";ctx.fill();});
  } else if (estilo === "flechadiv") {
    linha([[0,28],[0,2]],cabo,3.5);
    [[-23,-24,-.62],[0,-32,0],[23,-24,.62]].forEach(([x,y,a])=>{ linha([[0,2],[x,y+6]],cabo,2.5); ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(-5,2); ctx.lineTo(5,2); ctx.closePath(); ctx.fillStyle=metal; ctx.fill(); ctx.restore(); });
    linha([[-1,22],[-8,30]],ouro,3); linha([[1,22],[8,30]],ouro,3);
  } else if (estilo === "mina") {
    for(let k=0;k<8;k++){const a=k*Math.PI/4;linha([[Math.cos(a)*15,Math.sin(a)*15+4],[Math.cos(a)*23,Math.sin(a)*23+4]],ouro,3.5);}
    ctx.beginPath();ctx.arc(0,4,15,0,Math.PI*2);ctx.fillStyle="#0b0b0e";ctx.fill();ctx.strokeStyle=ouro;ctx.lineWidth=2.5;ctx.stroke();
    ctx.beginPath();ctx.arc(-5,-1,4,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,.25)";ctx.fill();
    ctx.beginPath();ctx.moveTo(0,-11);ctx.quadraticCurveTo(6,-20,12,-18);ctx.strokeStyle="#c9b48a";ctx.lineWidth=2;ctx.stroke();
    ctx.shadowColor="#ff7a2a";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(12,-19,3.5,0,Math.PI*2);ctx.fillStyle="#ffd36b";ctx.fill();
  } else if (estilo === "buraco") {
    ctx.shadowColor="#b377ff"; ctx.shadowBlur=14; ctx.rotate(-.35);
    for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(0,0,31-k*6,11-k*2,0,0,Math.PI*2);ctx.strokeStyle=["#6a3fc0","#b377ff","#e6d2ff"][k];ctx.lineWidth=3-k*.6;ctx.stroke();}
    const g=ctx.createRadialGradient(0,0,2,0,0,14);g.addColorStop(0,"#000");g.addColorStop(.8,"#0a0414");g.addColorStop(1,"rgba(10,4,20,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();
  } else if (estilo === "nuvem") {
    ctx.shadowColor="#9bd83a"; ctx.shadowBlur=10;
    [[-13,4,12],[4,-6,14],[15,6,11],[0,10,12]].forEach(([x,y,r],k)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=k%2?"rgba(130,200,50,.85)":"rgba(80,150,40,.85)";ctx.fill();});
    ctx.shadowBlur=0; [[-6,-2,2.5],[8,6,2],[0,12,1.8],[12,-8,1.6]].forEach(([x,y,r])=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle="#e5ffb0";ctx.fill();});
  } else if (estilo === "solar") {
    ctx.shadowColor="#ffd35a"; ctx.shadowBlur=14;
    ctx.beginPath();ctx.moveTo(-6,10);ctx.lineTo(30,-22);ctx.strokeStyle="rgba(255,200,60,.55)";ctx.lineWidth=11;ctx.stroke();ctx.strokeStyle="#fff7d0";ctx.lineWidth=4;ctx.stroke();
    for(let k=0;k<10;k++){const a=k*Math.PI/5;ctx.beginPath();ctx.moveTo(-14+Math.cos(a)*12,14+Math.sin(a)*12);ctx.lineTo(-14+Math.cos(a)*19,14+Math.sin(a)*19);ctx.strokeStyle="#ffb000";ctx.lineWidth=2.5;ctx.stroke();}
    ctx.beginPath();ctx.arc(-14,14,10,0,Math.PI*2);ctx.fillStyle="#ffd35a";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.stroke();
  } else if (estilo === "onda") {
    ctx.shadowColor="#ffd36b"; ctx.shadowBlur=10;
    for(let k=0;k<3;k++){ctx.globalAlpha=1-k*.28;ctx.beginPath();ctx.arc(0,0,9+k*10,0,Math.PI*2);ctx.strokeStyle=["#fff1a6","#ffd36b","#e8a02a"][k];ctx.lineWidth=4.5-k;ctx.stroke();}
    ctx.globalAlpha=1; ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();
  } else if (estilo === "fenix") {
    ctx.shadowColor="#ff8a2a"; ctx.shadowBlur=14;
    ctx.fillStyle="#ff7a1a"; ctx.beginPath();ctx.moveTo(-3,6);ctx.quadraticCurveTo(-12,26,-2,34);ctx.quadraticCurveTo(0,24,3,34);ctx.quadraticCurveTo(12,26,3,6);ctx.fill();
    for(const lado of [-1,1]){ctx.beginPath();ctx.moveTo(lado*4,2);ctx.quadraticCurveTo(lado*20,-18,lado*34,-14);ctx.quadraticCurveTo(lado*26,-4,lado*30,6);ctx.quadraticCurveTo(lado*18,2,lado*12,12);ctx.closePath();ctx.fillStyle="#e94b28";ctx.fill();ctx.strokeStyle="#ffb52e";ctx.lineWidth=2;ctx.stroke();}
    ctx.beginPath();ctx.ellipse(0,6,6,11,0,0,Math.PI*2);ctx.fillStyle="#ffb52e";ctx.fill();
    ctx.beginPath();ctx.arc(0,-8,5,0,Math.PI*2);ctx.fillStyle="#ffe36a";ctx.fill();
    ctx.beginPath();ctx.moveTo(-2,-11);ctx.lineTo(0,-19);ctx.lineTo(2,-11);ctx.fillStyle="#fff";ctx.fill();
  } else if (estilo === "pincel") {
    ctx.beginPath();ctx.moveTo(-31,20);ctx.quadraticCurveTo(-6,-32,30,-20);ctx.quadraticCurveTo(8,10,-31,20);ctx.closePath();ctx.fillStyle="#0b0b0e";ctx.fill();ctx.strokeStyle=ouro;ctx.lineWidth=2.2;ctx.stroke();
    linha([[-22,15],[8,-10]],"rgba(232,178,58,.55)",1.2); linha([[-16,18],[14,-4]],"rgba(232,178,58,.4)",1);
    [[22,-4,3],[28,4,2],[-26,6,2.2]].forEach(([x,y,r])=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle="#0b0b0e";ctx.fill();ctx.strokeStyle=ouro;ctx.lineWidth=1;ctx.stroke();});
  } else if (estilo === "flecha") {
    linha([[0,25],[0,-25]],cabo,3);ctx.beginPath();ctx.moveTo(0,-37);ctx.lineTo(-7,-23);ctx.lineTo(0,-26);ctx.lineTo(7,-23);ctx.closePath();ctx.fillStyle=metal;ctx.fill();linha([[-1,16],[-9,24]],ouro,3);linha([[1,16],[9,24]],ouro,3);
  } else { ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.strokeStyle=ouro;ctx.lineWidth=4;ctx.stroke(); }
  ctx.restore();
}
// Cartas do Arsenal: o desenho da carta (moldura, ilustração, nome) não muda de um quadro para o outro, então ele é feito UMA vez
// numa imagem guardada (cache) e, a cada quadro, só colamos a imagem. O brilho que pulsa é outra imagem (halo) com transparência variável.
// Isso evita refazer ~30 ilustrações com sombra e degradê por quadro, o que pesava muito em celulares Android.
const cacheCartas = new Map();
function imagemPronta(chave, larg, alt, desenhar) {           // devolve a imagem do cache; se ainda não existe, cria e guarda
  let im = cacheCartas.get(chave);
  if (!im) {
    if (cacheCartas.size > 300) cacheCartas.clear();           // trava de segurança: o cache nunca cresce sem limite
    im = document.createElement("canvas"); im.width = larg; im.height = alt;
    const principal = ctx; ctx = im.getContext("2d");          // as funções de desenho usam "ctx"; trocamos para a imagem só durante o desenho
    try { desenhar(); } finally { ctx = principal; }
    cacheCartas.set(chave, im);
  }
  return im;
}
const RAIO_CARTA = 7;                              // Lobby 2.0: cantos redondos das cartas
function desenharCartaCorpo(x, y, w, h, i, selecionada, noDeck, brilhando) {   // a carta em si, sem sombra pulsante
  const a = ARMAS[i], cor = TIERS[a.t].cor, R = RAIO_CARTA;
  caixaRedonda(x, y, w, h, R); ctx.fillStyle = selecionada ? "#3d3020" : noDeck ? "#231e19" : "#171412"; ctx.fill();
  ctx.save(); caixaRedonda(x, y, w, h, R); ctx.clip();                          // tudo o que vem a seguir fica dentro dos cantos redondos
  const grad = ctx.createRadialGradient(x + w / 2, y + h * .43, 2, x + w / 2, y + h * .43, w * .55);   // halo da raridade atrás da arma
  grad.addColorStop(0, cor + "55"); grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad; ctx.fillRect(x, y + 4, w, h - 22);
  ctx.fillStyle = cor; ctx.globalAlpha = 0.85; ctx.fillRect(x, y, w, 4); ctx.globalAlpha = 1;               // fita fina da raridade no topo
  ctx.restore();
  desenharArmaCarta(a.orbita ? "aneis" : (a.estilo || "flecha"), x + w / 2, y + Math.min(39, h * .52), Math.min(w / 66, h / 76) * .78);
  ctx.save(); caixaRedonda(x, y, w, h, R); ctx.clip(); ctx.fillStyle = "rgba(10,8,6,.62)"; ctx.fillRect(x, y + h - 21, w, 21); ctx.restore();   // faixa do nome, translúcida
  ctx.fillStyle = "#f7ead2"; ctx.font = "bold 8px system-ui, sans-serif"; ctx.textAlign = "center";
  const nome = a.curto.length > 10 ? a.curto.slice(0, 9) + "…" : a.curto;
  ctx.fillText(nome, x + w / 2, y + h - 8);
  caixaRedonda(x, y, w, h, R);                                                   // contorno fino por cima de tudo
  ctx.strokeStyle = brilhando ? "#fff27a" : selecionada ? "#fff0a6" : noDeck ? cor : "rgba(242,227,198,.22)"; ctx.lineWidth = brilhando ? 2.5 : noDeck || selecionada ? 1.6 : 1; ctx.stroke();
  const nv = nivelCarta(a); if (nv > 0) { ctx.textAlign = "right"; ctx.fillStyle = "#ffcf55"; ctx.fillText("Nv" + nv, x + w - 5, y + 18); }   // nível permanente da carta
}
function desenharCarta(x, y, w, h, i, selecionada, noDeck, brilhando=false) {
  const a = ARMAS[i], cor = TIERS[a.t].cor;
  const k = escala * Math.min(devicePixelRatio || 1, DPR_MAX);   // pixels reais por unidade lógica: a imagem guardada fica nítida no tamanho de tela
  const px = v => Math.round(v * k) / k;                          // alinha ao pixel da tela (evita borrar a carta enquanto a coleção rola)
  const pw = Math.ceil(w * k), ph = Math.ceil(h * k), kk = k.toFixed(3);
  popSeMudou("carta" + i + "_" + w, (selecionada ? 1 : 0) + (noDeck ? 2 : 0));   // seleciona / entra no deck / sai: a carta dá um pulinho (o brilho de "escolha quem sai" não conta)
  pressao("carta" + i + "_" + w, x, y, w, h);
  const pulso = 0.5 + 0.5 * Math.sin(performance.now() / 260);
  const tipoHalo = brilhando ? "b" : selecionada ? "s" : a.t >= 2 ? "t" : "";
  if (tipoHalo) {                                                 // brilho pulsante: imagem de sombra pronta + transparência que varia
    const R = tipoHalo === "t" ? 5 : tipoHalo === "s" ? 10 : 18, M = Math.ceil(R * 1.6), cH = tipoHalo === "b" ? "#fff27a" : cor;   // R = desfoque em pixels da tela
    const halo = imagemPronta("h|" + i + "|" + w + "|" + h + "|" + tipoHalo + "|" + kk, pw + 2 * Math.ceil(M * k), ph + 2 * Math.ceil(M * k), () => {
      ctx.scale(k, k); ctx.shadowColor = cH; ctx.shadowBlur = R; ctx.strokeStyle = cH; ctx.lineWidth = 2;
      caixaRedonda(M, M, w, h, RAIO_CARTA); ctx.stroke(); caixaRedonda(M, M, w, h, RAIO_CARTA); ctx.stroke();   // duas vezes: o brilho fica mais forte, como era antes
    });
    ctx.globalAlpha = tipoHalo === "t" ? 0.15 + 0.65 * pulso : 0.7 + 0.3 * pulso;
    ctx.drawImage(halo, px(x) - M, px(y) - M, halo.width / k, halo.height / k); ctx.globalAlpha = 1;
  }
  const im = imagemPronta("c|" + i + "|" + w + "|" + h + "|" + (selecionada ? 1 : 0) + (noDeck ? 1 : 0) + (brilhando ? 1 : 0) + "|" + nivelCarta(a) + "|" + kk, pw, ph, () => {
    ctx.scale(k, k); desenharCartaCorpo(0, 0, w, h, i, selecionada, noDeck, brilhando);
  });
  ctx.drawImage(im, px(x), px(y), im.width / k, im.height / k);
  ctx.restore();
}
const BOTAO_DETALHE = { x: 48, y: 518, w: 264, h: 44 };   // pílula de SELECIONAR CARTA (o desenho e o toque usam esta mesma medida); termina em 562, acima da barra de baixo
function desenharDetalheCarta(i) {
  const a = ARMAS[i], cor = TIERS[a.t].cor, cd = corDragao();
  ctx.fillStyle = "rgba(8,6,5,.74)"; ctx.fillRect(0, 0, W, H);                    // véu suave (tela cheia: a animação dos pop-ups não o encolhe)
  { const g = ctx.createRadialGradient(CX, 200, 20, CX, 200, 380); g.addColorStop(0, corAlfa(cd, 0.10)); g.addColorStop(1, corAlfa(cd, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }   // leve toque da cor do dragão
  ctx.save(); ctx.shadowColor = corAlfa(cd, 0.25); ctx.shadowBlur = 16; caixaRedonda(24, 72, 312, 500, 18); ctx.fillStyle = "rgba(20,16,13,.90)"; ctx.fill(); ctx.restore();   // painel arredondado e translúcido
  caixaRedonda(24, 72, 312, 500, 18); ctx.strokeStyle = corAlfa(cd, 0.55); ctx.lineWidth = 1.2; ctx.stroke();
  textoCentral("DETALHES DA CARTA", CX, 98, "bold 9px system-ui, sans-serif", "#8c7f6e");
  { const g = ctx.createRadialGradient(CX, 168, 4, CX, 168, 96); g.addColorStop(0, corAlfa(cor, 0.26)); g.addColorStop(1, corAlfa(cor, 0)); ctx.fillStyle = g; ctx.fillRect(CX - 100, 72, 200, 200); }   // halo da raridade atrás da carta
  desenharCartaCorpo(CX - 48, 112, 96, 112, i, false, deckArmas.includes(i), false);   // a carta em destaque, igual às do Arsenal (fita de raridade, nome e nível)
  textoCentral(a.nome, CX, 252, "bold 20px system-ui, sans-serif", "#fff0d2");
  textoCentral(TIERS[a.t].nome.toUpperCase() + (SUPREMA_EXIGE[a.nome] ? "  ·  SUPREMA EXIGE: " + SUPREMA_EXIGE[a.nome].map(n => ARMAS[indiceArma(n)].curto.toUpperCase()).join(" OU ") : ""), CX, 270, "bold 10px system-ui, sans-serif", cor);
  ctx.font = "12px system-ui, sans-serif"; ctx.fillStyle = "#d6c8b1"; ctx.textAlign = "center"; ctx.fillText(a.desc || "Arma especial", CX, 292, 280);
  const nv = nivelCarta(a), cc = perfilJogador.cartas[a.nome] || { copias: 0 };
  textoCentral("Nível da carta " + nv + "  ·  cópias " + cc.copias + "/" + custoNivel(nv) + "  ·  +" + Math.round(nv * NIVEL_CARTA.dano * 100) + "% dano", CX, 312, "10px system-ui, sans-serif", "#e8b23a");
  // valores base da carta (sem os bônus de nível e de partida). Crítico só existe em tiro que acerta direto: explosão, anéis e raios de Zeus não critam
  const critica = !a.orbita && !a.tempestade && !a.explode && !a.semCrit;
  const stats = [
    ["DANO", a.orbita ? 0.9 : a.dano], ["TEMPO DE RECARGA", a.orbita ? "0,25 s por parte" : a.feixe ? "0,15 s por parte" : a.cad.toFixed(2).replace(".", ",") + " s"],
    ["CHANCE DE CRÍTICO", critica ? Math.round(CRIT * 100) + "%" : "Não tem"], ["DANO CRÍTICO", critica ? "2x" : "—"],
    ["VELOCIDADE", a.vel != null ? a.vel : "—"], ["DURAÇÃO DO TIRO", a.duracao ? a.duracao + " s" : a.vel != null ? "Até sair da tela" : "—"],
    [a.tempestade ? "RAIOS POR VEZ" : "TIROS POR VEZ", a.n != null ? a.n : "—"], ["PERFURAÇÃO", a.orbita || a.tempestade || a.explode || a.semCrit ? "—" : a.atravessa || 1],
    a.raio ? ["ÁREA DA NUVEM", a.raio + " px"] : ["ÁREA DA EXPLOSÃO", a.explode ? a.explode + " px" : "—"], ["ESPECIAL", a.especial || (a.quica ? "Quica nas bordas" : a.guiada ? "Persegue" : a.tempestade ? "Sem mirar" : a.orbita ? "Gira em volta" : "—")]
  ];
  caixaRedonda(36, 326, 288, 182, 12); ctx.fillStyle = "rgba(10,8,6,.40)"; ctx.fill(); ctx.strokeStyle = "rgba(242,227,198,.10)"; ctx.lineWidth = 1; ctx.stroke();   // atributos: um painel leve, linhas finas entre as fileiras (sem caixas pesadas)
  for (let r = 1; r < 5; r++) { ctx.fillStyle = "rgba(242,227,198,.07)"; ctx.fillRect(48, 350 + r * 34 - 13, 264, 1); }
  stats.forEach((v, k) => { const x = 52 + (k % 2) * 138, y = 350 + Math.floor(k / 2) * 34; ctx.textAlign = "left"; ctx.font = "bold 9px system-ui, sans-serif"; ctx.fillStyle = "#8c7f6e"; ctx.fillText(v[0], x, y); ctx.font = "bold 13px system-ui, sans-serif"; ctx.fillStyle = "#fff0d2"; ctx.fillText(String(v[1]), x, y + 15); });
  const livre = liberada(i), B = BOTAO_DETALHE;
  pressao("detalhe", B.x, B.y, B.w, B.h, livre);
  if (livre) { ctx.save(); ctx.shadowColor = corAlfa(cd, 0.5); ctx.shadowBlur = 8; pilula(B.x, B.y, B.w, B.h, corAlfa(cd, 0.16), cd, 1.3); ctx.restore(); }   // pílula na cor do dragão
  else pilula(B.x, B.y, B.w, B.h, "rgba(16,12,10,.45)", "rgba(242,227,198,.20)", 1);
  textoCentral(livre ? "SELECIONAR CARTA" : "🔒 BLOQUEADA · DESBLOQUEIA NO NÍVEL " + nivelDe(i), CX, B.y + 27, "bold 11px system-ui, sans-serif", livre ? "#fff0d2" : "#cbbfa9");
  ctx.restore();
}
