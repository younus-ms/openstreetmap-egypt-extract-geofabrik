/* Section 4 — land use (part B) */

function natKeys() { return Object.keys(GOVS.reduce(function (o, g) { for (var k in g.nat.type) o[k] = 1; return o; }, {})); }
function natNat(k) { var s = 0; GOVS.forEach(function (g) { s += natT(g, k); }); return s; }

ana({ sec: 'land',
  t: ['البساتين: الأرض الزراعية الدائمة', 'Orchards: permanent crop land'],
  s: ['مساحة المضلعات الموسومة orchard، وأكبر المحافظات.', 'Area of polygons tagged orchard, and the largest governorates.'],
  ex: { what: ['بيجمع مساحة المضلعات الموسومة orchard (بساتين) ويقارنها بالزراعة السنوية.',
               'Sums polygons tagged orchard and compares them with annual farmland.'],
        ana: ['زي ما تفرق بين حقل قمح وبستان مانجا: الاتنين زراعة، لكن واحد بيتزرع كل سنة والتاني قائم.',
              'Like telling a wheat field from a mango orchard: both farming, one replanted yearly, one standing.'],
        why: ['نوع الزراعة بيغير استهلاك المياه والعمالة، والتفريق بينهم مهم لأي تحليل زراعي.'] },
  run: function () {
    var o = luNat('orchard'), f = luNat('farmland');
    var v = GOVS.map(function (g) { return { g: g, a: luT(g, 'orchard') }; }).sort(function (x, y) { return y.a - x.a; });
    return {
      figs: [[t('بساتين', 'Orchards'), fmt(o, 0), 'km²', 'landuse=orchard'],
             [t('من الزراعة المرسومة', 'Of drawn farmland'), pc(o / (f || 1) * 100, 1), '', fmt(f, 0) + ' km²'],
             [t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].a, 0), 'km²', ''],
             [t('تلات محافظات', 'Top three'), pc((v[0].a + v[1].a + v[2].a) / (o || 1) * 100, 1), '', '']],
      f: 'orchard / farmland = ' + fmt(o, 0) + ' / ' + fmt(f, 0) + ' = ' + fmt(o / (f || 1) * 100, 1) + '%',
      as: t('البساتين جزء من الزراعة، فالنسبتين مش بديل عن بعض.', 'Orchards are part of farming, so the two figures are not alternatives.'),
      cn: t('البساتين ' + fmt(o, 0) + ' كم² أي ' + pc(o / (f || 1) * 100, 1) + ' من الزراعة المرسومة، وأكبرها في ' + gname(v[0].g) + '. النسبة الصغيرة معناها إن أغلب الزراعة المرسومة سنوية (حقول)، والتفريق الدقيق بين الأنواع محدود بحجم الرسم.',
        'Orchards cover ' + fmt(o, 0) + ' km², ' + pc(o / (f || 1) * 100, 1) + ' of drawn farmland, led by ' + gname(v[0].g) + '. That small share means most drawn farming is annual cropland, and separating crop types is limited by how much is mapped.')
    };
  }});

