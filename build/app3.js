/* ============================================================================
   Part 3: analyses screen, sources screen, boot, self-test
   ========================================================================== */
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); return id; }
function ana(o) { o.n = ANAS.length + 1; ANAS.push(o); return o; }
function secName(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en); return ''; }

function renderAna() {
  var v = '<h2 class="sec">' + t('التحليلات المرقّمة', 'Numbered analyses') + '</h2>';
  v += '<p class="lead">' + t('كل تحليل بيحسب أرقامه من نفس اللقطة، بيعرض المعادلة بالأرقام الحقيقية، الافتراض، والخلاصة المستخرجة من الأرقام.',
    'Every analysis computes its figures from the same snapshot and shows the formula with real numbers, the assumption, and a conclusion drawn from the figures.') + '</p>';
  v += '<div class="secnav">' + SECS.map(function (s) { return '<a href="#sec-' + s.id + '">' + t(s.ar, s.en) + '</a>'; }).join('') + '</div>';
  SECS.forEach(function (s) {
    var list = ANAS.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    v += '<h3 class="sechdr" id="sec-' + s.id + '">' + t(s.ar, s.en) + '<span class="n">' + list.length + ' ' + t('تحليلاً', 'analyses') + '</span></h3>';
    list.forEach(function (a) {
      var out;
      try { out = a.run(); } catch (e) { out = { figs: [[t('خطأ في الحساب', 'Computation error'), '—', '', String(e && e.message || e)]], f: '', as: '', cn: '' }; }
      v += '<section class="ana-card" id="ana-' + a.n + '" data-ana="' + a.n + '">' +
        '<div class="ana-head"><span class="ana-n">' + a.n + '</span><h4 class="ana-t">' + t(a.t[0], a.t[1]) + '</h4></div>' +
        '<p class="ana-s">' + t(a.s[0], a.s[1]) + '</p>' +
        figsHtml(out.figs || []) +
        (out.f ? '<span class="lbl">' + t('المعادلة بالأرقام', 'Formula with real numbers') + '</span><div class="fx">' + esc(out.f) + '</div>' : '') +
        (out.as ? '<span class="lbl">' + t('الافتراض', 'Assumption') + '</span><div class="as">' + out.as + '</div>' : '') +
        (out.cn ? '<span class="lbl">' + t('الخلاصة', 'Conclusion') + '</span><div class="cn">' + out.cn + '</div>' : '') +
        explainHtml({ what: [a.ex.what[0], a.ex.what[1]], ana: [a.ex.ana[0], a.ex.ana[1]], why: [a.ex.why[0], a.ex.why[1]] },
          t(a.ex.where ? a.ex.where[0] : 'من نفس اللقطة داخل الملف.', a.ex.where ? a.ex.where[1] : 'From the same snapshot inside the file.')) +
        '</section>';
    });
  });
  v += '<p class="muted small">' + t('عدد التحليلات الكلي: ' + ANAS.length, 'Total analyses: ' + ANAS.length) + '</p>';
  return v;
}

