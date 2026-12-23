// Caçador de Dragão · níveis das armas, Formas Supremas e melhorias
// Evolução de cada arma: aparece nos baús de melhoria, só para armas que você já tem.
// Formato antigo: um efeito só, que soma de novo a cada nível (as armas Míticas e Heróicas).
// Formato novo ("niveis"): uma lista com os 4 níveis (o 4º é a FORMA SUPREMA), cada um com nome, texto e efeitos próprios; os efeitos dos níveis já pegos se somam. Usado nas armas Básicas e Avançadas e nas 3 armas iniciais do herói (Tinta, Respingos e Traço).
// Efeitos possíveis: dano (+% do dano), cad (% mais rápido), n (tiros a mais), furos (partes furadas a mais), explode (+% do raio), crit (+ chance de crítico),
//   MARCAS: mVeneno / mGelo / mQueima (1 = os tiros aplicam essa marca na parte) e cVeneno / cGelo / cQueima (+% de dano contra partes com essa marca), critM (+ chance de crítico contra partes com qualquer marca),
//   ESPECIAIS: volta (+% de dano na volta do Bumerangue), recua (px que o dragão recua a cada parte furada), boom (explosão no 1º acerto, em fração do dano), geloArea (marca de gelo nas vizinhas),
//   contagio (o veneno salta para as vizinhas quando a parte morre), filhaDano (flechas filhas mais fortes).
//   FORMA SUPREMA (4º nível): larg (+tamanho do tiro), critBoom (crítico explode), nova (a cada N disparos, círculo de adagas), quica (tiro rebate nas bordas), ciclos (viagens extras do Bumerangue),
//   venenoDps (+% de veneno), peste (parte envenenada que morre solta nuvem tóxica), colosso (a cada N disparos, tiro gigante), boomTodos/boomR (explosão em todo acerto e raio extra),
//   guia (tiro persegue), geloRaio (+vizinhas congeladas), estilhaco (parte congelada que morre explode), rec (filhas também se dividem), cacho (minas explodem em cacho),
//   respinga (cada acerto espirra N gotinhas), renova (o tiro que quica recupera os furos a cada rebatida).
const MAX_NIV_ARMA = 3;
const PIEDADE_EVO = 0;                              // depois de quantos baús de melhoria sem nenhuma evolução de arma o próximo é obrigado a trazer uma (0 = TODO baú de melhoria traz pelo menos uma evolução, se houver alguma disponível; null = desliga)
const PIEDADE = 2;                                  // depois de quantos baús de melhoria sem nenhuma clássica o próximo é obrigado a trazer uma
const EVO = {
  "Tinta": { niveis: [
    { nome: "Tinta Grossa", desc: "+30% de dano e atira 10% mais rápido.", dano: 0.3, cad: 0.1 },
    { nome: "Tinta Corrosiva", desc: "A tinta envenena a parte e causa +15% de dano.", mVeneno: 1, dano: 0.15 },
    { nome: "Gota Gêmea", desc: "+1 gota por disparo, +10% de chance de crítico e +40% de dano em partes envenenadas.", n: 1, crit: 0.1, cVeneno: 0.4 },
    { nome: "Obra-Prima", desc: "+2 gotas, +50% de dano e atira 20% mais rápido. As gotas perseguem o dragão e todo acerto crítico explode em área.", n: 2, dano: 0.5, cad: 0.2, guia: 1, critBoom: 0.6 }
  ] },
  "Respingos": { niveis: [
    { nome: "Mais Tinta", desc: "+1 gota por disparo e +20% de dano.", n: 1, dano: 0.2 },
    { nome: "Respingo Ardente", desc: "As gotas incendeiam a parte (queimadura) e causam +20% de dano.", mQueima: 1, dano: 0.2 },
    { nome: "Chuva de Tinta", desc: "+2 gotas, atira 15% mais rápido e +50% de dano em partes queimando.", n: 2, cad: 0.15, cQueima: 0.5 },
    { nome: "Dilúvio de Tinta", desc: "+3 gotas, +40% de dano e atira 15% mais rápido. Toda gota que acerta espirra 2 gotinhas em volta.", n: 3, dano: 0.4, cad: 0.15, respinga: 2 }
  ] },
  "Traço": { niveis: [
    { nome: "Pincelada Larga", desc: "+50% de dano e fura +1 parte.", dano: 0.5, furos: 1 },
    { nome: "Traço Gélido", desc: "Marca a parte com gelo, causa +20% de dano e atira 15% mais rápido.", mGelo: 1, dano: 0.2, cad: 0.15 },
    { nome: "Traço Gêmeo", desc: "Atira +1 traço, +25% de chance de crítico e +50% de dano em partes congeladas.", n: 1, crit: 0.25, cGelo: 0.5 },
    { nome: "Traço Eterno", desc: "Traço GIGANTE: +60% de dano e fura +3 partes. Ele rebate nas bordas da tela por 2 segundos, cortando o dragão de novo a cada volta, e todo acerto crítico explode.", dano: 0.6, furos: 3, larg: 4, quica: 1, renova: 1, critBoom: 0.6 }
  ] },
  // Armas do Espírito da Rainha do Sol: VERSÃO INICIAL das evoluções (usam efeitos que já existem). A Forma Suprema de cada uma ainda vai ganhar um efeito próprio.
  "Centelha Solar": { niveis: [
    { nome: "Luz Concentrada", desc: "+30% de dano e atira 10% mais rápido.", dano: 0.3, cad: 0.1 },
    { nome: "Brasa Viva", desc: "+20% de dano e +40% de dano em partes queimando.", dano: 0.2, cQueima: 0.4 },
    { nome: "Centelha Gêmea", desc: "+1 centelha por disparo, +10% de chance de crítico e +30% de dano em partes queimando.", n: 1, crit: 0.1, cQueima: 0.3 },
    { nome: "Sol do Meio-Dia", desc: "+2 centelhas, +50% de dano e atira 20% mais rápido. As centelhas perseguem o dragão e todo acerto crítico explode em área.", n: 2, dano: 0.5, cad: 0.2, guia: 1, critBoom: 0.6 }
  ] },
  "Fagulhas": { niveis: [
    { nome: "Mais Brasas", desc: "+1 fagulha por disparo e +20% de dano.", n: 1, dano: 0.2 },
    { nome: "Brasa Voraz", desc: "A queimadura fica mais forte e as fagulhas causam +20% de dano.", mQueima: 1, dano: 0.2 },
    { nome: "Chuva de Fagulhas", desc: "+2 fagulhas, atira 15% mais rápido e +50% de dano em partes queimando.", n: 2, cad: 0.15, cQueima: 0.5 },
    { nome: "Tempestade Solar", desc: "+3 fagulhas, +40% de dano e atira 15% mais rápido. Toda fagulha que acerta espirra 2 fagulhinhas em volta.", n: 3, dano: 0.4, cad: 0.15, respinga: 2 }
  ] },
  "Corona": { niveis: [
    { nome: "Corona Larga", desc: "+50% de dano e fura +1 parte.", dano: 0.5, furos: 1 },
    { nome: "Corona Ardente", desc: "A queimadura fica mais forte, +20% de dano e atira 15% mais rápido.", mQueima: 1, dano: 0.2, cad: 0.15 },
    { nome: "Corona Gêmea", desc: "Atira +1 disco, +25% de chance de crítico e +50% de dano em partes queimando.", n: 1, crit: 0.25, cQueima: 0.5 },
    { nome: "Eclipse Total", desc: "Disco GIGANTE: +60% de dano e fura +3 partes. Ele rebate nas bordas da tela por 2 segundos, cortando o dragão de novo a cada volta, e todo acerto crítico explode.", dano: 0.6, furos: 3, larg: 4, quica: 1, renova: 1, critBoom: 0.6 }
  ] },
  "Machado de Arremesso": { niveis: [
    { nome: "Gume Pesado", desc: "+50% de dano e fura +1 parte.", dano: 0.5, furos: 1 },
    { nome: "Golpe Cruel", desc: "+25% de chance de crítico e +60% de dano em partes congeladas ou envenenadas.", crit: 0.25, cGelo: 0.6, cVeneno: 0.6 },
    { nome: "Machado Gêmeo", desc: "Arremessa +1 machado por vez e causa +20% de dano.", n: 1, dano: 0.2 },
    { nome: "Machado do Carrasco", desc: "Machado GIGANTE: +80% de dano e fura +3 partes. Todo acerto crítico explode em área.", dano: 0.8, furos: 3, larg: 5, critBoom: 0.8 }
  ] },
  "Adagas Rápidas": { niveis: [
    { nome: "Par de Adagas", desc: "+1 adaga por disparo e +10% de dano.", n: 1, dano: 0.1 },
    { nome: "Lâminas Envenenadas", desc: "As adagas envenenam a parte, causam +20% de dano e ganham +15% de chance de crítico.", mVeneno: 1, dano: 0.2, crit: 0.15 },
    { nome: "Tempestade de Aço", desc: "+1 adaga e +25% de dano em partes envenenadas.", n: 1, cVeneno: 0.25 },
    { nome: "Mil Lâminas", desc: "+2 adagas, atira 20% mais rápido e +40% de dano. A cada 12 disparos, uma explosão de 20 adagas em círculo.", n: 2, cad: 0.2, dano: 0.4, nova: 12 }
  ] },
  "Funda de Pedras": { niveis: [
    { nome: "Pedras Maiores", desc: "+2 pedras por tiro e +25% de dano.", n: 2, dano: 0.25 },
    { nome: "Pedras Ardentes", desc: "As pedras incendeiam a parte (queimadura) e causam +20% de dano.", mQueima: 1, dano: 0.2 },
    { nome: "Chuva de Pedras", desc: "+3 pedras, 15% mais rápida e +50% de dano em partes queimando.", n: 3, cad: 0.15, cQueima: 0.5 },
    { nome: "Avalanche", desc: "+3 pedras, +40% de dano e fura +2 partes. As pedras quicam nas bordas da tela por 2 segundos.", n: 3, dano: 0.4, furos: 2, quica: 1 }
  ] },
  "Lança de Caça": { niveis: [
    { nome: "Ponta de Aço", desc: "+60% de dano e fura +2 partes.", dano: 0.6, furos: 2 },
    { nome: "Arremesso Brutal", desc: "Cada parte furada empurra o dragão 5 px para trás. Atira 25% mais rápido.", recua: 5, cad: 0.25 },
    { nome: "Lança Real", desc: "Fura +6 partes e causa +80% de dano.", furos: 6, dano: 0.8 },
    { nome: "Lança Celeste", desc: "+30% de dano. Todo 4º arremesso é um COLOSSO: lança gigante com 4x o dano, que fura o dragão inteiro.", dano: 0.3, colosso: 4 }
  ] },
  "Balista": { niveis: [
    { nome: "Virote Pesado", desc: "+40% de dano e fura +2 partes.", dano: 0.4, furos: 2 },
    { nome: "Virote Explosivo", desc: "Ao acertar a primeira parte, explode em área com 40% do dano do tiro.", boom: 0.4 },
    { nome: "Balista de Cerco", desc: "Atira 25% mais rápido e causa +40% de dano.", cad: 0.25, dano: 0.4 },
    { nome: "Balista Demolidora", desc: "+30% de dano e fura +1 parte. O virote explode em CADA parte que fura, com explosão 50% maior.", dano: 0.3, furos: 1, boomTodos: 1, boomR: 0.5, boom: 0.3 }
  ] },
  "Besta Repetidora": { niveis: [
    { nome: "Gatilho Rápido", desc: "Atira 15% mais rápido e +20% de dano.", cad: 0.15, dano: 0.2 },
    { nome: "Virotes Duplos", desc: "Dispara +1 virote por rajada.", n: 1 },
    { nome: "Mira Mortal", desc: "+20% de dano, 10% mais rápida e +40% de chance de crítico em partes marcadas (gelo, veneno ou queimadura).", dano: 0.2, cad: 0.1, critM: 0.4 },
    { nome: "Besta Fantasma", desc: "+2 virotes por rajada, atira 20% mais rápido e +30% de dano. Os virotes perseguem as partes do dragão.", n: 2, cad: 0.2, dano: 0.3, guia: 1 }
  ] },
  "Cajado de Fogo": { niveis: [
    { nome: "Chama Intensa", desc: "Explosão 30% maior e +25% de dano.", explode: 0.3, dano: 0.25 },
    { nome: "Conjuração Rápida", desc: "Atira 20% mais rápido e +20% de dano.", cad: 0.2, dano: 0.2 },
    { nome: "Orbes Duplos", desc: "Dispara +1 bola de fogo por vez e explosão 25% maior.", n: 1, explode: 0.25 },
    { nome: "Combustão", desc: "+30% de dano e conjura 15% mais rápido.", dano: 0.3, cad: 0.15 },
    { nome: "Meteoro Infernal", desc: "+1 bola de fogo, +50% de dano e explosão 40% maior. A explosão incendeia as partes e solta 4 explosões menores em volta.", n: 1, dano: 0.5, explode: 0.4, incendeia: 1, cacho: 4 }
  ] },
  "Sopro de Dragão": { niveis: [
    { nome: "Sopro Largo", desc: "+1 chama por sopro.", n: 1 },
    { nome: "Sopro Ardente", desc: "+1 chama por sopro.", n: 1 },
    { nome: "Sopro Infernal", desc: "+1 chama por sopro.", n: 1 },
    { nome: "Chama Viva", desc: "+100% de dano e fura +1 parte.", dano: 1.0, furos: 1 },
    { nome: "Fogo Eterno", desc: "As chamas incendeiam a parte (queimadura), atira 20% mais rápido e +50% de dano em partes queimando.", mQueima: 1, cad: 0.2, cQueima: 0.5 },
    { nome: "Hálito do Dragão Ancião", desc: "+4 chamas por sopro, +150% de dano, atira 25% mais rápido e fura +3 partes. A cada 4 sopros, uma BAFORADA solta 36 chamas em todas as direções.", n: 4, dano: 1.5, cad: 0.25, furos: 3, cQueima: 0.5, baforada: 4 }
  ] },
  "Corrente de Raios": { niveis: [
    { nome: "Alta Voltagem", desc: "+35% de dano e fura +4 partes.", dano: 0.35, furos: 4 },
    { nome: "Sobrecarga", desc: "Atira 20% mais rápido e +20% de chance de crítico.", cad: 0.2, crit: 0.2 },
    { nome: "Relâmpago Bifurcado", desc: "Dispara +1 raio por vez e +50% de dano em partes marcadas.", n: 1, cGelo: 0.5, cVeneno: 0.5, cQueima: 0.5 },
    { nome: "Condutor Perfeito", desc: "+30% de dano, +10% de chance de crítico e fura +3 partes.", dano: 0.3, crit: 0.1, furos: 3 },
    { nome: "Tempestade Eterna", desc: "+1 raio, +50% de dano e fura +6 partes. Os raios rebatem nas bordas da tela e todo acerto crítico explode.", n: 1, dano: 0.5, furos: 6, quica: 1, critBoom: 0.6 }
  ] },
  "Dez Anéis": { niveis: [
    { nome: "Anéis Afiados", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Anéis Reluzentes", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Anéis Sagrados", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Anéis Gêmeos", desc: "+2 anéis e +40% de dano.", aneis: 2, dano: 0.4 },
    { nome: "Órbita Ampliada", desc: "+2 anéis, +50% de dano, giram 30% mais rápido no corte e a órbita fica 25% maior.", aneis: 2, dano: 0.5, toque: 0.3, raioAneis: 0.25 },
    { nome: "Coroa de Anéis", desc: "+4 anéis, +150% de dano e cortes 60% mais rápidos. Um 2º círculo de 10 anéis gira ao contrário, bem longe do herói, e a cada 4,5 s um PULSO SOLAR varre a tela inteira com 3x o dano.", aneis: 4, dano: 1.5, toque: 0.6, raioAneis: 0.2, larg: 1, coroa: 1 }
  ] },
  "Lâmina Sagrada": { niveis: [
    { nome: "Lâmina Longa", desc: "Fura +3 partes.", furos: 3 },
    { nome: "Lâmina Radiante", desc: "Fura +3 partes.", furos: 3 },
    { nome: "Lâmina Divina", desc: "Fura +3 partes.", furos: 3 },
    { nome: "Fio Celestial", desc: "+40% de dano e atira 15% mais rápido.", dano: 0.4, cad: 0.15 },
    { nome: "Lâmina Gêmea", desc: "Atira +1 lâmina, +30% de dano e +10% de chance de crítico.", n: 1, dano: 0.3, crit: 0.1 },
    { nome: "Lâmina Eterna", desc: "+1 lâmina, +80% de dano e fura +6 partes. A onda rebate nas bordas por 2 segundos e todo crítico explode. A cada 3 disparos sai a LÂMINA COLOSSO: 4x o dano, fura o dragão inteiro e também rebate nas bordas.", n: 1, dano: 0.8, furos: 6, larg: 4, quica: 1, renova: 1, critBoom: 0.8, colosso: 3 }
  ] },
  "Chuva de Meteoros": { niveis: [
    { nome: "Mais Rochas", desc: "+1 meteoro.", n: 1 },
    { nome: "Chuva Pesada", desc: "+1 meteoro.", n: 1 },
    { nome: "Dilúvio de Fogo", desc: "+1 meteoro.", n: 1 },
    { nome: "Impacto Maior", desc: "Explosão 30% maior e +40% de dano.", explode: 0.3, dano: 0.4 },
    { nome: "Meteoros Ardentes", desc: "A explosão incendeia as partes (queimadura) e atira 15% mais rápido.", incendeia: 1, cad: 0.15 },
    { nome: "Apocalipse de Fogo", desc: "+2 meteoros, +80% de dano, atira 20% mais rápido e explosão 50% maior. Cada explosão solta 5 explosões menores. A cada 3 chuvas cai o METEORO REI: 3x o dano, explosão enorme e a tela treme.", n: 2, dano: 0.8, cad: 0.2, explode: 0.5, cacho: 5, rei: 3 }
  ] },
  "Chakram de Hélios": { niveis: [
    { nome: "Borda Incandescente", desc: "Acerta +4 partes e incendeia os alvos (queimadura).", furos: 4, mQueima: 1 },
    { nome: "Órbita Solar", desc: "+35% de dano e atira 20% mais rápido.", dano: 0.35, cad: 0.2 },
    { nome: "Discos Gêmeos", desc: "Arremessa +1 chakram por vez e +50% de dano em partes queimando.", n: 1, cQueima: 0.5 },
    { nome: "Fio Solar", desc: "+30% de dano, atira 15% mais rápido e acerta +4 partes.", dano: 0.3, cad: 0.15, furos: 4 },
    { nome: "Eclipse de Hélios", desc: "+1 chakram, +50% de dano e atira 15% mais rápido. A cada 3 arremessos sai um chakram COLOSSO, com 4x o dano, que fura o dragão inteiro.", n: 1, dano: 0.5, cad: 0.15, larg: 3, colosso: 3 }
  ] },
  "Espíritos Caçadores": { niveis: [
    { nome: "Almas Gélidas", desc: "Os espíritos marcam o alvo com gelo e causam +25% de dano.", mGelo: 1, dano: 0.25 },
    { nome: "Enxame Espiritual", desc: "+1 espírito por invocação e atira 15% mais rápido.", n: 1, cad: 0.15 },
    { nome: "Fúria Espectral", desc: "+1 espírito, +30% de dano e +50% de dano em partes congeladas.", n: 1, dano: 0.3, cGelo: 0.5 },
    { nome: "Pacto Espectral", desc: "+30% de dano, +10% de chance de crítico e fura +1 parte.", dano: 0.3, crit: 0.1, furos: 1 },
    { nome: "Legião Espectral", desc: "+2 espíritos, +40% de dano e fura +2 partes. Cada acerto congela as partes vizinhas, e parte congelada que morre se estilhaça em explosão.", n: 2, dano: 0.4, furos: 2, almas: 1, geloRaio: 1 }
  ] },
  "Ira de Zeus": { niveis: [
    { nome: "Trovoada Forte", desc: "+1 raio por trovoada.", n: 1 },
    { nome: "Tormenta Divina", desc: "+1 raio por trovoada.", n: 1 },
    { nome: "Fúria do Olimpo", desc: "+1 raio por trovoada.", n: 1 },
    { nome: "Raio Veloz", desc: "+40% de dano e trovoadas 15% mais rápidas.", dano: 0.4, cad: 0.15 },
    { nome: "Eletrocussão", desc: "+1 raio por trovoada e +40% de dano.", n: 1, dano: 0.4 },
    { nome: "Julgamento de Zeus", desc: "+4 raios por trovoada, +100% de dano e trovoadas 25% mais rápidas. Cada raio salta para mais 3 partes. A cada 4 trovoadas vem o JULGAMENTO: um clarão divino fere todas as partes da tela.", n: 4, dano: 1.0, cad: 0.25, cadeia: 3, julga: 4 }
  ] },
  "Bumerangue": { niveis: [
    { nome: "Bumerangue Pesado", desc: "+50% de dano e fura +1 parte em cada viagem.", dano: 0.5, furos: 1 },
    { nome: "Bumerangue Gélido", desc: "Marca a parte com gelo e atira +1 bumerangue.", mGelo: 1, n: 1 },
    { nome: "Retorno Cortante", desc: "Na volta causa +100% de dano. Atira 20% mais rápido.", volta: 1, cad: 0.2 },
    { nome: "Tormenta de Bumerangues", desc: "+1 bumerangue e +60% de dano. Atravessa tudo e faz 3 viagens de ida e volta antes de sumir.", n: 1, dano: 0.6, ciclos: 2 }
  ] },
  "Dardos Venenosos": { niveis: [
    { nome: "Veneno Forte", desc: "O veneno dura 50% mais e os dardos causam +50% de dano.", venenoDur: 0.5, dano: 0.5 },
    { nome: "Peçonha Letal", desc: "+1 dardo por disparo e +70% de dano em partes já envenenadas.", n: 1, cVeneno: 0.7 },
    { nome: "Epidemia", desc: "Quando uma parte envenenada morre, o veneno salta para as vizinhas. Atira 20% mais rápido.", contagio: 1, cad: 0.2 },
    { nome: "Praga Negra", desc: "+2 dardos e +40% de dano. O veneno dura o dobro e fere mais. Parte envenenada que morre solta uma nuvem tóxica.", n: 2, dano: 0.4, venenoDur: 1, venenoDps: 1, peste: 1 }
  ] },
  "Lança de Gelo": { niveis: [
    { nome: "Gelo Profundo", desc: "A lentidão dura 50% mais e causa +40% de dano.", gelo: 0.5, dano: 0.4 },
    { nome: "Estilhaçar", desc: "+60% de dano em partes congeladas e fura +2 partes.", cGelo: 0.6, furos: 2 },
    { nome: "Nevasca", desc: "Congela também as partes vizinhas do acerto e atira +1 lança em leque.", geloArea: 1, n: 1 },
    { nome: "Era Glacial", desc: "+1 lança, +40% de dano, congela mais partes e a lentidão dura o dobro. Parte congelada que morre se estilhaça em cadeia.", n: 1, dano: 0.4, gelo: 1, geloRaio: 2, estilhaco: 1 }
  ] },
  "Flecha Dividida": { niveis: [
    { nome: "Aljava Cheia", desc: "Ao dividir, vira +2 flechas. +30% de dano.", filhas: 2, dano: 0.3 },
    { nome: "Flechas Afiadas", desc: "As flechas filhas causam +25% do dano da principal. Atira 20% mais rápido.", filhaDano: 0.25, cad: 0.2 },
    { nome: "Chuva de Flechas", desc: "Ao dividir, +2 flechas. Todas causam +50% de dano em partes marcadas (gelo, veneno ou queimadura).", filhas: 2, cGelo: 0.5, cVeneno: 0.5, cQueima: 0.5 },
    { nome: "Chuva Infinita", desc: "+30% de dano e atira 15% mais rápido. As flechas filhas também se dividem, em +3 flechas cada.", dano: 0.3, cad: 0.15, rec: 1 }
  ] },
  "Minas de Tinta": { niveis: [
    { nome: "Minas Maiores", desc: "Explosão 40% maior e +40% de dano.", explode: 0.4, dano: 0.4 },
    { nome: "Campo Minado", desc: "+2 minas por vez e planta 25% mais rápido.", n: 2, cad: 0.25 },
    { nome: "Mina Incendiária", desc: "A explosão incendeia as partes atingidas (queimadura) e causa +30% de dano.", mQueima: 1, dano: 0.3 },
    { nome: "Campo Devastador", desc: "+2 minas, +40% de dano e explosão 30% maior. Cada mina explode em cacho: 5 explosões ao redor.", n: 2, dano: 0.4, explode: 0.3, cacho: 5 }
  ] },
  "Buraco Negro": { niveis: [
    { nome: "Gravidade Densa", desc: "Explosão 30% maior e +30% de dano.", area: 0.3, dano: 0.3 },
    { nome: "Colapso Rápido", desc: "Conjura 20% mais rápido e +25% de dano.", cad: 0.2, dano: 0.25 },
    { nome: "Singularidade Dupla", desc: "Lança +1 buraco negro por vez e explosão 25% maior.", n: 1, area: 0.25 },
    { nome: "Massa Crítica", desc: "Explosão 20% maior, +30% de dano e conjura 15% mais rápido.", area: 0.2, dano: 0.3, cad: 0.15 },
    { nome: "Horizonte de Eventos", desc: "+1 buraco, +50% de dano, explosão 35% maior e puxada 50% mais forte. Até 5 buracos ao mesmo tempo, e cada um explode de novo logo depois.", n: 1, dano: 0.5, area: 0.35, puxa: 0.5, eco: 1 }
  ] },
  "Nuvem Tóxica": { niveis: [
    { nome: "Névoa Densa", desc: "Nuvem 35% maior e +30% de dano contínuo.", area: 0.35, dano: 0.3 },
    { nome: "Vapores Corrosivos", desc: "Lança 20% mais rápido e +35% de dano contínuo.", cad: 0.2, dano: 0.35 },
    { nome: "Fumaça Dupla", desc: "Lança +1 nuvem tóxica por vez e nuvem 25% maior.", n: 1, area: 0.25 },
    { nome: "Esporos Letais", desc: "Nuvem 25% maior, +30% de dano contínuo e lança 15% mais rápido.", area: 0.25, dano: 0.3, cad: 0.15 },
    { nome: "Pandemia", desc: "+1 nuvem, +40% de dano e atira 20% mais rápido. A nuvem envenena as partes, o veneno salta para as vizinhas e parte envenenada que morre solta outra nuvem.", n: 1, dano: 0.4, cad: 0.2, toxina: 1, contagio: 1, peste: 1 }
  ] },
  "Raio Solar": { niveis: [
    { nome: "Feixe Concentrado", desc: "+35% de dano contínuo e feixe mais largo.", dano: 0.35, larg: 3 },
    { nome: "Calor Abrasador", desc: "O feixe incendeia as partes atingidas (queimadura) e causa +25% de dano.", mQueima: 1, dano: 0.25 },
    { nome: "Sol Ardente", desc: "Queima 20% mais rápido e +50% de dano em partes queimando.", cad: 0.2, cQueima: 0.5 },
    { nome: "Núcleo Estelar", desc: "+30% de dano, feixe mais largo e +30% de dano em partes queimando.", dano: 0.3, larg: 2, cQueima: 0.3 },
    { nome: "Coroa Solar", desc: "+50% de dano, feixe bem mais largo e queima 20% mais rápido. Dois feixes extras saem em leque ao lado do principal e todos causam +50% de dano em partes queimando.", dano: 0.5, larg: 4, cad: 0.2, feixes: 1, cQueima: 0.5 }
  ] },
  "Onda de Choque": { niveis: [
    { nome: "Onda Forte", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Onda Brutal", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Onda Sísmica", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Onda Veloz", desc: "+30% de dano e ondas 20% mais rápidas.", dano: 0.3, cad: 0.2 },
    { nome: "Abalo Sísmico", desc: "+50% de dano e ondas 15% mais rápidas.", dano: 0.5, cad: 0.15 },
    { nome: "Cataclismo", desc: "+120% de dano e ondas 30% mais rápidas. Cada disparo solta 3 ondas em sequência (a última é maior e causa 1,5x o dano) e o dragão recua o dobro.", dano: 1.2, cad: 0.3, ondas: 2, empurra: 1 }
  ] },
  "Fênix": { niveis: [
    { nome: "Fênix Gêmea", desc: "+1 fênix (voa no sentido oposto).", n: 1 },
    { nome: "Bando de Fênix", desc: "+1 fênix (voa no sentido oposto).", n: 1 },
    { nome: "Revoada", desc: "+1 fênix (voa no sentido oposto).", n: 1 },
    { nome: "Chama Viva", desc: "+40% de dano e fênix 15% mais frequentes.", dano: 0.4, cad: 0.15 },
    { nome: "Brasa Eterna", desc: "+1 fênix e +40% de dano.", n: 1, dano: 0.4 },
    { nome: "Renascimento Eterno", desc: "+1 fênix, +100% de dano e fênix 30% mais frequentes. No fim do voo a fênix EXPLODE (2,5x o dano) e RENASCE uma vez. O rastro de fogo dura o dobro.", n: 1, dano: 1.0, cad: 0.3, renasce: 1 }
  ] },
  "Pincelada Divina": { niveis: [
    { nome: "Traço Dourado", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Traço Divino", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Traço Celestial", desc: "+30% de dano.", dano: 0.3 },
    { nome: "Traço Veloz", desc: "+30% de dano e pinceladas 20% mais rápidas.", dano: 0.3, cad: 0.2 },
    { nome: "Traço Sagrado", desc: "+50% de dano e pinceladas 15% mais rápidas.", dano: 0.5, cad: 0.15 },
    { nome: "Obra Divina", desc: "+120% de dano e pinceladas 30% mais rápidas. Cada pincelada vira um X, e a tinta dourada fica 3 segundos na tela ferindo tudo o que passa por ela.", dano: 1.2, cad: 0.3, cruz: 1, fica: 3 }
  ] }
};
// FORMA SUPREMA DAS HERÓICAS: cada Heróica (dourada) tem 6 níveis; o 6º (a Forma Suprema) só libera se, NESTA partida, você tiver uma das armas Básicas/Avançadas listadas abaixo.
// Sem a arma exigida, a carta da Suprema simplesmente não aparece nos baús de melhoria. Para testar outra ligação, é só trocar os nomes (têm que ser nomes exatos de ARMAS);
// pode listar mais de uma arma por heróica: basta ter UMA delas. Heróica que não estiver na lista libera a Suprema sem exigir nada.
const SUPREMA_EXIGE = {
  "Dez Anéis": ["Bumerangue"],
  "Lâmina Sagrada": ["Lança de Caça"],
  "Chuva de Meteoros": ["Funda de Pedras"],
  "Sopro de Dragão": ["Lança de Gelo"],
  "Ira de Zeus": ["Flecha Dividida"],
  "Onda de Choque": ["Minas de Tinta"],
  "Fênix": ["Dardos Venenosos"],
  "Pincelada Divina": ["Balista"]
};
const clarao = (rgb, a, t) => efeitos.push({ flash: true, rgb, a, t, t0: t, x: 0, y: 0, r: 0 });   // clarão de tela cheia que some (as Formas Supremas das Heróicas usam)
const textoSup = (txt, cor) => textos.push({ x: CX, y: 262, txt, t: 1.3, grande: true, crit: false, cor, tam: 18 });
const supremasBloqueadas = () => meus.map(i => ARMAS[i]).filter(A => SUPREMA_EXIGE[A.nome] && temSuprema(A) && (nivArma[A.nome] || 0) === maxNiv(A) - 1 && !supremaLiberada(A));   // Heróicas que já estão a 1 nível da Suprema mas ainda não têm a arma exigida
const avisoSup = (txt, sub, cor) => { textos.push({ x: CX, y: 210, txt, t: 2.6, grande: true, crit: false, cor, tam: 22 }); textos.push({ x: CX, y: 238, txt: sub, t: 2.6, grande: false, crit: false, cor: "#fff0b8", tam: 15 }); };
const supremaLiberada = A => { const req = SUPREMA_EXIGE[A.nome]; return !req || req.some(n => meus.some(i => ARMAS[i].nome === n)); };   // tem alguma das armas exigidas agora?
const evo = (A, k) => {                            // efeito total k da arma A
  const E = EVO[A.nome], n = nivArma[A.nome] || 0;
  if (!n) return 0;
  if (!E.niveis) return (E[k] || 0) * n;           // formato antigo: efeito por nível × nível atual
  let s = 0; for (let i = 0; i < n; i++) s += E.niveis[i][k] || 0;   // formato novo: soma os níveis já pegos
  return s;
};
const maxNiv = A => EVO[A.nome].niveis ? EVO[A.nome].niveis.length : MAX_NIV_ARMA;   // níveis de evolução da arma: 4 nas armas do herói, Básicas e Avançadas (o 4º é a Forma Suprema), 5 nas Míticas (o 5º é a Suprema) e 6 nas Heróicas (o 6º é a Suprema)
const temSuprema = A => !!(EVO[A.nome] && EVO[A.nome].niveis && EVO[A.nome].niveis.length >= 4);   // só quem tem 4 níveis tem Forma Suprema (Básicas, Avançadas, Heróicas, Míticas e as armas dos heróis)
const supDe = A => temSuprema(A) && (nivArma[A.nome] || 0) >= EVO[A.nome].niveis.length;   // a arma já está na Forma Suprema?
const cadEvo = A => EVO[A.nome].niveis ? Math.max(0.25, 1 - evo(A, "cad")) : Math.pow(1 - (EVO[A.nome].cad || 0), nivArma[A.nome] || 0);   // multiplicador do tempo entre tiros
// Melhorias: cada uma tem um nome, uma descrição e uma função que muda o estado do jogo
const MELHORIAS = [
  { nome: "Dano +20%", desc: "Vale para todas as armas", principal: true, f() { nivDano++; } },       // principal = as 4 melhorias clássicas: todo baú de melhoria traz pelo menos uma
  { nome: "Cadência +8,7%", desc: "Todas as armas atiram mais rápido", principal: true, f() { nivCad++; } },
  { nome: "Recuo +25%", desc: "Dragão recua mais a cada parte morta", principal: true, f() { recuo += 0.25; } },
  { nome: "Perfuração +1", desc: "Os tiros furam mais uma parte", principal: true, f() { furosExtra++; } },
  { nome: "Crítico +7%", desc: "Mais chance de acerto crítico", ok: () => CRIT + bonusCrit < 0.5, f() { bonusCrit += 0.07; } },   // ok = condição para a carta aparecer
  { nome: "Dano crítico +25%", desc: "Os críticos causam mais dano", f() { bonusDanoCrit += 0.25; } },
  { get nome() { return habNome() + " +1 uso"; }, desc: "Mais uma carga da habilidade", f() { cargas++; } },   // nome e texto acompanham a habilidade do herói
  { get nome() { return ehSol() ? "Brilho +1 s" : "Tinta +1 s"; }, get desc() { return ehSol() ? "O Esplendor ofusca o dragão por mais tempo" : "A Pincelada prende o dragão por mais tempo"; }, f() { congelaExtra++; } }
];
