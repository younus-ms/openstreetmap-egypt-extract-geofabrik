/* ============================================================================
   OpenStreetMap Egypt extract — offline analysis app
   Part 1: language, data access, metric registry, helpers
   ========================================================================== */
'use strict';
var DATA = window.DATA;
var LANG = 'ar';
var ANAS = [], SECS = [];
var SCR = 'overview';

function t(ar, en) { return LANG === 'ar' ? ar : en; }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function fmt(v, d) {
  if (v === null || v === undefined || (typeof v === 'number' && !isFinite(v))) return '—';
  d = (d === undefined) ? 0 : d;
  var s = Number(v).toFixed(d);
  var p = s.split('.');
  p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return p.join('.');
}
function sgn(v, d) { return (v > 0 ? '+' : '') + fmt(v, d === undefined ? 1 : d); }
function pc(v, d) { return fmt(v, d === undefined ? 1 : d) + '%'; }
function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
function med(a) { if (!a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); var m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
function mean(a) { return a.length ? sum(a) / a.length : null; }
function ranks(a) { var idx = a.map(function (v, i) { return [v, i]; }).sort(function (x, y) { return x[0] - y[0]; }); var r = new Array(a.length); for (var i = 0; i < idx.length; i++) r[idx[i][1]] = i + 1; return r; }
function spearman(x, y) {
  var rx = ranks(x), ry = ranks(y), n = x.length, d2 = 0;
  for (var i = 0; i < n; i++) d2 += (rx[i] - ry[i]) * (rx[i] - ry[i]);
  return 1 - (6 * d2) / (n * (n * n - 1));
}
function hhi(shares) { var s = 0; for (var i = 0; i < shares.length; i++) s += shares[i] * shares[i]; return s; }
function q(arr, p) { var b = arr.slice().sort(function (x, y) { return x - y; }); if (!b.length) return null; var i = (b.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return b[lo] + (b[hi] - b[lo]) * (i - lo); }

/* ---------- governorates ---------- */
var GOVS = DATA.govs.slice();
var BY = {};
GOVS.forEach(function (g) { BY[g.n] = g; });
function gname(g) { return LANG === 'ar' ? g.ar : g.n; }
function gnameN(n) { return BY[n] ? gname(BY[n]) : n; }
function clsSum(g, keys) { var s = 0; keys.forEach(function (k) { if (g.roads.cls[k]) s += g.roads.cls[k][1]; }); return s; }
function luT(g, k) { return (g.lu.type[k] ? g.lu.type[k][1] : 0); }
function natT(g, k) { return (g.nat.type[k] ? g.nat.type[k][1] : 0); }
function poiN(g, cat, val) { return (g.poi[cat] && g.poi[cat][val]) ? g.poi[cat][val] : 0; }
function poiCat(g, cat) { var s = 0, o = g.poi[cat] || {}; for (var k in o) s += o[k]; return s; }
var POI_MAIN = ['amenity', 'shop', 'tourism', 'office', 'healthcare', 'leisure', 'historic', 'craft', 'emergency'];
function poiMain(g) { var s = 0; POI_MAIN.forEach(function (c) { s += poiCat(g, c); }); return s; }
var MAJOR = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary'];
var LOCAL = ['residential', 'service', 'unclassified', 'living_street', 'pedestrian'];
var BUILT = ['residential', 'commercial', 'industrial', 'construction', 'retail'];

/* ---------- metric registry ----------
   each: n[ar,en], u unit, d decimals, hib higher-is-better, f(gov), ex{what,ana,why}[ar,en], src[ar,en]
   sel:true  -> offered in map / compare selectors (has full explanation)  */
var MET = {}, MKEYS = [], SELKEYS = [];
function defm(key, ar, en, unit, d, hib, f, ex, src, sel) {
  MET[key] = { key: key, ar: ar, en: en, u: unit, d: d, hib: hib, f: f, ex: ex, src: src, sel: !!sel };
  MKEYS.push(key); if (sel) SELKEYS.push(key);
}
function mname(k) { var m = MET[k]; return LANG === 'ar' ? m.ar : m.en; }

defm('area', 'مساحة المحافظة', 'Governorate area', 'km²', 0, null, function (g) { return g.area; },
  { what: ['مساحة المحافظة كما ترسمها حدودها في نفس مستخرج الخرائط، مش مساحة إدارية رسمية.',
            'The area inside the governorate boundary as drawn in this same map extract, not an official administrative area.'],
    ana: ['زي ما تحسب مساحة قطعة أرض من حدودها على الخريطة: الشكل هو المصدر، مش ورقة الحي.',
          'Like measuring a plot from its boundary on a map: the shape is the source, not the registry office.'],
    why: ['كل كثافة (لكل كيلومتر مربع) بتتقسم على الرقم ده، فلو المساحة اتغيرت الأرقام كلها بتتغير.',
          'Every density per square kilometre divides by this number, so a different area changes every density.'] },
  ['محسوبة من مضلع حدود المحافظة داخل المستخرج، بمعادلة مساحة كروية (نصف قطر 6,371,008.8 م).',
   'Computed from the governorate boundary polygon in the extract with a spherical area formula (radius 6,371,008.8 m).'], true);

defm('road_km', 'طول شبكة الطرق', 'Road network length', 'km', 0, null, function (g) { return g.roads.km; },
  { what: ['مجموع أطوال كل الطرق المرسومة في المحافظة، بكل أنواعها: من الطريق الدائري للرصيف والممر.',
            'The summed length of every road drawn in the governorate, from motorways down to footways and paths.'],
    ana: ['زي ما تفك بكرة خيط وتقيس طوله: كل جزء مرسوم بيتقاس لوحده وبعدين بيتجمع.',
          'Like unwinding a ball of string and measuring it: every drawn segment is measured and the pieces are added.'],
    why: ['الرقم بيقيس كثافة الرسم على الخريطة، مش بالضرورة كثافة الطرق الحقيقية على الأرض.',
          'It measures how densely the map is drawn, which is not necessarily how many roads exist on the ground.'] },
  ['كل طريق (way) بيتقسم لخطوط بين نقطة ونقطة، وكل خط بيتحسب بمعادلة المسافة الكروية (haversine)، وبعدين بيتجمع.',
   'Each OSM way is split into segments between consecutive nodes, each segment measured with the haversine distance, then summed.'], true);

defm('road_dens', 'كثافة الطرق', 'Road density', 'km/100 km²', 1, true, function (g) { return g.roads.km / (g.area / 100); },
  { what: ['كل كيلومتر من الطرق المرسومة مقابل كل 100 كيلومتر مربع من مساحة المحافظة.',
            'Kilometres of drawn road for every 100 square kilometres of governorate area.'],
    ana: ['زي ما تقول عندك كام متر سور في كل فدان: بيقارن المحافظات مهما اختلف حجمها.',
          'Like metres of fence per acre: it compares governorates of very different sizes.'],
    why: ['بيفصل بين محافظة كبيرة فاضية ومحافظة صغيرة مليانة، وده اللي الأرقام المطلقة بتخبيه.',
          'It separates a large empty governorate from a small dense one, which raw totals hide.'] },
  ['طول الشبكة مقسوم على مساحة المحافظة ÷ 100.', 'Network length divided by area, scaled to 100 km².'], true);

defm('major_km', 'الطرق الرئيسية', 'Main roads', 'km', 0, null, function (g) { return clsSum(g, MAJOR); },
  { what: ['طول الطرق من نوع motorway و trunk و primary و secondary و tertiary مع وصلاتهم.',
            'Length of motorway, trunk, primary, secondary and tertiary roads, including their link roads.'],
    ana: ['زي الشرايين في الجسم: قليل منها بيشيل أغلب الحركة.',
          'Like arteries: a small share of the network carries most of the movement.'],
    why: ['الطرق الرئيسية هي اللي بتربط المحافظات ببعض، وكثافتها بتقول حاجة مختلفة عن كثافة الشوارع المحلية.',
          'Main roads connect governorates; their density says something different from local street density.'] },
  ['مجمّعة من تصنيف highway في نفس المستخرج، مع تحويل كل وصلة (link) إلى تصنيف طريقها الأصلي.',
   'Summed from the highway classification in the extract, with each link road folded into its parent class.'], true);

defm('local_km', 'الشوارع المحلية', 'Local streets', 'km', 0, null, function (g) { return clsSum(g, LOCAL); },
  { what: ['طول الشوارع المحلية: residential و service و unclassified و living_street و pedestrian.',
            'Length of local streets: residential, service, unclassified, living_street and pedestrian.'],
    ana: ['زي الشعب الصغيرة في شبكة مياه: هي اللي بتوصل لكل بيت.',
          'Like the small branches of a water network: they reach every house.'],
    why: ['الشبكة المحلية هي اللي بتتحسن بالرسم اليدوي من مساهمين، فطولها مؤشر على تغطية الرسم مش على التخطيط.',
          'The local network grows mostly through hand mapping by volunteers, so its length tracks mapping coverage more than planning.'] },
  ['مجمّعة من تصنيف highway في نفس المستخرج.', 'Summed from the highway classification in the extract.'], true);

defm('track_km', 'الطرق الترابية والممرات', 'Tracks', 'km', 0, null, function (g) { return g.roads.cls.track ? g.roads.cls.track[1] : 0; },
  { what: ['طول الطرق من نوع track: طرق ترابية أو زراعية مش مرصوفة عادة.',
            'Length of ways classified as track: usually unpaved farm or desert tracks.'],
    ana: ['زي الدروب الترابية بين الحقول: مش طرق بالمعنى الرسمي، لكنها بتوصل بين حاجات حقيقية.',
          'Like dirt paths between fields: not roads in the official sense, but they connect real places.'],
    why: ['كثرة التراك في محافظة بتقول إن الرسم فيها بيركز على المسارات الزراعية والصحراوية.',
          'A high track share says the mapping in that governorate focuses on farm and desert tracks.'] },
  ['من تصنيف highway=track في نفس المستخرج.', 'From highway=track in the extract.'], true);

defm('path_km', 'الأرصفة والممرات', 'Footways and paths', 'km', 0, null, function (g) {
  return (g.roads.cls.footway ? g.roads.cls.footway[1] : 0) + (g.roads.cls.path ? g.roads.cls.path[1] : 0) + (g.roads.cls.steps ? g.roads.cls.steps[1] : 0);
},
  { what: ['طول الأرصفة والممرات والسلالم المرسومة: footway و path و steps.',
            'Length of drawn footways, paths and steps.'],
    ana: ['زي ما تعدى ممرات المشاة في حي: مفيش عربيات، لكن فيه ناس بتمشي.',
          'Like counting pedestrian passages in a neighbourhood: no cars, but people walk there.'],
    why: ['ده الجزء اللي بيقول إن الرسم في المحافظة بيغطي المشي مش بس السواقة.',
          'This is the part that shows mapping covers walking, not only driving.'] },
  ['من تصنيف highway=footway/path/steps في نفس المستخرج.', 'From highway=footway/path/steps in the extract.'], true);

defm('road_unnamed', 'طرق بدون اسم', 'Unnamed roads', '%', 1, false, function (g) { return g.roads.count ? g.roads.unnamed / g.roads.count * 100 : 0; },
  { what: ['نسبة الطرق اللي مالهاش اسم ولا رقم طريق (name أو ref) في بيانات الخريطة.',
            'Share of road ways with neither a name nor a road reference (name or ref) in the map data.'],
    ana: ['زي شارع في المدينة من غير لافتة: موجود، بس محدش يعرف يوصفه.',
          'Like a city street with no sign: it exists, but nobody can describe it.'],
    why: ['الطرق اللي بدون اسم بتصعّب التوجيه والبحث، ونسبتها العالية بتقول إن الرسم ناقص مش إن الطرق ناقصة.',
          'Unnamed roads make routing and searching harder; a high share says the mapping is incomplete, not that roads are missing.'] },
  ['عدد الطرق بدون name و ref مقسوم على عدد الطرق في المحافظة.', 'Ways with no name and no ref, divided by all road ways in the governorate.'], true);

defm('bld', 'عدد المباني', 'Buildings', 'building', 0, null, function (g) { return g.bld.count; },
  { what: ['عدد المباني المرسومة كمضلعات (ways) في المحافظة، سواء مبنى سكني أو صناعي أو أي نوع تاني.',
            'Count of buildings drawn as polygons in the governorate, of any type.'],
    ana: ['زي ما تعد البيوت من فوق في صورة جوية: كل شكل مسقوف بيتحسب واحد.',
          'Like counting roofs in an aerial photo: every roofed shape counts once.'],
    why: ['ده أوضح مقياس لتغطية الرسم العمراني، ومنه بتتحسب كثافة المباني ومتوسط مساحة البيت.',
          'It is the clearest measure of built-area mapping and the base for building density and average footprint.'] },
  ['عدد الـ ways اللي عليها وسم building=* في نفس المستخرج.', 'Count of ways tagged building=* in the extract.'], true);

defm('bld_dens', 'كثافة المباني', 'Building density', 'per km²', 2, true, function (g) { return g.bld.count / g.area; },
  { what: ['عدد المباني المرسومة في كل كيلومتر مربع من مساحة المحافظة.',
            'Drawn buildings per square kilometre of governorate area.'],
    ana: ['زي ما تحسب كام بيت في كل كيلومتر مربع من حي: الرقم بيبان أكتر في المناطق المبنية.',
          'Like counting houses per square kilometre of a district: the number shows up in built-up areas.'],
    why: ['بيميز المحافظات اللي الرسم فيها مركّز على المدن عن اللي فيها صحراء واسعة.',
          'It separates governorates whose mapping concentrates on towns from those with wide desert.'] },
  ['عدد المباني مقسوم على مساحة المحافظة.', 'Buildings divided by governorate area.'], true);

defm('bld_area', 'مساحة المباني', 'Building footprint', 'km²', 2, null, function (g) { return g.bld.area; },
  { what: ['مجموع مساحة أسطح المباني المرسومة (البصمة على الأرض) في المحافظة.',
            'Summed footprint area of the drawn buildings in the governorate.'],
    ana: ['زي ما تحط ورقة تحت كل بيت وتجمع مساحات الورق: ده اللي الأرض بتشيله فعلاً.',
          'Like putting a sheet under every house and adding the sheets: this is what the ground carries.'],
    why: ['بصمة المبنى مع عدد المباني بتقول كثافة العمران، ومع متوسط المساحة بتقول نوع البناء.',
          'Footprint with building count gives urban density; with the average it says what kind of building it is.'] },
  ['مساحة كل مضلع مبنى بمعادلة مساحة كروية، ومجموعها في المحافظة.', 'Spherical area of each building polygon, summed per governorate.'], true);

defm('bld_avg', 'متوسط مساحة المبنى', 'Average footprint', 'm²', 0, null, function (g) { return g.bld.count ? g.bld.area * 1e6 / g.bld.count : 0; },
  { what: ['مساحة المبنى الواحد في المتوسط = إجمالي مساحة الأسطح ÷ عدد المباني المرسومة.',
            'Footprint per building on average: total footprint divided by the number of drawn buildings.'],
    ana: ['زي ما تقسم مساحة الفصل على عدد الطلبة: بيطلع نصيب الطالب الواحد.',
          'Like dividing a classroom floor by the number of students: you get the share of one.'],
    why: ['المتوسط العالي في محافظة صحراوية غالباً مش قصور، لكن مزارع أو منشآت كبيرة مرسومة كمبنى.',
          'A high average in a desert governorate is usually not palaces but farms or large facilities drawn as buildings.'] },
  ['إجمالي مساحة الأسطح ÷ عدد المباني.', 'Total footprint ÷ building count.'], true);

defm('bld_typed', 'مباني بنوع محدد', 'Buildings with a type', '%', 1, true, function (g) { return g.bld.count ? (g.bld.count - (g.bld.type.yes ? g.bld.type.yes[0] : 0)) / g.bld.count * 100 : 0; },
  { what: ['نسبة المباني اللي نوعها مكتوب (سكني، تجاري، مدرسة…) بدل ما تكون building=yes بس.',
            'Share of buildings whose type is recorded (residential, commercial, school…) rather than just building=yes.'],
    ana: ['زي ملف موظف فيه خانة الوظيفة فاضية: الاسم موجود والوظيفة لأ.',
          'Like an employee file with the job field left blank: the name is there, the job is not.'],
    why: ['كل تحليل بيفرّق بين أنواع المباني بيبقى محدود بنسبة المباني اللي نوعها معروف.',
          'Any analysis that separates building types is limited by the share whose type is known.'] },
  ['نسبة المباني اللي وسم building مش يساوي yes.', 'Share of buildings whose building tag is not yes.'], true);

defm('bld_lv', 'مباني بعدد أدوار', 'Buildings with floors', '%', 1, true, function (g) { return g.bld.count ? g.bld.lv / g.bld.count * 100 : 0; },
  { what: ['نسبة المباني اللي فيها عدد الأدوار (building:levels) مكتوب.',
            'Share of buildings that record the number of floors (building:levels).'],
    ana: ['زي عمارة من غير بيان أدوار: تعرف إنها عمارة، ومش تعرف تسكن كام دور.',
          'Like a block of flats with no floor count: you know it is a block, not how many floors it holds.'],
    why: ['من غير عدد الأدوار مفيش طريقة تحسب مساحة البناء الكلية، فالمساحة البنائية الكلية تفضل مجهولة.',
          'Without floor counts total floor area cannot be computed, so total built space stays unknown.'] },
  ['نسبة المباني اللي عليها building:levels.', 'Share of buildings with a building:levels tag.'], true);

defm('bld_named', 'مباني باسم', 'Named buildings', '%', 1, null, function (g) { return g.bld.count ? g.bld.named / g.bld.count * 100 : 0; },
  { what: ['نسبة المباني اللي ليها اسم في البيانات.',
            'Share of buildings that carry a name in the data.'],
    ana: ['زي ما تدور على مبنى بالاسم في حي: لو الاسم مش مكتوب، لازم توصفه بالعنوان.',
          'Like looking for a building by name: with no name recorded you must describe it by address.'],
    why: ['الأسماء هي اللي بتخلي الخريطة مفيدة للبشر، مش بس للرسم.',
          'Names are what make a map useful to people, not only to geometry.'] },
  ['نسبة المباني اللي عليها name.', 'Share of buildings with a name tag.'], true);

defm('lu_cov', 'تغطية استخدام الأرض', 'Land-use coverage', '%', 1, null, function (g) { return g.area ? g.lu.area / g.area * 100 : 0; },
  { what: ['نسبة مساحة المحافظة اللي مغطاة بمضلع استخدام أرض (landuse) مرسوم.',
            'Share of the governorate area covered by a drawn land-use polygon.'],
    ana: ['زي خريطة حدائق في مدينة: المساحات اللي اتحددت نوعها هي اللي بتتحسب، والباقي فاضي.',
          'Like a garden map: only the areas whose type was drawn count, the rest stays blank.'],
    why: ['كل تحليل عن الزراعة أو العمران محدود بالتغطية دي: النسبة المنخفضة معناها إن الأرقام بتوصف جزء صغير من الأرض.',
          'Any farmland or built-area analysis is limited by this coverage: a low share means the numbers describe a small part of the land.'] },
  ['مساحة كل مضلعات landuse في المحافظة ÷ مساحة المحافظة.', 'Area of all landuse polygons ÷ governorate area.'], true);

defm('farm_km2', 'الأراضي الزراعية', 'Farmland', 'km²', 1, null, function (g) { return luT(g, 'farmland'); },
  { what: ['مساحة المضلعات الموسومة landuse=farmland، يعني الأرض اللي مرسومة كزراعة.',
            'Area of polygons tagged landuse=farmland: land drawn as farmland.'],
    ana: ['زي ما تلوّن الحقول على خريطة: الملوّن هو اللي اتزرع، والباقي مش معروف.',
          'Like colouring fields on a map: what is coloured is what was farmed, the rest is unknown.'],
    why: ['مقارنة الزراعة بالعمران محتاجة الرقمين من نفس المصدر، وده الرقم اللي بيوصف الزراعة هنا.',
          'Comparing farmland with built-up land needs both numbers from one source; this is the farmland one.'] },
  ['مجموع مساحة مضلعات landuse=farmland في المحافظة.', 'Summed area of landuse=farmland polygons.'], true);

defm('farm_pct', 'نسبة الزراعة من المساحة', 'Farmland share', '%', 1, null, function (g) { return g.area ? luT(g, 'farmland') / g.area * 100 : 0; },
  { what: ['مساحة الأراضي الزراعية المرسومة كنسبة من مساحة المحافظة كلها.',
            'Drawn farmland as a share of the whole governorate area.'],
    ana: ['زي ما تقول نص الأرض زراعة ونص سكن: النسبة بتوصف شكل المحافظة بسرعة.',
          'Like saying half the land is farmed and half built: the share describes the shape of the governorate at a glance.'],
    why: ['بيفرق بين محافظة دلتا زراعية ومحافظة صحراوية حتى لو الاتنين بنفس المساحة.',
          'It separates a Delta farming governorate from a desert one even when both have the same area.'] },
  ['مساحة farmland ÷ مساحة المحافظة.', 'Farmland area ÷ governorate area.'], true);

defm('built_km2', 'الأرض المبنية', 'Built-up land', 'km²', 1, null, function (g) {
  return BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0);
},
  { what: ['مساحة المضلعات المرسومة كسكني أو تجاري أو صناعي أو إنشاءات أو تجزئة تجارية.',
            'Area drawn as residential, commercial, industrial, construction or retail land use.'],
    ana: ['زي ما تحدد الأحياء السكنية والمصانع على خريطة: ده اللي المدينة بتشغله.',
          'Like marking residential districts and factories on a map: this is what the city occupies.'],
    why: ['بيتحسب منه نصيب الفرد من الأرض المبنية ومنه مقارنة العمران بالزراعة.',
          'It feeds built-up share and the built-versus-farm comparison.'] },
  ['مجموع مساحة landuse=residential/commercial/industrial/construction/retail.', 'Summed area of landuse=residential/commercial/industrial/construction/retail.'], true);

defm('built_pct', 'نسبة الأرض المبنية', 'Built-up share', '%', 2, null, function (g) {
  return g.area ? BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0) / g.area * 100 : 0;
},
  { what: ['الأرض المبنية المرسومة كنسبة من مساحة المحافظة.',
            'Drawn built-up land as a share of the governorate area.'],
    ana: ['زي نسبة المبنى من قطعة الأرض: بتقول قد إيه الأرض اتغطت.',
          'Like the built share of a plot: it says how much of the land is covered.'],
    why: ['أقل من 1% في كل المحافظات تقريباً معناها إن الرسم مش بيغطي العمران الحقيقي، وده فرق لازم يتقال.',
          'Under 1% almost everywhere means the mapping does not cover the real built-up area, a gap that must be named.'] },
  ['مساحة الأرض المبنية ÷ مساحة المحافظة.', 'Built-up area ÷ governorate area.'], true);

