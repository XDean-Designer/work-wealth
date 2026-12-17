/* DeanX 理财 · polish layer (additive, rollback-safe)
   - tab 滑块位置与进入方向，回到首页时总资产重新滚动
   - 首页：大数字滚出屏幕时，顶部浮出迷你总资产（视差）
   - 卡片 → 详情页的形变过渡
   - 交易成功页金色涟漪
   不依赖 app.js 内部实现，只观察 DOM。 */
(function () {
  'use strict';
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Tab indicator + direction ---------- */
  function initTabs() {
    var bar = document.getElementById('tabbar');
    var wrap = $('.tabs-wrap');
    if (!bar) return;
    var tabs = [].slice.call(bar.querySelectorAll('.tb'));
    var prev = Math.max(0, tabs.findIndex(function (t) { return t.classList.contains('on'); }));
    bar.style.setProperty('--tb-i', prev); bar.setAttribute('data-i', prev);
    new MutationObserver(function () {
      var i = tabs.findIndex(function (t) { return t.classList.contains('on'); });
      if (i < 0 || i === prev) return;
      if (wrap) wrap.setAttribute('data-dir', i > prev ? 'fwd' : 'back');
      bar.style.setProperty('--tb-i', i); bar.setAttribute('data-i', i);
      var wasHome = prev === 0;
      prev = i;
      if (i === 0 && !wasHome && window.DX && DX.replayHero && !REDUCED) setTimeout(DX.replayHero, 120);
    }).observe(bar, { attributes: true, subtree: true, attributeFilter: ['class'] });
  }

  /* ---------- Home mini nav + parallax ---------- */
  function initHomeNav() {
    var tab = document.getElementById('tab-home');
    if (!tab) return;
    var nav = null, bEl = null, sEl = null, lastTxt = '', ticking = false;
    function fmt(v) { return Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    function ensure() {
      if (nav && nav.parentNode === tab) return true;
      if (!$('#homeHeroVal', tab)) return false;
      nav = document.createElement('div');
      nav.className = 'pl-nav';
      nav.innerHTML = '<div class="pl-nav-in"><b class="num"></b><span class="num"></span></div>';
      tab.insertBefore(nav, tab.firstChild);
      bEl = $('b', nav); sEl = $('span', nav);
      return true;
    }
    function update() {
      ticking = false;
      if (!ensure()) return;
      var D = window.DX && DX.data;
      var val = $('#homeHeroVal', tab);
      if (!D || !val) return;
      var masked = !!$('.mask', val);
      var txt = masked ? '****' : '¥' + fmt(D.TOTAL);
      if (txt !== lastTxt) {
        lastTxt = txt;
        bEl.textContent = txt;
        sEl.className = 'num ' + (D.TODAY_PNL >= 0 ? 'up' : 'down');
        sEl.textContent = masked ? '' : '今日 ' + (D.TODAY_PNL >= 0 ? '+' : '-') + fmt(D.TODAY_PNL);
      }
      var tr = tab.getBoundingClientRect();
      var rel = val.getBoundingClientRect().bottom - tr.top;
      var navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb')) || 54;
      navH += 44;
      var p = clamp((navH + 6 - rel) / 34, 0, 1);
      var inner = $('.pl-nav-in', nav);
      inner.style.opacity = p;
      inner.style.transform = 'translateY(' + ((1 - p) * -6).toFixed(2) + 'px)';
      tab.style.setProperty('--pl-sy', tab.scrollTop.toFixed(0));
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    tab.addEventListener('scroll', req, { passive: true });
    new MutationObserver(function () { req(); }).observe(tab, { childList: true });
    req();
  }

  /* ---------- Card -> detail morph ---------- */
  function initMorph() {
    var layer = document.getElementById('pageLayer');
    if (!layer || REDUCED) return;
    var pending = null, tmr = 0;
    var EASE = 'cubic-bezier(.22, 1, .36, 1)';
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.pick, .ctb-row');
      if (!c) return;
      var pr = layer.getBoundingClientRect();
      var r = c.getBoundingClientRect();
      var sc = pr.width / (layer.offsetWidth || pr.width) || 1;
      var rad = parseFloat(getComputedStyle(c).borderRadius) || 0;
      pending = {
        from: 'inset(' + [(r.top - pr.top) / sc, (pr.right - r.right) / sc, (pr.bottom - r.bottom) / sc, (r.left - pr.left) / sc].map(function (n) { return Math.max(0, n).toFixed(1) + 'px'; }).join(' ') + ' round ' + Math.max(rad, 14) + 'px)'
      };
      clearTimeout(tmr);
      tmr = setTimeout(function () { pending = null; }, 500);
    }, true);
    var FULL = 'inset(0px 0px 0px 0px round 0px)';
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'childList') {
          [].forEach.call(m.addedNodes, function (n) {
            if (!pending || n.nodeType !== 1 || !n.classList.contains('page')) return;
            var from = pending.from; pending = null;
            n.classList.add('pl-morph');
            n._plFrom = from;
            n.animate([{ clipPath: from, opacity: .6 }, { clipPath: FULL, opacity: 1 }], { duration: 560, easing: EASE });
          });
        } else if (m.type === 'attributes') {
          var el = m.target;
          if (!el.classList || !el.classList.contains('pl-morph')) return;
          if (el.classList.contains('on')) { el._plOpened = true; return; }
          if (el._plOpened && !el._plClosing) {
            el._plClosing = true;
            el.animate([{ clipPath: FULL, opacity: 1 }, { clipPath: el._plFrom, opacity: .4 }], { duration: 420, easing: EASE, fill: 'forwards' });
          }
        }
      });
    }).observe(layer, { childList: true, attributes: true, attributeFilter: ['class'], subtree: true });
  }

  /* ---------- Success burst on result page ---------- */
  function initBurst() {
    var layer = document.getElementById('pageLayer');
    if (!layer || REDUCED) return;
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          var chk = n.matches && n.matches('.res-check') ? n : n.querySelector && n.querySelector('.res-check');
          if (!chk) return;
          setTimeout(function () {
            var b = document.createElement('i');
            b.className = 'pl-burst';
            b.style.top = '50%';
            chk.style.position = chk.style.position || 'relative';
            chk.appendChild(b);
            setTimeout(function () { b.remove(); }, 1000);
          }, 260);
        });
      });
    }).observe(layer, { childList: true, subtree: true });
  }

  function boot() { initTabs(); initHomeNav(); initMorph(); initBurst(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
