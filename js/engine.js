/* Arena das Lendas: motor de batalha (sem DOM). O host roda isto e manda os eventos ao convidado. */
(function (root) {
  const LD = typeof module !== 'undefined' ? require('./data.js') : root.LD;
  const { MOVES, LEGENDS, STATUS, STATN, FIELDS } = LD;

  function rngFrom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const calm = m => m.ab === 'semCabeca' || m.ab === 'furia';
  const mult = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);

  function makeMon(spec, side) {
    const L = LEGENDS[spec.id], b = L.b;
    const stats = { hp: b[0] + 75, atk: b[1] + 20, def: b[2] + 20, mag: b[3] + 20, res: b[4] + 20, spe: b[5] + 20 };
    let mv = (spec.moves || []).filter(m => L.learn.includes(m));
    mv = [...new Set(mv)].slice(0, 4);
    if (!mv.length) mv = L.def.slice();
    return {
      id: spec.id, name: L.n, types: L.types.slice(), ab: L.ab, side, stats, maxhp: stats.hp, hp: stats.hp,
      moves: mv.map(id => ({ id, pp: MOVES[id].pp, max: MOVES[id].pp })),
      status: null, slp: 0, conf: 0, boosts: { atk: 0, def: 0, mag: 0, res: 0, spe: 0 },
      flinch: false, protect: false, protectChain: 0, active: 0, fainted: false
    };
  }

  function randomTeam(rng, size = 6) {
    rng = rng || Math.random;
    const ids = Object.keys(LEGENDS).filter(id => !LEGENDS[id].secret).sort(() => rng() - .5).slice(0, size);
    return ids.map(id => {
      const L = LEGENDS[id];
      const moves = rng() < .5 ? L.def.slice() : L.learn.slice().sort(() => rng() - .5).slice(0, 4);
      return { id, moves };
    });
  }

  class Battle {
    constructor(teams, names, seed) {
      this.rng = rngFrom(seed === undefined ? Math.floor(Math.random() * 4294967296) : seed);
      this.sides = teams.map((t, i) => ({ i, name: (names && names[i]) || ('Jogador ' + (i + 1)), mons: t.map(sp => makeMon(sp, i)), act: 0, hazard: false }));
      this.field = null; this.turn = 0; this.req = [null, null]; this.choices = [null, null];
      this.winner = null; this.ev = [];
    }
    emit(e) { this.ev.push(e); }
    flush() { const e = this.ev; this.ev = []; return e; }
    A(s) { return this.sides[s].mons[this.sides[s].act]; }
    alive(s) { return this.sides[s].mons.filter(m => !m.fainted).length; }
    pub(m) { return { id: m.id, name: m.name, types: m.types, hp: m.hp, maxhp: m.maxhp, status: m.status, ab: m.ab }; }
    spe(m) {
      let v = m.stats.spe * mult(m.boosts.spe);
      if (m.status === 'par') v *= .5;
      if (m.ab === 'giganteRio' && this.field && this.field.k === 'chuva') v *= 2;
      return v;
    }

    start() {
      this.emit({ k: 'start', txt: `${this.sides[0].name} contra ${this.sides[1].name}!` });
      this.switchIn(0, 0); this.switchIn(1, 0);
      this.speedOrder().forEach(s => this.entry(s));
      this.checkFaints();
      this.nextTurn();
      return this.flush();
    }
    speedOrder() {
      const a = this.spe(this.A(0)), b = this.spe(this.A(1));
      if (a === b) return this.rng() < .5 ? [0, 1] : [1, 0];
      return a > b ? [0, 1] : [1, 0];
    }

    /* ---------- escolhas ---------- */
    options(s) {
      const r = this.req[s], side = this.sides[s], m = this.A(s), o = { moves: [], switches: [] };
      side.mons.forEach((x, i) => { if (!x.fainted && i !== side.act) o.switches.push(i); });
      if (r === 'move') {
        m.moves.forEach((x, i) => { if (x.pp > 0) o.moves.push(i); });
        if (!o.moves.length) o.moves.push(-1);
      }
      return o;
    }
    valid(s, c) {
      if (!c || this.winner !== null) return false;
      const r = this.req[s]; if (r !== 'move' && r !== 'switch') return false;
      const o = this.options(s);
      if (c.type === 'switch') return o.switches.includes(c.i);
      if (c.type === 'move') return r === 'move' && o.moves.includes(c.i);
      return false;
    }
    choose(s, c) {
      if (!this.valid(s, c)) return false;
      this.choices[s] = c;
      const ready = [0, 1].every(x => this.req[x] === 'wait' || this.req[x] === null || this.choices[x]);
      if (!ready) return null;
      const ch = this.choices, kind = this.req.includes('move') ? 'move' : 'switch';
      this.choices = [null, null];
      if (kind === 'move') this.runTurn(ch); else this.runSwitches(ch);
      return this.flush();
    }
    forfeit(s) {
      if (this.winner !== null) return [];
      this.emit({ k: 'msg', txt: `${this.sides[s].name} desistiu.` });
      this.setWinner(1 - s);
      return this.flush();
    }

    /* ---------- turno ---------- */
    runTurn(ch) {
      this.req = [null, null];
      const acts = [0, 1].map(s => {
        const c = ch[s], m = this.A(s);
        if (c.type === 'switch') return { s, type: 'switch', i: c.i, pri: 7 };
        const mv = c.i === -1 ? 'esperneio' : m.moves[c.i].id, M = MOVES[mv];
        return { s, type: 'move', slot: c.i, mv, pri: (M.pr || 0) + (m.ab === 'travesso' && M.c === 's' ? 1 : 0) };
      });
      acts.forEach(a => { a.sp = this.spe(this.A(a.s)); a.tie = this.rng(); });
      acts.sort((x, y) => (y.pri - x.pri) || (y.sp - x.sp) || (x.tie - y.tie));
      for (const a of acts) {
        if (this.winner !== null) break;
        if (a.type === 'switch') {
          this.emit({ k: 'withdraw', s: a.s, txt: `${this.sides[a.s].name} chamou ${this.A(a.s).name} de volta!` });
          this.switchIn(a.s, a.i); this.entry(a.s);
        } else {
          if (this.A(a.s).fainted) continue;
          this.doMove(a.s, a.slot, a.mv);
        }
        this.checkFaints();
      }
      this.endTurn();
    }

    doMove(s, slot, mvId) {
      const u = this.A(s), t = this.A(1 - s), M = MOVES[mvId];
      if (u.status === 'slp') {
        u.slp--;
        if (u.slp > 0) { this.emit({ k: 'sleep', s, txt: `${u.name} está dormindo.` }); return; }
        u.status = null; this.emit({ k: 'wake', s, txt: `${u.name} acordou!` });
      }
      if (u.flinch) { this.emit({ k: 'flinch', s, txt: `${u.name} se assustou e não conseguiu agir!` }); return; }
      if (u.status === 'par' && this.rng() < .25) { this.emit({ k: 'par', s, txt: `${u.name} está paralisado e não consegue se mexer!` }); return; }
      if (u.conf > 0) {
        u.conf--;
        if (u.conf === 0) this.emit({ k: 'confend', s, txt: `${u.name} não está mais confuso.` });
        else {
          this.emit({ k: 'confused', s, txt: `${u.name} está confuso...` });
          if (this.rng() < 1 / 3) {
            const d = Math.max(1, Math.floor((Math.floor(22 * 40 * u.stats.atk * mult(u.boosts.atk) / (u.stats.def * mult(u.boosts.def))) / 50 + 2) * (.85 + this.rng() * .15)));
            this.hurt(u, d, 'conf', `${u.name} se machucou na confusão!`);
            return;
          }
        }
      }
      if (slot >= 0) u.moves[slot].pp--;
      this.emit({ k: 'move', s, mv: mvId, t: M.t, c: M.c, txt: `${u.name} usou ${M.n}!` });

      if (M.protect) {
        if (this.rng() < 1 / Math.pow(3, u.protectChain)) { u.protect = true; u.protectChain++; this.emit({ k: 'protect', s, txt: `${u.name} se protegeu!` }); }
        else { u.protectChain = 0; this.fail(s); }
        return;
      }
      u.protectChain = 0;
      if (M.firstTurn && u.active > 0) { this.fail(s); return; }

      const atFoe = M.c !== 's' || M.st || M.conf || M.foe;
      if (atFoe) {
        if (t.fainted) { this.emit({ k: 'fail', s, txt: 'Mas não havia alvo!' }); return; }
        if (t.protect) { this.emit({ k: 'protected', s: 1 - s, txt: `${t.name} se protegeu do golpe!` }); return; }
        if (M.a && !(M.c === 's' && u.ab === 'bruxaria')) {
          let acc = M.a; if (t.ab === 'pesVirados') acc *= .9;
          if (this.rng() * 100 >= acc) { this.emit({ k: 'miss', s, txt: `${u.name} errou!` }); return; }
        }
      }
      if (M.c === 's') { this.statusMove(s, u, t, M); return; }

      const e = M.typeless ? 1 : LD.eff(M.t, t.types);
      if (e === 0) { this.emit({ k: 'immune', s: 1 - s, txt: `Não afeta ${t.name}...` }); return; }
      let hits = 1;
      if (M.multi) { const r = this.rng(); hits = r < .35 ? 2 : r < .7 ? 3 : r < .85 ? 4 : 5; }
      let total = 0, n = 0;
      for (let i = 0; i < hits && !t.fainted && t.hp > 0; i++) {
        const { dmg, crit } = this.calc(u, t, M, e, true);
        const real = Math.min(dmg, t.hp);
        t.hp -= real; total += real; n++;
        this.emit({ k: 'damage', s: 1 - s, hp: t.hp, maxhp: t.maxhp, amt: real, eff: e, crit, src: 'move', mt: M.t });
        if (crit) this.emit({ k: 'msg', txt: 'Acerto crítico!' });
      }
      if (hits > 1) this.emit({ k: 'msg', txt: `Acertou ${n} vez${n > 1 ? 'es' : ''}!` });
      if (e > 1) this.emit({ k: 'msg', txt: 'É super eficaz!' });
      else if (e < 1) this.emit({ k: 'msg', txt: 'Não é muito eficaz...' });

      if (M.c === 'f' && u.hp > 0) {
        if (t.ab === 'corpoFogo' && this.rng() < .3) { this.abil(1 - s); this.setStatus(u, 'brn', false); }
        if (t.ab === 'galanteio' && this.rng() < .3) { this.abil(1 - s); this.confuse(u, false); }
      }
      if (M.recoil && total > 0 && u.hp > 0) this.hurt(u, Math.max(1, Math.floor(total * M.recoil)), 'recoil', `${u.name} se machucou com o impacto!`);
      if (M.recoilMax && u.hp > 0) this.hurt(u, Math.max(1, Math.floor(u.maxhp * M.recoilMax)), 'recoil', `${u.name} se machucou com o impacto!`);
      if (M.sec && t.hp > 0 && this.rng() * 100 < M.sec.ch) {
        const x = M.sec;
        if (x.st) this.setStatus(t, x.st === 'rnd' ? ['brn', 'psn', 'par'][Math.floor(this.rng() * 3)] : x.st, false);
        if (x.conf) this.confuse(t, false);
        if (x.flinch && !calm(t)) t.flinch = true;
        if (x.foe) this.boost(t, x.foe);
      }
    }

    calc(u, t, M, e, roll) {
      const phys = M.c === 'f';
      let ab = phys ? u.boosts.atk : u.boosts.mag, db = phys ? t.boosts.def : t.boosts.res;
      const crit = roll ? this.rng() < (M.crit ? 1 / 8 : 1 / 16) : false;
      if (crit) { ab = Math.max(0, ab); db = Math.min(0, db); }
      const A = (phys ? u.stats.atk : u.stats.mag) * mult(ab), D = (phys ? t.stats.def : t.stats.res) * mult(db);
      let P = M.p; if (M.vsSleep && t.status === 'slp') P *= 2;
      let d = Math.floor(Math.floor(22 * P * A / D) / 50) + 2;
      if (this.field) {
        const f = this.field.k;
        if (f === 'sol') { if (M.t === 'Fogo') d *= 1.5; if (M.t === 'Rio') d *= .5; }
        if (f === 'chuva') { if (M.t === 'Rio') d *= 1.5; if (M.t === 'Fogo') d *= .5; }
        if (f === 'lua' && M.t === 'Noite') d *= 1.5;
      }
      if (!M.typeless && u.types.includes(M.t)) d *= 1.5;
      d *= e;
      if (crit) d *= 1.5;
      if (phys && u.status === 'brn') d *= .5;
      if (e > 1 && t.ab === 'peleGrossa') d *= .75;
      d *= roll ? (85 + Math.floor(this.rng() * 16)) / 100 : .925;
      return { dmg: Math.max(1, Math.floor(d)), crit };
    }
    estimate(u, t, mvId) {
      const M = MOVES[mvId]; if (!M || M.c === 's') return 0;
      const e = M.typeless ? 1 : LD.eff(M.t, t.types); if (e === 0) return 0;
      let d = this.calc(u, t, M, e, false).dmg;
      if (M.multi) d *= 3; if (M.firstTurn && u.active > 0) return 0;
      return d * ((M.a || 100) / 100);
    }

    statusMove(s, u, t, M) {
      let did = false;
      if (M.self) did = this.boost(u, M.self) || did;
      if (M.heal) {
        if (u.hp >= u.maxhp) { this.emit({ k: 'fail', s, txt: `A vida de ${u.name} já está cheia!` }); return; }
        this.heal(u, Math.floor(u.maxhp * M.heal), `${u.name} recuperou vida!`); did = true;
      }
      if (M.rest) {
        if (u.hp >= u.maxhp) { this.emit({ k: 'fail', s, txt: `A vida de ${u.name} já está cheia!` }); return; }
        u.status = 'slp'; u.slp = 3;
        this.emit({ k: 'status', s, st: 'slp', txt: `${u.name} deitou para descansar.` });
        this.heal(u, u.maxhp - u.hp, `${u.name} recuperou toda a vida!`); did = true;
      }
      if (M.field) {
        if (this.field && this.field.k === M.field) { this.fail(s); return; }
        this.setField(M.field, 5); did = true;
      }
      if (M.hazard) {
        const fs = this.sides[1 - s];
        if (fs.hazard) { this.fail(s); return; }
        fs.hazard = true; this.emit({ k: 'hazard', s: 1 - s, txt: `Espinhos cobriram o lado de ${fs.name}!` }); did = true;
      }
      if (M.st) did = this.setStatus(t, M.st, true) || did;
      if (M.conf) did = this.confuse(t, true) || did;
      if (M.foe) did = this.boost(t, M.foe) || did;
      return did;
    }

    /* ---------- efeitos ---------- */
    fail(s) { this.emit({ k: 'fail', s, txt: 'Mas falhou!' }); }
    abil(s) { const m = this.A(s); this.emit({ k: 'ability', s, ab: m.ab, txt: `[${LD.ABILITIES[m.ab].n} de ${m.name}]` }); }
    hurt(m, amt, src, txt) {
      const real = Math.min(amt, m.hp); m.hp -= real;
      this.emit({ k: 'damage', s: m.side, hp: m.hp, maxhp: m.maxhp, amt: real, src, txt });
    }
    heal(m, amt, txt) {
      const real = Math.min(amt, m.maxhp - m.hp); m.hp += real;
      this.emit({ k: 'heal', s: m.side, hp: m.hp, maxhp: m.maxhp, amt: real, txt });
    }
    setStatus(m, st, loud) {
      if (m.fainted || m.hp <= 0) return false;
      if (m.status) { if (loud) this.emit({ k: 'fail', s: m.side, txt: `${m.name} já está ${STATUS[m.status].full}!` }); return false; }
      if (st === 'brn' && m.types.includes('Fogo')) { if (loud) this.emit({ k: 'immune', s: m.side, txt: `${m.name} não se queima!` }); return false; }
      m.status = st; if (st === 'slp') m.slp = 2 + Math.floor(this.rng() * 3);
      const txt = { brn: 'foi queimado!', psn: 'foi envenenado!', par: 'ficou paralisado!', slp: 'caiu no sono!' }[st];
      this.emit({ k: 'status', s: m.side, st, txt: `${m.name} ${txt}` });
      return true;
    }
    confuse(m, loud) {
      if (m.fainted || m.hp <= 0) return false;
      if (calm(m)) { if (loud) { this.abil(m.side); this.emit({ k: 'immune', s: m.side, txt: m.ab === 'furia' ? `${m.name} está bravo demais para ficar confuso!` : `${m.name} não tem cabeça para ficar confusa!` }); } return false; }
      if (m.conf > 0) { if (loud) this.emit({ k: 'fail', s: m.side, txt: `${m.name} já está confuso!` }); return false; }
      m.conf = 2 + Math.floor(this.rng() * 3);
      this.emit({ k: 'conf', s: m.side, txt: `${m.name} ficou confuso!` });
      return true;
    }
    boost(m, obj) {
      if (m.fainted || m.hp <= 0) return false;
      let any = false;
      for (const k in obj) {
        const old = m.boosts[k], nv = Math.max(-6, Math.min(6, old + obj[k])), d = nv - old;
        if (!d) { this.emit({ k: 'msg', txt: `${STATN[k]} de ${m.name} não pode ${obj[k] > 0 ? 'subir' : 'baixar'} mais!` }); continue; }
        m.boosts[k] = nv; any = true;
        const how = d >= 2 ? 'subiu muito' : d > 0 ? 'subiu' : d <= -2 ? 'baixou muito' : 'baixou';
        this.emit({ k: 'boost', s: m.side, stat: k, n: d, txt: `${STATN[k]} de ${m.name} ${how}!` });
      }
      return any;
    }
    setField(k, turns) {
      this.field = { k, turns };
      const txt = { sol: 'O sol ficou ardente!', chuva: 'Começou a chover!', lua: 'A lua cheia apareceu no céu!' }[k];
      this.emit({ k: 'field', f: k, turns, txt });
    }

    switchIn(s, i) {
      const side = this.sides[s]; side.act = i;
      const m = this.A(s);
      m.boosts = { atk: 0, def: 0, mag: 0, res: 0, spe: 0 }; m.conf = 0; m.flinch = false; m.protect = false; m.protectChain = 0; m.active = 0;
      this.emit({ k: 'switch', s, i, mon: this.pub(m), txt: `${side.name} mandou ${m.name}!` });
      if (side.hazard && !m.types.includes('Vento')) this.hurt(m, Math.max(1, Math.floor(m.maxhp / 8)), 'hazard', `${m.name} se espetou nos espinhos!`);
    }
    entry(s) {
      const m = this.A(s), f = this.A(1 - s);
      if (m.fainted || m.hp <= 0) return;
      if (m.ab === 'cantoHipno' && !f.fainted && f.hp > 0) { this.abil(s); this.boost(f, { atk: -1 }); }
      if (m.ab === 'luaCheia' && !(this.field && this.field.k === 'lua')) { this.abil(s); this.setField('lua', 5); }
    }

    checkFaints() {
      for (const s of [0, 1]) {
        const m = this.A(s);
        if (!m.fainted && m.hp <= 0) { m.fainted = true; m.status = null; this.emit({ k: 'faint', s, txt: `${m.name} desmaiou!` }); }
      }
      if (this.winner !== null) return;
      const a0 = this.alive(0), a1 = this.alive(1);
      if (!a0 && !a1) this.setWinner(-1); else if (!a0) this.setWinner(1); else if (!a1) this.setWinner(0);
    }
    setWinner(w) {
      if (this.winner !== null) return;
      this.winner = w; this.req = [null, null];
      this.emit({ k: 'win', w, txt: w === -1 ? 'Empate!' : `${this.sides[w].name} venceu a batalha!` });
    }

    endTurn() {
      if (this.winner === null) {
        if (this.field) { this.field.turns--; if (this.field.turns <= 0) { this.emit({ k: 'fieldend', f: this.field.k, txt: `${FIELDS[this.field.k].n} acabou.` }); this.field = null; } }
        for (const s of this.speedOrder()) {
          const m = this.A(s), f = this.A(1 - s);
          if (this.winner !== null) break;
          if (!m.fainted && m.hp > 0) {
            if (m.status === 'brn') this.hurt(m, Math.max(1, Math.floor(m.maxhp / 16)), 'brn', `${m.name} sofre com a queimadura!`);
            else if (m.status === 'psn') this.hurt(m, Math.max(1, Math.floor(m.maxhp / 8)), 'psn', `${m.name} sofre com o veneno!`);
            if (m.hp > 0 && m.ab === 'protetora' && m.hp < m.maxhp) this.heal(m, Math.max(1, Math.floor(m.maxhp / 16)), `${m.name} foi curada pela mata.`);
            if (m.hp > 0 && m.ab === 'pesadume' && !f.fainted && f.hp > 0 && f.status === 'slp') { this.abil(s); this.hurt(f, Math.max(1, Math.floor(f.maxhp / 8)), 'pesadume', `${f.name} tem pesadelos com a Pisadeira!`); }
          }
          this.checkFaints();
        }
      }
      for (const s of [0, 1]) { const m = this.A(s); m.flinch = false; m.protect = false; if (!m.fainted) m.active++; }
      if (this.winner !== null) return;
      this.nextTurn();
    }
    nextTurn() {
      if (this.winner !== null) return;
      const need = [0, 1].map(s => this.A(s).fainted && this.alive(s) > 0);
      if (need[0] || need[1]) { this.req = need.map(n => n ? 'switch' : 'wait'); return; }
      this.turn++; this.req = ['move', 'move'];
      this.emit({ k: 'turn', n: this.turn, txt: `Turno ${this.turn}` });
    }
    runSwitches(ch) {
      const who = [0, 1].filter(s => this.req[s] === 'switch');
      this.req = [null, null];
      who.forEach(s => this.switchIn(s, ch[s].i));
      this.speedOrder().filter(s => who.includes(s)).forEach(s => this.entry(s));
      this.checkFaints();
      this.nextTurn();
    }

    view() {
      return {
        turn: this.turn, field: this.field, req: this.req.slice(), winner: this.winner,
        sides: this.sides.map(sd => ({
          name: sd.name, act: sd.act, hazard: sd.hazard,
          mons: sd.mons.map(m => ({ id: m.id, name: m.name, types: m.types, ab: m.ab, hp: m.hp, maxhp: m.maxhp, status: m.status, fainted: m.fainted, boosts: { ...m.boosts }, conf: m.conf > 0, stats: m.stats, moves: m.moves.map(x => ({ ...x })) }))
        }))
      };
    }
  }

  const ENG = { Battle, randomTeam, rngFrom };
  if (typeof module !== 'undefined') module.exports = ENG; else root.ENG = ENG;
})(typeof window !== 'undefined' ? window : globalThis);
