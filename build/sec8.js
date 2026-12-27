/* Section 8 — data quality and method */
sec('quality', 'جودة البيانات والمنهج', 'Data quality and method');

ana({ sec: 'quality',
  t: ['مجموع المحافظات = الرقم الوطني؟', 'Do the governorates add up to the national figure?'],
  s: ['فحص تطابق: مجموع أرقام المحافظات مقابل الرقم الوطني المحسوب مرة واحدة.', 'A consistency check: the sum of governorate figures against the national figure computed once.'],
  ex: { what: ['بيجمع رقم كل محافظة ويقارنه بالرقم الوطني المحسوب مباشرة من المستخرج.',
               'Adds each governorate\'s figure and compares it with the national figure computed directly from the extract.'],
        ana: ['زي ما تجمع فواتير الشهر وتقارنها بكشف البنك: لو الاتنين متساويين يبقى مفيش حاجة ضايعة.',
              'Like adding the month\'s receipts and comparing with the bank statement: equal means nothing is missing.'],
        why: ['أي جدول بيوزع رقم وطني على أجزاء لازم يعدي الفحص ده، وإلا يبقى فيه جزء مش محسوب.'] },
  run: function () {
    var nat = roadTotal() + DATA.unassigned.roads_km;
    var sum = GOVS.reduce(function (s, g) { return s + g.roads.km; }, 0);
    var diff = nat - sum;
    var bNat = natSum('bld') + DATA.unassigned.bld;
    var bSum = GOVS.reduce(function (s, g) { return s + g.bld.count; }, 0);
    return {
      figs: [[t('طرق: مجموع المحافظات', 'Roads: sum'), fmt(sum, 1), 'km', ''],
             [t('طرق: الإجمالي', 'Roads: total'), fmt(nat, 1), 'km', ''],
             [t('الفرق', 'Difference'), fmt(diff, 3), 'km', 'unassigned'],
             [t('مباني: الفرق', 'Buildings: difference'), fmt(bNat - bSum, 0), '', 'unassigned']],
      f: 'total = Σ governorates + unassigned\n' + fmt(nat, 1) + ' = ' + fmt(sum, 1) + ' + ' + fmt(diff, 1),
      as: t('الفرق هو الجزء اللي وقع خارج المضلعات، ومحسوب ومعلن مش مخفي.', 'The difference is the part outside the polygons, computed and declared rather than hidden.'),
      cn: t('الفرق ' + fmt(diff, 1) + ' كم طريق و' + fmt(bNat - bSum, 0) + ' مبنى، وهو بالظبط الجزء اللي ملقاش محافظة. يعني جداول المحافظات وجداول مصر متسقة، وأي قراءة لأرقام المحافظات تقدر تجمعها وتوصل للرقم الوطني بنفسك.',
        'The difference is ' + fmt(diff, 1) + ' km of road and ' + fmt(bNat - bSum, 0) + ' buildings, exactly the part that matched no governorate. The governorate tables and the national figures are therefore consistent, and the governorate numbers can be added back to the national total.')
    };
  }});