ana({ sec: 'land',
  t: ['الأرض الصناعية المرسومة', 'Drawn industrial land'],
  s: ['مساحة landuse=industrial وعدد المضلعات، وأكبر المحافظات.', 'Area of landuse=industrial, polygon counts, and the largest governorates.'],
  ex: { what: ['بيجمع مساحة المضلعات الصناعية وعددها لكل محافظة.',
               'Sums industrial polygon area and count per governorate.'],
        ana: ['زي ما تحدد المصانع والمناطق الصناعية على خريطة: مساحة صغيرة لكن أثرها الاقتصادي كبير.',
              'Like marking factories and industrial zones: small area, large economic weight.'],
        why: ['المقارنة بين مساحة الصناعة ومساحة السكن بتقول شكل الاقتصاد المرسوم.'] },
  run: function () {
    var a = luNat('industrial');
    var v = GOVS.map(function (g) { return { g: g, a: luT(g, 'industrial'), n: g.lu.type.industrial ? g.lu.type.industrial[0] : 0 }; }).sort(function (x, y) { return y.a - x.a; });
    var b = tot(function (g) { return BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0); });
    return {
      figs: [[t('مساحة', 'Area'), fmt(a, 1), 'km²', 'landuse=industrial'],
             [t('من الأرض المبنية', 'Of built-up land'), pc(a / (b || 1) * 100, 1), '', ''],
             [t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].a, 1), 'km²', fmt(v[0].n, 0) + ' ' + t('مضلع', 'polygons')],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), fmt(v[1].a, 1), 'km²', '']],
      f: 'industrial = ' + fmt(a, 2) + ' km²\nshare of built-up = ' + fmt(a, 2) + ' / ' + fmt(b, 2) + ' = ' + fmt(a / (b || 1) * 100, 1) + '%',
      as: t('المناطق الصناعية الكبيرة في مصر (مدن صناعية) مش كلها مرسومة كمضلع industrial.', 'Large industrial zones in Egypt are not all drawn as industrial polygons.'),
      cn: t('الأرض الصناعية المرسومة ' + fmt(a, 1) + ' كم²، أي ' + pc(a / (b || 1) * 100, 1) + ' من الأرض المبنية، وأكبرها ' + gname(v[0].g) + '. النسبة المنخفضة معناها إن المناطق الصناعية مرسومة بشكل غير مكتمل، ومقارنة الصناعة بالسكن من المصدر ده هتبالغ لصالح السكن.',
        'Drawn industrial land is ' + fmt(a, 1) + ' km², ' + pc(a / (b || 1) * 100, 1) + ' of built-up land, led by ' + gname(v[0].g) + '. The low share means industrial zones are incompletely mapped, so comparing industry with housing from this source would overstate housing.')
    };
  }});

ana({ sec: 'land',
  t: ['زراعة لكل وحدة عمران: شكل كل محافظة', 'Farmland per unit of built-up land: the shape of each governorate'],
  s: ['نسبة مساحة الزراعة لمساحة الأرض المبنية في كل محافظة.', 'Farmland area against built-up area in each governorate.'],
  ex: { what: ['بيقسم مساحة الزراعة على مساحة الأرض المبنية في نفس المحافظة.',
               'Divides farmland area by built-up area in the same governorate.'],
        ana: ['زي ما تقسم مساحة الحقل على مساحة البيت: النسبة بتقول الأرض لسه زراعية ولا اتغطت.',
              'Like dividing the field by the house: the ratio says whether the land is still farmed or built over.'],
        why: ['بتفرق محافظة زراعية عن محافظة عمرانية بنفس المساحة الإجمالية.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.lu_farm_built.f(g) }; }).filter(function (x) { return x.v !== null && isFinite(x.v); }).sort(function (a, b) { return b.v - a.v; });
    return {
      figs: [[t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].v, 1) + ' : 1', '', ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), fmt(v[1].v, 1) + ' : 1', '', ''],
             [t('الوسيط', 'Median'), fmt(med(v.map(function (x) { return x.v; })), 1) + ' : 1', '', ''],
             [t('أقل', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 2) + ' : 1', '', '']],
      f: 'ratio(g) = farmland(g) / built_up(g)\nmedian = ' + fmt(med(v.map(function (x) { return x.v; })), 2),
      as: t('الرقم بيتأثر بتغطية الرسم في النوعين، فمقارنة داخل المصدر مش وصف للواقع.', 'The ratio depends on mapping coverage of both types, so it compares inside the source.'),
      cn: t('الوسيط ' + fmt(med(v.map(function (x) { return x.v; })), 1) + ' هكتار زراعة لكل هكتار مبني، وأعلى محافظة ' + gname(v[0].g) + ' عند ' + fmt(v[0].v, 1) + '، وأقلها ' + gname(v[v.length - 1].g) + ' عند ' + fmt(v[v.length - 1].v, 2) + '. التدرج ده بيرسم خريطة اقتصادية واضحة: زراعة في الدلتا والوادي، وعمران في الحضر والصحرا.',
        'The median is ' + fmt(med(v.map(function (x) { return x.v; })), 1) + ' hectares of farmland per hectare built, from ' + fmt(v[0].v, 1) + ' in ' + gname(v[0].g) + ' down to ' + fmt(v[v.length - 1].v, 2) + ' in ' + gname(v[v.length - 1].g) + '. The gradient draws a clear economic map: farming in the Delta and valley, building in cities and desert.')
    };
  }});

