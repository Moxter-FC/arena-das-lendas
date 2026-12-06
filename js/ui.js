/* Arena das Lendas: telas, batalha animada e controle (IA / online). */
{
const { TYPES, MOVES, LEGENDS, ABILITIES, STATUS, STATN, FIELDS, CHART } = LD;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('arena_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('arena_' + k, JSON.stringify(v)); } catch (e) { } }
};
const S = { name: store.get('nome', 'Jogador'), mute: store.get('mudo', false), fast: store.get('rapido', false), unlocked: store.get('secreto', false) };
const open = id => !LEGENDS[id].secret || S.unlocked;
const HINT = 'Lenda secreta. Vença o computador no Difícil para desbloquear.';
function unlock() { if (S.unlocked) return false; S.unlocked = true; store.set('secreto', true); return true; }
let myTeam = validTeam(store.get('time', null));
function validTeam(t) {
  if (!Array.isArray(t)) return null;
  const ok = t.filter(x => x && LEGENDS[x.id]).map(x => ({ id: x.id, moves: (x.moves || []).filter(m => LEGENDS[x.id].learn.includes(m)).slice(0, 4) }));
  return ok.length ? ok.slice(0, 6) : null;
}
const tp = t => `<span class="tp" style="background:${TYPES[t].c}">${t}</span>`;
const pct = (a, b) => Math.max(0, Math.round(a / b * 100));
const sleep = ms => new Promise(r => setTimeout(r, S.fast ? ms * .45 : ms));

/* ---------- som ---------- */
let ac = null;
function au() { if (S.mute) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
function blip(f, d = .08, type = 'square', v = .05, to) {
  const a = au(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
}
function noise(d = .2, v = .2, cut = 1200) {
  const a = au(); if (!a) return;
  const n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start();
}
const SFX = {
  click: () => blip(660, .05, 'square', .03),
  hit: e => { noise(.18, e > 1 ? .35 : e < 1 ? .12 : .22, e > 1 ? 2400 : 1200); if (e > 1) blip(220, .2, 'sawtooth', .05, 90); },
  miss: () => blip(500, .18, 'sine', .05, 200),
  sw: () => { blip(400, .08, 'square', .04, 800); setTimeout(() => blip(800, .1, 'square', .04, 1200), 70); },
  faint: () => blip(500, .6, 'triangle', .07, 60),
  status: () => { blip(300, .1, 'sawtooth', .04); setTimeout(() => blip(260, .15, 'sawtooth', .04), 90); },
  up: () => [520, 660, 880].forEach((f, i) => setTimeout(() => blip(f, .07, 'square', .035), i * 60)),
  down: () => [700, 520, 380].forEach((f, i) => setTimeout(() => blip(f, .07, 'square', .035), i * 60)),
  heal: () => [600, 760, 900, 1200].forEach((f, i) => setTimeout(() => blip(f, .09, 'sine', .04), i * 70)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, .16, 'square', .05), i * 120)),
  lose: () => [440, 392, 349, 262].forEach((f, i) => setTimeout(() => blip(f, .25, 'triangle', .06), i * 180))
};

/* ---------- navegação ---------- */
const SCR = { menu: renderMenu, team: renderTeam, ai: renderAI, online: renderOnline, dex: renderDex, battle: () => { } };
function go(id) {
  if (id !== 'battle') leaveBattle();
  if (id !== 'online' && id !== 'battle' && lobbyNet) { lobbyNet.close(); lobbyNet = null; }
  document.querySelectorAll('.scr').forEach(s => s.hidden = s.id !== 's-' + id);
  SCR[id]();
  window.scrollTo(0, 0);
}
$('#home').onclick = () => { SFX.click(); if (BC && BC.view && BC.view.winner === null && BC.online) confirmBox('Sair da batalha?', 'Você vai desistir da partida.', () => { BC.ctrl.forfeit(); go('menu'); }); else go('menu'); };
const muteBtn = $('#mute');
function syncMute() { muteBtn.textContent = S.mute ? 'Som desligado' : 'Som ligado'; muteBtn.setAttribute('aria-pressed', S.mute); }
muteBtn.onclick = () => { S.mute = !S.mute; store.set('mudo', S.mute); syncMute(); SFX.click(); };
syncMute();
document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { SFX.click(); go(g.dataset.go); } });