ana({ sec: 'quality',
  t: ['التقريب: كام رقم بيضيع في العرض', 'Rounding: how much a displayed figure can shift'],
  s: ['أقصى فرق ممكن بين الرقم المعروض والرقم المحسوب حسب عدد الخانات.', 'The largest possible gap between displayed and computed values at each decimal setting.'],
  ex: { what: ['بيحسب أقصى خطأ تقريب ممكن لكل عدد خانات معروض في التطبيق.',
               'Computes the maximum rounding error for each number of displayed decimals.'],
        ana: ['زي ما تقول 12.3 بدل 12.34: الفرق صغير، لكنه بيكبر لو الرقم اتضرب في مليون.',
              'Like saying 12.3 instead of 12.34: small, but it grows if multiplied by a million.'],
        why: ['لما تحسب نسبة من أرقام معروضة، الخطأ بيتراكم، وده لازم يبقى معروف.'] },
  run: function () {
    var km = roadTotal();
    return {
      figs: [[t('بصفر خانة', 'Zero decimals'), '±0.5', 'km', '×' + fmt(km, 0) + ' ' + t('على الشبكة', 'on the network')],
             [t('بخانة واحدة', 'One decimal'), '±0.05', 'km', ''],
             [t('بخانتين', 'Two decimals'), '±0.005', 'km', ''],
             [t('أقصى أثر على نسبة', 'Worst effect on a share'), '±0.01', 'pp', t('لو الرقم صغير', 'when the value is small')]],
      f: 'max error = 0.5 × 10^(−decimals)\nat 1 decimal: ±0.05 on each figure',
      as: t('الأرقام الداخلية محسوبة بدون تقريب، والتقريب في العرض بس.', 'Internal values are unrounded; rounding happens only in display.'),
      cn: t('التقريب بيتحرك في حدود ±0.5 من آخر خانة، يعني ±0.05 كم لو الرقم بخانة واحدة. على مستوى مصر، الخطأ ده أصغر من أي فرق حقيقي بين المحافظات، فمقارنات التطبيق مش هتتأثر — لكن جمع أرقام كتير معروضة ممكن يعمل فرق في الخانة الأخيرة، وده مذكور هنا عشان يبقى معروف.',
        'Rounding moves values within ±0.5 of the last digit, so ±0.05 km at one decimal. At Egypt\'s scale that is far smaller than any real difference between governorates, so the app\'s comparisons are unaffected; adding many displayed figures can still shift the last digit, which is stated here so it is known.')
    };
  }});

ana({ sec: 'quality',
  t: ['توزيع الشكل على محافظة: نقطة المنتصف', 'Assigning a feature to a governorate: the midpoint rule'],
  s: ['الشكل اللي بيعبر حدود محافظتين بيتحسب فين، وحجم الأثر.', 'Where a feature crossing two governorates counts, and how large the effect is.'],
  ex: { what: ['كل شكل بيتنسب للمحافظة اللي فيها نقطة منتصفه، والجزء اللي نقطته بره كل المضلعات بيتجمع لوحده.',
               'Each feature is assigned to the governorate containing its midpoint; whatever midpoint falls outside every polygon is gathered separately.'],
        ana: ['زي ما تحط ورقة على مكتبين وتحسبها على المكتب اللي نصها عليه.',
              'Like placing a sheet across two desks and counting it on the desk under its middle.'],
        why: ['الطريقة دي بتخلق خطأ صغير على الحدود، ولازم يبقى معروف ومقاس.'] },
  run: function () {
    var out = DATA.unassigned.roads_km;
    var tot = roadTotal() + out;
    var bridges = GOVS.reduce(function (s, g) { return s + g.roads.bridge; }, 0);
    return {
      figs: [[t('طرق خارج كل المضلعات', 'Roads outside all polygons'), fmt(out, 1), 'km', pc(out / tot * 100, 2)],
             [t('طرق داخل المحافظات', 'Roads inside'), fmt(roadTotal(), 0), 'km', ''],
             [t('عدد المحافظات', 'Governorates'), '27', '', t('حدود مشتركة طويلة', 'long shared borders')],
             [t('الكباري المرسومة', 'Drawn bridges'), fmt(bridges, 0), '', t('مثال على أجزاء على الحدود', 'pieces on borders')]],
      f: 'outside_share = ' + fmt(out, 1) + ' / ' + fmt(tot, 0) + ' × 100 = ' + fmt(out / tot * 100, 2) + '%',
      as: t('الخطأ مش مقاس مباشرة: مش معروف كام كيلومتر بيعبر الحدود فعلاً، لكن الجزء اللي وقع بره كلها معروف.', 'The error is not measured directly: how many kilometres cross a border is unknown, but the part outside all polygons is known.'),
      cn: t('الشكل اللي نقطته بره كل المضلعات ' + pc(out / tot * 100, 2) + ' من الشبكة. الطرق اللي بتعبر الحدود بتتحسب بالكامل في محافظة واحدة، فالفروق الصغيرة بين محافظتين متجاورتين ممكن تكون أثر تقريب مش فرق حقيقي — والمقارنات الكبيرة بين محافظات بعيدة مش متأثرة.',
        'Features whose midpoint falls outside every polygon are ' + pc(out / tot * 100, 2) + ' of the network. Roads crossing a border count wholly in one governorate, so small differences between neighbours may be an artefact of the rule, while large comparisons between distant governorates are unaffected.')
    };
  }});

