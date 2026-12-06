// Teste sem tela: milhares de batalhas IA x IA para achar travamentos.
const { Battle, randomTeam, rngFrom } = require('../js/engine.js');
const AI = require('../js/ai.js');
const LD = require('../js/data.js');

const N = Number(process.argv[2] || 2000);
let wins = [0, 0, 0], turns = 0, maxTurns = 0, errors = 0, kinds = {};
const usage = {}, winsBy = {};
for (let g = 0; g < N; g++) {
  const rng = rngFrom(g * 7919 + 1);
  const t0 = randomTeam(rng), t1 = randomTeam(rng);
  const lv = [g % 3, (g + 1) % 3];
  const b = new Battle([t0, t1], ['A', 'B'], g);
  try {
    b.start().forEach(e => kinds[e.k] = (kinds[e.k] || 0) + 1);
    let guard = 0;
    while (b.winner === null) {
      if (++guard > 2000) throw new Error('loop infinito no turno ' + b.turn);
      let res = null, acted = false;
      for (const s of [0, 1]) {
        if (b.req[s] === 'move' || b.req[s] === 'switch') {
          const c = AI.choose(b, s, lv[s]);
          const r = b.choose(s, c);
          if (r === false) throw new Error('escolha inválida ' + JSON.stringify(c) + ' req=' + b.req[s]);
          if (r) { res = r; } acted = true;
        }
      }
      if (!acted) throw new Error('ninguém pode agir: req=' + JSON.stringify(b.req));
      if (res) res.forEach(e => { kinds[e.k] = (kinds[e.k] || 0) + 1; if (e.k === 'damage' && (isNaN(e.hp) || e.hp < 0)) throw new Error('hp inválido'); });
    }
    wins[b.winner === -1 ? 2 : b.winner]++;
    turns += b.turn; maxTurns = Math.max(maxTurns, b.turn);
    if (b.winner >= 0) for (const m of b.sides[b.winner].mons) winsBy[m.id] = (winsBy[m.id] || 0) + 1;
    for (const sd of b.sides) for (const m of sd.mons) usage[m.id] = (usage[m.id] || 0) + 1;
  } catch (e) { errors++; if (errors < 5) console.log('ERRO jogo', g, e.stack); }
}
console.log({ N, errors, wins, avgTurns: (turns / N).toFixed(1), maxTurns });
console.log('eventos:', kinds);
console.log('taxa de vitória por lenda:');
Object.keys(usage).sort((a, b) => winsBy[b] / usage[b] - winsBy[a] / usage[a]).forEach(id => console.log(' ', LD.LEGENDS[id].n.padEnd(16), ((winsBy[id] || 0) / usage[id] * 100).toFixed(1) + '%'));
// IA difícil x fácil
let hv = 0;
for (let g = 0; g < 400; g++) {
  const rng = rngFrom(g + 99); const b = new Battle([randomTeam(rng), randomTeam(rng)], ['D', 'F'], g);
  b.start(); let guard = 0;
  while (b.winner === null && guard++ < 2000) for (const s of [0, 1]) if (b.req[s] === 'move' || b.req[s] === 'switch') b.choose(s, AI.choose(b, s, s === 0 ? 2 : 0));
  if (b.winner === 0) hv++;
}
console.log('difícil vence fácil em', (hv / 4).toFixed(1) + '%');
