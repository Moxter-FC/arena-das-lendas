/* Arena das Lendas: conexão online entre amigos (PeerJS, ponto a ponto). */
(function (root) {
  const PREFIX = 'arena-lendas-v1-';
  const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.5/peerjs.min.js';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let loading = null;

  function load() {
    if (root.Peer) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise((ok, bad) => {
      const s = document.createElement('script');
      s.src = LIB; s.onload = () => root.Peer ? ok() : bad(new Error('lib'));
      s.onerror = () => { loading = null; bad(new Error('Não deu para carregar o módulo online. Confira a internet.')); };
      document.head.appendChild(s);
    });
    return loading;
  }
  const newCode = () => Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const ERR = {
    'peer-unavailable': 'Não achei essa sala. Confira o código.',
    'unavailable-id': 'Esse código já está em uso.',
    'network': 'Sem conexão com o servidor de salas.',
    'server-error': 'O servidor de salas está com problema. Tente de novo.',
    'browser-incompatible': 'Este navegador não suporta o modo online.',
    'disconnected': 'A conexão com o servidor caiu.',
    'webrtc': 'A conexão direta falhou. Algumas redes (4G, escola) bloqueiam o modo online.'
  };
  const msgOf = e => ERR[e && e.type] || (e && e.message) || 'Erro de conexão.';

  class Net {
    constructor(h) { this.h = h; this.peer = null; this.conn = null; this.code = null; this.closed = false; }
    async host(tries = 0) {
      await load();
      this.code = newCode();
      const p = this.peer = new root.Peer(PREFIX + this.code, { debug: 0 });
      p.on('open', () => this.h.onCode && this.h.onCode(this.code));
      p.on('connection', c => {
        if (this.conn) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 300); }); return; }
        this.bind(c);
      });
      p.on('error', e => {
        if (e.type === 'unavailable-id' && tries < 4) { p.destroy(); this.host(tries + 1); return; }
        this.h.onError && this.h.onError(msgOf(e));
      });
      p.on('disconnected', () => { if (!this.closed && !this.conn) p.reconnect(); });
    }
    async join(code) {
      await load();
      this.code = code.toUpperCase().replace(/[^A-Z]/g, '');
      const p = this.peer = new root.Peer({ debug: 0 });
      let opened = false;
      const timer = setTimeout(() => { if (!opened) this.h.onError && this.h.onError('A sala não respondeu. Confira o código, ou a rede pode estar bloqueando o modo online.'); }, 15000);
      p.on('open', () => {
        const c = p.connect(PREFIX + this.code, { reliable: true });
        c.on('open', () => { opened = true; clearTimeout(timer); });
        this.bind(c);
      });
      p.on('error', e => { clearTimeout(timer); this.h.onError && this.h.onError(msgOf(e)); });
    }
    bind(c) {
      this.conn = c;
      c.on('open', () => this.h.onOpen && this.h.onOpen());
      c.on('data', d => this.h.onData && this.h.onData(d));
      c.on('close', () => { if (!this.closed) this.h.onClose && this.h.onClose(); });
      c.on('error', () => { if (!this.closed) this.h.onClose && this.h.onClose(); });
    }
    send(d) { try { if (this.conn && this.conn.open) this.conn.send(d); } catch (e) { } }
    close() { this.closed = true; try { this.conn && this.conn.close(); } catch (e) { } try { this.peer && this.peer.destroy(); } catch (e) { } this.conn = null; this.peer = null; }
  }
  root.NET = { Net, load, canWebRTC: () => typeof RTCPeerConnection !== 'undefined' };
})(window);
