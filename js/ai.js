/* Arena das Lendas: IA do computador. level: 0 fácil, 1 normal, 2 difícil */
(function (root) {
  const LD = typeof module !== 'undefined' ? require('./data.js') : root.LD;
  const { MOVES } = LD;

  function matchup(b, m, foe) {
    // quanto m bate em foe menos quanto foe bate em m (em fração da vida)
    let out = 0, inc = 0;
    for (const mv of m.moves) out = Math.max(out, b.estimate(m, foe, mv.id) / foe.maxhp);
    for (const mv of foe.moves) inc = Math.max(inc, b.estimate(foe, m, mv.id) / Math.max(1, m.hp));
    return out - inc * .8;
  }

  function scoreMove(b, s, i, level) {
    const u = b.A(s), t = b.A(1 - s);
    const id = i === -1 ? 'esperneio' : u.moves[i].id, M = MOVES[id];
    if (M.c !== 's') {
      let d = b.estimate(u, t, id);
      if (d >= t.hp) d = t.hp * 1.6 + 40 + (M.pr ? 30 : 0);
      if (M.recoil) d *= .85;
      return d / t.maxhp * 100;
    }
    const hpF = u.hp / u.maxhp;
    let v = 0;
    if (M.st) v = t.status ? -50 : (M.st === 'slp' ? 75 : M.st === 'brn' && t.stats.atk > t.stats.mag ? 70 : 55);
    if (M.st === 'brn' && t.types.includes('Fogo')) v = -50;
    if (M.conf) v = t.conf > 0 || (t.ab === 'semCabeca' || t.ab === 'furia') ? -50 : 38;
    if (M.self) { const k = Object.keys(M.self)[0]; v = u.boosts[k] >= 2 ? -20 : hpF > .6 ? 48 : 10; }
    if (M.foe) v = Math.max(v, 30);
    if (M.heal) v = hpF < .45 ? 85 : hpF < .7 ? 35 : -40;
    if (M.rest) v = hpF < .35 && !u.status ? 80 : -40;
    if (M.field) {
      if (b.field && b.field.k === M.field) v = -60;
      else { const good = { sol: 'Fogo', chuva: 'Rio', lua: 'Noite' }[M.field]; v = u.moves.some(x => MOVES[x.id].t === good && MOVES[x.id].c !== 's') ? 45 : 5; }
    }
    if (M.hazard) v = b.sides[1 - s].hazard ? -60 : b.alive(1 - s) > 2 ? 45 : 10;
    if (M.protect) v = u.protectChain ? -40 : (u.status === 'psn' || u.status === 'brn' ? 5 : 15) + (t.status === 'psn' || t.status === 'brn' ? 25 : 0);
    if (level === 2 && M.a && t.ab === 'pesVirados') v *= .9;
    return v;
  }

  function choose(b, s, level = 1) {
    const r = b.req[s], o = b.options(s), rnd = Math.random;
    if (r === 'switch') {
      if (level === 0) return { type: 'switch', i: o.switches[Math.floor(rnd() * o.switches.length)] };
      const foe = b.A(1 - s);
      let best = o.switches[0], bv = -1e9;
      for (const i of o.switches) { const v = matchup(b, b.sides[s].mons[i], foe) + rnd() * .1; if (v > bv) { bv = v; best = i; } }
      return { type: 'switch', i: best };
    }
    if (r !== 'move') return null;
    const scored = o.moves.map(i => ({ i, v: scoreMove(b, s, i, level) * (level === 0 ? .5 + rnd() : level === 1 ? .85 + rnd() * .3 : .95 + rnd() * .1) }));
    scored.sort((x, y) => y.v - x.v);
    if (level === 0 && rnd() < .5) return { type: 'move', i: o.moves[Math.floor(rnd() * o.moves.length)] };
    if (level === 2 && o.switches.length) {
      const u = b.A(s), foe = b.A(1 - s), here = matchup(b, u, foe);
      let bi = -1, bv = here + .45;
      for (const i of o.switches) { const v = matchup(b, b.sides[s].mons[i], foe); if (v > bv) { bv = v; bi = i; } }
      if (bi >= 0 && u.hp / u.maxhp > .3 && rnd() < .7) return { type: 'switch', i: bi };
    }
    return { type: 'move', i: scored[0].i };
  }

  const AI = { choose };
  if (typeof module !== 'undefined') module.exports = AI; else root.AI = AI;
})(typeof window !== 'undefined' ? window : globalThis);