function modal(html) { $('#modalBox').innerHTML = html; $('#modal').hidden = false; const f = $('#modalBox').querySelector('button'); if (f) f.focus(); }
function closeModal() { $('#modal').hidden = true; }
function confirmBox(title, text, yes) {
  modal(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn fire" id="cY">Sim</button><button class="btn ghost" id="cN">Não</button></div>`);
  $('#cY').onclick = () => { closeModal(); yes(); }; $('#cN').onclick = closeModal;
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

/* ---------- menu ---------- */
function renderMenu() {
  const ids = Object.keys(LEGENDS).filter(open).sort(() => Math.random() - .5);
  const n = myTeam ? myTeam.length : 0;
  $('#s-menu').innerHTML = `<div class="hero">
    <div>
      <h1>Arena das Lendas</h1>
      <p>Monte um time com as lendas do folclore brasileiro e batalhe por turnos contra o computador ou contra os seus amigos.</p>
      <div class="namebox"><label for="nm">Seu nome</label><input id="nm" type="text" maxlength="16" value="${esc(S.name)}"></div>
      <div class="menu-btns">
        <button class="btn fire" data-go="ai">Contra o computador</button>
        <button class="btn" data-go="online">Batalha online</button>
        <button class="btn leaf" data-go="team">Montar time</button>
        <button class="btn ghost" data-go="dex">Lendário</button>
      </div>
      <p class="mut" style="color:#b9cfc0">${n ? `Seu time tem ${n} lenda${n > 1 ? 's' : ''}.` : 'Você ainda não montou um time. Dá pra batalhar com um time aleatório.'}</p>
    </div>
    <div class="stage" aria-hidden="true"><div class="moon"></div><div class="fireglow"></div>
      ${[[12, 30], [70, 20], [40, 60], [85, 55], [25, 75]].map(([x, y], i) => `<i class="fly" style="left:${x}%;top:${y}%;animation-delay:${i * 1.1}s"></i>`).join('')}
      ${SPR.sprite(ids[1], 'b')}${SPR.sprite(ids[2], 'c')}${SPR.sprite(ids[0], 'a')}
    </div></div>`;
  $('#nm').oninput = e => { S.name = e.target.value.trim().slice(0, 16) || 'Jogador'; store.set('nome', S.name); if (S.name.toLowerCase() === 'purificar' && unlock()) { SFX.win(); toast('Lenda secreta desbloqueada: O Purificador!'); } };
}

/* ---------- montador de time ---------- */
let tb = { team: [], sel: 'saci' };
function renderTeam() {
  tb.team = myTeam ? myTeam.map(x => ({ id: x.id, moves: x.moves.slice() })) : [];
  if (tb.team.length) tb.sel = tb.team[0].id;
  drawTeam();
}
function saveTeam() { myTeam = tb.team.length ? tb.team.map(x => ({ id: x.id, moves: x.moves.slice() })) : null; store.set('time', myTeam); }
function drawTeam() {
  const inT = id => tb.team.find(x => x.id === id);
  const L = LEGENDS[tb.sel], cur = inT(tb.sel), chosen = cur ? cur.moves : L.def;
  const names = ['Vida', 'Ataque', 'Defesa', 'Magia', 'Resistência', 'Velocidade'];
  $('#s-team').innerHTML = `<h2 style="font-size:34px;margin:6px 0 2px">Montar time</h2>
  <p style="margin:0 0 6px;color:#b9cfc0">Escolha até 6 lendas e os 4 golpes de cada uma. O time fica salvo neste aparelho.</p>
  <div class="tb"><div>
    <div class="slots">${Array.from({ length: 6 }, (_, i) => { const m = tb.team[i]; return `<button class="slot ${m ? 'on' : ''}" data-slot="${i}" aria-label="${m ? LEGENDS[m.id].n : 'Vazio'}">${m ? SPR.sprite(m.id) : ''}</button>`; }).join('')}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px"><button class="btn" id="tRand">Time aleatório</button><button class="btn ghost" id="tClear">Limpar</button><button class="btn fire" data-go="ai">Batalhar</button></div>
    <div class="grid12">${Object.keys(LEGENDS).map(id => open(id) ? `<button class="pick ${inT(id) ? 'in' : ''}" data-pick="${id}" ${id === tb.sel ? 'style="outline:3px solid var(--gold)"' : ''}>${SPR.sprite(id)}<b>${LEGENDS[id].n}</b><div>${LEGENDS[id].types.map(tp).join(' ')}</div></button>` : `<button class="pick lock" data-lock="1" title="${HINT}">${SPR.sprite(id)}<b>???</b><div class="mut" style="font-size:12px">Secreta</div></button>`).join('')}</div>
  </div>
  <div class="paper detail">
    <div class="head">${SPR.sprite(tb.sel)}<div><h2>${L.n}</h2><div style="margin:6px 0">${L.types.map(tp).join(' ')}</div><div><b>${ABILITIES[L.ab].n}:</b> ${ABILITIES[L.ab].d}</div></div></div>
    <p style="margin:12px 0 0">${L.lore}</p>
    <div class="stats">${L.b.map((v, i) => `<span>${names[i]}</span><b>${v}</b><span class="bar"><i style="width:${Math.min(100, v / 1.3)}%;background:${v >= 100 ? '#3f9b3a' : v >= 75 ? '#f2b632' : '#e8725a'}"></i></span>`).join('')}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>Golpes (${chosen.length}/4)</b>
      <button class="btn ${cur ? 'ghost' : 'fire'}" id="tToggle" style="min-height:42px">${cur ? 'Tirar do time' : tb.team.length >= 6 ? 'Time cheio' : 'Pôr no time'}</button></div>
    <div class="mvlist">${L.learn.map(m => { const M = MOVES[m], on = chosen.includes(m); return `<label class="mvrow ${on ? 'on' : ''}"><input type="checkbox" data-mv="${m}" ${on ? 'checked' : ''} ${cur ? '' : 'disabled'}><span><b>${M.n}</b> ${tp(M.t)}<small>${M.d}</small></span><span class="nums">${M.c === 's' ? 'Status' : (M.c === 'f' ? 'Físico ' : 'Mágico ') + M.p}<br>${M.a ? M.a + '%' : '—'} · ${M.pp} PP</span></label>`; }).join('')}</div>
    ${cur ? '' : '<p class="mut" style="margin:8px 0 0">Ponha no time para escolher os golpes.</p>'}
  </div></div>`;
  document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { SFX.click(); tb.sel = b.dataset.pick; drawTeam(); });
  document.querySelectorAll('[data-lock]').forEach(b => b.onclick = () => toast(HINT));
  document.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => { const m = tb.team[+b.dataset.slot]; if (m) { tb.sel = m.id; drawTeam(); } });
  $('#tToggle').onclick = () => {
    if (cur) tb.team = tb.team.filter(x => x.id !== tb.sel);
    else if (tb.team.length < 6) tb.team.push({ id: tb.sel, moves: L.def.slice() });
    else return toast('O time já tem 6 lendas.');
    SFX.click(); saveTeam(); drawTeam();
  };
  $('#tRand').onclick = () => { tb.team = ENG.randomTeam(); tb.sel = tb.team[0].id; SFX.up(); saveTeam(); drawTeam(); };
  $('#tClear').onclick = () => { tb.team = []; saveTeam(); drawTeam(); };
  document.querySelectorAll('[data-mv]').forEach(c => c.onchange = () => {
    const mv = c.dataset.mv;
    if (c.checked) { if (cur.moves.length >= 4) { c.checked = false; return toast('Cada lenda leva só 4 golpes. Desmarque um antes.'); } cur.moves.push(mv); }
    else { if (cur.moves.length <= 1) { c.checked = true; return toast('Precisa de pelo menos 1 golpe.'); } cur.moves = cur.moves.filter(x => x !== mv); }
    saveTeam(); drawTeam();
  });
}

