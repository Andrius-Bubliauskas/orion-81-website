/* (c) 2026 Andrius Bubliauskas. All rights reserved.
   The Repository File Knowledge Graph viewer (devlog/rfkg.html). Classic script, no library, no network request: it reads window.RFKG_HISTORY
   (assets/data/rfkg-history.js) and draws one node per file on a canvas. Every frame is one merged pull request of the game repository; a frame only
   shows or hides nodes, which sit in fixed places, so growth reads as dots appearing where they will stay.
   Keys: Left and Right step the frames; plus, minus and 0 zoom; Escape clears the selection. Link hash: #f=<frame number from 1>&n=<file path>&view=graph (the last scrolls to the graph). */
(function () {
  'use strict';

  var D = window.RFKG_HISTORY;
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;
  var cv = $('rf-canvas');
  if (!D || !cv || !cv.getContext) return;

  var N = D.nodes, E = D.edges, F = D.frames, A = D.areas, nF = F.length;
  var AREA_SLOT = { core: 1, tests: 2, engine: 4, present: 0, tools: 3, docs: 6, data: 7, root: 8, agent: 9 };
  var KINDS = ['Source file', 'Header', 'Test', 'Tool or build file', 'Document', 'Data file'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ctx = cv.getContext('2d');
  var wrap = $('rf-wrap');
  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function calm() { return !!(reduced && reduced.matches); }

  /* ---------- derived data ---------- */
  var adj = N.map(function () { return []; });
  E.forEach(function (e, k) { adj[e[0]].push(k); adj[e[1]].push(k); });
  var rBase = N.map(function (n) { return Math.min(11, 1.9 + Math.sqrt(n.s) * 0.5); });
  var order = N.map(function (n, i) { return i; }).sort(function (a, b) { return N[a].a - N[b].a || N[b].s - N[a].s; });
  var byPath = {};
  N.forEach(function (n, i) { byPath[n.id] = i; });
  var areaOn = A.map(function () { return true; });

  var fi = 0, prev = 0, animT = 1, animStart = 0;
  var sel = -1, hov = -1;
  var W = 0, H = 0, dpr = 1;
  var view = { s: 1, tx: 0, ty: 0, s0: 1 };
  var colours = [];
  var C = {};
  var grid = null, gridDirty = true;
  var raf = 0, tween = null;

  /* ---------- helpers ---------- */
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ', ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()) + ' UTC';
  }
  function frameName(i) {
    if (i < 0) return 'before the first pull request';
    var f = F[i];
    return f.n != null ? 'PR #' + f.n : 'the head of the trunk';
  }
  function present(i, f) { return ((N[i].m >> f) & 1) === 1; }
  function shown(i, f) { return present(i, f) && areaOn[N[i].a]; }
  function base(i) { var p = N[i].id; return p.slice(p.lastIndexOf('/') + 1); }

  function readColours() {
    var cs = getComputedStyle(root);
    colours = A.map(function (a, i) {
      var k = AREA_SLOT[a.id]; if (k == null) k = i % 10;
      return cs.getPropertyValue('--rf-a' + k).trim() || '#9aa8c0';
    });
    C.link = cs.getPropertyValue('--rf-link').trim() || 'rgba(155,165,181,.22)';
    C.hot = cs.getPropertyValue('--rf-link-hot').trim() || '#6cc3ff';
    C.bg = cs.getPropertyValue('--rf-canvas').trim() || '#0a0d13';
    C.fg = cs.getPropertyValue('--text').trim() || '#e8ecf2';
    C.mono = cs.getPropertyValue('--mono').trim() || 'monospace';
    C.newc = cs.getPropertyValue('--rf-new').trim() || '#fff';
  }

  /* ---------- geometry ---------- */
  function fit() {
    var m = Math.min(W, H);
    view.s0 = (m * 0.94) / 10000;
    view.s = view.s0;
    view.tx = (W - 10000 * view.s) / 2;
    view.ty = (H - 10000 * view.s) / 2;
  }
  function scr(i) { return [N[i].x * view.s + view.tx, N[i].y * view.s + view.ty]; }
  function radius(i) {
    var z = Math.pow(view.s / view.s0, 0.5);
    z = Math.max(0.75, Math.min(3.2, z));
    var f = Math.max(0.55, Math.min(1.25, Math.sqrt(Math.min(W, H) / 700)));
    return rBase[i] * z * f;
  }
  function resize() {
    var r = wrap.getBoundingClientRect();
    var nw = Math.max(120, Math.round(r.width)), nh = Math.max(120, Math.round(r.height));
    if (nw === W && nh === H && dpr === (window.devicePixelRatio || 1)) return;
    var first = W === 0;
    var cx = first ? 0 : (W / 2 - view.tx) / view.s, cy = first ? 0 : (H / 2 - view.ty) / view.s;
    W = nw; H = nh; dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var ratio = view.s / (view.s0 || 1);
    var k = W < 480 ? 1 : 1;
    if (first) { fit(); } else {
      view.s0 = (Math.min(W, H) * 0.94) / 10000;
      view.s = view.s0 * ratio * k;
      view.tx = W / 2 - cx * view.s; view.ty = H / 2 - cy * view.s;
    }
    schedule();
  }

  /* ---------- drawing ---------- */
  function schedule() { gridDirty = true; if (!raf) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0;
    if (animT < 1) {
      animT = Math.min(1, (now - animStart) / 550);
    }
    draw();
    if (animT < 1 || tween) raf = requestAnimationFrame(frame);
  }
  function nodeAlpha(i) {
    var inNow = shown(i, fi);
    if (animT >= 1) return inNow ? 1 : 0;
    var inPrev = shown(i, prev);
    if (inNow && inPrev) return 1;
    if (inNow) return animT;
    if (inPrev) return 1 - animT;
    return 0;
  }
  function draw() {
    if (tween) stepTween();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var n = N.length, i, e, k;
    var focus = hov >= 0 ? hov : sel;
    var near = null;
    if (focus >= 0) {
      near = {};
      adj[focus].forEach(function (ek) { near[E[ek][0] === focus ? E[ek][1] : E[ek][0]] = 1; });
    }
    var vx = [], vy = [];
    for (i = 0; i < n; i++) { var p = scr(i); vx[i] = p[0]; vy[i] = p[1]; }
    var pad = 20;
    /* links */
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.link;
    ctx.globalAlpha = focus >= 0 ? 0.45 : 1;
    ctx.beginPath();
    for (k = 0; k < E.length; k++) {
      e = E[k];
      if (((e[3] >> fi) & 1) === 0 || !areaOn[N[e[0]].a] || !areaOn[N[e[1]].a]) continue;
      var x1 = vx[e[0]], y1 = vy[e[0]], x2 = vx[e[1]], y2 = vy[e[1]];
      if ((x1 < -pad && x2 < -pad) || (y1 < -pad && y2 < -pad) || (x1 > W + pad && x2 > W + pad) || (y1 > H + pad && y2 > H + pad)) continue;
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (focus >= 0) {
      ctx.strokeStyle = C.hot; ctx.lineWidth = 1.6; ctx.beginPath();
      adj[focus].forEach(function (ek) {
        var q = E[ek];
        if (((q[3] >> fi) & 1) === 0 || !shown(q[0], fi) || !shown(q[1], fi)) return;
        ctx.moveTo(vx[q[0]], vy[q[0]]); ctx.lineTo(vx[q[1]], vy[q[1]]);
      });
      ctx.stroke();
    }
    /* nodes, one colour at a time */
    var glow = [];
    var cur = -1;
    var visible = [];
    for (var oi = 0; oi < n; oi++) {
      i = order[oi];
      var al = nodeAlpha(i);
      if (al <= 0) continue;
      var x = vx[i], y = vy[i];
      if (x < -pad || y < -pad || x > W + pad || y > H + pad) continue;
      var r = radius(i);
      if (N[i].a !== cur) { cur = N[i].a; ctx.fillStyle = colours[cur]; }
      var dim = focus >= 0 && i !== focus && !near[i];
      ctx.globalAlpha = al * (dim ? 0.35 : 1);
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      if (N[i].f0 === fi && animT >= 0) glow.push(i);
      visible.push(i);
    }
    /* glow of the files new in this frame */
    if (glow.length) {
      for (var g = 0; g < glow.length; g++) {
        i = glow[g];
        var rr = radius(i);
        ctx.globalAlpha = Math.min(1, animT) * 0.35;
        ctx.fillStyle = colours[N[i].a];
        ctx.beginPath(); ctx.arc(vx[i], vy[i], rr * 2.7 + 2, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = Math.min(1, animT) * 0.95;
        ctx.strokeStyle = C.newc; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(vx[i], vy[i], rr + 1.6, 0, 6.2832); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    /* rings for the selection, the hover and the neighbours */
    if (near) {
      ctx.strokeStyle = C.hot; ctx.lineWidth = 1.2;
      for (var q in near) {
        var qi = +q;
        if (!shown(qi, fi)) continue;
        ctx.beginPath(); ctx.arc(vx[qi], vy[qi], radius(qi) + 2.5, 0, 6.2832); ctx.stroke();
      }
    }
    [sel, hov].forEach(function (s, idx) {
      if (s < 0 || !shown(s, fi)) return;
      ctx.strokeStyle = C.fg; ctx.lineWidth = idx === 0 ? 2.4 : 1.6;
      ctx.beginPath(); ctx.arc(vx[s], vy[s], radius(s) + 4, 0, 6.2832); ctx.stroke();
    });
    /* names when zoomed in and few are on screen */
    if (view.s / view.s0 >= 3.2 && visible.length <= 90) {
      ctx.font = '11px ' + C.mono; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = C.bg;
      visible.forEach(function (j) {
        var tx = vx[j] + radius(j) + 4;
        ctx.strokeText(base(j), tx, vy[j]);
        ctx.fillStyle = C.fg; ctx.fillText(base(j), tx, vy[j]);
      });
    }
    /* hit grid */
    if (gridDirty) {
      grid = {};
      for (var vi = 0; vi < visible.length; vi++) {
        j = visible[vi];
        if (!shown(j, fi)) continue;
        var key = Math.floor(vx[j] / 28) * 4096 + Math.floor(vy[j] / 28);
        (grid[key] || (grid[key] = [])).push(j);
      }
      gridDirty = false;
      grid.x = vx; grid.y = vy;
    }
  }
  var j;

  function hit(px, py) {
    if (!grid) return -1;
    var cx = Math.floor(px / 28), cy = Math.floor(py / 28), best = -1, bd = 1e9;
    for (var dx = -1; dx <= 1; dx++) {
      for (var dy = -1; dy <= 1; dy++) {
        var lst = grid[(cx + dx) * 4096 + (cy + dy)];
        if (!lst) continue;
        for (var t = 0; t < lst.length; t++) {
          var i = lst[t];
          var ddx = grid.x[i] - px, ddy = grid.y[i] - py;
          var d = Math.sqrt(ddx * ddx + ddy * ddy) - radius(i);
          if (d <= 5 && d < bd) { bd = d; best = i; }
        }
      }
    }
    return best;
  }

  /* ---------- view changes ---------- */
  function zoomAt(px, py, factor) {
    var ns = Math.max(view.s0 * 0.7, Math.min(view.s0 * 60, view.s * factor));
    var f = ns / view.s;
    view.tx = px - (px - view.tx) * f;
    view.ty = py - (py - view.ty) * f;
    view.s = ns;
    schedule();
  }
  function resetView() { fit(); schedule(); }
  function centreOn(i, minZoom) {
    var target = { s: Math.max(view.s, view.s0 * (minZoom || 1)) };
    target.tx = W / 2 - N[i].x * target.s;
    target.ty = H / 2 - N[i].y * target.s;
    if (calm()) { view.s = target.s; view.tx = target.tx; view.ty = target.ty; schedule(); return; }
    tween = { from: { s: view.s, tx: view.tx, ty: view.ty }, to: target, t0: performance.now() };
    schedule();
  }
  function stepTween() {
    var t = Math.min(1, (performance.now() - tween.t0) / 320);
    var e = 1 - Math.pow(1 - t, 3);
    view.s = tween.from.s + (tween.to.s - tween.from.s) * e;
    view.tx = tween.from.tx + (tween.to.tx - tween.from.tx) * e;
    view.ty = tween.from.ty + (tween.to.ty - tween.from.ty) * e;
    gridDirty = true;
    if (t >= 1) tween = null;
  }

  /* ---------- frames ---------- */
  function setFrame(n, quiet) {
    n = Math.max(0, Math.min(nF - 1, n));
    prev = fi; fi = n;
    animT = (calm() || prev === fi) ? 1 : 0;
    animStart = performance.now();
    renderControls(quiet);
    renderLegend();
    if (sel >= 0) renderPanel();
    syncHash();
    schedule();
  }
  function delta(v, cls) {
    var e = h('em', cls || '', v);
    return e;
  }
  function renderControls(quiet) {
    var f = F[fi], pf = fi === 0 ? D.base : F[fi - 1];
    $('rf-step').textContent = 'Step ' + (fi + 1) + ' of ' + nF;
    var title = f.n != null ? 'PR #' + f.n + ': ' + f.title : f.title + ' (' + f.sha + ')';
    $('rf-title').textContent = title;
    var tail = fi === nF - 1 ? ' This is the current state of the trunk.' : '';
    $('rf-when').textContent = (f.n != null ? 'Merged ' : 'Head of the trunk, ') + when(f.at) + ' (commit ' + f.sha + ').' + tail;
    $('rf-prev').disabled = fi === 0;
    $('rf-next').disabled = fi === nF - 1;
    $('rf-fill').style.width = ((fi + 1) / nF * 100) + '%';
    var rows = [
      ['rf-c-files', f.files, '+' + num(f.add) + (f.del ? ' −' + num(f.del) : '')],
      ['rf-c-syms', f.symbols, (f.symbols >= pf.symbols ? '+' : '−') + num(Math.abs(f.symbols - pf.symbols))],
      ['rf-c-links', f.links, '+' + num(f.addLinks) + (f.delLinks ? ' −' + num(f.delLinks) : '')]
    ];
    rows.forEach(function (r) {
      var box = $(r[0]);
      box.textContent = '';
      box.appendChild(h('b', '', num(r[1])));
      box.appendChild(h('em', r[2].indexOf('−') === 0 ? 'neg' : '', r[2]));
    });
    var live = $('rf-live');
    live.textContent = 'Step ' + (fi + 1) + ' of ' + nF + '. ' + title + '. ' + num(f.files) + ' files, ' + num(f.add) + ' new' +
      (f.del ? ', ' + num(f.del) + ' removed' : '') + '; ' + num(f.symbols) + ' symbols; ' + num(f.links) + ' links.';
  }
  function renderLegend() {
    var box = $('rf-legend');
    box.textContent = '';
    var cnt = A.map(function () { return 0; });
    N.forEach(function (n, i) { if (present(i, fi)) cnt[n.a]++; });
    A.forEach(function (a, i) {
      var b = h('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', areaOn[i] ? 'true' : 'false');
      b.title = areaOn[i] ? 'Hide ' + a.name : 'Show ' + a.name;
      var sw = h('i'); sw.style.background = colours[i];
      b.appendChild(sw); b.appendChild(document.createTextNode(a.name + ' ')); b.appendChild(h('small', '', num(cnt[i])));
      b.addEventListener('click', function () {
        areaOn[i] = !areaOn[i];
        if (sel >= 0 && !areaOn[N[sel].a]) { sel = -1; renderPanel(); }
        renderLegend(); schedule();
      });
      box.appendChild(b);
    });
    var key = h('span', 'rf-key');
    key.appendChild(h('i')); key.appendChild(document.createTextNode('glow: new in this step'));
    box.appendChild(key);
  }

  /* ---------- panel ---------- */
  function select(i, opts) {
    opts = opts || {};
    if (i >= 0 && !present(i, fi)) {
      var n = N[i], to = n.f0 > fi ? n.f0 : (n.f1 != null ? n.f1 - 1 : fi);
      if (to < 0) to = 0;
      areaOn[n.a] = true;
      sel = i;
      setFrame(to, true);
    } else {
      if (i >= 0) areaOn[N[i].a] = true;
      sel = i;
      renderPanel(); renderLegend(); syncHash(); schedule();
    }
    if (i >= 0 && opts.focus) centreOn(i, 2.2);
    if (i >= 0 && opts.announce) $('rf-live').textContent = 'Selected ' + N[i].id + '. ' + N[i].w;
  }
  function renderPanel() {
    var p = $('rf-panel');
    p.textContent = '';
    p.setAttribute('data-open', sel >= 0 ? '1' : '0');
    var close = h('button', 'rf-close', '×');
    close.type = 'button'; close.setAttribute('aria-label', 'Close the file panel');
    close.addEventListener('click', function () { select(-1); });
    p.appendChild(close);
    if (sel < 0) {
      p.appendChild(h('h2', '', 'A file'));
      p.appendChild(h('p', 'rf-empty', 'Click or tap a dot, or find a file with the search box, to see what it is, what it holds and which files it is linked to.'));
      return;
    }
    var n = N[sel];
    p.appendChild(h('h2', '', 'Selected file'));
    p.appendChild(h('div', 'rf-path', n.id));
    var badges = h('div', 'rf-badges');
    var b1 = h('span', 'rf-badge'); var sw = h('i'); sw.style.background = colours[n.a]; b1.appendChild(sw); b1.appendChild(document.createTextNode(A[n.a].name));
    badges.appendChild(b1);
    badges.appendChild(h('span', 'rf-badge', KINDS[n.k]));
    p.appendChild(badges);
    p.appendChild(h('p', 'rf-what', n.w));
    var dl = h('dl');
    var row = function (k, v) { dl.appendChild(h('dt', '', k)); dl.appendChild(h('dd', '', v)); };
    row('Symbols', num(n.s) + (n.k === 4 ? ' (headings)' : ''));
    row('First seen', n.f0 < 0 ? 'Already there before PR #1' : (F[n.f0].n != null ? 'PR #' + F[n.f0].n : 'The head of the trunk') + ', ' + when(F[n.f0].at));
    if (n.f1 != null) row('Removed', 'In ' + frameName(n.f1) + ' (not in the head of the trunk)');
    if (!present(sel, fi)) row('This step', 'Not in this step');
    p.appendChild(dl);
    if (n.t && n.t.length) {
      p.appendChild(h('h3', '', n.k === 4 ? 'Main headings' : 'Best-connected symbols'));
      var chips = h('div', 'rf-chips');
      n.t.forEach(function (t) { chips.appendChild(h('span', '', t)); });
      p.appendChild(chips);
    }
    var links = adj[sel].map(function (k) {
      var e = E[k]; return { j: e[0] === sel ? e[1] : e[0], w: e[2], m: e[3] };
    }).sort(function (a, b) { return b.w - a.w; });
    p.appendChild(h('h3', '', 'Connected files (' + links.length + ')'));
    if (!links.length) { p.appendChild(h('p', 'rf-empty', 'No strong links to other files.')); return; }
    var ul = h('ul', 'rf-links');
    links.forEach(function (l) {
      var li = h('li');
      var b = h('button', ((l.m >> fi) & 1) ? '' : 'off', N[l.j].id);
      b.type = 'button';
      b.appendChild(h('b', '', 'weight ' + l.w));
      b.addEventListener('click', function () { select(l.j, { focus: true, announce: true }); });
      li.appendChild(b); ul.appendChild(li);
    });
    p.appendChild(ul);
  }

  /* ---------- tooltip ---------- */
  function tip(i, px, py) {
    var t = $('rf-tip');
    if (i < 0) { t.hidden = true; return; }
    t.textContent = '';
    t.appendChild(h('code', '', N[i].id));
    t.appendChild(h('span', '', N[i].w));
    t.hidden = false;
    var w = t.offsetWidth, hh = t.offsetHeight;
    var x = px + 14, y = py + 14;
    if (x + w > W - 4) x = Math.max(4, px - w - 14);
    if (y + hh > H - 4) y = Math.max(4, py - hh - 14);
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }

  /* ---------- pointer, wheel, keys ---------- */
  var ptrs = {}, nptr = 0, moved = 0, pinch = null, startPt = null;
  function local(ev) { var r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
  cv.addEventListener('pointerdown', function (ev) {
    cv.setPointerCapture(ev.pointerId);
    var p = local(ev);
    ptrs[ev.pointerId] = { x: p[0], y: p[1] };
    nptr = Object.keys(ptrs).length;
    if (nptr === 1) { moved = 0; startPt = p; tween = null; }
    if (nptr === 2) { pinch = pinchState(); moved = 99; }
    cv.classList.add('drag');
  });
  function pinchState() {
    var ks = Object.keys(ptrs), a = ptrs[ks[0]], b = ptrs[ks[1]];
    return { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  }
  cv.addEventListener('pointermove', function (ev) {
    var p = local(ev);
    if (!ptrs[ev.pointerId]) {
      if (ev.pointerType === 'mouse') {
        var i = hit(p[0], p[1]);
        if (i !== hov) { hov = i; cv.classList.toggle('hot', i >= 0); schedule(); }
        tip(i, p[0], p[1]);
      }
      return;
    }
    var o = ptrs[ev.pointerId];
    var dx = p[0] - o.x, dy = p[1] - o.y;
    ptrs[ev.pointerId] = { x: p[0], y: p[1] };
    if (nptr === 1) {
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 5) { view.tx += dx; view.ty += dy; tip(-1); schedule(); }
    } else if (nptr === 2 && pinch) {
      var np = pinchState();
      view.tx += np.cx - pinch.cx; view.ty += np.cy - pinch.cy;
      if (pinch.d > 0 && np.d > 0) zoomAt(np.cx, np.cy, np.d / pinch.d);
      pinch = np;
      schedule();
    }
  });
  function release(ev) {
    var was = ptrs[ev.pointerId];
    if (!was) return;
    var p = local(ev);
    delete ptrs[ev.pointerId];
    nptr = Object.keys(ptrs).length;
    if (nptr === 0) cv.classList.remove('drag');
    pinch = null;
    if (ev.type === 'pointerup' && nptr === 0 && moved <= 5) {
      var i = hit(p[0], p[1]);
      if (i >= 0) select(i, { announce: true }); else if (sel >= 0) select(-1);
    }
  }
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', release);
  cv.addEventListener('pointerleave', function (ev) {
    if (ev.pointerType === 'mouse' && hov >= 0) { hov = -1; tip(-1); schedule(); }
  });
  cv.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    var p = local(ev);
    var dy = ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaY;
    zoomAt(p[0], p[1], Math.exp(-dy * 0.0016));
  }, { passive: false });

  document.addEventListener('keydown', function (ev) {
    var t = ev.target, tag = t && t.tagName;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      if (ev.key === 'Escape') { $('rf-search').value = ''; fillResults(); }
      return;
    }
    if (ev.key === 'ArrowLeft') { if (fi > 0) setFrame(fi - 1); ev.preventDefault(); }
    else if (ev.key === 'ArrowRight') { if (fi < nF - 1) setFrame(fi + 1); ev.preventDefault(); }
    else if (ev.key === '+' || ev.key === '=') zoomAt(W / 2, H / 2, 1.4);
    else if (ev.key === '-' || ev.key === '_') zoomAt(W / 2, H / 2, 1 / 1.4);
    else if (ev.key === '0') resetView();
    else if (ev.key === 'Escape' && sel >= 0) select(-1);
  });
  $('rf-prev').addEventListener('click', function () { setFrame(fi - 1); });
  $('rf-next').addEventListener('click', function () { setFrame(fi + 1); });
  $('rf-zin').addEventListener('click', function () { zoomAt(W / 2, H / 2, 1.5); });
  $('rf-zout').addEventListener('click', function () { zoomAt(W / 2, H / 2, 1 / 1.5); });
  $('rf-zreset').addEventListener('click', resetView);

  /* ---------- search ---------- */
  var search = $('rf-search'), results = $('rf-results');
  function fillResults() {
    var q = search.value.trim().toLowerCase();
    results.textContent = '';
    if (!q) { results.hidden = true; return; }
    var words = q.split(/\s+/);
    var hits = [];
    for (var i = 0; i < N.length; i++) {
      var id = N[i].id.toLowerCase();
      var ok = words.every(function (w) { return id.indexOf(w) >= 0; });
      if (!ok) continue;
      hits.push(i);
    }
    hits.sort(function (a, b) {
      var pa = present(a, fi) ? 0 : 1, pb = present(b, fi) ? 0 : 1;
      var ba = base(a).toLowerCase().indexOf(q) >= 0 ? 0 : 1, bb = base(b).toLowerCase().indexOf(q) >= 0 ? 0 : 1;
      return pa - pb || ba - bb || N[a].id.length - N[b].id.length;
    });
    hits.slice(0, 8).forEach(function (i) {
      var b = h('button', '', N[i].id);
      b.type = 'button';
      if (!present(i, fi)) b.appendChild(h('small', '', N[i].f0 > fi ? 'added later, in ' + frameName(N[i].f0) : 'removed earlier'));
      b.addEventListener('click', function () { pick(i); });
      results.appendChild(b);
    });
    if (!hits.length) results.appendChild(h('small', '', 'No file matches.'));
    if (hits.length > 8) results.appendChild(h('small', '', hits.length - 8 + ' more: type more of the path.'));
    results.hidden = false;
    results._first = hits.length ? hits[0] : -1;
  }
  function pick(i) {
    search.value = ''; results.hidden = true;
    select(i, { focus: true, announce: true });
  }
  search.addEventListener('input', fillResults);
  search.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { ev.preventDefault(); if (results._first >= 0 && !results.hidden) pick(results._first); }
    else if (ev.key === 'ArrowDown') { var b = results.querySelector('button'); if (b) { b.focus(); ev.preventDefault(); } }
  });
  results.addEventListener('keydown', function (ev) {
    var t = ev.target;
    if (ev.key === 'ArrowDown' && t.nextElementSibling && t.nextElementSibling.tagName === 'BUTTON') { t.nextElementSibling.focus(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { if (t.previousElementSibling) t.previousElementSibling.focus(); else search.focus(); ev.preventDefault(); }
  });

  /* ---------- hash ---------- */
  function syncHash() {
    var h2 = '#f=' + (fi + 1) + (sel >= 0 ? '&n=' + encodeURIComponent(N[sel].id) : '');
    try { history.replaceState(null, '', h2); } catch (e) { /* some browsers refuse on file: addresses */ }
  }
  function readHash() {
    var out = { f: 0, n: -1 };
    var m = /f=(\d+)/.exec(location.hash);
    if (m) out.f = Math.max(0, Math.min(nF - 1, +m[1] - 1));
    var q = /n=([^&]+)/.exec(location.hash);
    if (q) { try { var id = decodeURIComponent(q[1]); if (byPath[id] != null) out.n = byPath[id]; } catch (e) { /* bad escape: ignore */ } }
    return out;
  }

  /* ---------- the bottom sheet: on a narrow screen the panel moves out of the page's sections, whose reveal effect would anchor a fixed box to the section ---------- */
  var panelEl = $('rf-panel'), stageEl = panelEl.parentNode;
  var narrowMq = window.matchMedia ? window.matchMedia('(max-width: 899px)') : null;
  function placePanel() {
    if (narrowMq && narrowMq.matches) { if (panelEl.parentNode !== document.body) document.body.appendChild(panelEl); }
    else if (panelEl.parentNode !== stageEl) stageEl.appendChild(panelEl);
  }
  if (narrowMq) { if (narrowMq.addEventListener) narrowMq.addEventListener('change', placePanel); placePanel(); }

  /* ---------- start ---------- */
  readColours();
  new MutationObserver(function () { readColours(); renderLegend(); renderPanel(); schedule(); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (window.ResizeObserver) new ResizeObserver(resize).observe(wrap); else window.addEventListener('resize', resize);
  if (reduced && reduced.addEventListener) reduced.addEventListener('change', function () { if (calm()) { animT = 1; schedule(); } });
  var start = readHash();
  fi = start.f; prev = fi;
  resize();
  renderControls(true);
  renderLegend();
  if (start.n >= 0) { sel = start.n; }
  renderPanel();
  if (sel >= 0 && present(sel, fi)) centreOn(sel, 2.2);
  schedule();
  if (/view=graph/.test(location.hash)) { var toGraph = function () { try { window.scrollTo({ top: Math.max(0, wrap.getBoundingClientRect().top + window.pageYOffset - 8), behavior: 'auto' }); } catch (e) { /* no scrolling in this browser */ } }; window.addEventListener('load', function () { setTimeout(toGraph, 80); }); }
})();