ana({ sec: 'land',
  t: ['أقل المحافظات تغطيةً لاستخدام الأرض', 'The least land-use coverage'],
  s: ['خمس محافظات بأقل تغطية، ومقارنتها بأعلى محافظة.', 'The five governorates with the least coverage, against the highest.'],
  ex: { what: ['بيرتب المحافظات بنسبة الأرض المصنّفة من مساحتها، وياخد الأقل.',
               'Ranks governorates by the share of their area classified, and takes the lowest.'],
        ana: ['زي خريطة نصها فاضي: مش معناها إن النص التاني مافيهوش حاجة.',
              'Like a half-empty map: it does not mean the other half holds nothing.'],
        why: ['المحافظات دي هي اللي أرقامها الزراعية والعمرانية مش قابلة للاستخدام.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.lu_cov.f(g) }; }).sort(function (a, b) { return a.v - b.v; });
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), pc(x.v, 2), '', fmt(x.g.area, 0) + ' km²']; });
    figs.push([t('أعلى محافظة', 'Highest') + ': ' + gname(v[v.length - 1].g), pc(v[v.length - 1].v, 1), '', '']);
    return {
      figs: figs,
      f: 'coverage(g) = landuse_area / area × 100\nlowest = ' + fmt(v[0].v, 3) + '% · highest = ' + fmt(v[v.length - 1].v, 2) + '%',
      as: t('المساحة الكبيرة بتحتاج رسم أكتر عشان توصل لنفس نسبة التغطية.', 'A large area needs more drawing to reach the same coverage.'),
      cn: t('أقل تغطية ' + pc(v[0].v, 2) + ' في ' + gname(v[0].g) + ' مقابل ' + pc(v[v.length - 1].v, 1) + ' في ' + gname(v[v.length - 1].g) + '. الفرق ده معناه إن أي متوسط وطني لاستخدام الأرض هو متوسط خمس أو ست محافظات، والباقي أرض بدون تصنيف مش أرض فاضية.',
        'Coverage runs from ' + pc(v[0].v, 2) + ' in ' + gname(v[0].g) + ' to ' + pc(v[v.length - 1].v, 1) + ' in ' + gname(v[v.length - 1].g) + '. The gap means any national land-use average is really an average of five or six governorates, with the rest unclassified rather than empty.')
    };
  }});

ana({ sec: 'land',
  t: ['المسطحات الطبيعية: الرمل والمية والصحرا', 'Natural surfaces: sand, water and desert'],
  s: ['مساحة المضلعات natural بأنواعها، وأكبرها.', 'Area of natural=* polygons by type, largest first.'],
  ex: { what: ['بيجمع مساحة المضلعات الموسومة natural (رمل، مية، صخر، غابة) ويرتبها.',
               'Sums polygons tagged natural (sand, water, bare rock, wood) and ranks them.'],
        ana: ['زي ما تلون الأرض الطبيعية على خريطة: رمل أصفر، مية أزرق، صخر رمادي.',
              'Like colouring natural land on a map: sand yellow, water blue, rock grey.'],
        why: ['النوع الطبيعي بيكمل صورة استخدام الأرض، وبيكشف إن الصحرا نفسها مش مرسومة بالكامل.'] },
  run: function () {
    var natTot = GOVS.reduce(function (s, g) { return s + g.nat.area; }, 0);
    var rows = natKeys().map(function (k) { return { k: k, a: natNat(k) }; }).filter(function (r) { return r.a > 0; }).sort(function (a, b) { return b.a - a.a; });
    var figs = rows.slice(0, 5).map(function (r) { return [r.k, fmt(r.a, 0), 'km²', pc(r.a / natTot * 100, 1)]; });
    figs.push([t('كل الطبيعي', 'All natural'), fmt(natTot, 0), 'km²', '']);
    return {
      figs: figs,
      f: 'natural(type) = Σ area\nlargest = ' + rows[0].k + ' ' + fmt(rows[0].a, 0) + ' km²',
      as: t('الوسوم الطبيعية اختيارية، ومضلع واحد ممكن يكون عليه natural و landuse مع بعض.', 'Natural tags are optional, and one polygon may carry both natural and landuse.'),
      cn: t('أكبر نوع طبيعي مرسوم ' + rows[0].k + ' بـ ' + fmt(rows[0].a, 0) + ' كم²، والطبيعي كله ' + fmt(natTot, 0) + ' كم². المقارنة بمساحة مصر (' + fmt(tot(function (g) { return g.area; }), 0) + ' كم²) بتقول إن حتى الصحرا نفسها مرسومة جزئياً، فالصورة الكاملة للأرض في مصر مش موجودة في المصدر.',
        'The largest drawn natural type is ' + rows[0].k + ' at ' + fmt(rows[0].a, 0) + ' km², all natural land ' + fmt(natTot, 0) + ' km². Against Egypt\'s ' + fmt(tot(function (g) { return g.area; }), 0) + ' km², even the desert is only partly drawn, so the source does not hold the full land picture of Egypt.')
    };
  }});

