/* ============================================================================
   Part 2: charts, map, screens
   ========================================================================== */
var PAL = ['#0b6b5f', '#1f4e79', '#a9551a', '#6b4c9a', '#2b7a3d', '#8c2f39', '#0f6d8c', '#7a6a1f'];
var MAPCOL = ['#e7f2ef', '#c3ded7', '#8fc2b8', '#4e9a8d', '#16695d'];

function svgHBar(items, opt) {
  opt = opt || {};
  var W = 940, rowH = opt.rowH || 26, ml = opt.ml || 170, mr = opt.mr || 110, mt = 6, mb = 22;
  var H = mt + items.length * rowH + mb;
  var hi = Math.max.apply(null, items.map(function (x) { return x.v; }));
  var span = hi || 1;
  var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.aria || '') + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 5, w = Math.max(1, (it.v / span) * (W - ml - mr));
    s += '<text x="' + (ml - 8) + '" y="' + (y + 13) + '" text-anchor="end" font-size="11.5" fill="#0e1b24">' + esc(it.label) + '</text>';
    s += '<rect x="' + ml + '" y="' + y + '" width="' + w.toFixed(1) + '" height="16" rx="3" fill="' + (it.color || PAL[0]) + '">' +
      '<title>' + esc(it.label + ': ' + fmt(it.v, opt.d) + ' ' + (opt.u || '')) + '</title></rect>';
    s += '<text x="' + (ml + w + 6).toFixed(1) + '" y="' + (y + 13) + '" font-size="11.5" fill="#2c3d48">' + fmt(it.v, opt.d) +
      (opt.u ? ' <tspan fill="#586a76" font-size="10">' + esc(opt.u) + '</tspan>' : '') + '</text>';
  });
  s += '<line x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d3dce2"/>';
  return s + '</svg>';
}

function svgStack(rows, keys, opt) {
  opt = opt || {};
  var W = 940, rowH = 30, ml = 170, mr = 20, mt = 6;
  var H = mt + rows.length * rowH + 26;
  var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.aria || '') + '">';
  rows.forEach(function (r, i) {
    var y = mt + i * rowH + 4, tot = 0, x = ml;
    keys.forEach(function (k) { tot += (r.parts[k] || 0); });
    tot = tot || 1;
    s += '<text x="' + (ml - 8) + '" y="' + (y + 15) + '" text-anchor="end" font-size="11.5" fill="#0e1b24">' + esc(r.label) + '</text>';
    keys.forEach(function (k, ki) {
      var v = r.parts[k] || 0; if (!v) return;
      var w = v / tot * (W - ml - mr);
      s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(0.4, w).toFixed(1) + '" height="18" fill="' + PAL[ki % PAL.length] + '">' +
        '<title>' + esc(r.label + ' · ' + k + ': ' + fmt(v, opt.d) + ' (' + fmt(v / tot * 100, 1) + '%)') + '</title></rect>';
      x += w;
    });
  });
  var lx = ml;
  keys.forEach(function (k, ki) {
    s += '<rect x="' + lx + '" y="' + (H - 18) + '" width="10" height="10" rx="2" fill="' + PAL[ki % PAL.length] + '"/>' +
      '<text x="' + (lx + 14) + '" y="' + (H - 9) + '" font-size="10.5" fill="#586a76">' + esc(k) + '</text>';
    lx += 18 + String(k).length * 6.2;
  });
  return s + '</svg>';
}

