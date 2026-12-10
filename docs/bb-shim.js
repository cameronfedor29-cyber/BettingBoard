/* BettingBoard account layer.
   Gives the page the same two things it used to get from Claude: `claude.use('db')` and
   `claude.use('user')`, now backed by Firebase (see bb-firebase.js), plus a sign-in dialog
   and an account chip in the page header. Loaded before the page script. */
(function () {
  'use strict';
  var CFG = window.BB_CONFIG || {};
  var FB = CFG.firebase || {};
  var admins = (CFG.admins || []).map(function (x) { return String(x).trim().toLowerCase(); }).filter(Boolean);
  var TEST = window.__BB_TEST || {};
  var backend = window.__BB_BACKEND || null;
  if (!backend && typeof window.BB_MAKE_BACKEND === 'function' && FB.apiKey && FB.projectId) {
    try { backend = window.BB_MAKE_BACKEND(FB); } catch (e) { backend = null; }
  }
  // No backend: leave `claude` undefined. The page then runs in "this device only" mode.
  if (!backend) { window.bbAuth = { configured: false, open: function () {}, user: function () { return null; } }; return; }

  var cur = null, booted = null, resolved = false, resolveReady;
  var readyP = new Promise(function (r) { resolveReady = r; });
  function reload() { if (TEST.reload) TEST.reload(); else location.reload(); }

  function isAdmin(u) { return !!(u && u.verified && u.email && admins.indexOf(String(u.email).toLowerCase()) >= 0); }

  backend.auth.onChange(function (u) {
    cur = u || null;
    if (!resolved) { resolved = true; booted = cur; resolveReady(); renderChip(); return; }
    if ((cur && cur.uid) !== (booted && booted.uid)) reload();   // signed in or out: start the page fresh
    else renderChip();
  });
  // Offline or blocked: don't leave the page waiting forever.
  setTimeout(function () { if (!resolved) { resolved = true; booted = null; resolveReady(); renderChip(); } }, TEST.authWait || 8000);

  /* ---------- database facade (same shape the page used on Claude) ---------- */
  var SEG = /^[A-Za-z0-9_\-.~:@+]{1,200}$/;
  function cleanPath(p, wantDoc) {
    var s = String(p == null ? '' : p).split('/').filter(function (x) { return x !== ''; });
    if (!s.length || s.length > 16 || s.some(function (x) { return !SEG.test(x) || x === '.' || x === '..'; })) throw new TypeError('Bad path: ' + p);
    if (wantDoc ? s.length % 2 !== 0 : s.length % 2 === 0) throw new TypeError('Wrong path depth: ' + p);
    return s.join('/');
  }
  function plain(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isEmptyObj(v) { return plain(v) && !Object.keys(v).length; }
  // update(): nested objects merge field by field, everything else (arrays too) replaces that field.
  function flat(o, pre, out) {
    Object.keys(o).forEach(function (k) {
      var v = o[k], p = pre.concat([k]);
      if (plain(v)) { if (!isEmptyObj(v)) flat(v, p, out); } else if (v !== undefined) out.push({ p: p, v: v });
    });
    return out;
  }
  function body(d) {
    if (!plain(d)) throw { code: 'invalid_argument', message: 'A document must be an object.' };
    var s = JSON.parse(JSON.stringify(d));   // plain JSON only, like the page expects
    return s;
  }
  function wrapDoc(r) {
    var d = r.exists ? Object.freeze(r.data || {}) : undefined;
    return { id: r.id, exists: !!r.exists, data: function () { return d; }, metadata: { fromCache: !!r.fromCache, hasPendingWrites: !!r.pending } };
  }
  function wrapCol(c) {
    var docs = c.docs.map(wrapDoc);
    return {
      docs: docs, size: docs.length, empty: !docs.length,
      docChanges: function () { return docs.map(function (d, i) { return { type: 'added', doc: d, oldIndex: -1, newIndex: i }; }); },
      metadata: { fromCache: !!c.fromCache, hasPendingWrites: !!c.pending }
    };
  }
  function needUser() { if (!cur) return Promise.reject({ code: 'unauthenticated', message: 'Sign in first.' }); return null; }
  function docRef(path) {
    var p = cleanPath(path, true), id = p.split('/').pop();
    return {
      id: id, path: p,
      get: function () { return backend.fs.get(p).then(wrapDoc); },
      set: function (d) { return needUser() || (function () { try { return backend.fs.set(p, body(d)); } catch (e) { return Promise.reject(e); } })(); },
      update: function (d) { return needUser() || (function () { try { return backend.fs.update(p, flat(body(d), [], [])); } catch (e) { return Promise.reject(e); } })(); },
      delete: function () { return needUser() || backend.fs.del(p); },
      onSnapshot: function (next, err) { return backend.fs.watchDoc(p, function (r) { next(wrapDoc(r)); }, err); },
      collection: function (c) { return colRef(p + '/' + c); }
    };
  }
  function colRef(path) {
    var p = cleanPath(path, false);
    return {
      path: p,
      doc: function (id) { return docRef(p + '/' + id); },
      get: function () {
        return new Promise(function (res, rej) {
          var done = false, off = backend.fs.watchCol(p, function (c) { if (done) return; done = true; if (off) { try { off(); } catch (e) {} } res(wrapCol(c)); }, function (e) { done = true; rej(e); });
          if (done && off) { try { off(); } catch (e) {} }
        });
      },
      onSnapshot: function (next, err) { return backend.fs.watchCol(p, function (c) { next(wrapCol(c)); }, err); }
    };
  }
  var DB = Object.freeze({ doc: docRef, collection: colRef });
  var USER = Object.freeze({
    id: function () { return Promise.resolve(cur ? cur.uid : null); },
    can: function (what) { return Promise.resolve(what === 'data.write' ? !!cur : false); },
    canEdit: function () { return Promise.resolve(isAdmin(cur)); },
    isOwner: function () { return Promise.resolve(isAdmin(cur)); }
  });

  window.claude = {
    use: function (name) {
      if (name === 'user') return readyP.then(function () { return USER; });
      // Signed out: no shared data. The page shows its "sign in" state.
      if (name === 'db') return readyP.then(function () { return cur ? DB : null; });
      return Promise.resolve(null);
    }
  };

  /* ---------- account chip + sign-in dialog ---------- */
  var css = [
    '.bbacct{position:relative;z-index:2;display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:8px 12px;margin:0 0 12px;font-size:.85rem;color:var(--chalk2,#cfd6df)}',
    '.bbacct b{font-weight:600;color:var(--chalk,#f3f0e8);overflow-wrap:anywhere}',
    '.bbacct button{min-height:36px;padding:6px 14px;border-radius:999px;border:1px solid var(--rim,rgba(255,255,255,.3));background:transparent;color:var(--chalk,#f3f0e8);font:inherit;cursor:pointer}',
    '.bbacct button.bbp1{background:var(--lamp,#f5b82e);border-color:var(--lamp,#f5b82e);color:#1a1405;font-weight:600}',
    '.bbacct button:focus-visible,.bbdlg button:focus-visible,.bbdlg input:focus-visible{outline:3px solid var(--lamp,#f5b82e);outline-offset:2px}',
    '.bbov{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)}',
    '.bbdlg{position:relative;box-sizing:border-box;width:100%;max-width:380px;max-height:calc(100vh - 32px);overflow:auto;background:var(--card,#fff);color:var(--ink,#17191c);border:1px solid var(--line,#e2e0d8);border-radius:16px;padding:22px 20px 18px}',
    '.bbdlg h2{margin:0 36px 4px 0;font:700 1.35rem/1.2 Georgia,serif}',
    '.bbdlg p{margin:6px 0;line-height:1.45;font-size:.92rem}',
    '.bbdlg .bbmu{color:var(--mute,#5f656b)}',
    '.bbdlg .bbx{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:transparent;color:var(--ink,#17191c);font-size:1.6rem;line-height:1;cursor:pointer;border-radius:12px}',
    '.bbdlg .bbg,.bbdlg .bbs{display:block;width:100%;min-height:46px;margin:12px 0 0;padding:10px 14px;border-radius:12px;font:600 1rem system-ui,sans-serif;cursor:pointer}',
    '.bbdlg .bbg{background:transparent;color:var(--ink,#17191c);border:1px solid var(--ink,#17191c)}',
    '.bbdlg .bbs{background:var(--solid,#0a6a4d);color:var(--bg,#fff);border:1px solid var(--solid,#0a6a4d)}',
    '.bbdlg button[disabled]{opacity:.6;cursor:default}',
    '.bbdlg .bbor{display:flex;align-items:center;gap:10px;margin:14px 0 2px;color:var(--mute,#5f656b);font-size:.85rem}',
    '.bbdlg .bbor::before,.bbdlg .bbor::after{content:"";flex:1;height:1px;background:var(--line,#e2e0d8)}',
    '.bbdlg label{display:block;margin:10px 0 0;font-size:.88rem;font-weight:600}',
    '.bbdlg input{display:block;box-sizing:border-box;width:100%;min-height:46px;margin-top:4px;padding:8px 12px;border:1px solid var(--mute,#5f656b);border-radius:10px;background:var(--bg,#fff);color:var(--ink,#17191c);font:400 16px system-ui,sans-serif}',
    '.bbdlg .bbm{min-height:1.3em;margin:10px 0 0;color:var(--bad,#b3261e);font-weight:600}',
    '.bbdlg .bbm.ok{color:var(--solid,#0a6a4d)}',
    '.bbdlg .bbl{display:inline-block;min-height:44px;padding:10px 4px;border:0;background:transparent;color:var(--ink,#17191c);font:inherit;text-decoration:underline;cursor:pointer}',
    '.bbdlg .bbf{margin-top:12px;color:var(--mute,#5f656b);font-size:.78rem}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function who(u) { var n = u.name || u.email || 'your account'; return n.length > 30 ? n.slice(0, 29) + '…' : n; }

  function renderChip() {
    var host = document.querySelector('.mast');
    if (!host) return;
    var box = document.getElementById('bbacct');
    if (!box) { box = document.createElement('div'); box.id = 'bbacct'; box.className = 'bbacct'; host.insertBefore(box, host.firstChild); }
    var h = cur
      ? '<span>Signed in as <b>' + esc(who(cur)) + '</b></span><button type="button" data-bb="out">Sign out</button>'
      : '<button type="button" class="bbp1" data-bb="in">Sign in</button>';
    if (box.dataset.h !== h) { box.dataset.h = h; box.innerHTML = h; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#bbacct [data-bb]') : null;
    if (!b) return;
    if (b.dataset.bb === 'in') openDialog('in');
    else if (b.dataset.bb === 'out') { b.disabled = true; backend.auth.signOut().catch(function () { b.disabled = false; }); }
  });
  function ready() { renderChip(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();

  function errMsg(e) {
    var c = String((e && e.code) || '');
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'That email and password don’t match. Try again, or tap Forgot password.';
    if (/email-already-in-use/.test(c)) return 'That email already has an account. Tap Sign in instead.';
    if (/weak-password/.test(c)) return 'Use at least 8 characters for your password.';
    if (/invalid-email|missing-email/.test(c)) return 'Check the email address.';
    if (/too-many-requests/.test(c)) return 'Too many tries. Wait a few minutes and try again.';
    if (/popup-blocked|popup-closed|cancelled-popup|redirect-cancelled/.test(c)) return 'The Google window didn’t open. Try again, or use email below. If you opened this link inside another app, open it in Safari or Chrome.';
    if (/network-request-failed/.test(c)) return 'No connection. Check your internet and try again.';
    if (/operation-not-allowed/.test(c)) return 'This sign-in option isn’t turned on yet. Tell the host.';
    if (/unauthorized-domain/.test(c)) return 'This web address isn’t approved for sign-in yet. Tell the host.';
    return 'Couldn’t sign in. Try again.';
  }

  var dlg = null, lastFocus = null, lastClick = null;
  document.addEventListener('click', function (e) { lastClick = e.target && e.target.closest ? e.target.closest('button,a') : null; }, true);
  function closeDialog() {
    if (!dlg) return;
    document.removeEventListener('keydown', dlg.key, true);
    dlg.root.remove(); dlg = null;
    if (lastFocus && lastFocus.isConnected && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function openDialog(mode) {
    if (cur) return;
    if (dlg) closeDialog();
    lastFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : lastClick;
    var root = document.createElement('div');
    root.className = 'bbov';
    document.body.appendChild(root);
    dlg = { root: root, mode: mode === 'in' ? 'in' : 'up', busy: false };
    function draw() {
      var m = dlg.mode, up = m === 'up', rs = m === 'reset';
      root.innerHTML = '<div class="bbdlg" role="dialog" aria-modal="true" aria-labelledby="bbdt">' +
        '<button type="button" class="bbx" data-a="close" aria-label="Close">×</button>' +
        '<h2 id="bbdt">' + (rs ? 'Reset your password' : up ? 'Create your account' : 'Sign in') + '</h2>' +
        '<p class="bbmu">' + (rs ? 'We’ll email you a link to choose a new password.' : up ? 'Free. Your picks save by themselves, and friends see only your nickname.' : 'Welcome back. Your picks are waiting.') + '</p>' +
        (rs ? '' : '<button type="button" class="bbg" data-a="google">Continue with Google</button><div class="bbor"><span>or use email</span></div>') +
        '<form novalidate>' +
        '<label>Email<input type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false"></label>' +
        (rs ? '' : '<label>Password<input type="password" name="pw" autocomplete="' + (up ? 'new-password' : 'current-password') + '"' + (up ? ' aria-describedby="bbpw"' : '') + '></label>' + (up ? '<p class="bbmu" id="bbpw">At least 8 characters.</p>' : '')) +
        '<p class="bbm" role="alert"></p>' +
        '<button type="submit" class="bbs">' + (rs ? 'Email me a reset link' : up ? 'Create account' : 'Sign in') + '</button></form>' +
        (rs ? '<p><button type="button" class="bbl" data-a="in">Back to sign in</button></p>'
          : up ? '<p class="bbmu">Already have an account? <button type="button" class="bbl" data-a="in">Sign in</button></p>'
            : '<p class="bbmu"><button type="button" class="bbl" data-a="reset">Forgot password?</button> · New here? <button type="button" class="bbl" data-a="up">Create account</button></p>') +
        '<p class="bbf">Information only. Friendly pick-em, 21+. Help: 1-800-GAMBLER.</p></div>';
      var f = root.querySelector('input'); if (f) f.focus();
    }
    function msg(t, ok) { var p = root.querySelector('.bbm'); if (p) { p.textContent = t || ''; p.className = 'bbm' + (ok ? ' ok' : ''); } }
    function busy(b, label) {
      dlg.busy = b;
      [].forEach.call(root.querySelectorAll('.bbg,.bbs'), function (x) { x.disabled = b; });
      var s = root.querySelector('.bbs'); if (s) { if (b) { s.dataset.t = s.textContent; s.textContent = label || 'Working…'; } else if (s.dataset.t) s.textContent = s.dataset.t; }
    }
    function run(fn) {
      busy(true); msg('');
      var p; try { p = fn(); } catch (e) { p = Promise.reject(e); }
      p.then(function () { /* the page reloads when sign-in completes */ }, function (e) { busy(false); msg(errMsg(e)); });
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-a]') : null;
      if (e.target === root) { closeDialog(); return; }
      if (!b || dlg.busy) return;
      var a = b.dataset.a;
      if (a === 'close') closeDialog();
      else if (a === 'in' || a === 'up' || a === 'reset') { dlg.mode = a; draw(); }
      else if (a === 'google') run(function () { return backend.auth.google(); });
    });
    root.addEventListener('submit', function (e) {
      e.preventDefault();
      if (dlg.busy) return;
      var form = e.target, email = String(form.elements.email.value || '').trim(), pw = form.elements.pw ? String(form.elements.pw.value || '') : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg('Check the email address.'); form.elements.email.focus(); return; }
      if (dlg.mode === 'reset') {
        busy(true, 'Sending…'); msg('');
        backend.auth.reset(email).then(function () { busy(false); msg('If that email has an account, a reset link is on its way. Check your spam folder too.', true); },
          function (er) { busy(false); msg(errMsg(er)); });
        return;
      }
      if (dlg.mode === 'up' && pw.length < 8) { msg('Use at least 8 characters for your password.'); form.elements.pw.focus(); return; }
      if (!pw) { msg('Enter your password.'); form.elements.pw.focus(); return; }
      run(function () { return backend.auth.email(email, pw, dlg.mode === 'up'); });
    });
    dlg.key = function (e) {
      if (!dlg) return;
      if (e.key === 'Escape') { e.preventDefault(); closeDialog(); return; }
      if (e.key !== 'Tab') return;
      var f = [].slice.call(root.querySelectorAll('button:not([disabled]),input'));
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', dlg.key, true);
    draw();
  }

  window.bbAuth = {
    configured: true,
    ready: readyP,
    user: function () { return cur; },
    isAdmin: function () { return isAdmin(cur); },
    open: function (m) { openDialog(m); },
    signOut: function () { return backend.auth.signOut(); }
  };
})();
