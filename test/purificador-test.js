// Teste: ~500 batalhas IA x IA com o Purificador sempre no time 0 (alternando lados).
const LD = require('../js/data.js');
require('../js/purificador.js');
const { Battle, randomTeam, rngFrom } = require('../js/engine.js');
const AI = require('../js/ai.js');
const N = Number(process.argv[2] || 500);
let won = 0, errors = 0, draws = 0;
const P = LD.LEGENDS.purificador;
for (let g = 0; g < N; g++) {
  const rng = rngFrom(g * 104729 + 3);
  let mine = randomTeam(rng); let foe;
  do { foe = randomTeam(rng); } while (foe.some(x => x.id === 'purificador'));
  if (!mine.some(x => x.id === 'purificador')) mine[Math.floor(rng() * 6)] = { id: 'purificador', moves: rng() < .5 ? P.def.slice() : P.learn.slice().sort(() => rng() - .5).slice(0, 4) };
  const ps = g % 2, lv = 2;
  const teams = ps === 0 ? [mine, foe] : [foe, mine];
  const b = new Battle(teams, ['A', 'B'], g);
  try {
    b.start(); let guard = 0;
    while (b.winner === null) {
      if (++guard > 2000) throw new Error('loop infinito');
      let acted = false;
      for (const s of [0, 1]) if (b.req[s] === 'move' || b.req[s] === 'switch') {
        if (b.choose(s, AI.choose(b, s, lv)) === false) throw new Error('escolha inválida'); acted = true;
      }
      if (!acted) throw new Error('ninguém pode agir');
    }
    if (b.winner === ps) won++; else if (b.winner === -1) draws++;
  } catch (e) { errors++; if (errors < 5) console.log('ERRO', g, e.stack); }
}
console.log({ N, errors, draws, vitoriaPurificador: (won / N * 100).toFixed(1) + '%' });