ana({ sec: 'land',
  t: ['الفرق بين تصنيف الأرض والمساحة الكلية', 'The gap between classified land and total area'],
  s: ['مساحة مصر المصنّفة (landuse + natural) مقابل غير المصنّفة.', 'Classified Egypt (land use plus natural) against unclassified.'],
  ex: { what: ['بيجمع كل الأرض اللي عليها تصنيف (استخدام أو طبيعة) ويطرحها من مساحة مصر.',
               'Adds all land with a classification (use or nature) and subtracts it from Egypt\'s area.'],
        ana: ['زي ما تحسب نسبة الأرض اللي على الخريطة نوعها معروف، والباقي رمادي.',
              'Like computing the share of land whose type is known, the rest grey.'],
        why: ['الرقم ده هو أهم قيد على كل تحليل أرضي في التطبيق.'] },
  run: function () {
    var area = tot(function (g) { return g.area; });
    var lu = tot(function (g) { return g.lu.area; });
    var na = tot(function (g) { return g.nat.area; });
    var both = Math.min(area, lu + na);
    return {
      figs: [[t('مساحة مصر (المستخرج)', 'Egypt area (extract)'), fmt(area, 0), 'km²', ''],
             [t('استخدام أرض', 'Land use'), fmt(lu, 0), 'km²', pc(lu / area * 100, 1)],
             [t('طبيعي', 'Natural'), fmt(na, 0), 'km²', pc(na / area * 100, 1)],
             [t('بدون تصنيف', 'Unclassified'), fmt(Math.max(0, area - both), 0), 'km²', pc(Math.max(0, area - both) / area * 100, 1)]],
      f: 'unclassified = area − min(area, landuse + natural)\n= ' + fmt(area, 0) + ' − ' + fmt(both, 0) + ' = ' + fmt(Math.max(0, area - both), 0) + ' km²',
      as: t('الطرح بيفترض إن مفيش تراكب بين الطبقتين؛ لو فيه تراكب فالمصنّف أقل والفراغ أكبر.', 'The subtraction assumes no overlap between the layers; any overlap makes the classified part smaller and the gap larger.'),
      cn: t('أكثر من ' + pc(Math.max(0, area - both) / area * 100, 0) + ' من مساحة مصر بدون أي تصنيف في المستخرج. ده أهم رقم في التطبيق: كل نسبة زراعة أو عمران محسوبة على المصنّف بس، والقاعدة كلها مبنية على أقل من نصف الأرض.',
        'More than ' + pc(Math.max(0, area - both) / area * 100, 0) + ' of Egypt carries no classification in the extract. This is the most important number in the app: every farming or settlement share is computed on the classified part alone, on less than half the land.')
    };
  }});
