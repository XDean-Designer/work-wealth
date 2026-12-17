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
  var demoUi = { chip: '精选', msgTab: 0, shareGen: false, buyStep: '', briefPage: 0 };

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
    /* Figma file-05 / list icons (18×18 viewBox) */
    brief: '<path d="M11.25 1.8V4.5c0 .497.403.9.9.9h2.7M6.3 5.4h1.8M6.3 8.1h5.4M6.3 10.8h5.4M13.5 3.15c-.4-.358-.816-.783-1.078-1.06A1.35 1.35 0 0 0 11.752 1.8H4.95A1.8 1.8 0 0 0 3.15 3.6v10.8A1.8 1.8 0 0 0 4.95 16.2h8.1a1.8 1.8 0 0 0 1.8-1.8V4.858c0-.23-.088-.451-.247-.617-.296-.306-.789-.81-1.103-1.091z" stroke-width="1.2"/>',
    list: '<path d="M6.75 4.875H15M6.75 9H15M6.75 13.125H15" stroke-width="1.2"/><path d="M3.375 4.875h.008M3.375 9h.008M3.375 13.125h.008" stroke-width="1.8"/>',
    chevR: '<path d="m9.5 6 6 6-6 6"/>',
    chevL: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    share: '<path d="M21 11.459 11.4 5.1v3.6C3 10.5 3 18.9 3 18.9s3.6-4.8 8.4-4.2v3.72L21 11.459z" stroke-width="2" stroke-linejoin="round"/>',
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
    var P = DX.ph && DX.ph[n];
    if (P) return '<svg class="ic phi' + (c ? ' ' + c : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 256 256" aria-hidden="true">' + P.r + '</svg>';
    var fill = n === 'coinHand' ? ' fill' : '';
    var vb = (n === 'brief' || n === 'list') ? '0 0 18 18' : '0 0 24 24';
    return '<svg class="ic' + fill + (c ? ' ' + c : '') + '" width="' + s + '" height="' + s + '" viewBox="' + vb + '" aria-hidden="true">' + IC[n] + '</svg>';
  }
  /* currentColor fill — avoids broken url(#grad) when a display:none SVG owns the same id (mobile hides .stage-brand) */
  function logoSvg() {
    return '<svg class="dx-logo" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M2.8 2.4h5a5.6 5.6 0 0 1 0 11.2h-5z M8 5.1a2.9 2.9 0 1 0 0 5.8a2.9 2.9 0 1 0 0-5.8z"/><circle cx="8" cy="8" r="1.25" fill="currentColor"/></svg>';
  }
  function shareIco(name) {
    return '<img class="si-ico" src="assets/bitmaps/icon-share-' + name + '.svg" alt="" width="22" height="22" draggable="false">';
  }
  function mgrAvHtml(name) {
    var src = D.managerAvatars && D.managerAvatars[name];
    var fb = (name || '?').charAt(0);
    if (!src) {
      return '<span class="av av-brand" aria-hidden="true">' + logoSvg() + '</span>';
    }
    return '<span class="av" data-fb="' + fb + '"><img src="' + src + '" alt="' + name + '" width="44" height="44" decoding="async" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"/></span>';
  }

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
  var bellPillPlayed = false;
  function playBellCapsule() {
    var pill = $('#bellPill');
    if (!pill || bellPillPlayed) return;
    bellPillPlayed = true;
    var track = $('.bp-track', pill);
    var msg = $('.bp-msg', pill);
    function collapse() {
      pill.classList.remove('is-open', 'is-marquee');
      pill.classList.add('is-closing');
      setTimeout(function () {
        pill.classList.remove('is-closing');
        pill.classList.add('is-catch');
        setTimeout(function () { pill.classList.remove('is-catch'); }, 420);
      }, REDUCED ? 200 : 380);
    }
    if (REDUCED) {
      pill.classList.add('is-open');
      setTimeout(collapse, 1400);
      return;
    }
    requestAnimationFrame(function () {
      pill.classList.add('is-open');
      setTimeout(function () {
        if (!track || !msg) { setTimeout(collapse, 1600); return; }
        var need = track.scrollWidth - msg.clientWidth;
        if (need <= 6) {
          setTimeout(collapse, 1700);
          return;
        }
        track.style.setProperty('--bp-shift', '-' + (need + 16) + 'px');
        var dur = Math.min(3400, Math.max(1600, need * 16));
        track.style.animationDuration = dur + 'ms';
        pill.classList.add('is-marquee');
        setTimeout(collapse, dur + 180);
      }, 520);
    });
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
  var rings = null, odo = null, assetOdo = null, ringOdo = null, pctOdo = null, homeSel = -1, goalsOpened = false;
  /* 本月定投：按定投规则逐日推算计划 / 已扣 / 下次，不手填 */
  function dcaMonth() {
    var T = D.TODAY, y = T.getFullYear(), m = T.getMonth(), last = new Date(y, m + 1, 0).getDate();
    var plan = 0, done = 0, next = null, today0 = new Date(y, m, T.getDate()).getTime();
    function hit(d, amt) {
      plan += amt;
      if (d.getTime() <= today0) done += amt;
      else if (!next || d < next.d) next = { d: d, amt: amt };
    }
    for (var day = 1; day <= last; day++) {
      var d = new Date(y, m, day), wd = d.getDay();
      if (wd === 1) hit(d, 1000);          /* 沪深300 每周一 */
      if (wd === 3) hit(d, 500);           /* 纳指100 每周三 */
    }
    var d5 = new Date(y, m, 5);
    if (d5.getDay() === 6) d5 = new Date(y, m, 7); else if (d5.getDay() === 0) d5 = new Date(y, m, 6);
    hit(d5, 2000);                         /* 全球平衡 每月 5 日，遇周末顺延 */
    return { plan: plan, done: done, next: next };
  }
  var DCA_M = dcaMonth();
  var YTD_PACE = D.YTD_PNL / D.YTD_DAYS;   /* 年内日均收益 */
  function etaText(remain, perDay) {
    var eta = new Date(D.TODAY.getTime() + Math.ceil(remain / perDay) * 864e5);
    return '预计 ' + (eta.getFullYear() > D.TODAY.getFullYear() ? eta.getFullYear() + ' 年 ' : '') + (eta.getMonth() + 1) + ' 月达成';
  }
  var GOALS = [
    { k: '年度收益目标', d: '已赚 ¥' + fmt(D.YTD_PNL, 0) + ' / ¥30,000', s: '还差 ' + fmt(30000 - D.YTD_PNL, 0) + '<br>' + etaText(30000 - D.YTD_PNL, YTD_PACE), v: Math.round(D.YTD_PNL / 30000 * 100), c1: '#E8C4B4', c2: '#C97B68', ink: '#8F5346' },
    { k: '本月定投进度', d: '已扣 ¥' + fmt(DCA_M.done, 0) + ' / ¥' + fmt(DCA_M.plan, 0), s: '下次扣款 ' + D.pad(DCA_M.next.d.getMonth() + 1) + '-' + D.pad(DCA_M.next.d.getDate()) + '<br>每期 ' + fmt(DCA_M.next.amt, 0) + ' 元', v: Math.round(DCA_M.done / DCA_M.plan * 100), c1: '#E8D6AC', c2: '#C9A86A', ink: '#8F6E35' },
    { k: '购房首付目标', d: '¥' + fmt(D.TOTAL, 0) + ' / ¥500,000', s: '还差 ' + fmt(500000 - D.TOTAL, 0) + '<br>' + etaText(500000 - D.TOTAL, DCA_M.plan / 30.4 + YTD_PACE), v: Math.round(D.TOTAL / 500000 * 100), c1: '#D9C7A2', c2: '#A68652', ink: '#6F5630' }
  ];
  var HRANGES = [{ n: 7, k: '1周' }, { n: 30, k: '1月' }, { n: 90, k: '3月' }, { n: 180, k: '6月' }, { n: 365, k: '1年' }];
  var heroState = { n: 90, cmp: false };
  function setHeroRange(n) {
    var tab = $('#tab-home'), host = $('#homeLwc');
    if (!tab || !host || !DX.mountHeroChart) return;
    heroState.n = n;
    tab._heroCmp = D.heroCompare(n, n);
    heroTrackT = null;
    DX.mountHeroChart(host, tab._heroCmp, { height: 168, cmp: heroState.cmp });
    var box = $('.lwc-host', host);
    if (box && !REDUCED) { box.classList.remove('rng-swap'); void box.offsetWidth; box.classList.add('rng-swap'); }
    setTimeout(playChartDraw, 70);
    if (odo) odo.set(fmt(D.TOTAL), true);
    setCenter();
  }
  function renderHome() {
    var el = $('#tab-home');
    if (DX.destroyHeroChart) DX.destroyHeroChart();
    var top = D.held.slice().sort(function (a, b) { return Math.abs(b.dayPnl) - Math.abs(a.dayPnl); }).slice(0, 5);
    var maxAbs = Math.max.apply(null, top.map(function (f) { return Math.abs(f.dayPnl); }));
    var heroCmp = D.heroCompare(90, 90);
    el._heroCmp = heroCmp;
    el.innerHTML =
      '<div class="home-gold-top">' +
        '<div class="cbar home-bar home-bar-person home-bar-gold" data-cbar="8">' +
          '<div class="home-hi-row">' +
            '<button class="home-avatar" data-act="tab:me" aria-label="我的">' +
              '<img src="assets/bitmaps/avatar-xueding.webp" alt="薛鼎" width="36" height="36" decoding="async" />' +
            '</button>' +
            '<div class="home-hi">' +
              '<span class="hi-greet">晚上好</span>' +
              '<span class="hi-name">薛鼎 <em class="hi-honor">先生</em></span>' +
            '</div>' +
          '</div>' +
          '<div class="cbar-r">' +
            '<button class="bell-pill" id="bellPill" type="button" data-act="islandmsg" aria-label="消息">' +
              '<span class="bp-msg"><span class="bp-track"><span class="bp-text">' + ((D.messages[0] && (D.messages[0].t + ' · ' + D.messages[0].d)) || '收益已更新') + '</span></span></span>' +
              '<span class="bp-ico">' + ic('bell', 20) + '<i class="dot"></i></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="tab-wm tab-wm--home" aria-hidden="true"><img src="assets/bitmaps/wm-dx-mark-warm.svg" alt="" draggable="false" /></div>' +
      '</div>' +
      '<div class="home-sheet">' +
        '<div class="home-body">' +
          '<section class="home-hero reveal" id="homeHero">' +
            '<div class="hh-card">' +
              '<div class="hh-label">总资产<button data-act="mask" aria-label="隐藏金额"><span data-eye="15">' + ic('eye', 15) + '</span></button></div>' +
              '<div class="hh-value num" id="homeHeroVal"></div>' +
              '<div class="hh-sub num" id="homeHeroSub"></div>' +
            '</div>' +
            '<div class="home-chart" id="homeChart">' +
              '<div class="lwc-mount" id="homeLwc" role="img" aria-label="近3月资产对比走势（同起点）"></div>' +
              '<div class="chart-legend rng-row">' +
                '<div class="rng" id="hRng">' + HRANGES.map(function (r) { return '<button data-act="hrange:' + r.n + '" class="' + (r.n === 90 ? 'on' : '') + '">' + r.k + '</button>'; }).join('') + '</div>' +
                '<button class="cmp-chip" id="hCmp" data-act="hcmp" aria-pressed="false">对比</button>' +
              '</div>' +
              '<div class="cmp-note" id="hCmpNote"><span><i class="c1"></i>沪深300</span><span><i class="c2"></i>货基</span><em>同起点</em></div>' +
            '</div>' +
          '</section>' +
          '<div class="hero-acts reveal home-block home-acts">' +
            '<button class="ha primary" data-act="buy:011208">' + ic('coinHand', 18) + '买入</button>' +
            '<button class="ha ghost" data-act="brief">' + ic('brief', 18) + '财富简报<i class="ac"></i></button>' +
            '<button class="ha ghost" data-act="push:trades">' + ic('list', 18) + '交易记录</button>' +
          '</div>' +
          '<div class="goals-card thick-card reveal home-block home-goals">' +
            '<div class="gc-rows">' +
              GOALS.map(function (g) {
                return '<div class="gc-row" style="--c1:' + g.c1 + ';--c2:' + g.c2 + '">' +
                  '<div class="n">' + g.k + '<span>' + g.d + '</span></div>' +
                  '<div class="pct num">' + g.v + '%</div>' +
                  '<div class="gc-bar"><u data-w="' + g.v + '%"></u></div></div>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<section class="sec reveal home-block home-contrib">' +
            '<div class="sec-h"><h2>今日收益贡献<span class="sub">Top 5</span></h2><button class="more" data-act="tab:assets">全部持仓' + ic('chevR', 15) + '</button></div>' +
            '<div class="card contrib thick-card">' +
              '<div class="ctb-h"><span class="ctb-h-rank"></span><span class="ctb-h-n">持仓</span><span class="ctb-h-bar">拖累 · 贡献</span><span class="ctb-h-v"></span></div>' +
              top.map(function (f, i) {
                var w = (Math.abs(f.dayPnl) / maxAbs * 50).toFixed(1) + '%';
                return '<button class="ctb-row" data-act="push:fund:' + f.code + '">' +
                  '<span class="ctb-rank num' + (i === 0 ? ' top' : '') + '">' + (i + 1) + '</span>' +
                  '<div class="ctb-n"><b>' + f.short + '</b><span>' + f.type + ' · ' + catOf(f.cat).name + '</span></div>' +
                  '<div class="ctb-bar"><i class="ctb-fill ' + (f.dayPnl >= 0 ? 'pos' : 'neg') + '" data-w="' + w + '"></i></div>' +
                  '<div class="ctb-v ' + cls(f.dayPnl) + '">' + money(f.dayPnl, { sign: true }) + '</div></button>';
              }).join('') +
            '</div>' +
          '</section>' +
          '<section class="sec reveal home-block home-picks" style="padding:0">' +
            '<div class="sec-h" style="margin:0 20px 12px"><h2>为你精选</h2><button class="more" data-act="tab:discover">更多策略' + ic('chevR', 15) + '</button></div>' +
            '<div class="hscroll">' +
              D.portfolios.map(function (p) {
                return '<button class="pick" data-act="push:portfolio:' + p.id + '">' +
                  '<div class="cov">' + ph(p.cover, '策略封面', '', 'height:100%', 'webp') + '<span class="tag glass badge">' + p.tag + '</span></div>' +
                  '<div class="b"><div class="t">' + p.name + '</div><div class="d">' + p.desc + '</div>' +
                  '<div class="m"><div><div class="v num ' + cls(p.y1) + '">' + pct(p.y1) + '</div><div class="k">近1年收益率</div></div>' +
                  '<div style="width:84px;height:34px">' + DX.spark(p.spark, 84, 34, p.y1 >= 0 ? '#FF98A3' : '#62D6A9', true) + '</div></div></div></button>';
              }).join('') +
            '</div>' +
          '</section>' +
          '<p class="risk-foot">基金过往业绩不预示其未来表现，投资需谨慎。<br>数据仅用于产品原型演示，由 <b>DeanX 理财</b> 虚构生成。</p>' +
        '</div>' +
      '</div>';
  }

  function setCenter() {
    if (odo) odo.set(fmt(D.TOTAL));
    var dayRet = D.TODAY_PNL / (D.TOTAL - D.TODAY_PNL) * 100;
    var amt = state.masked ? '****' : ((D.TODAY_PNL >= 0 ? '+' : '-') + fmt(D.TODAY_PNL));
    var ret = state.masked ? '****' : pct(dayRet);
    var sub = $('#homeHeroSub');
    if (sub) {
      sub.className = 'hh-sub num ' + cls(D.TODAY_PNL);
      sub.innerHTML = '<span>今日 ' + amt + '</span><i class="dot"></i><span>' + ret + '</span>';
    }
  }

  function mountHome() {
    odo = new Odo($('#homeHeroVal'));
    rings = null; ringOdo = null; pctOdo = null; homeSel = -1; goalsOpened = false;
    var host = $('#homeLwc'), tab = $('#tab-home'), cmp = tab && tab._heroCmp;
    if (host && cmp && DX.mountHeroChart) DX.mountHeroChart(host, cmp, { height: 168 });
    if (host) host.addEventListener('dx:herotrack', function (e) { onHeroTrack(e.detail); });
  }
  /* 拖动图表时，总资产数字跟着手指滚动；松手回到当前值 */
  var heroTrackT = null;
  function onHeroTrack(d) {
    if (!odo || state.masked) return;
    var sub = $('#homeHeroSub');
    if (!d) {
      if (heroTrackT == null) return;
      heroTrackT = null;
      odo.set(fmt(D.TOTAL), true);
      setCenter();
      return;
    }
    if (d.time === heroTrackT) return;
    heroTrackT = d.time;
    vib(2);
    var delta = d.value - d.base, p = String(d.time).split('-');
    var wd = D.WEEK[new Date(+p[0], +p[1] - 1, +p[2]).getDay()];
    odo.set(fmt(d.value), true);
    if (sub) {
      sub.className = 'hh-sub num is-track ' + cls(delta);
      sub.innerHTML = '<span>' + (delta >= 0 ? '+' : '-') + fmt(Math.abs(delta)) + '</span><i class="dot"></i><span>' + pct(delta / d.base * 100) + '</span><i class="dot"></i><span class="muted">' + (+p[1]) + '月' + (+p[2]) + '日 ' + wd + '</span>';
    }
  }
  /* 回到首页时，总资产数字重新滚动一次 */
  DX.replayHero = function () {
    if (!odo || state.masked) return;
    var full = fmt(D.TOTAL);
    odo.set(full.replace(/\d/g, '0'), true);
    setTimeout(function () { odo.set(full); }, 80);
  };
  function playHeroWow() {
    var hero = $('#homeHero'), chart = $('#homeChart');
    if (hero) hero.classList.add('is-wow');
    if (!chart) return;
    if (REDUCED) { chart.classList.add('is-in'); return; }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { chart.classList.add('is-in'); });
    });
  }
  function resetBars(scope) {
    $$('[data-w]', scope).forEach(function (e) {
      e.style.transition = 'none';
      e.style.width = '0px';
    });
    if (scope) void scope.offsetWidth;
    $$('[data-w]', scope).forEach(function (e) { e.style.transition = ''; });
  }
  function setBarsReady(scope) {
    $$('[data-w]', scope).forEach(function (e) {
      e.style.transition = 'none';
      e.style.width = e.dataset.w;
    });
    if (scope) void scope.offsetWidth;
    $$('[data-w]', scope).forEach(function (e) { e.style.transition = ''; });
  }
  function playChartDraw() {
    var path = $('#homeChart .lwc-grad-line path');
    if (!path) return;
    var len = 0;
    try { len = path.getTotalLength(); } catch (e) { return; }
    if (!len) return;
    path.style.transition = 'none';
    path.style.strokeDasharray = String(len);
    path.style.strokeDashoffset = String(len);
    void path.getBoundingClientRect();
    path.style.transition = 'stroke-dashoffset .95s cubic-bezier(.22, .82, .28, 1)';
    path.style.strokeDashoffset = '0';
  }
  function waitImagesReady(rootEl) {
    var imgs = $$('img', rootEl);
    if (!imgs.length) return Promise.resolve();
    return Promise.all(imgs.map(function (img) {
      var ready = function () {
        if (img.decode) return img.decode().then(function () {}, function () {});
        return Promise.resolve();
      };
      if (img.complete && img.naturalWidth) return ready();
      return new Promise(function (resolve) {
        var done = function () { resolve(ready()); };
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    }));
  }
  function waitFrames(n) {
    n = n || 2;
    return new Promise(function (resolve) {
      function step(left) {
        if (left <= 0) { resolve(); return; }
        requestAnimationFrame(function () { step(left - 1); });
      }
      step(n);
    });
  }
  function prepareHomeReady() {
    var tab = $('#tab-home');
    if (!tab) return Promise.resolve();
    var skel = $('#homeSkel');
    if (skel) skel.remove();
    mountHome();
    resetBars(tab);
    if (odo) odo.set(fmt(D.TOTAL).replace(/\d/g, '0'));
    var sub = $('#homeHeroSub');
    if (sub) { sub.className = 'hh-sub num'; sub.innerHTML = ''; }
    var chart = $('#homeChart');
    if (chart) chart.classList.remove('is-in');
    var hero = $('#homeHero');
    if (hero) hero.classList.remove('is-wow');
    ['is-entering', 'enter-top', 'enter-legend', 'enter-acts', 'enter-goals', 'enter-contrib', 'enter-picks'].forEach(function (c) {
      tab.classList.remove(c);
    });
    tab.classList.add('is-entering');
    return waitImagesReady(tab).then(function () { return waitFrames(3); });
  }
  function playHomeEntrance() {
    var tab = $('#tab-home');
    if (!tab) return;
    if (REDUCED) {
      tab.classList.remove('is-entering');
      setBarsReady(tab);
      if (odo) odo.set(fmt(D.TOTAL));
      setCenter();
      playHeroWow();
      setTimeout(playBellCapsule, 200);
      return;
    }
    tab.classList.add('is-entering');
    requestAnimationFrame(function () {
      tab.classList.add('enter-top');
      setTimeout(function () {
        var hero = $('#homeHero');
        if (hero) hero.classList.add('is-wow');
        if (odo) {
          odo.set(fmt(D.TOTAL).replace(/\d/g, '0'));
          setTimeout(function () { setCenter(); }, 70);
        } else setCenter();
      }, 200);
      setTimeout(function () {
        var chart = $('#homeChart');
        if (chart) chart.classList.add('is-in');
        tab.classList.add('enter-legend');
        setTimeout(playChartDraw, 90);
      }, 460);
      setTimeout(function () {
        tab.classList.add('enter-acts');
      }, 820);
      setTimeout(function () {
        tab.classList.add('enter-goals');
        growBars($('.home-goals', tab) || tab);
      }, 920);
      setTimeout(function () {
        tab.classList.add('enter-contrib');
        growBars($('.home-contrib', tab) || tab);
      }, 1120);
      setTimeout(function () {
        tab.classList.add('enter-picks');
      }, 1280);
      setTimeout(playBellCapsule, 1520);
      setTimeout(function () {
        tab.classList.remove('is-entering');
      }, 2100);
    });
  }
  function bootHome() {
    playHomeEntrance();
  }

  /* ================= Boot splash ================= */
  function isCaptureMode() {
    try { return !!new URLSearchParams(location.search).get('capture'); } catch (e) { return false; }
  }
  /* Portfolio capture: force settled display (bell retracted, dial/odo stopped) */
  window.__FIGMA_SETTLE__ = function (cap) {
    if (cap === 'home') {
      bellPillPlayed = true;
      var pill = $('#bellPill');
      if (pill) pill.classList.remove('is-open', 'is-marquee', 'is-closing', 'is-catch');
      islandClose();
      if (odo) odo.set(fmt(D.TOTAL), true);
      return;
    }
    if (cap === 'assets') {
      var hero = $('#assetHero');
      if (hero) {
        var target = +(hero.dataset.dial) || 0;
        setAssetDial(target);
        hero.classList.add('is-wow', 'is-wow-done');
      }
      if (assetOdo) assetOdo.set(fmt(D.TOTAL), true);
      syncAssetHeroMask();
    }
  };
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
      var finish = function () {
        if (img.decode) img.decode().then(function () { resolve(url); }, function () { resolve(url); });
        else resolve(url);
      };
      img.onload = finish;
      img.onerror = function () { resolve(url); };
      img.src = url;
    });
  }
  function criticalAssetUrls() {
    return [
      'assets/bitmaps/wm-hero-band.webp',
      'assets/bitmaps/wm-hero-gold.webp',
      'assets/bitmaps/wm-dx-mark-warm.svg',
      'assets/bitmaps/brief-ch1.jpg',
      'assets/bitmaps/brief-ch2.png',
      'assets/bitmaps/brief-ch3.png',
      'assets/bitmaps/brief-ch4.png',
      'assets/bitmaps/cover-strategy-growth.webp',
      'assets/bitmaps/cover-strategy-global.webp',
      'assets/bitmaps/cover-strategy-steady.webp',
      'assets/bitmaps/cover-strategy-cash.webp',
      'assets/bitmaps/cover-strategy-growth.png',
      'assets/bitmaps/cover-strategy-global.png',
      'assets/bitmaps/cover-strategy-steady.png',
      'assets/bitmaps/cover-strategy-cash.png',
      'assets/bitmaps/cover-theme-gold.png',
      'assets/bitmaps/cover-theme-dividend.png',
      'assets/bitmaps/cover-theme-tech.png',
      'assets/bitmaps/cover-theme-global.png',
      'assets/bitmaps/avatar-xueding.webp',
      'assets/bitmaps/tab-home-on.svg',
      'assets/bitmaps/coin-hand.svg',
      'assets/bitmaps/logo-cmb.svg',
      'assets/bitmaps/logo-cash.svg',
      'assets/bitmaps/logo-cmb.png',
      'assets/bitmaps/wm-dx-mark.svg'
    ];
  }
  function waitForLwc() {
    return new Promise(function (resolve) {
      if (window.LightweightCharts && LightweightCharts.createChart) { resolve(); return; }
      var n = 0, iv = setInterval(function () {
        n += 1;
        if ((window.LightweightCharts && LightweightCharts.createChart) || n > 80) {
          clearInterval(iv); resolve();
        }
      }, 50);
    });
  }
  function preloadCritical(onProgress) {
    var urls = criticalAssetUrls();
    var total = urls.length + 2;
    var done = 0;
    function bump() { done += 1; if (onProgress) onProgress(done / total); }
    if (onProgress) onProgress(0);
    var fontP = (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(bump, bump);
    var lwcP = waitForLwc().then(bump);
    var imgPs = urls.map(function (u) { return preloadUrl(u).then(bump); });
    return Promise.all([fontP, lwcP].concat(imgPs));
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
    var minMs = 900;
    return preloadCritical(function (pct) {
      setBootProgress(Math.min(0.92, pct * 0.92));
    }).then(function () {
      if (hint) hint.textContent = '正在准备首页';
      setBootProgress(0.94);
      return prepareHomeReady();
    }).then(function () {
      setBootProgress(0.99);
      var remain = Math.max(0, minMs - (performance.now() - t0));
      return remain ? new Promise(function (r) { setTimeout(r, remain); }) : null;
    }).then(function () {
      clearInterval(hintIv);
      if (hint) hint.textContent = '就绪';
      setBootProgress(1);
      return dismissBootSplash();
    });
  }
  function replayBootSplash() {
    var splash = $('#bootSplash');
    if (!splash) return;
    closeBrief(true); closeAllSheets(true); popAll(true);
    goTab('home');
    renderHome();
    state.mounted.home = true;
    islandBooted = false;
    bellPillPlayed = false;
    splash.classList.remove('is-ready', 'is-done');
    splash.setAttribute('aria-busy', 'true');
    setBootProgress(0);
    var hint = $('#bootHint');
    if (hint) hint.textContent = '正在同步资产数据';
    root.setAttribute('data-booting', '1');
    runBootGate().then(function () { bootHome(); });
  }

  /* ================= ASSETS ================= */
  var mountainChart = null, mRange = 365;
  var RANGES = [{ k: '1月', n: 30 }, { k: '3月', n: 91 }, { k: '6月', n: 182 }, { k: '1年', n: 365 }];
  function renderAssets() {
    var el = $('#tab-assets');
    var holds = D.held.slice().sort(function (a, b) { return b.amount - a.amount; });
    var last35 = D.days.slice(-35);
    var calRef = calRefVal();
    var dayRet = D.TODAY_PNL / (D.TOTAL - D.TODAY_PNL) * 100;
    var dialPct = Math.min(0.92, Math.abs(dayRet) / 0.45);
    var dialUp = D.TODAY_PNL >= 0;
    var dialStroke = dialUp ? 'url(#ahbUpGrad)' : '#1E8E6A';
    el.innerHTML =
      '<div class="tab-wm" aria-hidden="true"><img src="assets/bitmaps/wm-dx-mark.svg" alt="" draggable="false" /></div>' +
      '<div class="cbar" data-cbar="44"><div class="cbar-t">资产</div><div class="cbar-r">' +
        '<button class="ibtn" data-act="mask" aria-label="隐藏金额"><span data-eye="22">' + ic('eye', 22) + '</span></button>' +
        '<button class="ibtn" data-act="push:trades" aria-label="交易记录">' + ic('list', 22) + '</button></div></div>' +
      '<h1 class="ltitle as-title">资产<small>更新于 12-07 20:30</small></h1>' +
      '<div class="asset-hero ah-b as-block as-hero' + (dialUp ? ' is-up' : ' is-down') + '" id="assetHero" data-dial="' + dialPct.toFixed(3) + '">' +
        '<div class="ahb-top">' +
          '<div class="ahb-main">' +
            '<div class="ahb-lab">总资产<button data-act="mask" aria-label="隐藏金额"><span data-eye="14">' + ic('eye', 14) + '</span></button></div>' +
            '<div class="ahb-val num" id="assetHeroVal"></div>' +
          '</div>' +
          '<div class="ahb-dial" aria-hidden="true">' +
            '<svg viewBox="0 0 72 72" width="72" height="72">' +
              '<defs>' +
                '<linearGradient id="ahbUpGrad" x1="12" y1="58" x2="60" y2="14" gradientUnits="userSpaceOnUse">' +
                  '<stop offset="0" stop-color="#E3B764"/>' +
                  '<stop offset=".5" stop-color="#C9923C"/>' +
                  '<stop offset="1" stop-color="#A9782A"/>' +
                '</linearGradient>' +
              '</defs>' +
              '<circle class="ahb-track" cx="36" cy="36" r="28" fill="none" stroke-width="5"/>' +
              '<circle class="ahb-prog" id="assetDialProg" cx="36" cy="36" r="28" fill="none" stroke-width="5" stroke="' + dialStroke + '" stroke-linecap="round" transform="rotate(-90 36 36)"/>' +
            '</svg>' +
            '<div class="ahb-dial-c">' +
              '<span class="pct num ' + cls(D.TODAY_PNL) + '" data-ah-ret>' + (state.masked ? '****' : pct(dayRet, 2)) + '</span>' +
              '<span class="lbl">今日</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ahb-metrics">' +
          '<div class="ahb-m">' +
            '<div class="k">今日收益</div>' +
            '<div class="v num ' + cls(D.TODAY_PNL) + '" data-ah-today>' + money(D.TODAY_PNL, { sign: true }) + '</div>' +
          '</div>' +
          '<div class="ahb-m">' +
            '<div class="k">持有收益</div>' +
            '<div class="v num ' + cls(D.HOLD_PNL) + '" data-ah-hold>' + money(D.HOLD_PNL, { sign: true }) + '</div>' +
          '</div>' +
          '<div class="ahb-m">' +
            '<div class="k">近1年</div>' +
            '<div class="v num ' + cls(D.YEAR_PNL) + '" data-ah-year>' + money(D.YEAR_PNL, { sign: true }) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<section class="sec mt-sec as-block as-mt" style="margin-top:16px">' +
        '<div class="mt-top"><div><h3>收益曲线</h3><p>累计收益走势</p></div></div>' +
        '<div class="mt-range seg" data-seg="mrange">' +
          RANGES.map(function (r) { return '<button data-act="mrange:' + r.n + '" class="' + (r.n === mRange ? 'on' : '') + '">' + r.k + '</button>'; }).join('') +
          '<i class="seg-ind"></i></div>' +
        '<div class="mt-total" id="mtTotal"></div>' +
        '<div class="mt-canvas-wrap"><canvas id="mtCanvas"></canvas><div class="mt-tip" id="mtTip"></div></div>' +
        '<div class="mt-legend"><span class="tot"><i></i>合计</span>' + D.cats.filter(function (c) { return c.id !== 'folio'; }).map(function (c) { return '<button data-act="mcmp:' + c.id + '"><i style="background:' + c.color + '"></i>' + c.name + '</button>'; }).join('') + '</div>' +
      '</section>' +
      '<section class="sec as-block as-alloc"><div class="sec-h"><h2>资产配置</h2><span class="sub">点击类别展开</span></div>' +
        '<div class="card alloc thick-card">' +
          '<div class="al-donut"><div class="donut">' + DX.donut(D.cats.map(function (c) { return { w: c.share * 100, color: c.color }; }), 156, 12) +
            '<div class="dc"><b class="num">' + D.cats.length + '类</b><span>资产配置</span></div></div></div>' +
          D.cats.map(function (c) {
            return '<button class="al-row" data-act="alc:' + c.id + '"><i style="background:' + c.color + '"></i>' +
              '<div class="n">' + c.name + '<span class="num">' + c.pct + '% · ' + c.funds.length + ' 只</span></div>' +
              '<div class="a"><b>' + money(c.amount, { yen: true }) + '</b><span class="' + cls(c.dayPnl) + '">今日 ' + money(c.dayPnl, { sign: true }) + '</span></div>' + ic('chevR', 16, 'chev') + '</button>' +
              '<div class="al-sub" data-sub="' + c.id + '">' + c.funds.map(holdRow).join('') + '</div>';
          }).join('') +
        '</div></section>' +
      '<section class="sec as-block as-holds"><div class="sec-h"><h2>全部持仓<span class="sub">' + holds.length + ' 只</span></h2><span class="more">按金额</span></div>' +
        '<div class="card holds">' + holds.map(holdRow).join('') + '</div></section>' +
      '<section class="sec as-block as-cal"><button class="card cal-entry" data-act="push:calendar">' +
        '<div><h3>收益日历</h3><p>12 月已有 5 个交易日</p><div class="v up">' + money(monthSum(2026, 11), { sign: true }) + '</div></div>' +
        '<div class="cal-mini">' + last35.map(function (d) { return '<i style="' + heatStyle(d.pnl, calRef, d.weekend) + '"></i>'; }).join('') + '</div>' +
      '</button></section>' +
      '<p class="risk-foot">持仓金额按最新净值估算，以基金公司确认为准。<br>基金过往业绩不预示其未来表现。</p>';
  }
  var CAT_IC = { mix: 'pie', bond: 'shield', equity: 'trend', money: 'wallet', folio: 'compass' };
  function holdRow(f) {
    var cc = catOf(f.cat);
    return '<button class="hold-row" data-act="push:fund:' + f.code + '"><span class="bdg" style="--bc:' + cc.color + '">' + ic(CAT_IC[f.cat] || 'pie', 20) + '</span><div class="n"><b>' + f.name + '</b><span><em class="tag">' + f.type + '</em>持有收益 <i class="' + cls(f.holdPnl) + '" style="font-style:normal">' + money(f.holdPnl, { sign: true }) + '</i></span></div>' +
      '<div class="a"><b>' + money(f.amount, { yen: true }) + '</b><span class="' + cls(f.dayPnl) + '">' + money(f.dayPnl, { sign: true }) + '</span></div></button>';
  }
  function setAssetDial(p) {
    var ring = $('#assetDialProg'), hero = $('#assetHero');
    if (!ring) return;
    var r = 28, C = 2 * Math.PI * r;
    var t = Math.max(0, Math.min(1, p == null ? +(hero && hero.dataset.dial) || 0 : p));
    ring.style.strokeDasharray = C.toFixed(2);
    ring.style.strokeDashoffset = (C * (1 - t)).toFixed(2);
  }
  function syncAssetHeroMask() {
    var dayRet = D.TODAY_PNL / (D.TOTAL - D.TODAY_PNL) * 100;
    var ret = $('[data-ah-ret]'), t = $('[data-ah-today]'), h = $('[data-ah-hold]'), y = $('[data-ah-year]');
    if (ret) { ret.textContent = state.masked ? '****' : pct(dayRet, 2); ret.className = 'pct num ' + cls(D.TODAY_PNL); }
    if (t) { t.innerHTML = money(D.TODAY_PNL, { sign: true }); t.className = 'v num ' + cls(D.TODAY_PNL); }
    if (h) { h.innerHTML = money(D.HOLD_PNL, { sign: true }); h.className = 'v num ' + cls(D.HOLD_PNL); }
    if (y) { y.innerHTML = money(D.YEAR_PNL, { sign: true }); y.className = 'v num ' + cls(D.YEAR_PNL); }
    if (assetOdo) assetOdo.set(fmt(D.TOTAL), true);
  }
  function playAssetsWow() {
    var hero = $('#assetHero');
    if (!hero) return;
    hero.classList.remove('is-wow', 'is-wow-done');
    void hero.offsetWidth;
    var target = +(hero.dataset.dial) || 0;
    if (REDUCED) {
      setAssetDial(target);
      if (assetOdo) assetOdo.set(fmt(D.TOTAL), true);
      hero.classList.add('is-wow', 'is-wow-done');
      return;
    }
    setAssetDial(0);
    if (assetOdo) assetOdo.set(fmt(D.TOTAL).replace(/\d/g, '0'), true);
    hero.classList.add('is-wow');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (assetOdo) assetOdo.set(fmt(D.TOTAL));
        var t0 = performance.now(), dur = 900;
        (function step(now) {
          var p = Math.min(1, (now - t0) / dur);
          var e = 1 - Math.pow(1 - p, 3);
          setAssetDial(target * e);
          if (p < 1) requestAnimationFrame(step);
          else hero.classList.add('is-wow-done');
        })(t0);
      });
    });
  }
  var AS_ENTER = ['enter-title', 'enter-hero', 'enter-mt', 'enter-alloc', 'enter-holds', 'enter-cal'];
  function clearEnter(el, keys) {
    if (!el) return;
    el.classList.remove('is-entering', 'enter-lite');
    (keys || []).forEach(function (k) { el.classList.remove(k); });
  }
  function playAssetsEntrance(full) {
    var tab = $('#tab-assets');
    if (!tab) return;
    clearEnter(tab, AS_ENTER);
    if (REDUCED) {
      AS_ENTER.forEach(function (k) { tab.classList.add(k); });
      playAssetsWow();
      if (mountainChart) mountainChart.intro(D.mountain(mRange));
      return;
    }
    if (!full) {
      tab.classList.add('enter-lite');
      playAssetsWow();
      setTimeout(function () { tab.classList.remove('enter-lite'); }, 700);
      return;
    }
    tab.classList.add('is-entering');
    requestAnimationFrame(function () {
      tab.classList.add('enter-title');
      setTimeout(function () {
        tab.classList.add('enter-hero');
        playAssetsWow();
      }, 140);
      setTimeout(function () {
        tab.classList.add('enter-mt');
        if (mountainChart) mountainChart.intro(D.mountain(mRange));
      }, 400);
      setTimeout(function () {
        tab.classList.add('enter-alloc');
        $$('.as-alloc circle.seg-c', tab).forEach(function (c, k) {
          setTimeout(function () { c.setAttribute('stroke-dasharray', c.dataset.len + ' ' + c.dataset.c); }, 120 + k * 90);
        });
      }, 760);
      setTimeout(function () { tab.classList.add('enter-holds'); }, 940);
      setTimeout(function () { tab.classList.add('enter-cal'); }, 1100);
      setTimeout(function () { tab.classList.remove('is-entering'); }, 1650);
    });
  }
  function mountAssets() {
    assetOdo = new Odo($('#assetHeroVal'));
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
        tip.classList.toggle('on', !!mountainChart.compareId());
        $('#mtTotal').innerHTML = '<span class="v num ' + cls(cur.total[i]) + '">' + signFmt(cur.total[i]) + '</span><span class="d">截至 ' + md(d) + ' 累计</span>';
      }
    });
    setMtTotal();
    var mSeg = $('.mt-range[data-seg="mrange"]');
    if (mSeg) requestAnimationFrame(function () { initSeg(mSeg); });
    playAssetsEntrance(true);
    setTimeout(function () {
      $$('.as-alloc circle.seg-c').forEach(function (c) { c.setAttribute('stroke-dasharray', c.dataset.len + ' ' + c.dataset.c); });
    }, REDUCED ? 0 : 1600);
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
      '<div class="tab-wm" aria-hidden="true"><img src="assets/bitmaps/wm-dx-mark.svg" alt="" draggable="false" /></div>' +
      '<div class="cbar" data-cbar="44"><div class="cbar-t">发现</div><div class="cbar-r"><button class="ibtn" data-act="toast:搜索还在热身，先逛逛精选">' + ic('search', 22) + '</button></div></div>' +
      '<h1 class="ltitle dc-title">发现<small>为长期而选</small></h1>' +
      '<button class="search-pill dc-block dc-search" data-act="toast:搜索还在热身，先逛逛精选">' + ic('search', 18) + '搜索基金 / 组合 / 主题</button>' +
      '<div class="chips dc-block dc-chips" id="dChips">' + ['精选', '稳健', '进取', '均衡', '现金管理'].map(function (t, i) { return '<button class="chip' + (i ? '' : ' on') + '" data-act="chip:' + t + '">' + t + '</button>'; }).join('') + '</div>' +
      '<div class="feat dc-block dc-feat" id="feat">' +
        feats.map(function (p) {
          return '<button class="feat-card" data-act="push:portfolio:' + p.id + '">' + ph(p.cover, '策略封面', '', '', 'png') + '<div class="veil"></div>' +
            '<div class="fb"><div class="ey">' + p.ey + '</div><h3>' + p.name + '</h3><div class="fm"><b class="num">' + pct(p.y1) + '</b>近1年 · 最大回撤 ' + pct(p.maxDD) + '</div></div></button>';
        }).join('') +
      '</div>' +
      '<div class="feat-dots dc-block dc-dots" id="featDots">' + feats.map(function (p, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div>' +
      '<section class="sec dc-block dc-strat" style="margin-top:22px"><div class="sec-h"><h2>组合策略</h2><span class="sub">DeanX 投顾团队精选</span></div>' +
        '<div class="card" id="stratList">' + D.portfolios.map(stratRow).join('') + '</div></section>' +
      '<section class="sec dc-block dc-themes"><div class="sec-h"><h2>主题精选</h2></div><div class="themes">' +
        D.themes.map(function (t) {
          var f = D.fundMap[t.code];
          return '<button class="theme" data-act="push:fund:' + t.code + '">' + ph(t.cover, '主题封面', '', '', 'png') + '<div class="tt"><b>' + t.name + '</b><span class="num ' + cls(f.y1) + '">近1年 ' + pct(f.y1) + '</span></div></button>';
        }).join('') + '</div></section>' +
      '<section class="sec dc-block dc-rank"><div class="sec-h"><h2>热门榜单</h2><span class="sub">近1年收益率</span></div>' +
        '<div class="card rank">' + rank.map(function (f, i) {
          return '<button class="rk" data-act="push:fund:' + f.code + '"><span class="no">' + (i + 1) + '</span><div class="n"><b>' + f.name + '</b><span>' + f.type + ' · ' + riskName(f.risk) + '</span></div><div class="v num ' + cls(f.y1) + '">' + pct(f.y1) + '<small>近1年</small></div></button>';
        }).join('') + '</div></section>' +
      '<p class="risk-foot">组合策略由 DeanX 投顾团队管理，历史回测不代表未来收益。<br>请根据自身风险承受能力审慎选择。</p>';
  }
  function stratRow(p) {
    return '<button class="strat" data-act="push:portfolio:' + p.id + '" data-tag="' + p.tag + '"><div><div class="t">' + p.name + '<span class="tag gold">' + p.tag + '</span></div><div class="d">' + p.desc + '</div>' +
      '<div class="ms"><div><div class="v num ' + cls(p.y1) + '">' + pct(p.y1) + '</div><div class="k">近1年</div></div><div><div class="v num">' + pct(p.maxDD) + '</div><div class="k">最大回撤</div></div><div><div class="v">' + p.hold + '</div><div class="k">建议持有</div></div></div></div>' +
      DX.spark(p.spark, 92, 44, p.y1 >= 0 ? '#D94557' : '#1E8E6A', true) + '</button>';
  }
  var DC_ENTER = ['enter-title', 'enter-search', 'enter-chips', 'enter-feat', 'enter-strat', 'enter-themes', 'enter-rank'];
  function playDiscoverEntrance(full) {
    var tab = $('#tab-discover');
    if (!tab) return;
    clearEnter(tab, DC_ENTER);
    if (REDUCED) {
      DC_ENTER.forEach(function (k) { tab.classList.add(k); });
      return;
    }
    if (!full) {
      tab.classList.add('enter-lite');
      setTimeout(function () { tab.classList.remove('enter-lite'); }, 650);
      return;
    }
    tab.classList.add('is-entering');
    requestAnimationFrame(function () {
      tab.classList.add('enter-title', 'enter-search', 'enter-chips');
      setTimeout(function () { tab.classList.add('enter-feat'); }, 80);
      setTimeout(function () { tab.classList.add('enter-strat', 'enter-themes', 'enter-rank'); }, 220);
      setTimeout(function () { tab.classList.remove('is-entering'); }, 720);
    });
  }
  function mountDiscover() {
    var feat = $('#feat'), dots = $$('#featDots i');
    function para() {
      if (!feat) return;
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
    if (feat) feat.addEventListener('scroll', para, { passive: true });
    setTimeout(para, 280);
    playDiscoverEntrance(true);
  }

  /* ================= ME ================= */
  function renderMe() {
    var el = $('#tab-me');
    el.innerHTML =
      '<div class="tab-wm" aria-hidden="true"><img src="assets/bitmaps/wm-dx-mark.svg" alt="" draggable="false" /></div>' +
      '<div class="cbar" data-cbar="44"><div class="cbar-t">我的</div><div class="cbar-r"><button class="ibtn" data-act="islandmsg">' + ic('bell', 22) + '<i class="dot"></i></button><button class="ibtn" data-act="toast:设置页正在整理抽屉">' + ic('gear', 22) + '</button></div></div>' +
      '<div class="me-id thick-card me-block me-card">' +
        '<div class="avatar"><img src="assets/bitmaps/avatar-xueding.webp" alt="薛鼎" width="52" height="52" decoding="async" /></div>' +
        '<div><h2>薛鼎</h2><div class="meta"><span class="tag">成长型 C4</span><span class="days">已陪伴 486 天</span></div></div>' +
      '</div>' +
      '<div class="mstats thick-card me-block me-stats"><button data-act="toast:' + D.DCA.length + ' 个定投计划都在按时上班"><div class="v num">' + D.DCA.length + '</div><div class="k">定投计划</div></button><button data-act="push:trades"><div class="v num">' + D.trades.length + '</div><div class="k">近30天交易</div></button><button data-act="toast:2 张申购费 1 折券可用"><div class="v num">2</div><div class="k">优惠券</div></button></div>' +
      '<div class="menu me-block me-menu1">' +
        menuItem('list', '交易记录', '', 'push:trades') +
        menuItem('repeat', '我的定投', D.DCA.length + ' 个进行中', 'toast:定投管理还在装修，先去喝杯水') +
        menuItem('card', '银行卡', '2 张', 'toast:招商银行 0921 · 工商银行 3318') +
        menuItem('shield', '风险测评', '成长型 · 2026-06', 'toast:测评结果有效期至 2027-06') +
      '</div>' +
      '<div class="menu me-block me-menu2">' +
        menuItem('bell', '消息中心', '<span class="x badge">' + D.messages.filter(function (m) { return m.unread; }).length + '</span>', 'push:messages', true) +
        menuItem('eye', '隐私模式', '<span class="x" id="privX">' + (state.masked ? '已开启' : '未开启') + '</span>', 'mask', true) +
        menuItem('help', '帮助与客服', '7×24 小时', 'toast:客服在原型里休假，真机上随叫随到') +
        menuItem('info', '关于 DeanX 理财', '', 'push:about') +
      '</div>' +
      '<p class="ver me-block me-ver">DeanX 理财 v3.2.0 · 演示数据</p>' +
      '<p class="risk-foot" style="padding-top:8px">基金销售服务由 DeanX 基金销售有限公司（虚构）提供</p>';
  }
  function menuItem(icon, t, x, act, raw) {
    return '<button class="mi" data-act="' + act + '"><span class="mic">' + ic(icon, 18) + '</span><span class="t">' + t + '</span>' + (raw ? x : '<span class="x">' + x + '</span>') + ic('chevR', 16, 'chev') + '</button>';
  }
  var ME_ENTER = ['enter-card', 'enter-stats', 'enter-menu1', 'enter-menu2', 'enter-ver'];
  function playMeEntrance(full) {
    var tab = $('#tab-me');
    if (!tab) return;
    clearEnter(tab, ME_ENTER);
    if (REDUCED) {
      ME_ENTER.forEach(function (k) { tab.classList.add(k); });
      return;
    }
    if (!full) {
      tab.classList.add('enter-lite');
      setTimeout(function () { tab.classList.remove('enter-lite'); }, 650);
      return;
    }
    tab.classList.add('is-entering');
    requestAnimationFrame(function () {
      tab.classList.add('enter-card');
      setTimeout(function () { tab.classList.add('enter-stats'); }, 180);
      setTimeout(function () { tab.classList.add('enter-menu1'); }, 340);
      setTimeout(function () { tab.classList.add('enter-menu2'); }, 480);
      setTimeout(function () { tab.classList.add('enter-ver'); }, 640);
      setTimeout(function () { tab.classList.remove('is-entering'); }, 1100);
    });
  }
  function mountMe() { playMeEntrance(true); }

  /* ================= Tab routing ================= */
  var TAB_MOUNT = { home: null, assets: mountAssets, discover: mountDiscover, me: mountMe };
  var HOME_ON = '<svg class="ic home-on" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><defs><linearGradient id="tbHomeGold" x1="13" y1="4.3" x2="13" y2="22.2" gradientUnits="userSpaceOnUse"><stop stop-color="#D9A648"/><stop offset="1" stop-color="#F0D28A"/></linearGradient></defs><path d="M4.333 11.05 13 4.333 21.667 11.05V20.583c0 .431-.171.845-.476 1.15-.305.304-.718.476-1.149.476H16.25v-6.5h-6.5v6.5H5.958c-.431 0-.844-.172-1.149-.476A1.625 1.625 0 0 1 4.333 20.583V11.05z" fill="url(#tbHomeGold)" fill-opacity=".27" stroke="#B88A3E" stroke-width="1.73" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function tabIc(n) {
    var P = DX.ph[n];
    var s = function (cls, m) { return '<svg class="ic phi ' + cls + '" width="26" height="26" viewBox="0 0 256 256" aria-hidden="true">' + m + '</svg>'; };
    return s('tb-r', P.r) + s('tb-d', P.d);
  }
  function syncHomeTabIcon(on) {
    var b = $('.tb[data-tab="home"]');
    if (!b) return;
    b.innerHTML = tabIc('home') + '首页';
  }
  function syncHomeGoldChrome() {
    var screen = $('.screen');
    if (!screen) return;
    var onHome = state.tab === 'home' && !stack.length && !state.briefOpen;
    screen.classList.toggle('is-home-gold', onHome);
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
    } else if (tab === 'assets') {
      playAssetsEntrance(false);
    } else if (tab === 'discover') {
      playDiscoverEntrance(false);
    } else if (tab === 'me') {
      playMeEntrance(false);
    }
    $$('.seg', page).forEach(initSeg);
    syncHomeGoldChrome();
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
    syncHomeGoldChrome();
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
    syncHomeGoldChrome();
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
        '<div class="card chart-card reveal"><div class="cc-h"><div class="lgs">' + (money_ ? '<span><i style="background:#0F1B2D"></i>七日年化(%)</span>' : '<span><i style="background:#0F1B2D"></i>本基金</span><span><i class="dash"></i>业绩基准</span>') + '</div><div class="rd" data-rd></div></div>' +
          '<canvas data-line></canvas>' +
          '<div class="seg">' + FRANGES.map(function (r) { return '<button data-act="frange:' + r.n + '" class="' + (r.n === 365 ? 'on' : '') + '">' + r.k + '</button>'; }).join('') + '<i class="seg-ind"></i></div></div>' +
        (held ? '<div class="card hold-card reveal"><div class="hc-t">我的持有<span class="tag gold">占总资产 ' + (f.amount / D.TOTAL * 100).toFixed(1) + '%</span></div>' +
          '<div><div class="k">持有金额</div><div class="v">' + money(f.amount, { yen: true }) + '</div></div>' +
          '<div><div class="k">持有收益</div><div class="v ' + cls(f.holdPnl) + '">' + money(f.holdPnl, { sign: true }) + '</div></div>' +
          '<div><div class="k">今日收益</div><div class="v ' + cls(f.dayPnl) + '">' + money(f.dayPnl, { sign: true }) + '</div></div>' +
          '<div><div class="k">持有收益率</div><div class="v num ' + cls(f.holdPnl) + '">' + pct(f.holdPnl / (f.amount - f.holdPnl) * 100) + '</div></div></div>' : '') +
        '<div class="card perf reveal"><table><thead><tr><th>业绩表现</th><th>本基金</th><th>同类平均</th><th>同类排名</th></tr></thead><tbody>' +
          periods.map(function (p, i) {
            var v = D.fundReturn(f.code, p.n), avg = v * 0.68 + (i - 2) * 0.12;
            var rk = Math.max(3, Math.round((0.5 - v / 60) * 1800 + i * 37));
            return '<tr><td>' + p.k + '</td><td class="num ' + cls(v) + '">' + pct(v) + '</td><td class="num ' + cls(avg) + '">' + pct(avg) + '</td><td class="rk2 num">' + rk + '/2,146</td></tr>';
          }).join('') + '</tbody></table></div>' +
        '<button class="card mgr reveal" data-act="toast:' + f.manager + '：从业 ' + f.years + '，管理规模 ' + f.scale + '">' + mgrAvHtml(f.manager) + '<div><b>' + f.manager + '</b><p>基金经理 · 任职 ' + f.years + ' · 规模 ' + f.scale + '</p></div>' + ic('chevR', 16, 'chev') + '</button>' +
        '<p class="risk-foot">' + riskName(f.risk) + '产品，适合风险承受能力' + (f.risk === 'R1' ? '保守型' : f.risk === 'R2' ? '稳健型' : f.risk === 'R3' ? '平衡型' : '成长型') + '及以上投资者。<br>基金过往业绩不预示其未来表现，基金管理人管理的其他基金业绩不构成本基金业绩的保证。</p>';
      var bottom = '<div class="bottom-bar"><button class="bb-i" data-act="star">' + ic('star', 22) + '自选</button>' +
        (held ? '<button class="bb-i" data-act="toast:卖出流程在演示中未开放">' + ic('sell', 22) + '卖出</button>' : '<button class="bb-i" data-act="toast:定投计划在演示中未开放">' + ic('repeat', 22) + '定投</button>') +
        '<button class="btn btn-gold" data-act="buy:' + f.code + '">' + (money_ ? '转入' : '买入') + '</button></div>';
      return { title: f.short, fadeTitle: true, solidAt: 40, actions: '<button class="tbtn" data-act="toast:已复制分享链接">分享</button>', body: body, bottom: bottom };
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
  var DONUT_COLORS = ['#0F1B2D', '#C9A86A', '#5B6B7A', '#E4D3AA', '#9AA6B6'];
  PAGES.portfolio = {
    bottom: true,
    render: function (id) {
      var p = D.portfolios.find(function (x) { return x.id === id; });
      var items = p.comp.map(function (c, i) { return { code: c.code, w: c.w, color: DONUT_COLORS[i % 5], f: D.fundMap[c.code] }; });
      var body =
        '<div class="pf-cover">' + ph(p.cover, '策略封面', '', '', 'png') + '<div class="pc"><div class="ey">' + p.ey + '</div><h1>' + p.name + '</h1><p>' + p.desc + '</p></div></div>' +
        '<div class="card pf-metrics reveal"><div><div class="v num ' + cls(p.y1) + '">' + pct(p.y1) + '</div><div class="k">近1年收益率</div></div><div><div class="v num">' + pct(p.maxDD) + '</div><div class="k">最大回撤</div></div><div><div class="v">' + p.hold + '</div><div class="k">建议持有</div></div></div>' +
        '<div class="card chart-card reveal"><div class="cc-h"><div class="lgs"><span><i style="background:#0F1B2D"></i>近1年组合走势</span></div><div class="rd" data-rd></div></div><canvas data-line></canvas></div>' +
        '<section class="sec reveal" style="margin-top:20px"><div class="sec-h"><h2>配置构成</h2><span class="sub">' + items.length + ' 只基金 · 季度再平衡</span></div>' +
          '<div class="card"><div class="donut-wrap"><div class="donut">' + DX.donut(items, 156, 12) + '<div class="dc"><b class="num" data-dcv>' + items.length + '</b><span data-dcl>只成分基金</span></div></div>' +
          '<div class="dl">' + items.map(function (it, i) { return '<button data-act="dseg:' + i + '"><i style="background:' + it.color + '"></i><span>' + it.f.short + '</span><b class="num">' + it.w + '%</b></button>'; }).join('') + '</div></div>' +
          '<div style="padding:0 16px 4px">' + items.map(function (it) {
            var f = it.f;
            return '<button class="hold-row" data-act="push:fund:' + f.code + '"><span class="bdg" style="--bc:' + catOf(f.cat).color + '">' + ic(CAT_IC[f.cat] || 'pie', 20) + '</span><div class="n"><b>' + f.name + '</b><span><em class="tag">' + f.type + '</em>' + riskName(f.risk) + '</span></div><div class="a"><b class="num ' + cls(f.y1) + '">' + pct(f.y1) + '</b><span style="color:var(--ink-3);font-weight:500">近1年</span></div></button>';
          }).join('') + '</div></div></section>' +
        '<div class="card quote reveal"><div class="qm">“</div><p>' + p.quote + '</p><div class="by">— DeanX 投顾团队 · 策略说明</div></div>' +
        '<p class="risk-foot">组合策略风险等级 ' + p.risk + '（' + riskName(p.risk) + '）。<br>业绩数据为模拟回测结果，不构成收益承诺。</p>';
      var bottom = '<div class="bottom-bar two"><button class="btn btn-line" data-act="toast:已加入自选">' + ic('star', 20) + '加自选</button><button class="btn btn-gold" data-act="buyp:' + p.id + '">买入组合</button></div>';
      return { title: p.name, fadeTitle: true, glassBack: true, solidAt: 210, body: body, bottom: bottom, actions: '<button class="tbtn glass" data-act="toast:已复制分享链接">分享</button>' };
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
          c.setAttribute('stroke-width', !on && k === i ? 16 : 12);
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
  var HEAT = { up: ['#F07060', '#C93A32'], down: ['#3A9B78', '#0E5644'] };
  function heatLevel(v, ref) { return Math.pow(Math.min(1, Math.abs(v) / ref), 0.75); }
  function heatDeep(v, ref) { return heatLevel(v, ref) > 0.5; }
  function heatStyle(v, ref, we) {
    if (we) return 'background:#ECE7DF';
    var pal = v >= 0 ? HEAT.up : HEAT.down;
    return 'background:' + pal[heatDeep(v, ref) ? 1 : 0];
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
        body: '<div class="calp"><div class="cal-head reveal"><div class="cal-nav">' +
            '<button type="button" class="cal-nav-btn" data-act="cal:-1" aria-label="上个月">' + ic('chevL', 16) + '</button>' +
            '<span class="cal-nav-m" data-mt></span>' +
            '<button type="button" class="cal-nav-btn" data-act="cal:1" aria-label="下个月">' + ic('chevR', 16) + '</button>' +
          '</div></div>' +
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
          html += '<div class="cc' + (d.weekend ? ' we' : ' lit') + (isToday ? ' today' : '') + '" data-k="' + k + '"><i class="h" style="' + heatStyle(d.pnl, ref, d.weekend) + '"></i><span class="d">' + dday + '</span><span class="p ' + (d.weekend ? 'flat' : cls(d.pnl)) + '">' + shortV(d.pnl) + '</span></div>';
        }
        grid.innerHTML = html;
        if (dir && window.gsap && !REDUCED) gsap.fromTo(grid, { x: dir * 30, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power3.out' });
        $('[data-sum]', pg).innerHTML =
          '<div class="k">本月收益(元)</div><div class="k">盈利天数</div><div class="k">亏损天数</div>' +
          '<div class="v big ' + cls(sum) + '">' + money(sum, { sign: true }) + '</div>' +
          '<div class="v num">' + win + '<small>天</small></div>' +
          '<div class="v num">' + lose + '<small>天</small></div>';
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
        pop.innerHTML = '<div class="d">' + ymd(d.date) + ' ' + D.WEEK[d.wd] + '</div><div class="v num ' + cls(d.pnl) + '" style="color:' + (d.pnl >= 0 ? '#D94557' : '#1E8E6A') + '">' + signFmt(d.pnl) + '</div>' +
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
      pg._demoPress = function () {
        var c = $('.cc.lit[data-k]', grid) || $('.cc.today[data-k]', grid) || $('.cc[data-k]', grid);
        if (!c) { toast('本月暂无可演示日期'); return; }
        showPop(c);
        vib(10);
        clearTimeout(pg._demoPressT);
        pg._demoPressT = setTimeout(function () {
          pop.classList.remove('on');
          $$('.cc', grid).forEach(function (x) { x.classList.remove('press'); });
          select(c.dataset.k);
        }, 2400);
      };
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
        title: '消息', solidAt: 6, actions: '<button class="ibtn" data-act="toast:已全部已读，耳根清净">' + ic('check', 22) + '</button>',
        body: '<div class="msg-seg reveal"><div class="seg" style="width:100%"><button class="on" data-act="msg:0">通知</button><button data-act="msg:1">活动</button><i class="seg-ind"></i></div></div>' +
          '<div data-msg="0" class="card reveal" style="margin:0 16px">' + D.messages.map(function (m) {
            return '<button class="msg-item" data-act="toast:' + m.t + '"><span class="mi-ic' + (m.unread ? ' unread' : '') + '">' + ic(m.ic, 20) + '</span><div><div class="tt">' + m.t + '<span>' + m.s + '</span></div><p>' + m.d + '</p></div></button>';
          }).join('') + '</div>' +
          '<div data-msg="1" style="display:none"><div class="empty">' + ph('illu-empty-msg', '扁平插画') + '<b>暂时没有活动</b><p>好活动值得等。一上线，第一个告诉你。</p></div></div>'
      };
    }
  };
  PAGES.about = {
    render: function () {
      return {
        title: '关于 DeanX 理财', solidAt: 6,
        body: ph('illu-about', '扁平插画', 'about-hero reveal') +
          '<div class="about-brand reveal"><div class="bm">' + logoSvg() + '</div><h2>DeanX 理财</h2><p>为年轻一代设计的长期财富工具。<br>看得懂的收益，睡得着的配置。</p></div>' +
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
          var tki = t.type === '卖出' ? 'sell' : t.type === '定投' ? 'repeat' : 'plus';
          return '<button class="trade" data-act="push:fund:' + t.code + '"><span class="bdg bdg-' + (t.type === '卖出' ? 'out' : 'in') + '">' + ic(tki, 20) + '</span><div><b>' + t.type + '<span class="tag' + (t.type === '卖出' ? '' : ' gold') + '">' + f.type + '</span></b><div class="s">' + f.name + ' · ' + t.t + ' ' + t.wd + '</div></div><div class="r"><b class="num">' + money(t.amt, { yen: true }) + '</b><div class="s st ' + (t.st === '确认中' ? 'ing' : 'ok') + '">' + t.st + '</div></div></button>';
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
              '<div class="st3"><i class="dt"></i><div><b>查看收益</b><span>首笔收益准时报到</span></div><time class="num">12-10 周四</time></div></div></div>' +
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
    else h += '<button class="k" data-key=".">.</button><button class="k" data-key="0" style="grid-column:span 2">0</button><button class="k fn k-del" data-key="del" aria-label="删除">' + ic('del', 24) + '</button><button class="k k-ok" data-key="ok">确认买入</button>';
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
    var actLabel = item.money ? '转入' : '买入';
    var sh = openSheet(
      '<div class="sh-head buy-head"><div><div class="tt">' + actLabel + '</div><div class="st2">' + item.name + '<span class="tag risk">' + item.risk + '</span></div></div><button class="ibtn" data-act="sheetclose" aria-label="关闭">' + ic('close', 22) + '</button></div>' +
      '<div class="sh-body buy-body">' +
        '<div class="amt-box"><span class="cur">¥</span><span class="av num" data-av></span><i class="caret"></i><button class="all" data-b="all">全部</button></div>' +
        '<div class="amt-hint" data-hint></div>' +
        '<div class="rng"><div class="tr"><i data-fill></i></div><input type="range" min="0" max="30000" step="100" data-rng aria-label="金额滑杆"></div>' +
        '<div class="rng-marks"><span>0</span><span>1万</span><span>2万</span><span>3万</span></div>' +
        '<div class="buy-sec">' +
          '<div class="buy-sec-h"><span>支付</span><button class="sw2 on" data-b="prefer" aria-label="优先活期+"></button></div>' +
          '<div class="pay-list">' +
            '<div class="pay-row" data-n1><span class="k"><img class="pay-logo pay-logo-cash" src="assets/bitmaps/logo-cash.svg?v=sora1" alt="" width="20" height="20" />活期+ <em data-r1></em></span><b class="num" data-v1></b></div>' +
            '<div class="pay-row" data-n2><span class="k"><img class="pay-logo pay-logo-cmb" src="assets/bitmaps/logo-cmb.svg?v=sora1" alt="招商银行" width="18" height="18" />招商银行 0921</span><b class="num" data-v2></b></div>' +
          '</div>' +
          '<p class="pay-tip">优先使用活期+，不足部分由储蓄卡支付</p>' +
        '</div>' +
        '<div class="buy-sec">' +
          '<div class="buy-sec-h"><span>预估</span></div>' +
          '<div class="pay-list">' +
            '<div class="pay-row"><span class="k">预计份额</span><b class="num" data-v3>—</b></div>' +
            '<div class="pay-row"><span class="k" data-v4></span><b class="num muted">12-09 起计收益</b></div>' +
          '</div>' +
        '</div>' +
        '<button class="agree" data-b="agree"><span class="ck">' + ic('check', 11) + '</span><span>我已阅读并同意<a>《基金合同》</a><a>《招募说明书》</a>及<a>《风险揭示书》</a>，知晓该产品为' + riskName(item.risk) + '等级</span></button>' +
      '</div>' + keypadHTML(false), 'buy');
    var av = $('[data-av]', sh), hint = $('[data-hint]', sh), rng = $('[data-rng]', sh), fill = $('[data-fill]', sh), ok = $('.k-ok', sh);
    var busy = false;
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
      else hint.innerHTML = item.rate ? '<span>预估手续费 ¥' + fmt(c.fee) + '</span><span>费率 <s>1.50%</s> ' + (item.rate * 100).toFixed(2) + '%</span>' : '<span>0 手续费 · 随时可取</span>';
      $('[data-v1]', sh).textContent = '¥' + fmt(c.cash);
      $('[data-r1]', sh).textContent = '余 ¥' + fmt(D.CASH_AVAIL - c.cash, 0);
      $('[data-v2]', sh).textContent = '¥' + fmt(c.card);
      var n1 = $('[data-n1]', sh), n2 = $('[data-n2]', sh);
      n1.classList.toggle('off', !(c.cash > 0));
      n2.classList.toggle('off', !(c.card > 0));
      var shares = c.v ? (c.v - c.fee) / item.nav : 0;
      var v3 = $('[data-v3]', sh);
      v3.textContent = c.v ? fmt(shares) + ' 份' : '—';
      $('[data-v4]', sh).textContent = item.money ? '七日年化 ' + (item.y7 || 1.86).toFixed(2) + '%' : '净值 ' + item.nav.toFixed(4);
      rng.value = Math.min(c.v, 30000);
      fill.style.width = (Math.min(c.v, 30000) / 30000 * 100) + '%';
      ok.disabled = c.v < 10 || c.over;
    }
    sh.addEventListener('click', function (e) {
      var k = e.target.closest('[data-key]'), b = e.target.closest('[data-b]');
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
      } else if (b) {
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
        vib(20); toast('先勾选协议，再点确认'); return;
      }
      if (busy) return;
      busy = true; ok.disabled = true; vib(8);
      setTimeout(function () { busy = false; ok.disabled = false; openPwd(item, c); }, 220);
    }
    update();
    annotate('buy');
  }

  function openPwd(item, c) {
    var pin = '';
    var sh = openSheet(
      '<div class="sh-head"><div><div class="tt">请输入交易密码</div></div><button class="ibtn" data-act="sheetclose" aria-label="关闭">' + ic('close', 22) + '</button></div>' +
      '<div class="pwd" data-pwd><div class="amt num">¥' + fmt(c.v) + '</div><div class="ds">' + item.name + (c.cash > 0 ? ' · 活期+ ¥' + fmt(c.cash) : '') + (c.card > 0 ? ' · 储蓄卡 ¥' + fmt(c.card) : '') + '</div>' +
        '<div class="pwd-dots">' + '<span></span>'.repeat(6) + '</div><div class="fg">随便输 6 位数字，原型不查户口</div></div>' + keypadHTML(true), 'pwd');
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
      '<div class="bf-top">' +
        '<div class="ttl"><span class="bf-mark" aria-hidden="true">' + logoSvg() + '</span><span class="bf-ttl-txt">财富简报</span></div>' +
        '<button class="ibtn glass" data-act="briefclose" aria-label="关闭">' + ic('close', 22) + '</button>' +
      '</div>' +
      '<div class="bf-prog" role="tablist" aria-label="章节进度">' +
        [0, 1, 2, 3, 4].map(function (i) { return '<button type="button" class="bf-dot" data-act="bfpage:' + i + '" aria-label="第 ' + (i + 1) + ' 页"></button>'; }).join('') +
      '</div>' +
      '<div class="bf-track">' +
        '<section class="bf-ch">' + ph('brief-ch1', '晚餐实拍', 'bf-img', '', 'jpg') + '<div class="bf-txt"><div class="bf-ey">Daily Brief · No.341</div><div class="bf-cover-date" style="margin-top:14px">07<small>Dec</small></div>' +
          '<h2>今天，你的钱<br>多赚了一顿<em>晚餐</em></h2><p class="lead">2026 年 12 月 7 日 · 周一。花 1 分钟，看看你的钱今天做了什么。</p><div class="bf-swipe">' + ic('arrowUp', 18) + '上滑开始阅读</div></div>' +
          '<div class="bf-next" aria-hidden="true">' + ic('arrowUp', 16) + '</div></section>' +
        '<section class="bf-ch" data-ch="ledger">' + ph('brief-ch2', '数字地图', 'bf-img', '', 'png') + '<div class="bf-txt"><div class="bf-ey">01 · 今日账本</div><div class="bf-big up num" data-count="' + D.TODAY_PNL + '">+0.00</div>' +
          '<p class="lead">收益率 <b class="up">' + pct(ret, 3) + '</b>，跑赢了 78% 的 DeanX 用户。下面是今天最卖力的几位：</p>' +
          '<div class="bf-ctb">' + top.map(function (f) { return '<div class="r"><span>' + f.short + '</span><div class="tr"><i data-bw="' + (Math.abs(f.dayPnl) / tmax * 100).toFixed(0) + '%" style="background:' + (f.dayPnl >= 0 ? 'var(--up)' : 'var(--down)') + '"></i></div><b class="num ' + cls(f.dayPnl) + '">' + (f.dayPnl >= 0 ? '+' : '') + f.dayPnl.toFixed(2) + '</b></div>'; }).join('') + '</div></div>' +
          '<div class="bf-next" aria-hidden="true">' + ic('arrowUp', 16) + '</div></section>' +
        '<section class="bf-ch">' + ph('brief-ch3', '金色圆盘', 'bf-img', '', 'png') + '<div class="bf-txt"><div class="bf-ey">02 · 本周节奏</div><h2>近 7 天累计<br><span class="num ' + cls(wsum) + '">' + (wsum >= 0 ? '+' : '') + fmt(wsum) + '</span></h2>' +
          '<div class="bf-week">' + week.map(function (d) {
            var h = Math.max(6, Math.abs(d.pnl) / wmax * 100);
            return '<div class="wb"><em class="num ' + (d.weekend ? 'flat' : cls(d.pnl)) + '">' + (d.weekend ? '休' : (d.pnl >= 0 ? '+' : '') + Math.round(d.pnl)) + '</em><i style="height:' + h + '%;background:' + (d.weekend ? 'var(--ink-4)' : d.pnl >= 0 ? 'linear-gradient(180deg,#E8788A,#D94557)' : 'linear-gradient(180deg,#5CBF9C,#1E8E6A)') + '"></i><span>' + D.WEEK[d.wd].slice(1) + '</span></div>';
          }).join('') + '</div></div>' +
          '<div class="bf-next" aria-hidden="true">' + ic('arrowUp', 16) + '</div></section>' +
        '<section class="bf-ch">' + ph('brief-ch4', '金柱币堆', 'bf-img', '', 'png') + '<div class="bf-txt"><div class="bf-ey">03 · 一条洞察</div><p class="bf-quote">混合型资产贡献了今天 ' + mixShare + '% 的收益，它也占了你 ' + mix.pct + '% 的仓位——收益与波动，总是结伴而来。</p><p class="lead" style="font-size:12px;color:var(--ink-3)">以上内容仅为数据观察，不构成投资建议。</p></div>' +
          '<div class="bf-next" aria-hidden="true">' + ic('arrowUp', 16) + '</div></section>' +
        '<section class="bf-ch" style="justify-content:center"><div class="bf-txt" style="margin-top:0;padding-bottom:40px"><div class="bf-ey">04 · 收藏今天</div><h2>把今天装进<br>一张<em>卡片</em></h2>' +
          '<div class="share-card" data-share>' +
            '<div class="sc-top"><div class="sc-arcs"><img src="assets/bitmaps/share-card-arcs.svg" alt="" draggable="false"></div>' +
              '<div class="sc-h"><span class="brand"><span class="bm"><img src="assets/bitmaps/share-card-logo.svg" alt="" draggable="false"></span>DeanX 理财</span><time>2026.12.07</time></div>' +
              '<div class="sc-rule"></div>' +
              '<div class="sc-k">今日收益(元)</div><div class="sc-v">+' + fmt(D.TODAY_PNL) + '</div></div>' +
            '<div class="sc-bot"><div class="sc-m">' +
              '<div><div class="k">收益率</div><div class="v">' + pct(ret, 3) + '</div></div>' +
              '<div><div class="k">近7天</div><div class="v">' + (wsum >= 0 ? '+' : '') + fmt(wsum) + '</div></div>' +
              '<div><div class="k">跑赢用户</div><div class="v">78%</div></div>' +
            '</div><div class="sc-rule soft"></div><p class="sc-q"><i></i>慢慢变富，是一件很酷的事。</p></div>' +
            '<i class="shine"></i></div>' +
          '<button class="btn btn-share-gen" data-act="genshare">生成分享卡</button>' +
          '<div class="share-acts" data-acts><button data-act="toast:已保存到相册"><span class="si">' + shareIco('save') + '</span>保存图片</button><button data-act="toast:已打开微信"><span class="si">' + shareIco('wechat') + '</span>微信好友</button><button data-act="toast:已打开朋友圈"><span class="si">' + shareIco('moments') + '</span>朋友圈</button><button data-act="toast:链接已复制"><span class="si">' + shareIco('link') + '</span>复制链接</button></div>' +
        '</div></section>' +
      '</div>';
    $('#overlayLayer').appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    var track = $('.bf-track', el), dots = $$('.bf-prog .bf-dot', el), chs = $$('.bf-ch', el);
    var cur = 0, paging = false, wheelLock = 0;
    function setPage(i, smooth) {
      i = Math.max(0, Math.min(chs.length - 1, i));
      if (i === cur && smooth !== false) { /* still sync UI */ }
      cur = i;
      el._bfPage = i;
      demoUi.briefPage = i;
      var ch = chs[i];
      if (ch) ch.scrollIntoView({ behavior: smooth === false || REDUCED ? 'auto' : 'smooth', block: 'start' });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      el.classList.toggle('bf-last', i === chs.length - 1);
      if (!REDUCED) {
        el.classList.remove('bf-snap');
        void el.offsetWidth;
        el.classList.add('bf-snap');
        setTimeout(function () { el.classList.remove('bf-snap'); }, 380);
      }
    }
    function go(delta) {
      if (paging) return;
      var next = cur + delta;
      if (next < 0 || next >= chs.length) return;
      paging = true;
      setPage(next, true);
      setTimeout(function () { paging = false; }, REDUCED ? 120 : 420);
    }
    dots[0].classList.add('on');
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = chs.indexOf(en.target);
        if (i < 0) return;
        cur = i;
        el._bfPage = i;
        demoUi.briefPage = i;
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
        el.classList.toggle('bf-last', i === chs.length - 1);
        refreshDemoShell();
        if (en.target.classList.contains('seen')) return;
        en.target.classList.add('seen');
        $$('[data-bw]', en.target).forEach(function (b) { b.style.width = b.dataset.bw; });
        var cnt = $('[data-count]', en.target);
        if (cnt) countUp(cnt, +cnt.dataset.count);
        if (window.gsap && !REDUCED) gsap.fromTo($$('.bf-txt > *', en.target), { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .55, ease: 'power3.out' });
      });
    }, { root: track, threshold: .55 });
    chs.forEach(function (c) { io.observe(c); });
    el._io = io;
    el._bfGo = go;
    el._bfSetPage = setPage;
    track.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) < 8) return;
      var now = performance.now();
      if (now - wheelLock < 480) { e.preventDefault(); return; }
      wheelLock = now;
      e.preventDefault();
      go(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    var touchY0 = 0, touchArmed = false;
    track.addEventListener('touchstart', function (e) {
      if (e.touches[0]) { touchY0 = e.touches[0].clientY; touchArmed = true; }
    }, { passive: true });
    track.addEventListener('touchmove', function (e) {
      if (!touchArmed || !e.touches[0]) return;
      var dy = e.touches[0].clientY - touchY0;
      if (Math.abs(dy) > 28) {
        e.preventDefault();
      }
    }, { passive: false });
    track.addEventListener('touchend', function (e) {
      if (!touchArmed || !e.changedTouches[0]) return;
      touchArmed = false;
      var dy = e.changedTouches[0].clientY - touchY0;
      if (Math.abs(dy) < 52) return;
      go(dy < 0 ? 1 : -1);
    }, { passive: true });
    el._bfKey = function (e) {
      if (!state.briefOpen) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    };
    addEventListener('keydown', el._bfKey);
    syncHomeGoldChrome();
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
    if (el._bfKey) removeEventListener('keydown', el._bfKey);
    if (instant) el.style.transition = 'none';
    el.classList.remove('on');
    setTimeout(function () { el.remove(); }, instant ? 0 : 620);
    syncHomeGoldChrome();
    annotate(stack.length ? stack[stack.length - 1].name : state.tab);
  }

  /* ================= Mask ================= */
  function toggleMask() {
    state.masked = !state.masked;
    vib(5);
    refreshMoney();
    setCenter();
    syncAssetHeroMask();
    if (homeSel >= 0 && pctOdo) pctOdo.set(String(GOALS[homeSel].v));
    var px = $('#privX'); if (px) px.textContent = state.masked ? '已开启' : '未开启';
    if (state.mounted.assets) setMtTotal();
    stack.forEach(function (s) { s.el._rerender && s.el._rerender(); });
    var v = $('#homeHeroVal') || $('#rcValue') || $('#assetHeroVal');
    if (v && v.animate && !REDUCED) v.animate([{ filter: 'blur(6px)', opacity: .3 }, { filter: 'blur(0)', opacity: 1 }], { duration: 360, easing: 'ease-out' });
    toast(state.masked ? '已隐藏金额' : '已显示金额');
    if (typeof refreshDemoShell === 'function') refreshDemoShell();
  }

  /* ================= Actions ================= */
  function act(a, el) {
    var p = a.split(':'), k = p[0], v = p.slice(1).join(':');
    switch (k) {
      case 'tab': popAll(); goTab(v); break;
      case 'push': var pa = v.split(':'); push(pa[0], pa[1]); break;
      case 'back': pop(); break;
      case 'mask': toggleMask(); break;
      case 'hrange':
        if (+v !== heroState.n) { $$('#hRng button').forEach(function (b) { b.classList.toggle('on', b === el); }); setHeroRange(+v); vib(3); }
        break;
      case 'hcmp':
        heroState.cmp = !heroState.cmp;
        el.classList.toggle('on', heroState.cmp); el.setAttribute('aria-pressed', heroState.cmp);
        var hn = $('#hCmpNote'); if (hn) hn.classList.toggle('on', heroState.cmp);
        if (DX.setHeroCompare) DX.setHeroCompare(heroState.cmp);
        vib(3); break;
      case 'toast': toast(v); break;
      case 'islandmsg': vib(8); islandUnread(); break;
      case 'mcmp':
        var on = el.classList.contains('on');
        $$('.mt-legend button').forEach(function (b) { b.classList.remove('on'); });
        if (!on) el.classList.add('on');
        mountainChart.compare(on ? null : v); vib(3); break;
      case 'brief': openBrief(); break;
      case 'briefclose': closeBrief(); break;
      case 'bfpage': {
        var br = $('.brief');
        if (br && br._bfSetPage) br._bfSetPage(+v || 0, true);
        vib(3);
        break;
      }
      case 'buy': openBuy({ code: v }); break;
      case 'buyp': openBuy({ pid: v }); break;
      case 'sheetclose': closeSheet(el.closest('.sheet')); break;
      case 'sheetscrim': if (sheets.length) closeSheet(sheets[sheets.length - 1]); break;
      case 'goassets': popAll(); closeBrief(true); goTab('assets'); break;
      case 'mrange':
        mRange = +v; setSeg(el);
        mountainChart.set(D.mountain(mRange), true); setMtTotal(); vib(3);
        var mtWrap = $('.mt-canvas-wrap');
        if (mtWrap) {
          mtWrap.classList.remove('is-swap');
          void mtWrap.offsetWidth;
          mtWrap.classList.add('is-swap');
        }
        refreshDemoShell();
        break;
      case 'frange': setSeg(el); el.closest('.page')._setRange(+v); vib(3); break;
      case 'alc':
        var sub = $('[data-sub="' + v + '"]'), open = el.classList.toggle('open');
        sub.style.height = open ? sub.scrollHeight + 'px' : '0px';
        break;
      case 'chip':
        demoUi.chip = v;
        $$('#dChips .chip').forEach(function (c) { c.classList.toggle('on', c === el); });
        $$('#stratList .strat').forEach(function (s) { s.style.display = v === '精选' || s.dataset.tag === v ? '' : 'none'; });
        vib(3);
        var stratCard = $('#stratList');
        if (stratCard) {
          stratCard.classList.remove('is-swap');
          void stratCard.offsetWidth;
          stratCard.classList.add('is-swap');
        }
        refreshDemoShell();
        break;
      case 'dseg': el.closest('.page')._donut(+v); break;
      case 'cal': el.closest('.page')._cal(+v); break;
      case 'msg':
        setSeg(el);
        demoUi.msgTab = +v;
        var pg = el.closest('.page');
        $$('[data-msg]', pg).forEach(function (m) { m.style.display = m.dataset.msg === v ? '' : 'none'; });
        refreshDemoShell();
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
        demoUi.shareGen = true;
        refreshDemoShell();
        break;
    }
  }
  /* Mouse drag-to-scroll for horizontal carousels (touch keeps native scroll) */
  (function bindHDrag() {
    var SEL = '.hscroll, .feat, .chips';
    var THRESH = 6;
    var st = null;
    function rail(e) {
      var el = e.target.closest && e.target.closest(SEL);
      return el && scr.contains(el) ? el : null;
    }
    scr.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      var el = rail(e);
      if (!el) return;
      st = { el: el, x: e.clientX, sl: el.scrollLeft, moved: false, pid: e.pointerId };
    });
    scr.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.pid) return;
      var dx = e.clientX - st.x;
      if (!st.moved) {
        if (Math.abs(dx) < THRESH) return;
        st.moved = true;
        st.el.classList.add('is-hdrag');
        try { st.el.setPointerCapture(e.pointerId); } catch (err) {}
      }
      st.el.scrollLeft = st.sl - dx;
      e.preventDefault();
    });
    function end(e) {
      if (!st || (e && e.pointerId != null && e.pointerId !== st.pid)) return;
      if (st.moved) {
        st.el.classList.remove('is-hdrag');
        st.el._hdragBlock = true;
        var el = st.el;
        setTimeout(function () { el._hdragBlock = false; }, 0);
      }
      st = null;
    }
    scr.addEventListener('pointerup', end);
    scr.addEventListener('pointercancel', end);
    scr.addEventListener('lostpointercapture', end);
    scr.addEventListener('click', function (e) {
      var el = rail(e);
      if (el && el._hdragBlock) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    scr.addEventListener('dragstart', function (e) {
      if (rail(e)) e.preventDefault();
    }, true);
  })();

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
    { id: 'home', n: '1', t: '首页 · 资产首屏', run: function () { goTab('home'); } },
    { id: 'brief', n: '2', t: '财富简报', run: function () { goTab('home'); setTimeout(openBrief, 250); } },
    { id: 'assets', n: '3', t: '资产 · 收益曲线', run: function () { goTab('assets'); } },
    { id: 'calendar', n: '4', t: '收益日历 · 长按', run: function () { goTab('assets'); push('calendar'); } },
    { id: 'fund', n: '5', t: '基金详情', run: function () { goTab('assets'); push('fund', '011208'); } },
    { id: 'buy', n: '6', t: '买入 · 账户分流', run: function () { demoBuyStep('amt'); } },
    { h: '更多页面' },
    { id: 'discover', n: 'D', t: '发现 · 策略货架', run: function () { goTab('discover'); } },
    { id: 'portfolio', n: 'P', t: '组合详情', run: function () { goTab('discover'); push('portfolio', 'growth'); } },
    { id: 'me', n: 'M', t: '我的 · 账户', run: function () { goTab('me'); } },
    { id: 'messages', n: 'N', t: '消息中心', run: function () { goTab('me'); push('messages'); } },
    { id: 'trades', n: 'T', t: '交易记录', run: function () { goTab('me'); push('trades'); } },
    { id: 'about', n: 'A', t: '关于 DeanX', run: function () { goTab('me'); push('about'); } },
    { id: 'result', n: 'R', t: '买入结果', run: function () { demoBuyStep('result'); } }
  ];
  var ROUTE_META = {};
  ROUTES.forEach(function (r) { if (r.id) ROUTE_META[r.id] = r; });

  function demoKey() {
    if (state.briefOpen) return 'brief';
    if (sheets.length) {
      var sh = sheets[sheets.length - 1];
      if (sh.classList.contains('pwd') || sh.classList.contains('buy')) return 'buy';
    }
    if (stack.length) return stack[stack.length - 1].name;
    return state.tab;
  }
  function demoRouteId() {
    var k = demoKey();
    if (k === 'buy') return 'buy';
    if (ROUTE_META[k]) return k;
    return state.tab;
  }
  function demoBuyStep(step) {
    demoUi.buyStep = step;
    closeBrief(true);
    closeAllSheets(true);
    if (step === 'result') {
      popAll(true);
      goTab('assets');
      push('result', { name: 'DeanX 优质成长混合A', v: 5000, cash: 3280.5, card: 1719.5, fee: 7.49 });
      refreshDemoShell();
      return;
    }
    popAll(true);
    goTab('assets');
    push('fund', '011208');
    setTimeout(function () {
      if (step === 'pwd') {
        openPwd(
          { name: 'DeanX 优质成长混合A', code: '011208', risk: 'R3', rate: 0.0015, nav: 2.4176, money: false },
          { v: 5000, cash: 3280.5, card: 1719.5, fee: 7.49 }
        );
      } else {
        openBuy({ code: '011208' });
      }
      refreshDemoShell();
    }, 420);
  }
  function setDemoChip(tag) {
    goTab('discover');
    var el = null;
    $$('#dChips .chip').forEach(function (c) { if (c.textContent === tag) el = c; });
    if (el) act('chip:' + tag, el);
    else { demoUi.chip = tag; refreshDemoShell(); }
  }
  function setDemoRange(n) {
    goTab('assets');
    var el = null;
    $$('#tab-assets [data-act^="mrange:"]').forEach(function (b) { if (b.dataset.act === 'mrange:' + n) el = b; });
    if (el) act('mrange:' + n, el);
    else {
      mRange = +n;
      if (mountainChart) { mountainChart.set(D.mountain(mRange), true); setMtTotal(); }
      refreshDemoShell();
    }
  }
  function setDemoMsg(tab) {
    demoUi.msgTab = +tab;
    if (demoKey() !== 'messages') {
      popAll(true); goTab('me'); push('messages');
    }
    setTimeout(function () {
      var pg = stack.length ? stack[stack.length - 1].el : null;
      if (!pg || stack[stack.length - 1].name !== 'messages') return;
      var btn = null;
      $$('.msg-seg [data-act^="msg:"]', pg).forEach(function (b) { if (b.dataset.act === 'msg:' + tab) btn = b; });
      if (btn) act('msg:' + tab, btn);
      else refreshDemoShell();
    }, 80);
  }
  function setDemoBriefPage(i) {
    i = +i;
    demoUi.briefPage = i;
    if (!state.briefOpen) {
      goTab('home');
      openBrief();
      setTimeout(function () {
        var br = $('.brief');
        if (br && br._bfSetPage) br._bfSetPage(i, true);
        refreshDemoShell();
      }, 320);
      return;
    }
    var br = $('.brief');
    if (br && br._bfSetPage) br._bfSetPage(i, true);
    refreshDemoShell();
  }
  function setDemoShare(gen) {
    demoUi.shareGen = !!gen;
    if (!state.briefOpen) {
      goTab('home');
      openBrief();
      setTimeout(function () {
        var br = $('.brief');
        if (br && br._bfSetPage) br._bfSetPage(4, true);
        finishShare(gen);
      }, 360);
      return;
    }
    var br = $('.brief');
    if (br && br._bfSetPage) br._bfSetPage(4, true);
    finishShare(gen);
  }
  function finishShare(gen) {
    setTimeout(function () {
      var card = $('[data-share]'), acts = $('[data-acts]'), btn = $('[data-act="genshare"]');
      if (!card) { refreshDemoShell(); return; }
      if (gen) {
        card.classList.add('gen');
        if (acts) acts.classList.add('on');
        if (btn) btn.textContent = '已生成 · 选择分享方式';
      } else {
        card.classList.remove('gen');
        if (acts) acts.classList.remove('on');
        if (btn) btn.textContent = '生成分享卡';
      }
      refreshDemoShell();
    }, 200);
  }

  function stateSwitchesHtml(key) {
    var pills = function (items, cur, actPrefix) {
      return '<div class="dn-pills">' + items.map(function (it) {
        var id = it.id != null ? it.id : it;
        var lab = it.lab != null ? it.lab : it;
        var on = String(cur) === String(id) ? ' on' : '';
        return '<button type="button" class="dn-pill' + on + '" data-demo="' + actPrefix + ':' + id + '">' + lab + '</button>';
      }).join('') + '</div>';
    };
    var rows = [];
    if (key === 'discover') {
      rows.push('<div class="dn-state-row"><span class="dn-state-k">策略筛选</span>' +
        pills(['精选', '稳健', '进取', '均衡', '现金管理'].map(function (t) { return { id: t, lab: t === '现金管理' ? '现金' : t }; }), demoUi.chip, 'chip') + '</div>');
    }
    if (key === 'assets') {
      rows.push('<div class="dn-state-row"><span class="dn-state-k">收益区间</span>' +
        pills(RANGES.map(function (r) { return { id: r.n, lab: r.k }; }), mRange, 'mrange') + '</div>');
    }
    if (key === 'calendar') {
      rows.push('<div class="dn-state-row"><span class="dn-state-k">长按浮层</span>' +
        '<div class="dn-pills"><button type="button" class="dn-pill" data-demo="calpress">演示一次</button></div></div>');
    }
    if (key === 'brief') {
      var br = $('.brief');
      var page = br && typeof br._bfPage === 'number' ? br._bfPage : demoUi.briefPage;
      rows.push('<div class="dn-state-row"><span class="dn-state-k">简报章节</span>' +
        pills([0, 1, 2, 3, 4].map(function (i) { return { id: i, lab: String(i + 1) }; }), page, 'bfpage') + '</div>');
      rows.push('<div class="dn-state-row"><span class="dn-state-k">分享卡</span>' +
        pills([{ id: '0', lab: '生成前' }, { id: '1', lab: '已生成' }], demoUi.shareGen ? '1' : '0', 'share') + '</div>');
    }
    if (key === 'buy' || key === 'result') {
      var step = key === 'result' ? 'result' : (sheets.length && sheets[sheets.length - 1].classList.contains('pwd') ? 'pwd' : 'amt');
      demoUi.buyStep = step;
      rows.push('<div class="dn-state-row"><span class="dn-state-k">买入步骤</span>' +
        pills([{ id: 'amt', lab: '金额' }, { id: 'pwd', lab: '密码' }, { id: 'result', lab: '结果' }], step, 'buystep') + '</div>');
    }
    if (key === 'messages') {
      rows.push('<div class="dn-state-row"><span class="dn-state-k">消息分段</span>' +
        pills([{ id: '0', lab: '通知' }, { id: '1', lab: '活动空态' }], demoUi.msgTab, 'msg') + '</div>');
    }
    return rows.join('');
  }
  function stateBlurb(key) {
    if (state.masked) return '隐私模式开启，金额已脱敏为 ****。';
    if (key === 'discover') return '当前筛选「' + demoUi.chip + '」，策略列表即时过滤。';
    if (key === 'assets') {
      var lab = (RANGES.find(function (r) { return r.n === mRange; }) || {}).k || '';
      return '山形收益曲线区间：' + lab + '；无对比叠加。';
    }
    if (key === 'calendar') return '可点左侧「演示一次」触发长按浮层；左右滑切月。';
    if (key === 'brief') {
      var br = $('.brief');
      var page = br && typeof br._bfPage === 'number' ? br._bfPage : demoUi.briefPage;
      return '第 ' + (page + 1) + '/5 章' + (demoUi.shareGen ? ' · 分享卡已生成' : ' · 支持滚轮/滑动/键盘/进度点');
    }
    if (key === 'buy') {
      var step = sheets.length && sheets[sheets.length - 1].classList.contains('pwd') ? '密码' : '金额与账户分流';
      return '当前步骤：' + step + '。';
    }
    if (key === 'result') return '买入申请已提交态 · 票据时间线。';
    if (key === 'messages') return demoUi.msgTab === 1 ? '活动空态插画' : '通知列表（含未读点）';
    if (key === 'home') return '象牙底 · 超大总资产 · 悬浮胶囊 tab。';
    return '浏览中 · 可用左侧 Switch 切换关键态。';
  }

  var ANNO = {
    home: { k: '首页', t: '象牙底 + 平铺分组', li: ['无色块顶栏；40px 总资产 + ¥ 底对齐，可拖动图表回看', '铃铛胶囊弹入 + 滚动字幕；买入午夜蓝，简报/交易浅灰胶囊', '总资产数字翻滚底对齐；贡献卡厚阴影；名次 1 #C38925', '目标进度金渐变条 + 一次性高光；导演轨入场（金顶→资产→贡献→精选）'] },
    assets: { k: '资产', t: 'Dial + 山形曲线', li: ['暖色 Dial 顶卡：巨号总资产 + 今日收益环', '山形累计收益香槟金描边，左右 16，无对比叠加', '进页 wow：卡上浮 + 数字翻滚 + 环；冷色角标水印', '配置厚卡 + 收益日历入口'] },
    discover: { k: '发现', t: '策略货架', li: ['精选大卡视差轮播；左侧浅琥珀金罩层（不压暗画面）', '入场收束约 0.7s；chip 过滤策略列表', '主题宫格 + 热门榜；冷色角标水印', '组合行含近1年 / 最大回撤 / 建议持有 / 迷你走势'] },
    me: { k: '我的', t: '身份与设置', li: ['圆形头像 + 厚卡身份（风险档 / 陪伴天数），不展示资产', '分组菜单毛玻璃厚卡；统计三格入口', '隐私开关全局脱敏；冷色角标水印'] },
    fund: { k: '二级页', t: '基金详情', li: ['大标题随滚动收入导航栏', '净值走势可切区间、按住读数', '持有信息 / 同类排名 / 经理肖像卡', '左缘右滑返回'] },
    portfolio: { k: '二级页', t: '组合详情', li: ['头图位图 + 毛玻璃返回，滚动后顶栏实体化', '环形配置依次绘制，点图例高亮', '成分可下钻基金详情'] },
    calendar: { k: '二级页', t: '收益日历', li: ['盈亏两档实底白字；休市浅灰', '顶栏汇总三列；胶囊换月', '长按浮层滑动查看；左右滑切月', '下方拆分当日贡献'] },
    buy: { k: '交易', t: '买入分流', li: ['大金额 + 滑杆刻度；支付优先活期+ switch', '活期+ / 银行卡分流清单（品牌字标）', '协议勾选 → 键盘确认 → 密码 → 结果', '确认按钮紫渐变对齐首页买入'] },
    brief: { k: '沉浸层', t: '财富简报', li: ['全屏故事流：滚轮节流 / 触控 / ↑↓ / 进度点跳章', '顶栏圆形品牌标 + 玻璃关闭钮；年报感进度条', '章内数字/条短入场；底箭头呼吸提示', '分享卡琥珀金顶 + 数字排版；生成后四宫格'] },
    messages: { k: '二级页', t: '消息中心', li: ['通知 / 活动分段', '活动为空插画空态'] },
    trades: { k: '二级页', t: '交易记录', li: ['确认中金色标记', '点击进入对应基金'] },
    about: { k: '二级页', t: '关于', li: ['品牌头图 + 简介', '协议 / 隐私 / 版本入口'] },
    result: { k: '交易', t: '交易结果', li: ['对勾描边 + 票据浮入', '下一交易日确认时间线'] }
  };
  var DS_TOKEN = '主色 午夜蓝 #0F1B2D · 象牙底 #FAF8F4 · 点缀金 #C9A86A；涨红 #D94557 / 跌绿 #1E8E6A；数字等宽。';

  function renderDemoNav() {
    var nav = $('#siteNav');
    nav.innerHTML =
      ROUTES.map(function (r) {
        if (r.h) return '<h3>' + r.h + '</h3>';
        return '<button class="dn" data-route="' + r.id + '"><span class="n">' + r.n + '</span>' + r.t + '</button>';
      }).join('') +
      '<h3>工具</h3>' +
      '<button class="dn dn-wide" data-route="__boot">重播启动加载页</button>' +
      '<h3>状态</h3>' +
      '<div class="dn-states" id="dnStates"></div>';
    nav.addEventListener('click', function (e) {
      var demo = e.target.closest('[data-demo]');
      if (demo) {
        var raw = demo.getAttribute('data-demo');
        var p = raw.split(':'), dk = p[0], dv = p.slice(1).join(':');
        if (dk === 'chip') setDemoChip(dv);
        else if (dk === 'mrange') setDemoRange(+dv);
        else if (dk === 'bfpage') setDemoBriefPage(+dv);
        else if (dk === 'share') setDemoShare(dv === '1');
        else if (dk === 'buystep') demoBuyStep(dv);
        else if (dk === 'msg') setDemoMsg(+dv);
        else if (dk === 'calpress') {
          var cal = stack.length && stack[stack.length - 1].name === 'calendar' ? stack[stack.length - 1].el : null;
          if (cal && cal._demoPress) cal._demoPress();
          else toast('请先打开收益日历');
        }
        return;
      }
      var b = e.target.closest('[data-route]');
      if (!b) return;
      if (b.dataset.route === '__boot') {
        root.classList.remove('is-nav-open');
        replayBootSplash();
        return;
      }
      var r = ROUTES.find(function (x) { return x.id === b.dataset.route; });
      if (!r) return;
      closeBrief(true); closeAllSheets(true); popAll(true);
      demoUi.shareGen = false; demoUi.buyStep = '';
      r.run();
      root.classList.remove('is-nav-open');
      setTimeout(refreshDemoShell, 80);
    });
  }

  function refreshDemoShell() {
    var key = demoKey();
    var route = demoRouteId();
    var meta = ROUTE_META[route] || { t: key, n: '·' };
    var a = ANNO[key] || ANNO[route] || { k: '原型', t: meta.t, li: ['当前视图'] };
    var nav = $('#siteNav');
    if (nav) {
      $$('.dn[data-route]', nav).forEach(function (x) { x.classList.toggle('on', x.dataset.route === route); });
      var st = $('#dnStates');
      if (st) {
        var sw = stateSwitchesHtml(key);
        st.innerHTML = sw;
        var stHead = null;
        $$('h3', nav).forEach(function (h) { if (h.textContent === '状态') stHead = h; });
        if (stHead) stHead.style.display = sw ? '' : 'none';
        st.style.display = sw ? '' : 'none';
      }
    }
    var col = $('#annoCol');
    if (!col) return;
    col.innerHTML =
      '<div class="anno"><div class="k">' + a.k + '</div><strong>' + a.t + '</strong><ul>' +
        a.li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="anno"><div class="k">当前态</div><strong>' + (ROUTE_META[route] ? ROUTE_META[route].t : a.t) + '</strong><p>' + stateBlurb(key) + '</p></div>' +
      '<div class="anno"><div class="k">Tokens</div><strong>香槟金 × 墨黑</strong><p>' + DS_TOKEN + '</p></div>';
  }
  function annotate(key) {
    refreshDemoShell();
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
      if (tx < CFG.edge && dx > CFG.openDx) root.classList.add('is-nav-open');
      if (root.classList.contains('is-nav-open') && dx < CFG.closeDx) root.classList.remove('is-nav-open');
    }, { passive: true });
  })();

  /* ================= Boot ================= */
  $('#tabbar').innerHTML = [['home', 'home', '首页'], ['assets', 'pie', '资产'], ['discover', 'compass', '发现'], ['me', 'user', '我的']].map(function (t, i) {
    return '<button class="tb' + (i ? '' : ' on') + '" data-tab="' + t[0] + '">' + tabIc(t[1]) + t[2] + '</button>';
  }).join('');
  renderHome(); renderAssets(); renderDiscover(); renderMe();
  renderDemoNav();
  state.mounted.home = true;
  goTab('home');
  $('.dn[data-route="home"]').classList.add('on');
  if (isCaptureMode() || REDUCED) {
    root.removeAttribute('data-booting');
    var splashSkip = $('#bootSplash');
    if (splashSkip) splashSkip.remove();
    prepareHomeReady().then(function () { bootHome(); });
  } else {
    runBootGate().then(function () { bootHome(); });
  }
})();
