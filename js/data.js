/* Arena das Lendas: dados (tipos, golpes, habilidades, lendas) */
(function (root) {
  const TYPES = {
    Mata:     { c: '#3f9b3a', n: 'Mata' },
    Fogo:     { c: '#e8521e', n: 'Fogo' },
    Rio:      { c: '#2f7fd6', n: 'Rio' },
    Vento:    { c: '#4fb3b8', n: 'Vento' },
    Terra:    { c: '#a8702f', n: 'Terra' },
    Fera:     { c: '#c0392b', n: 'Fera' },
    Noite:    { c: '#4a3d78', n: 'Noite' },
    Assombro: { c: '#7d5aa6', n: 'Assombro' },
    Encanto:  { c: '#d9539c', n: 'Encanto' },
    Neutro:   { c: '#8f8a7e', n: 'Neutro' }
  };

  // atacante -> defensor (padrão 1)
  const CHART = {
    Mata:     { Rio: 2, Terra: 2, Fogo: .5, Mata: .5, Vento: .5 },
    Fogo:     { Mata: 2, Noite: 2, Rio: .5, Terra: .5, Fogo: .5 },
    Rio:      { Fogo: 2, Terra: 2, Rio: .5, Mata: .5 },
    Vento:    { Mata: 2, Fera: 2, Terra: .5, Vento: .5 },
    Terra:    { Fogo: 2, Encanto: 2, Mata: .5, Vento: 0 },
    Fera:     { Noite: 2, Terra: 2, Assombro: 0, Encanto: .5, Vento: .5 },
    Noite:    { Assombro: 2, Encanto: 2, Fera: .5, Noite: .5 },
    Assombro: { Fera: 2, Assombro: 2, Vento: 2, Noite: .5 },
    Encanto:  { Fera: 2, Assombro: 2, Fogo: .5, Terra: .5 },
    Neutro:   { Assombro: 0, Terra: .5 }
  };
  function eff(atk, defTypes) {
    let m = 1;
    for (const d of defTypes) { const v = (CHART[atk] || {})[d]; if (v !== undefined) m *= v; }
    return m;
  }

  // c: f = físico, m = mágico, s = status. a: precisão (0 = nunca erra). pr: prioridade.
  const MOVES = {
    // Neutro
    pancada:      { n: 'Pancada', t: 'Neutro', c: 'f', p: 40, a: 100, pp: 35, d: 'Um tapão honesto.' },
    rapida:       { n: 'Investida Rápida', t: 'Neutro', c: 'f', p: 40, a: 100, pp: 30, pr: 1, d: 'Sempre ataca primeiro.' },
    grito:        { n: 'Grito de Guerra', t: 'Neutro', c: 's', a: 0, pp: 20, self: { atk: 2 }, d: 'Aumenta muito o Ataque.' },
    descansar:    { n: 'Descansar', t: 'Neutro', c: 's', a: 0, pp: 10, rest: true, d: 'Recupera toda a vida e dorme 2 turnos.' },
    protecao:     { n: 'Proteção', t: 'Neutro', c: 's', a: 0, pp: 10, pr: 4, protect: true, d: 'Bloqueia golpes neste turno. Falha se repetido.' },
    esperneio:    { n: 'Esperneio', t: 'Neutro', c: 'f', p: 50, a: 0, pp: 1, recoilMax: .25, typeless: true, d: 'Usado quando acaba tudo. Machuca quem usa.' },
    // Mata
    cipo:         { n: 'Chicote de Cipó', t: 'Mata', c: 'f', p: 50, a: 100, pp: 25, d: 'Chicoteia com cipós.' },
    navalha:      { n: 'Folha Navalha', t: 'Mata', c: 'm', p: 70, a: 95, pp: 20, crit: true, d: 'Acerta crítico com facilidade.' },
    furia:        { n: 'Fúria da Floresta', t: 'Mata', c: 'm', p: 110, a: 85, pp: 5, d: 'A mata inteira ataca.' },
    raizes:       { n: 'Raízes', t: 'Mata', c: 's', a: 0, pp: 10, heal: .5, d: 'Recupera metade da vida.' },
    espinhos:     { n: 'Espinhos da Mata', t: 'Mata', c: 's', a: 0, pp: 15, hazard: true, d: 'Quem entrar do lado inimigo perde 1/8 da vida.' },
    esporos:      { n: 'Esporos', t: 'Mata', c: 's', a: 75, pp: 15, st: 'slp', d: 'Faz o alvo dormir.' },
    seiva:        { n: 'Seiva Venenosa', t: 'Mata', c: 's', a: 90, pp: 20, st: 'psn', d: 'Envenena o alvo.' },
    // Fogo
    brasa:        { n: 'Brasa', t: 'Fogo', c: 'm', p: 40, a: 100, pp: 25, sec: { st: 'brn', ch: 10 }, d: '10% de queimar.' },
    chamaAzul:    { n: 'Chama Azul', t: 'Fogo', c: 'm', p: 90, a: 100, pp: 15, sec: { st: 'brn', ch: 10 }, d: 'Fogo fantasma. 10% de queimar.' },
    coiceFogo:    { n: 'Coice Flamejante', t: 'Fogo', c: 'f', p: 85, a: 95, pp: 15, sec: { st: 'brn', ch: 20 }, d: '20% de queimar.' },
    fatuo:        { n: 'Fogo-fátuo', t: 'Fogo', c: 's', a: 85, pp: 15, st: 'brn', d: 'Queima o alvo.' },
    solArdente:   { n: 'Sol Ardente', t: 'Fogo', c: 's', a: 0, pp: 5, field: 'sol', d: 'Sol forte por 5 turnos: Fogo mais forte, Rio mais fraco.' },
    explosaoFogo: { n: 'Explosão de Fogo', t: 'Fogo', c: 'm', p: 120, a: 90, pp: 5, recoil: 1 / 3, d: 'Muito forte, mas machuca quem usa.' },
    // Rio
    jato:         { n: "Jato d'Água", t: 'Rio', c: 'm', p: 40, a: 100, pp: 25, pr: 1, d: 'Sempre ataca primeiro.' },
    correnteza:   { n: 'Correnteza', t: 'Rio', c: 'f', p: 80, a: 100, pp: 15, d: 'Arrasta com a força do rio.' },
    onda:         { n: 'Onda', t: 'Rio', c: 'm', p: 90, a: 100, pp: 15, d: 'Uma onda enorme.' },
    pororoca:     { n: 'Pororoca', t: 'Rio', c: 'm', p: 110, a: 80, pp: 5, d: 'A onda que sobe o rio.' },
    chuva:        { n: 'Chuva', t: 'Rio', c: 's', a: 0, pp: 5, field: 'chuva', d: 'Chuva por 5 turnos: Rio mais forte, Fogo mais fraco.' },
    cantoIara:    { n: 'Canto da Iara', t: 'Rio', c: 's', a: 80, pp: 10, st: 'slp', d: 'Um canto que faz dormir.' },
    // Vento
    rajada:       { n: 'Rajada', t: 'Vento', c: 'm', p: 40, a: 100, pp: 30, d: 'Um sopro forte.' },
    redemoinho:   { n: 'Redemoinho', t: 'Vento', c: 'm', p: 80, a: 100, pp: 15, sec: { conf: true, ch: 20 }, d: '20% de deixar confuso.' },
    vendaval:     { n: 'Vendaval', t: 'Vento', c: 'm', p: 110, a: 75, pp: 5, d: 'Ventania arrasadora.' },
    rasante:      { n: 'Voo Rasante', t: 'Vento', c: 'f', p: 75, a: 95, pp: 15, crit: true, d: 'Acerta crítico com facilidade.' },
    assobio:      { n: 'Assobio Agudo', t: 'Vento', c: 's', a: 100, pp: 20, foe: { atk: -1, mag: -1 }, d: 'Diminui Ataque e Magia do alvo.' },
    brisa:        { n: 'Brisa Calma', t: 'Vento', c: 's', a: 0, pp: 20, self: { spe: 2 }, d: 'Aumenta muito a Velocidade.' },
    // Terra
    pisao:        { n: 'Pisão', t: 'Terra', c: 'f', p: 65, a: 100, pp: 20, sec: { flinch: true, ch: 30 }, d: '30% de assustar (perde a vez).' },
    terremoto:    { n: 'Terremoto', t: 'Terra', c: 'f', p: 100, a: 100, pp: 10, d: 'Treme tudo.' },
    avalanche:    { n: 'Avalanche de Pedras', t: 'Terra', c: 'f', p: 75, a: 90, pp: 10, sec: { flinch: true, ch: 30 }, d: '30% de assustar.' },
    muroBarro:    { n: 'Muro de Barro', t: 'Terra', c: 's', a: 0, pp: 15, self: { def: 2 }, d: 'Aumenta muito a Defesa.' },
    lamacal:      { n: 'Lamaçal', t: 'Terra', c: 'm', p: 55, a: 95, pp: 15, sec: { foe: { spe: -1 }, ch: 100 }, d: 'Diminui a Velocidade do alvo.' },
    // Fera
    garras:       { n: 'Garras', t: 'Fera', c: 'f', p: 70, a: 100, pp: 20, crit: true, d: 'Acerta crítico com facilidade.' },
    selvagem:     { n: 'Investida Selvagem', t: 'Fera', c: 'f', p: 120, a: 100, pp: 10, recoil: 1 / 3, d: 'Fortíssima, mas machuca quem usa.' },
    coice:        { n: 'Coice', t: 'Fera', c: 'f', p: 65, a: 100, pp: 25, d: 'Um coice certeiro.' },
    dupla:        { n: 'Pancada em Série', t: 'Fera', c: 'f', p: 25, a: 95, pp: 15, multi: [2, 5], d: 'Bate de 2 a 5 vezes.' },
    uivo:         { n: 'Uivo', t: 'Fera', c: 's', a: 0, pp: 20, self: { atk: 1, spe: 1 }, d: 'Aumenta Ataque e Velocidade.' },
    // Noite
    mordida:      { n: 'Mordida', t: 'Noite', c: 'f', p: 65, a: 100, pp: 25, sec: { flinch: true, ch: 30 }, d: '30% de assustar.' },
    sombra:       { n: 'Sombra Noturna', t: 'Noite', c: 'm', p: 80, a: 100, pp: 15, sec: { foe: { res: -1 }, ch: 20 }, d: '20% de baixar a Resistência.' },
    pesadelo:     { n: 'Pesadelo', t: 'Noite', c: 'm', p: 65, a: 100, pp: 15, vsSleep: true, d: 'Dobra de força se o alvo dormir.' },
    luaCheia:     { n: 'Lua Cheia', t: 'Noite', c: 's', a: 0, pp: 5, field: 'lua', d: 'Lua cheia por 5 turnos: Noite mais forte.' },
    // Assombro
    susto:        { n: 'Susto', t: 'Assombro', c: 'f', p: 40, a: 100, pp: 10, pr: 3, firstTurn: true, sec: { flinch: true, ch: 100 }, d: 'Só funciona no primeiro turno em campo. Assusta sempre.' },
    bolaSombria:  { n: 'Bola Sombria', t: 'Assombro', c: 'm', p: 80, a: 100, pp: 15, sec: { foe: { res: -1 }, ch: 20 }, d: '20% de baixar a Resistência.' },
    lamento:      { n: 'Lamento', t: 'Assombro', c: 'm', p: 60, a: 100, pp: 15, sec: { conf: true, ch: 30 }, d: '30% de deixar confuso.' },
    arrepio:      { n: 'Arrepio', t: 'Assombro', c: 's', a: 90, pp: 15, conf: true, d: 'Deixa o alvo confuso.' },
    toqueGelado:  { n: 'Toque Gelado', t: 'Assombro', c: 'f', p: 70, a: 100, pp: 15, sec: { st: 'par', ch: 30 }, d: '30% de paralisar.' },
    pesoPeito:    { n: 'Peso no Peito', t: 'Assombro', c: 's', a: 80, pp: 10, st: 'slp', d: 'Senta no peito do alvo, que dorme.' },
    // Encanto
    brilho:       { n: 'Brilho Mágico', t: 'Encanto', c: 'm', p: 80, a: 100, pp: 15, d: 'Uma luz encantada.' },
    feitico:      { n: 'Feitiço', t: 'Encanto', c: 'm', p: 60, a: 100, pp: 20, sec: { foe: { mag: -1 }, ch: 30 }, d: '30% de baixar a Magia.' },
    caldeirao:    { n: 'Caldeirão', t: 'Encanto', c: 'm', p: 80, a: 100, pp: 10, sec: { st: 'rnd', ch: 30 }, d: '30% de queimar, envenenar ou paralisar.' },
    bencao:       { n: 'Bênção', t: 'Encanto', c: 's', a: 0, pp: 10, heal: .5, d: 'Recupera metade da vida.' },
    concentracao: { n: 'Concentração Mágica', t: 'Encanto', c: 's', a: 0, pp: 20, self: { mag: 2 }, d: 'Aumenta muito a Magia.' },
    sonifero:     { n: 'Sonífero', t: 'Encanto', c: 's', a: 75, pp: 15, st: 'slp', d: 'Faz o alvo dormir.' },
    tambor:       { n: 'Paralisia Mágica', t: 'Encanto', c: 's', a: 90, pp: 20, st: 'par', d: 'Paralisa o alvo.' }
  };

  const ABILITIES = {
    travesso:    { n: 'Travesso', d: 'Golpes de status ganham prioridade.' },
    pesVirados:  { n: 'Pés Virados', d: 'Ataques contra ele erram mais (−10% de precisão).' },
    corpoFogo:   { n: 'Corpo de Fogo', d: 'Quem encosta nele tem 30% de se queimar.' },
    cantoHipno:  { n: 'Canto Hipnótico', d: 'Ao entrar, diminui o Ataque do inimigo.' },
    semCabeca:   { n: 'Sem Cabeça', d: 'Não fica confusa nem assustada.' },
    galanteio:   { n: 'Galanteio', d: 'Quem encosta nele tem 30% de ficar confuso.' },
    bruxaria:    { n: 'Bruxaria', d: 'Seus golpes de status nunca erram.' },
    luaCheia:    { n: 'Lua Cheia', d: 'Ao entrar, chama a lua cheia por 5 turnos.' },
    peleGrossa:  { n: 'Pele Grossa', d: 'Recebe 25% menos dano de golpes super eficazes.' },
    protetora:   { n: 'Protetora da Mata', d: 'Recupera 1/16 da vida a cada turno.' },
    giganteRio:  { n: 'Gigante do Rio', d: 'Na chuva, a Velocidade dobra.' },
    pesadume:    { n: 'Pesadume', d: 'Inimigos dormindo perdem 1/8 da vida por turno.' }
  };

  // b: hp, atk, def, mag, res, spe
  const LEGENDS = {
    saci:      { n: 'Saci', types: ['Vento', 'Encanto'], ab: 'travesso', b: [60, 70, 60, 95, 75, 125],
                 lore: 'Moleque de uma perna só, gorro vermelho e cachimbo. Vive dentro dos redemoinhos e adora uma travessura.',
                 learn: ['redemoinho', 'brilho', 'assobio', 'brisa', 'feitico', 'protecao', 'rapida', 'rajada', 'tambor'], def: ['redemoinho', 'brilho', 'assobio', 'tambor'] },
    curupira:  { n: 'Curupira', types: ['Mata', 'Fera'], ab: 'pesVirados', b: [80, 105, 75, 60, 70, 100],
                 lore: 'Guardião da floresta de cabelo de fogo e pés virados para trás, que enganam quem tenta segui-lo.',
                 learn: ['cipo', 'garras', 'selvagem', 'espinhos', 'uivo', 'raizes', 'dupla', 'seiva'], def: ['cipo', 'garras', 'uivo', 'espinhos'] },
    boitata:   { n: 'Boitatá', types: ['Fogo', 'Assombro'], ab: 'corpoFogo', b: [70, 60, 70, 115, 80, 100],
                 lore: 'Cobra de fogo de olhos enormes que protege os campos de quem põe fogo na mata.',
                 learn: ['chamaAzul', 'bolaSombria', 'fatuo', 'solArdente', 'explosaoFogo', 'lamento', 'brasa', 'protecao'], def: ['chamaAzul', 'bolaSombria', 'fatuo', 'protecao'] },
    iara:      { n: 'Iara', types: ['Rio', 'Encanto'], ab: 'cantoHipno', b: [85, 50, 70, 105, 95, 85],
                 lore: 'A mãe-d\'água. Seu canto hipnotiza quem passa perto dos rios.',
                 learn: ['cantoIara', 'onda', 'brilho', 'chuva', 'bencao', 'pororoca', 'jato', 'concentracao'], def: ['onda', 'brilho', 'cantoIara', 'bencao'] },
    mula:      { n: 'Mula-sem-cabeça', types: ['Fogo', 'Fera'], ab: 'semCabeca', b: [85, 115, 80, 60, 65, 95],
                 lore: 'Galopa pelas noites soltando fogo pelo pescoço. Não tem cabeça, então nada a confunde.',
                 learn: ['coiceFogo', 'selvagem', 'coice', 'uivo', 'pisao', 'fatuo', 'brasa', 'terremoto'], def: ['coiceFogo', 'selvagem', 'terremoto', 'uivo'] },
    boto:      { n: 'Boto', types: ['Rio', 'Noite'], ab: 'galanteio', b: [90, 85, 75, 85, 75, 80],
                 lore: 'O boto cor-de-rosa que vira um moço de chapéu branco nas festas e encanta todo mundo.',
                 learn: ['correnteza', 'mordida', 'pesadelo', 'jato', 'luaCheia', 'arrepio', 'chuva', 'descansar'], def: ['correnteza', 'mordida', 'arrepio', 'descansar'] },
    cuca:      { n: 'Cuca', types: ['Noite', 'Encanto'], ab: 'bruxaria', b: [85, 60, 80, 110, 90, 60],
                 lore: 'A bruxa jacaré que mexe seu caldeirão e pega quem não quer dormir.',
                 learn: ['caldeirao', 'sombra', 'pesadelo', 'brilho', 'concentracao', 'bencao', 'sonifero', 'seiva'], def: ['caldeirao', 'sombra', 'sonifero', 'pesadelo'] },
    lobisomem: { n: 'Lobisomem', types: ['Fera', 'Noite'], ab: 'luaCheia', b: [85, 120, 70, 50, 65, 105],
                 lore: 'O sétimo filho que vira lobo nas noites de lua cheia. Quanto mais lua, mais forte.',
                 learn: ['mordida', 'garras', 'selvagem', 'uivo', 'luaCheia', 'dupla', 'rapida', 'pisao'], def: ['mordida', 'selvagem', 'uivo', 'rapida'] },
    mapinguari:{ n: 'Mapinguari', types: ['Terra', 'Fera'], ab: 'peleGrossa', b: [120, 110, 100, 45, 75, 40],
                 lore: 'Gigante peludo da Amazônia, com um olho só e uma boca na barriga. Quase nada atravessa seu couro.',
                 learn: ['terremoto', 'avalanche', 'pisao', 'selvagem', 'muroBarro', 'grito', 'descansar', 'mordida'], def: ['terremoto', 'avalanche', 'grito', 'descansar'] },
    caipora:   { n: 'Caipora', types: ['Mata', 'Vento'], ab: 'protetora', b: [75, 90, 70, 80, 75, 105],
                 lore: 'Protetora dos bichos, monta um porco-do-mato e assobia para despistar os caçadores.',
                 learn: ['navalha', 'rasante', 'cipo', 'esporos', 'raizes', 'vendaval', 'espinhos', 'assobio'], def: ['navalha', 'rasante', 'esporos', 'raizes'] },
    cobra:     { n: 'Cobra Grande', types: ['Rio', 'Terra'], ab: 'giganteRio', b: [100, 100, 90, 70, 80, 60],
                 lore: 'A Boiúna, serpente gigante que dorme no fundo dos rios. Quando se mexe, o rio muda de lugar.',
                 learn: ['correnteza', 'terremoto', 'pororoca', 'lamacal', 'chuva', 'mordida', 'muroBarro', 'onda'], def: ['correnteza', 'terremoto', 'chuva', 'mordida'] },
    pisadeira: { n: 'Pisadeira', types: ['Assombro', 'Noite'], ab: 'pesadume', b: [70, 75, 65, 100, 85, 95],
                 lore: 'Mulher magrela de unhas compridas que espera no telhado e senta no peito de quem dorme de barriga cheia.',
                 learn: ['pesoPeito', 'pesadelo', 'bolaSombria', 'toqueGelado', 'susto', 'arrepio', 'sombra', 'protecao'], def: ['pesoPeito', 'pesadelo', 'bolaSombria', 'susto'] }
  };

  const STATUS = {
    brn: { n: 'QUE', full: 'queimado', c: '#e8521e' },
    psn: { n: 'VEN', full: 'envenenado', c: '#8e44ad' },
    par: { n: 'PAR', full: 'paralisado', c: '#d4a017' },
    slp: { n: 'DOR', full: 'dormindo', c: '#7f8c8d' }
  };
  const STATN = { atk: 'Ataque', def: 'Defesa', mag: 'Magia', res: 'Resistência', spe: 'Velocidade' };
  const FIELDS = {
    sol: { n: 'Sol Ardente', c: '#f5a623' },
    chuva: { n: 'Chuva', c: '#2f7fd6' },
    lua: { n: 'Lua Cheia', c: '#4a3d78' }
  };

  const LD = { TYPES, CHART, eff, MOVES, ABILITIES, LEGENDS, STATUS, STATN, FIELDS };
  if (typeof module !== 'undefined') module.exports = LD; else root.LD = LD;
})(typeof window !== 'undefined' ? window : globalThis);
