/* audio-unlock — keep a WebAudio context running on phones. No deps.
 * Load in <head> FIRST (before intro-gate.js), so its listeners see every gesture.
 *
 * Rules it follows (all learned on real phones):
 *  - Only pointerup / touchend / click / keydown (and mousedown for mice) are user activations.
 *    touchstart and a touch pointerdown are NOT on Android Chrome, so they are not used.
 *  - The context gets suspended later (blur, app switch, call, rotation). resume() outside a
 *    gesture often fails, so EVERY gesture checks the state and resumes if needed. Never stop listening.
 *  - Optional watchdog: some iPhones report 'running' while the clock stands still; the next tap rebuilds.
 *
 * API: AudioUnlock.install({ create, onReady, onRebuild, suspendWhenHidden=true, watchdog=false }) -> api
 *      api.ctx (getter), api.kick(e), api.state(), AudioUnlock.log (array of states, for tests)
 */
(function () {
  'use strict';
  if (window.AudioUnlock) return;
  var EV = ['pointerup', 'touchend', 'click', 'keydown', 'mousedown'];
  var ctx = null, o = null, last = null, ready = false, stuck = 0, lastT = -1;
  var log = [];

  function ensure() {
    if (!ctx && o) {
      try { ctx = o.create ? o.create() : new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    return ctx;
  }
  function kick(e) {
    if (e && e === last) return ctx && ctx.state === 'running';
    last = e || null;
    if (!o) return false;
    if (e && e.type === 'mousedown' && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return false;
    var c = ensure();
    if (!c) return false;
    if (o.watchdog && stuck >= 2 && o.onRebuild) { // clock frozen: build a fresh context inside this gesture
      try { c.close(); } catch (x) {}
      ctx = null; stuck = 0; lastT = -1; c = ensure();
      if (!c) return false;
      try { o.onRebuild(c); } catch (x) {}
    }
    if (c.state !== 'running') { try { var p = c.resume(); if (p && p.catch) p.catch(function () {}); } catch (x) {} }
    log.push(c.state);
    if (log.length > 50) log.shift();
    if (!ready) {
      var check = function () { if (!ready && c.state === 'running') { ready = true; try { o.onReady && o.onReady(c); } catch (x) {} } };
      check(); try { c.addEventListener('statechange', check); } catch (x) {}
    }
    return c.state === 'running';
  }
  // registered at load time, capture phase, never removed
  EV.forEach(function (t) { window.addEventListener(t, kick, true); });
  // intro-gate (and other input blockers) call these hooks before they swallow an event
  (window.__gestureHooks = window.__gestureHooks || []).push(kick);

  document.addEventListener('visibilitychange', function () {
    if (!ctx || !o) return;
    try {
      if (document.hidden) { if (o.suspendWhenHidden !== false) ctx.suspend(); }
      else if (ctx.state !== 'running') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } // may fail; the next tap fixes it
    } catch (x) {}
  });
  setInterval(function () {
    if (!ctx || !o || !o.watchdog || document.hidden) { lastT = -1; stuck = 0; return; }
    if (ctx.state === 'running') { var t = ctx.currentTime; stuck = (lastT >= 0 && t - lastT < 0.3) ? stuck + 1 : 0; lastT = t; }
    else lastT = -1;
  }, 1000);

  window.AudioUnlock = {
    install: function (opts) {
      o = opts || {};
      if (o.context) ctx = o.context;
      return { get ctx() { return ensure(); }, kick: kick, state: function () { return ctx ? ctx.state : 'none'; } };
    },
    get ctx() { return ctx; },
    kick: kick,
    log: log,
  };
})();
