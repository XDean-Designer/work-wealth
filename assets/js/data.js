(function () {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function makeRand(seed) {
    var r = mulberry32(seed);
    return {
      u: r,
      g: function () {
        var u = 0, v = 0;
        while (!u) u = r();
        while (!v) v = r();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      }
    };
  }
  function seedOf(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function r2(n) { return Math.round(n * 100) / 100; }

  var TODAY = new Date(2026, 11, 7);
  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  var cats = [
    { id: 'mix', name: '混合', color: '#0F1B2D', r: 112, w: 7 },
    { id: 'bond', name: '债券', color: '#C9A86A', r: 102, w: 5 },
    { id: 'equity', name: '股指', color: '#3F5F8F', r: 92, w: 8 },
    { id: 'money', name: '货币', color: '#8A97AB', r: 82, w: 4 },
    { id: 'folio', name: '组合', color: '#9A7B43', r: 72, w: 6 }
  ];

  var funds = [
    { code: '000917', name: 'DeanX 现金宝', short: '现金宝', cat: 'money', type: '货币型', risk: 'R1', nav: 1.0, yield7: 1.86, dayChg: 0, y1: 1.92, maxDD: 0, amount: 40120.36, dayPnl: 2.04, holdPnl: 612.40, manager: '林知远', scale: '412.6亿', years: '8.2年' },
    { code: '003281', name: '鼎盈货币A', short: '鼎盈货币', cat: 'money', type: '货币型', risk: 'R1', nav: 1.0, yield7: 1.78, dayChg: 0, y1: 1.78, maxDD: 0, amount: 19035.04, dayPnl: 0.93, holdPnl: 288.15, manager: '周嘉禾', scale: '186.3亿', years: '6.5年' },
    { code: '006612', name: 'DeanX 短债稳利A', short: '短债稳利', cat: 'bond', type: '债券型', risk: 'R2', nav: 1.2864, dayChg: 0.02, y1: 3.12, maxDD: -0.38, amount: 52300.00, dayPnl: 12.40, holdPnl: 1846.20, manager: '沈清和', scale: '96.8亿', years: '5.1年' },
    { code: '005703', name: '鼎信纯债C', short: '鼎信纯债', cat: 'bond', type: '债券型', risk: 'R2', nav: 1.0931, dayChg: 0.02, y1: 2.86, maxDD: -0.52, amount: 20001.18, dayPnl: 3.52, holdPnl: 421.66, manager: '许望舒', scale: '58.2亿', years: '4.3年' },
    { code: '011208', name: 'DeanX 优质成长混合A', short: '优质成长', cat: 'mix', type: '混合型', risk: 'R3', nav: 2.4176, dayChg: 0.47, y1: 14.62, maxDD: -12.84, amount: 86420.12, dayPnl: 402.18, holdPnl: 9864.32, manager: '陆一鸣', scale: '128.4亿', years: '7.6年' },
    { code: '008924', name: '鼎元价值精选混合', short: '价值精选', cat: 'mix', type: '混合型', risk: 'R3', nav: 1.8352, dayChg: 0.34, y1: 9.37, maxDD: -9.61, amount: 28604.30, dayPnl: 96.30, holdPnl: 3120.08, manager: '韩知秋', scale: '64.9亿', years: '9.0年' },
    { code: '110030', name: '沪深300指数增强A', short: '沪深300增强', cat: 'equity', type: '指数型', risk: 'R4', nav: 1.5520, dayChg: -0.10, y1: 11.08, maxDD: -15.32, amount: 48210.50, dayPnl: -48.62, holdPnl: 2864.90, manager: '程北辰', scale: '82.1亿', years: '6.8年' },
    { code: '270042', name: '纳斯达克100联接(QDII)', short: '纳指100', cat: 'equity', type: 'QDII', risk: 'R4', nav: 3.0127, dayChg: 0.70, y1: 22.41, maxDD: -17.26, amount: 17517.52, dayPnl: 121.04, holdPnl: 2985.47, manager: '叶闻溪', scale: '45.7亿', years: '5.9年' },
    { code: 'P00018', name: '全球平衡组合', short: '全球平衡', cat: 'folio', type: '组合投顾', risk: 'R3', nav: 1.3105, dayChg: 0.14, y1: 7.85, maxDD: -6.40, amount: 16431.50, dayPnl: 23.22, holdPnl: 1381.22, manager: '顾清禾', scale: '12.3亿', years: '3.2年' },
    { code: '000216', name: 'DeanX 黄金ETF联接A', short: '黄金联接', cat: 'equity', type: '商品型', risk: 'R3', nav: 2.0841, dayChg: 0.62, y1: 24.86, maxDD: -8.92, amount: 0, manager: '宋予安', scale: '73.4亿', years: '6.1年' },
    { code: '007466', name: '中证红利低波100A', short: '红利低波', cat: 'equity', type: '指数型', risk: 'R4', nav: 1.4823, dayChg: -0.21, y1: 12.37, maxDD: -7.65, amount: 0, manager: '孟若川', scale: '38.6亿', years: '4.7年' },
    { code: '011612', name: '科创50指数增强A', short: '科创50', cat: 'equity', type: '指数型', risk: 'R4', nav: 0.9312, dayChg: 1.36, y1: 18.92, maxDD: -24.10, amount: 0, manager: '程北辰', scale: '29.5亿', years: '3.4年' },
    { code: '513000', name: '日经225联接(QDII)', short: '日经225', cat: 'equity', type: 'QDII', risk: 'R4', nav: 1.7735, dayChg: 0.48, y1: 15.40, maxDD: -13.60, amount: 0, manager: '叶闻溪', scale: '21.8亿', years: '4.0年' }
  ];
  var fundMap = {};
  funds.forEach(function (f) { fundMap[f.code] = f; });
  var held = funds.filter(function (f) { return f.amount > 0; });

  function pxAvatar(id) {
    var path = 'images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg';
    return 'https://images.weserv.nl/?url=' + encodeURIComponent(path) +
      '&w=352&h=352&fit=cover&a=faces&output=jpg';
  }
  var managerAvatars = {
    '林知远': pxAvatar(17049766),
    '周嘉禾': pxAvatar(32844861),
    '沈清和': pxAvatar(7368063),
    '许望舒': pxAvatar(29995739),
    '陆一鸣': pxAvatar(32844863),
    '韩知秋': pxAvatar(26425577),
    '程北辰': pxAvatar(15399144),
    '叶闻溪': pxAvatar(29995622),
    '宋予安': pxAvatar(26524772),
    '孟若川': pxAvatar(26336874),
    '顾清禾': pxAvatar(29995645)
  };

  var TOTAL = r2(held.reduce(function (s, f) { return s + f.amount; }, 0));
  var TODAY_PNL = r2(held.reduce(function (s, f) { return s + f.dayPnl; }, 0));
  var HOLD_PNL = r2(held.reduce(function (s, f) { return s + f.holdPnl; }, 0));
  var YEAR_PNL = 21384.40;
  var YESTERDAY_PNL = 286.54;

  cats.forEach(function (c) {
    var list = held.filter(function (f) { return f.cat === c.id; });
    c.amount = r2(list.reduce(function (s, f) { return s + f.amount; }, 0));
    c.dayPnl = r2(list.reduce(function (s, f) { return s + f.dayPnl; }, 0));
    c.holdPnl = r2(list.reduce(function (s, f) { return s + f.holdPnl; }, 0));
    c.share = c.amount / TOTAL;
    c.pct = Math.round(c.share * 1000) / 10;
    c.funds = list;
  });

  /* ---- 365 days of daily P&L ---- */
  var R = makeRand(20261207);
  var N = 365;
  var days = [];
  for (var i = 0; i < N; i++) {
    var d = new Date(TODAY);
    d.setDate(TODAY.getDate() - (N - 1 - i));
    var wd = d.getDay();
    days.push({ i: i, date: d, key: key(d), wd: wd, weekend: wd === 0 || wd === 6 });
  }
  /* 货币类日收益 = Σ 金额 × 七日年化 ÷ 365（周末照常计息） */
  var MONEY_DAY = r2(held.filter(function (f) { return f.cat === 'money'; }).reduce(function (s, f) { return s + f.amount * f.yield7 / 100 / 365; }, 0));
  days.forEach(function (d, i) {
    if (d.weekend) d.raw = MONEY_DAY + R.u() * 0.08;
    else d.raw = 40 + R.g() * 520 + Math.sin(i / 38) * 160 + Math.sin(i / 9) * 60;
  });
  days[N - 1].raw = TODAY_PNL;
  var weSum = 0, wkSum = 0, wkCnt = 0;
  days.forEach(function (d, i) {
    if (i === N - 1) return;
    if (d.weekend) weSum += d.raw; else { wkSum += d.raw; wkCnt++; }
  });
  var shift = (YEAR_PNL - TODAY_PNL - weSum - wkSum) / wkCnt;
  days.forEach(function (d, i) {
    d.pnl = r2(i === N - 1 ? TODAY_PNL : d.weekend ? d.raw : d.raw + shift);
  });
  for (var j = N - 2; j >= 0; j--) { if (!days[j].weekend) { days[j].pnl = YESTERDAY_PNL; break; } }
  var sum = days.reduce(function (s, d) { return s + d.pnl; }, 0);
  var drift = r2(YEAR_PNL - sum);
  for (var k = N - 30; k < N - 2; k++) { if (!days[k].weekend) { days[k].pnl = r2(days[k].pnl + drift); break; } }

  var acc = TOTAL;
  for (var m = N - 1; m >= 0; m--) {
    days[m].asset = r2(acc);
    acc -= days[m].pnl;
    days[m].ret = days[m].pnl / (days[m].asset - days[m].pnl) * 100;
  }

  /* split daily pnl by category */
  var beta = { mix: 1.35, bond: 0.22, equity: 1.55, folio: 0.85 };
  var vol = { mix: 1, bond: 0.15, equity: 1.35, folio: 0.45 };
  var nonMoney = ['mix', 'bond', 'equity', 'folio'];
  var wsum = 0, wt = {};
  nonMoney.forEach(function (id) {
    var c = cats.find(function (x) { return x.id === id; });
    wt[id] = c.share * beta[id]; wsum += wt[id];
  });
  nonMoney.forEach(function (id) { wt[id] /= wsum; });
  var volSum = nonMoney.reduce(function (s, id) { return s + vol[id]; }, 0);
  days.forEach(function (d, i) {
    d.cat = { money: 0, mix: 0, bond: 0, equity: 0, folio: 0 };
    if (d.weekend) { d.cat.money = d.pnl; return; }
    if (i === N - 1) { cats.forEach(function (c) { d.cat[c.id] = c.dayPnl; }); return; }
    var money = r2(MONEY_DAY + R.u() * 0.06);
    d.cat.money = money;
    var rest = d.pnl - money;
    var noise = {}, ns = 0;
    nonMoney.forEach(function (id) { noise[id] = R.g() * vol[id] * 140; ns += noise[id]; });
    nonMoney.forEach(function (id) {
      d.cat[id] = rest * wt[id] + noise[id] - ns * vol[id] / volSum;
    });
  });

  /* contributor split per day (for calendar popover) */
  function dayContrib(d) {
    var out = [];
    held.forEach(function (f) {
      var c = d.cat[f.cat] || 0;
      var catAmt = cats.find(function (x) { return x.id === f.cat; }).amount;
      out.push({ f: f, v: c * f.amount / catAmt });
    });
    if (d.i === N - 1) out = held.map(function (f) { return { f: f, v: f.dayPnl }; });
    out.sort(function (a, b) { return Math.abs(b.v) - Math.abs(a.v); });
    return out;
  }

  /* ---- mountain series: cumulative pnl per category over a range ---- */
  function mountain(rangeDays, M) {
    M = M || 90;
    var start = Math.max(0, N - rangeDays);
    var slice = days.slice(start);
    var cum = {}; cats.forEach(function (c) { cum[c.id] = []; });
    var tot = [], run = { money: 0, mix: 0, bond: 0, equity: 0, folio: 0 }, rt = 0;
    slice.forEach(function (d) {
      cats.forEach(function (c) { run[c.id] += d.cat[c.id]; cum[c.id].push(run[c.id]); });
      rt += d.pnl; tot.push(rt);
    });
    function resample(arr) {
      var out = [];
      for (var q = 0; q < M; q++) {
        var x = q / (M - 1) * (arr.length - 1);
        var a = Math.floor(x), b = Math.min(arr.length - 1, a + 1), t = x - a;
        out.push(arr[a] * (1 - t) + arr[b] * t);
      }
      return out;
    }
    var dates = [];
    for (var q = 0; q < M; q++) dates.push(slice[Math.round(q / (M - 1) * (slice.length - 1))].date);
    var layers = cats.map(function (c) { return { id: c.id, name: c.name, color: c.color, vals: resample(cum[c.id]) }; });
    layers.sort(function (a, b) { return b.vals[M - 1] - a.vals[M - 1]; });
    return { dates: dates, layers: layers, total: resample(tot) };
  }

  /* Home hero: 我的资产 = days.asset; 沪深300 / 货基 = same-start simulated refs */
  function heroCompare(rangeDays, M) {
    rangeDays = rangeDays || 90;
    M = M || rangeDays;
    var startIdx = Math.max(0, N - rangeDays);
    var slice = days.slice(startIdx);
    var asset = slice.map(function (d) { return d.asset; });
    var dates = slice.map(function (d) { return d.date; });
    var s0 = asset[0];
    var rr = makeRand(77421);
    var csi = [r2(s0)], money = [r2(s0)];
    var c = s0, mon = s0;
    var moneyDaily = 0.02 / 365;
    for (var i = 1; i < slice.length; i++) {
      var d = slice[i];
      var aRet = asset[i - 1] ? (asset[i] - asset[i - 1]) / asset[i - 1] : 0;
      if (d.weekend) {
        mon = mon * (1 + moneyDaily + rr.g() * 0.00002);
        csi.push(r2(c));
        money.push(r2(mon));
        continue;
      }
      var shock = rr.g() * 0.011;
      var cRet = 0.00012 + shock + aRet * 0.22;
      if (cRet > 0.04) cRet = 0.04;
      if (cRet < -0.04) cRet = -0.04;
      c = c * (1 + cRet);
      mon = mon * (1 + moneyDaily + rr.g() * 0.00003);
      csi.push(r2(c));
      money.push(r2(mon));
    }
    function resample(arr, dts) {
      if (arr.length === M) return { vals: arr, dates: dts };
      var vals = [], outD = [];
      for (var q = 0; q < M; q++) {
        var x = q / (M - 1) * (arr.length - 1);
        var a = Math.floor(x), b = Math.min(arr.length - 1, a + 1), t = x - a;
        vals.push(r2(arr[a] * (1 - t) + arr[b] * t));
        outD.push(dts[Math.round(x)]);
      }
      return { vals: vals, dates: outD };
    }
    var aR = resample(asset, dates);
    var cR = resample(csi, dates);
    var mR = resample(money, dates);
    return {
      dates: aR.dates,
      series: [
        { id: 'asset', name: '我的资产', color: '#C9923C', vals: aR.vals, fill: true, width: 2 },
        { id: 'csi300', name: '沪深300', color: '#5B6B7A', vals: cR.vals, fill: false, width: 1.4 },
        { id: 'money', name: '货基', color: '#C9A86A', vals: mR.vals, fill: false, width: 1.45 }
      ]
    };
  }

  /* ---- fund nav series ---- */
  var navCache = {};
  function navSeries(code) {
    if (navCache[code]) return navCache[code];
    var f = fundMap[code];
    var LEN = 1095;
    var rr = makeRand(seedOf(code));
    var sig = { R1: 0.0002, R2: 0.0012, R3: 0.011, R4: 0.014 }[f.risk] || 0.01;
    var l = [0];
    for (var i2 = 1; i2 < LEN; i2++) l.push(l[i2 - 1] + rr.g() * sig + Math.sin(i2 / 70) * sig * 0.12);
    var target = Math.log(1 + f.y1 / 100);
    var curr = l[LEN - 1] - l[LEN - 366];
    var slope = (target - curr) / 365;
    for (var i3 = 0; i3 < LEN; i3++) l[i3] += slope * i3;
    var last = l[LEN - 1];
    var vals = l.map(function (x) { return f.nav * Math.exp(x - last); });
    var br = makeRand(seedOf(code + 'b'));
    var bl = [0];
    for (var i4 = 1; i4 < LEN; i4++) bl.push(bl[i4 - 1] + br.g() * sig * 0.85);
    var bt = Math.log(1 + (f.y1 * 0.62) / 100), bc = bl[LEN - 1] - bl[LEN - 366], bs = (bt - bc) / 365;
    for (var i5 = 0; i5 < LEN; i5++) bl[i5] += bs * i5;
    var dates = [];
    for (var i6 = 0; i6 < LEN; i6++) { var dd = new Date(TODAY); dd.setDate(TODAY.getDate() - (LEN - 1 - i6)); dates.push(dd); }
    navCache[code] = { vals: vals, bench: bl, dates: dates };
    return navCache[code];
  }
  function fundReturn(code, n) {
    var s = navSeries(code).vals;
    return (s[s.length - 1] / s[s.length - 1 - n] - 1) * 100;
  }

  var portfolios = [
    { id: 'steady', name: '安稳睡眠组合', tag: '稳健', risk: 'R2', y1: 4.21, maxDD: -1.12, hold: '6 个月+', cover: 'cover-strategy-steady', ey: 'Steady Income', desc: '以短债和纯债为底仓，追求波动更小的稳稳收益。',
      quote: '把钱放在能睡得着觉的地方，收益会在时间里慢慢长出来。',
      comp: [{ code: '006612', w: 40 }, { code: '005703', w: 30 }, { code: '000917', w: 15 }, { code: '007466', w: 15 }] },
    { id: 'growth', name: '长钱成长组合', tag: '进取', risk: 'R4', y1: 16.80, maxDD: -14.20, hold: '3 年+', cover: 'cover-strategy-growth', ey: 'Long-term Growth', desc: '精选成长与价值风格均衡的权益基金，适合长期闲钱。',
      quote: '成长从不是一条直线。给它足够的时间，也给自己足够的耐心。',
      comp: [{ code: '011208', w: 35 }, { code: '008924', w: 25 }, { code: '110030', w: 25 }, { code: '011612', w: 15 }] },
    { id: 'global', name: '全球配置组合', tag: '均衡', risk: 'R3', y1: 12.06, maxDD: -9.80, hold: '1 年+', cover: 'cover-strategy-global', ey: 'Global Balance', desc: '横跨 A 股、美股、日股与黄金，用分散对冲单一市场波动。',
      quote: '不把所有鸡蛋放进同一个篮子，也不把所有篮子放在同一个市场。',
      comp: [{ code: '270042', w: 30 }, { code: '006612', w: 25 }, { code: '513000', w: 15 }, { code: '000216', w: 15 }, { code: '110030', w: 15 }] },
    { id: 'cash', name: '灵活现金+', tag: '现金管理', risk: 'R1', y1: 2.48, maxDD: -0.08, hold: '随时', cover: 'cover-strategy-cash', ey: 'Cash Plus', desc: '货币与短债组合，比活期多一点，随用随取。',
      quote: '流动性是一种安全感：需要时它在，不需要时它在悄悄生长。',
      comp: [{ code: '000917', w: 50 }, { code: '003281', w: 20 }, { code: '006612', w: 30 }] }
  ];
  portfolios.forEach(function (p) {
    var LEN = 365, rr = makeRand(seedOf(p.id)), v = [1];
    var sig = { R1: 0.0002, R2: 0.0012, R3: 0.008, R4: 0.012 }[p.risk];
    for (var q = 1; q < LEN; q++) v.push(v[q - 1] * (1 + rr.g() * sig));
    var adj = Math.pow((1 + p.y1 / 100) / (v[LEN - 1] / v[0]), 1 / (LEN - 1));
    p.spark = v.map(function (x, q) { return x * Math.pow(adj, q); });
  });

  var themes = [
    { id: 'gold', name: '黄金', code: '000216', cover: 'cover-theme-gold' },
    { id: 'dividend', name: '红利低波', code: '007466', cover: 'cover-theme-dividend' },
    { id: 'tech', name: '硬科技', code: '011612', cover: 'cover-theme-tech' },
    { id: 'global', name: '全球市场', code: '270042', cover: 'cover-theme-global' }
  ];

  /* 今天 = 2026-12-07 周一 20:41。定投：沪深300 每周一 1,000 · 纳指100 每周三 500 · 全球平衡 每月 5 日 2,000（12-05 周六，顺延至 12-07）。
     15:00 前下单按当日净值，次一交易日确认；周末不成交。 */
  var trades = [
    { t: '12-07 14:32', wd: '周一', type: '买入', code: '011208', amt: 5000, st: '确认中' },
    { t: '12-07 09:00', wd: '周一', type: '定投', code: 'P00018', amt: 2000, st: '确认中' },
    { t: '12-07 09:00', wd: '周一', type: '定投', code: '110030', amt: 1000, st: '确认中' },
    { t: '12-03 10:18', wd: '周四', type: '转入', code: '000917', amt: 8000, st: '已确认' },
    { t: '12-02 09:00', wd: '周三', type: '定投', code: '270042', amt: 500, st: '已确认' },
    { t: '11-30 09:00', wd: '周一', type: '定投', code: '110030', amt: 1000, st: '已确认' },
    { t: '11-27 14:42', wd: '周五', type: '卖出', code: '008924', amt: 3200, st: '已到账' },
    { t: '11-25 09:00', wd: '周三', type: '定投', code: '270042', amt: 500, st: '已确认' },
    { t: '11-23 09:00', wd: '周一', type: '定投', code: '110030', amt: 1000, st: '已确认' },
    { t: '11-18 13:06', wd: '周三', type: '买入', code: 'P00018', amt: 6000, st: '已确认' },
    { t: '11-18 09:00', wd: '周三', type: '定投', code: '270042', amt: 500, st: '已确认' },
    { t: '11-16 09:00', wd: '周一', type: '定投', code: '110030', amt: 1000, st: '已确认' },
    { t: '11-11 09:00', wd: '周三', type: '定投', code: '270042', amt: 500, st: '已确认' },
    { t: '11-09 09:00', wd: '周一', type: '定投', code: '110030', amt: 1000, st: '已确认' }
  ];
  var topDay = held.slice().sort(function (a, b) { return b.dayPnl - a.dayPnl; })[0];
  var messages = [
    { ic: 'trend', t: '收益已更新', s: '12-07 20:30', d: '今日收益 +' + TODAY_PNL.toLocaleString('en-US', { minimumFractionDigits: 2 }) + ' 元，' + topDay.short + '贡献最多。', unread: true },
    { ic: 'repeat', t: '定投扣款成功', s: '12-07 09:02', d: '沪深300指数增强A 本期定投 1,000.00 元已扣款，预计 12-08 确认份额。', unread: true },
    { ic: 'shield', t: '账户安全提醒', s: '12-01 21:14', d: '你的账户在新设备 iPhone 15 Pro 登录，如非本人操作请及时修改密码。' },
    { ic: 'brief', t: '基金分红公告', s: '11-26 10:00', d: '鼎信纯债C 将于 11-30 进行年度分红，每 10 份派发 0.12 元。' }
  ];
  var DCA = [
    { code: '110030', amt: 1000, rule: '每周一', next: '12-14' },
    { code: '270042', amt: 500, rule: '每周三', next: '12-09' },
    { code: 'P00018', amt: 2000, rule: '每月 5 日', next: '01-05' }
  ];
  /* 年内（2026-01-01 起）累计收益，由逐日收益汇总，不手填 */
  var YTD_PNL = r2(days.filter(function (d) { return d.date.getFullYear() === TODAY.getFullYear(); }).reduce(function (s, d) { return s + d.pnl; }, 0));
  var YTD_DAYS = days.filter(function (d) { return d.date.getFullYear() === TODAY.getFullYear(); }).length;

  var months = [];
  days.forEach(function (d) { if (d.date.getDate() === 1) months.push({ i: d.i, label: (d.date.getMonth() + 1) + '月' }); });

  window.DX = window.DX || {};
  window.DX.data = {
    TODAY: TODAY, WEEK: WEEK, key: key, pad: pad,
    TOTAL: TOTAL, TODAY_PNL: TODAY_PNL, HOLD_PNL: HOLD_PNL, YEAR_PNL: YEAR_PNL, YESTERDAY_PNL: YESTERDAY_PNL,
    YTD_PNL: YTD_PNL, YTD_DAYS: YTD_DAYS, DCA: DCA,
    YEAR_RET: YEAR_PNL / (TOTAL - YEAR_PNL) * 100,
    CASH_AVAIL: 12840.00, CARD_LIMIT: 50000,
    cats: cats, funds: funds, fundMap: fundMap, held: held, managerAvatars: managerAvatars,
    days: days, months: months, dayContrib: dayContrib, mountain: mountain, heroCompare: heroCompare,
    navSeries: navSeries, fundReturn: fundReturn,
    portfolios: portfolios, themes: themes, trades: trades, messages: messages
  };
})();