defm('water_km2', 'المسطحات المائية', 'Water bodies', 'km²', 1, null, function (g) { return natT(g, 'water'); },
  { what: ['مساحة المضلعات الموسومة natural=water: بحيرات وترع وبحر داخل حدود المحافظة.',
            'Area of polygons tagged natural=water: lakes, canals and sea inside the governorate.'],
    ana: ['زي ما تلون المية بالأزرق على خريطة: ده اللي اتغطى بالمية.',
          'Like colouring water in blue on a map: this is the area under water.'],
    why: ['وجود المياه بيفسر جزء من توزيع السكان والزراعة، ومقارنته بالمساحة بتوضح المحافظات الساحلية.',
          'Water explains part of the settlement and farming pattern; comparing it with area flags coastal governorates.'] },
  ['مجموع مساحة مضلعات natural=water.', 'Summed area of natural=water polygons.'], true);

defm('poi_total', 'نقاط الخدمات', 'Service points (POIs)', 'point', 0, null, function (g) { return poiMain(g); },
  { what: ['عدد النقاط المرسومة كخدمة أو محل أو مزار أو مكتب أو عيادة أو نشاط: amenity و shop و tourism و office و healthcare و leisure و historic و craft و emergency.',
            'Count of points mapped as an amenity, shop, tourism, office, healthcare, leisure, historic, craft or emergency feature.'],
    ana: ['زي ما تعد اللافتات على واجهات المحلات في شارع: كل لافتة نقطة.',
          'Like counting shop signs along a street: each sign is one point.'],
    why: ['كثافة الخدمات مؤشر على تفصيل الرسم في المدن، ونقصها بيقول إن المدينة مرسومة بأقل تفصيل.',
          'Service density shows how detailed the mapping is in towns; a thin count says the town is mapped coarsely.'] },
  ['عدد نقاط OSM اللي عليها وسم من الفئات التسع في نفس المستخرج.', 'Count of OSM nodes carrying a tag in those nine categories in the extract.'], true);

