(function () {
  'use strict';
  var DX = window.DX = window.DX || {};
  var TAU = Math.PI * 2;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function setupCanvas(canvas, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  function localPos(canvas, e, w) {
    var r = canvas.getBoundingClientRect();
    var s = r.width / w;
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  DX.util = { clamp: clamp, easeOut: easeOut, easeInOut: easeInOut, hexA: hexA };

  /* =========================================================
   * 资产转盘 Asset Dial
   * ========================================================= */
  DX.Dial = function (host, cfg) {
    var NS = 'http://www.w3.org/2000/svg';
    var S = 320, C = S / 2, R0 = 106, R1 = 146, PAD = 3.6;
    var cats = cfg.cats;
    var LIGHT = { bond: 1, money: 1 };
    var segs = [], acc = 0;
    cats.forEach(function (c) {
      var a0 = acc * 360, a1 = (acc + c.share) * 360;
      segs.push({ c: c, a0: a0, a1: a1, m: (a0 + a1) / 2, pop: 0, op: 1 });
      acc += c.share;
    });

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + S + ' ' + S);
    svg.setAttribute('class', 'dial-svg');
    svg.innerHTML =
      '<defs><filter id="dialGlow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#8F6E35" flood-opacity=".32"/></filter></defs>' +
      '<circle cx="' + C + '" cy="' + C + '" r="' + (R0 - 14) + '" fill="none" stroke="rgba(29,27,24,.07)" stroke-width="1"/>' +
      '<circle class="dial-track" cx="' + C + '" cy="' + C + '" r="' + ((R0 + R1) / 2) + '" fill="none" stroke="rgba(29,27,24,.04)" stroke-width="' + (R1 - R0 + 8) + '"/>' +
      '<g class="dial-segs"></g><g class="dial-labels"></g>' +
      '<path class="dial-ptr" d="M' + (C - 6) + ' -12 h12 a2.6 2.6 0 0 1 2 4.2 l-6 7.2 a2.6 2.6 0 0 1-4 0 l-6-7.2 A2.6 2.6 0 0 1 ' + (C - 6) + ' -12z" fill="#1D1B18"/>';
    host.appendChild(svg);
    var gSeg = svg.querySelector('.dial-segs'), gLab = svg.querySelector('.dial-labels'), ptr = svg.querySelector('.dial-ptr');
    segs.forEach(function (s) {
      s.el = document.createElementNS(NS, 'path');
      s.el.setAttribute('fill', s.c.color);
      s.el.setAttribute('stroke', s.c.color);
      s.el.setAttribute('stroke-width', '9');
      s.el.setAttribute('stroke-linejoin', 'round');
      gSeg.appendChild(s.el);
      if (s.c.share >= 0.08) {
        s.lab = document.createElementNS(NS, 'text');
        s.lab.setAttribute('class', 'dial-lab');
        s.lab.setAttribute('fill', LIGHT[s.c.id] ? '#5A4524' : '#FFF8EA');
        s.lab.textContent = Math.round(s.c.share * 100) + '%';
        gLab.appendChild(s.lab);
      }
    });

    var st = { th: -50, thT: 0, v: 0, sel: null, grow: 0 }, raf = 0, dragging = false, last = null, moved = 0, vel = 0, liveId = null;
    function rad(a) { return a * Math.PI / 180; }
    function pt(r, a) { return (C + r * Math.sin(rad(a))).toFixed(2) + ' ' + (C - r * Math.cos(rad(a))).toFixed(2); }
    function wrap(a) { a = ((a + 180) % 360 + 360) % 360 - 180; return a; }
    function sector(r0, r1, a0, a1) {
      var lg = a1 - a0 > 180 ? 1 : 0;
      return 'M' + pt(r1, a0) + 'A' + r1 + ' ' + r1 + ' 0 ' + lg + ' 1 ' + pt(r1, a1) + 'L' + pt(r0, a1) + 'A' + r0 + ' ' + r0 + ' 0 ' + lg + ' 0 ' + pt(r0, a0) + 'Z';
    }
    function render() {
      var limit = st.grow * 360;
      segs.forEach(function (s) {
        var a0 = s.a0 + PAD, a1 = Math.min(s.a1 - PAD, limit - PAD);
        if (a1 <= a0 + 0.2) { s.el.setAttribute('d', ''); if (s.lab) s.lab.setAttribute('opacity', 0); return; }
        var r0 = R0 - 3 * s.pop, r1 = R1 + 10 * s.pop;
        s.el.setAttribute('d', sector(r0, r1, a0 + st.th, a1 + st.th));
        s.el.setAttribute('opacity', s.op.toFixed(3));
        s.el.setAttribute('filter', s.pop > 0.5 ? 'url(#dialGlow)' : '');
        if (s.lab) {
          var p = pt((r0 + r1) / 2, s.m + st.th).split(' ');
          s.lab.setAttribute('x', p[0]); s.lab.setAttribute('y', p[1]);
          s.lab.setAttribute('opacity', (Math.min(1, (limit - s.m) / 40) * (0.35 + 0.65 * s.op)).toFixed(3));
        }
      });
      ptr.style.opacity = st.sel ? 1 : 0;
    }
    function step() {
      raf = 0;
      var busy = false;
      if (!dragging) {
        var d = st.thT - st.th;
        st.v = st.v * 0.72 + d * 0.11;
        st.th += st.v;
        if (Math.abs(d) > 0.05 || Math.abs(st.v) > 0.05) busy = true; else { st.th = st.thT; st.v = 0; }
      }
      segs.forEach(function (s) {
        var on = s.c.id === (dragging ? liveId : st.sel);
        var tp = on ? 1 : 0, to = (dragging ? liveId : st.sel) && !on ? 0.34 : 1;
        s.pop += (tp - s.pop) * 0.2; s.op += (to - s.op) * 0.2;
        if (Math.abs(tp - s.pop) > 0.004 || Math.abs(to - s.op) > 0.004) busy = true; else { s.pop = tp; s.op = to; }
      });
      render();
      if (busy || dragging) kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(step); }

    function atTop(th) {
      var a = ((-th) % 360 + 360) % 360;
      for (var i = 0; i < segs.length; i++) if (a >= segs[i].a0 && a < segs[i].a1) return segs[i];
      return segs[segs.length - 1];
    }
    function goTo(s) { st.thT = st.th + wrap(-s.m - st.th); st.sel = s.c.id; kick(); cfg.onSelect && cfg.onSelect(s.c.id); }
    function local(e) {
      var r = svg.getBoundingClientRect(), k = r.width / S;
      var x = (e.clientX - r.left) / k - C, y = (e.clientY - r.top) / k - C;
      return { x: x, y: y, d: Math.sqrt(x * x + y * y), a: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360 };
    }
    function inBand(p) { return p.d >= R0 - 20 && p.d <= R1 + 24; }

    svg.addEventListener('touchstart', function (e) { if (inBand(local(e.touches[0]))) e.preventDefault(); }, { passive: false });
    svg.addEventListener('pointerdown', function (e) {
      var p = local(e);
      if (inBand(p)) {
        dragging = true; moved = 0; vel = 0; last = { a: p.a, t: performance.now() };
        liveId = st.sel;
        try { svg.setPointerCapture(e.pointerId); } catch (err) {}
        svg.classList.add('grabbing');
        cfg.onGrab && cfg.onGrab();
        kick();
      } else if (p.d < R0 - 20) {
        if (st.sel) { st.sel = null; st.thT = st.th + wrap(-st.th); kick(); cfg.onSelect && cfg.onSelect(null); }
      }
    });
    svg.addEventListener('pointermove', function (e) {
      var p = local(e);
      if (!dragging) { svg.style.cursor = inBand(p) ? 'grab' : p.d < R0 - 20 && st.sel ? 'pointer' : 'default'; return; }
      var now = performance.now(), da = wrap(p.a - last.a), dt = Math.max(8, now - last.t);
      st.th += da; st.thT = st.th; moved += Math.abs(da);
      vel = vel * 0.6 + (da / dt) * 0.4;
      last = { a: p.a, t: now };
      if (moved > 4) {
        var s = atTop(st.th);
        if (s.c.id !== liveId) { liveId = s.c.id; cfg.onPreview && cfg.onPreview(liveId); cfg.onTick && cfg.onTick(); }
      }
      kick();
    });
    function end(e) {
      if (!dragging) return;
      dragging = false; svg.classList.remove('grabbing');
      if (moved <= 4 && e) {
        var p = local(e), a = ((p.a - st.th) % 360 + 360) % 360;
        var hit = segs.find(function (s) { return a >= s.a0 && a < s.a1; });
        if (hit) {
          if (hit.c.id === st.sel) { st.sel = null; st.thT = st.th + wrap(-st.th); kick(); cfg.onSelect && cfg.onSelect(null); }
          else goTo(hit);
        }
        return;
      }
      var proj = st.th + clamp(vel * 220, -160, 160);
      goTo(atTop(proj));
    }
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', function () { end(null); });

    this.intro = function () {
      if (REDUCED) { st.grow = 1; st.th = 0; render(); return; }
      var t0 = performance.now();
      (function g(now) {
        var p = clamp((now - t0) / 1300, 0, 1);
        st.grow = easeInOut(p);
        st.thT = 0; kick();
        if (p < 1) requestAnimationFrame(g);
      })(t0);
    };
    this.select = function (id) {
      if (!id) { st.sel = null; st.thT = st.th + wrap(-st.th); kick(); return; }
      var s = segs.find(function (x) { return x.c.id === id; });
      if (s) { st.thT = st.th + wrap(-s.m - st.th); st.sel = id; kick(); }
    };
    this.spin = function () {
      var order = segs.slice(), i = 0;
      (function nx() {
        if (i >= order.length) { st.sel = null; st.thT = st.th + wrap(-st.th); kick(); cfg.onSelect && cfg.onSelect(null); return; }
        goTo(order[i++]); setTimeout(nx, 950);
      })();
    };
    render();
  };

  /* =========================================================
   * 收益曲线 Smooth cumulative curve (+ optional category overlay)
   * ========================================================= */
  function smooth(vals, sigma) {
    var n = vals.length, out = new Array(n), k = Math.ceil(sigma * 2.5), w = [];
    for (var j = -k; j <= k; j++) w.push(Math.exp(-(j * j) / (2 * sigma * sigma)));
    for (var i = 0; i < n; i++) {
      var s = 0, ws = 0;
      for (var q = -k; q <= k; q++) { var ii = i + q; if (ii < 0 || ii >= n) continue; s += vals[ii] * w[q + k]; ws += w[q + k]; }
      out[i] = s / ws;
    }
    out[0] = vals[0]; out[n - 1] = vals[n - 1];
    return out;
  }
  function monotonePath(ctx, xs, ys, move) {
    var n = xs.length;
    if (n < 2) return;
    var dx = [], m = [], t = [];
    for (var i = 0; i < n - 1; i++) { dx[i] = xs[i + 1] - xs[i]; m[i] = (ys[i + 1] - ys[i]) / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    if (move !== false) ctx.moveTo(xs[0], ys[0]); else ctx.lineTo(xs[0], ys[0]);
    for (i = 0; i < n - 1; i++) {
      var h = dx[i] / 3;
      ctx.bezierCurveTo(xs[i] + h, ys[i] + t[i] * h, xs[i + 1] - h, ys[i + 1] - t[i + 1] * h, xs[i + 1], ys[i + 1]);
    }
  }
  /* ---------- Activity rings: conic-gradient arcs with spring physics ---------- */
  DX.ActRings = function (stage, cfg) {
    var goals = cfg.goals, S = cfg.size || 300, C = S / 2, R = [126, 98, 70], W = 20;
    var DPR = Math.max(2, window.devicePixelRatio || 1);
    var cv = stage.querySelector('canvas'), main = cv.getContext('2d');
    var layer = document.createElement('canvas'), lctx = layer.getContext('2d');
    cv.width = cv.height = layer.width = layer.height = S * DPR;
    main.scale(DPR, DPR); lctx.scale(DPR, DPR);
    function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
    function mixHex(hex, gray, t) {
      var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
      return '#' + [r, g, b].map(function (c) { return Math.round(c + (gray - c) * t).toString(16).padStart(2, '0'); }).join('');
    }
    function spring(x, k, c) { return { x: x, v: 0, t: x, k: k, c: c }; }
    var rings = goals.map(function () { return { p: spring(0, 70, 11), w: spring(W, 260, 19), a: spring(1, 220, 24), pulse: -1 }; });
    var self = this, sel = -1, raf = 0, last = 0;

    function draw(now) {
      main.clearRect(0, 0, S, S);
      rings.forEach(function (r, i) {
        var g = goals[i], rad = R[i], w = r.w.x, a = Math.max(0, Math.min(1, r.a.x)), p = Math.max(0, r.p.x / 100);
        var mute = sel >= 0 && i !== sel ? 0.48 : (sel < 0 ? 0.22 : 0);
        var c1 = mixHex(g.c1, 0xC8, mute), c2 = mixHex(g.c2, 0xA8, mute);
        main.globalAlpha = 1; main.lineWidth = w; main.lineCap = 'butt';
        main.strokeStyle = rgba(c2, .12 * (0.45 + 0.55 * a));
        main.beginPath(); main.arc(C, C, rad, 0, Math.PI * 2); main.stroke();
        if (p <= 0.002) return;
        var ctx = lctx, a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * Math.min(p, 0.9999);
        ctx.clearRect(0, 0, S, S); ctx.globalAlpha = 1; ctx.lineWidth = w; ctx.lineCap = 'butt';
        var grad = ctx.createConicGradient(a0, C, C);
        grad.addColorStop(0, c1); grad.addColorStop(Math.min(p, 1), c2); if (p < 1) grad.addColorStop(1, c2);
        ctx.strokeStyle = grad;
        ctx.beginPath(); ctx.arc(C, C, rad, a0, a1); ctx.stroke();
        ctx.fillStyle = c1;
        ctx.beginPath(); ctx.arc(C, C - rad, w / 2, 0, Math.PI * 2); ctx.fill();
        var ex = C + rad * Math.cos(a1), ey = C + rad * Math.sin(a1), tx = -Math.sin(a1), ty = Math.cos(a1);
        ctx.save();
        ctx.shadowColor = 'rgba(40,30,24,.18)'; ctx.shadowBlur = 3; ctx.shadowOffsetX = tx * 1.5; ctx.shadowOffsetY = ty * 1.5;
        ctx.fillStyle = c2;
        ctx.beginPath(); ctx.arc(ex, ey, w / 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (r.pulse >= 0) {
          var t = (now - r.pulse) / 800;
          if (t >= 1) r.pulse = -1;
          else {
            var e = 1 - Math.pow(1 - t, 3);
            ctx.globalAlpha = (1 - t) * .55; ctx.strokeStyle = c2; ctx.lineWidth = 2 * (1 - t) + .5;
            ctx.beginPath(); ctx.arc(ex, ey, w / 2 + 2 + 10 * e, 0, Math.PI * 2); ctx.stroke();
          }
        }
        main.globalAlpha = 0.42 + 0.58 * a;
        main.drawImage(layer, 0, 0, S, S);
      });
      main.globalAlpha = 1;
    }
    function tick(now) {
      var dt = Math.min(0.032, (now - (last || now)) / 1000) || 0.016, busy = false;
      last = now;
      rings.forEach(function (r) {
        [r.p, r.w, r.a].forEach(function (s) {
          for (var n = 0, h = dt / 4; n < 4; n++) { s.v += (-s.k * (s.x - s.t) - s.c * s.v) * h; s.x += s.v * h; }
          if (Math.abs(s.x - s.t) > 0.01 || Math.abs(s.v) > 0.01) busy = true; else { s.x = s.t; s.v = 0; }
        });
        if (r.pulse >= 0) busy = true;
      });
      draw(now);
      raf = busy ? requestAnimationFrame(tick) : 0;
    }
    function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }

    this.select = function (i, silent) {
      sel = i;
      rings.forEach(function (r, j) { r.w.t = j === i ? 24 : (i < 0 ? W : 18); r.a.t = i < 0 || j === i ? 1 : 0.32; });
      if (i >= 0) { rings[i].pulse = performance.now(); rings[i].p.v += 22; }
      kick();
      if (!silent && cfg.onSelect) cfg.onSelect(i);
    };
    this.sel = function () { return sel; };
    this.intro = function () {
      self.select(-1, true);
      rings.forEach(function (r, i) {
        r.p.x = r.p.v = r.p.t = 0;
        setTimeout(function () { r.p.t = goals[i].v; kick(); }, 120 + i * 170);
      });
      kick();
    };

    var down = null;
    stage.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    stage.addEventListener('pointerup', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        var dir = dx < 0 ? 1 : -1;
        self.select(sel < 0 ? (dir > 0 ? 0 : goals.length - 1) : (sel + dir + goals.length) % goals.length);
        return;
      }
      if (e.target.closest('button')) return;
      var b = stage.getBoundingClientRect(), k = b.width / S;
      var x = (e.clientX - b.left) / k - C, y = (e.clientY - b.top) / k - C, d = Math.sqrt(x * x + y * y);
      for (var i = 0; i < R.length; i++) if (Math.abs(d - R[i]) <= W / 2 + 5) { self.select(i === sel ? -1 : i); return; }
      if (d < R[R.length - 1] - W / 2 && sel >= 0) self.select(-1);
    });
    stage.addEventListener('pointercancel', function () { down = null; });
  };

  DX.Mountain = function (canvas, cfg) {
    var W = cfg.w, H = cfg.h;
    var ctx = setupCanvas(canvas, W, H);
    var pad = { t: 14, r: 36, b: 22, l: 4 };
    var yLabelRight = 4;
    var cur = null, hover = null, anim = null, cmp = null, cmpA = 0, pulse = 0, pRaf = 0;
    var self = this;

    function lerpData(a, b, t) {
      return {
        dates: b.dates,
        total: b.total.map(function (v, i) { return a.total[i] + (v - a.total[i]) * t; }),
        layers: b.layers.map(function (L2) {
          var from = a.layers.find(function (x) { return x.id === L2.id; });
          return { id: L2.id, name: L2.name, color: L2.color, vals: L2.vals.map(function (v, i) { return from.vals[i] + (v - from.vals[i]) * t; }) };
        })
      };
    }
    function fmtShort(v) {
      var a = Math.abs(v), s = v < 0 ? '-' : '';
      if (a >= 10000) return s + (a / 10000).toFixed(a >= 100000 ? 0 : 1) + '万';
      if (a >= 1000) return s + (a / 1000).toFixed(1) + 'k';
      return s + Math.round(a);
    }
    function draw() {
      if (!cur) return;
      ctx.clearRect(0, 0, W, H);
      var M = cur.total.length;
      var tot = smooth(cur.total, 1.6);
      var layer = cmp ? cur.layers.find(function (l) { return l.id === cmp; }) : null;
      var lv = layer ? smooth(layer.vals, 1.6) : null;
      var mn = 0, mx = 0;
      tot.forEach(function (v) { if (v < mn) mn = v; if (v > mx) mx = v; });
      cur.layers.forEach(function (L) {
        L.vals.forEach(function (v) { if (v < mn) mn = v; if (v > mx) mx = v; });
      });
      var span = mx - mn || 1; mn -= span * 0.08; mx += span * 0.14;
      var iw = W - pad.l - pad.r, ih = H - pad.t - pad.b, base = H - pad.b;
      var X = function (i) { return pad.l + i / (M - 1) * iw; };
      var Y = function (v) { return pad.t + (1 - (v - mn) / (mx - mn)) * ih; };
      var xs = tot.map(function (_, i) { return X(i); });

      ctx.font = '600 10px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (var g = 0; g <= 3; g++) {
        var v = mn + (mx - mn) * (g / 3), y = Y(v);
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y);
        ctx.strokeStyle = 'rgba(29,27,24,.05)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = 'rgba(29,27,24,.36)'; ctx.fillText(fmtShort(v), W - yLabelRight, y);
      }
      if (mn < 0) {
        ctx.beginPath(); ctx.moveTo(pad.l, Y(0)); ctx.lineTo(W - pad.r, Y(0));
        ctx.strokeStyle = 'rgba(29,27,24,.14)'; ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([]);
      }

      var ys = tot.map(Y);
      var fillGrd = ctx.createLinearGradient(0, Math.min.apply(null, ys), 0, base);
      fillGrd.addColorStop(0, 'rgba(255,143,69,.36)');
      fillGrd.addColorStop(.55, 'rgba(232,145,58,.12)');
      fillGrd.addColorStop(1, 'rgba(255,159,74,0)');
      ctx.beginPath(); monotonePath(ctx, xs, ys);
      ctx.lineTo(X(M - 1), base); ctx.lineTo(X(0), base); ctx.closePath();
      ctx.fillStyle = fillGrd; ctx.fill();

      /* Category lines: always visible as soft thin strokes */
      cur.layers.forEach(function (L) {
        var on = cmp === L.id && cmpA > 0.02;
        var lys = smooth(L.vals, 1.6).map(Y);
        ctx.save();
        ctx.globalAlpha = on ? (0.28 + 0.72 * cmpA) : 0.3;
        ctx.beginPath(); monotonePath(ctx, xs, lys);
        ctx.strokeStyle = L.color;
        ctx.lineWidth = on ? 2.1 : 1;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      });

      var strokeGrd = ctx.createLinearGradient(pad.l, 0, W - pad.r, 0);
      strokeGrd.addColorStop(0, '#E8913A');
      strokeGrd.addColorStop(.55, '#FF9A40');
      strokeGrd.addColorStop(1, '#FFB15A');
      ctx.save();
      ctx.shadowColor = 'rgba(232,145,58,.32)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      ctx.beginPath(); monotonePath(ctx, xs, ys);
      ctx.strokeStyle = strokeGrd; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();

      var ex = X(M - 1), ey = ys[M - 1];
      if (hover == null) {
        ctx.beginPath(); ctx.arc(ex, ey, 6 + pulse * 8, 0, TAU); ctx.fillStyle = 'rgba(255,154,64,' + (0.28 * (1 - pulse)) + ')'; ctx.fill();
        ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.lineWidth = 2.4; ctx.strokeStyle = '#FF9A40'; ctx.stroke();
      }

      ctx.fillStyle = 'rgba(29,27,24,.4)'; ctx.textBaseline = 'alphabetic'; ctx.font = '600 10px "Noto Sans SC", sans-serif';
      var long = cur.dates[M - 1] - cur.dates[0] > 300 * 864e5;
      [0, Math.floor((M - 1) / 2), M - 1].forEach(function (i, k) {
        var d = cur.dates[i];
        ctx.textAlign = k === 0 ? 'left' : k === 2 ? 'right' : 'center';
        ctx.fillText(long ? d.getFullYear() + '.' + (d.getMonth() + 1) : (d.getMonth() + 1) + '/' + d.getDate(), k === 2 ? W - pad.r : X(i), H - 5);
      });

      if (hover != null) {
        var hx = X(hover);
        var lg = ctx.createLinearGradient(0, pad.t, 0, base);
        lg.addColorStop(0, 'rgba(29,27,24,0)'); lg.addColorStop(.3, 'rgba(29,27,24,.28)'); lg.addColorStop(1, 'rgba(29,27,24,.06)');
        ctx.beginPath(); ctx.moveTo(hx, pad.t); ctx.lineTo(hx, base); ctx.strokeStyle = lg; ctx.lineWidth = 1; ctx.stroke();
        if (lv && cmpA > 0) {
          ctx.beginPath(); ctx.arc(hx, Y(lv[hover]), 4, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
          ctx.strokeStyle = layer.color; ctx.lineWidth = 2; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(hx, ys[hover], 6, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.strokeStyle = '#FF9A40'; ctx.lineWidth = 2.6; ctx.stroke();
      }
    }
    function pulseLoop(now) {
      pRaf = requestAnimationFrame(pulseLoop);
      if (!canvas.offsetParent || hover != null || anim) return;
      pulse = (now % 1800) / 1800;
      draw();
    }
    if (!REDUCED) pRaf = requestAnimationFrame(pulseLoop);

    this.set = function (data, animate) {
      if (!cur || !animate || REDUCED) { cur = data; draw(); return; }
      var from = cur, t0 = performance.now();
      cancelAnimationFrame(anim);
      (function step(now) {
        var p = clamp((now - t0) / 700, 0, 1);
        cur = lerpData(from, data, easeInOut(p));
        draw();
        if (p < 1) anim = requestAnimationFrame(step); else { cur = data; anim = null; }
      })(t0);
    };
    this.intro = function (data) {
      if (REDUCED) { cur = data; draw(); return; }
      var zero = { dates: data.dates, total: data.total.map(function () { return 0; }), layers: data.layers.map(function (l) { return { id: l.id, name: l.name, color: l.color, vals: l.vals.map(function () { return 0; }) }; }) };
      cur = zero; self.set(data, true);
    };
    this.compare = function (id) {
      cmp = id || cmp;
      var from = cmpA, to = id ? 1 : 0, t0 = performance.now();
      (function step(now) {
        var p = clamp((now - t0) / 360, 0, 1);
        cmpA = from + (to - from) * easeOut(p); draw();
        if (p < 1) requestAnimationFrame(step); else if (!id) cmp = null;
      })(t0);
    };
    this.compareId = function () { return cmpA > 0.5 ? cmp : null; };
    function onMove(e) {
      if (!cur) return;
      var p = localPos(canvas, e, W);
      var M = cur.total.length, iw = W - pad.l - pad.r;
      var i = Math.round(clamp((p.x - pad.l) / iw, 0, 1) * (M - 1));
      if (i !== hover) { hover = i; draw(); cfg.onHover && cfg.onHover(i, cur, (pad.l + i / (M - 1) * iw)); }
    }
    canvas.addEventListener('pointerdown', onMove);
    canvas.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) onMove(e); });
    function leave() { hover = null; draw(); cfg.onHover && cfg.onHover(null); }
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(leave, 1200); });
  };

  /* =========================================================
   * Line chart (fund NAV vs benchmark)
   * ========================================================= */
  DX.Line = function (canvas, cfg) {
    var W = cfg.w, H = cfg.h;
    var ctx = setupCanvas(canvas, W, H);
    var pad = { t: 12, r: 6, b: 20, l: 6 };
    var data = null, hover = null, reveal = 1, anim = 0;

    function draw() {
      if (!data) return;
      ctx.clearRect(0, 0, W, H);
      var a = data.a, b = data.b, n = a.length;
      var all = a.concat(b || []);
      var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
      var sp = mx - mn || 1; mn -= sp * 0.08; mx += sp * 0.12;
      var iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
      var X = function (i) { return pad.l + i / (n - 1) * iw; };
      var Y = function (v) { return pad.t + (1 - (v - mn) / (mx - mn)) * ih; };

      for (var g = 0; g <= 3; g++) {
        var y = pad.t + ih * g / 3;
        ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y);
        ctx.strokeStyle = 'rgba(29,27,24,.06)'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]);
      }
      if (data.zero != null && data.zero > mn && data.zero < mx) {
        ctx.beginPath(); ctx.moveTo(pad.l, Y(data.zero)); ctx.lineTo(W - pad.r, Y(data.zero));
        ctx.strokeStyle = 'rgba(29,27,24,.16)'; ctx.stroke();
      }

      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, pad.l + iw * reveal + 1, H); ctx.clip();
      if (b) {
        ctx.beginPath();
        b.forEach(function (v, i) { i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)); });
        ctx.strokeStyle = 'rgba(154,145,132,.9)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
      }
      var grd = ctx.createLinearGradient(0, pad.t, 0, H - pad.b);
      grd.addColorStop(0, 'rgba(201,168,106,.32)'); grd.addColorStop(1, 'rgba(201,168,106,0)');
      ctx.beginPath();
      a.forEach(function (v, i) { i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)); });
      ctx.lineTo(X(n - 1), H - pad.b); ctx.lineTo(X(0), H - pad.b); ctx.closePath();
      ctx.fillStyle = grd; ctx.fill();
      ctx.beginPath();
      a.forEach(function (v, i) { i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)); });
      ctx.strokeStyle = '#B8955A'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();

      ctx.font = '500 10px "Noto Sans SC", sans-serif'; ctx.fillStyle = 'rgba(29,27,24,.38)';
      ctx.textAlign = 'left'; ctx.fillText(data.labels[0], pad.l, H - 4);
      ctx.textAlign = 'right'; ctx.fillText(data.labels[1], W - pad.r, H - 4);

      if (hover != null) {
        var hx = X(hover);
        ctx.beginPath(); ctx.moveTo(hx, pad.t); ctx.lineTo(hx, H - pad.b);
        ctx.strokeStyle = 'rgba(29,27,24,.3)'; ctx.lineWidth = 1; ctx.stroke();
        if (b) { ctx.beginPath(); ctx.arc(hx, Y(b[hover]), 3, 0, TAU); ctx.fillStyle = '#9A9184'; ctx.fill(); }
        ctx.beginPath(); ctx.arc(hx, Y(a[hover]), 4.5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.strokeStyle = '#B8955A'; ctx.lineWidth = 2; ctx.stroke();
      } else {
        var lx = X(n - 1), ly = Y(a[n - 1]);
        ctx.beginPath(); ctx.arc(lx, ly, 3.5, 0, TAU); ctx.fillStyle = '#B8955A'; ctx.fill();
      }
    }
    this.set = function (d, animate) {
      data = d; hover = null;
      if (!animate || REDUCED) { reveal = 1; draw(); return; }
      var t0 = performance.now();
      cancelAnimationFrame(anim);
      (function step(now) {
        reveal = easeInOut(clamp((now - t0) / 800, 0, 1)); draw();
        if (reveal < 1) anim = requestAnimationFrame(step);
      })(t0);
    };
    function onMove(e) {
      if (!data) return;
      var p = localPos(canvas, e, W), n = data.a.length;
      var i = Math.round(clamp((p.x - pad.l) / (W - pad.l - pad.r), 0, 1) * (n - 1));
      if (i !== hover) { hover = i; draw(); cfg.onHover && cfg.onHover(i); }
    }
    canvas.addEventListener('pointerdown', onMove);
    canvas.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) onMove(e); });
    function leave() { hover = null; draw(); cfg.onHover && cfg.onHover(null); }
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(leave, 1200); });
  };

  /* =========================================================
   * Small SVG helpers
   * ========================================================= */
  DX.spark = function (vals, w, h, color, fill) {
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), sp = mx - mn || 1;
    var step = Math.max(1, Math.floor(vals.length / 60));
    var pts = [];
    for (var i = 0; i < vals.length; i += step) pts.push([i / (vals.length - 1) * w, h - 3 - (vals[i] - mn) / sp * (h - 6)]);
    pts.push([w, h - 3 - (vals[vals.length - 1] - mn) / sp * (h - 6)]);
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    var id = 'sg' + Math.random().toString(36).slice(2, 7);
    var last = pts[pts.length - 1];
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
      (fill ? '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".28"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
        '<path d="' + d + 'L' + w + ' ' + h + 'L0 ' + h + 'Z" fill="url(#' + id + ')"/>' : '') +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.4" fill="' + color + '"/></svg>';
  };

  /* Home hero: TradingView Lightweight Charts (multi-series compare) */
  var heroChartApi = null, heroChartRo = null;
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function toBizDay(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function seriesPoints(dates, vals) {
    var out = [], last = '';
    for (var i = 0; i < vals.length; i++) {
      var t = dates[i] instanceof Date ? toBizDay(dates[i]) : String(dates[i]);
      if (t === last) continue;
      last = t;
      out.push({ time: t, value: +vals[i] });
    }
    return out;
  }
  DX.destroyHeroChart = function () {
    if (heroChartRo) { try { heroChartRo.disconnect(); } catch (e) {} heroChartRo = null; }
    if (heroChartApi) { try { heroChartApi.remove(); } catch (e2) {} heroChartApi = null; }
  };
  DX.mountHeroChart = function (host, cmp, opts) {
    opts = opts || {};
    DX.destroyHeroChart();
    if (!host || !window.LightweightCharts || !cmp) return null;
    var LC = window.LightweightCharts;
    var h = opts.height || 168;
    host.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'lwc-host';
    box.style.width = '100%';
    box.style.height = h + 'px';
    host.appendChild(box);
    var chart = LC.createChart(box, {
      width: box.clientWidth || host.clientWidth || 340,
      height: h,
      layout: {
        background: { type: 'solid', color: 'transparent' },
        textColor: '#8A8278',
        fontSize: 10,
        fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
        attributionLogo: false
      },
      grid: {
        vertLines: { color: 'rgba(20,18,16,.06)', style: 0 },
        horzLines: { color: 'rgba(20,18,16,.08)', style: 0 }
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.1, bottom: 0.06 },
        entireTextOnly: true
      },
      leftPriceScale: { visible: false },
      timeScale: {
        borderVisible: false,
        fixLeftEdge: true,
        fixRightEdge: true,
        lockVisibleTimeRangeOnResize: true,
        timeVisible: false,
        tickMarkFormatter: function (time) {
          var s = typeof time === 'string' ? time : '';
          if (!s && time && time.year) s = time.year + '-' + pad2(time.month) + '-' + pad2(time.day);
          var p = String(s).split('-');
          if (p.length < 3) return s;
          return Number(p[1]) + '/' + Number(p[2]);
        }
      },
      crosshair: {
        mode: LC.CrosshairMode ? LC.CrosshairMode.Normal : 0,
        vertLine: { color: 'rgba(242,106,61,.45)', width: 1, style: 2, labelBackgroundColor: '#F26A3D' },
        horzLine: { color: 'rgba(242,106,61,.35)', width: 1, style: 2, labelBackgroundColor: '#F26A3D' }
      },
      handleScroll: false,
      handleScale: false
    });
    var dates = cmp.dates || [];
    var seriesMeta = cmp.series || [];
    var created = [];
    var priceFmt = {
      type: 'custom',
      formatter: function (p) {
        var n = Math.round(p);
        if (n >= 10000) return (n / 10000).toFixed(n % 10000 === 0 ? 0 : 1) + '万';
        return String(n);
      },
      minMove: 1
    };
    /* Draw weak refs first, then strong asset area on top */
    seriesMeta.forEach(function (s, si) {
      if (si === 0) return;
      var pts = seriesPoints(dates, s.vals);
      var muted = si === 1 ? 'rgba(91,107,122,.38)' : 'rgba(201,168,106,.42)';
      var api = chart.addSeries(LC.LineSeries, {
        color: muted,
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
        priceFormat: priceFmt
      });
      api.setData(pts);
      created.push(api);
    });
    var mainApi = null, mainPts = [];
    var gradSvg = null, gradPath = null;
    if (seriesMeta[0]) {
      var main = seriesMeta[0];
      mainPts = seriesPoints(dates, main.vals);
      mainApi = chart.addSeries(LC.AreaSeries, {
        lineColor: 'rgba(242,106,61,0)',
        topColor: 'rgba(214,69,58,.40)',
        bottomColor: 'rgba(255,143,69,0)',
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 5,
        crosshairMarkerBorderColor: '#FF7E38',
        crosshairMarkerBackgroundColor: '#E25545',
        priceFormat: priceFmt
      });
      mainApi.setData(mainPts);
      created.unshift(mainApi);
      /* SVG overlay: true red→orange stroke gradient (LWC line is solid-only) */
      gradSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      gradSvg.setAttribute('class', 'lwc-grad-line');
      gradSvg.setAttribute('aria-hidden', 'true');
      gradSvg.innerHTML =
        '<defs><linearGradient id="homeAssetLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">' +
          '<stop offset="0%" stop-color="#D6453A"/>' +
          '<stop offset="35%" stop-color="#F26A3D"/>' +
          '<stop offset="70%" stop-color="#FF8A3C"/>' +
          '<stop offset="100%" stop-color="#FF8F45"/>' +
        '</linearGradient></defs>' +
        '<path fill="none" stroke="url(#homeAssetLineGrad)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      gradPath = gradSvg.querySelector('path');
      box.appendChild(gradSvg);
    }
    chart.timeScale().fitContent();
    function syncGradLine() {
      if (!mainApi || !gradSvg || !gradPath || !mainPts.length) return;
      var w = box.clientWidth || 0;
      if (!w) return;
      gradSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      gradSvg.setAttribute('width', String(w));
      gradSvg.setAttribute('height', String(h));
      var ts = chart.timeScale(), d = '', started = false;
      for (var i = 0; i < mainPts.length; i++) {
        var x = ts.timeToCoordinate(mainPts[i].time);
        var y = mainApi.priceToCoordinate(mainPts[i].value);
        if (x == null || y == null || isNaN(x) || isNaN(y)) continue;
        d += (started ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
        started = true;
      }
      gradPath.setAttribute('d', d);
    }
    function measureRightBadgeGap() {
      /* Gap between last-value badge right edge and chart container right edge */
      var nodes = box.querySelectorAll('div, span, td');
      var best = null, bestArea = 0;
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        var t = (el.textContent || '').trim();
        if (!t || t.length > 12) continue;
        if (!/\d/.test(t)) continue;
        var st = window.getComputedStyle(el);
        var bg = st.backgroundColor || '';
        /* last-value label uses red-orange #F26A3D */
        if (bg.indexOf('242') === -1 && bg.indexOf('106') === -1 && bg.indexOf('61') === -1) {
          var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (!m) continue;
          var r = +m[1], g = +m[2], b = +m[3];
          if (!(r > 200 && r < 255 && g > 60 && g < 140 && b > 40 && b < 100)) continue;
        }
        var rect = el.getBoundingClientRect();
        var area = rect.width * rect.height;
        if (area > 20 && area < 4000 && area > bestArea) { bestArea = area; best = el; }
      }
      if (!best) return 8;
      var br = best.getBoundingClientRect();
      var cr = box.getBoundingClientRect();
      return Math.max(4, Math.min(24, Math.round(cr.right - br.right)));
    }
    function applyLeftEdgePad() {
      var gap = measureRightBadgeGap();
      host.style.setProperty('--chart-edge-gap', gap + 'px');
      host.style.paddingLeft = gap + 'px';
      host.style.boxSizing = 'border-box';
    }
    function fit() {
      applyLeftEdgePad();
      var w = box.clientWidth || host.clientWidth;
      if (w) chart.applyOptions({ width: w });
      chart.timeScale().fitContent();
      requestAnimationFrame(syncGradLine);
    }
    if (typeof ResizeObserver !== 'undefined') {
      heroChartRo = new ResizeObserver(function () { fit(); });
      heroChartRo.observe(host);
    }
    requestAnimationFrame(function () {
      fit();
      setTimeout(fit, 60);
      setTimeout(fit, 200);
    });
    heroChartApi = chart;
    return { chart: chart, series: created };
  };

  /* Legacy SVG spark (kept for pick cards / fallbacks) */
  DX.sparkPro = function (input, opts) {
    opts = opts || {};
    var series = Array.isArray(input) ? input : [{ vals: input, color: (opts && opts.color) || '#4A3A5C', fill: true, width: 2 }];
    var w = opts.w || 340, h = opts.h || 136;
    var padL = 0, padR = 10, padT = 8, padB = 24;
    var plotW = w - padL - padR, plotH = h - padT - padB;
    var all = [];
    series.forEach(function (s) { all = all.concat(s.vals); });
    var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all), sp = mx - mn || 1;
    function toPts(vals) {
      var step = Math.max(1, Math.floor(vals.length / 80));
      var pts = [];
      for (var i = 0; i < vals.length; i += step) {
        pts.push([padL + i / (vals.length - 1) * plotW, padT + plotH - (vals[i] - mn) / sp * plotH]);
      }
      pts.push([padL + plotW, padT + plotH - (vals[vals.length - 1] - mn) / sp * plotH]);
      return pts;
    }
    function pathD(pts) {
      return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    }
    var uid = 'sp' + Math.random().toString(36).slice(2, 7);
    var grid = '';
    for (var g = 0; g < 4; g++) {
      var gy = padT + plotH * (g / 3);
      var op = g === 3 ? .18 : .08;
      grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (padL + plotW) + '" y2="' + gy.toFixed(1) + '" stroke="rgba(20,18,16,' + op + ')" stroke-width="1" vector-effect="non-scaling-stroke"/>';
    }
    var axisY = padT + plotH;
    var ticks = opts.ticks;
    if (!ticks || !ticks.length) {
      ticks = [
        { t: opts.leftLabel || '3月前', w: 1 },
        { t: '', w: 0 },
        { t: '', w: 0 },
        { t: '', w: 0 },
        { t: opts.rightLabel || '今', w: 1 }
      ];
    }
    var axisTxt = '';
    ticks.forEach(function (tk, ti) {
      if (!tk || !tk.t) return;
      var x = padL + (ti / Math.max(1, ticks.length - 1)) * plotW;
      var primary = tk.w === 1;
      var anchor = ti === 0 ? 'start' : ti === ticks.length - 1 ? 'end' : 'middle';
      var fill = primary ? '#6B645C' : '#A39A90';
      var fs = primary ? 10.5 : 9;
      var fw = primary ? 700 : 500;
      axisTxt += '<text x="' + x.toFixed(1) + '" y="' + (h - 5) + '" fill="' + fill + '" font-size="' + fs + '" font-weight="' + fw + '" font-family="Noto Sans SC,sans-serif" text-anchor="' + anchor + '">' + tk.t + '</text>';
      if (!primary) {
        axisTxt += '<line x1="' + x.toFixed(1) + '" y1="' + axisY + '" x2="' + x.toFixed(1) + '" y2="' + (axisY + 3.5) + '" stroke="rgba(20,18,16,.16)" stroke-width="1" vector-effect="non-scaling-stroke"/>';
      }
    });
    var defs = '', fills = '', lines = '', dots = '';
    series.forEach(function (s, si) {
      var pts = toPts(s.vals);
      var d = pathD(pts);
      var last = pts[pts.length - 1];
      var color = s.color || '#4A3A5C';
      var sw = s.width == null ? (si === 0 ? 2.2 : 1.35) : s.width;
      if (s.fill) {
        var id = uid + 'f' + si;
        defs += '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="' + color + '" stop-opacity=".18"/>' +
          '<stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient>';
        fills += '<path class="spark-area" d="' + d + 'L' + (padL + plotW).toFixed(1) + ' ' + axisY + 'L' + padL + ' ' + axisY + 'Z" fill="url(#' + id + ')"/>';
      }
      lines += '<path class="spark-draw d' + si + '" pathLength="1" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
      if (si === 0) {
        dots += '<circle class="spark-dot d' + si + '" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="5" fill="#fff" stroke="' + color + '" stroke-width="2" vector-effect="non-scaling-stroke"/>';
      }
      dots += '<circle class="spark-dot d' + si + '" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="' + (si === 0 ? 2.3 : 2) + '" fill="' + color + '"/>';
    });
    return '<svg class="spark-pro" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="近3月资产对比走势">' +
      '<defs>' + defs + '</defs>' +
      grid +
      fills + lines + dots +
      axisTxt +
      '</svg>';
  };

  DX.donut = function (items, size, stroke) {
    var r = (size - stroke) / 2, c = 2 * Math.PI * r, off = 0, gap = 2.5;
    var segs = items.map(function (it, i) {
      var len = Math.max(0, it.w / 100 * c - gap);
      var s = '<circle class="seg-c" data-i="' + i + '" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + it.color + '" stroke-width="' + stroke + '" stroke-dasharray="0 ' + c + '" data-len="' + len + '" data-c="' + c + '" stroke-dashoffset="' + (-off) + '"/>';
      off += it.w / 100 * c;
      return s;
    }).join('');
    return '<svg viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(29,27,24,.05)" stroke-width="' + stroke + '"/>' + segs + '</svg>';
  };
})();
