(function () {
  'use strict';
  var D = DX.data, U = DX.util;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var root = document.documentElement;
  var scr = $('#screen');
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { tab: 'home', masked: false, briefOpen: false, mounted: {} };
  var stack = [], sheets = [];

  /* ================= Icons ================= */
  var IC = {
    home: '<path d="M4 10.2 12 4l8 6.2V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z"/>',
    pie: '<path d="M11 4a8.5 8.5 0 1 0 9 9h-9z"/><path d="M14 3.6A8.5 8.5 0 0 1 20.4 10H14z"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3.5 3.5l17 17"/><path d="M10.6 5.6c.5-.1.9-.1 1.4-.1 6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.8M6.6 6.7C4 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5v7M8.5 12h7"/>',
    coinHand: '<g fill="currentColor" stroke="none" transform="translate(2.2 1.2)"><path d="M5.59213 18.5019C5.17261 18.6406 4.94492 19.0931 5.08356 19.5126C5.2222 19.9321 5.67468 20.1598 6.09419 20.0211L5.84316 19.2615L5.59213 18.5019ZM11.6622 19.6462L11.5902 18.8494V18.8494L11.6622 19.6462ZM15.1536 18.8769L15.502 19.5971V19.5971L15.1536 18.8769ZM18.4897 15.8681L17.8702 15.3619H17.8702L18.4897 15.8681ZM16.208 13.9854L16.7712 14.5535V14.5535L16.208 13.9854ZM14.6715 15.5087L15.2348 16.0768V16.0768L14.6715 15.5087ZM10.4984 15.3846C10.0566 15.3846 9.69838 15.7428 9.69838 16.1846C9.69838 16.6264 10.0566 16.9846 10.4984 16.9846V16.1846V15.3846ZM18.135 13.7962L17.6939 14.4636V14.4636L18.135 13.7962ZM7.02402 13.2915L7.37933 14.0083H7.37933L7.02402 13.2915ZM11.2001 12.9128L11.4089 12.1405V12.1405L11.2001 12.9128ZM12.8309 13.3538L12.6221 14.126H12.6221L12.8309 13.3538ZM13.3476 15.2829L12.7844 14.7147V14.7147L13.3476 15.2829ZM11.8748 15.6165C11.561 15.9276 11.5589 16.4341 11.8699 16.7479C12.181 17.0616 12.6875 17.0638 13.0013 16.7527L12.4381 16.1846L11.8748 15.6165ZM5.84316 19.2615L6.09419 20.0211C6.23043 19.9761 6.4882 19.9519 6.91417 19.982C7.32387 20.011 7.80032 20.082 8.33863 20.1658C9.36862 20.3262 10.6442 20.5414 11.7341 20.4429L11.6622 19.6462L11.5902 18.8494C10.7405 18.9261 9.68847 18.7567 8.58482 18.5848C8.0563 18.5025 7.51442 18.4205 7.02702 18.386C6.55589 18.3527 6.03779 18.3547 5.59213 18.5019L5.84316 19.2615ZM11.6622 19.6462L11.7341 20.4429C13.2432 20.3066 13.9594 20.3434 15.502 19.5971L15.1536 18.8769L14.8052 18.1568C13.5709 18.754 13.1584 18.7078 11.5902 18.8494L11.6622 19.6462ZM15.1536 18.8769L15.502 19.5971C16.8876 18.9267 18.2725 17.3985 19.1093 16.3742L18.4897 15.8681L17.8702 15.3619C17.0256 16.3958 15.8369 17.6576 14.8052 18.1568L15.1536 18.8769ZM16.208 13.9854L15.6447 13.4173L14.1083 14.9406L14.6715 15.5087L15.2348 16.0768L16.7712 14.5535L16.208 13.9854ZM13.0257 16.1846V15.3846H10.4984V16.1846V16.9846H13.0257V16.1846ZM14.6715 15.5087L14.1083 14.9406C13.8223 15.2241 13.433 15.3846 13.0257 15.3846V16.1846V16.9846C13.853 16.9846 14.6477 16.6589 15.2348 16.0768L14.6715 15.5087ZM18.135 13.7962L18.5761 13.1288C17.6551 12.5201 16.4292 12.6395 15.6447 13.4173L16.208 13.9854L16.7712 14.5535C17.0163 14.3106 17.4034 14.2717 17.6939 14.4636L18.135 13.7962ZM18.4897 15.8681L19.1093 16.3742C19.9692 15.3215 19.6453 13.8355 18.5761 13.1288L18.135 13.7962L17.6939 14.4636C18.04 14.6924 18.0809 15.104 17.8702 15.3619L18.4897 15.8681ZM1.57587 12.3385V13.1385H4.67935V12.3385V11.5385H1.57587V12.3385ZM5.45522 13.1077H4.65522V20.0308H5.45522H6.25522V13.1077H5.45522ZM4.67935 20.8V20H1.57587V20.8V21.6H4.67935V20.8ZM0.8 20.0308H1.6V13.1077H0.8H0V20.0308H0.8ZM1.57587 20.8V20C1.57674 20 1.57973 20.0003 1.58324 20.0018C1.58623 20.003 1.58859 20.0047 1.5905 20.0066C1.5924 20.0085 1.59479 20.0115 1.59681 20.0163C1.59906 20.0216 1.6 20.027 1.6 20.0308H0.8H0C0 20.9039 0.712041 21.6 1.57587 21.6V20.8ZM5.45522 20.0308H4.65522C4.65522 20.027 4.65616 20.0216 4.65841 20.0163C4.66043 20.0115 4.66282 20.0085 4.66473 20.0066C4.66663 20.0047 4.66899 20.003 4.67198 20.0018C4.67549 20.0003 4.67848 20 4.67935 20V20.8V21.6C5.54318 21.6 6.25522 20.9039 6.25522 20.0308H5.45522ZM4.67935 12.3385V13.1385C4.67848 13.1385 4.67549 13.1381 4.67198 13.1367C4.66899 13.1354 4.66663 13.1338 4.66473 13.1319C4.66282 13.13 4.66043 13.1269 4.65841 13.1222C4.65616 13.1169 4.65522 13.1115 4.65522 13.1077H5.45522H6.25522C6.25522 12.2346 5.54319 11.5385 4.67935 11.5385V12.3385ZM1.57587 12.3385V11.5385C0.712038 11.5385 0 12.2346 0 13.1077H0.8H1.6C1.6 13.1115 1.59906 13.1169 1.59681 13.1222C1.59479 13.1269 1.5924 13.13 1.5905 13.1319C1.58859 13.1338 1.58624 13.1354 1.58324 13.1367C1.57973 13.1381 1.57674 13.1385 1.57587 13.1385V12.3385ZM5.84316 13.8769L6.19847 14.5937L7.37933 14.0083L7.02402 13.2915L6.6687 12.5748L5.48784 13.1602L5.84316 13.8769ZM9.45288 12.7231V13.5231H9.77106V12.7231V11.9231H9.45288V12.7231ZM11.2001 12.9128L10.9913 13.6851L12.6221 14.126L12.8309 13.3538L13.0397 12.5815L11.4089 12.1405L11.2001 12.9128ZM13.3476 15.2829L12.7844 14.7147L11.8748 15.6165L12.4381 16.1846L13.0013 16.7527L13.9109 15.851L13.3476 15.2829ZM12.8309 13.3538L12.6221 14.126C12.8956 14.2 12.9735 14.5272 12.7844 14.7147L13.3476 15.2829L13.9109 15.851C14.9854 14.7856 14.4904 12.9738 13.0397 12.5815L12.8309 13.3538ZM9.77106 12.7231V13.5231C10.1833 13.5231 10.5937 13.5776 10.9913 13.6851L11.2001 12.9128L11.4089 12.1405C10.8751 11.9962 10.3243 11.9231 9.77106 11.9231V12.7231ZM7.02402 13.2915L7.37933 14.0083C8.02283 13.6893 8.73278 13.5231 9.45288 13.5231V12.7231V11.9231C8.48667 11.9231 7.53348 12.1461 6.6687 12.5748L7.02402 13.2915ZM15.5415 6.95385H14.7415C14.7415 8.20489 13.7167 9.23077 12.4381 9.23077V10.0308V10.8308C14.5874 10.8308 16.3415 9.10148 16.3415 6.95385H15.5415ZM12.4381 10.0308V9.23077C11.1594 9.23077 10.1346 8.20489 10.1346 6.95385H9.33458H8.53457C8.53457 9.10148 10.2887 10.8308 12.4381 10.8308V10.0308ZM9.33458 6.95385H10.1346C10.1346 5.7028 11.1594 4.67692 12.4381 4.67692V3.87692V3.07692C10.2887 3.07692 8.53457 4.80621 8.53457 6.95385H9.33458ZM12.4381 3.87692V4.67692C13.7167 4.67692 14.7415 5.7028 14.7415 6.95385H15.5415H16.3415C16.3415 4.80621 14.5874 3.07692 12.4381 3.07692V3.87692ZM9.33458 6.95385V6.15385C8.0559 6.15385 7.03109 5.12796 7.03109 3.87692H6.23109H5.43109C5.43109 6.02456 7.18524 7.75385 9.33458 7.75385V6.95385ZM6.23109 3.87692H7.03109C7.03109 2.62588 8.0559 1.6 9.33458 1.6V0.8V0C7.18524 0 5.43109 1.72929 5.43109 3.87692H6.23109ZM9.33458 0.8V1.6C10.6132 1.6 11.6381 2.62588 11.6381 3.87692H12.4381H13.2381C13.2381 1.72929 11.4839 0 9.33458 0V0.8Z"/></g>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14.5h2M14 14.5h2M8 17.5h2"/>',
    brief: '<path d="M5 4.5h10l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19z"/><path d="M15 4.5v4h4M8.5 12.5h7M8.5 16h4.5"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="2.4"/>',
    chevR: '<path d="m9.5 6 6 6-6 6"/>',
    chevL: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    share: '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M5 12.5v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    star: '<path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    shield: '<path d="M12 3.5 19 6v6c0 4.2-3 7.4-7 8.5-4-1.1-7-4.3-7-8.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>',
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6"/><path d="M12 17h.01" stroke-width="2.4"/>',
    gear: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    trend: '<path d="M3.5 16.5 9 11l4 4 7.5-7.5"/><path d="M15 7.5h5.5V13"/>',
    repeat: '<path d="M17 3.5 20 6.5l-3 3"/><path d="M4 11.5V10a3.5 3.5 0 0 1 3.5-3.5H20"/><path d="M7 20.5 4 17.5l3-3"/><path d="M20 12.5V14a3.5 3.5 0 0 1-3.5 3.5H4"/>',
    wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><rect x="4" y="8" width="16.5" height="11.5" rx="2.5"/><path d="M16 13.75h.01" stroke-width="2.6"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M3 9h18M12 9v11"/><path d="M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zM12 9c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
    chat: '<path d="M4.5 12a7.5 7 0 1 1 3.4 5.9L4 19l1.1-3.6A6.8 6.8 0 0 1 4.5 12z"/>',
    aperture: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5 15.5 12M20.5 12 12 16M12 20.5 8.5 12M3.5 12 12 8"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    sell: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/>',
    del: '<path d="M9 5.5h10.5A1.5 1.5 0 0 1 21 7v10a1.5 1.5 0 0 1-1.5 1.5H9L3.5 12z"/><path d="m11.5 9.5 5 5M16.5 9.5l-5 5"/>',
    arrowUp: '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
    doc: '<path d="M7.5 3.5H14l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M14 3.5V8h4"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01" stroke-width="1.8"/>'
  };
  function ic(n, s, c) {
    s = s || 24;
    var fill = n === 'coinHand' ? ' fill' : '';
    return '<svg class="ic' + fill + (c ? ' ' + c : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>';
  }
  var LOGO = '<svg class="dx-logo" viewBox="0 0 16 16" aria-hidden="true"><defs><linearGradient id="dxLg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3E1B6"/><stop offset=".55" stop-color="#D4B47A"/><stop offset="1" stop-color="#A9863F"/></linearGradient></defs><path fill="url(#dxLg)" fill-rule="evenodd" d="M2.8 2.4h5a5.6 5.6 0 0 1 0 11.2h-5z M8 5.1a2.9 2.9 0 1 0 0 5.8a2.9 2.9 0 1 0 0-5.8z"/><circle cx="8" cy="8" r="1.25" fill="url(#dxLg)"/></svg>';

  /* ================= Formatting ================= */
  function fmt(v, d) { d = d == null ? 2 : d; return Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function moneyInner(v, o) {
    if (state.masked && !o.nomask) return '<span class="mask">****</span>';
    var d = o.d == null ? 2 : o.d;
    var sign = o.sign ? (v > 0 ? '+' : v < 0 ? '-' : '') : (v < 0 ? '-' : '');
    var p = fmt(v, d).split('.');
    return (o.yen ? '<span class="cur">¥</span>' : '') + sign + p[0] + (p[1] ? '<span class="dec">.' + p[1] + '</span>' : '');
  }
  function money(v, o) {
    o = o || {};
    return '<span class="money num' + (o.cls ? ' ' + o.cls : '') + '" data-v="' + v + '" data-s="' + (o.sign ? 1 : 0) + '" data-d="' + (o.d == null ? 2 : o.d) + '" data-y="' + (o.yen ? 1 : 0) + '">' + moneyInner(v, o) + '</span>';
  }
  function refreshMoney() {
    $$('.money').forEach(function (el) {
      el.innerHTML = moneyInner(+el.dataset.v, { sign: el.dataset.s === '1', d: +el.dataset.d, yen: el.dataset.y === '1' });
    });
    $$('[data-eye]').forEach(function (el) { el.innerHTML = ic(state.masked ? 'eyeOff' : 'eye', +el.dataset.eye || 16); });
  }
  function pct(v, d) { d = d == null ? 2 : d; return (v > 0 ? '+' : '') + v.toFixed(d) + '%'; }
  function cls(v) { return v > 0 ? 'up' : v < 0 ? 'down' : 'flat'; }
  function md(d) { return D.pad(d.getMonth() + 1) + '-' + D.pad(d.getDate()); }
  function axisLabels(a, b) { var f = (b - a) > 300 * 864e5 ? function (d) { return d.getFullYear() + '.' + D.pad(d.getMonth() + 1); } : md; return [f(a), f(b)]; }
  function ymd(d) { return d.getFullYear() + '.' + D.pad(d.getMonth() + 1) + '.' + D.pad(d.getDate()); }
  function ph(file, tag, extra, style, ext) {
    return '<div class="ph ' + (extra || '') + '"' + (style ? ' style="' + style + '"' : '') + '><img src="assets/bitmaps/' + file + '.' + (ext || 'svg') + '" alt="" draggable="false"><span class="ph-tag">' + file + ' · ' + tag + '</span></div>';
  }
  function riskName(r) { return { R1: '低风险', R2: '中低风险', R3: '中风险', R4: '中高风险', R5: '高风险' }[r] || r; }
  function catOf(id) { return D.cats.find(function (c) { return c.id === id; }); }
  function vib(ms) { try { navigator.vibrate && navigator.vibrate(ms || 6); } catch (e) {} }
  function scale() { return scr.getBoundingClientRect().width / 390 || 1; }

  function reveal(scope) {
    var els = $$('.reveal', scope);
    if (!els.length) return;
    if (!window.gsap || REDUCED) return;
    gsap.fromTo(els, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .055, ease: 'power3.out', clearProps: 'transform,opacity' });
  }
  function growBars(scope) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      $$('[data-w]', scope).forEach(function (e) { e.style.width = e.dataset.w; });
    }); });
  }

  /* ================= Toast (Dynamic Island) ================= */
  var island = $('#island'), toastEl = $('#toast'), toastT = 0, islandBooted = false;
  function islandClose() {
    clearTimeout(toastT);
    island.classList.remove('open', 'compact');
    island.removeAttribute('data-island-go');
    toastEl.classList.remove('on');
  }
  function islandShow(inner, opts) {
    opts = opts || {};
    clearTimeout(toastT);
    if (root.classList.contains('is-mobile')) {
      toastEl.innerHTML = inner;
      toastEl.classList.add('on');
      toastT = setTimeout(function () { toastEl.classList.remove('on'); }, opts.ms || 2000);
      return;
    }
    if (opts.go) island.setAttribute('data-island-go', opts.go);
    else island.removeAttribute('data-island-go');
    island.classList.toggle('compact', !!opts.compact);
    island.innerHTML = '<div class="isl">' + inner + '</div>';
    island.classList.add('open');
    toastT = setTimeout(function () { islandClose(); }, opts.ms || 2100);
  }
  function toast(msg, ok) {
    islandShow(
      (ok ? '<span class="ok">' + ic('check', 13) + '</span>' : '') + '<span>' + msg + '</span>',
      { ms: 2100 }
    );
  }
  function islandUnread() {
    if (root.classList.contains('is-mobile')) { push('messages'); return; }
    islandShow(
      '<span class="msg"></span><span>1 条未读 · 收益提醒</span><span class="hint">轻点查看</span>',
      { ms: 4200, go: 'messages' }
    );
  }
  function islandLive() {
    if (islandBooted) return;
    islandBooted = true;
    islandShow(
      '<span class="live"></span><span>收益已更新</span>',
      { ms: 1800, compact: true }
    );
  }
  island.addEventListener('click', function (e) {
    if (!island.classList.contains('open')) return;
    e.stopPropagation();
    var go = island.getAttribute('data-island-go');
    islandClose();
    if (go) push(go);
  });

  /* ================= Odometer ================= */
  var DIG = '0123456789'.split('').map(function (d) { return '<i>' + d + '</i>'; }).join('');
  function Odo(el) { this.el = el; this.shape = null; this.cols = []; }
  Odo.prototype.set = function (str, fast) {
    if (state.masked) { this.el.innerHTML = '<span class="odo"><span class="mask">******</span></span>'; this.shape = null; return; }
    var shape = str.replace(/\d/g, '0');
    if (shape !== this.shape) {
      var dot = str.indexOf('.');
      this.el.innerHTML = '<span class="odo">' + str.split('').map(function (ch, i) {
        var sm = dot >= 0 && i >= dot ? ' sm' : '';
        return /\d/.test(ch) ? '<span class="od' + sm + '"><span class="ods">' + DIG + '</span></span>' : '<span class="oc' + sm + '">' + ch + '</span>';
      }).join('') + '</span>';
      this.cols = $$('.ods', this.el);
      this.shape = shape;
      this.el.offsetWidth;
    }
    var ds = str.replace(/\D/g, '');
    this.cols.forEach(function (c, i) {
      var dur = fast ? .3 : 1.15, delay = fast ? 0 : i * .05;
      c.style.transition = 'transform ' + dur + 's cubic-bezier(.22,1,.36,1) ' + delay + 's';
      c.style.transform = 'translateY(' + (-(+ds[i]) * 10) + '%)';
    });
  };

  /* ================= HOME ================= */
  var rings = null, odo = null, pctOdo = null, homeSel = -1;
  var GOALS = [
    { k: '年度收益目标', d: '已赚 ' + fmt(D.YEAR_PNL, 0) + ' / 30,000', s: '还差 ' + fmt(30000 - D.YEAR_PNL, 0) + '<br>预计 3 月达成', v: Math.round(D.YEAR_PNL / 30000 * 100), c1: '#F0C4B0', c2: '#E08A7A', ink: '#B85A4E' },
    { k: '本月定投进度', d: '已扣 3 / 4 期 · 每周一', s: '下次扣款 12-08<br>每期 1,000 元', v: 75, c1: '#EED9A0', c2: '#D4A24A', ink: '#9A6E12' },
    { k: '购房首付目标', d: fmt(D.TOTAL, 0) + ' / 500,000', s: '还差 ' + fmt(500000 - D.TOTAL, 0) + '<br>预计 2028 年', v: Math.round(D.TOTAL / 500000 * 100), c1: '#D8C4F2', c2: '#A078E0', ink: '#6B4CB0' }
  ];
  function renderHome() {
    var el = $('#tab-home');
    var top = D.held.slice().sort(function (a, b) { return Math.abs(b.dayPnl) - Math.abs(a.dayPnl); }).slice(0, 5);
    var maxAbs = Math.max.apply(null, top.map(function (f) { return Math.abs(f.dayPnl); }));
    el.innerHTML =
      ph('wm-hero-band', '顶栏暖金水印带·3x', 'hero-wm', '', 'webp') +
      '<div class="cbar home-bar" data-cbar="8">' +
        '<div class="brand"><span class="bm">' + LOGO + '</span>DeanX <em>理财</em></div>' +
        '<div class="cbar-r">' +
          '<button class="ibtn" data-act="toast:搜索基金、组合与主题" aria-label="搜索">' + ic('search', 22) + '</button>' +
          '<button class="ibtn" data-act="islandmsg" aria-label="消息">' + ic('bell', 22) + '<i class="dot"></i></button>' +
        '</div>' +
      '</div>' +
      '<div class="home-body">' +
        '<section class="hero">' +
          '<div class="hero-meta reveal"><span class="greet">晚上好，薛鼎</span><span class="sep"></span><span class="ts">收益更新于 12-07 20:30</span></div>' +
          '<div class="ar-stage reveal" id="arStage" aria-label="活力三环：点圆环或左右滑动查看目标">' +
            '<canvas></canvas>' +
            '<div class="ar-center">' +
              '<div class="ar-face" id="arFaceT">' +
                '<button class="rc-label" data-act="mask"><span>总资产(元)</span><span data-eye="14">' + ic('eye', 14) + '</span></button>' +
                '<div class="rc-value num" id="rcValue"></div>' +
                '<div class="rc-sub num" id="rcSub"></div>' +
              '</div>' +
              '<div class="ar-face off" id="arFaceG"><div class="ar-gk" id="arGk"></div><div class="ar-pct num"><span id="arPct"></span><i>%</i></div><div class="ar-gs" id="arGs"></div></div>' +
            '</div>' +
          '</div>' +
          '<div class="ar-list" id="arList">' +
            GOALS.map(function (g, i) {
              return '<button class="ar-row pre" data-act="goal:' + i + '" style="--c1:' + g.c1 + ';--c2:' + g.c2 + '"><i class="dot"></i>' +
                '<div><b>' + g.k + '</b><span>' + g.d + '</span></div>' +
                '<div class="r num"><em data-gv>0</em>%<span>完成度</span></div><div class="mbar"><u></u></div></button>';
            }).join('') +
          '</div>' +
          '<div class="hstats reveal">' +
            '<div class="hs"><div class="k">今日收益</div><div class="v ' + cls(D.TODAY_PNL) + '">' + money(D.TODAY_PNL, { sign: true }) + '</div></div>' +
            '<div class="hs"><div class="k">持有收益</div><div class="v ' + cls(D.HOLD_PNL) + '">' + money(D.HOLD_PNL, { sign: true }) + '</div></div>' +
            '<div class="hs"><div class="k">近1年收益率</div><div class="v num ' + cls(D.YEAR_RET) + '">' + pct(D.YEAR_RET) + '</div></div>' +
          '</div>' +
        '</section>' +
        '<div class="quick reveal">' +
          '<button class="qk primary" data-act="buy:011208"><span class="qi">' + ic('coinHand', 24) + '</span>买入</button>' +
          '<button class="qk" data-act="push:calendar"><span class="qi">' + ic('cal', 24) + '</span>收益日历</button>' +
          '<button class="qk" data-act="brief"><span class="qi">' + ic('brief', 24) + '<i class="ac"></i></span>财富简报</button>' +
          '<button class="qk" data-act="push:trades"><span class="qi">' + ic('list', 24) + '</span>交易记录</button>' +
        '</div>' +
        '<section class="sec reveal">' +
          '<div class="sec-h"><h2>今日收益贡献<span class="sub">Top 5</span></h2><button class="more" data-act="tab:assets">全部持仓' + ic('chevR', 15) + '</button></div>' +
          '<div class="card contrib">' +
            '<div class="ctb-h"><span>持仓</span><span>拖累 · 贡献</span></div>' +
            top.map(function (f) {
              var w = (Math.abs(f.dayPnl) / maxAbs * 50).toFixed(1) + '%';
              return '<button class="ctb-row" data-act="push:fund:' + f.code + '">' +
                '<div class="ctb-n"><b>' + f.short + '</b><span>' + f.type + ' · ' + catOf(f.cat).name + '</span></div>' +
                '<div class="ctb-bar"><i class="ctb-fill ' + (f.dayPnl >= 0 ? 'pos' : 'neg') + '" data-w="' + w + '"></i></div>' +
                '<div class="ctb-v ' + cls(f.dayPnl) + '">' + money(f.dayPnl, { sign: true }) + '</div></button>';
            }).join('') +
          '</div>' +
        '</section>' +
        '<section class="sec reveal" style="padding:0">' +
          '<div class="sec-h" style="margin:0 20px 12px"><h2>为你精选</h2><button class="more" data-act="tab:discover">更多策略' + ic('chevR', 15) + '</button></div>' +
          '<div class="hscroll">' +
            D.portfolios.map(function (p) {
              return '<button class="pick" data-act="push:portfolio:' + p.id + '">' +
                '<div class="cov">' + ph(p.cover, '策略封面', '', 'height:100%', 'webp') + '<span class="tag glass badge">' + p.tag + '</span></div>' +
                '<div class="b"><div class="t">' + p.name + '</div><div class="d">' + p.desc + '</div>' +
                '<div class="m"><div><div class="v num ' + cls(p.y1) + '">' + pct(p.y1) + '</div><div class="k">近1年收益率</div></div>' +
                '<div style="width:84px;height:34px">' + DX.spark(p.spark, 84, 34, '#B8955A', true) + '</div></div></div></button>';
            }).join('') +
          '</div>' +
        '</section>' +
        '<section class="sec reveal" style="margin-top:14px">' +
          '<button class="card brief-entry" data-act="brief">' +
            '<div class="tx"><span class="ey">Daily Brief · 12.07</span><h3>今天，你的钱多赚了一顿<br>晚餐</h3><p>4 个章节读懂今天的收益与节奏</p><span class="go">打开简报' + ic('chevR', 14) + '</span></div>' +
            ph('brief-ch1', '晚餐实拍', '', '', 'webp') +
          '</button>' +
        '</section>' +
        '<p class="risk-foot">基金过往业绩不预示其未来表现，投资需谨慎。<br>数据仅用于产品原型演示，由 <b>DeanX 理财</b> 虚构生成。</p>' +
      '</div>' +
      '<div class="skel-wrap" id="homeSkel">' +
        '<div class="sk" style="width:160px;height:14px;margin:0 auto"></div>' +
        '<div class="sk" style="width:300px;height:300px;border-radius:50%;margin:26px auto 0"></div>' +
        '<div class="sk" style="height:66px;margin-top:40px;border-radius:20px"></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-top:22px;padding:0 10px">' + '<div class="sk" style="height:52px;border-radius:18px"></div>'.repeat(4) + '</div>' +
      '</div>';
  }

  function setCenter() {
    var sub = $('#rcSub');
    if (!sub) return;
    odo.set(fmt(D.TOTAL));
    sub.textContent = '今日收益 ' + (state.masked ? '****' : (D.TODAY_PNL >= 0 ? '+' : '-') + fmt(D.TODAY_PNL));
    sub.className = 'rc-sub num ' + cls(D.TODAY_PNL);
  }
  function showGoal(i) {
    homeSel = i;
    var g = GOALS[i], list = $('#arList');
    if (g) {
      $('#arGk').textContent = g.k;
      $('#arGs').innerHTML = g.s; $('#arGs').style.color = g.ink;
      pctOdo.set(String(g.v));
      vib(6);
    }
    $('#arFaceT').classList.toggle('off', i >= 0);
    $('#arFaceG').classList.toggle('off', i < 0);
    list.classList.toggle('has', i >= 0);
    $$('.ar-row', list).forEach(function (r, j) { r.classList.toggle('on', j === i); });
  }
  function countInt(el, to, dur) {
    var t0 = performance.now();
    (function step(now) {
      var t = Math.min(1, (now - t0) / dur);
      el.textContent = t < 1 ? Math.round(to * (1 - Math.pow(2, -10 * t))) : to;
      if (t < 1) requestAnimationFrame(step);
    })(t0);
  }
  function introRings() {
    showGoal(-1);
    rings.intro();
    odo.set(fmt(D.TOTAL).replace(/\d/g, '0'));
    setTimeout(setCenter, 60);
    $$('.ar-row', $('#arList')).forEach(function (r, i) {
      r.classList.add('pre'); r.querySelector('u').style.width = '0'; r.querySelector('[data-gv]').textContent = '0';
      setTimeout(function () {
        r.classList.remove('pre');
        r.querySelector('u').style.width = GOALS[i].v + '%';
        countInt(r.querySelector('[data-gv]'), GOALS[i].v, 900);
      }, 420 + i * 110);
    });
  }

  function mountHome() {
    odo = new Odo($('#rcValue'));
    pctOdo = new Odo($('#arPct'));
    rings = new DX.ActRings($('#arStage'), { goals: GOALS, onSelect: showGoal });
  }
  function focusGoal(i) {
    i = i === homeSel ? -1 : i;
    rings.select(i, true);
    showGoal(i);
  }
  function bootHome() {
    var skel = $('#homeSkel');
    if (!skel) {
      reveal($('#tab-home'));
      introRings();
      growBars($('#tab-home'));
      setTimeout(islandLive, REDUCED ? 200 : 1100);
      return;
    }
    setTimeout(function () {
      skel.classList.add('done');
      setTimeout(function () { skel.remove(); }, 450);
      reveal($('#tab-home'));
      introRings();
      growBars($('#tab-home'));
      setTimeout(islandLive, REDUCED ? 200 : 1100);
    }, REDUCED ? 50 : 750);
  }

  /* ================= Boot splash ================= */
  function isCaptureMode() {
    try { return !!new URLSearchParams(location.search).get('capture'); } catch (e) { return false; }
  }
  function setBootProgress(pct) {
    var p = Math.max(0, Math.min(1, pct));
    var ring = $('#bootSplash .boot-ring');
    var label = $('#bootPct');
    if (ring) ring.style.setProperty('--boot-pct', p.toFixed(3));
    if (label) label.textContent = String(Math.round(p * 100));
  }
  function preloadUrl(url) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = function () { resolve(url); };
      img.src = url;
    });
  }
  function criticalAssetUrls() {
    return [
      'assets/bitmaps/wm-hero-band.webp',
      'assets/bitmaps/wm-hero-gold.webp',
      'assets/bitmaps/brief-ch1.webp',
      'assets/bitmaps/cover-strategy-growth.webp',
      'assets/bitmaps/cover-strategy-global.webp',
      'assets/bitmaps/cover-strategy-steady.webp',
      'assets/bitmaps/cover-strategy-cash.webp',
      'assets/bitmaps/tab-home-on.svg',
      'assets/bitmaps/coin-hand.svg'
    ];
  }
  function preloadCritical(onProgress) {
    var urls = criticalAssetUrls();
    var total = urls.length + 1;
    var done = 0;
    function bump() { done += 1; if (onProgress) onProgress(done / total); }
    if (onProgress) onProgress(0);
    var fontP = (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(bump, bump);
    var imgPs = urls.map(function (u) { return preloadUrl(u).then(bump); });
    return Promise.all([fontP].concat(imgPs));
  }
  function dismissBootSplash() {
    return new Promise(function (resolve) {
      var splash = $('#bootSplash');
      if (!splash) {
        root.removeAttribute('data-booting');
        resolve();
        return;
      }
      splash.classList.add('is-ready');
      setBootProgress(1);
      setTimeout(function () {
        splash.classList.add('is-done');
        splash.setAttribute('aria-busy', 'false');
        setTimeout(function () {
          root.removeAttribute('data-booting');
          resolve();
        }, 420);
      }, 220);
    });
  }
  function runBootGate() {
    var hint = $('#bootHint');
    var hints = ['正在同步资产数据', '校准收益模型', '连接账户会话'];
    var hi = 0;
    var hintIv = setInterval(function () {
      hi = (hi + 1) % hints.length;
      if (hint) hint.textContent = hints[hi];
    }, 900);
    var t0 = performance.now();
    var minMs = 1000;
    var maxMs = 6000;
    var settled = false;
    var work = preloadCritical(function (pct) {
      setBootProgress(Math.min(0.96, pct * 0.96));
    }).then(function () { settled = true; });
    return Promise.race([
      work.then(function () {
        var remain = Math.max(0, minMs - (performance.now() - t0));
        return remain ? new Promise(function (r) { setTimeout(r, remain); }) : null;
      }),
      new Promise(function (r) { setTimeout(r, maxMs); })
    ]).then(function () {
      clearInterval(hintIv);
      if (hint) hint.textContent = settled ? '就绪' : '进入原型';
      return dismissBootSplash();
    });
  }
  function replayBootSplash() {
    var splash = $('#bootSplash');
    if (!splash) return;
    closeBrief(true); closeAllSheets(true); popAll(true);
    goTab('home');
    renderHome();
    mountHome();
    state.mounted.home = true;
    islandBooted = false;
    splash.classList.remove('is-ready', 'is-done');
    splash.setAttribute('aria-busy', 'true');
    setBootProgress(0);
    var hint = $('#bootHint');
    if (hint) hint.textContent = '正在同步资产数据';
    root.setAttribute('data-booting', '1');
    var t0 = performance.now(), dur = 1500;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      setBootProgress(p * 0.96);
      if (p < 1) requestAnimationFrame(step);
      else {
        if (hint) hint.textContent = '就绪';
        dismissBootSplash().then(function () { bootHome(); });
      }
    })(t0);
  }

  /* ================= ASSETS ================= */
  var mountainChart = null, mRange = 365;
  var RANGES = [{ k: '1月', n: 30 }, { k: '3月', n: 91 }, { k: '6月', n: 182 }, { k: '1年', n: 365 }];
  function renderAssets() {
    var el = $('#tab-assets');
    var holds = D.held.slice().sort(function (a, b) { return b.amount - a.amount; });
    var last35 = D.days.slice(-35);
    var calRef = calRefVal();
    el.innerHTML =
      '<div class="cbar" data-cbar="44"><div class="cbar-t">资产</div><div class="cbar-r">' +
        '<button class="ibtn" data-act="mask" aria-label="隐藏金额"><span data-eye="22">' + ic('eye', 22) + '</span></button>' +
        '<button class="ibtn" data-act="push:trades" aria-label="交易记录">' + ic('list', 22) + '</button></div></div>' +
      '<h1 class="ltitle">资产<small>更新于 12-07 20:30</small></h1>' +
      '<div class="card sum-card reveal"><div class="wm"></div>' +
        '<div class="k">总资产(元)<button data-act="mask"><span data-eye="15">' + ic('eye', 15) + '</span></button></div>' +
        '<div class="big">' + money(D.TOTAL) + '</div>' +
        '<div class="sum-grid">' +
          '<div><div class="k">今日收益</div><div class="v ' + cls(D.TODAY_PNL) + '">' + money(D.TODAY_PNL, { sign: true }) + '</div></div>' +
          '<div><div class="k">持有收益</div><div class="v ' + cls(D.HOLD_PNL) + '">' + money(D.HOLD_PNL, { sign: true }) + '</div></div>' +
          '<div><div class="k">近1年收益</div><div class="v ' + cls(D.YEAR_PNL) + '">' + money(D.YEAR_PNL, { sign: true }) + '</div></div>' +
        '</div></div>' +
      '<section class="sec reveal" style="margin-top:16px"><div class="card mt-card">' +
        '<div class="mt-top"><div><h3>收益曲线</h3><p>累计收益走势</p></div>' +
          '<div class="seg" data-seg="mrange">' + RANGES.map(function (r) { return '<button data-act="mrange:' + r.n + '" class="' + (r.n === mRange ? 'on' : '') + '">' + r.k + '</button>'; }).join('') + '<i class="seg-ind"></i></div></div>' +
        '<div class="mt-total" id="mtTotal"></div>' +
        '<div class="mt-canvas-wrap"><canvas id="mtCanvas"></canvas><div class="mt-tip" id="mtTip"></div></div>' +
        '<div class="mt-legend"><span class="tot"><i></i>合计</span>' + D.cats.map(function (c) { return '<button data-act="mcmp:' + c.id + '"><i style="background:' + c.color + '"></i>' + c.name + '</button>'; }).join('') + '</div>' +
      '</div></section>' +
      '<section class="sec reveal"><div class="sec-h"><h2>资产配置</h2><span class="sub">点击类别展开</span></div>' +
        '<div class="card alloc">' +
          '<div class="al-bar">' + D.cats.map(function (c) { return '<span style="flex-grow:' + c.share + ';background:' + c.color + '"></span>'; }).join('') + '</div>' +
          D.cats.map(function (c) {
            return '<button class="al-row" data-act="alc:' + c.id + '"><i style="background:' + c.color + '"></i>' +
              '<div class="n">' + c.name + '<span class="num">' + c.pct + '% · ' + c.funds.length + ' 只</span></div>' +
              '<div class="a"><b>' + money(c.amount) + '</b><span class="' + cls(c.dayPnl) + '">今日 ' + money(c.dayPnl, { sign: true }) + '</span></div>' + ic('chevR', 16, 'chev') + '</button>' +
              '<div class="al-sub" data-sub="' + c.id + '">' + c.funds.map(holdRow).join('') + '</div>';
          }).join('') +
        '</div></section>' +
      '<section class="sec reveal"><div class="sec-h"><h2>全部持仓<span class="sub">' + holds.length + ' 只</span></h2><span class="more">按金额</span></div>' +
        '<div class="card holds">' + holds.map(holdRow).join('') + '</div></section>' +
      '<section class="sec reveal"><button class="card cal-entry" data-act="push:calendar">' +
        '<div><h3>收益日历</h3><p>12 月已有 5 个交易日</p><div class="v up">' + money(monthSum(2026, 11), { sign: true }) + '</div></div>' +
        '<div class="cal-mini">' + last35.map(function (d) { return '<i style="' + heatStyle(d.pnl, calRef, d.weekend) + '"></i>'; }).join('') + '</div>' +
      '</button></section>' +
      '<p class="risk-foot">持仓金额按最新净值估算，以基金公司确认为准。<br>基金过往业绩不预示其未来表现。</p>';
  }
  function holdRow(f) {
    return '<button class="hold-row" data-act="push:fund:' + f.code + '"><div class="n"><b>' + f.name + '</b><span><em class="tag">' + f.type + '</em>持有收益 <i class="' + cls(f.holdPnl) + '" style="font-style:normal">' + money(f.holdPnl, { sign: true }) + '</i></span></div>' +
      '<div class="a"><b>' + money(f.amount) + '</b><span class="' + cls(f.dayPnl) + '">' + money(f.dayPnl, { sign: true }) + '</span></div></button>';
  }
  function mountAssets() {
    mountainChart = new DX.Mountain($('#mtCanvas'), {
      w: 334, h: 210,
      onHover: function (i, cur, x) {
        var tip = $('#mtTip');
        if (i == null) { tip.classList.remove('on'); setMtTotal(); return; }
        var d = cur.dates[i];
        tip.innerHTML = '<div class="d">' + ymd(d) + '</div><div class="r t"><span>合计</span><span class="num">' + signFmt(cur.total[i]) + '</span></div>' +
          cur.layers.filter(function (l) { return l.id === mountainChart.compareId(); }).map(function (l) { return '<div class="r"><span><i style="background:' + l.color + '"></i>' + l.name + '</span><span class="num">' + signFmt(l.vals[i]) + '</span></div>'; }).join('');
        var left = x > 167 ? x - 150 : x + 14;
        tip.style.left = left + 'px';
        tip.classList.add('on');
        $('#mtTotal').innerHTML = '<span class="v num ' + cls(cur.total[i]) + '">' + signFmt(cur.total[i]) + '</span><span class="d">截至 ' + md(d) + ' 累计</span>';
      }
    });
    mountainChart.intro(D.mountain(mRange));
    setMtTotal();
  }
  function signFmt(v) { return state.masked ? '****' : (v >= 0 ? '+' : '-') + fmt(v); }
  function setMtTotal() {
    var data = D.mountain(mRange), v = data.total[data.total.length - 1];
    var label = RANGES.find(function (r) { return r.n === mRange; }).k;
    $('#mtTotal').innerHTML = '<span class="v ' + cls(v) + '">' + money(v, { sign: true }) + '</span><span class="d">近' + label + '累计收益</span>';
  }
  function initSeg(seg) {
    var on = $('button.on', seg), ind = $('.seg-ind', seg);
    if (!on || !ind || !on.offsetWidth) return;
    ind.style.width = on.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + (on.offsetLeft - 2) + 'px)';
  }
  function setSeg(btn) {
    var seg = btn.closest('.seg');
    $$('button', seg).forEach(function (b) { b.classList.toggle('on', b === btn); });
    initSeg(seg);
  }

  /* ================= DISCOVER ================= */
  function renderDiscover() {
    var el = $('#tab-discover');
    var feats = ['growth', 'global', 'steady'].map(function (id) { return D.portfolios.find(function (p) { return p.id === id; }); });
    var rank = D.funds.filter(function (f) { return f.cat !== 'money'; }).sort(function (a, b) { return b.y1 - a.y1; }).slice(0, 5);
    el.innerHTML =
      '<div class="cbar" data-cbar="44"><div class="cbar-t">发现</div><div class="cbar-r"><button class="ibtn" data-act="toast:搜索基金、组合与主题">' + ic('search', 22) + '</button></div></div>' +
      '<h1 class="ltitle">发现<small>为长期而选</small></h1>' +
      '<button class="search-pill reveal" data-act="toast:搜索基金、组合与主题">' + ic('search', 18) + '搜索基金 / 组合 / 主题</button>' +
      '<div class="chips reveal" id="dChips">' + ['精选', '稳健', '进取', '均衡', '现金管理'].map(function (t, i) { return '<button class="chip' + (i ? '' : ' on') + '" data-act="chip:' + t + '">' + t + '</button>'; }).join('') + '</div>' +
      '<div class="feat reveal" id="feat">' +
        feats.map(function (p) {
          return '<button class="feat-card" data-act="push:portfolio:' + p.id + '">' + ph(p.cover, '策略封面', '', '', 'webp') + '<div class="veil"></div>' +
            '<div class="fb"><div class="ey">' + p.ey + '</div><h3>' + p.name + '</h3><div class="fm"><b class="num">' + pct(p.y1) + '</b>近1年 · 最大回撤 ' + pct(p.maxDD) + '</div></div></button>';
        }).join('') +
      '</div>' +
      '<div class="feat-dots" id="featDots">' + feats.map(function (p, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div>' +
      '<section class="sec reveal" style="margin-top:22px"><div class="sec-h"><h2>组合策略</h2><span class="sub">DeanX 投顾团队精选</span></div>' +
        '<div class="card" id="stratList">' + D.portfolios.map(stratRow).join('') + '</div></section>' +
      '<section class="sec reveal"><div class="sec-h"><h2>主题精选</h2></div><div class="themes">' +
        D.themes.map(function (t) {
          var f = D.fundMap[t.code];
          return '<button class="theme" data-act="push:fund:' + t.code + '">' + ph(t.cover, '扁平插画') + '<div class="tt"><b>' + t.name + '</b><span class="num ' + cls(f.y1) + '">近1年 ' + pct(f.y1) + '</span></div></button>';
        }).join('') + '</div></section>' +
      '<section class="sec reveal"><div class="sec-h"><h2>热门榜单</h2><span class="sub">近1年收益率</span></div>' +
        '<div class="card rank">' + rank.map(function (f, i) {
          return '<button class="rk" data-act="push:fund:' + f.code + '"><span class="no">' + (i + 1) + '</span><div class="n"><b>' + f.name + '</b><span>' + f.type + ' · ' + riskName(f.risk) + '</span></div><div class="v num ' + cls(f.y1) + '">' + pct(f.y1) + '<small>近1年</small></div></button>';
        }).join('') + '</div></section>' +
      '<p class="risk-foot">组合策略由 DeanX 投顾团队管理，历史回测不代表未来收益。<br>请根据自身风险承受能力审慎选择。</p>';
  }
  function stratRow(p) {
    return '<button class="strat" data-act="push:portfolio:' + p.id + '" data-tag="' + p.tag + '"><div><div class="t">' + p.name + '<span class="tag gold">' + p.tag + '</span></div><div class="d">' + p.desc + '</div>' +
      '<div class="ms"><div><div class="v num ' + cls(p.y1) + '">' + pct(p.y1) + '</div><div class="k">近1年</div></div><div><div class="v num">' + pct(p.maxDD) + '</div><div class="k">最大回撤</div></div><div><div class="v">' + p.hold + '</div><div class="k">建议持有</div></div></div></div>' +
      DX.spark(p.spark, 92, 44, p.y1 >= 0 ? '#D2455A' : '#2A9473', true) + '</button>';
  }
  function mountDiscover() {
    var feat = $('#feat'), dots = $$('#featDots i');
    function para() {
      var c = feat.scrollLeft + feat.clientWidth / 2;
      $$('.feat-card', feat).forEach(function (card, i) {
        var mid = card.offsetLeft + card.offsetWidth / 2;
        var off = (mid - c) / card.offsetWidth;
        var img = $('img', card);
        if (img) img.style.transform = 'scale(1.12) translateX(' + (-off * 24) + 'px)';
      });
      var idx = Math.round(feat.scrollLeft / 346);
      dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    }
    feat.addEventListener('scroll', para, { passive: true });
    para();
  }

  /* ================= ME ================= */
  function renderMe() {
    var el = $('#tab-me');
    el.innerHTML =
      '<div class="cbar" data-cbar="44"><div class="cbar-t">我的</div><div class="cbar-r"><button class="ibtn" data-act="islandmsg">' + ic('bell', 22) + '<i class="dot"></i></button><button class="ibtn" data-act="toast:设置">' + ic('gear', 22) + '</button></div></div>' +
      '<div class="me-head reveal"><div class="avatar"><span>薛</span></div><div><h2>薛鼎</h2><p><span class="tag gold">稳健型 C3</span>已陪伴你 486 天</p></div></div>' +
      '<div class="mcard-wrap reveal"><div class="mcard" id="mcard"><div class="glare"></div>' +
        '<div class="mt"><div><div class="lv">DEANX · GOLD MEMBER</div><div class="nm">Xue Ding</div></div><div class="chip-g"></div></div>' +
        '<div class="mb"><div><div class="k">会员编号</div><div class="v num">8826 0917 1207</div></div><div class="pts"><div class="k">成长值</div><div class="v num">12,860</div></div></div>' +
      '</div></div>' +
      '<div class="card mstats reveal"><button data-act="toast:3 个定投计划进行中"><div class="v num">3</div><div class="k">定投计划</div></button><button data-act="push:trades"><div class="v num">6</div><div class="k">近30天交易</div></button><button data-act="toast:2 张申购费 1 折券可用"><div class="v num">2</div><div class="k">优惠券</div></button></div>' +
      '<div class="card menu reveal">' +
        menuItem('list', '交易记录', '', 'push:trades') +
        menuItem('repeat', '我的定投', '每周一扣款', 'toast:定投管理在演示中未开放') +
        menuItem('card', '银行卡', '2 张', 'toast:招商银行 0921 · 工商银行 3318') +
        menuItem('shield', '风险测评', '稳健型 · 2026-06', 'toast:测评结果有效期至 2027-06') +
      '</div>' +
      '<div class="card menu reveal">' +
        menuItem('bell', '消息中心', '<span class="x badge">2</span>', 'push:messages', true) +
        menuItem('eye', '隐私模式', '<span class="x" id="privX">' + (state.masked ? '已开启' : '未开启') + '</span>', 'mask', true) +
        menuItem('help', '帮助与客服', '7×24 小时', 'toast:客服在演示中未开放') +
        menuItem('info', '关于 DeanX 理财', '', 'push:about') +
      '</div>' +
      '<p class="ver">DeanX 理财 v3.2.0 · 演示数据</p>' +
      '<p class="risk-foot" style="padding-top:8px">基金销售服务由 DeanX 基金销售有限公司（虚构）提供</p>';
  }
  function menuItem(icon, t, x, act, raw) {
    return '<button class="mi" data-act="' + act + '"><span class="mic">' + ic(icon, 18) + '</span><span class="t">' + t + '</span>' + (raw ? x : '<span class="x">' + x + '</span>') + ic('chevR', 16, 'chev') + '</button>';
  }
  function mountMe() {
    var card = $('#mcard');
    if (!card) return;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transition = 'transform .1s';
      card.style.transform = 'rotateY(' + ((x - .5) * 14) + 'deg) rotateX(' + ((.5 - y) * 12) + 'deg)';
      card.style.setProperty('--gx', (x * 100) + '%');
      card.style.setProperty('--gy', (y * 100) + '%');
    });
    card.addEventListener('pointerleave', function () { card.style.transition = ''; card.style.transform = ''; });
  }

  /* ================= Tab routing ================= */
  var TAB_MOUNT = { home: null, assets: mountAssets, discover: mountDiscover, me: mountMe };
  var HOME_ON = '<svg class="ic home-on" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><defs><linearGradient id="tbHomeGold" x1="13" y1="4.3" x2="13" y2="22.2" gradientUnits="userSpaceOnUse"><stop stop-color="#FFB246"/><stop offset="1" stop-color="#FFDE59"/></linearGradient></defs><path d="M4.333 11.05 13 4.333 21.667 11.05V20.583c0 .431-.171.845-.476 1.15-.305.304-.718.476-1.149.476H16.25v-6.5h-6.5v6.5H5.958c-.431 0-.844-.172-1.149-.476A1.625 1.625 0 0 1 4.333 20.583V11.05z" fill="url(#tbHomeGold)" fill-opacity=".27" stroke="#C59B70" stroke-width="1.73" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function syncHomeTabIcon(on) {
    var b = $('.tb[data-tab="home"]');
    if (!b) return;
    b.innerHTML = (on ? HOME_ON : ic('home', 26)) + '首页';
  }
  function goTab(tab) {
    state.tab = tab;
    $$('.tab-page').forEach(function (p) { p.classList.toggle('on', p.id === 'tab-' + tab); });
    $$('.tb').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    syncHomeTabIcon(tab === 'home');
    var page = $('#tab-' + tab);
    if (!state.mounted[tab]) {
      state.mounted[tab] = true;
      TAB_MOUNT[tab] && TAB_MOUNT[tab]();
      if (tab !== 'home') reveal(page);
    }
    $$('.seg', page).forEach(initSeg);
    annotate(tab);
  }

  /* ================= Pages (push) ================= */
  var PAGES = {};
  function push(name, arg, opts) {
    var def = PAGES[name];
    if (!def) return;
    var pg = document.createElement('div');
    pg.className = 'page' + (def.bottom ? ' has-bottom' : '');
    var r = def.render(arg);
    pg.innerHTML =
      '<div class="page-bar' + (r.fadeTitle ? ' fade-t' : '') + '"><div class="pb-l"><button class="ibtn' + (r.glassBack ? ' glass' : '') + '" data-act="back" aria-label="返回">' + ic('chevL', 24) + '</button></div><div class="pb-t">' + r.title + '</div><div class="pb-r">' + (r.actions || '') + '</div></div>' +
      '<div class="page-body">' + r.body + '</div>' + (r.bottom || '');
    $('#pageLayer').appendChild(pg);
    var prev = stack.length ? stack[stack.length - 1].el : $('#tabsWrap');
    var entry = { el: pg, name: name, arg: arg, cleanup: null };
    stack.push(entry);
    var body = $('.page-body', pg), bar = $('.page-bar', pg), th = r.solidAt || 6;
    body.addEventListener('scroll', function () { bar.classList.toggle('solid', body.scrollTop > th); }, { passive: true });
    bindEdgeBack(pg);
    var instant = opts && opts.instant;
    if (instant) { pg.style.transition = 'none'; prev.style.transition = 'none'; }
    requestAnimationFrame(function () {
      pg.classList.add('on'); prev.classList.add('under');
      if (instant) requestAnimationFrame(function () { pg.style.transition = ''; prev.style.transition = ''; });
    });
    if (def.mount) entry.cleanup = def.mount(pg, arg) || null;
    setTimeout(function () { reveal(pg); growBars(pg); $$('.seg', pg).forEach(initSeg); }, instant ? 0 : 120);
    annotate(name);
    return pg;
  }
  function pop(instant) {
    var top = stack.pop();
    if (!top) return;
    var prev = stack.length ? stack[stack.length - 1].el : $('#tabsWrap');
    if (instant) { top.el.style.transition = 'none'; prev.style.transition = 'none'; }
    top.el.classList.remove('on'); prev.classList.remove('under');
    top.cleanup && top.cleanup();
    setTimeout(function () { top.el.remove(); prev.style.transition = ''; }, instant ? 0 : 460);
    annotate(stack.length ? stack[stack.length - 1].name : state.tab);
  }
  function popAll(instant) { while (stack.length) pop(instant); }
  function bindEdgeBack(pg) {
    var x0 = null, dx = 0, prev = null;
    pg.addEventListener('pointerdown', function (e) {
      var r = scr.getBoundingClientRect();
      var lx = (e.clientX - r.left) / scale();
      if (lx > 22 || e.button > 0) return;
      x0 = e.clientX; dx = 0;
      prev = stack.length > 1 ? stack[stack.length - 2].el : $('#tabsWrap');
      pg.classList.add('drag'); prev.style.transition = 'none';
      pg.setPointerCapture(e.pointerId);
    });
    pg.addEventListener('pointermove', function (e) {
      if (x0 == null) return;
      dx = Math.max(0, (e.clientX - x0) / scale());
      pg.style.transform = 'translateX(' + dx + 'px)';
      prev.style.transform = 'translateX(' + (-26 + dx / 390 * 26) + '%)';
    });
    function up() {
      if (x0 == null) return;
      x0 = null; pg.classList.remove('drag'); prev.style.transition = '';
      pg.style.transform = ''; prev.style.transform = '';
      if (dx > 120) pop();
    }
    pg.addEventListener('pointerup', up);
    pg.addEventListener('pointercancel', up);
  }

  /* ---------- Fund detail ---------- */
  var FRANGES = [{ k: '1月', n: 30 }, { k: '3月', n: 91 }, { k: '6月', n: 182 }, { k: '1年', n: 365 }, { k: '3年', n: 1094 }];
  function lineData(f, n) {
    var s = D.navSeries(f.code), L = s.vals.length, st = L - 1 - n;
    var a = [], b = [], idx = [], step = Math.max(1, Math.floor(n / 140));
    for (var i = st; i < L; i += step) idx.push(i);
    if (idx[idx.length - 1] !== L - 1) idx.push(L - 1);
    if (f.cat === 'money') {
      idx.forEach(function (i) { a.push(f.yield7 + 0.16 * Math.sin(i / 23) + 0.05 * Math.sin(i / 6) - (0.16 * Math.sin((L - 1) / 23) + 0.05 * Math.sin((L - 1) / 6))); });
      return { a: a, b: null, zero: null, idx: idx, dates: s.dates, labels: axisLabels(s.dates[st], s.dates[L - 1]), money: true };
    }
    idx.forEach(function (i) {
      a.push((s.vals[i] / s.vals[st] - 1) * 100);
      b.push((Math.exp(s.bench[i] - s.bench[st]) - 1) * 100);
    });
    return { a: a, b: b, zero: 0, idx: idx, dates: s.dates, labels: axisLabels(s.dates[st], s.dates[L - 1]) };
  }
  PAGES.fund = {
    bottom: true,
    render: function (code) {
      var f = D.fundMap[code], money_ = f.cat === 'money', held = f.amount > 0;
      var wan = (f.yield7 / 365 * 100).toFixed(4);
      var periods = [{ k: '近1周', n: 7 }, { k: '近1月', n: 30 }, { k: '近3月', n: 91 }, { k: '近6月', n: 182 }, { k: '近1年', n: 365 }];
      var metrics = money_ ?
        '<div><div class="v hero num gold-t" style="color:var(--gold-3)">' + f.yield7.toFixed(2) + '%</div><div class="k">七日年化</div></div><div><div class="v num">' + wan + '</div><div class="k">万份收益</div></div><div><div class="v num up">' + pct(f.y1) + '</div><div class="k">近1年</div></div>' :
        '<div><div class="v hero num ' + cls(f.y1) + '">' + pct(f.y1) + '</div><div class="k">近1年收益率</div></div><div><div class="v num">' + f.nav.toFixed(4) + '</div><div class="k">单位净值 (12-07)</div></div><div><div class="v num ' + cls(f.dayChg) + '">' + pct(f.dayChg) + '</div><div class="k">日涨跌幅</div></div>';
      var body =
        '<div class="fd-head reveal"><h1>' + f.name + '</h1><div class="tags"><span class="code num">' + f.code + '</span><span class="tag">' + f.type + '</span><span class="tag risk">' + riskName(f.risk) + ' ' + f.risk + '</span><span class="tag line">成立 ' + f.years + '</span></div></div>' +
        '<div class="fd-metrics reveal">' + metrics + '</div>' +
        '<div class="card chart-card reveal"><div class="cc-h"><div class="lgs">' + (money_ ? '<span><i style="background:#B8955A"></i>七日年化(%)</span>' : '<span><i style="background:#B8955A"></i>本基金</span><span><i class="dash"></i>业绩基准</span>') + '</div><div class="rd" data-rd></div></div>' +
          '<canvas data-line></canvas>' +
          '<div class="seg">' + FRANGES.map(function (r) { return '<button data-act="frange:' + r.n + '" class="' + (r.n === 365 ? 'on' : '') + '">' + r.k + '</button>'; }).join('') + '<i class="seg-ind"></i></div></div>' +
        (held ? '<div class="card hold-card reveal"><div class="hc-t">我的持有<span class="tag gold">占总资产 ' + (f.amount / D.TOTAL * 100).toFixed(1) + '%</span></div>' +
          '<div><div class="k">持有金额(元)</div><div class="v">' + money(f.amount) + '</div></div>' +
          '<div><div class="k">持有收益</div><div class="v ' + cls(f.holdPnl) + '">' + money(f.holdPnl, { sign: true }) + '</div></div>' +
          '<div><div class="k">今日收益</div><div class="v ' + cls(f.dayPnl) + '">' + money(f.dayPnl, { sign: true }) + '</div></div>' +
          '<div><div class="k">持有收益率</div><div class="v num ' + cls(f.holdPnl) + '">' + pct(f.holdPnl / (f.amount - f.holdPnl) * 100) + '</div></div></div>' : '') +
        '<div class="card perf reveal"><table><thead><tr><th>业绩表现</th><th>本基金</th><th>同类平均</th><th>同类排名</th></tr></thead><tbody>' +
          periods.map(function (p, i) {
            var v = D.fundReturn(f.code, p.n), avg = v * 0.68 + (i - 2) * 0.12;
            var rk = Math.max(3, Math.round((0.5 - v / 60) * 1800 + i * 37));
            return '<tr><td>' + p.k + '</td><td class="num ' + cls(v) + '">' + pct(v) + '</td><td class="num ' + cls(avg) + '">' + pct(avg) + '</td><td class="rk2 num">' + rk + '/2,146</td></tr>';
          }).join('') + '</tbody></table></div>' +
        '<button class="card mgr reveal" data-act="toast:' + f.manager + '：从业 ' + f.years + '，管理规模 ' + f.scale + '"><span class="av">' + f.manager.charAt(0) + '</span><div><b>' + f.manager + '</b><p>基金经理 · 任职 ' + f.years + ' · 规模 ' + f.scale + '</p></div>' + ic('chevR', 16, 'chev') + '</button>' +
        '<p class="risk-foot">' + riskName(f.risk) + '产品，适合风险承受能力' + (f.risk === 'R1' ? '保守型' : f.risk === 'R2' ? '稳健型' : f.risk === 'R3' ? '平衡型' : '成长型') + '及以上投资者。<br>基金过往业绩不预示其未来表现，基金管理人管理的其他基金业绩不构成本基金业绩的保证。</p>';
      var bottom = '<div class="bottom-bar"><button class="bb-i" data-act="star">' + ic('star', 22) + '自选</button>' +
        (held ? '<button class="bb-i" data-act="toast:卖出流程在演示中未开放">' + ic('sell', 22) + '卖出</button>' : '<button class="bb-i" data-act="toast:定投计划在演示中未开放">' + ic('repeat', 22) + '定投</button>') +
        '<button class="btn btn-gold" data-act="buy:' + f.code + '">' + (money_ ? '转入' : '买入') + '</button></div>';
      return { title: f.short, fadeTitle: true, solidAt: 40, actions: '<button class="ibtn" data-act="toast:已复制分享链接">' + ic('share', 22) + '</button>', body: body, bottom: bottom };
    },
    mount: function (pg, code) {
      var f = D.fundMap[code], rd = $('[data-rd]', pg), cur = null;
      function readout(i) {
        if (i == null) {
          var v = cur.a[cur.a.length - 1];
          rd.innerHTML = cur.money ? '最新<b class="num">' + v.toFixed(3) + '%</b>' : '区间收益<b class="num ' + cls(v) + '">' + pct(v) + '</b>';
          return;
        }
        var d = cur.dates[cur.idx[i]];
        rd.innerHTML = ymd(d) + (cur.money ? '<b class="num">' + cur.a[i].toFixed(3) + '%</b>' : '<b class="num"><span class="' + cls(cur.a[i]) + '">' + pct(cur.a[i]) + '</span> <span style="color:var(--ink-3);font-weight:500">基准 ' + pct(cur.b[i]) + '</span></b>');
      }
      var chart = new DX.Line($('[data-line]', pg), { w: 330, h: 180, onHover: readout });
      pg._setRange = function (n) { cur = lineData(f, n); chart.set(cur, true); readout(null); };
      setTimeout(function () { pg._setRange(365); }, 200);
    }
  };

  /* ---------- Portfolio ---------- */
  var DONUT_COLORS = ['#A8864B', '#D4B67E', '#6B5532', '#E6D4AC', '#2B2620'];
  PAGES.portfolio = {
    bottom: true,
    render: function (id) {
      var p = D.portfolios.find(function (x) { return x.id === id; });
      var items = p.comp.map(function (c, i) { return { code: c.code, w: c.w, color: DONUT_COLORS[i % 5], f: D.fundMap[c.code] }; });
      var body =
        '<div class="pf-cover">' + ph(p.cover, '策略封面', '', '', 'webp') + '<div class="pc"><div class="ey">' + p.ey + '</div><h1>' + p.name + '</h1><p>' + p.desc + '</p></div></div>' +
        '<div class="card pf-metrics reveal"><div><div class="v num ' + cls(p.y1) + '">' + pct(p.y1) + '</div><div class="k">近1年收益率</div></div><div><div class="v num">' + pct(p.maxDD) + '</div><div class="k">最大回撤</div></div><div><div class="v">' + p.hold + '</div><div class="k">建议持有</div></div></div>' +
        '<div class="card chart-card reveal"><div class="cc-h"><div class="lgs"><span><i style="background:#B8955A"></i>近1年组合走势</span></div><div class="rd" data-rd></div></div><canvas data-line></canvas></div>' +
        '<section class="sec reveal" style="margin-top:20px"><div class="sec-h"><h2>配置构成</h2><span class="sub">' + items.length + ' 只基金 · 季度再平衡</span></div>' +
          '<div class="card"><div class="donut-wrap"><div class="donut">' + DX.donut(items, 148, 18) + '<div class="dc"><b class="num" data-dcv>' + items.length + '</b><span data-dcl>只成分基金</span></div></div>' +
          '<div class="dl">' + items.map(function (it, i) { return '<button data-act="dseg:' + i + '"><i style="background:' + it.color + '"></i><span>' + it.f.short + '</span><b class="num">' + it.w + '%</b></button>'; }).join('') + '</div></div>' +
          '<div style="padding:0 16px 4px">' + items.map(function (it) {
            var f = it.f;
            return '<button class="hold-row" data-act="push:fund:' + f.code + '"><div class="n"><b>' + f.name + '</b><span><em class="tag">' + f.type + '</em>' + riskName(f.risk) + '</span></div><div class="a"><b class="num ' + cls(f.y1) + '">' + pct(f.y1) + '</b><span style="color:var(--ink-3);font-weight:500">近1年</span></div></button>';
          }).join('') + '</div></div></section>' +
        '<div class="card quote reveal"><div class="qm">“</div><p>' + p.quote + '</p><div class="by">— DeanX 投顾团队 · 策略说明</div></div>' +
        '<p class="risk-foot">组合策略风险等级 ' + p.risk + '（' + riskName(p.risk) + '）。<br>业绩数据为模拟回测结果，不构成收益承诺。</p>';
      var bottom = '<div class="bottom-bar two"><button class="btn btn-line" data-act="toast:已加入自选">' + ic('star', 20) + '加自选</button><button class="btn btn-gold" data-act="buyp:' + p.id + '">买入组合</button></div>';
      return { title: p.name, fadeTitle: true, glassBack: true, solidAt: 210, body: body, bottom: bottom, actions: '<button class="ibtn glass" data-act="toast:已复制分享链接">' + ic('share', 22) + '</button>' };
    },
    mount: function (pg, id) {
      var p = D.portfolios.find(function (x) { return x.id === id; });
      var items = p.comp.map(function (c) { return { w: c.w, f: D.fundMap[c.code] }; });
      var a = p.spark.map(function (v) { return (v / p.spark[0] - 1) * 100; });
      var dates = []; for (var i = 0; i < a.length; i++) { var d = new Date(D.TODAY); d.setDate(d.getDate() - (a.length - 1 - i)); dates.push(d); }
      var rd = $('[data-rd]', pg);
      function readout(i) {
        if (i == null) { rd.innerHTML = '近1年<b class="num ' + cls(a[a.length - 1]) + '">' + pct(a[a.length - 1]) + '</b>'; return; }
        rd.innerHTML = ymd(dates[i]) + '<b class="num ' + cls(a[i]) + '">' + pct(a[i]) + '</b>';
      }
      var chart = new DX.Line($('[data-line]', pg), { w: 330, h: 160, onHover: readout });
      setTimeout(function () {
        chart.set({ a: a, b: null, zero: 0, labels: axisLabels(dates[0], dates[dates.length - 1]) }, true); readout(null);
        $$('circle.seg-c', pg).forEach(function (c, k) {
          setTimeout(function () { c.setAttribute('stroke-dasharray', c.dataset.len + ' ' + c.dataset.c); }, k * 90);
        });
      }, 280);
      pg._donut = function (i) {
        var btns = $$('.dl button', pg), on = btns[i].classList.contains('on');
        btns.forEach(function (b, k) { b.classList.toggle('on', !on && k === i); });
        $$('circle.seg-c', pg).forEach(function (c, k) {
          c.style.opacity = on || k === i ? 1 : .25;
          c.setAttribute('stroke-width', !on && k === i ? 24 : 18);
        });
        $('[data-dcv]', pg).textContent = on ? items.length : items[i].w + '%';
        $('[data-dcl]', pg).textContent = on ? '只成分基金' : items[i].f.short;
      };
    }
  };

  /* ---------- Calendar ---------- */
  var calRefCache = null;
  function calRefVal() {
    if (calRefCache) return calRefCache;
    var a = D.days.filter(function (d) { return !d.weekend; }).map(function (d) { return Math.abs(d.pnl); }).sort(function (x, y) { return x - y; });
    calRefCache = a[Math.floor(a.length * .9)];
    return calRefCache;
  }
  var MORANDI = { up: [[244, 233, 229], [196, 146, 140]], down: [[232, 238, 231], [139, 162, 143]] };
  function mix3(a, b, t) { return 'rgb(' + a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); }).join(',') + ')'; }
  function heatLevel(v, ref) { return Math.pow(Math.min(1, Math.abs(v) / ref), 0.75); }
  function heatStyle(v, ref, we) {
    if (we) return 'background:linear-gradient(150deg,#F4F1EC,#ECE7DF)';
    var pal = v >= 0 ? MORANDI.up : MORANDI.down, t = heatLevel(v, ref);
    return 'background:linear-gradient(150deg,' + mix3(pal[0], pal[1], Math.max(0, t - 0.28)) + ',' + mix3(pal[0], pal[1], Math.min(1, t + 0.12)) + ')';
  }
  function monthSum(y, m) {
    return D.days.reduce(function (s, d) { return d.date.getFullYear() === y && d.date.getMonth() === m ? s + d.pnl : s; }, 0);
  }
  var dayByKey = {};
  D.days.forEach(function (d) { dayByKey[d.key] = d; });
  function shortV(v) {
    var a = Math.abs(v), s = v >= 0 ? '+' : '-';
    if (state.masked) return '**';
    if (a >= 1000) return s + (a / 1000).toFixed(1) + 'k';
    return s + Math.round(a);
  }
  PAGES.calendar = {
    render: function () {
      var ref = calRefVal();
      return {
        title: '收益日历', solidAt: 6,
        actions: '<button class="ibtn" data-act="mask"><span data-eye="22">' + ic('eye', 22) + '</span></button>',
        body: '<div class="calp"><div class="cal-head reveal"><h2 data-mt></h2><div class="arr"><button class="ibtn" data-act="cal:-1" aria-label="上个月">' + ic('chevL', 22) + '</button><button class="ibtn" data-act="cal:1" aria-label="下个月">' + ic('chevR', 22) + '</button></div></div>' +
          '<div class="card cal-sum reveal" data-sum></div>' +
          '<div class="card cal-box reveal"><div class="cal-week">' + ['一', '二', '三', '四', '五', '六', '日'].map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div><div class="cal-grid" data-grid></div>' +
            '<div class="cal-legend"><span>长按任意一天，滑动查看</span><span class="sc">亏<i style="' + heatStyle(-ref, ref) + '"></i><i style="' + heatStyle(-ref * .3, ref) + '"></i><i style="' + heatStyle(ref * .3, ref) + '"></i><i style="' + heatStyle(ref, ref) + '"></i>盈</span></div>' +
            '<div class="cal-pop" data-pop></div></div>' +
          '<div class="card cal-detail reveal" data-detail></div>' +
          '<p class="risk-foot">收益按每日净值估算；周末仅货币基金产生收益。</p></div>'
      };
    },
    mount: function (pg) {
      var ym = { y: 2026, m: 11 }, sel = null;
      var grid = $('[data-grid]', pg), pop = $('[data-pop]', pg), box = $('.cal-box', pg), ref = calRefVal();
      function render(dir) {
        $('[data-mt]', pg).textContent = ym.y + '年' + (ym.m + 1) + '月';
        var first = new Date(ym.y, ym.m, 1), dim = new Date(ym.y, ym.m + 1, 0).getDate();
        var off = (first.getDay() + 6) % 7, html = '';
        for (var i = 0; i < off; i++) html += '<span></span>';
        var win = 0, lose = 0, sum = 0, last = null;
        for (var dday = 1; dday <= dim; dday++) {
          var k = ym.y + '-' + D.pad(ym.m + 1) + '-' + D.pad(dday), d = dayByKey[k];
          if (!d) { html += '<div class="cc fu"><span class="d">' + dday + '</span></div>'; continue; }
          sum += d.pnl; last = d;
          if (!d.weekend) { if (d.pnl >= 0) win++; else lose++; }
          var isToday = d.i === D.days.length - 1;
          html += '<div class="cc' + (d.weekend ? ' we' : '') + (isToday ? ' today' : '') + (!d.weekend && heatLevel(d.pnl, ref) > 0.62 ? ' deep' : '') + '" data-k="' + k + '"><i class="h" style="' + heatStyle(d.pnl, ref, d.weekend) + '"></i><span class="d">' + dday + '</span><span class="p ' + (d.weekend ? 'flat' : cls(d.pnl)) + '">' + shortV(d.pnl) + '</span></div>';
        }
        grid.innerHTML = html;
        if (dir && window.gsap && !REDUCED) gsap.fromTo(grid, { x: dir * 30, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power3.out' });
        $('[data-sum]', pg).innerHTML = '<div><div class="k">本月收益(元)</div><div class="v big ' + cls(sum) + '">' + money(sum, { sign: true }) + '</div></div><div><div class="k">盈利天数</div><div class="v num">' + win + '<small style="font-size:12px;color:var(--ink-3)"> 天</small></div></div><div><div class="k">亏损天数</div><div class="v num">' + lose + '<small style="font-size:12px;color:var(--ink-3)"> 天</small></div></div>';
        select(last ? last.key : null);
      }
      function select(k) {
        sel = k;
        $$('.cc', grid).forEach(function (c) { c.classList.toggle('sel', c.dataset.k === k); });
        var det = $('[data-detail]', pg);
        if (!k) { det.innerHTML = '<div class="t"><b>本月暂无数据</b></div>'; return; }
        var d = dayByKey[k], ctb = D.dayContrib(d).slice(0, 4);
        var mx = Math.max.apply(null, ctb.map(function (c) { return Math.abs(c.v); })) || 1;
        det.innerHTML = '<div class="t"><b>' + (d.date.getMonth() + 1) + '月' + d.date.getDate() + '日 ' + D.WEEK[d.wd] + '</b><span class="' + cls(d.pnl) + '">' + money(d.pnl, { sign: true }) + '</span></div>' +
          '<div class="bars">' + (d.weekend ? '<p style="font-size:12px;color:var(--ink-3)">休市日，仅货币基金产生收益。</p>' : ctb.map(function (c) {
            return '<div class="br"><span>' + c.f.short + '</span><div class="tr"><i data-w="' + (Math.abs(c.v) / mx * 100).toFixed(0) + '%" style="width:0;background:' + (c.v >= 0 ? 'var(--up)' : 'var(--down)') + '"></i></div><b class="' + cls(c.v) + '">' + money(c.v, { sign: true }) + '</b></div>';
          }).join('')) + '</div>';
        growBars(det);
      }
      function showPop(cell) {
        var d = dayByKey[cell.dataset.k];
        if (!d) return;
        var ctb = D.dayContrib(d).slice(0, 3);
        pop.innerHTML = '<div class="d">' + ymd(d.date) + ' ' + D.WEEK[d.wd] + '</div><div class="v num ' + cls(d.pnl) + '" style="color:' + (d.pnl >= 0 ? '#FF8A9A' : '#6FD3AE') + '">' + signFmt(d.pnl) + '</div>' +
          '<div class="r"><span>当日收益率</span><b class="num">' + pct(d.ret, 3) + '</b></div><div class="r"><span>当日总资产</span><b class="num">' + (state.masked ? '****' : fmt(d.asset)) + '</b></div>' +
          (d.weekend ? '' : ctb.map(function (c) { return '<div class="r"><span>' + c.f.short + '</span><b class="num">' + signFmt(c.v) + '</b></div>'; }).join(''));
        var br = box.getBoundingClientRect(), cr = cell.getBoundingClientRect(), s = scale();
        var x = (cr.left - br.left + cr.width / 2) / s - 107, y = (cr.top - br.top) / s;
        x = Math.max(4, Math.min(x, box.offsetWidth - 218));
        pop.style.left = x + 'px';
        pop.style.top = Math.max(-150, y - pop.offsetHeight - 10) + 'px';
        pop.classList.add('on');
        $$('.cc', grid).forEach(function (c) { c.classList.toggle('press', c === cell); });
      }
      var timer = 0, pressing = false, sx = 0, sy = 0;
      function cellAt(e) { var t = document.elementFromPoint(e.clientX, e.clientY); return t && t.closest ? t.closest('.cc[data-k]') : null; }
      grid.addEventListener('pointerdown', function (e) {
        var c = cellAt(e); sx = e.clientX; sy = e.clientY;
        if (!c) return;
        timer = setTimeout(function () { pressing = true; vib(10); grid.setPointerCapture(e.pointerId); showPop(c); }, 320);
      });
      grid.addEventListener('pointermove', function (e) {
        if (!pressing) { if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) clearTimeout(timer); return; }
        var c = cellAt(e);
        if (c && !c.classList.contains('press')) { vib(3); showPop(c); }
      });
      function up(e) {
        clearTimeout(timer);
        if (pressing) {
          pressing = false; pop.classList.remove('on');
          var c = $('.cc.press', grid); $$('.cc', grid).forEach(function (x) { x.classList.remove('press'); });
          if (c) select(c.dataset.k);
          return;
        }
        var dx = e.clientX - sx;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - sy)) { pg._cal(dx < 0 ? 1 : -1); return; }
        var t = cellAt(e);
        if (t) select(t.dataset.k);
      }
      grid.addEventListener('pointerup', up);
      grid.addEventListener('pointercancel', function () { clearTimeout(timer); pressing = false; pop.classList.remove('on'); });
      pg._cal = function (dir) {
        var nm = ym.m + dir, ny = ym.y;
        if (nm < 0) { nm = 11; ny--; } if (nm > 11) { nm = 0; ny++; }
        if (ny * 12 + nm > 2026 * 12 + 11) { toast('已经是最新月份'); return; }
        if (ny * 12 + nm < 2025 * 12 + 11) { toast('仅展示近一年数据'); return; }
        ym = { y: ny, m: nm }; render(dir);
      };
      pg._rerender = function () { render(0); };
      render(0);
    }
  };

  /* ---------- Messages / About / Trades ---------- */
  PAGES.messages = {
    render: function () {
      return {
        title: '消息', solidAt: 6, actions: '<button class="ibtn" data-act="toast:已全部标为已读">' + ic('check', 22) + '</button>',
        body: '<div class="msg-seg reveal"><div class="seg" style="width:100%"><button class="on" data-act="msg:0">通知</button><button data-act="msg:1">活动</button><i class="seg-ind"></i></div></div>' +
          '<div data-msg="0" class="card reveal" style="margin:0 16px">' + D.messages.map(function (m) {
            return '<button class="msg-item" data-act="toast:' + m.t + '"><span class="mi-ic' + (m.unread ? ' unread' : '') + '">' + ic(m.ic, 20) + '</span><div><div class="tt">' + m.t + '<span>' + m.s + '</span></div><p>' + m.d + '</p></div></button>';
          }).join('') + '</div>' +
          '<div data-msg="1" style="display:none"><div class="empty">' + ph('illu-empty-msg', '扁平插画') + '<b>暂时没有活动</b><p>新的理财活动上线时，我们会第一时间通知你。</p></div></div>'
      };
    }
  };
  PAGES.about = {
    render: function () {
      return {
        title: '关于 DeanX 理财', solidAt: 6,
        body: ph('illu-about', '扁平插画', 'about-hero reveal') +
          '<div class="about-brand reveal"><div class="bm">' + LOGO.replace('width="16" height="16"', 'width="30" height="30"') + '</div><h2>DeanX 理财</h2><p>为年轻一代设计的长期财富工具。<br>看得懂的收益，睡得着的配置。</p></div>' +
          '<div class="card menu reveal" style="margin-top:24px">' + menuItem('doc', '用户服务协议', '', 'toast:用户服务协议') + menuItem('shield', '隐私政策', '', 'toast:隐私政策') + menuItem('info', '版本', 'v3.2.0', 'toast:已是最新版本') + '</div>' +
          '<p class="ver">设计与原型 · 薛鼎 / DeanX<br>所有品牌、产品与数据均为虚构</p>'
      };
    }
  };
  PAGES.trades = {
    render: function () {
      return {
        title: '交易记录', solidAt: 6,
        body: '<div class="card reveal" style="margin:4px 16px 0">' + D.trades.map(function (t) {
          var f = D.fundMap[t.code];
          return '<button class="trade" data-act="push:fund:' + t.code + '"><div><b>' + t.type + '<span class="tag' + (t.type === '卖出' ? '' : ' gold') + '">' + f.type + '</span></b><div class="s">' + f.name + ' · ' + t.t + '</div></div><div class="r"><b class="num">' + (t.type === '卖出' ? '' : '') + money(t.amt) + '</b><div class="s st ' + (t.st === '确认中' ? 'ing' : 'ok') + '">' + t.st + '</div></div></button>';
        }).join('') + '</div><p class="risk-foot">仅展示近 30 天记录</p>'
      };
    }
  };

  /* ---------- Result ---------- */
  PAGES.result = {
    render: function (o) {
      return {
        title: '交易结果', solidAt: 6,
        body: '<div class="res"><div class="res-check"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div><h2>买入申请已提交</h2><p class="s">15:00 后提交，按下一交易日净值确认</p></div>' +
          '<div class="ticket"><div class="tk-top">' + ph('share-ticket-ornament', '抽象装饰', 'orn') + '<div class="n">' + o.name + '</div><div class="v num">¥' + fmt(o.v) + '</div>' +
            '<div class="r">' + (o.cash > 0 ? '<span>活期+ <b class="num">¥' + fmt(o.cash) + '</b></span>' : '') + (o.card > 0 ? '<span>储蓄卡 <b class="num">¥' + fmt(o.card) + '</b></span>' : '') + '<span>手续费 <b class="num">¥' + fmt(o.fee) + '</b></span></div></div>' +
            '<div class="perf-line"></div>' +
            '<div class="tl"><div class="st3 done"><i class="dt"></i><div><b>提交申请</b><span>资金已冻结</span></div><time class="num">今天 20:41</time></div>' +
              '<div class="st3"><i class="dt"></i><div><b>确认份额</b><span>按 12-08 净值计算</span></div><time class="num">12-09 周三</time></div>' +
              '<div class="st3"><i class="dt"></i><div><b>查看收益</b><span>首笔收益到账</span></div><time class="num">12-10 周四</time></div></div></div>' +
          '<div class="res-actions"><button class="btn btn-line" data-act="goassets">查看持仓</button><button class="btn btn-gold" data-act="back">完成</button></div>'
      };
    }
  };

  /* ================= Sheets ================= */
  function openSheet(html, cls_) {
    var sh = document.createElement('div');
    sh.className = 'sheet ' + (cls_ || '');
    sh.innerHTML = '<div class="grab"></div>' + html;
    $('#sheetLayer').appendChild(sh);
    sheets.push(sh);
    $('#sheetScrim').classList.add('on');
    requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('on'); }); });
    bindSheetDrag(sh);
    return sh;
  }
  function closeSheet(sh, instant) {
    sh = sh || sheets[sheets.length - 1];
    if (!sh) return;
    sheets.splice(sheets.indexOf(sh), 1);
    if (instant) sh.style.transition = 'none';
    sh.classList.remove('on');
    setTimeout(function () { sh.remove(); }, instant ? 0 : 450);
    if (!sheets.length) $('#sheetScrim').classList.remove('on');
  }
  function closeAllSheets(instant) { while (sheets.length) closeSheet(null, instant); }
  function bindSheetDrag(sh) {
    var y0 = null, dy = 0;
    sh.addEventListener('pointerdown', function (e) {
      if (!e.target.closest('.grab, .sh-head') || e.target.closest('button')) return;
      y0 = e.clientY; dy = 0; sh.classList.add('drag'); sh.setPointerCapture(e.pointerId);
    });
    sh.addEventListener('pointermove', function (e) {
      if (y0 == null) return;
      dy = Math.max(0, (e.clientY - y0) / scale());
      sh.style.transform = 'translateY(' + dy + 'px)';
    });
    function up() {
      if (y0 == null) return;
      y0 = null; sh.classList.remove('drag'); sh.style.transform = '';
      if (dy > 110) closeSheet(sh);
    }
    sh.addEventListener('pointerup', up);
    sh.addEventListener('pointercancel', up);
  }

  function keypadHTML(pin) {
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    var h = keys.map(function (k) { return '<button class="k" data-key="' + k + '">' + k + '</button>'; }).join('');
    if (pin) h += '<span></span><button class="k" data-key="0">0</button><button class="k fn k-del" data-key="del" aria-label="删除">' + ic('del', 24) + '</button>';
    else h += '<button class="k" data-key=".">.</button><button class="k" data-key="0" style="grid-column:span 2">0</button><button class="k fn k-del" data-key="del" aria-label="删除">' + ic('del', 24) + '</button><button class="k k-ok" data-key="ok">确认<br>买入</button>';
    return '<div class="keypad' + (pin ? ' pin' : '') + '">' + h + '</div>';
  }

  var FLOW_P = ['M116 44 C 136 44, 130 78, 150 78', 'M116 112 C 136 112, 130 78, 150 78', 'M254 78 L 278 78'];
  function tweenNum(el, to, f) {
    var from = el._v == null ? to : el._v, t0 = performance.now();
    el._v = to;
    cancelAnimationFrame(el._raf);
    if (REDUCED || from === to) { el.textContent = f(to); return; }
    (function step(now) {
      var p = Math.min(1, (now - t0) / 520);
      el.textContent = f(from + (to - from) * U.easeOut(p));
      if (p < 1) el._raf = requestAnimationFrame(step);
    })(t0);
  }
  function FlowPulse(sh) {
    var NS = 'http://www.w3.org/2000/svg', g = $('[data-pulses]', sh);
    var paths = [$('[data-b1]', sh), $('[data-b2]', sh), $('[data-b3]', sh)];
    var nodes = [$('[data-n1]', sh), $('[data-n2]', sh), $('[data-n3]', sh), $('[data-n4]', sh)];
    var live = [], raf = 0, alive = true;
    function beat(n, c) { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); }
    function spawn(pi, delay, done) {
      setTimeout(function () {
        if (!alive) return;
        var halo = document.createElementNS(NS, 'circle'), dot = document.createElementNS(NS, 'circle');
        halo.setAttribute('r', 8); halo.setAttribute('class', 'pl-halo');
        dot.setAttribute('r', 3.4); dot.setAttribute('class', 'pl-dot');
        g.appendChild(halo); g.appendChild(dot);
        live.push({ p: paths[pi], len: paths[pi].getTotalLength(), t0: performance.now(), dur: pi === 2 ? 340 : 620, halo: halo, dot: dot, done: done });
        if (pi < 2) beat(nodes[pi], 'send');
        if (!raf) raf = requestAnimationFrame(tick);
      }, delay);
    }
    function tick(now) {
      raf = 0;
      live = live.filter(function (q) {
        var t = Math.min(1, (now - q.t0) / q.dur), e = U.easeInOut(t);
        var pt = q.p.getPointAtLength(q.len * e);
        var sc = 0.6 + 0.6 * Math.sin(Math.PI * t);
        q.halo.setAttribute('cx', pt.x); q.halo.setAttribute('cy', pt.y); q.halo.setAttribute('r', 8 * sc);
        q.dot.setAttribute('cx', pt.x); q.dot.setAttribute('cy', pt.y);
        q.halo.style.opacity = q.dot.style.opacity = t < .1 ? t * 10 : t > .9 ? (1 - t) * 10 : 1;
        if (t >= 1) { q.halo.remove(); q.dot.remove(); q.done && q.done(); return false; }
        return true;
      });
      if (live.length) raf = requestAnimationFrame(tick);
    }
    this.burst = function (src, n) {
      if (REDUCED || !src.length) return;
      var left = 0;
      src.forEach(function (pi) {
        for (var k = 0; k < n; k++) {
          left++;
          spawn(pi, k * 120 + pi * 60, function () {
            beat(nodes[2], 'beat');
            if (--left === 0) spawn(2, 60, function () { beat(nodes[3], 'beat'); });
          });
        }
      });
    };
    this.kill = function () { alive = false; };
  }

  function openBuy(target) {
    var item;
    if (target.pid) {
      var p = D.portfolios.find(function (x) { return x.id === target.pid; });
      item = { name: p.name, code: '组合投顾', risk: p.risk, rate: 0.001, nav: 1, money: false };
    } else {
      var f = D.fundMap[target.code];
      item = { name: f.name, code: f.code, risk: f.risk, rate: f.cat === 'money' ? 0 : 0.0015, nav: f.nav, money: f.cat === 'money', y7: f.yield7 };
    }
    var s = { amt: '5000', agree: false, prefer: true };
    var sh = openSheet(
      '<div class="sh-head"><div><div class="tt">' + (item.money ? '转入' : '买入') + '</div><div class="st2">' + item.name + '<span class="tag risk">' + item.risk + '</span></div></div><button class="ibtn" data-act="sheetclose" aria-label="关闭">' + ic('close', 22) + '</button></div>' +
      '<div class="sh-body">' +
        '<div class="amt-box"><span class="cur">¥</span><span class="av num" data-av></span><i class="caret"></i><button class="all" data-b="all">全部活期+</button></div>' +
        '<div class="amt-hint" data-hint></div>' +
        '<div class="qamt">' + [1000, 5000, 10000, 20000].map(function (v) { return '<button data-q="' + v + '" class="num">' + (v >= 10000 ? v / 10000 + '万' : fmt(v, 0)) + '</button>'; }).join('') + '</div>' +
        '<div class="rng"><div class="tr"><i data-fill></i></div><input type="range" min="0" max="30000" step="100" data-rng aria-label="金额滑杆"></div>' +
        '<div class="rng-marks" style="display:flex;justify-content:space-between;font-size:10px;color:var(--ink-4);font-weight:600"><span>0</span><span>1万</span><span>2万</span><span>3万</span></div>' +
        '<div class="flow" data-flow>' +
          '<span class="flow-cap" data-cap="1" style="left:0"><b>1</b>钱从哪来</span><span class="flow-cap" data-cap="2" style="left:150px"><b>2</b>汇聚买入</span><span class="flow-cap" data-cap="3" style="left:278px"><b>3</b>开始赚钱</span>' +
          '<svg viewBox="0 0 350 138"><path class="base" d="' + FLOW_P[0] + '" stroke-width="2"/><path class="base" d="' + FLOW_P[1] + '" stroke-width="2"/><path class="base" d="' + FLOW_P[2] + '" stroke-width="2"/>' +
          '<path class="fb" data-b1 d="' + FLOW_P[0] + '"/><path class="fb" data-b2 d="' + FLOW_P[1] + '"/><path class="fb" data-b3 d="' + FLOW_P[2] + '"/><g data-pulses></g></svg>' +
          '<div class="fnode src" data-n1 style="left:0;top:18px;width:116px;height:52px"><div class="l"><i style="background:var(--gold-grad)"></i><span>活期+ 余额 <em data-r1></em></span></div><div class="v num" data-v1></div></div>' +
          '<div class="fnode src" data-n2 style="left:0;top:86px;width:116px;height:52px"><div class="l"><i style="background:#C23A3A"></i>招商银行 0921</div><div class="v num" data-v2></div></div>' +
          '<div class="fnode tgt" data-n3 style="left:150px;top:44px;width:104px;height:68px"><div class="l">' + (item.money ? '转入' : '买入') + ' · 预计份额</div><div class="v num" data-v3></div><div class="l sm" data-v4></div></div>' +
          '<div class="fnode earn" data-n4 style="left:278px;top:44px;width:72px;height:68px">' + ic('trend', 16) + '<div class="v num">12-09</div><div class="l sm">起计收益</div></div>' +
        '</div>' +
        '<div class="flow-opt"><span>优先使用活期+ 余额，不足部分由储蓄卡支付</span><button class="sw2 on" data-b="prefer" aria-label="优先活期+"></button></div>' +
        '<button class="agree" data-b="agree"><span class="ck">' + ic('check', 11) + '</span><span>我已阅读并同意<a>《基金合同》</a><a>《招募说明书》</a>及<a>《风险揭示书》</a>，知晓该产品为' + riskName(item.risk) + '等级</span></button>' +
      '</div>' + keypadHTML(false), 'buy');
    var av = $('[data-av]', sh), hint = $('[data-hint]', sh), rng = $('[data-rng]', sh), fill = $('[data-fill]', sh), ok = $('.k-ok', sh);
    var pulse = new FlowPulse(sh), lastV = null, burstT = 0, lastChange = 0, busy = false;
    var hb = setInterval(function () {
      if (!sh.isConnected) { clearInterval(hb); pulse.kill(); return; }
      if (busy || performance.now() - lastChange < 1800) return;
      var c = calc(); pulse.burst(srcOf(c), 1);
    }, 2600);
    function srcOf(c) { var r = []; if (c.cash > 0) r.push(0); if (c.card > 0) r.push(1); return c.v >= 10 && !c.over ? r : []; }
    function calc() {
      var v = parseFloat(s.amt || '0') || 0;
      var cash = s.prefer ? Math.min(v, D.CASH_AVAIL) : 0, card = Math.max(0, v - cash);
      var fee = v * item.rate / (1 + item.rate);
      return { v: v, cash: cash, card: card, fee: fee, over: card > D.CARD_LIMIT };
    }
    function update() {
      var c = calc();
      if (s.amt) {
        var parts = s.amt.split('.');
        av.textContent = fmt(+parts[0], 0) + (parts.length > 1 ? '.' + parts[1] : '');
        av.classList.remove('ph0');
      } else { av.textContent = '0.00'; av.classList.add('ph0'); }
      if (c.v > 0 && c.v < 10) hint.innerHTML = '<span class="warn">最低买入金额 10.00 元</span>';
      else if (c.over) hint.innerHTML = '<span class="warn">储蓄卡单笔限额 5 万元，请调整金额</span>';
      else hint.innerHTML = item.rate ? '<span>预估手续费 ¥' + fmt(c.fee) + '</span><span>费率 <s>1.50%</s> ' + (item.rate * 100).toFixed(2) + '%</span>' : '<span>0 手续费 · 随时可取</span><span>预计 12-09 开始计收益</span>';
      tweenNum($('[data-v1]', sh), c.cash, function (x) { return '¥' + fmt(x); });
      tweenNum($('[data-r1]', sh), D.CASH_AVAIL - c.cash, function (x) { return fmt(x, 0); });
      tweenNum($('[data-v2]', sh), c.card, function (x) { return '¥' + fmt(x); });
      var n1 = $('[data-n1]', sh), n2 = $('[data-n2]', sh), v3 = $('[data-v3]', sh);
      n1.classList.toggle('act', c.cash > 0); n1.classList.toggle('off', !(c.cash > 0));
      n2.classList.toggle('act', c.card > 0); n2.classList.toggle('off', !(c.card > 0));
      $('[data-n4]', sh).classList.toggle('act', c.v >= 10 && !c.over);
      var shares = c.v ? (c.v - c.fee) / item.nav : 0;
      if (c.v) tweenNum(v3, shares, function (x) { return fmt(x) + ' 份'; }); else { v3._v = 0; v3.textContent = '—'; }
      v3.classList.toggle('long', fmt(shares).length > 9);
      $('[data-v4]', sh).textContent = item.money ? '七日年化 ' + (item.y7 || 1.86).toFixed(2) + '%' : '净值 ' + item.nav.toFixed(4);
      $('[data-b1]', sh).style.strokeWidth = c.cash > 0 ? 3 + c.cash / Math.max(c.v, 1) * 9 : 0;
      $('[data-b2]', sh).style.strokeWidth = c.card > 0 ? 3 + c.card / Math.max(c.v, 1) * 9 : 0;
      $('[data-b3]', sh).style.strokeWidth = c.v >= 10 && !c.over ? 9 : 0;
      if (lastV !== null && c.v !== lastV) {
        lastChange = performance.now();
        clearTimeout(burstT);
        burstT = setTimeout(function () { pulse.burst(srcOf(calc()), 2); }, 140);
      }
      lastV = c.v;
      rng.value = Math.min(c.v, 30000);
      fill.style.width = (Math.min(c.v, 30000) / 30000 * 100) + '%';
      $$('[data-q]', sh).forEach(function (b) { b.classList.toggle('on', +b.dataset.q === c.v); });
      ok.disabled = c.v < 10 || c.over;
    }
    sh.addEventListener('click', function (e) {
      var k = e.target.closest('[data-key]'), b = e.target.closest('[data-b]'), q = e.target.closest('[data-q]');
      if (k) {
        var key = k.dataset.key; vib(3);
        if (key === 'ok') return submit();
        if (key === 'del') s.amt = s.amt.slice(0, -1);
        else if (key === '.') { if (s.amt.indexOf('.') < 0) s.amt = (s.amt || '0') + '.'; }
        else {
          var dot = s.amt.indexOf('.');
          if (dot >= 0 && s.amt.length - dot > 2) return;
          if (dot < 0 && s.amt.replace(/^0/, '').length >= 7) return;
          s.amt = s.amt === '0' ? key : s.amt + key;
        }
        update();
      } else if (q) { s.amt = q.dataset.q; vib(4); update(); }
      else if (b) {
        if (b.dataset.b === 'all') { s.amt = D.CASH_AVAIL.toFixed(2); update(); }
        if (b.dataset.b === 'prefer') { s.prefer = !s.prefer; b.classList.toggle('on', s.prefer); update(); }
        if (b.dataset.b === 'agree') { s.agree = !s.agree; b.classList.toggle('on', s.agree); }
      }
    });
    rng.addEventListener('input', function () { s.amt = String(+rng.value || ''); if (s.amt === '0') s.amt = ''; update(); });
    function submit() {
      var c = calc();
      if (c.v < 10 || c.over) return;
      if (!s.agree) {
        var ag = $('.agree', sh); ag.classList.remove('shake'); void ag.offsetWidth; ag.classList.add('shake');
        vib(20); toast('请先阅读并同意相关协议'); return;
      }
      if (busy) return;
      busy = true; ok.disabled = true;
      var caps = $$('[data-cap]', sh);
      caps.forEach(function (x) { x.classList.remove('lit'); });
      pulse.burst(srcOf(c), 3);
      caps[0].classList.add('lit'); vib(6);
      setTimeout(function () { caps[1].classList.add('lit'); vib(6); }, 520);
      setTimeout(function () { caps[2].classList.add('lit'); vib(10); }, 980);
      setTimeout(function () { busy = false; ok.disabled = false; openPwd(item, c); }, 1450);
    }
    update();
    setTimeout(function () { pulse.burst(srcOf(calc()), 2); }, 520);
    annotate('buy');
  }

  function openPwd(item, c) {
    var pin = '';
    var sh = openSheet(
      '<div class="sh-head"><div><div class="tt">请输入交易密码</div></div><button class="ibtn" data-act="sheetclose" aria-label="关闭">' + ic('close', 22) + '</button></div>' +
      '<div class="pwd" data-pwd><div class="amt num">¥' + fmt(c.v) + '</div><div class="ds">' + item.name + (c.cash > 0 ? ' · 活期+ ¥' + fmt(c.cash) : '') + (c.card > 0 ? ' · 储蓄卡 ¥' + fmt(c.card) : '') + '</div>' +
        '<div class="pwd-dots">' + '<span></span>'.repeat(6) + '</div><div class="fg">任意输入 6 位数字完成演示</div></div>' + keypadHTML(true), 'pwd');
    var dots = $$('.pwd-dots span', sh);
    sh.addEventListener('click', function (e) {
      var k = e.target.closest('[data-key]');
      if (!k || pin.length >= 6) return;
      vib(3);
      if (k.dataset.key === 'del') pin = pin.slice(0, -1); else pin += k.dataset.key;
      dots.forEach(function (d, i) { d.classList.toggle('on', i < pin.length); });
      if (pin.length === 6) {
        setTimeout(function () {
          $('[data-pwd]', sh).innerHTML = '<div class="pwd-load"><div class="spin"></div>正在安全提交…</div>';
          $('.keypad', sh).style.opacity = '.4';
          setTimeout(function () {
            closeAllSheets();
            push('result', { name: item.name, v: c.v, cash: c.cash, card: c.card, fee: c.fee });
            setTimeout(function () { toast('买入申请已提交', true); vib([10, 40, 10]); }, 350);
          }, 1100);
        }, 180);
      }
    });
  }

  /* ================= Brief ================= */
  function openBrief() {
    if (state.briefOpen) return;
    state.briefOpen = true;
    var days = D.days, week = days.slice(-7);
    var wsum = week.reduce(function (s, d) { return s + d.pnl; }, 0);
    var wmax = Math.max.apply(null, week.map(function (d) { return Math.abs(d.pnl); }));
    var top = D.held.slice().sort(function (a, b) { return b.dayPnl - a.dayPnl; }).slice(0, 4);
    var tmax = Math.max.apply(null, top.map(function (f) { return Math.abs(f.dayPnl); }));
    var mix = catOf('mix'), mixShare = Math.round(mix.dayPnl / D.TODAY_PNL * 100);
    var ret = D.TODAY_PNL / (D.TOTAL - D.TODAY_PNL) * 100;
    var el = document.createElement('div');
    el.className = 'brief';
    el.innerHTML =
      '<div class="bf-top"><div class="ttl"><span class="brand"><span class="bm" style="width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:var(--ink-grad)">' + LOGO + '</span></span>财富简报</div><button class="ibtn glass" data-act="briefclose" aria-label="关闭">' + ic('close', 22) + '</button></div>' +
      '<div class="bf-prog">' + '<i></i>'.repeat(5) + '</div>' +
      '<div class="bf-track">' +
        '<section class="bf-ch">' + ph('brief-ch1', '晚餐实拍', 'bf-img', '', 'webp') + '<div class="bf-txt"><div class="bf-ey">Daily Brief · No.341</div><div class="bf-cover-date" style="margin-top:14px">07<small>Dec</small></div>' +
          '<h2>今天，你的钱<br>多赚了一顿<em>晚餐</em></h2><p class="lead">2026 年 12 月 7 日 · 周一。花 1 分钟，看看你的钱今天做了什么。</p><div class="bf-swipe">' + ic('arrowUp', 18) + '上滑开始阅读</div></div></section>' +
        '<section class="bf-ch" data-ch="ledger">' + ph('brief-ch2', '抽象光影', 'bf-img') + '<div class="bf-txt"><div class="bf-ey">01 · 今日账本</div><div class="bf-big up num" data-count="' + D.TODAY_PNL + '">+0.00</div>' +
          '<p class="lead">收益率 <b class="up">' + pct(ret, 3) + '</b>，跑赢了 78% 的 DeanX 用户。下面是今天最卖力的几位：</p>' +
          '<div class="bf-ctb">' + top.map(function (f) { return '<div class="r"><span>' + f.short + '</span><div class="tr"><i data-bw="' + (Math.abs(f.dayPnl) / tmax * 100).toFixed(0) + '%" style="background:' + (f.dayPnl >= 0 ? 'var(--up)' : 'var(--down)') + '"></i></div><b class="num ' + cls(f.dayPnl) + '">' + (f.dayPnl >= 0 ? '+' : '') + f.dayPnl.toFixed(2) + '</b></div>'; }).join('') + '</div></div></section>' +
        '<section class="bf-ch">' + ph('brief-ch3', '扁平插画', 'bf-img') + '<div class="bf-txt"><div class="bf-ey">02 · 本周节奏</div><h2>近 7 天累计<br><span class="num ' + cls(wsum) + '">' + (wsum >= 0 ? '+' : '') + fmt(wsum) + '</span></h2>' +
          '<div class="bf-week">' + week.map(function (d) {
            var h = Math.max(6, Math.abs(d.pnl) / wmax * 100);
            return '<div class="wb"><em class="num ' + (d.weekend ? 'flat' : cls(d.pnl)) + '">' + (d.weekend ? '休' : (d.pnl >= 0 ? '+' : '') + Math.round(d.pnl)) + '</em><i style="height:' + h + '%;background:' + (d.weekend ? 'var(--ink-4)' : d.pnl >= 0 ? 'linear-gradient(180deg,#E07385,#D2455A)' : 'linear-gradient(180deg,#5DBB98,#2A9473)') + '"></i><span>' + D.WEEK[d.wd].slice(1) + '</span></div>';
          }).join('') + '</div></div></section>' +
        '<section class="bf-ch">' + ph('brief-ch4', '抽象光影', 'bf-img') + '<div class="bf-txt"><div class="bf-ey">03 · 一条洞察</div><p class="bf-quote">混合型资产贡献了今天 ' + mixShare + '% 的收益，它也占了你 ' + mix.pct + '% 的仓位——收益与波动，总是结伴而来。</p><p class="lead" style="font-size:12px;color:var(--ink-3)">以上内容仅为数据观察，不构成投资建议。</p></div></section>' +
        '<section class="bf-ch" style="justify-content:center"><div class="bf-txt" style="margin-top:0;padding-bottom:40px"><div class="bf-ey">04 · 收藏今天</div><h2>把今天装进<br>一张<em>卡片</em></h2>' +
          '<div class="share-card" data-share><div class="wm"></div>' + ph('share-ticket-ornament', '抽象装饰', 'orn') +
            '<div class="sc-h"><span class="brand"><span class="bm" style="display:grid;place-items:center;background:var(--ink-grad)">' + LOGO + '</span>DeanX 理财</span><time>2026.12.07</time></div>' +
            '<div class="sc-k">今日收益(元)</div><div class="sc-v up num">+' + fmt(D.TODAY_PNL) + '</div>' +
            '<div class="sc-m"><div><div class="k">收益率</div><div class="v up num">' + pct(ret, 3) + '</div></div><div><div class="k">近7天</div><div class="v num ' + cls(wsum) + '">' + (wsum >= 0 ? '+' : '') + fmt(wsum) + '</div></div><div><div class="k">跑赢用户</div><div class="v num">78%</div></div></div>' +
            '<p class="sc-q">慢慢变富，是一件很酷的事。</p><i class="shine"></i></div>' +
          '<button class="btn btn-gold" style="width:100%;margin-top:18px" data-act="genshare">生成分享卡</button>' +
          '<div class="share-acts" data-acts><button data-act="toast:已保存到相册" ><span class="si">' + ic('download', 20) + '</span>保存图片</button><button data-act="toast:已打开微信"><span class="si">' + ic('chat', 20) + '</span>微信好友</button><button data-act="toast:已打开朋友圈"><span class="si">' + ic('aperture', 20) + '</span>朋友圈</button><button data-act="toast:链接已复制"><span class="si">' + ic('link', 20) + '</span>复制链接</button></div>' +
        '</div></section>' +
      '</div>';
    $('#overlayLayer').appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    var track = $('.bf-track', el), dots = $$('.bf-prog i', el), chs = $$('.bf-ch', el);
    dots[0].classList.add('on');
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = chs.indexOf(en.target);
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
        if (en.target.classList.contains('seen')) return;
        en.target.classList.add('seen');
        $$('[data-bw]', en.target).forEach(function (b) { b.style.width = b.dataset.bw; });
        var cnt = $('[data-count]', en.target);
        if (cnt) countUp(cnt, +cnt.dataset.count);
        if (window.gsap && !REDUCED) gsap.fromTo($$('.bf-txt > *', en.target), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .7, ease: 'power3.out' });
      });
    }, { root: track, threshold: .55 });
    chs.forEach(function (c) { io.observe(c); });
    el._io = io;
    annotate('brief');
  }
  function countUp(el, to) {
    var t0 = performance.now(), dur = REDUCED ? 1 : 1200;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), v = to * U.easeOut(p);
      el.textContent = (state.masked ? '****' : '+' + fmt(v));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function closeBrief(instant) {
    var el = $('.brief');
    if (!el) return;
    state.briefOpen = false;
    el._io && el._io.disconnect();
    if (instant) el.style.transition = 'none';
    el.classList.remove('on');
    setTimeout(function () { el.remove(); }, instant ? 0 : 620);
    annotate(stack.length ? stack[stack.length - 1].name : state.tab);
  }

  /* ================= Mask ================= */
  function toggleMask() {
    state.masked = !state.masked;
    vib(5);
    refreshMoney();
    setCenter();
    if (homeSel >= 0) pctOdo.set(String(GOALS[homeSel].v));
    var px = $('#privX'); if (px) px.textContent = state.masked ? '已开启' : '未开启';
    if (state.mounted.assets) setMtTotal();
    stack.forEach(function (s) { s.el._rerender && s.el._rerender(); });
    var v = $('#rcValue');
    if (v && v.animate && !REDUCED) v.animate([{ filter: 'blur(6px)', opacity: .3 }, { filter: 'blur(0)', opacity: 1 }], { duration: 360, easing: 'ease-out' });
    toast(state.masked ? '已隐藏金额' : '已显示金额');
  }

  /* ================= Actions ================= */
  function act(a, el) {
    var p = a.split(':'), k = p[0], v = p.slice(1).join(':');
    switch (k) {
      case 'tab': popAll(); goTab(v); break;
      case 'push': var pa = v.split(':'); push(pa[0], pa[1]); break;
      case 'back': pop(); break;
      case 'mask': toggleMask(); break;
      case 'toast': toast(v); break;
      case 'islandmsg': vib(8); islandUnread(); break;
      case 'goal': focusGoal(+v); break;
      case 'mcmp':
        var on = el.classList.contains('on');
        $$('.mt-legend button').forEach(function (b) { b.classList.remove('on'); });
        if (!on) el.classList.add('on');
        mountainChart.compare(on ? null : v); vib(3); break;
      case 'brief': openBrief(); break;
      case 'briefclose': closeBrief(); break;
      case 'buy': openBuy({ code: v }); break;
      case 'buyp': openBuy({ pid: v }); break;
      case 'sheetclose': closeSheet(el.closest('.sheet')); break;
      case 'sheetscrim': if (sheets.length) closeSheet(sheets[sheets.length - 1]); break;
      case 'goassets': popAll(); closeBrief(true); goTab('assets'); break;
      case 'mrange':
        mRange = +v; setSeg(el);
        mountainChart.set(D.mountain(mRange), true); setMtTotal(); vib(3);
        break;
      case 'frange': setSeg(el); el.closest('.page')._setRange(+v); vib(3); break;
      case 'alc':
        var sub = $('[data-sub="' + v + '"]'), open = el.classList.toggle('open');
        sub.style.height = open ? sub.scrollHeight + 'px' : '0px';
        break;
      case 'chip':
        $$('#dChips .chip').forEach(function (c) { c.classList.toggle('on', c === el); });
        $$('#stratList .strat').forEach(function (s) { s.style.display = v === '精选' || s.dataset.tag === v ? '' : 'none'; });
        break;
      case 'dseg': el.closest('.page')._donut(+v); break;
      case 'cal': el.closest('.page')._cal(+v); break;
      case 'msg':
        setSeg(el);
        var pg = el.closest('.page');
        $$('[data-msg]', pg).forEach(function (m) { m.style.display = m.dataset.msg === v ? '' : 'none'; });
        break;
      case 'star':
        el.classList.toggle('on');
        var on = el.classList.contains('on');
        $('svg', el).style.fill = on ? 'var(--gold)' : '';
        $('svg', el).style.stroke = on ? 'var(--gold-2)' : '';
        toast(on ? '已加入自选' : '已移出自选', on);
        break;
      case 'genshare':
        var card = $('[data-share]'); card.classList.remove('gen'); void card.offsetWidth; card.classList.add('gen');
        $('[data-acts]').classList.add('on'); el.textContent = '已生成 · 选择分享方式'; vib(12);
        break;
    }
  }
  scr.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t || !scr.contains(t)) return;
    act(t.dataset.act, t);
  });
  $('#tabbar').addEventListener('click', function (e) {
    var b = e.target.closest('.tb');
    if (!b) return;
    if (b.dataset.tab === state.tab && !stack.length) {
      $('#tab-' + state.tab).scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    popAll(); goTab(b.dataset.tab); vib(3);
  });
  $$('.tab-page').forEach(function (pg) {
    pg.addEventListener('scroll', function () {
      var bar = $('[data-cbar]', pg);
      if (bar) bar.classList.toggle('solid', pg.scrollTop > +bar.dataset.cbar);
    }, { passive: true });
  });

  /* ================= Demo shell ================= */
  var ROUTES = [
    { h: '主演示路径' },
    { id: 'home', n: '1', t: '首页 · 活力三环', run: function () { goTab('home'); setTimeout(function () { rings && introRings(); }, 400); } },
    { id: 'brief', n: '2', t: '财富简报', run: function () { goTab('home'); setTimeout(openBrief, 250); } },
    { id: 'assets', n: '3', t: '资产 · 收益曲线', run: function () { goTab('assets'); } },
    { id: 'calendar', n: '4', t: '收益日历 · 长按', run: function () { goTab('assets'); push('calendar'); } },
    { id: 'fund', n: '5', t: '基金详情', run: function () { goTab('assets'); push('fund', '011208'); } },
    { id: 'buy', n: '6', t: '买入 · 账户分流', run: function () { goTab('assets'); push('fund', '011208'); setTimeout(function () { openBuy({ code: '011208' }); }, 520); } },
    { h: '更多页面' },
    { id: 'discover', n: 'D', t: '发现 · 策略货架', run: function () { goTab('discover'); } },
    { id: 'portfolio', n: 'P', t: '组合详情', run: function () { goTab('discover'); push('portfolio', 'growth'); } },
    { id: 'me', n: 'M', t: '我的 · 会员卡', run: function () { goTab('me'); } },
    { id: 'messages', n: 'N', t: '消息中心', run: function () { goTab('me'); push('messages'); } }
  ];
  function renderDemoNav() {
    var nav = $('#siteNav');
    nav.innerHTML = ROUTES.map(function (r) {
      if (r.h) return '<h3>' + r.h + '</h3>';
      return '<button class="dn" data-route="' + r.id + '"><span class="n">' + r.n + '</span>' + r.t + '</button>';
    }).join('') +
      '<button class="dn dn-wide" data-route="__boot">重播启动加载页</button>' +
      '<button class="dn dn-toggle" data-route="__tags">位图标注<span class="sw"></span></button>';
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-route]');
      if (!b) return;
      if (b.dataset.route === '__tags') { root.classList.toggle('show-tags'); return; }
      if (b.dataset.route === '__boot') {
        root.classList.remove('is-nav-open');
        replayBootSplash();
        return;
      }
      var r = ROUTES.find(function (x) { return x.id === b.dataset.route; });
      closeBrief(true); closeAllSheets(true); popAll(true);
      $$('.dn', nav).forEach(function (x) { x.classList.toggle('on', x === b); });
      r.run();
      root.classList.remove('is-nav-open');
    });
  }

  var ANNO = {
    home: { k: '首页', t: '活力三环', li: ['顶栏水印带 / 精选封面 / Brief 均为 Figma 3× 裁切 WebP，按可见框还原', '底栏选中：金渐变房屋图标 + #8F6E35 文案；白底 84% 毛玻璃', '铃铛红点 #C93B4E，外圈 #FCE8BD；简报角标红点全站统一', '为你精选仍横向滑动；三环保持可交互 canvas', '点卡片或圆环联动；左右滑动轮换目标；点中心回到总资产'] },
    assets: { k: '资产', t: '收益曲线', li: ['累计收益以平滑曲线 + 金色渐变面积呈现，终点呼吸光点', '切换 1月/3月/6月/1年 时曲线平滑变形', '点下方类别胶囊，叠加该类收益虚线做对比，再点取消', '在图上按住横向拖动查看任意一天', '资产配置按类别展开查看持仓（手风琴）'] },
    discover: { k: '发现', t: '策略货架', li: ['大封面轮播带视差与分页指示', '组合策略含近1年、最大回撤、建议持有与迷你走势', '筛选标签即时过滤策略列表', '封面均为可替换位图位'] },
    me: { k: '我的', t: '会员卡与设置', li: ['香槟金会员卡随指针倾斜，高光跟随', '隐私模式全局生效：所有金额同步脱敏', '消息、交易记录、关于页均可进入'] },
    fund: { k: '二级页', t: '基金详情', li: ['大标题随滚动收进导航栏', '净值走势与业绩基准对比，可切换区间、按住读数', '持有信息、同类排名、基金经理', '左边缘右滑返回'] },
    portfolio: { k: '二级页', t: '组合详情', li: ['头图位图 + 毛玻璃返回键，滚动后导航栏实体化', '环形配置图按成分依次绘制，点图例高亮单项', '成分基金可继续下钻到基金详情'] },
    calendar: { k: '二级页', t: '收益日历', li: ['莫兰迪渐变热力格：烟粉为盈利、灰绿为亏损，颜色越深金额越大', '长按出现浮层，按住不放在格子间滑动连续查看', '左右滑动或箭头切换月份', '下方卡片展示当日收益贡献拆分'] },
    buy: { k: '交易', t: '买入 · 账户分流', li: ['自绘数字键盘、快捷金额与滑杆三种输入方式联动', '资金像脉冲一样从来源卡片流向份额卡片：来源余额递减、份额递增', '超出活期+ 余额时自动分成两路，金带粗细即占比', '下方三步叙事：钱从哪来 → 汇聚买入 → 12-09 开始赚钱，确认时依次点亮', '输入 6 位密码 → 安全提交 → 结果页票据与时间线'] },
    brief: { k: '沉浸层', t: '财富简报', li: ['点击首页入口打开的全屏故事流，整屏吸附翻页', '右侧进度指示，每章进入时数字滚动、柱状生长', '最后一章生成分享卡：微缩放 + 光泽扫过'] },
    messages: { k: '二级页', t: '消息中心', li: ['分段切换通知与活动', '活动为空时展示插画空态'] },
    trades: { k: '二级页', t: '交易记录', li: ['确认中的交易以金色标记', '点击进入对应基金'] },
    about: { k: '二级页', t: '关于', li: ['品牌头图位图 + 品牌说明'] },
    result: { k: '交易', t: '交易结果', li: ['对勾描边动画 + 票据从下浮入', '15:00 后提交按下一交易日确认，时间线写清每一步'] }
  };
  function annotate(key) {
    var a = ANNO[key];
    if (!a) return;
    $('#annoCol').innerHTML =
      '<div class="anno"><div class="k">' + a.k + '</div><strong>' + a.t + '</strong><ul>' + a.li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="anno"><div class="k">Design System</div><strong>香槟金 × 墨黑 · 年轻财富</strong><p>主色 #C9A86A，正文墨黑 #1D1B18，底色象牙白。涨红跌绿遵循国内习惯；数字一律等宽字形。打开左下“位图标注”可查看所有可替换位图位置。</p></div>';
  }

  /* ================= Mobile preview ================= */
  (function mobilePreview() {
    var CFG = { lw: 390, lh: 844, minH: 560, edge: 24, openDx: 56, closeDx: -48 };
    var stage = $('.stage'), scrim = $('#siteNavScrim');
    function force() {
      try { var q = new URLSearchParams(location.search).get('mobile'); if (q === '1' || q === 'true') return true; if (q === '0' || q === 'false') return false; } catch (e) {}
      return null;
    }
    function isPhone() {
      var ua = navigator.userAgent || '';
      if (/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return !(/Android/i.test(ua) && !/Mobile/i.test(ua));
      return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    }
    function on() { var f = force(); return f !== null ? f : isPhone(); }
    function upd() {
      var wrap = $('.phone-wrap');
      if (!root.classList.contains('is-mobile')) {
        wrap.style.setProperty('--fit', Math.min(1, (innerHeight - 96) / 868).toFixed(3));
        return;
      }
      wrap.style.removeProperty('--fit');
      var w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight;
      var s = w / CFG.lw, lh = h / s;
      if (!isFinite(lh) || lh < CFG.minH) { s = Math.min(w / CFG.lw, h / CFG.lh); lh = CFG.lh; }
      root.style.setProperty('--mobile-scale', (Math.round(s * 1000) / 1000) + '');
      root.style.setProperty('--mobile-h', Math.round(lh) + 'px');
    }
    root.classList.toggle('is-mobile', on());
    upd();
    addEventListener('resize', upd);
    scrim.addEventListener('click', function () { root.classList.remove('is-nav-open'); });
    var tx = 0, ty = 0;
    addEventListener('touchstart', function (e) { if (e.touches[0]) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
    addEventListener('touchend', function (e) {
      if (!root.classList.contains('is-mobile') || !e.changedTouches[0]) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dy) > Math.abs(dx)) return;
      if (tx < CFG.edge && dx > CFG.openDx && !stack.length && !sheets.length && !state.briefOpen) root.classList.add('is-nav-open');
      if (root.classList.contains('is-nav-open') && dx < CFG.closeDx) root.classList.remove('is-nav-open');
    }, { passive: true });
  })();

  /* ================= Boot ================= */
  $('#tabbar').innerHTML = [['home', 'home', '首页'], ['assets', 'pie', '资产'], ['discover', 'compass', '发现'], ['me', 'user', '我的']].map(function (t, i) {
    return '<button class="tb' + (i ? '' : ' on') + '" data-tab="' + t[0] + '">' + ic(t[1], 26) + t[2] + '</button>';
  }).join('');
  renderHome(); renderAssets(); renderDiscover(); renderMe();
  renderDemoNav();
  mountHome();
  state.mounted.home = true;
  goTab('home');
  $('.dn[data-route="home"]').classList.add('on');
  if (isCaptureMode() || REDUCED) {
    root.removeAttribute('data-booting');
    var splashSkip = $('#bootSplash');
    if (splashSkip) splashSkip.remove();
    bootHome();
  } else {
    runBootGate().then(function () { bootHome(); });
  }
})();