defm('poi_dens', 'كثافة الخدمات', 'Service density', 'per 100 km²', 1, null, function (g) { return poiMain(g) / (g.area / 100); },
  { what: ['عدد نقاط الخدمات في كل 100 كيلومتر مربع من مساحة المحافظة.',
            'Service points per 100 square kilometres of governorate area.'],
    ana: ['زي ما تحسب كام محل في كل كيلومتر مربع: بيركز على الأماكن اللي فيها نشاط.',
          'Like shops per square kilometre: it concentrates on places with activity.'],
    why: ['بيخلي المقارنة عادلة بين محافظة صغيرة كثيفة الخدمات ومحافظة صحراوية كبيرة.',
          'It makes the comparison fair between a small dense governorate and a large desert one.'] },
  ['نقاط الخدمات ÷ (مساحة المحافظة ÷ 100).', 'Service points ÷ (area ÷ 100).'], true);

defm('amenity_n', 'المرافق (amenity)', 'Amenities', 'point', 0, null, function (g) { return poiCat(g, 'amenity'); },
  { what: ['النقاط الموسومة amenity: مدارس، مستشفيات، مساجد، بنوك، محطات بنزين، مطاعم…',
            'Points tagged amenity: schools, hospitals, places of worship, banks, fuel stations, restaurants…'],
    ana: ['زي دليل الخدمات في الحي: كل خدمة بنوعها.',
          'Like a neighbourhood services directory: each service with its type.'],
    why: ['أكبر فئة خدمات، والتفصيل جواها هو اللي بيسمح بتحليل المدارس والمستشفيات لوحدهم.',
          'The largest service category; the breakdown inside it allows schools and hospitals to be analysed separately.'] },
  ['نقاط amenity=* في المستخرج.', 'Nodes tagged amenity=* in the extract.'], true);

