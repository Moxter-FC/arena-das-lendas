/* Arena das Lendas: criatura secreta "O Purificador". Carregar logo após js/data.js. */
(function (root) {
  const LD = (typeof module !== 'undefined') ? require('./data.js') : root.LD;
  Object.assign(LD.MOVES, {
    purificacao:  { n: 'Purificação', t: 'Encanto', c: 'f', p: 120, a: 100, pp: 5, recoil: 1 / 3, d: 'Purifica o alvo na base da porrada. Machuca quem usa.' },
    olharArreg:   { n: 'Olhar Arregalado', t: 'Encanto', c: 's', a: 100, pp: 15, foe: { atk: -1, mag: -1 }, d: 'Uns olhos tão arregalados que o alvo perde Ataque e Magia.' },
    golpeSagrado: { n: 'Tapa Sagrado', t: 'Fera', c: 'f', p: 50, a: 100, pp: 20, pr: 1, d: 'Um tapa tão rápido que chega antes da ameaça. Sempre ataca primeiro.' }
  });
  LD.ABILITIES.furia = { n: 'Fúria Sagrada', d: 'Tanta raiva que nada o distrai: não fica confuso nem assustado.' };
  LD.LEGENDS.purificador = {
    n: 'O Purificador', types: ['Fera', 'Encanto'], ab: 'furia', secret: true, img: 'sprites/purificador.png',
    b: [85, 115, 80, 60, 75, 105],
    lore: 'Ninguém sabe de onde vem. Careca, sem camisa e de olhos arregalados de fúria, desce na arena com um amuleto dourado balançando no peito e grita que veio "purificar" tudo. Até agora, ninguém pediu.',
    look: 'Figura humanoide atarracada e musculosa, cabeça totalmente careca e brilhante, torso nu com marcas de pintura dourada, olhos enormes e arregalados com pupilas minúsculas, sobrancelhas franzidas, boca aberta num grito. No pescoço, um cordão grosso com um amuleto dourado redondo em forma de sol. Calça de pano rústica presa por corda, pés descalços, aura rosada de Encanto em volta dos punhos fechados.',
    learn: ['purificacao', 'olharArreg', 'golpeSagrado', 'garras', 'selvagem', 'uivo', 'brilho', 'terremoto'],
    def: ['purificacao', 'golpeSagrado', 'garras', 'uivo']
  };
  if (typeof module !== 'undefined') module.exports = LD;
})(typeof window !== 'undefined' ? window : globalThis);