function svgScatter(pts, opt) {
  opt = opt || {};
  var W = 900, H = 380, ml = 64, mr = 20, mt = 14, mb = 46;
  var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
  var x0 = 0, x1 = Math.max.apply(null, xs) * 1.06 || 1, y0 = 0, y1 = Math.max.apply(null, ys) * 1.08 || 1;
  function px(v) { return ml + (v - x0) / (x1 - x0) * (W - ml - mr); }
  function py(v) { return H - mb - (v - y0) / (y1 - y0) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.aria || '') + '">';
  for (var i = 0; i <= 4; i++) {
    var yv = y0 + (y1 - y0) * i / 4, xv = x0 + (x1 - x0) * i / 4;
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + py(yv).toFixed(1) + '" y2="' + py(yv).toFixed(1) + '" stroke="#eef2f4"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (py(yv) + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#8494a0">' + fmt(yv, opt.dy || 0) + '</text>';
    s += '<text x="' + px(xv).toFixed(1) + '" y="' + (H - mb + 16) + '" text-anchor="middle" font-size="10.5" fill="#8494a0">' + fmt(xv, opt.dx || 0) + '</text>';
  }
  pts.forEach(function (p) {
    s += '<circle cx="' + px(p.x).toFixed(1) + '" cy="' + py(p.y).toFixed(1) + '" r="5" fill="' + (p.color || PAL[0]) + '" fill-opacity=".82" stroke="#fff" stroke-width="1">' +
      '<title>' + esc(p.label + ' — ' + fmt(p.x, opt.dx || 0) + ' / ' + fmt(p.y, opt.dy || 0)) + '</title></circle>';
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d3dce2"/>';
  s += '<line x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d3dce2"/>';
  s += '<text x="' + ((W + ml) / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#586a76">' + esc(opt.xlab || '') + '</text>';
  s += '<text transform="translate(14,' + ((H - mb + mt) / 2) + ') rotate(-90)" text-anchor="middle" font-size="11" fill="#586a76">' + esc(opt.ylab || '') + '</text>';
  return s + '</svg>';
}

function svgLine(series, opt) {
  opt = opt || {};
  var W = 900, H = 300, ml = 60, mr = 24, mt = 14, mb = 44;
  var allx = [], ally = [];
  series.forEach(function (s) { s.pts.forEach(function (p) { allx.push(p[0]); ally.push(p[1]); }); });
  var x0 = Math.min.apply(null, allx), x1 = Math.max.apply(null, allx);
  var y1 = Math.max.apply(null, ally) * 1.08 || 1;
  function px(v) { return ml + (v - x0) / ((x1 - x0) || 1) * (W - ml - mr); }
  function py(v) { return H - mb - v / y1 * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.aria || '') + '">';
  for (var i = 0; i <= 4; i++) {
    var yv = y1 * i / 4;
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + py(yv).toFixed(1) + '" y2="' + py(yv).toFixed(1) + '" stroke="#eef2f4"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (py(yv) + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#8494a0">' + fmt(yv, opt.dy || 0) + '</text>';
  }
  series.forEach(function (ser, si) {
    var d = ser.pts.map(function (p, i) { return (i ? 'L' : 'M') + px(p[0]).toFixed(1) + ' ' + py(p[1]).toFixed(1); }).join(' ');
    s += '<path d="' + d + '" fill="none" stroke="' + (ser.color || PAL[si]) + '" stroke-width="2.2"/>';
    if (opt.dots !== false) ser.pts.forEach(function (p) {
      s += '<circle cx="' + px(p[0]).toFixed(1) + '" cy="' + py(p[1]).toFixed(1) + '" r="3" fill="' + (ser.color || PAL[si]) + '"><title>' + esc(ser.label + ' ' + p[0] + ': ' + fmt(p[1], opt.dy || 0)) + '</title></circle>';
    });
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d3dce2"/>';
  s += '<text x="' + ((W + ml) / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#586a76">' + esc(opt.xlab || '') + '</text>';
  return s + '</svg>';
}

/* ---------- map ---------- */
var MAPBB = (function () {
  var lo0 = 99, lo1 = -99, la0 = 99, la1 = -99;
  for (var n in DATA.map) DATA.map[n].forEach(function (r) { r.forEach(function (p) {
    if (p[0] < lo0) lo0 = p[0]; if (p[0] > lo1) lo1 = p[0];
    if (p[1] < la0) la0 = p[1]; if (p[1] > la1) la1 = p[1]; }); });
  return { lo0: lo0, lo1: lo1, la0: la0, la1: la1 };
})();
function project(lon, lat, W, H) {
  var latMid = (MAPBB.la0 + MAPBB.la1) / 2;
  var kx = Math.cos(latMid * Math.PI / 180);
  var w = (MAPBB.lo1 - MAPBB.lo0) * kx, h = (MAPBB.la1 - MAPBB.la0);
  var sc = Math.min(W / w, H / h);
  var x = (lon - MAPBB.lo0) * kx * sc + (W - w * sc) / 2;
  var y = (MAPBB.la1 - lat) * sc + (H - h * sc) / 2;
  return [x, y];
}
function svgMap(metricKey, selected, opt) {
  opt = opt || {};
  var W = 900, H = 780;
  var m = MET[metricKey];
  var vals = GOVS.map(function (g) { return m.f(g); }).filter(function (v) { return v !== null && isFinite(v); });
  var br = [q(vals, 0.2), q(vals, 0.4), q(vals, 0.6), q(vals, 0.8)];
  function col(v) {
    if (v === null || !isFinite(v)) return '#e3e9ed';
    if (v <= br[0]) return MAPCOL[0];
    if (v <= br[1]) return MAPCOL[1];
    if (v <= br[2]) return MAPCOL[2];
    if (v <= br[3]) return MAPCOL[3];
    return MAPCOL[4];
  }
  var s = '<svg class="map" id="mapSvg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(mname(metricKey)) + '">';
  var order = GOVS.map(function (g) { return g.n; });
  order.forEach(function (n) {
    var g = BY[n]; if (!g) return;
    var d = '';
    DATA.map[n].forEach(function (ring) {
      ring.forEach(function (p, i) {
        var xy = project(p[0], p[1], W, H);
        d += (i ? 'L' : 'M') + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1);
      });
      d += 'Z';
    });
    var v = m.f(g);
    s += '<path class="gov' + (selected === n ? ' sel' : '') + '" data-g="' + esc(n) + '" d="' + d + '" fill="' + col(v) + '">' +
      '<title>' + esc(gname(g) + ' — ' + fmt(v, m.d) + ' ' + m.u) + '</title></path>';
  });
  order.forEach(function (n) {
    var g = BY[n]; if (!g) return;
    var lb = DATA.labels[n]; if (!lb) return;
    var xy = project(lb[0], lb[1], W, H);
    s += '<text x="' + xy[0].toFixed(1) + '" y="' + xy[1].toFixed(1) + '" text-anchor="middle" font-size="9.5" fill="#0e1b24" pointer-events="none" opacity=".78">' + esc(gname(g)) + '</text>';
  });
  s += '</svg>';
  var lg = '<div class="legend"><span>' + t('الأقل', 'Lowest') + '</span>';
  MAPCOL.forEach(function (c) { lg += '<span class="sw" style="background:' + c + '"></span>'; });
  lg += '<span>' + t('الأعلى', 'Highest') + '</span><span class="muted">· ' + esc(mname(metricKey)) + ' (' + m.u + ') · ' +
    t('خمس فئات متساوية العدد', 'five equal-count classes') + '</span></div>';
  lg += '<div class="legend tiny">' + t('حدود الفئات:', 'Class breaks:') + ' ' + br.map(function (b) { return fmt(b, m.d); }).join(' · ') + '</div>';
  return s + lg;
}

/* ---------- tooltip ---------- */
function bindTip(root) {
  var tip = document.getElementById('tip');
  root.querySelectorAll('svg.map path.gov').forEach(function (p) {
    p.addEventListener('mousemove', function (ev) {
      var g = BY[p.getAttribute('data-g')];
      tip.innerHTML = esc(gname(g));
      tip.style.opacity = '1';
      tip.style.left = Math.min(window.innerWidth - 220, ev.clientX + 12) + 'px';
      tip.style.top = (ev.clientY + 14) + 'px';
    });
    p.addEventListener('mouseleave', function () { tip.style.opacity = '0'; });
  });
}

/* ---------- CSV ---------- */
function download(name, text) {
  var blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function toCSV(rows) {
  return rows.map(function (r) { return r.map(function (c) { return /[",\n]/.test(String(c)) ? '"' + String(c).replace(/"/g, '""') + '"' : String(c); }).join(','); }).join('\n');
}
function govTableCSV(keys) {
  var rows = [[t('المحافظة', 'Governorate'), t('المساحة', 'Area') + ' km2'].concat(keys.map(function (k) { return mname(k) + ' (' + MET[k].u + ')'; }))];
  GOVS.forEach(function (g) {
    rows.push([g.n, g.area].concat(keys.map(function (k) { var v = MET[k].f(g); return v === null ? '' : Number(v).toFixed(MET[k].d); })));
  });
  return toCSV(rows);
}

/* ---------- screens ---------- */
var TABS = [
  { id: 'overview', ar: 'نظرة عامة', en: 'Overview' },
  { id: 'spatial', ar: 'الخريطة', en: 'Map' },
  { id: 'compare', ar: 'مقارنة', en: 'Comparison' },
  { id: 'sim', ar: 'محاكاة', en: 'Simulation' },
  { id: 'ana', ar: 'التحليلات', en: 'Analyses' },
  { id: 'sources', ar: 'المصادر والمنهج', en: 'Sources & method' }
];
var ST = { mapMetric: 'road_dens', sel: 'Cairo', cmpMetric: 'road_dens', cmp: ['Cairo', 'Giza', 'Alexandria', 'Sharqiya', 'Aswan', 'New Valley'] };

function tot(f) { var s = 0; GOVS.forEach(function (g) { s += f(g); }); return s; }
function natSum(key) { return tot(function (g) { return MET[key].f(g) || 0; }); }

function renderTabs() {
  document.getElementById('tabs').innerHTML = TABS.map(function (x) {
    return '<button type="button" data-scr="' + x.id + '" aria-current="' + (SCR === x.id) + '">' + t(x.ar, x.en) + '</button>';
  }).join('');
  document.getElementById('tabs').querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () { go(b.getAttribute('data-scr')); });
  });
}

function renderOverview() {
  var roadKm = natSum('road_km'), bld = natSum('bld'), poi = natSum('poi_total');
  var junc = natSum('junc'), area = natSum('area');
  var luArea = tot(function (g) { return g.lu.area; });
  var farm = tot(function (g) { return luT(g, 'farmland'); });
  var built = tot(function (g) { return BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0); });
  var v = '';
  v += '<h2 class="sec">' + t('خرائط الشارع المفتوحة — مصر', 'OpenStreetMap — Egypt') + '</h2>';
  v += '<p class="lead">' + t('لقطة واحدة من مستخرج OpenStreetMap لمصر (Geofabrik)، تاريخ البيانات 25 ديسمبر 2026، محسوبة بالكامل داخل الملف بدون إنترنت.',
    'One snapshot of the OpenStreetMap extract for Egypt (Geofabrik), data dated 25 December 2026, computed entirely inside this file with no internet.') + '</p>';
  v += '<div class="grid g4">' +
    kpi(fmt(27), t('محافظة', 'governorates'), t('حدودها من نفس المستخرج', 'boundaries from the same extract')) +
    kpi(fmt(area, 0), t('كم² مساحة مغطاة', 'km² covered'), t('مجموع مضلعات المحافظات', 'sum of governorate polygons')) +
    kpi(fmt(roadKm, 0), t('كم طرق', 'km of road'), t('كل الأنواع معاً', 'all classes together')) +
    kpi(fmt(bld, 0), t('مبنى', 'buildings'), t('مرسومة كمضلع', 'drawn as polygons')) +
    kpi(fmt(poi, 0), t('نقطة خدمة', 'service points'), t('9 فئات', 'nine categories')) +
    kpi(fmt(junc, 0), t('تقاطع طرق', 'road junctions'), t('3 طرق أو أكثر', 'three or more ways')) +
    kpi(pc(luArea / area * 100, 1), t('من الأرض مغطاة باستخدام أرض', 'of land covered by land use'), t('الفراغ = غير مرسوم', 'the rest is unmapped')) +
    kpi(fmt(farm, 0) + ' / ' + fmt(built, 0), t('كم² زراعة / عمران', 'km² farmland / built'), t('مرسومة فقط', 'mapped only')) +
    '</div>';

  v += card(t('خريطة كثافة الطرق', 'Road density map'),
    t('كل محافظة بلون حسب كثافة الطرق المرسومة فيها (كم لكل 100 كم²).', 'Each governorate coloured by the density of drawn roads (km per 100 km²).'),
    '<div id="ovmap">' + svgMap('road_dens', ST.sel) + '</div>' + metricExplain('road_dens'));

  var rk = GOVS.map(function (g) { return { label: gname(g), v: MET.road_dens.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
  var top = rk.slice(0, 8).map(function (x, i) { return { label: x.label, v: x.v, color: PAL[i % PAL.length] }; });
  var bot = rk.slice(-5).map(function (x) { return { label: x.label, v: x.v, color: '#8c2f39' }; });
  v += card(t('كثافة الطرق: أعلى 8 وأقل 5 محافظات', 'Road density: top 8 and bottom 5 governorates'),
    t('كم من الطرق المرسومة لكل 100 كم².', 'Kilometres of drawn road per 100 km².'),
    '<span class="lbl">' + t('أعلى 8', 'Top 8') + '</span>' + svgHBar(top, { d: 1, u: 'km/100 km²' }) +
    '<div style="height:14px"></div><span class="lbl">' + t('أقل 5', 'Bottom 5') + '</span>' + svgHBar(bot, { d: 1, u: 'km/100 km²' }) +
    metricExplain('road_dens'));

  var sentences = [];
  var densTop = rk[0], densBot = rk[rk.length - 1];
  sentences.push(t('أعلى كثافة طرق في ' + densTop.label + ' (' + fmt(densTop.v, 1) + ' كم/100 كم²) وأقلها في ' + densBot.label +
    ' (' + fmt(densBot.v, 1) + ')، أي فرق ' + fmt(densTop.v / (densBot.v || 1), 1) + ' ضعفاً.',
    'The highest road density is ' + densTop.label + ' (' + fmt(densTop.v, 1) + ' km/100 km²) and the lowest is ' + densBot.label +
    ' (' + fmt(densBot.v, 1) + '), a factor of ' + fmt(densTop.v / (densBot.v || 1), 1) + '.'));
  var noSurf = 100 - natSum('surf_cov') / 27;
  sentences.push(t('نوع سطح الطريق مكتوب على ' + pc(mean(GOVS.map(function (g) { return MET.surf_cov.f(g); })), 1) +
    ' فقط من الطرق في المتوسط، فسؤال «كام كيلومتر مرصوف في مصر» مالوش جواب من الخريطة وحدها.',
    'A surface type is recorded for only ' + pc(mean(GOVS.map(function (g) { return MET.surf_cov.f(g); })), 1) +
    ' of roads on average, so "how many kilometres of Egypt are paved" has no answer from the map alone.'));
  sentences.push(t('المباني المرسومة ' + fmt(bld, 0) + ' مبنى بمساحة سطح كلية ' + fmt(tot(function (g) { return g.bld.area; }), 1) +
    ' كم²؛ الأرض الزراعية المرسومة ' + fmt(farm, 0) + ' كم² أي ' + fmt(farm / (built || 1), 1) + ' ضعف الأرض المبنية المرسومة.',
    fmt(bld, 0) + ' buildings are drawn with a total footprint of ' + fmt(tot(function (g) { return g.bld.area; }), 1) +
    ' km²; drawn farmland is ' + fmt(farm, 0) + ' km², or ' + fmt(farm / (built || 1), 1) + ' times the drawn built-up land.'));
  sentences.push(t('استخدام الأرض مغطى على ' + pc(luArea / area * 100, 1) + ' من مساحة مصر فقط، والباقي أرض بدون تصنيف مرسوم — مش أرض فاضية.',
    'Land use covers only ' + pc(luArea / area * 100, 1) + ' of Egypt\'s area; the rest is land with no drawn classification, not empty land.'));
  v += card(t('أربع جمل محسوبة من الأرقام', 'Four sentences computed from the numbers'),
    t('كل رقم فيها محسوب من نفس اللقطة، والجمل نفسها بتتغير لو البيانات اتغيرت.', 'Every number is computed from the same snapshot; the sentences change with the data.'),
    '<ul class="small" style="margin:0;padding-inline-start:18px">' + sentences.map(function (s) { return '<li style="margin-bottom:6px">' + s + '</li>'; }).join('') + '</ul>',
    explainHtml({ what: ['أربع جمل مستخرجة آلياً من الأرقام المحسوبة، مش مكتوبة باليد.',
                          'Four sentences derived automatically from the computed numbers, not written by hand.'],
      ana: ['زي ملخص في أول تقرير: بيقول أهم حاجة قبل التفاصيل.',
            'Like the summary at the top of a report: the main point before the detail.'],
      why: ['عشان تعرف أهم حاجة في ثانية، وتقدر تنزل للتحليلات المرقمة لو عايز التفاصيل.'] },
      t('كل جملة مبنية من قيم محسوبة في نفس الصفحة.', 'Each sentence is built from values computed on this page.')));

  var rows = GOVS.map(function (g) { return { label: gname(g), v: MET.bld_dens.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
  v += card(t('كل المحافظات: جدول التغطية', 'All governorates: coverage table'),
    t('27 صفاً، كل صف محافظة، والفراغ معناه صفر أو غير محسوب.', '27 rows, one per governorate; a blank means zero or not computed.'),
    '<div class="tw"><table id="tblAll"><thead><tr><th>' + t('المحافظة', 'Governorate') + '</th><th class="num">' + t('مساحة', 'Area') + ' km²</th>' +
    '<th class="num">' + t('طرق', 'Roads') + ' km</th><th class="num">' + t('كثافة', 'Density') + '</th><th class="num">' + t('مباني', 'Buildings') + '</th>' +
    '<th class="num">' + t('خدمات', 'POIs') + '</th><th class="num">' + t('زراعة', 'Farmland') + ' km²</th><th class="num">' + t('تغطية استخدام الأرض', 'Land-use cover') + '</th></tr></thead><tbody>' +
    GOVS.map(function (g) {
      return '<tr><td>' + esc(gname(g)) + '</td><td class="num">' + fmt(g.area, 0) + '</td><td class="num">' + fmt(g.roads.km, 0) + '</td>' +
        '<td class="num">' + fmt(MET.road_dens.f(g), 1) + '</td><td class="num">' + fmt(g.bld.count, 0) + '</td>' +
        '<td class="num">' + fmt(poiMain(g), 0) + '</td><td class="num">' + fmt(luT(g, 'farmland'), 0) + '</td>' +
        '<td class="num">' + pc(MET.lu_cov.f(g), 1) + '</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<p class="tbl-note">' + t('كل الأرقام من لقطة 2026-12-26، محسوبة على حدود المحافظات من نفس المستخرج.', 'All numbers from the 2026-12-26 snapshot, computed on boundaries from the same extract.') + '</p>' +
    '<div class="rowline" style="margin-top:10px"><button class="btn" id="csvAll" type="button">' + t('تنزيل CSV', 'Download CSV') + '</button></div>',
    explainHtml({ what: ['جدول بكل محافظة وستة أرقام أساسية: المساحة، طول الطرق، كثافتها، المباني، نقاط الخدمات، الزراعة، وتغطية استخدام الأرض.',
                          'A table of every governorate with six basic numbers: area, road length, its density, buildings, service points, farmland and land-use coverage.'],
      ana: ['زي كشف حساب لكل محافظة: كل عمود رقم بيتقارن بسهولة.',
            'Like a statement per governorate: each column is a number that compares easily.'],
      why: ['بيخليك تشوف الفروق في صف واحد بدل ما تفتح كل تحليل لوحده.'] },
      t('محسوب من المستخرج مباشرة: كل صف هو مجموع ما وقع داخل مضلع المحافظة.', 'Computed from the extract directly: each row sums what falls inside that governorate polygon.')));
  return v;
}
function kpi(v, k, note) {
  return '<div class="kpi"><div class="v">' + v + '</div><div class="k">' + k + '</div>' + (note ? '<div class="note">' + note + '</div>' : '') + '</div>';
}

function renderSpatial() {
  var m = MET[ST.mapMetric];
  var v = '<h2 class="sec">' + t('الخريطة والعرض المكاني', 'Map and spatial view') + '</h2>';
  v += '<p class="lead">' + t('لون كل محافظة من مقياس تختاره، واضغط على أي محافظة تشوف أرقامها كلها.',
    'Colour every governorate by a measure you choose, and click any governorate to see all its numbers.') + '</p>';
  v += card(t('مقياس الخريطة', 'Map measure'),
    t('اختر المقياس اللي بتتلون بيه الخريطة.', 'Choose the measure the map colours by.'),
    '<div class="controls"><label class="ctl"><span>' + t('المقياس', 'Measure') + '</span><select id="mapMet">' +
    SELKEYS.map(function (k) { return '<option value="' + k + '"' + (k === ST.mapMetric ? ' selected' : '') + '>' + esc(mname(k)) + ' (' + MET[k].u + ')</option>'; }).join('') +
    '</select></label></div><div id="mapBox">' + svgMap(ST.mapMetric, ST.sel) + '</div>' + metricExplain(ST.mapMetric));
  var g = BY[ST.sel];
  var det = '';
  if (g) {
    var keys = SELKEYS;
    det = '<div class="grid g3">' + keys.map(function (k) {
      return '<div class="fig"><span class="fl">' + esc(mname(k)) + '</span><span class="fv">' + fmt(MET[k].f(g), MET[k].d) + '<small>' + MET[k].u + '</small></span></div>';
    }).join('') + '</div>';
  }
  v += card(t('أرقام المحافظة المختارة: ', 'Selected governorate: ') + (g ? esc(gname(g)) : ''),
    t('اضغط على أي محافظة في الخريطة فوق لتغيير هذا الجدول.', 'Click any governorate on the map above to change this table.'),
    det + explainHtml({ what: ['كل المقاييس المتاحة في التطبيق لنفس المحافظة في مكان واحد.',
                                'Every measure the app offers for the same governorate in one place.'],
      ana: ['زي بطاقة تعريف لمحافظة: كل الأرقام اللي تخصها في كارت واحد.',
            'Like an identity card for a governorate: all its numbers in one card.'],
      why: ['عشان تشوف المحافظة كوحدة واحدة، مش رقم واحد في كل مرة.'] },
      t('نفس الأرقام اللي بترسم عليها الخريطة والتحليلات.', 'The same numbers the map and the analyses use.')));

  var pts = GOVS.map(function (gg) {
    return { x: MET.road_dens.f(gg), y: MET.bld_dens.f(gg), label: gname(gg), color: gg.n === ST.sel ? '#a9551a' : PAL[0] };
  });
  var rho = spearman(GOVS.map(function (gg) { return MET.road_dens.f(gg); }), GOVS.map(function (gg) { return MET.bld_dens.f(gg); }));
  v += card(t('كثافة الطرق أمام كثافة المباني', 'Road density against building density'),
    t('كل نقطة محافظة. معامل سبيرمان للرتب = ' + fmt(rho, 2) + '.', 'Each dot is a governorate. Spearman rank correlation = ' + fmt(rho, 2) + '.'),
    svgScatter(pts, { xlab: t('كثافة الطرق (كم/100 كم²)', 'Road density (km/100 km²)'), ylab: t('كثافة المباني (مبنى/كم²)', 'Building density (per km²)'), dx: 1, dy: 2 }) +
    explainHtml({ what: ['علاقة بين كثافة الطرق المرسومة وكثافة المباني المرسومة في نفس المحافظة. الرقم من −1 لـ +1: +1 معناها الترتيب متطابق.',
                          'The relation between drawn road density and drawn building density in the same governorate. The value runs from −1 to +1; +1 means identical ordering.'],
      ana: ['زي ما تقارن طول الشوارع بعدد البيوت في كل حي: لو الحي اللي شوارعه أكتر بيوته أكتر، العلاقة قوية.',
            'Like comparing street length with house count in each district: if districts with more streets have more houses, the relation is strong.'],
      why: ['العلاقة القوية معناها إن الرسم بيتقدم في الاتنين مع بعض؛ العلاقة الضعيفة معناها إن فيه محافظات اترسمت طرقها بدون مبانيها.'] },
      t('محسوب من أرقام نفس اللقطة، والارتباط وصف للترتيب مش إثبات سبب.', 'Computed from the same snapshot; correlation describes ordering, it does not prove cause.')));
  return v;
}

function renderCompare() {
  var m = MET[ST.cmpMetric];
  var v = '<h2 class="sec">' + t('مقارنة المحافظات', 'Governorate comparison') + '</h2>';
  v += '<p class="lead">' + t('اختر مقياساً ومحافظات، وشوف الفرق بينهم بنفس الوحدة.',
    'Pick a measure and governorates, and see the gap between them in the same unit.') + '</p>';
  v += card(t('المقارنة', 'Comparison'),
    t('المحافظات المختارة فقط، والقيمة الأخيرة في الجدول هي الفرق عن الوسيط.',
      'Only the selected governorates; the last column is the gap to the median.'),
    '<div class="controls"><label class="ctl"><span>' + t('المقياس', 'Measure') + '</span><select id="cmpMet">' +
    SELKEYS.map(function (k) { return '<option value="' + k + '"' + (k === ST.cmpMetric ? ' selected' : '') + '>' + esc(mname(k)) + ' (' + MET[k].u + ')</option>'; }).join('') +
    '</select></label></div>' +
    '<div class="chips" id="cmpChips">' + GOVS.map(function (g) {
      return '<button type="button" class="chip" data-g="' + esc(g.n) + '" aria-pressed="' + (ST.cmp.indexOf(g.n) >= 0) + '">' + esc(gname(g)) + '</button>';
    }).join('') + '</div>' +
    '<div id="cmpBox">' + cmpBody() + '</div>' + metricExplain(ST.cmpMetric));
  return v;
}
function cmpBody() {
  var m = MET[ST.cmpMetric];
  var sel = GOVS.filter(function (g) { return ST.cmp.indexOf(g.n) >= 0; });
  if (!sel.length) return '<p class="muted">' + t('اختر محافظة واحدة على الأقل.', 'Select at least one governorate.') + '</p>';
  var items = sel.map(function (g, i) { return { label: gname(g), v: m.f(g) || 0, color: PAL[i % PAL.length] }; }).sort(function (a, b) { return b.v - a.v; });
  var vals = items.map(function (x) { return x.v; });
  var mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), md = med(vals);
  var rows = '<div class="tw"><table><thead><tr><th>' + t('المحافظة', 'Governorate') + '</th><th class="num">' + esc(mname(ST.cmpMetric)) + '</th>' +
    '<th class="num">' + t('الفرق عن الأعلى', 'Gap to highest') + '</th><th class="num">' + t('النسبة من الأعلى', 'Share of highest') + '</th><th class="num">' + t('الفرق عن الوسيط', 'Gap to median') + '</th></tr></thead><tbody>' +
    items.map(function (x) {
      return '<tr><td>' + esc(x.label) + '</td><td class="num">' + fmt(x.v, m.d) + ' ' + m.u + '</td><td class="num">' + fmt(x.v - mx, m.d) + '</td>' +
        '<td class="num">' + pc(mx ? x.v / mx * 100 : 0, 1) + '</td><td class="num">' + sgn(x.v - md, m.d) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  var extra = '';
  if (ST.cmp.length >= 2 && ST.cmp.length <= 4) {
    var keys = ['residential', 'service', 'unclassified', 'track', 'footway', 'primary', 'trunk', 'motorway'];
    extra = '<div style="margin-top:14px"><span class="lbl">' + t('تركيب الشبكة (نسبة كل نوع من الطرق)', 'Network mix (share of each road class)') + '</span>' +
      svgStack(sel.map(function (g) { var parts = {}; keys.forEach(function (k) { parts[k] = g.roads.cls[k] ? g.roads.cls[k][1] : 0; }); return { label: gname(g), parts: parts }; }), keys, { d: 1 }) +
      explainHtml({ what: ['نسبة كل نوع طريق من إجمالي طول شبكة المحافظة.',
                            'Each road class as a share of that governorate\'s total network length.'],
        ana: ['زي ما تقول نص شوارع الحي سكني وربع تجاري: النسب بتبين شكل الشبكة.',
              'Like saying half a district\'s streets are residential and a quarter commercial: the shares show the network\'s shape.'],
        why: ['محافظة شبكتها كلها طرق سكنية مختلفة عن محافظة نصها طرق سفر، حتى لو الطول الكلي واحد.'] },
        t('محسوب من طول كل نوع طريق داخل المحافظة.', 'Computed from the length of each road class inside the governorate.'));
  }
  return svgHBar(items, { d: m.d, u: m.u, aria: mname(ST.cmpMetric) }) + rows + extra;
}

/* ---------- simulation ---------- */
var SIM = { rate: 4, years: 10, target: 60, bldRate: 3, poiTarget: 20, costPerKm: 6 };
function renderSim() {
  var v = '<h2 class="sec">' + t('المحاكاة', 'Simulation') + '</h2>';
  v += '<p class="lead">' + t('كل محاكاة بتستخدم أرقام حقيقية من اللقطة + معدل تختاره أنت. الناتج إسقاط، مش رقم منقول من المصدر.',
    'Each simulation uses real numbers from the snapshot plus a rate you choose. The result is a projection, not a figure from the source.') + '</p>';
  v += simRoad() + simCatch() + simBld() + simPoi() + simFarm();
  return v;
}
function simCard(id, title, cap, controls, out, formula, assumption, conclusion, chart) {
  return '<section class="card" id="' + id + '"><h3>' + title + '</h3><p class="cap">' + cap + '</p>' +
    '<div class="controls">' + controls + '</div><div class="simout" id="' + id + 'Out">' + out + '</div>' +
    (chart ? '<div style="margin:8px 0">' + chart + '</div>' : '') +
    '<span class="lbl">' + t('المعادلة', 'Formula') + '</span><div class="fx">' + esc(formula) + '</div>' +
    '<span class="lbl">' + t('الافتراض', 'Assumption') + '</span><div class="as">' + assumption + '</div>' +
    '<span class="lbl">' + t('الخلاصة', 'Conclusion') + '</span><div class="cn">' + conclusion + '</div>' +
    explainHtml({ what: ['محاكاة بمعدل تختاره أنت على رقم حقيقي من اللقطة: الناتج بيقول «لو استمر كده»، مش تنبؤ.',
                          'A simulation at a rate you choose applied to a real snapshot number: the result says "if this continues", not a forecast.'],
      ana: ['زي ما تقول لو مشيت بنفس السرعة كام ساعة، هتوصل فين: حساب بسيط على سرعة افتراضية.',
            'Like saying where you arrive if you keep the same speed for so many hours: simple arithmetic on an assumed rate.'],
      why: ['بيخليك تشوف حجم التغيير المطلوب بالأرقام بدل الإحساس، وتقدر تجرب معدلات مختلفة بنفسك.'] },
      t('الرقم الأساسي من اللقطة، والمعدل مدخل منك، والمعادلة ظاهرة تحت.', 'The base number comes from the snapshot, the rate is your input, and the formula is shown below.'));
}
function simRoad() {
  var km = natSum('road_km');
  var rate = SIM.rate / 100, yrs = SIM.years;
  var proj = km * Math.pow(1 + rate, yrs);
  var pts = []; for (var y = 0; y <= yrs; y++) pts.push([2026 + y, km * Math.pow(1 + rate, y)]);
  var out = '<div class="fig"><span class="fl">' + t('طول الشبكة الآن', 'Network now') + '</span><span class="fv">' + fmt(km, 0) + '<small>km</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('بعد ' + yrs + ' سنة', 'After ' + yrs + ' years') + '</span><span class="fv">' + fmt(proj, 0) + '<small>km</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('الزيادة', 'Added') + '</span><span class="fv">' + fmt(proj - km, 0) + '<small>km</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('تكلفة افتراضية', 'Assumed cost') + '</span><span class="fv">' + fmt((proj - km) * SIM.costPerKm, 0) + '<small>' + t('مليون', 'million') + '</small></span></div>';
  return simCard('simRoad', t('نمو شبكة الطرق', 'Road network growth'),
    t('لو زاد طول الشبكة بمعدل ثابت كل سنة، هيبقى كام بعد عدد سنين تختاره؟', 'If network length grows at a fixed rate each year, how long is it after the years you choose?'),
    '<label class="ctl"><span>' + t('معدل سنوي %', 'Annual rate %') + '</span><input type="number" id="simRate" min="0" max="30" step="0.5" value="' + SIM.rate + '"></label>' +
    '<label class="ctl"><span>' + t('عدد السنين', 'Years') + '</span><input type="number" id="simYears" min="1" max="40" step="1" value="' + SIM.years + '"></label>' +
    '<label class="ctl"><span>' + t('تكلفة الكيلومتر (مليون)', 'Cost per km (million)') + '</span><input type="number" id="simCost" min="0" max="200" step="1" value="' + SIM.costPerKm + '"></label>',
    out,
    'L(t) = L0 × (1 + r)^t\n= ' + fmt(km, 0) + ' × (1 + ' + fmt(rate, 3) + ')^' + yrs + ' = ' + fmt(proj, 0) + ' km\nadded = ' + fmt(proj, 0) + ' − ' + fmt(km, 0) + ' = ' + fmt(proj - km, 0) + ' km',
    t('المعدل افتراض منك، مش مستخرج من البيانات: اللقطة فيها سنة واحدة فمفيش معدل نمو محسوب. التكلفة للكيلومتر افتراض تاني منك، مش من المصدر.',
      'The rate is your assumption, not measured: the snapshot is one year, so no growth rate can be computed. The cost per kilometre is a second assumption of yours, not from the source.'),
    t('بمعدل ' + fmt(SIM.rate, 1) + '% سنوياً تزيد الشبكة ' + fmt(proj - km, 0) + ' كم في ' + yrs + ' سنة، أي ' +
      pc((proj - km) / km * 100, 1) + ' من طولها الحالي. لو الرقم ده كبير، فالسؤال الحقيقي مش «هيGROW ولا لأ» بل «مين هيرسمه».',
      'At ' + fmt(SIM.rate, 1) + '% a year the network adds ' + fmt(proj - km, 0) + ' km in ' + yrs + ' years, ' +
      pc((proj - km) / km * 100, 1) + ' of its current length. If that is large, the real question is not whether it grows but who maps it.'),
    svgLine([{ label: t('الشبكة', 'Network'), pts: pts, color: PAL[1] }], { xlab: t('سنة', 'year'), dy: 0 }));
}
function simCatch() {
  var md = med(GOVS.map(function (g) { return MET.road_dens.f(g); }));
  var need = GOVS.map(function (g) { var d = MET.road_dens.f(g); return { g: g, gap: Math.max(0, (md - d) * g.area / 100) }; })
    .filter(function (x) { return x.gap > 0; }).sort(function (a, b) { return b.gap - a.gap; });
  var totalGap = need.reduce(function (s, x) { return s + x.gap; }, 0);
  var out = '<div class="fig"><span class="fl">' + t('وسيط كثافة الطرق', 'Median road density') + '</span><span class="fv">' + fmt(md, 1) + '<small>km/100 km²</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('محافظات تحت الوسيط', 'Governorates below median') + '</span><span class="fv">' + need.length + '</span></div>' +
    '<div class="fig"><span class="fl">' + t('كم مطلوب للوصول للوسيط', 'km needed to reach median') + '</span><span class="fv">' + fmt(totalGap, 0) + '<small>km</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('أكبر احتياج', 'Largest need') + '</span><span class="fv">' + (need[0] ? esc(gname(need[0].g)) : '—') + '</span><span class="fn">' + (need[0] ? fmt(need[0].gap, 0) + ' km' : '') + '</span></div>';
  return simCard('simCatch', t('اللحاق بوسيط كثافة الطرق', 'Catching up with median road density'),
    t('لو كل محافظة تحت الوسيط وصلت لكثافة الوسيط، كام كيلومتر زيادة مطلوب؟', 'If every governorate below the median reached the median density, how many extra kilometres would that take?'),
    '', out,
    'need(g) = max(0, median_density − density(g)) × area(g) / 100\nΣ need = ' + fmt(totalGap, 0) + ' km',
    t('بيفترض إن الطرق هتتوزع على مساحة المحافظة كلها بنفس الكثافة، وإن الوسيط هدف منطقي — ده اختيار تحليلي مش توصية.',
      'It assumes roads spread evenly over the whole governorate and that the median is a sensible target: an analytical choice, not a recommendation.'),
    t('الفجوة الكلية ' + fmt(totalGap, 0) + ' كم، منها ' + (need[0] ? fmt(need[0].gap, 0) + ' كم في ' + gname(need[0].g) + ' وحده' : '—') +
      '. الرقم ده بيوضح إن الفجوة مش في عدد الطرق بس، لأن نص المحافظات مساحتها صحراء شبه فاضية.',
      'The total gap is ' + fmt(totalGap, 0) + ' km, of which ' + (need[0] ? fmt(need[0].gap, 0) + ' km in ' + gname(need[0].g) + ' alone' : '—') +
      '. This shows the gap is not only about road counts, since half the governorates are mostly empty desert.'));
}
function simBld() {
  var b = natSum('bld'), area = tot(function (g) { return g.bld.area; });
  var rate = SIM.bldRate / 100, yrs = SIM.years;
  var proj = b * Math.pow(1 + rate, yrs);
  var avg = area * 1e6 / b;
  var land = (proj - b) * avg / 1e6;
  var out = '<div class="fig"><span class="fl">' + t('المباني الآن', 'Buildings now') + '</span><span class="fv">' + fmt(b, 0) + '</span></div>' +
    '<div class="fig"><span class="fl">' + t('بعد ' + yrs + ' سنة', 'After ' + yrs + ' years') + '</span><span class="fv">' + fmt(proj, 0) + '</span></div>' +
    '<div class="fig"><span class="fl">' + t('متوسط البصمة', 'Average footprint') + '</span><span class="fv">' + fmt(avg, 0) + '<small>m²</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('أرض إضافية', 'Extra land') + '</span><span class="fv">' + fmt(land, 1) + '<small>km²</small></span></div>';
  return simCard('simBld', t('نمو المباني والأرض اللي بتاخدها', 'Building growth and the land it takes'),
    t('لو زاد عدد المباني بمعدل تختاره، كام متر مربع أرض جديدة هيتغطى؟', 'If the building count grows at a rate you choose, how much new ground gets covered?'),
    '<label class="ctl"><span>' + t('معدل سنوي %', 'Annual rate %') + '</span><input type="number" id="simBldRate" min="0" max="20" step="0.5" value="' + SIM.bldRate + '"></label>' +
    '<label class="ctl"><span>' + t('عدد السنين', 'Years') + '</span><input type="number" id="simBldYears" min="1" max="40" step="1" value="' + SIM.years + '"></label>',
    out,
    'B(t) = B0 × (1 + r)^t = ' + fmt(b, 0) + ' × (1 + ' + fmt(rate, 3) + ')^' + yrs + ' = ' + fmt(proj, 0) + '\nland = (B(t) − B0) × average_footprint = ' + fmt(proj - b, 0) + ' × ' + fmt(avg, 0) + ' m² = ' + fmt(land, 1) + ' km²',
    t('بيفترض إن متوسط البصمة ثابت وإن كل مبنى جديد بياخد أرض جديدة — مش بيحسب الأدوار المتعددة ولا الهدم والإحلال.',
      'It assumes the average footprint stays fixed and each new building takes new ground: it ignores multi-storey construction and replacement.'),
    t('الأرض الإضافية ' + fmt(land, 1) + ' كم² تساوي ' + pc(land / (tot(function (g) { return g.area; }) / 100), 2) +
      ' من مساحة مصر. صغيرة كنسبة، لكنها أكبر من الأرض المبنية المرسومة كلها (' + fmt(tot(function (g) { return BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0); }), 0) + ' كم²) لو المعدل استمر.',
      'The extra ' + fmt(land, 1) + ' km² is ' + pc(land / (tot(function (g) { return g.area; }) / 100), 2) +
      ' of Egypt\'s area: small as a share, yet larger than all drawn built-up land (' + fmt(tot(function (g) { return BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0); }), 0) + ' km²) if the rate continues.'));
}
function simPoi() {
  var per = GOVS.map(function (g) { return { g: g, v: MET.poi_dens.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
  var target = SIM.poiTarget;
  var need = GOVS.map(function (g) { var d = MET.poi_dens.f(g); return { g: g, add: Math.max(0, (target - d) * g.area / 100) }; })
    .filter(function (x) { return x.add > 0; }).sort(function (a, b) { return b.add - a.add; });
  var total = need.reduce(function (s, x) { return s + x.add; }, 0);
  var out = '<div class="fig"><span class="fl">' + t('أعلى كثافة خدمات', 'Highest service density') + '</span><span class="fv">' + fmt(per[0].v, 1) + '<small>per 100 km²</small></span><span class="fn">' + esc(gname(per[0].g)) + '</span></div>' +
    '<div class="fig"><span class="fl">' + t('الهدف', 'Target') + '</span><span class="fv">' + fmt(target, 1) + '<small>per 100 km²</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('نقاط مطلوبة', 'Points needed') + '</span><span class="fv">' + fmt(total, 0) + '</span></div>' +
    '<div class="fig"><span class="fl">' + t('أكبر احتياج', 'Largest need') + '</span><span class="fv">' + (need[0] ? esc(gname(need[0].g)) : '—') + '</span><span class="fn">' + (need[0] ? fmt(need[0].add, 0) + ' ' + t('نقطة', 'points') : '') + '</span></div>';
  return simCard('simPoi', t('الوصول لكثافة خدمات مستهدفة', 'Reaching a target service density'),
    t('لو حبيت كل محافظة توصل لكثافة خدمات معينة، كام نقطة جديدة محتاجة؟', 'If every governorate reached a chosen service density, how many new points would be needed?'),
    '<label class="ctl"><span>' + t('الهدف (نقطة/100 كم²)', 'Target (points/100 km²)') + '</span><input type="number" id="simPoiT" min="0" max="500" step="1" value="' + target + '"></label>',
    out,
    'need(g) = max(0, target − density(g)) × area(g) / 100\nΣ need = ' + fmt(total, 0) + ' ' + t('نقطة', 'points'),
    t('بيفترض إن الخدمات هتتوزع على مساحة المحافظة بالتساوي — في الواقع بتتركز في المدن، فالرقم ده حد أعلى للاحتياج.',
      'It assumes services spread evenly over the area; in reality they cluster in towns, so this is an upper bound on the need.'),
    t('الاحتياج الكلي ' + fmt(total, 0) + ' نقطة لوصول كل محافظة لكثافة ' + fmt(target, 1) + '. أكبر احتياج في المحافظات الصحراوية الكبيرة، وده بيوضح إن الكثافة لكل كم² مقياس قاسي على محافظة مساحتها 400 ألف كم².',
      'The total need is ' + fmt(total, 0) + ' points for every governorate to reach ' + fmt(target, 1) + ' density. The largest needs sit in the big desert governorates, which shows how harsh a per-km² density is for a governorate of 400,000 km².'));
}
function simFarm() {
  var best = GOVS.slice().sort(function (a, b) { return MET.farm_pct.f(b) - MET.farm_pct.f(a); })[0];
  var bestPct = MET.farm_pct.f(best);
  var natPct = tot(function (g) { return luT(g, 'farmland'); }) / tot(function (g) { return g.area; }) * 100;
  var out = '<div class="fig"><span class="fl">' + t('أعلى نسبة زراعة', 'Highest farmland share') + '</span><span class="fv">' + pc(bestPct, 1) + '</span><span class="fn">' + esc(gname(best)) + '</span></div>' +
    '<div class="fig"><span class="fl">' + t('النسبة الوطنية', 'National share') + '</span><span class="fv">' + pc(natPct, 2) + '</span></div>' +
    '<div class="fig"><span class="fl">' + t('فرق النسبة', 'Gap in share') + '</span><span class="fv">' + fmt(bestPct - natPct, 1) + '<small>pp</small></span></div>' +
    '<div class="fig"><span class="fl">' + t('لو مصر كلها زي ' + gname(best), 'If all Egypt matched ' + gname(best)) + '</span><span class="fv">' + fmt(bestPct / 100 * tot(function (g) { return g.area; }), 0) + '<small>km²</small></span></div>';
  return simCard('simFarm', t('حد الزراعة المرسومة', 'Limit of drawn farmland'),
    t('أعلى نسبة زراعة مرسومة في محافظة، مقابل النسبة الوطنية، ولو طبقت على مصر كلها.', 'The highest drawn farmland share in a governorate against the national share, and what it would mean applied to all Egypt.'),
    '', out,
    'share(g) = farmland(g) / area(g)\nnational = Σ farmland / Σ area = ' + fmt(natPct, 2) + '%\nif all = best_share × Σ area = ' + fmt(bestPct / 100 * tot(function (g) { return g.area; }), 0) + ' km²',
    t('ده مش سيناريو واقعي: بيستخدم أعلى نسبة مرسومة كسقف لبيان إن التغطية هي اللي بتحدد الرقم، مش الزراعة.',
      'This is not a realistic scenario: it uses the highest drawn share as a ceiling to show that coverage, not farming, sets the number.'),
    t('أعلى نسبة زراعة مرسومة ' + pc(bestPct, 1) + ' في ' + gname(best) + '، والنسبة الوطنية ' + pc(natPct, 2) +
      '. الفرق الكبير ده معناه إن الأرض الزراعية الحقيقية مش مرسومة في معظم المحافظات، والرقم الوطني بيقلّل الزراعة مش بيوصفها.',
      'The highest drawn farmland share is ' + pc(bestPct, 1) + ' in ' + gname(best) + ', against ' + pc(natPct, 2) +
      ' nationally. That gap means real farmland is not mapped in most governorates, so the national figure understates farming rather than describing it.'));
}