defm('schools', 'المدارس', 'Schools', 'point', 0, null, function (g) { return poiN(g, 'amenity', 'school'); },
  { what: ['عدد النقاط الموسومة amenity=school: مدارس مرسومة كنقطة.',
            'Count of points tagged amenity=school: schools mapped as a point.'],
    ana: ['زي ما تعد بوابات المدارس في مدينة: كل بوابة مدرسة واحدة.',
          'Like counting school gates in a city: each gate is one school.'],
    why: ['الرقم بيقيس رسم المدارس كنقاط، ومدارس كتير مرسومة كمضلع مش نقطة فمش داخلة هنا.',
          'It counts schools mapped as points; many are drawn as polygons and are not included here.'] },
  ['نقاط amenity=school في المستخرج.', 'Nodes tagged amenity=school in the extract.'], true);

defm('hospitals', 'المستشفيات', 'Hospitals', 'point', 0, null, function (g) { return poiN(g, 'amenity', 'hospital'); },
  { what: ['عدد النقاط الموسومة amenity=hospital.',
            'Count of points tagged amenity=hospital.'],
    ana: ['زي ما تعد لافتات المستشفيات في محافظة: اللافتة المرسومة هي اللي بتتحسب.',
          'Like counting hospital signs in a governorate: the drawn sign is what counts.'],
    why: ['نسبة المستشفيات للصيدليات بتقول شكل النظام الصحي المرسوم: مراكز كبيرة قليلة ولا صيدليات كتير.',
          'The hospital-to-pharmacy ratio says what the mapped health system looks like: few large centres or many pharmacies.'] },
  ['نقاط amenity=hospital في المستخرج.', 'Nodes tagged amenity=hospital in the extract.'], true);

