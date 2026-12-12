/* Budget Wars online client (app only): gives the game window.claude.use('db' | 'user' | 'room') on top of the FLIX online
   server, so the same code that runs in the claude.ai page works on a phone.
   Opened from its claude.ai link, window.claude.use already exists and nothing here runs.
   Server: flix-kick-up/server/src/net.js + budgetwars.js (Render service flix-kick-up-online, path /net).
   The free server forgets its data when it sleeps, so each phone puts back its own duels and votes of the last day. */
(function () {
  if (window.claude && window.claude.use) return;
  var URL = window.FLIX_NET_URL || 'wss://flix-kick-up-online.onrender.com/net';

  // stable anonymous player id for this install
  var uid = null, pid = null;
  try { uid = localStorage.getItem('flixNetUid'); } catch (e) {}
  if (!uid || !/^[a-z0-9]{8,40}$/.test(uid)) {
    uid = ''; var c = 'abcdefghijklmnopqrstuvwxyz0123456789';
    for (var i = 0; i < 20; i++) uid += c[Math.floor(Math.random() * c.length)];
    try { localStorage.setItem('flixNetUid', uid); } catch (e) {}
  }

  var ws = null, open = false, seq = 0, pending = {}, queue = [], backoff = 500, opening = null;
  var roomState = {}; // room -> {peer, peers, on: topic -> [fn]}

  function connect() {
    if (opening) return opening;
    opening = new Promise(function (resolve) {
      try { ws = new WebSocket(URL); } catch (e) { opening = null; retry(); return resolve(false); }
      var done = false;
      var to = setTimeout(function () { if (!done) { done = true; try { ws.close(); } catch (e) {} resolve(false); } }, 12000);
      ws.onopen = function () {
        open = true; backoff = 500;
        ws.send(JSON.stringify({ id: 'hello', op: 'hello', uid: uid }));
        for (var c in colls) raw({ op: 'csub', coll: c, sid: 'c-' + c });
        // restore collections and rooms after a reconnect
        for (var r in roomState) rejoin(r);
        var q = queue; queue = []; q.forEach(function (m) { ws.send(JSON.stringify(m)); });
        };
      ws.onmessage = function (e) {
        var m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.id === 'hello') { pid = m.pid || null; if (!done) { done = true; clearTimeout(to); resolve(!!pid); } return; }
        if (m.ev === 'msg' && roomState[m.room]) { (roomState[m.room].on[m.topic] || []).forEach(function (f) { try { f(m.data); } catch (x) {} }); return; }
        if (m.ev === 'coll') { gotColl(m); return; }
        if (m.id && pending[m.id]) { var p = pending[m.id]; delete pending[m.id]; clearTimeout(p.t); if (m.error) p.rej(new Error(m.error)); else p.res(m); return; }
        if (m.ev === 'peers' && roomState[m.room]) { roomState[m.room].peers = m.peers; roomState[m.room].listeners.forEach(function (f) { try { f(); } catch (x) {} }); }
      };
      ws.onclose = function () {
        open = false; opening = null;
        for (var id in pending) { pending[id].rej(new Error('disconnected')); clearTimeout(pending[id].t); } pending = {};
        if (!done) { done = true; clearTimeout(to); resolve(false); }
        retry();
      };
      ws.onerror = function () {};
    });
    return opening;
  }
  // reconnect on its own only while something is listening (a duel / live room / queued message). Otherwise the next
  // call() connects again, so an offline app does not keep dialing the server in the background.
  function busy() { for (var c in colls) return true; for (var r in roomState) return true; return queue.length > 0; }
  function retry() { if (!busy()) return; setTimeout(function () { if (!open && busy()) connect(); }, backoff); backoff = Math.min(backoff * 2, 15000); }
  function raw(m) { if (open && ws && ws.readyState === 1) ws.send(JSON.stringify(m)); else queue.push(m); }
  function call(op, args) {
    return connect().then(function () {
      return new Promise(function (res, rej) {
        var id = 'c' + (++seq);
        var t = setTimeout(function () { delete pending[id]; rej(new Error('timeout')); }, 10000);
        pending[id] = { res: res, rej: rej, t: t };
        raw(Object.assign({ id: id, op: op }, args || {}));
      });
    });
  }
  function snap(d) { return { exists: d != null, data: function () { return d == null ? undefined : d; } }; }

  // ---------- db: collection(name).onSnapshot(fn), .doc(id).get()/.set(data) ----------
  var colls = {};  // name -> {docs: Map, fns: []}
  function gotColl(m) {
    var name = m.sid.slice(2), c = colls[name]; if (!c) return;
    if (m.full) c.docs = new Map();
    (m.set || []).forEach(function (e) { c.docs.set(e[0], e[1]); });
    (m.del || []).forEach(function (id) { c.docs.delete(id); });
    c.ready = true;
    if (!c.t) c.t = setTimeout(function () {   // many votes may arrive together: tell the game once
      c.t = 0; var docs = []; c.docs.forEach(function (d, id) { docs.push({ id: id, data: function () { return d; } }); });
      c.fns.forEach(function (f) { try { f({ docs: docs }); } catch (x) {} }); putBack();
    }, 120);
  }
  var DAY = 24 * 3600 * 1000, mine = [];
  try { mine = JSON.parse(localStorage.getItem('bbNetMine') || '[]'); } catch (e) {}
  function saveMine() { var now = Date.now(); mine = mine.filter(function (x) { return now - x.d.t < (x.c === 'duels' ? 2 : 1) * DAY; }).slice(-200); try { localStorage.setItem('bbNetMine', JSON.stringify(mine)); } catch (e) {} }
  function putBack() {
    var D = colls.duels, V = colls.votes; if (!D || !V || !D.ready || !V.ready || !open) return;
    saveMine();
    mine.forEach(function (x) {
      if (x.busy || colls[x.c].docs.has(x.id) || (x.c === 'votes' && !D.docs.has(x.d.d))) return;
      x.busy = 1;
      call('cset', { coll: x.c, key: x.id, data: x.d }).then(function () { delete x.busy; }, function (e) {
        delete x.busy; if (!/disconnected|timeout|too many/.test(e.message)) { mine = mine.filter(function (y) { return y !== x; }); saveMine(); }
      });
    });
  }
  var db = {
    collection: function (name) {
      return {
        onSnapshot: function (fn) {
          var c = colls[name] || (colls[name] = { docs: new Map(), fns: [] }); c.fns.push(fn);
          if (c.fns.length === 1 && open) raw({ op: 'csub', coll: name, sid: 'c-' + name });
          return function () { c.fns = c.fns.filter(function (f) { return f !== fn; }); };
        },
        doc: function (id) {
          return {
            get: function () { return call('cget', { coll: name, key: id }).then(function (m) { return snap(m.data); }); },
            set: function (data) {
              return call('cset', { coll: name, key: id, data: data }).then(function () {
                if (name === 'duels' || name === 'votes') { mine.push({ c: name, id: id, d: data }); saveMine(); }
              });
            }
          };
        }
      };
    }
  };

  // ---------- user: id() = the public id the server gives this install ----------
  var user = { id: function () { return connect().then(function () { return pid; }); } };

  // ---------- room: join(name) -> {on(topic, fn), emit(topic, data), leave()} ----------
  function rejoin(name) {
    var st = roomState[name];
    call('join', { room: name }).then(function (m) {
      st.peer = m.peer; st.peers = m.peers;
      if (st.presence) raw({ op: 'presence', room: name, data: st.presence });
      st.listeners.forEach(function (f) { try { f(); } catch (x) {} });
    }, function () {});
  }
  var room = {
    join: function (name) {
      name = name.toLowerCase();
      return call('join', { room: name }).then(function (m) {
        var st = roomState[name] = { peer: m.peer, presence: null, peers: m.peers || [], listeners: new Set(), on: {} };
        return {
          on: function (topic, fn) { (st.on[topic] = st.on[topic] || []).push(fn); },
          // live messages are only worth sending now: while the line is down they are dropped, the game repeats its state
          emit: function (topic, data) { if (open && ws.readyState === 1) ws.send(JSON.stringify({ op: 'emit', room: name, topic: topic, data: data })); },
          leave: function () { if (roomState[name] === st) delete roomState[name]; return open ? call('leave', { room: name }).then(function () {}, function () {}) : Promise.resolve(); }
        };
      });
    }
  };

  window.claude = window.claude || {};
  window.claude.use = function (name) {
    if (name === 'db') return connect().then(function (ok) { return ok ? db : null; });
    if (name === 'user') return connect().then(function (ok) { return ok ? user : null; });
    if (name === 'room') return connect().then(function (ok) { return ok ? room : null; });
    return Promise.resolve(null);
  };
})();