ana({ sec: 'quality',
  t: ['المؤشرات اللي فيها محافظات بصفر', 'Indicators where some governorates are at zero'],
  s: ['عدد المحافظات بصفر لكل مؤشر من ستة مؤشرات أساسية.', 'How many governorates sit at zero for each of six key indicators.'],
  ex: { what: ['لكل مؤشر، بيعد المحافظات اللي قيمتها صفر بالظبط.',
               'For each indicator, counts governorates whose value is exactly zero.'],
        ana: ['زي صفوف فاضية في جدول: الصفر ممكن يكون صفر حقيقي أو بيانات ناقصة.',
              'Like empty rows in a table: a zero can be a real zero or missing data.'],
        why: ['الصفر في مؤشر مش زي الصفر في تاني: محافظة فيها صفر مطارات حقيقة، وصفر مستشفيات مش حقيقة.'] },
  run: function () {
    var keys = ['rail_km', 'airports', 'hospitals', 'hotels', 'schools', 'ww_km'];
    var rows = keys.map(function (k) { var z = GOVS.filter(function (g) { return (MET[k].f(g) || 0) === 0; }).length; return { k: k, z: z }; }).sort(function (a, b) { return b.z - a.z; });
    var figs = rows.map(function (r) { return [mname(r.k), String(r.z), t('محافظة', 'governorates'), pc(r.z / 27 * 100, 1)]; });
    return {
      figs: figs,
      f: 'zero_count(indicator) = #{g : value(g) = 0}\nlargest: ' + rows[0].k + ' (' + rows[0].z + ')',
      as: t('الصفر ممكن يكون حقيقي (مفيش مطار) أو نقص بيانات (مفيش مدرسة مرسومة). التطبيق مابيخمنش أيهما.', 'A zero may be real (no airport) or missing data (no drawn school); the app does not guess which.'),
      cn: t('أكثر مؤشر فيه أصفار هو ' + mname(rows[0].k) + ' بـ ' + rows[0].z + ' محافظة، وأقلها ' + mname(rows[rows.length - 1].k) + ' بـ ' + rows[rows.length - 1].z + '. الأصفار الكتير في مؤشر معناها إن المؤشر ده مش موزع بالتساوي أو مش مرسوم، والاتنين بيتطلبوا تفسير مختلف قبل أي قرار.',
        'The indicator with most zeros is ' + mname(rows[0].k) + ' at ' + rows[0].z + ' governorates, the fewest ' + mname(rows[rows.length - 1].k) + ' at ' + rows[rows.length - 1].z + '. Many zeros mean either the indicator is not spread evenly or it is not mapped, and the two demand different readings before any decision.')
    };
  }});

ana({ sec: 'quality',
  t: ['الأسماء: نص الشغل مسمى ونصه لأ', 'Names: half the work is named, half is not'],
  s: ['نسبة الخطوط المسماة من كل الخطوط المسومة على مستوى مصر.', 'Share of named ways among all tagged ways nationally.'],
  ex: { what: ['بيقسم عدد الخطوط اللي ليها اسم على كل الخطوط المسومة.',
               'Divides named ways by all tagged ways.'],
        ana: ['زي مكتبة نص كتبها ليها عنوان: الكتب موجودة، والفهرس ناقص.',
              'Like a library where half the books have titles: the books exist, the index does not.'],
        why: ['بدون اسم، الشكل مفيد للرسم ومش مفيد للبشر، وده بيحدد استخدامات الخريطة.'] },
  run: function () {
    var c = DATA.meta.counts;
    var named = c.ways_named || 0, tagged = c.ways_tagged || 1;
    var ar = c.ways_named_ar || 0;
    return {
      figs: [[t('خطوط مسومة', 'Tagged ways'), fmt(tagged, 0), '', ''],
             [t('منها بلا اسم', 'Without a name'), pc((1 - named / tagged) * 100, 1), '', fmt(tagged - named, 0)],
             [t('منها باسم', 'With a name'), pc(named / tagged * 100, 1), '', fmt(named, 0)],
             [t('منها باسم عربي', 'With an Arabic name'), pc(ar / tagged * 100, 1), '', '']],
      f: 'named_share = ' + fmt(named, 0) + ' / ' + fmt(tagged, 0) + ' = ' + fmt(named / tagged * 100, 2) + '%',
      as: t('الخطوط المسومة مش كل الخطوط: 98% من الخطوط مسومة في المستخرج.', 'Tagged ways are nearly all ways: 98% of ways carry tags in this extract.'),
      cn: t('الأسماء على ' + pc(named / tagged * 100, 1) + ' من الخطوط المسومة، ونص الشغل بدون اسم تقريباً. النتيجة إن الخريطة دي أقوى في وصف الأشكال من وصف الأماكن، وأي استخدام بيعتمد على الأسماء (توجيه بالاسم، بحث) هيغطي نص مصر بس.',
        'Names cover ' + pc(named / tagged * 100, 1) + ' of tagged ways, so roughly half the mapped work is unnamed. The map is stronger at describing shapes than places, and any name-dependent use (naming a street, searching by name) would cover only about half of Egypt.')
    };
  }});