defm('pharmacies', 'الصيدليات', 'Pharmacies', 'point', 0, null, function (g) { return poiN(g, 'amenity', 'pharmacy'); },
  { what: ['عدد النقاط الموسومة amenity=pharmacy.',
            'Count of points tagged amenity=pharmacy.'],
    ana: ['زي ما تعد صيدليات شارع: كل صيدلية نقطة.',
          'Like counting pharmacies on a street: each one is a point.'],
    why: ['الصيدليات أول خدمة صحية بيوصلها الناس، وكثافتها بتقول حاجة عن العمران.',
          'Pharmacies are the first health service people reach; their density says something about settlement.'] },
  ['نقاط amenity=pharmacy في المستخرج.', 'Nodes tagged amenity=pharmacy in the extract.'], true);

defm('worship', 'دور العبادة', 'Places of worship', 'point', 0, null, function (g) { return poiN(g, 'amenity', 'place_of_worship'); },
  { what: ['عدد النقاط الموسومة amenity=place_of_worship، من غير تفريق بين دين وديانة لأن الوسم مش بيقول.',
            'Count of points tagged amenity=place_of_worship, with no split by religion because the tag does not carry it.'],
    ana: ['زي ما تعد أبواب الجوامع والكنائس مع بعض: العدد الكلي معروف، والتفصيل لأ.',
          'Like counting mosque and church doors together: the total is known, the split is not.'],
    why: ['دور العبادة من أكتر العلامات اللي الناس بتعرفها في الحواري، فوجودها مؤشر على تفصيل الرسم.',
          'Places of worship are among the landmarks people know in a neighbourhood, so their count tracks mapping detail.'] },
  ['نقاط amenity=place_of_worship في المستخرج.', 'Nodes tagged amenity=place_of_worship in the extract.'], true);

defm('fuel', 'محطات الوقود', 'Fuel stations', 'point', 0, null, function (g) { return poiN(g, 'amenity', 'fuel'); },
  { what: ['عدد النقاط الموسومة amenity=fuel.',
            'Count of points tagged amenity=fuel.'],
    ana: ['زي ما تعد محطات البنزين على طريق سفر: كل محطة نقطة.',
          'Like counting petrol stations along a travel road: each one is a point.'],
    why: ['توزيع محطات الوقود بيقول حاجة عن الطرق الطويلة اللي بتتخدم، وغيابها بيقول إن الطريق مرسوم بدون خدماته.',
          'Fuel station distribution says which long roads are served; their absence says the road is drawn without its services.'] },
  ['نقاط amenity=fuel في المستخرج.', 'Nodes tagged amenity=fuel in the extract.'], true);