/* ---------- escolha de time / dificuldade ---------- */
let pref = { level: store.get('nivel', 1), useMine: store.get('usarMeu', true) };
function teamOpts() {
  const has = !!myTeam;
  if (!has) pref.useMine = false;
  return `<b>Time</b><div class="opts">
    <button class="opt" data-tm="1" aria-pressed="${pref.useMine}" ${has ? '' : 'disabled'}>Meu time${has ? ` (${myTeam.length})` : ''}</button>
    <button class="opt" data-tm="0" aria-pressed="${!pref.useMine}">Aleatório</button>
    <button class="opt" data-go="team">Editar time</button></div>`;
}
function bindTeamOpts(redraw) {
  document.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { pref.useMine = b.dataset.tm === '1'; store.set('usarMeu', pref.useMine); SFX.click(); redraw(); });
}
const pickTeam = () => (pref.useMine && myTeam) ? myTeam : ENG.randomTeam();

function renderAI() {
  const lv = ['Fácil', 'Normal', 'Difícil'];
  $('#s-ai').innerHTML = `<h2 style="font-size:34px;margin:6px 0 10px">Contra o computador</h2>
  <div class="paper" style="padding:20px;max-width:620px">
    <b>Dificuldade</b><div class="opts">${lv.map((n, i) => `<button class="opt" data-lv="${i}" aria-pressed="${pref.level === i}">${n}</button>`).join('')}</div>
    ${teamOpts()}
    <p class="mut" style="margin:0 0 14px">O computador sempre usa um time aleatório de 6 lendas.</p>
    <button class="btn fire" id="goAI" style="min-height:56px;font-size:18px">Começar batalha</button>
  </div>`;
  document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { pref.level = +b.dataset.lv; store.set('nivel', pref.level); SFX.click(); renderAI(); });
  bindTeamOpts(renderAI);
  $('#goAI').onclick = () => { SFX.click(); startAI(pref.level, pickTeam()); };
}

/* ---------- partida contra a IA ---------- */
function startAI(level, team) {
  const names = [S.name, 'Computador'];
  const b = new ENG.Battle([team, ENG.randomTeam()], names);
  const ctrl = {
    choose(c) { const r = b.choose(0, c); if (r === false) return toast('Essa escolha não vale agora.'); if (r) deliver(r, b.view()); aiStep(); },
    forfeit() { deliver(b.forfeit(0), b.view()); },
    rematch() { startAI(level, team); }
  };
  function aiStep() {
    for (let g = 0; g < 6 && b.winner === null && (b.req[1] === 'move' || b.req[1] === 'switch'); g++) {
      const r = b.choose(1, AI.choose(b, 1, level));
      if (r) deliver(r, b.view()); else break;
    }
  }
  startBattle(0, names, ctrl, false);
  BC.level = level;
  deliver(b.start(), b.view());
  aiStep();
}

