/* Section 5 — water and transport (part A) */
sec('water', 'المياه والنقل', 'Water and transport');

function wwNat(k) { var s = 0; GOVS.forEach(function (g) { s += (g.ww.type[k] || 0); }); return s; }
function wwKeys() { return Object.keys(GOVS.reduce(function (o, g) { for (var k in g.ww.type) o[k] = 1; return o; }, {})); }

ana({ sec: 'water',
  t: ['المجاري المائية بأنواعها', 'Waterways by type'],
  s: ['طول الترع والمصارف والأنهار المرسومة، ونصيب كل نوع.', 'Length of drawn canals, drains and rivers, and each type\'s share.'],
  ex: { what: ['بيجمع أطوال كل نوع مجرى مائي (ترعة، مصرف، نهر، ساقية) على مستوى مصر.',
               'Sums the length of each waterway type (canal, drain, river, stream) nationally.'],
        ana: ['زي ما تتبع خطوط الترع على خريطة الدلتا: كل خط مية بيتقاس زي الطريق.',
              'Like tracing irrigation canals on a Delta map: each water line is measured like a road.'],
        why: ['شبكة الترع هي أساس الزراعة المصرية، وطولها المرسوم بيقول إن الزراعة متغطية ولا لأ.'] },
  run: function () {
    var tot = GOVS.reduce(function (s, g) { return s + g.ww.km; }, 0);
    var rows = wwKeys().map(function (k) { return { k: k, km: wwNat(k) }; }).sort(function (a, b) { return b.km - a.km; });
    var figs = rows.slice(0, 5).map(function (r) { return [r.k, fmt(r.km, 0), 'km', pc(r.km / tot * 100, 1)]; });
    figs.push([t('الإجمالي', 'Total'), fmt(tot, 0), 'km', '']);
    return {
      figs: figs,
      f: 'share(type) = km(type) / Σ km × 100\nlargest = ' + rows[0].k + ' ' + fmt(rows[0].km, 0) + ' km',
      as: t('المجاري المرسومة أقل من الحقيقية؛ كتير من الترع مش مرسومة كخط.', 'Drawn waterways are fewer than real ones; many canals are not drawn as lines.'),
      cn: t('المجاري المائية المرسومة ' + fmt(tot, 0) + ' كم، أكبرها ' + rows[0].k + ' بـ ' + pc(rows[0].km / tot * 100, 1) + '. الأنهار (' + fmt(wwNat('river'), 1) + ' كم) شبه غائبة، وده مش لأن مصر مفيهاش نهر، لكن لأن النيل مرسوم كمسطح مائي مش كخط مجرى — فرق في طريقة الرسم بيغيّر كل رقم.',
        'Drawn waterways total ' + fmt(tot, 0) + ' km, led by ' + rows[0].k + ' at ' + pc(rows[0].km / tot * 100, 1) + '. Rivers are nearly absent (' + fmt(wwNat('river'), 1) + ' km) not because Egypt has none, but because the Nile is drawn as a water area rather than a river line: a mapping choice that changes every figure.')
    };
  }});

ana({ sec: 'water',
  t: ['الترع في كل محافظة', 'Canals in each governorate'],
  s: ['طول الترع المرسومة لكل محافظة، وأعلى خمس.', 'Drawn canal length per governorate, top five.'],
  ex: { what: ['بيجمع طول waterway=canal في كل محافظة ويرتبها.',
               'Sums waterway=canal length per governorate and ranks them.'],
        ana: ['زي ما تعد خطوط الري في محافظة زراعية: كل خط بيوصل مية لأرض.',
              'Like counting irrigation lines in a farming governorate: each line carries water to land.'],
        why: ['كثافة الترع مؤشر على الزراعة المروية المرسومة، وبيكمل صورة الأرض الزراعية.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, km: g.ww.type.canal || 0 }; }).sort(function (a, b) { return b.km - a.km; });
    var tot = wwNat('canal');
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.km, 0), 'km', pc(x.km / (tot || 1) * 100, 1)]; });
    return {
      figs: figs,
      f: 'canal total = ' + fmt(tot, 0) + ' km\ntop five = ' + pc(v.slice(0, 5).reduce(function (s, x) { return s + x.km; }, 0) / (tot || 1) * 100, 1) + '%',
      as: t('الترع المرسومة خطوطاً بس هي اللي داخلة؛ الترع المرسومة كمساحات مائية مش محسوبة هنا.', 'Only canals drawn as lines count; canals drawn as water areas are not included.'),
      cn: t('أعلى خمس محافظات فيها ' + pc(v.slice(0, 5).reduce(function (s, x) { return s + x.km; }, 0) / (tot || 1) * 100, 1) + ' من الترع المرسومة، وأكبرها ' + gname(v[0].g) + ' بـ ' + fmt(v[0].km, 0) + ' كم. التركيز في الدلتا والوادي معناه إن رسم الري بيتبع الزراعة الحقيقية، وده يخلي الترع مؤشر مساعد كويس لتغطية الزراعة.',
        'The top five governorates hold ' + pc(v.slice(0, 5).reduce(function (s, x) { return s + x.km; }, 0) / (tot || 1) * 100, 1) + ' of drawn canals, led by ' + gname(v[0].g) + ' at ' + fmt(v[0].km, 0) + ' km. The concentration in the Delta and valley means irrigation mapping follows real farming, making canals a useful companion indicator for farming coverage.')
    };
  }});