function renderSources() {
  var M = DATA.meta;
  var v = '<h2 class="sec">' + t('المصادر والمنهج', 'Sources and method') + '</h2>';
  v += card(t('المصدر', 'Source'),
    t('مستخرج OpenStreetMap لمصر من Geofabrik، بصيغتين: PBF (اللي اتبنى منه التطبيق) وحزمة shapefiles (اتستخدمت في التحقق المستقل).',
      'The OpenStreetMap extract for Egypt from Geofabrik, in two formats: PBF (what this app was built from) and the shapefile package (used for the independent check).'),
    '<div class="tw"><table><tbody>' +
    row2(t('الملف', 'File'), 'egypt-latest.osm.pbf') +
    row2(t('الرابط', 'URL'), '<span dir="ltr">' + esc(M.pbf_url) + '</span>') +
    row2(t('الحجم', 'Size'), fmt(M.pbf_bytes, 0) + ' bytes (' + fmt(M.pbf_bytes / 1048576, 1) + ' MiB)') +
    row2('MD5', '<span dir="ltr">' + esc(M.pbf_md5) + '</span>') +
    row2(t('تاريخ إنشاء الملف', 'File generated'), '<span dir="ltr">' + esc(M.pbf_generated) + '</span>') +
    row2(t('البيانات محدّثة حتى', 'OSM data up to'), '<span dir="ltr">' + esc(M.osm_data_upto) + '</span> (' + t('تسلسل التحديثات', 'replication sequence') + ' ' + fmt(M.osm_seq, 0) + ')') +
    row2(t('حزمة shapefiles', 'Shapefile package'), '<span dir="ltr">' + esc(M.shp_url) + '</span> — ' + fmt(M.shp_bytes, 0) + ' bytes, ' + esc(M.shp_generated)) +
    row2(t('تاريخ اللقطة', 'Snapshot date'), esc(M.snapshot_date)) +
    row2(t('الترخيص', 'Licence'), '<b>ODbL 1.0</b> — ' + t('قاعدة بيانات مفتوحة: النسبة لمؤلفي OpenStreetMap إلزامية، والمشاركة بالمثل إلزامية، وقاعدة البيانات المشتقة تفضل تحت نفس الترخيص.',
      'Open Database Licence 1.0: attribution to OpenStreetMap contributors is required, share-alike applies, and a derived database stays under the same licence.')) +
    row2(t('حقوق النشر', 'Copyright'), '© OpenStreetMap contributors — ' + t('كل الأرقام في التطبيق محسوبة من بياناتهم.', 'every figure in this app is computed from their data.')) +
    '</tbody></table></div>' +
    '<p class="tbl-note">' + t('المستخرج ده مافيهوش أسماء المستخدمين ولا تواريخ التعديل ولا أرقام التغييرات: Geofabrik بيشيلهم من الملفات العامة لحماية خصوصية المساهمين.',
      'This extract carries no user names, edit timestamps or changeset numbers: Geofabrik removes them from public files to protect contributor privacy.') + '</p>',
    explainHtml({ what: ['المصدر بالضبط: ملف، رابط، حجم، بصمة، تاريخ، وترخيص.',
                          'The source exactly: file, URL, size, checksum, date and licence.'],
      ana: ['زي رقم الشاسيه في العربية: بيثبت إن اللي عندك هو نفسه اللي في المصدر.',
            'Like a chassis number: it proves what you have is what the source published.'],
      why: ['عشان أي رقم في التطبيق تقدر ترجع للملف اللي اتولد منه وتتأكد بنفسك.'] },
      t('الرابط والبصمة والحجم من سيرفر Geofabrik نفسه، والبيانات حتى 2026-12-25T21:21:35Z.', 'URL, checksum and size from Geofabrik\'s own server; data up to 2026-12-25T21:21:35Z.')));

  var c = M.counts;
  v += card(t('حجم المستخرج', 'What the extract holds'),
    t('أعداد الكائنات في الملف، وهي الأساس اللي كل حاجة اتحسبت منه.', 'Object counts in the file, the base everything else is computed from.'),
    '<div class="grid g4">' + kpi(fmt(21546568, 0), t('نقطة', 'nodes')) + kpi(fmt(2436937, 0), t('طريق/شكل خطي', 'ways')) +
    kpi(fmt(6912, 0), t('علاقة (حدود وغيرها)', 'relations')) + kpi(fmt(c.ways_tagged || 0, 0), t('طريق عليه وسوم', 'tagged ways')) +
    kpi(fmt(c.ways_named || 0, 0), t('طريق باسم', 'named ways')) + kpi(fmt(c.ways_named_ar || 0, 0), t('طريق باسم عربي', 'ways with Arabic name')) +
    kpi(fmt(2897873, 0), t('نقطة عليها وسم', 'tagged nodes')) + kpi(fmt(231860, 0), t('نقطة خدمة', 'service nodes')) + '</div>' +
    explainHtml({ what: ['عدد النقاط والخطوط والعلاقات في الملف، وعدد اللي منها عليه وسوم أو اسم.',
                          'How many nodes, ways and relations the file holds, and how many carry tags or names.'],
      ana: ['زي عدد الصفحات في كتاب: بيقول حجم الشغل اللي اتعمل.',
            'Like the page count of a book: it says how much work went in.'],
      why: ['لأن التغطية مش موزعة بالتساوي: عدد كبير من النقاط مش معناه تفاصيل في كل حاجة.'] },
      t('محسوب بعدّ مباشر لكل كائن في ملف PBF.', 'Counted directly over every object in the PBF file.')));

  v += card(t('المنهج', 'Method'),
    t('كل خطوة في الحساب مكتوبة هنا بالتفصيل، عشان أي رقم تقدر تعيده.', 'Every computation step is written here so any figure can be reproduced.'),
    '<ol class="small" style="margin:0;padding-inline-start:18px;line-height:1.85">' +
    '<li>' + t('حدود المحافظات: 27 علاقة إدارية (admin_level=4) من نفس المستخرج، اتجمعت من طرق الحدود بتاعتها واتحولت لمضلعات، ومساحتها بمعادلة كروية.',
      'Governorate boundaries: 27 administrative relations (admin_level=4) from the same extract, assembled from their boundary ways into polygons, with a spherical area formula.') + '</li>' +
    '<li>' + t('كل شكل (طريق، مبنى، أرض) بيتنسب لمحافظة واحدة: النقطة اللي في نصه لو وقعت جوه المضلع. الشكل اللي بيعبر الحدود بيتحسب بالكامل في محافظة واحدة.',
      'Every feature (road, building, land) is assigned to one governorate by whether its midpoint falls inside the polygon. A feature crossing a border counts wholly in one governorate.') + '</li>' +
    '<li>' + t('مساحات استخدام الأرض والمسطحات الطبيعية محسوبة بقص المضلع على حدود المحافظة (تقاطع هندسي)، مش بنقطة المنتصف: المضلعات الكبيرة اللي بتعدي الحدود بتتوزع على المحافظات. الجزء اللي بره حدود مصر (' + fmt(DATA.unassigned.lu_km2 || 0, 0) + ' كم² استخدام أرض و' + fmt(DATA.unassigned.nat_km2 || 0, 0) + ' كم² طبيعي) مستبعد ومعلن هنا.',
      'Land-use and natural areas are computed by clipping each polygon to the governorate boundary (geometric intersection), not by midpoint: large polygons crossing borders are split across governorates. The part outside Egypt\'s borders (' + fmt(DATA.unassigned.lu_km2 || 0, 0) + ' km² of land use and ' + fmt(DATA.unassigned.nat_km2 || 0, 0) + ' km² of natural land) is excluded and declared here.') + '</li>' +
    '<li>' + t('الطول: كل خط بيتقسم لقطاعات بين نقطة ونقطة، وكل قطاع بمعادلة haversine على نصف قطر 6,371,008.8 متر، وبعدين بيتجمع.',
      'Length: each way is split into segments between consecutive nodes, each measured with the haversine formula on a 6,371,008.8 m radius, then summed.') + '</li>' +
    '<li>' + t('الأطوال (طرق، سكة، ترع) بتتنسب بنقطة المنتصف، فالطريق اللي بيعبر حدود محافظتين بيتحسب بالكامل في واحدة.',
      'Lengths (roads, rail, canals) are assigned by midpoint, so a road crossing a border counts wholly in one governorate.') + '</li>' +
    '<li>' + t('المساحة: معادلة مساحة كروية على حدود المضلع، بخصم الفتحات الداخلية.',
      'Area: a spherical area formula over the polygon ring, subtracting inner holes.') + '</li>' +
    '<li>' + t('الطريق اللي مرسوم كمسارين (اتجاهين) بيتحسب مرتين، لأن كل مسار way منفصل. يعني طول الشبكة أقرب لمجموع المسارات منه لطول الطريق الواحد.',
      'A dual carriageway drawn as two ways counts twice, because each direction is a separate way. Network length is therefore closer to the sum of carriageways than to route length.') + '</li>' +
    '<li>' + t('التقاطعات: النقاط المشتركة بين 3 طرق أو أكتر، محسوبة من مراجع النقاط، ومتنسبة لمحافظة بنفس طريقة النقطة الوسطى.',
      'Junctions: nodes shared by three or more ways, counted from node references and assigned with the same midpoint rule.') + '</li>' +
    '<li>' + t('الفراغ بيفضل فراغ: مفيش أي ملء أو استيفاء أو تعويض لأي رقم ناقص.',
      'A gap stays a gap: nothing is filled, imputed or patched.') + '</li>' +
    '</ol>' +
    explainHtml({ what: ['الخطوات اللي اتحسبت بيها الأرقام، بالترتيب، عشان تقدر تعيدها.',
                          'The steps the figures were computed with, in order, so they can be reproduced.'],
      ana: ['زي وصفة طبخ مكتوبة بالمقادير: أي حد يقدر يعمل نفس الطبق.',
            'Like a written recipe with quantities: anyone can cook the same dish.'],
      why: ['الرقم من غير طريقة حساب رقم مش قابل للنقاش؛ الطريقة هي اللي بتخليه قابل للتحقق.'] },
      t('مكتوبة من نفس السكربتات اللي بنت اللقطة.', 'Written from the same scripts that built the snapshot.')));

  v += card(t('الحدود والفراغات المعروفة', 'Known limits and gaps'),
    t('حاجات المصدر مش بيقولها، ومكتوبة صريحة بدل ما تتخفي.', 'What the source does not say, stated plainly instead of hidden.'),
    '<ul class="small" style="margin:0;padding-inline-start:18px;line-height:1.85">' +
    '<li>' + t('مفيش سلسلة زمنية: لقطة واحدة بتاريخ 2026-12-26. أي كلام عن «زيادة» أو «نمو» في التطبيق هو محاكاة بمعدل تختاره، مش قياس.',
      'No time series: one snapshot dated 2026-12-26. Any talk of growth in this app is a simulation at a rate you choose, not a measurement.') + '</li>' +
    '<li>' + t('الركّز على الرسم مش على الواقع: محافظة ممكن يكون فيها طرق أكتر من اللي مرسوم. الأرقام بتقيس اللي اتكتب في الخريطة.',
      'These numbers measure the mapping, not the ground: a governorate may have more roads than are drawn.') + '</li>' +
    '<li>' + t('الأراضي الزراعية مغطاة على ' + pc(tot(function (g) { return luT(g, 'farmland'); }) / tot(function (g) { return g.area; }) * 100, 1) + ' من مساحة مصر فقط، فمفيش رقم وطني للزراعة من المصدر ده.',
      'Farmland polygons cover only ' + pc(tot(function (g) { return luT(g, 'farmland'); }) / tot(function (g) { return g.area; }) * 100, 1) + ' of Egypt\'s area, so this source gives no national farmland figure.') + '</li>' +
    '<li>' + t('عدد سكان المحافظات مش موجود: اللي موجود هو وسم population على ' + sum(GOVS.map(function (g) { return g.popn; })) + ' مكان فقط، وده مش سكان المحافظة.',
      'Governorate populations are absent: what exists is a population tag on only ' + sum(GOVS.map(function (g) { return g.popn; })) + ' places, which is not the governorate population.') + '</li>' +
    '<li>' + t('نوع سطح الطريق مكتوب على نسبة صغيرة من الطرق، فنسبة الطرق المرصوفة في مصر مش معروفة من المصدر.',
      'Road surface is recorded for a small share of roads, so the paved share of Egypt is unknown from this source.') + '</li>' +
    '<li>' + t('الدين مش موجود في وسم دور العبادة، فمفيش تفريق بين مسجد وكنيسة من غير رجوع لوسوم تانية مش موثوقة.',
      'Religion is not in the place-of-worship tag, so mosques and churches cannot be separated reliably.') + '</li>' +
    '<li>' + t('مساحات المحافظات من حدود OSM مش من أرقام إدارية رسمية؛ مجموعها 1,072,890 كم² ومجموع مضلع مصر نفسه نفس الرقم، وفيه فرق عن المساحات المنشورة رسمياً.',
      'Governorate areas come from OSM boundaries, not official administrative figures; they sum to 1,072,890 km², equal to the OSM country polygon, and differ from published official areas.') + '</li>' +
    '</ul>',
    explainHtml({ what: ['قائمة الحاجات اللي المصدر مش بيقولها، والفرق بين «الرقم» و«الواقع».',
                          'The list of things the source does not say, and the gap between a number and reality.'],
      ana: ['زي ما تقول «الخريطة دي مرسومة لحد هنا»: بتعرف حدود المعرفة قبل ما تبني عليها.',
            'Like saying "this map is drawn only up to here": you know the edge of the knowledge before relying on it.'],
      why: ['القرار الغلط غالباً مش من رقم غلط، لكن من رقم صح اتفسر غلط. القايمة دي بتمنع ده.'] },
      t('كل بند مبني على فحص نفس المستخرج.', 'Every item rests on checking the same extract.')));

  v += card(t('تنزيل البيانات المحسوبة', 'Download the computed data'),
    t('كل الأرقام اللي التطبيق بيرسمها، محافظة بمحافظة، في ملف CSV واحد.', 'Every number the app draws, governorate by governorate, in one CSV file.'),
    '<div class="rowline"><button class="btn primary" type="button" id="csvAll2">' + t('تنزيل CSV (كل المقاييس)', 'Download CSV (all measures)') + '</button>' +
    '<button class="btn" type="button" id="csvCities">' + t('تنزيل CSV (الأماكن المأهولة)', 'Download CSV (settlements)') + '</button></div>' +
    explainHtml({ what: ['ملف CSV فيه صف لكل محافظة وعمود لكل مقياس.',
                          'A CSV with one row per governorate and one column per measure.'],
      ana: ['زي ما تنزّل الجدول كله لإكسل وتشتغل عليه بنفسك.',
            'Like exporting the whole table to Excel and working on it yourself.'],
      why: ['عشان تقدر تتحقق من أي رقم أو تعيد استخدامه خارج التطبيق.'] },
      t('نفس القيم المعروضة، بترميز UTF-8 مع BOM عشان العربي يفتح صح في إكسل.', 'The same displayed values, UTF-8 with BOM so Arabic opens correctly in Excel.')));
  return v;
}
function row2(a, b) { return '<tr><th style="width:190px">' + a + '</th><td>' + b + '</td></tr>'; }