/* ---------- online ---------- */
let lobbyNet = null, lobby = { mode: null, code: '', status: '', err: '' };
function renderOnline() {
  const ok = NET.canWebRTC();
  $('#s-online').innerHTML = `<h2 style="font-size:34px;margin:6px 0 2px">Batalha online</h2>
  <p style="margin:0 0 12px;color:#b9cfc0">Um cria a sala e manda o código. O outro digita o código e entra. Funciona melhor no Wi-Fi de casa.</p>
  ${ok ? '' : '<div class="paper" style="padding:14px;margin-bottom:12px">Este navegador não deixa jogar online. Tente pelo Chrome ou pelo link do GitHub.</div>'}
  <div class="paper" style="padding:16px 20px;max-width:900px;margin-bottom:16px">${teamOpts()}</div>
  <div class="lobby">
    <div class="paper"><h3 style="margin:0 0 8px;font-size:24px">Criar sala</h3>
      ${lobby.mode === 'host' && lobby.code ? `<p style="margin:0">Código da sala:</p><div class="code">${esc(lobby.code)}</div><button class="btn ghost" id="cpy" style="margin-top:10px">Copiar código</button>` : `<button class="btn fire" id="hostB" ${ok ? '' : 'disabled'}>Criar sala</button>`}
      ${lobby.mode === 'host' ? `<p class="mut">${esc(lobby.status)}</p>` : ''}
    </div>
    <div class="paper"><h3 style="margin:0 0 8px;font-size:24px">Entrar numa sala</h3>
      <div style="display:flex;gap:8px"><input type="text" id="codeIn" maxlength="4" placeholder="ABCD" value="${esc(lobby.mode === 'join' ? lobby.code : '')}" style="text-transform:uppercase;font-weight:800;letter-spacing:4px"><button class="btn" id="joinB" ${ok ? '' : 'disabled'}>Entrar</button></div>
      ${lobby.mode === 'join' ? `<p class="mut">${esc(lobby.status)}</p>` : ''}
    </div>
  </div>
  ${lobby.err ? `<div class="paper" style="padding:14px;margin-top:14px;max-width:900px"><b>Ops:</b> ${esc(lobby.err)} <button class="btn ghost" data-go="ai" style="min-height:40px;margin-left:8px">Jogar contra o computador</button></div>` : ''}`;
  bindTeamOpts(renderOnline);
  const hb = $('#hostB'); if (hb) hb.onclick = () => { SFX.click(); openLobby('host'); };
  $('#joinB').onclick = () => { const c = $('#codeIn').value.trim().toUpperCase(); if (c.length !== 4) return toast('O código tem 4 letras.'); SFX.click(); openLobby('join', c); };
  $('#codeIn').onkeydown = e => { if (e.key === 'Enter') $('#joinB').click(); };
  const cp = $('#cpy'); if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(lobby.code).then(() => toast('Código copiado!'), () => toast('Copie à mão: ' + lobby.code)); } catch (e) { toast('Copie à mão: ' + lobby.code); } };
}
function openLobby(mode, code) {
  if (lobbyNet) lobbyNet.close();
  lobby = { mode, code: code || '', status: mode === 'host' ? 'Criando sala' : 'Procurando a sala...', err: '' };
  const team = pickTeam(), me = mode === 'host' ? 0 : 1;
  let b = null, foe = null, started = false, wants = [false, false];
  const net = lobbyNet = new NET.Net({
    onCode(c) { lobby.code = c; lobby.status = 'Esperando seu amigo entrar...'; renderOnline(); },
    onOpen() { lobby.status = 'Conectado! Começando...'; if (!started) renderOnline(); net.send({ t: 'hello', v: 1, name: S.name, team }); },
    onError(m) { lobby.err = m; lobby.status = ''; if (!started) renderOnline(); else toast(m); },
    onClose() {
      if (started && BC && BC.net === net && BC.view && BC.view.winner === null) modal(`<h2>Conexão perdida</h2><p>Seu amigo saiu da partida ou a internet caiu.</p><div class="row"><button class="btn" id="mBack">Voltar ao menu</button></div>`), $('#mBack').onclick = () => { closeModal(); go('menu'); };
      else if (started && BC && BC.net === net) toast('Seu amigo saiu.');
    },
    onData(d) {
      if (!d || typeof d !== 'object') return;
      if (d.t === 'full') { lobby.err = 'Essa sala já está cheia.'; renderOnline(); return; }
      if (d.t === 'chat' && BC && BC.net === net) { logLine(`${BC.names[1 - me]}: ${String(d.msg).slice(0, 120)}`, 'chat'); return; }
      if (mode === 'host') {
        if (d.t === 'hello' && !b) { foe = { name: String(d.name || 'Amigo').slice(0, 16), team: validTeam(d.team) || ENG.randomTeam() }; begin(); }
        else if (d.t === 'choose' && b) { const r = b.choose(1, d.c); if (r) push(r); }
        else if (d.t === 'forfeit' && b) push(b.forfeit(1));
        else if (d.t === 'rematch') { wants[1] = true; rematchCheck(); }
      } else {
        if (d.t === 'update') {
          if (d.start) { started = true; startBattle(1, d.names, guestCtrl, true, net); }
          if (BC && BC.net === net) deliver(d.ev, d.view);
        } else if (d.t === 'rematch') toast('Seu amigo quer revanche!');
      }
    }
  });
  function begin() {
    const names = [S.name, foe.name];
    b = new ENG.Battle([team, foe.team], names); wants = [false, false];
    started = true;
    startBattle(0, names, hostCtrl, true, net);
    const ev = b.start(), view = b.view();
    deliver(ev, view); net.send({ t: 'update', start: true, names, ev, view });
  }
  function push(ev) { const view = b.view(); deliver(ev, view); net.send({ t: 'update', ev, view }); }
  function rematchCheck() { if (wants[0] && wants[1]) begin(); else if (wants[1]) toast('Seu amigo quer revanche!'); }
  const hostCtrl = {
    choose(c) { const r = b.choose(0, c); if (r === false) return toast('Essa escolha não vale agora.'); if (r) push(r); },
    forfeit() { if (b) push(b.forfeit(0)); },
    rematch() { wants[0] = true; closeModal(); toast('Pedido de revanche enviado.'); rematchCheck(); },
    chat(m) { net.send({ t: 'chat', msg: m }); }
  };
  const guestCtrl = {
    choose(c) { net.send({ t: 'choose', c }); },
    forfeit() { net.send({ t: 'forfeit' }); },
    rematch() { net.send({ t: 'rematch' }); closeModal(); toast('Pedido de revanche enviado.'); },
    chat(m) { net.send({ t: 'chat', msg: m }); }
  };
  renderOnline();
  (mode === 'host' ? net.host() : net.join(code)).catch(e => { lobby.err = e.message; renderOnline(); });
}