defm('banks', 'البنوك وأجهزة الصراف', 'Banks and ATMs', 'point', 0, null, function (g) { return poiN(g, 'amenity', 'bank') + poiN(g, 'amenity', 'atm'); },
  { what: ['عدد النقاط الموسومة amenity=bank أو amenity=atm.',
            'Count of points tagged amenity=bank or amenity=atm.'],
    ana: ['زي ما تعد فروع البنوك وماكينات الفلوس في مدينة: كل واحد نقطة.',
          'Like counting bank branches and cash machines in a city: each is a point.'],
    why: ['الخدمات المالية مؤشر على النشاط الاقتصادي المرسوم، مش على عدد السكان.',
          'Financial services track mapped economic activity, not population.'] },
  ['نقاط amenity=bank/atm في المستخرج.', 'Nodes tagged amenity=bank or atm in the extract.'], true);

defm('restaurants', 'المطاعم والمقاهي', 'Restaurants and cafes', 'point', 0, null, function (g) { return poiN(g, 'amenity', 'restaurant') + poiN(g, 'amenity', 'cafe') + poiN(g, 'amenity', 'fast_food'); },
  { what: ['عدد النقاط الموسومة مطعم أو مقهى أو مطعم سريع.',
            'Count of points tagged restaurant, cafe or fast food.'],
    ana: ['زي ما تعد الكراسي على الرصيف: بتركز في الأماكن اللي فيها ناس بتقعد.',
          'Like counting pavement chairs: they cluster where people sit.'],
    why: ['تركيزها في محافظة معينة بيقول إن الرسم فيها بيغطي الحياة اليومية مش المباني بس.',
          'Their concentration in one governorate says the mapping there covers daily life, not only buildings.'] },
  ['نقاط amenity=restaurant/cafe/fast_food.', 'Nodes tagged amenity=restaurant/cafe/fast_food.'], true);

defm('supermarkets', 'السوبر ماركت', 'Supermarkets', 'point', 0, null, function (g) { return poiN(g, 'shop', 'supermarket'); },
  { what: ['عدد النقاط الموسومة shop=supermarket.',
            'Count of points tagged shop=supermarket.'],
    ana: ['زي ما تعد سوبر ماركت في حي: كل واحد نقطة.',
          'Like counting supermarkets in a district: each one is a point.'],
    why: ['المحلات عموماً أقل رسم من الخدمات، فنقصها بيقول إن الحياة التجارية مش متغطية.',
          'Shops are generally mapped less than amenities, so a thin count says commerce is not covered.'] },
  ['نقاط shop=supermarket.', 'Nodes tagged shop=supermarket.'], true);

defm('hotels', 'الفنادق', 'Hotels', 'point', 0, null, function (g) { return poiN(g, 'tourism', 'hotel'); },
  { what: ['عدد النقاط الموسومة tourism=hotel.',
            'Count of points tagged tourism=hotel.'],
    ana: ['زي ما تعد لوحات الفنادق على طريق ساحلي: كل لوحة نقطة.',
          'Like counting hotel signs on a coastal road: each sign is a point.'],
    why: ['تركزها في البحر الأحمر وجنوب سيناء والأقصر بيعكس السياحة، ونقصها في الدلتا بيعكس غياب الرسم مش غياب الفنادق.',
          'Its concentration in the Red Sea, South Sinai and Luxor reflects tourism; scarcity in the Delta reflects missing mapping, not missing hotels.'] },
  ['نقاط tourism=hotel.', 'Nodes tagged tourism=hotel.'], true);

defm('historic', 'المواقع الأثرية', 'Heritage features', 'point', 0, null, function (g) { return poiCat(g, 'historic'); },
  { what: ['عدد النقاط الموسومة historic: مقابر أثرية، أطلال، مواقع أثرية، نُصب.',
            'Count of points tagged historic: tombs, ruins, archaeological sites, memorials.'],
    ana: ['زي ما تعد لوحات المواقع الأثرية على خريطة: كل لوحة موقع.',
          'Like counting heritage site markers on a map: each marker is a site.'],
    why: ['مصر فيها مواقع أثرية أكتر بكتير من المرسوم، والرقم ده بيقيس الرسم مش الواقع.',
          'Egypt holds far more heritage sites than are mapped; this number measures the mapping, not the reality.'] },
  ['نقاط historic=* في المستخرج.', 'Nodes tagged historic=* in the extract.'], true);

defm('junc', 'تقاطعات الطرق', 'Road junctions', 'junction', 0, null, function (g) { return g.junc; },
  { what: ['عدد النقاط اللي بتلتقي فيها 3 طرق أو أكتر (تقاطع حقيقي) في المحافظة.',
            'Count of nodes where three or more road ways meet inside the governorate.'],
    ana: ['زي مفترقات الطرق في مدينة: كل مفترق نقطة بتربط شوارع.',
          'Like crossroads in a city: each crossroads is a point linking streets.'],
    why: ['عدد التقاطعات مع طول الشبكة بيقول إن الشبكة متشابكة ولا خطوط طويلة بس.',
          'Junctions against network length say whether the network is interconnected or just long lines.'] },
  ['عدد النقاط المشتركة بين 3 طرق أو أكتر، محسوب من مراجع النقاط في نفس المستخرج.',
   'Nodes shared by three or more road ways, counted from node references in the extract.'], true);

defm('junc_per_km', 'تقاطعات لكل 100 كم طريق', 'Junctions per 100 km of road', 'per 100 km', 1, null, function (g) { return g.roads.km ? g.junc / g.roads.km * 100 : 0; },
  { what: ['عدد التقاطعات مقسوم على طول الشبكة × 100: كثافة التشابك.',
            'Junctions divided by network length, times 100: how interwoven the network is.'],
    ana: ['زي عدد الأبواب في كل متر من ممر: بيقول الممر متفرع ولا مفتوح.',
          'Like doors per metre of corridor: it says whether the corridor branches.'],
    why: ['الشبكة اللي تقاطعاتها قليلة غالباً طرق طويلة عبر صحراء، مش شوارع حي.',
          'A network with few junctions is usually long desert roads, not neighbourhood streets.'] },
  ['التقاطعات ÷ طول الشبكة × 100.', 'Junctions ÷ network length × 100.'], true);