/* ---------- navigation ---------- */
function go(id) {
  SCR = id;
  renderTabs();
  var v = document.getElementById('view');
  if (id === 'overview') v.innerHTML = renderOverview();
  else if (id === 'spatial') v.innerHTML = renderSpatial();
  else if (id === 'compare') v.innerHTML = renderCompare();
  else if (id === 'sim') v.innerHTML = renderSim();
  else if (id === 'ana') v.innerHTML = renderAna();
  else v.innerHTML = renderSources();
  bindScreen();
  window.scrollTo(0, 0);
}

function bindScreen() {
  var v = document.getElementById('view');
  bindTip(v);
  var mm = document.getElementById('mapMet');
  if (mm) mm.addEventListener('change', function () { ST.mapMetric = mm.value; go('spatial'); });
  var cm = document.getElementById('cmpMet');
  if (cm) cm.addEventListener('change', function () { ST.cmpMetric = cm.value; go('compare'); });
  v.querySelectorAll('svg.map path.gov').forEach(function (p) {
    p.addEventListener('click', function () {
      ST.sel = p.getAttribute('data-g');
      go(SCR);
    });
  });
  var cc = document.getElementById('cmpChips');
  if (cc) cc.querySelectorAll('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.getAttribute('data-g'), i = ST.cmp.indexOf(n);
      if (i >= 0) ST.cmp.splice(i, 1); else ST.cmp.push(n);
      go('compare');
    });
  });
  var ca = document.getElementById('csvAll');
  if (ca) ca.addEventListener('click', function () { download('osm-egypt-governorates.csv', govTableCSV(SELKEYS)); toast(t('تم تنزيل الملف', 'File downloaded')); });
  var ca2 = document.getElementById('csvAll2');
  if (ca2) ca2.addEventListener('click', function () { download('osm-egypt-all-measures.csv', govTableCSV(MKEYS)); toast(t('تم تنزيل الملف', 'File downloaded')); });
  var ccity = document.getElementById('csvCities');
  if (ccity) ccity.addEventListener('click', function () {
    var rows = [[t('الاسم', 'Name'), t('النوع', 'Type'), t('السكان المكتوب', 'Tagged population'), 'lat', 'lon', t('المحافظة', 'Governorate')]];
    DATA.cities.forEach(function (c) { rows.push([c.n, c.t, c.p || '', c.lat, c.lon, c.g || '']); });
    download('osm-egypt-settlements.csv', toCSV(rows)); toast(t('تم تنزيل الملف', 'File downloaded'));
  });
  var ids = ['simRate', 'simYears', 'simCost', 'simBldRate', 'simBldYears', 'simPoiT'];
  ids.forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', function () {
      var n = parseFloat(el.value);
      if (!isFinite(n)) return;
      if (id === 'simRate') SIM.rate = n;
      else if (id === 'simYears') SIM.years = Math.max(1, Math.round(n));
      else if (id === 'simCost') SIM.costPerKm = n;
      else if (id === 'simBldRate') SIM.bldRate = n;
      else if (id === 'simBldYears') SIM.years = Math.max(1, Math.round(n));
      else if (id === 'simPoiT') SIM.poiTarget = n;
      go('sim');
    });
  });
}