/* ---------- tela de batalha ---------- */
let BC = null;
function trees(seed, h, col) {
  let d = 'M0 30 L0 ' + h, x = 0, r = seed;
  while (x < 160) { r = (r * 9301 + 49297) % 233280; const w = 6 + (r % 9), top = h - 8 - (r % 10); d += ` L${x + w / 2} ${top} L${x + w} ${h}`; x += w; }
  return `<path d="${d} L160 30Z" fill="${col}"/>`;
}
function leaveBattle() { if (BC) { BC.dead = true; if (BC.net) { BC.net.close(); if (lobbyNet === BC.net) lobbyNet = null; } BC = null; } closeModal(); }
function startBattle(me, names, ctrl, online, net) {
  if (BC) { BC.dead = true; }
  BC = { me, names, ctrl, online, net, queue: [], playing: false, view: null, pend: null, disp: [{}, {}], ended: false };
  document.querySelectorAll('.scr').forEach(s => s.hidden = s.id !== 's-battle');
  closeModal();
  $('#s-battle').innerHTML = `<div class="battle"><div>
    <div class="field" id="field">
      <svg class="bgsvg" viewBox="0 0 160 30" preserveAspectRatio="none">${trees(7, 22, '#3a3560')}${trees(3, 27, '#1f3b2c')}</svg>
      <div class="ov sol"></div><div class="ov chuva"></div><div class="ov lua"></div>
      <div class="plat p1"></div><div class="plat p0"></div>
      <div class="mon m1 hide" id="mon1"></div><div class="mon m0 hide" id="mon0"></div>
      <div class="hpbox h1" id="hp1"></div><div class="hpbox h0" id="hp0"></div>
      <div class="party q1" id="pt1"></div><div class="party q0" id="pt0"></div>
      <span class="hz z1" id="hz1" hidden>Espinhos</span><span class="hz z0" id="hz0" hidden>Espinhos</span>
      <span class="fieldtag" id="ftag" hidden></span>
    </div>
    <div class="paper ctrl" id="ctrl"><div class="wait dots">A batalha vai começar</div></div>
  </div>
  <div class="side">
    <div class="paper log" id="log" aria-live="polite"></div>
    ${online ? '<div class="chatrow"><input type="text" id="chatIn" maxlength="120" placeholder="Mandar mensagem"><button class="btn" id="chatB" style="min-height:40px">Enviar</button></div>' : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="chip" id="fastB" aria-pressed="${S.fast}">${S.fast ? 'Velocidade: rápida' : 'Velocidade: normal'}</button><button class="chip" id="ffB">Desistir</button></div>
  </div></div>`;
  $('#fastB').onclick = e => { S.fast = !S.fast; store.set('rapido', S.fast); e.target.textContent = S.fast ? 'Velocidade: rápida' : 'Velocidade: normal'; e.target.setAttribute('aria-pressed', S.fast); };
  $('#ffB').onclick = () => { if (BC.view && BC.view.winner === null) confirmBox('Desistir?', 'A vitória vai para o oponente.', () => BC.ctrl.forfeit()); };
  if (online) {
    const send = () => { const v = $('#chatIn').value.trim(); if (!v) return; BC.ctrl.chat(v); logLine(`${BC.names[me]}: ${v}`, 'chat'); $('#chatIn').value = ''; };
    $('#chatB').onclick = send; $('#chatIn').onkeydown = e => { if (e.key === 'Enter') send(); };
  }
}
const pos = s => s === BC.me ? 0 : 1;
function logLine(t, cls = '') { const L = $('#log'); if (!L) return; const p = document.createElement('p'); p.className = cls; p.textContent = t; L.appendChild(p); L.scrollTop = L.scrollHeight; }
function deliver(ev, view) {
  if (!BC || !ev) return;
  BC.queue.push(...ev); BC.pend = view;
  if (!BC.playing) pump();
}
async function pump() {
  const me = BC; me.playing = true; drawCtrl(true);
  while (me.queue.length && !me.dead) { await play(me.queue.shift()); }
  if (me.dead) return;
  me.playing = false; me.view = me.pend; syncView(); drawCtrl(false);
}
function hpClass(p) { return p <= 20 ? 'low' : p <= 50 ? 'mid' : ''; }
function drawHP(s) {
  const d = BC.disp[s], m = d.mon; if (!m) return;
  const p = pct(m.hp, m.maxhp), b = d.boosts || {};
  const tags = [];
  if (m.status) tags.push(`<span class="tag" style="background:${STATUS[m.status].c}">${STATUS[m.status].full}</span>`);
  if (d.conf) tags.push('<span class="tag" style="background:#d9539c">confuso</span>');
  for (const k in b) if (b[k]) tags.push(`<span class="tag ${b[k] > 0 ? 'bu' : 'bd'}">${STATN[k]} ${b[k] > 0 ? '+' : ''}${b[k]}</span>`);
  $('#hp' + pos(s)).innerHTML = `<div class="nm"><span>${esc(m.name)}</span><small>${m.types.map(t => `<span class="tp" style="background:${(TYPES[t] || TYPES.Neutro).c};font-size:10px;padding:0 5px">${esc(t)}</span>`).join(' ')}</small></div>
    <div class="hpbar"><i class="${hpClass(p)}" style="width:${p}%"></i></div>
    <div class="tags"><span style="font-size:12px;font-weight:800">${p}%</span>${tags.join('')}</div>`;
}
function drawParty() {
  if (!BC.view) return;
  BC.view.sides.forEach((sd, s) => {
    $('#pt' + pos(s)).innerHTML = sd.mons.map(m => `<i class="${m.fainted ? 'dead' : m.hp < m.maxhp / 2 ? 'hurt' : ''}" title="${esc(m.name)}"></i>`).join('');
    $('#hz' + pos(s)).hidden = !sd.hazard;
  });
}
function setField(f) {
  const el = $('#field'); el.classList.remove('f-sol', 'f-chuva', 'f-lua');
  const t = $('#ftag');
  if (f) { el.classList.add('f-' + f.k); t.hidden = false; t.textContent = `${FIELDS[f.k].n} · ${f.turns} turno${f.turns > 1 ? 's' : ''}`; } else t.hidden = true;
}
function syncView() {
  const v = BC.view; if (!v) return;
  v.sides.forEach((sd, s) => {
    const m = sd.mons[sd.act], d = BC.disp[s];
    if (!d.mon || d.mon.id !== m.id) { d.mon = { ...m }; $('#mon' + pos(s)).innerHTML = SPR.sprite(m.id); }
    Object.assign(d.mon, { hp: m.hp, maxhp: m.maxhp, status: m.status });
    d.boosts = { ...m.boosts }; d.conf = m.conf;
    const el = $('#mon' + pos(s)); el.classList.toggle('faint', m.fainted); if (!m.fainted) el.classList.remove('hide');
    drawHP(s);
  });
  setField(v.field); drawParty();
}
function spot(p) { return p === 0 ? { x: 25, y: 62 } : { x: 72, y: 26 }; }
function popup(s, text, color = '#fff') {
  const p = spot(pos(s)), el = document.createElement('div');
  el.className = 'pop'; el.textContent = text; el.style.left = p.x + '%'; el.style.top = p.y + '%'; el.style.color = color;
  $('#field').appendChild(el); setTimeout(() => el.remove(), 1000);
}
function burst(s, color, n = 12) {
  const p = spot(pos(s)), f = $('#field');
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i'); el.className = 'burst';
    const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 50;
    el.style.left = p.x + '%'; el.style.top = (p.y + 8) + '%'; el.style.background = color;
    el.style.setProperty('--dx', Math.cos(a) * r + 'px'); el.style.setProperty('--dy', Math.sin(a) * r + 'px');
    f.appendChild(el); setTimeout(() => el.remove(), 650);
  }
}
const cls = s => s === undefined ? '' : (s === BC.me ? 'me' : 'op');
async function play(e) {
  const f = $('#field'); if (!f) return;
  const d = e.s !== undefined ? BC.disp[e.s] : null, el = e.s !== undefined ? $('#mon' + pos(e.s)) : null;
  switch (e.k) {
    case 'start': logLine(e.txt, 'big'); await sleep(300); break;
    case 'turn': { const L = $('#log'); const p = document.createElement('p'); p.className = 'tn'; p.textContent = e.txt; L.appendChild(p); L.scrollTop = L.scrollHeight; await sleep(150); break; }
    case 'switch':
      logLine(e.txt, cls(e.s));
      d.mon = { ...e.mon }; d.boosts = {}; d.conf = false;
      el.classList.add('hide'); el.classList.remove('faint'); el.innerHTML = SPR.sprite(e.mon.id);
      drawHP(e.s); SFX.sw();
      await sleep(60); el.classList.remove('hide'); burst(e.s, '#fff6c0', 10); await sleep(550); break;
    case 'withdraw': logLine(e.txt, cls(e.s)); el.classList.add('hide'); await sleep(400); break;
    case 'move':
      logLine(e.txt, cls(e.s) + ' big');
      if (e.c !== 's') { el.classList.add('lunge'); await sleep(220); el.classList.remove('lunge'); }
      else { el.classList.add('glow'); burst(e.s, TYPES[e.t].c, 8); await sleep(450); el.classList.remove('glow'); }
      await sleep(120); break;
    case 'damage': {
      const m = d.mon; const before = m.hp; m.hp = e.hp; drawHP(e.s);
      const lost = pct(before - e.hp, m.maxhp);
      if (e.src === 'move') { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); burst(e.s, TYPES[e.mt] ? TYPES[e.mt].c : '#fff', e.eff > 1 ? 18 : 10); SFX.hit(e.eff); }
      else { logLine(e.txt, cls(e.s)); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); SFX.hit(1); }
      popup(e.s, `-${lost}%`, e.eff > 1 ? '#ffd23f' : '#fff');
      await sleep(e.src === 'move' ? 650 : 550); break;
    }
    case 'heal': d.mon.hp = e.hp; drawHP(e.s); logLine(e.txt, cls(e.s)); popup(e.s, `+${pct(e.amt, e.maxhp)}%`, '#8dff8a'); burst(e.s, '#8dff8a', 10); SFX.heal(); await sleep(550); break;
    case 'miss': logLine(e.txt, cls(e.s)); popup(1 - e.s, 'Errou!'); SFX.miss(); await sleep(550); break;
    case 'status': d.mon.status = e.st; drawHP(e.s); logLine(e.txt, cls(e.s)); popup(e.s, STATUS[e.st].full, STATUS[e.st].c); burst(e.s, STATUS[e.st].c, 10); SFX.status(); await sleep(600); break;
    case 'boost': d.boosts = d.boosts || {}; d.boosts[e.stat] = (d.boosts[e.stat] || 0) + e.n; drawHP(e.s); logLine(e.txt, cls(e.s)); popup(e.s, `${STATN[e.stat]} ${e.n > 0 ? '↑' : '↓'}`, e.n > 0 ? '#9fd2ff' : '#ffb0a0'); (e.n > 0 ? SFX.up : SFX.down)(); await sleep(550); break;
    case 'conf': d.conf = true; drawHP(e.s); logLine(e.txt, cls(e.s)); popup(e.s, 'confuso', '#ffb3e0'); SFX.status(); await sleep(550); break;
    case 'confend': d.conf = false; drawHP(e.s); logLine(e.txt, cls(e.s)); await sleep(350); break;
    case 'faint': logLine(e.txt, cls(e.s) + ' big'); d.mon.hp = 0; d.mon.status = null; drawHP(e.s); el.classList.add('faint'); SFX.faint(); await sleep(800); break;
    case 'field': logLine(e.txt); setField({ k: e.f, turns: e.turns }); SFX.status(); await sleep(700); break;
    case 'fieldend': logLine(e.txt); setField(null); await sleep(400); break;
    case 'hazard': logLine(e.txt, cls(e.s)); $('#hz' + pos(e.s)).hidden = false; await sleep(500); break;
    case 'ability': logLine(e.txt, cls(e.s)); popup(e.s, ABILITIES[e.ab].n, '#ffe27a'); await sleep(650); break;
    case 'protect': logLine(e.txt, cls(e.s)); el.classList.add('glow'); popup(e.s, 'Proteção!', '#9fd2ff'); await sleep(550); el.classList.remove('glow'); break;
    case 'protected': logLine(e.txt, cls(e.s)); popup(e.s, 'Bloqueou!', '#9fd2ff'); await sleep(550); break;
    case 'win': logLine(e.txt, 'big'); await sleep(400); break;
    case 'sleep': logLine(e.txt, cls(e.s)); popup(e.s, 'Zzz', '#d9e2ff'); await sleep(550); break;
    case 'par': logLine(e.txt, cls(e.s)); popup(e.s, 'paralisado!', STATUS.par.c); await sleep(550); break;
    case 'flinch': logLine(e.txt, cls(e.s)); popup(e.s, 'assustado!', '#fff'); await sleep(550); break;
    case 'wake': d.mon.status = null; drawHP(e.s); logLine(e.txt, cls(e.s)); await sleep(450); break;
    default: logLine(e.txt, cls(e.s)); await sleep(e.k === 'msg' ? 450 : 500);
  }
}

