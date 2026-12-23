// Caçador de Dragão · atualização das armas especiais

// Efeitos que duram: chamada uma vez por quadro, logo depois de o dragão se mover
function armasNovas(dt) {
  if (lentoT > 0) lentoT -= dt;
  for (const p of partes) {                         // empurrão da Onda, gelo e veneno nas partes
    if (!p.viva) continue;
    if (p.geloT > 0) p.geloT -= dt;
    if (p.empT > 0) { p.empT -= dt; const k = Math.max(0, p.empT / 0.3); p.x += p.empDx * k; p.y += p.empDy * k; }
    if (p.ven) tickEfeitos(p, "ven", dt, "veneno");
    if (p.que && p.viva) tickEfeitos(p, "que", dt, "fogo");   // queimadura
  }
  for (const h of buracos) {                        // Buraco Negro: puxa as partes para o centro e, no fim, explode
    h.t += dt; h.tick -= dt;
    const prog = Math.min(1, h.t / h.dur), dispara = h.tick <= 0; if (dispara) h.tick = 0.35;
    for (const p of partes) {
      if (!p.viva) continue;
      const dx = h.x - p.x, dy = h.y - p.y;
      if (Math.abs(dx) > h.R || Math.abs(dy) > h.R) continue;
      const d = Math.hypot(dx, dy); if (d >= h.R) continue;
      const k = 0.95 * prog * (1 - (d / h.R) ** 2);   // quanto mais perto do centro e mais perto do fim, mais forte a puxada
      p.x += dx * k; p.y += dy * k;
      if (dispara) ferir(p, h.dano * 0.08, false, "buraco", h.dono);
    }
    if (h.t >= h.dur) { explodir(h.x, h.y, h.r, h.dano, "buraco", h.dono); if (h.eco) retardos.push({ x: h.x, y: h.y, r: h.r * 1.4, dano: h.dano * 0.7, t: 0.35, est: "buraco", dono: h.dono }); h.fim = true; }   // Horizonte de Eventos (Suprema): explode de novo
  }
  buracos = buracos.filter(h => !h.fim);
  for (const n of nuvens) {                         // Nuvem Tóxica: fere as partes que estão dentro dela
    n.t -= dt; n.tick -= dt;
    if (Math.random() < dt * 6) faisca(n.x + (Math.random() - 0.5) * n.r, n.y + (Math.random() - 0.5) * n.r, "#a8e04a", 1, 14, 0.8, 2);
    if (n.tick > 0) continue;
    n.tick = 0.4;
    for (const p of partes) if (p.viva && Math.hypot(p.x - n.x, p.y - n.y) < n.r + raio(p) * 0.5) {
      ferir(p, n.dano, false, "nuvem", n.dono);
      if (n.ven && p.viva) marcarEfeito(p, "ven", n.dono || "Nuvem Tóxica", 3, n.dano * 2.5);   // Pandemia (Suprema): a nuvem envenena
    }
  }
  nuvens = nuvens.filter(n => n.t > 0);
  for (const m of minas) {                          // Minas: armam em 0,4 s; explodem quando uma parte chega perto
    m.t += dt; if (m.t < 0.4) continue;
    for (const p of partes) {
      if (!p.viva || Math.abs(p.x - m.x) > 30 || Math.abs(p.y - m.y) > 30) continue;
      if (Math.hypot(p.x - m.x, p.y - m.y) < raio(p) + 10) {
        explodir(m.x, m.y, m.r, m.dano, "tinta", m.dono); m.boom = true;
        if (m.cacho > 0) for (let k = 0; k < m.cacho; k++) { const ag = k * 6.283 / m.cacho + Math.random() * 0.5; retardos.push({ x: m.x + Math.cos(ag) * m.r * 0.9, y: m.y + Math.sin(ag) * m.r * 0.9, r: m.r * 0.7, dano: m.dano * 0.55, dono: m.dono, t: 0.12 + k * 0.07 }); }   // Campo Devastador (Suprema): explosões em cacho ao redor
        if (m.queima) for (const q of partes) if (q.viva && Math.hypot(q.x - m.x, q.y - m.y) < m.r + raio(q)) marcarEfeito(q, "que", m.dono, MARCA_QUEIMA, m.dano * 0.4);   // Mina Incendiária
        break;
      }
    }
  }
  minas = minas.filter(m => !m.boom && m.t < m.vida);
  for (const e of retardos) { e.t -= dt; if (e.t <= 0) { explodir(e.x, e.y, e.r, e.dano, e.est || "tinta", e.dono); e.fim = true; } }   // explosões do cacho (com atraso)
  retardos = retardos.filter(e => !e.fim);
  for (const o of ondasChoque) {                    // Onda de Choque
    if (o.espera > 0) { o.espera -= dt; continue; }   // ondas extras do Cataclismo esperam a vez
    o.r += o.vel * dt;
    for (const p of partes) {
      if (!p.viva || o.acertou.has(p.i) || !dentroTela(p)) continue;
      const d = Math.hypot(p.x - CX, p.y - CY);
      if (Math.abs(d - o.r) >= raio(p) + 10) continue;
      o.acertou.add(p.i); ferir(p, o.dano, false, "onda", o.A);
      if (p.viva) { p.empT = 0.3; p.empDx = (p.x - CX) / (d || 1) * 18; p.empDy = (p.y - CY) / (d || 1) * 18; }
      if (!o.empurrou) { o.empurrou = true; cabeca = Math.max(CAB_MIN, cabeca - o.emp); }
    }
  }
  ondasChoque = ondasChoque.filter(o => o.r < 430);
  for (const f of fenixes) {                        // Fênix: espiral para fora + rastro de fogo
    if (f.t < f.dur) {
      f.t += dt; f.ang += Math.min(7, 300 / f.r) * dt; f.r += 66 * dt;
      f.x = CX + Math.cos(f.ang) * f.r; f.y = CY + Math.sin(f.ang) * f.r;
      f.acc -= dt; if (f.acc <= 0) { f.acc = 0.03; f.trilha.push({ x: f.x, y: f.y, t: f.tt || 1.5 }); }
    }
    if (f.t >= f.dur && !f.fimFeito) {              // fim do voo
      f.fimFeito = true;
      if (f.renasce) {
        explodir(f.x, f.y, 80, f.dano * 2.5, "fogo", f.dono); clarao("255,140,50", 0.25, 0.25); faisca(f.x, f.y, "#ffb52e", 30, 260, 0.8, 2.6);
        if (!f.filha) { fenixes.push({ t: 0, dur: f.dur * 0.7, ang: f.ang + Math.PI, r: 22, x: CX, y: CY, dano: f.dano * 1.2, dono: f.dono, trilha: [], acc: 0, renasce: true, filha: true, tt: 3 }); textoSup("RENASCE", "#ffb52e"); }
      }
    }
    for (const q of f.trilha) q.t -= dt;
    while (f.trilha.length && f.trilha[0].t <= 0) f.trilha.shift();
    for (const p of partes) {
      if (!p.viva || !dentroTela(p)) continue;
      if (f.t < f.dur && tempo >= (p.fenixEm || 0) && Math.hypot(p.x - f.x, p.y - f.y) < raio(p) + 10) { ferir(p, f.dano, false, "fogo", f.dono, "fênix"); p.fenixEm = tempo + 0.4; faisca(p.x, p.y, "#ff9a3d", 3, 90, 0.3, 1.8); continue; }
      if (tempo < (p.fogoEm || 0)) continue;
      for (const q of f.trilha) if (Math.abs(q.x - p.x) < raio(p) + 6 && Math.abs(q.y - p.y) < raio(p) + 6 && Math.hypot(q.x - p.x, q.y - p.y) < raio(p) + 6) { ferir(p, f.dano * 0.4, false, "fogo", f.dono, "rastro"); p.fogoEm = tempo + 0.3; break; }
    }
  }
  fenixes = fenixes.filter(f => f.t < f.dur || f.trilha.length);
  for (const o of pinceladas) {                     // Pincelada Divina: o dano vem de uma vez, quando o traço termina de aparecer
    o.t += dt;
    if (o.fica && o.feito && o.t > 0.9 && o.t < o.dur - 0.3) {   // tinta dourada que fica: fere de novo quem passa por baixo
      o.tk = (o.tk || 0) - dt;
      if (o.tk <= 0) { o.tk = 0.4; for (const p of partes) { if (!p.viva || !dentroTela(p)) continue; let m = Infinity; for (let k = 1; k < o.pts.length; k++) m = Math.min(m, distSeg(p.x, p.y, o.pts[k - 1].x, o.pts[k - 1].y, o.pts[k].x, o.pts[k].y)); if (m < o.larg / 2 + raio(p) * 0.6) ferir(p, o.dano * 0.3, false, "pincel", o.dono, "tinta dourada"); } }
    }
    if (o.feito || o.t < 0.18) continue;
    o.feito = true; tremor = Math.max(tremor, 4); let n = 0;
    for (const p of partes) {
      if (!p.viva || !dentroTela(p)) continue;
      let m = Infinity;
      for (let k = 1; k < o.pts.length; k++) m = Math.min(m, distSeg(p.x, p.y, o.pts[k - 1].x, o.pts[k - 1].y, o.pts[k].x, o.pts[k].y));
      if (m < o.larg / 2 + raio(p) * 0.6) { ferir(p, o.dano, false, "pincel", o.dono); if (n++ % 3 === 0) respingo(p.x, p.y); }
    }
  }
  pinceladas = pinceladas.filter(o => o.t < o.dur);
}