function toast(msg) {
  var el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('on');
  setTimeout(function () { el.classList.remove('on'); }, 1600);
}

/* ---------- language ---------- */
function setLang(l) {
  LANG = l;
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.getElementById('appTitle').textContent = l === 'ar' ? 'خرائط الشارع المفتوحة — مصر' : 'OpenStreetMap — Egypt';
  document.getElementById('appSub').textContent = l === 'ar'
    ? 'لقطة Geofabrik بتاريخ 2026-12-26 · تحليل ومحاكاة أوفلاين'
    : 'Geofabrik snapshot dated 2026-12-26 · offline analysis and simulation';
  document.getElementById('lblDefault').textContent = l === 'ar' ? 'اللغة الافتراضية' : 'Default language';
  document.querySelectorAll('#langSeg button').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l));
  });
  document.getElementById('foot').innerHTML = l === 'ar'
    ? '© مؤلفو OpenStreetMap — البيانات تحت ترخيص ODbL 1.0. كل الأرقام محسوبة من مستخرج Geofabrik لمصر بتاريخ 2026-12-26، والتطبيق يعمل بدون إنترنت.'
    : '© OpenStreetMap contributors — data under the ODbL 1.0. Every figure is computed from the Geofabrik Egypt extract dated 2026-12-26; the app runs fully offline.';
  go(SCR);
}