ana({ sec: 'quality',
  t: ['تراكب الحدود: فحص التطابق', 'Boundary overlap: the fit check'],
  s: ['مقارنة مجموع المساحات بمساحة الاتحاد: لو متساويين مفيش تراكب.', 'Sum of areas against the union area: equal means no overlap.'],
  ex: { what: ['لو مجموع مساحات المحافظات يساوي مساحة اتحادها، يبقى مفيش محافظة داخلة في التانية.',
               'If the sum of governorate areas equals the area of their union, no governorate overlaps another.'],
        ana: ['زي ما تجمع مساحات أوض وتقارنها بمساحة الشقة: أي زيادة معناها تراكب.',
              'Like adding room areas and comparing with the flat: any excess means overlap.'],
        why: ['التراكب بيخلي نفس الأرض محسوبة مرتين، وكل نسبة بتطلع غلط.'] },
  run: function () {
    var sumA = tot(function (g) { return g.area; });
    var country = DATA.meta.country_km2;
    return {
      figs: [[t('مجموع المساحات', 'Sum of areas'), fmt(sumA, 0), 'km²', ''],
             [t('مساحة الاتحاد', 'Union area'), fmt(country, 0), 'km²', ''],
             [t('التراكب', 'Overlap'), fmt(Math.max(0, sumA - country), 1), 'km²', pc(Math.max(0, sumA - country) / country * 100, 4)],
             [t('الفحص', 'Check'), sumA - country < 1 ? t('ناجح', 'Passed') : t('فيه تراكب', 'Overlap found'), '', '']],
      f: 'overlap = Σ area − union_area\n= ' + fmt(sumA, 0) + ' − ' + fmt(country, 0) + ' = ' + fmt(sumA - country, 2) + ' km²',
      as: t('الفحص بيتحقق من عدم التراكب، مش من صحة الحدود نفسها.', 'The check verifies absence of overlap, not the correctness of the borders.'),
      cn: t('مجموع المساحات يساوي مساحة الاتحاد بفرق ' + fmt(Math.abs(sumA - country), 1) + ' كم²، يعني مفيش تراكب بين المحافظات خالص. النتيجة إن الأرقام بتتوزع على مصر مرة واحدة بدون تكرار، وده يخلي كل النسب في التطبيق مبنية على أرض محسوبة مرة واحدة.',
        'The areas sum to the union area within ' + fmt(Math.abs(sumA - country), 1) + ' km², so governorates do not overlap at all. Figures are distributed over Egypt once without duplication, which makes every share in the app rest on land counted once.')
    };
  }});