ana({ sec: 'water',
  t: ['النيل: مساحة مش خط', 'The Nile: an area, not a line'],
  s: ['مقارنة طول الأنهار المرسومة بمساحة المسطحات المائية.', 'Drawn river length compared with the area of water bodies.'],
  ex: { what: ['بيقارن طول waterway=river بطول waterway=canal وبمساحة natural=water.',
               'Compares waterway=river length with canal length and with the area of natural=water.'],
        ana: ['زي ما ترسم نهر كشريط عريض بدل خط: الشكل بيبقى أصح، لكن قياس «طول النهر» بيضيع.',
              'Like drawing a river as a wide band instead of a line: the shape is truer, but "river length" is lost.'],
        why: ['ده مثال واضح على إن غياب رقم مش معناه غياب حاجة، لكن اختلاف طريقة الرسم.'] },
  run: function () {
    var river = wwNat('river'), canal = wwNat('canal'), water = natNat('water');
    var topWater = GOVS.map(function (g) { return { g: g, a: natT(g, 'water') }; }).sort(function (a, b) { return b.a - a.a; });
    return {
      figs: [[t('أنهار كخط', 'Rivers as lines'), fmt(river, 1), 'km', 'waterway=river'],
             [t('ترع كخط', 'Canals as lines'), fmt(canal, 0), 'km', 'waterway=canal'],
             [t('مساحة مياه', 'Water area'), fmt(water, 0), 'km²', 'natural=water'],
             [t('أكبر مسطح', 'Largest water') + ': ' + gname(topWater[0].g), fmt(topWater[0].a, 0), 'km²', '']],
      f: 'river_km / canal_km = ' + fmt(river, 1) + ' / ' + fmt(canal, 0) + ' = ' + fmt(river / (canal || 1), 3) + '\nwater_area = ' + fmt(water, 0) + ' km²',
      as: t('المقارنة بين طريقة رسمين مختلفين، مش بين كمية مياه.', 'This compares two drawing styles, not two quantities of water.'),
      cn: t('الأنهار المرسومة كخط ' + fmt(river, 1) + ' كم بس مقابل ' + fmt(canal, 0) + ' كم ترع، بينما المسطحات المائية ' + fmt(water, 0) + ' كم². الخلاصة إن النيل موجود في البيانات كمساحة، فأي سؤال عن «طول النيل داخل مصر» مالوش جواب من المصدر ده، ولو حد جمعه من الأنهار المرسومة هيطلع رقم غلط بمرات.',
        'Rivers drawn as lines total only ' + fmt(river, 1) + ' km against ' + fmt(canal, 0) + ' km of canals, while water bodies cover ' + fmt(water, 0) + ' km². The Nile exists in the data as an area, so "the Nile\'s length inside Egypt" has no answer from this source; summing drawn rivers would be wrong by orders of magnitude.')
    };
  }});

ana({ sec: 'water',
  t: ['المسطحات المائية: مين عنده أكبر مساحة', 'Water bodies: who holds the largest area'],
  s: ['مساحة natural=water لكل محافظة، وأعلى خمس.', 'natural=water area per governorate, top five.'],
  ex: { what: ['بيجمع مساحة المضلعات الموسومة natural=water في كل محافظة.',
               'Sums the area of polygons tagged natural=water per governorate.'],
        ana: ['زي ما تلون المية بالأزرق: المساحة الزرقاء في كل محافظة.',
              'Like colouring water blue: the blue area in each governorate.'],
        why: ['بيوضح المحافظات الساحلية والبحيرات، وبيفسر جزء من توزيع السكان والزراعة.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, a: natT(g, 'water') }; }).sort(function (a, b) { return b.a - a.a; });
    var tot = natNat('water');
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.a, 0), 'km²', pc(x.a / (tot || 1) * 100, 1)]; });
    return {
      figs: figs,
      f: 'water total = ' + fmt(tot, 0) + ' km²\ntop = ' + gname(v[0].g) + ' ' + fmt(v[0].a, 0) + ' km²',
      as: t('المسطحات المائية المرسومة بتشمل البحر والبحيرات والترع العريضة، ومش كل مية مرسومة.', 'Drawn water includes sea, lakes and wide canals, and not all water is drawn.'),
      cn: t('أكبر مساحة مائية في ' + gname(v[0].g) + ' (' + fmt(v[0].a, 0) + ' كم²) وأصغرها في ' + gname(v[v.length - 1].g) + '. الترتيب بيعكس الجغرافيا (سواحل وبحيرات) مش غنى المياه الجوفية، لأن المصدر بيرسم المية اللي ظاهرة على السطح بس.',
        'The largest water area is ' + gname(v[0].g) + ' (' + fmt(v[0].a, 0) + ' km²) and the smallest ' + gname(v[v.length - 1].g) + '. The order reflects geography (coasts and lakes), not groundwater wealth, because the source maps only surface water.')
    };
  }});