defm('rail_km', 'السكك الحديدية', 'Railways', 'km', 1, null, function (g) { return g.rw.km; },
  { what: ['طول خطوط السكك الحديدية المرسومة في المحافظة (railway=rail ومترو وترام).',
            'Length of drawn railway lines in the governorate (rail, subway, tram).'],
    ana: ['زي ما تقيس طول خط القطر: المسار المرسوم بيتقاس زي الطريق.',
          'Like measuring a train line: the drawn route is measured the same way as a road.'],
    why: ['السكة هي أقدم شبكة نقل في مصر، ومقارنة طولها بطول الطرق بتقول حجم الاعتماد على كل واحد.',
          'The railway is Egypt\'s oldest transport network; comparing its length with roads says how much each is used.'] },
  ['مجموع أطوال ways الموسومة railway=* .', 'Summed length of ways tagged railway=*.'], true);

defm('ww_km', 'المجاري المائية', 'Waterways', 'km', 1, null, function (g) { return g.ww.km; },
  { what: ['طول المجاري المائية المرسومة: ترع، مصارف، أنهار، بحيرات كخط.',
            'Length of drawn waterways: canals, drains, rivers, streams.'],
    ana: ['زي ما تتبع خط ترعة على خريطة: كل خط مية بيتقاس.',
          'Like tracing an irrigation canal on a map: each water line is measured.'],
    why: ['شبكة الترع هي أساس الزراعة في مصر، ورسمها بيقول إن الزراعة متغطية ولا لأ.',
          'The canal network underpins Egyptian farming; how much of it is drawn says whether farming is covered.'] },
  ['مجموع أطوال ways الموسومة waterway=* .', 'Summed length of ways tagged waterway=*.'], true);

defm('places_n', 'الأماكن المأهولة', 'Settlements', 'place', 0, null, function (g) {
  var s = 0; for (var k in g.pl) s += g.pl[k]; return s;
},
  { what: ['عدد نقاط place المرسومة: مدن، قرى، نجع، أحياء.',
            'Count of place points drawn: cities, towns, villages, hamlets, districts.'],
    ana: ['زي ما تحط دبوس على كل قرية في خريطة: كل دبوس مكان.',
          'Like dropping a pin on every village on a map: each pin is a place.'],
    why: ['عدد الأماكن المأهولة بيقول تفصيل التقسيم السكاني المرسوم، ومنه بتتحسب المدن لكل محافظة.',
          'The count of settlements shows how finely the settlement pattern is drawn, and feeds towns per governorate.'] },
  ['نقاط place=* في المستخرج.', 'Nodes tagged place=* in the extract.'], true);

defm('pop_tagged', 'السكان (حيث مكتوب)', 'Population (where tagged)', 'person', 0, null, function (g) { return g.pop; },
  { what: ['مجموع أعداد السكان المكتوبة في وسم population على نقاط الأماكن — بس الأماكن اللي الرقم مكتوب فيها.',
            'Sum of the population values written on place points, only for the places that carry one.'],
    ana: ['زي ما تجمع أعداد سكان القرى اللي على لوحاتها رقم: اللي مفيش عليه رقم بيتسيب.',
          'Like adding up village populations only where a sign shows a number: those without stay out.'],
    why: ['الرقم ده مش سكان المحافظة: هو مجموع الأماكن المكتوب فيها رقم بس، وده فرق جوهري لازم يتقال.',
          'This is not the governorate population: it is the sum of places that happen to carry a number, a crucial difference.'] },
  ['مجموع وسم population على نقاط place في المحافظة.', 'Sum of the population tag on place nodes in the governorate.'], true);

defm('stations', 'محطات القطر والمترو', 'Rail stations', 'station', 0, null, function (g) { return poiN(g, 'railway', 'station') + poiN(g, 'railway', 'halt') + poiN(g, 'public_transport', 'station'); },
  { what: ['عدد النقاط الموسومة محطة سكة حديد أو محطة مترو أو موقف قطر.',
            'Count of points tagged as a railway station, halt or public transport station.'],
    ana: ['زي ما تعد محطات المترو على الخط: كل محطة نقطة.',
          'Like counting metro stations on a line: each station is a point.'],
    why: ['المحطات بتقول فين السكة بتخدم ناس فعلاً، مش بس فين الخط بيعدي.',
          'Stations say where the railway actually serves people, not only where the line passes.'] },
  ['نقاط railway=station/halt و public_transport=station.', 'Nodes tagged railway=station/halt and public_transport=station.'], true);

defm('airports', 'المطارات', 'Airports', 'airport', 0, null, function (g) { return poiN(g, 'aeroway', 'aerodrome'); },
  { what: ['عدد النقاط الموسومة aeroway=aerodrome (مطار أو مهبط).',
            'Count of points tagged aeroway=aerodrome (airport or airfield).'],
    ana: ['زي ما تعد ممرات الطيران على خريطة دولة: كل ممر مطار.',
          'Like counting runways on a country map: each runway is an airport.'],
    why: ['عدد المطارات الصغير في مصر بيعكس قلة المطارات المدنية فعلاً، مش نقص رسم بس.',
          'Egypt\'s small airport count reflects genuinely few civil airports, not only missing mapping.'] },
  ['نقاط aeroway=aerodrome.', 'Nodes tagged aeroway=aerodrome.'], true);

defm('bridges', 'الكباري', 'Bridges', 'bridge', 0, null, function (g) { return g.roads.bridge; },
  { what: ['عدد أجزاء الطرق الموسومة bridge=yes.',
            'Count of road ways tagged bridge=yes.'],
    ana: ['زي ما تعد الكباري على طريق: كل كوبري جزء منفصل.',
          'Like counting bridges on a road: each bridge is a separate piece.'],
    why: ['الكباري بتقول فين الطرق بتعدي مية أو وديان، وده بيفسر طول الشبكة في الدلتا.',
          'Bridges show where roads cross water or valleys, which explains network length in the Delta.'] },
  ['ways highway=* و bridge=yes/viaduct.', 'Ways with highway=* and bridge=yes/viaduct.'], true);

defm('oneway_pct', 'شوارع اتجاه واحد', 'One-way streets', '%', 1, null, function (g) { return g.roads.count ? g.roads.oneway / g.roads.count * 100 : 0; },
  { what: ['نسبة الطرق الموسومة oneway=yes من كل الطرق.',
            'Share of road ways tagged oneway=yes among all road ways.'],
    ana: ['زي شوارع اتجاه واحد في وسط البلد: بتسهل الحركة وبتصعّب الوصول.',
          'Like one-way streets downtown: they speed traffic and complicate access.'],
    why: ['نسبة عالية في محافظة مدينة بتقول إن تفاصيل المرور مرسومة، والنسبة القريبة من صفر بتقول إنها مش مرسومة.',
          'A high share in an urban governorate says traffic detail is mapped; near zero says it is not.'] },
  ['ways oneway=yes/1/-1 ÷ كل طرق المحافظة.', 'Ways tagged oneway ÷ all road ways.'], true);