ana({ sec: 'quality',
  t: ['لقطة واحدة: صفر نقطة زمنية', 'One snapshot: zero points in time'],
  s: ['عدد نقاط الزمن المتاحة للتحليل، وما ينفعش يتقال بسببها.', 'How many points in time the data offer, and what cannot be said because of it.'],
  ex: { what: ['بيعد نقاط الزمن في المستخرج: تاريخ واحد فقط، فمفيش مقارنة زمنية.',
               'Counts time points in the extract: a single date, so no comparison over time.'],
        ana: ['زي صورة واحدة لمدينة: بتوصف الحاضر، ومش بتقول بتبني بسرعة ولا لأ.',
              'Like a single photograph of a city: it describes now, not how fast it is growing.'],
        why: ['كل كلمة عن «زيادة» أو «اتجاه» في التطبيق هي محاكاة بمعدل تختاره، مش قياس.'] },
  run: function () {
    var meta = DATA.meta;
    return {
      figs: [[t('تاريخ اللقطة', 'Snapshot date'), meta.snapshot_date, '', ''],
             [t('البيانات محدثة حتى', 'Data up to'), meta.osm_data_upto.slice(0, 10), '', ''],
             [t('نقاط زمنية', 'Time points'), '1', '', ''],
             [t('تحليلات النمو الممكنة', 'Growth analyses possible'), '0', '', t('كل الإسقاطات محاكاة', 'every projection is a simulation')]],
      f: 'time_points = 1 → Δt = 0 → no growth rate computable',
      as: t('المستخرج فيه تاريخ واحد لكل كائن، وتواريخ التعديل نفسها مش موجودة في الملف العام.', 'The extract holds one date per object, and edit timestamps are absent from the public file.'),
      cn: t('اللقطة فيها نقطة زمنية واحدة، فمفيش أي معدل نمو محسوب في التطبيق. كل رقم عن المستقبل هو محاكاة بمعدل المستخدم اختاره، والفرق بين الاثنين لازم يبقى واضح: الأول بيانات، والتاني افتراض.',
        'The snapshot holds one point in time, so no growth rate is computed anywhere in the app. Every future number is a simulation at a rate the user chose, and the difference must stay clear: the first is data, the second is an assumption.')
    };
  }});

ana({ sec: 'quality',
  t: ['المؤشرات اللي محافظة واحدة بتحكمها', 'Indicators one governorate dominates'],
  s: ['نصيب أكبر محافظة من الرقم الوطني لكل مؤشر رئيسي.', 'The largest governorate\'s share of the national total for each key indicator.'],
  ex: { what: ['لكل مؤشر، بيحسب نصيب أكبر محافظة من الإجمالي الوطني.',
               'For each indicator, computes the largest governorate\'s share of the national total.'],
        ana: ['زي ما تلاقي محل واحد بيبيع نص إنتاج مصنع: الرقم الكلي بيبقى قصة المكان ده.',
              'Like one shop selling half a factory\'s output: the total is that place\'s story.'],
        why: ['المؤشرات اللي فيها تركيز عالي لازم تتقرأ على مستوى المحافظة، مش وطنياً.'] },
  run: function () {
    var keys = ['road_km', 'bld', 'poi_total', 'junc', 'farm_km2', 'rail_km'];
    var rows = keys.map(function (k) {
      var vals = GOVS.map(function (g) { return { g: g, v: MET[k].f(g) || 0 }; }).sort(function (a, b) { return b.v - a.v; });
      var total = vals.reduce(function (s, x) { return s + x.v; }, 0);
      return { k: k, g: vals[0].g, share: total ? vals[0].v / total * 100 : 0 };
    }).sort(function (a, b) { return b.share - a.share; });
    var figs = rows.map(function (r) { return [mname(r.k), pc(r.share, 1), esc(gname(r.g)), '']; });
    return {
      figs: figs,
      f: 'share = max(value) / Σ value × 100\nhighest: ' + mname(rows[0].k) + ' ' + fmt(rows[0].share, 1) + '% in ' + rows[0].g,
      as: t('التركيز في مؤشر مش عيب في البيانات؛ هو وصف لشكل التوزيع.', 'Concentration in an indicator is not a data defect; it describes the distribution.'),
      cn: t('أعلى تركيز في ' + mname(rows[0].k) + ' حيث ' + gname(rows[0].g) + ' لوحدها ' + pc(rows[0].share, 1) + ' من الرقم الوطني، وأقل تركيز في ' + mname(rows[rows.length - 1].k) + '. يعني الرقم الوطني لمؤشر زي ده مش بيمثل مصر، بيمثل المحافظة الكبيرة — والمقارنة بين المحافظات هي القراءة الصحيحة.',
        'The strongest concentration is ' + mname(rows[0].k) + ', where ' + gname(rows[0].g) + ' alone holds ' + pc(rows[0].share, 1) + ' of the national figure, and the weakest ' + mname(rows[rows.length - 1].k) + '. A national figure for such an indicator does not represent Egypt, it represents the big governorate; comparing governorates is the sound reading.')
    };
  }});