/* ---------- self-test ---------- */
window.__selftest = function () {
  var rep = { errors: [], screens: [], analyses: 0, badAna: [], noExplain: [], langs: [] };
  var origErr = window.onerror;
  window.onerror = function (m, s, l, c, e) { rep.errors.push(String(m)); return false; };
  function run(lang) {
    setLang(lang);
    rep.langs.push(lang);
    TABS.forEach(function (tb) {
      try {
        go(tb.id);
        var view = document.getElementById('view');
        var cards = view.querySelectorAll('.card,.ana-card').length;
        if (!view.innerHTML.length) rep.errors.push('empty screen ' + tb.id);
        rep.screens.push(lang + ':' + tb.id + ':' + cards);
        view.querySelectorAll('select').forEach(function (s) {
          var opts = s.querySelectorAll('option');
          if (opts.length > 1) { s.selectedIndex = opts.length - 1; s.dispatchEvent(new Event('change')); }
        });
        view.querySelectorAll('.chip').forEach(function (c) { c.click(); });
        var paths = view.querySelectorAll('svg.map path.gov');
        if (paths.length) { paths[0].dispatchEvent(new MouseEvent('click', { bubbles: true })); }
        view.querySelectorAll('.card').forEach(function (c) {
          if (!c.querySelector('details.explain')) rep.noExplain.push(lang + ':' + tb.id + ':' + (c.querySelector('h3') ? c.querySelector('h3').textContent.slice(0, 40) : '?'));
        });
      } catch (e) { rep.errors.push('screen ' + tb.id + ' ' + lang + ': ' + (e && e.message || e)); }
    });
  }
  run('ar'); run('en');
  ANAS.forEach(function (a) {
    rep.analyses++;
    try {
      var o = a.run();
      if (!o || !o.figs || !o.figs.length) rep.badAna.push(a.n + ':no figs');
      if (!o.cn || o.cn.length < 20) rep.badAna.push(a.n + ':no conclusion');
      if (!o.f) rep.badAna.push(a.n + ':no formula');
      if (!a.ex || !a.ex.what || !a.ex.ana || !a.ex.why) rep.badAna.push(a.n + ':no explanation');
    } catch (e) { rep.badAna.push(a.n + ':' + (e && e.message || e)); }
  });
  window.onerror = origErr;
  rep.ok = rep.errors.length === 0 && rep.badAna.length === 0 && rep.noExplain.length === 0;
  rep.counts = { analyses: ANAS.length, sections: SECS.length, metrics: MKEYS.length };
  return rep;
};

/* ---------- boot ---------- */
(function boot() {
  var saved = null;
  try { saved = localStorage.getItem('osm_eg_default_lang'); } catch (e) { }
  var dl = document.getElementById('defLang');
  dl.value = saved || 'ar';
  dl.addEventListener('change', function () {
    try { localStorage.setItem('osm_eg_default_lang', dl.value); } catch (e) { }
    setLang(dl.value);
  });
  document.querySelectorAll('#langSeg button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
  });
  setLang(saved || 'ar');
})();