/* ---------- comandos ---------- */
let tipEl = null;
function tip(html, x, y) { hideTip(); tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.innerHTML = html; document.body.appendChild(tipEl); const w = tipEl.offsetWidth, h = tipEl.offsetHeight; tipEl.style.left = Math.min(innerWidth - w - 8, Math.max(8, x - w / 2)) + 'px'; tipEl.style.top = Math.max(8, y - h - 12) + 'px'; }
function hideTip() { if (tipEl) { tipEl.remove(); tipEl = null; } }
function effLabel(mt, types) { const e = LD.eff(mt, types); return e === 0 ? 'Não afeta' : e > 1 ? 'Super eficaz' : e < 1 ? 'Pouco eficaz' : ''; }
function drawCtrl(busy) {
  const c = $('#ctrl'); if (!c || !BC) return;
  hideTip();
  const v = BC.view;
  if (busy || !v) { if (!c.querySelector('.wait')) c.innerHTML = '<div class="wait dots">Batalhando</div>'; return; }
  if (v.winner !== null) { c.innerHTML = '<div class="wait">Fim de batalha</div>'; endModal(); return; }
  const me = BC.me, r = v.req[me], side = v.sides[me], foe = v.sides[1 - me], m = side.mons[side.act], fm = foe.mons[foe.act];
  const swBtns = (forced) => `<div class="sws">${side.mons.map((x, i) => `<button class="sw ${i === side.act ? 'cur' : ''}" data-sw="${i}" ${x.fainted || i === side.act ? 'disabled' : ''} aria-label="Trocar para ${esc(x.name)}">${SPR.sprite(x.id)}${esc(x.name)}<div class="mini"><i style="width:${pct(x.hp, x.maxhp)}%"></i></div></button>`).join('')}</div>`;
  if (r === 'move') {
    const usable = m.moves.filter(x => x.pp > 0).length;
    const mvBtns = usable ? m.moves.map((x, i) => {
      const M = MOVES[x.id], el = M.c === 's' ? '' : effLabel(M.t, fm.types);
      return `<button class="mv" data-mv="${i}" style="background:${TYPES[M.t].c}" ${x.pp ? '' : 'disabled'}><b>${M.n}</b>${el ? `<span class="ef">${el}</span>` : ''}<small><span>${M.t}</span><span>${M.c === 's' ? 'Status' : 'Força ' + M.p}</span><span>${x.pp}/${x.max} PP</span></small></button>`;
    }).join('') : `<button class="mv" data-mv="-1" style="background:${TYPES.Neutro.c}"><b>Esperneio</b><small>Acabaram os golpes!</small></button>`;
    c.innerHTML = `<div class="q"><b>O que ${esc(m.name)} vai fazer?</b><span class="mut" style="font-size:13px">Turno ${v.turn}</span></div><div class="mvs">${mvBtns}</div><div class="mut" style="margin-top:12px;font-size:13px;font-weight:800">Trocar de lenda</div>${swBtns()}`;
  } else if (r === 'switch') {
    c.innerHTML = `<div class="q"><b>${esc(m.name)} desmaiou. Quem entra agora?</b></div>${swBtns(true)}`;
  } else {
    c.innerHTML = `<div class="wait dots">Esperando ${esc(BC.names[1 - me])}</div>`; return;
  }
  c.querySelectorAll('[data-mv]').forEach(b => {
    const i = +b.dataset.mv;
    b.onclick = () => { SFX.click(); choose({ type: 'move', i }); };
    if (i >= 0) {
      const M = MOVES[m.moves[i].id], el = M.c === 's' ? '' : effLabel(M.t, fm.types);
      const html = `<b>${M.n}</b><br>${M.t} · ${M.c === 's' ? 'Status' : M.c === 'f' ? 'Físico' : 'Mágico'}${M.p ? ' · Força ' + M.p : ''} · Precisão ${M.a ? M.a + '%' : 'sempre acerta'}${M.pr ? ' · Prioridade +' + M.pr : ''}<br>${M.d}${el ? `<br><b>${el}</b> contra ${esc(fm.name)}` : ''}`;
      b.onmouseenter = () => { const r = b.getBoundingClientRect(); tip(html, r.left + r.width / 2, r.top); };
      b.onmouseleave = hideTip;
    }
  });
  c.querySelectorAll('[data-sw]').forEach(b => {
    const x = side.mons[+b.dataset.sw];
    b.onclick = () => { SFX.click(); choose({ type: 'switch', i: +b.dataset.sw }); };
    b.onmouseenter = () => { const r = b.getBoundingClientRect(); tip(`<b>${esc(x.name)}</b> ${esc(x.types.join('/'))}<br>Vida ${x.hp}/${x.maxhp}${x.status ? ' · ' + STATUS[x.status].full : ''}<br>${ABILITIES[x.ab].n}: ${ABILITIES[x.ab].d}<br>${x.moves.map(y => MOVES[y.id].n).join(', ')}`, r.left + r.width / 2, r.top); };
    b.onmouseleave = hideTip;
  });
}
function choose(c) {
  if (!BC || BC.playing) return;
  const ctrlEl = $('#ctrl'); ctrlEl.innerHTML = `<div class="wait dots">${BC.online ? 'Esperando ' + esc(BC.names[1 - BC.me]) : 'Batalhando'}</div>`;
  BC.ctrl.choose(c);
}
function endModal() {
  if (BC.ended) return; BC.ended = true;
  const w = BC.view.winner, win = w === BC.me, draw = w === -1;
  (win ? SFX.win : SFX.lose)();
  const alive = BC.view.sides[BC.me].mons.filter(m => !m.fainted).length;
  const newSecret = win && BC.level === 2 && unlock();
  modal(`<h2 style="color:${win ? '#3f9b3a' : draw ? '#a8702f' : '#c0392b'}">${draw ? 'Empate!' : win ? 'Vitória!' : 'Derrota'}</h2>
    <p>${draw ? 'Ninguém sobrou de pé.' : win ? `Você venceu com ${alive} lenda${alive > 1 ? 's' : ''} de pé.` : `${esc(BC.names[1 - BC.me])} venceu desta vez.`}</p>
    ${newSecret ? `<div class="paper" style="padding:10px;margin-top:10px;background:#fff2b8;display:flex;gap:10px;align-items:center;text-align:left"><span style="width:64px;flex:none">${SPR.sprite('purificador')}</span><span><b>Lenda secreta desbloqueada!</b><br>O Purificador já pode entrar no seu time.</span></div>` : ''}
    <div class="row"><button class="btn fire" id="mRe">Revanche</button><button class="btn ghost" id="mLog">Ver batalha</button><button class="btn ghost" id="mMenu">Menu</button></div>`);
  $('#mRe').onclick = () => { SFX.click(); BC.ctrl.rematch(); };
  $('#mLog').onclick = closeModal;
  $('#mMenu').onclick = () => { closeModal(); go('menu'); };
}