defm('surf_cov', 'طرق مكتوب سطحها', 'Roads with a surface tag', '%', 1, null, function (g) { return g.roads.count ? g.roads.surf_tagged / g.roads.count * 100 : 0; },
  { what: ['نسبة الطرق اللي نوع سطحها مكتوب (أسفلت، تراب، حجر…).',
            'Share of roads whose surface type is recorded (asphalt, dirt, paving…).'],
    ana: ['زي طريق من غير لافتة نوع الرصف: تعرف إنه طريق ومش تعرف تمشي عليه بعربية ولا لأ.',
          'Like a road with no surface sign: you know it is a road, not whether a car can use it.'],
    why: ['من غير الوسم ده مفيش طريقة تقول نسبة الطرق المرصوفة في مصر من الخريطة نفسها.',
          'Without this tag there is no way to say what share of Egypt\'s roads is paved, from the map alone.'] },
  ['ways highway=* اللي عليها surface ÷ كل الطرق.', 'Ways with a surface tag ÷ all road ways.'], true);

defm('paved_pct', 'المرصوف بين المعروف', 'Paved share of tagged roads', '%', 1, null, function (g) {
  var p = g.roads.paved, u = g.roads.unpaved; return (p + u) ? p / (p + u) * 100 : 0;
},
  { what: ['نسبة الطرق المرصوفة من الطرق اللي سطحها معروف فقط (مرصوف + غير مرصوف).',
            'Paved share among roads whose surface is known (paved plus unpaved only).'],
    ana: ['زي ما تحسب نسبة العربيات الأوتوماتيك من العربيات اللي نعرف نوعها بس.',
          'Like computing the automatic share among only the cars whose type you know.'],
    why: ['الرقم ده مش نسبة مصر، هو نسبة الجزء المعروف، وممكن يبقى مضلل لو الجزء المعروف مش ممثل.',
          'This is not Egypt\'s share; it is the share of the known part and can mislead if that part is unrepresentative.'] },
  ['(paved km) ÷ (paved km + unpaved km) داخل الطرق الموسومة بالسطح.', '(paved km) ÷ (paved + unpaved km) among roads with a surface tag.'], true);

defm('bld_per_road', 'مباني لكل 10 كم طريق', 'Buildings per 10 km of road', 'per 10 km', 0, null, function (g) { return g.roads.km ? g.bld.count / g.roads.km * 10 : 0; },
  { what: ['عدد المباني المرسومة لكل 10 كيلومتر من الطرق المرسومة.',
            'Drawn buildings per 10 kilometres of drawn road.'],
    ana: ['زي عدد البيوت على كل كيلومتر من شارع: بيقول الشارع سكني ولا طريق سفر.',
          'Like houses per kilometre of a street: it says whether the road is residential or a travel route.'],
    why: ['بيفرّق بين محافظة طرقها طويلة وبيوتها قليلة (صحراء) ومحافظة كل كيلومتر فيها بيوت.',
          'It separates a governorate of long roads and few buildings (desert) from one with houses on every kilometre.'] },
  ['عدد المباني ÷ طول الشبكة × 10.', 'Buildings ÷ network length × 10.'], true);

defm('lu_farm_built', 'زراعة لكل وحدة عمران', 'Farmland per unit built-up land', 'ratio', 2, null, function (g) {
  var b = BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0);
  return b > 0 ? luT(g, 'farmland') / b : null;
},
  { what: ['مساحة الأرض الزراعية مقسومة على مساحة الأرض المبنية المرسومة في نفس المحافظة.',
            'Farmland area divided by drawn built-up area in the same governorate.'],
    ana: ['زي ما تقسم مساحة الحقل على مساحة البيت: النسبة بتقول الأرض لسه زراعية ولا اتغطت.',
          'Like dividing the field by the house: the ratio says whether the land is still farmed or built over.'],
    why: ['النسبة العالية معناها محافظة زراعية، والمنخفضة معناها محافظة عمرانها غالب.',
          'A high ratio means a farming governorate, a low one means built-up land dominates.'] },
  ['مساحة farmland ÷ مساحة (residential+commercial+industrial+construction+retail).', 'Farmland ÷ built-up land area.'], true);

/* ---------- shared render helpers ---------- */
function explainHtml(e, extra) {
  if (!e) return '';
  return '<details class="explain"><summary>' + t('شرح مبسط', 'Plain explanation') + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t('ما الذي يقيسه', 'What it measures') + '</span>' + t(e.what[0], e.what[1]) + '</p>' +
    '<p><span class="ex-l">' + t('مثال من الحياة', 'An everyday analogy') + '</span>' + t(e.ana[0], e.ana[1]) + '</p>' +
    '<p><span class="ex-l">' + t('من أين تأتي الأرقام', 'Where the numbers come from') + '</span>' + (extra || t(e.where ? e.where[0] : '', e.where ? e.where[1] : '')) + '</p>' +
    '<p><span class="ex-l">' + t('لماذا يهم', 'Why it matters') + '</span>' + t(e.why[0], e.why[1]) + '</p>' +
    '</div></details>';
}
function metricExplain(k) {
  var m = MET[k];
  return explainHtml({ what: [m.ex.what[0], m.ex.what[1]], ana: [m.ex.ana[0], m.ex.ana[1]], why: [m.ex.why[0], m.ex.why[1]] },
    t(m.src[0], m.src[1]));
}
function card(title, cap, body, ex) {
  return '<section class="card"><h3>' + title + '</h3>' + (cap ? '<p class="cap">' + cap + '</p>' : '') + body + (ex || '') + '</section>';
}
function figsHtml(figs) {
  var s = '<div class="figs">';
  figs.forEach(function (f) {
    s += '<div class="fig"><span class="fl">' + f[0] + '</span><span class="fv">' + f[1] + (f[2] ? '<small>' + f[2] + '</small>' : '') + '</span>' +
      (f[3] ? '<span class="fn">' + f[3] + '</span>' : '') + '</div>';
  });
  return s + '</div>';
}