ana({ sec: 'water',
  t: ['الترع لكل كيلومتر مربع زراعة', 'Canals per square kilometre of farmland'],
  s: ['طول الترع مقسوماً على مساحة الأرض الزراعية المرسومة.', 'Canal length divided by drawn farmland area.'],
  ex: { what: ['بيقسم طول الترع على مساحة farmland في كل محافظة.',
               'Divides canal length by farmland area in each governorate.'],
        ana: ['زي ما تحسب أمتار الري لكل فدان: بتقول كثافة شبكة الري.',
              'Like metres of irrigation per acre: it gives the density of the irrigation network.'],
        why: ['بيميز الزراعة المروية الكثيفة عن الزراعة المطرية أو غير المرسومة.'] },
  run: function () {
    var v = GOVS.filter(function (g) { return luT(g, 'farmland') > 0 && g.ww.km > 0; })
      .map(function (g) { return { g: g, v: (g.ww.type.canal || 0) / luT(g, 'farmland') }; }).sort(function (a, b) { return b.v - a.v; });
    return {
      figs: [[t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].v, 2), 'km/km²', ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), fmt(v[1].v, 2), 'km/km²', ''],
             [t('الوسيط', 'Median'), fmt(med(v.map(function (x) { return x.v; })), 2), 'km/km²', ''],
             [t('أقل', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 3), 'km/km²', '']],
      f: 'canal_per_farmland(g) = canal_km / farmland_km²\nmedian = ' + fmt(med(v.map(function (x) { return x.v; })), 3),
      as: t('النسبة بتقيس المرسوم من الاتنين، ومش كثافة ري حقيقية.', 'The ratio measures what is drawn of both, not real irrigation density.'),
      cn: t('الوسيط ' + fmt(med(v.map(function (x) { return x.v; })), 2) + ' كم ترعة لكل كم² زراعة، وأعلى محافظة ' + gname(v[0].g) + '. القيم العالية جداً بتحصل لما تكون الزراعة مرسومة أقل من الترع، وده مؤشر على نقص في رسم الأرض الزراعية مش على ري كثيف.',
        'The median is ' + fmt(med(v.map(function (x) { return x.v; })), 2) + ' km of canal per km² of farmland, highest in ' + gname(v[0].g) + '. Very high values occur where farmland is mapped less than canals, which signals thin farmland mapping rather than intense irrigation.')
    };
  }});

ana({ sec: 'water',
  t: ['طول السكك الحديدية المرسومة', 'Drawn railway length'],
  s: ['طول السكة في كل محافظة ونصيبها، والفرق بين أعلى وأقل.', 'Railway length per governorate, its share, and the gap between the ends.'],
  ex: { what: ['بيجمع طول ways الموسومة railway في كل محافظة.',
               'Sums the length of ways tagged railway per governorate.'],
        ana: ['زي ما تقيس خط القطر على خريطة: المسار المرسوم بيتقاس زي الطريق.',
              'Like measuring a train line on a map: the drawn route is measured like a road.'],
        why: ['السكة هي أقدم شبكة نقل في مصر، ومقارنتها بالطرق بتقول حجم الاعتماد على كل واحدة.'] },
  run: function () {
    var tot = GOVS.reduce(function (s, g) { return s + g.rw.km; }, 0);
    var v = GOVS.map(function (g) { return { g: g, km: g.rw.km }; }).sort(function (a, b) { return b.km - a.km; });
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.km, 0), 'km', pc(x.km / (tot || 1) * 100, 1)]; });
    figs.push([t('الإجمالي', 'Total'), fmt(tot, 0), 'km', '']);
    return {
      figs: figs,
      f: 'railway total = ' + fmt(tot, 1) + ' km\ntop five = ' + pc(v.slice(0, 5).reduce(function (s, x) { return s + x.km; }, 0) / (tot || 1) * 100, 1) + '%',
      as: t('الطول بيشمل السكة والمترو والترام والخطوط الفرعية، وكل مسار بيتحسب مرة.', 'Length includes rail, metro, tram and sidings, each way counted once.'),
      cn: t('السكك المرسومة ' + fmt(tot, 0) + ' كم، أعلاها ' + gname(v[0].g) + ' بـ ' + fmt(v[0].km, 0) + ' كم، وأقل محافظة ' + gname(v[v.length - 1].g) + ' بـ ' + fmt(v[v.length - 1].km, 1) + ' كم. التوزيع بيتبع خط الوادي والدلتا التاريخي، والمحافظات الصحراوية شبه خالية من السكة — وده انعكاس للواقع مش نقص رسم.',
        'Drawn railways total ' + fmt(tot, 0) + ' km, most in ' + gname(v[0].g) + ' (' + fmt(v[0].km, 0) + ' km) and least in ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].km, 1) + ' km). The pattern follows the historic valley and Delta line, with desert governorates almost empty: a fact about the railway, not missing mapping.')
    };
  }});