/* ---------- Lendário ---------- */
function renderDex() {
  const T = Object.keys(TYPES).filter(t => t !== 'Neutro');
  const names = ['Vida', 'Ataque', 'Defesa', 'Magia', 'Resist.', 'Veloc.'];
  $('#s-dex').innerHTML = `<h2 style="font-size:34px;margin:6px 0 2px">Lendário</h2>
  <p style="margin:0 0 12px;color:#b9cfc0">As lendas da arena, suas habilidades e a tabela de tipos.</p>
  <div class="dex">${Object.keys(LEGENDS).map(id => { const L = LEGENDS[id]; if (!open(id)) return `<div class="paper dexc lock">${SPR.sprite(id)}<div><h3>???</h3><p class="mut">${HINT}</p></div></div>`; return `<div class="paper dexc">${SPR.sprite(id)}<div><h3>${L.n}</h3><div>${L.types.map(tp).join(' ')}</div><p><b>${ABILITIES[L.ab].n}:</b> ${ABILITIES[L.ab].d}</p><p class="mut">${L.lore}</p><p style="font-size:12px">${L.b.map((v, i) => `${names[i]} <b>${v}</b>`).join(' · ')}</p></div></div>`; }).join('')}</div>
  <div class="paper chart"><h3 style="margin:0 0 6px;font-size:24px">Tabela de tipos</h3><p class="mut" style="margin:0 0 10px">Linha = tipo do golpe. Coluna = tipo de quem leva o golpe. Verde é dano dobrado, laranja é metade, preto não faz efeito.</p>
  <table><tr><th></th>${T.map(t => `<th>${tp(t)}</th>`).join('')}</tr>${T.concat('Neutro').map(a => `<tr><th style="text-align:right">${tp(a)}</th>${T.map(d => { const v = (CHART[a] || {})[d]; return v === undefined ? '<td></td>' : `<td class="${v === 2 ? 'x2' : v === 0 ? 'x0' : 'x5'}">${v === 2 ? '2×' : v === 0 ? '0' : '½'}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
}

go('menu');
window.ARENA = { go, startAI, get BC() { return BC; } };
}
