/* Section 1 — the extract itself: what is in the file, and what is missing */
sec('extract', 'المستخرج نفسه: إيه اللي فيه وإيه اللي ناقص', 'The extract itself: what is in it, what is missing');

ana({ sec: 'extract',
  t: ['حجم المستخرج: كام كائن في الملف', 'Extract size: how many objects the file holds'],
  s: ['أعداد النقاط والخطوط والعلاقات في ملف PBF، وكم واحد منها عليه بيانات.', 'Node, way and relation counts in the PBF, and how many carry data.'],
  ex: { what: ['بيعد كل كائن في ملف الخريطة: نقطة (node)، خط (way)، علاقة (relation)، وبيعرف كام واحد عليه وسوم.',
               'Counts every object in the map file (nodes, ways, relations) and how many carry tags.'],
        ana: ['زي ما تعد صفحات كتاب وتشوف كام صفحة مكتوبة فعلاً.',
              'Like counting the pages of a book and seeing how many actually have writing.'],
        why: ['الحجم بيقول الطاقة اللي المستخرج فيها، مش جودة التغطية: ملف كبير ممكن يكون معظمه نقاط شكل بدون معنى.'] },
  run: function () {
    var c = DATA.meta.counts;
    var taggedPct = c.ways_tagged / c.ways * 100;
    return {
      figs: [[t('نقاط', 'Nodes'), fmt(21546568), '', 'OSM PBF · 2026-12-26'],
             [t('خطوط (ways)', 'Ways'), fmt(2436937), '', 'OSM PBF · 2026-12-26'],
             [t('علاقات', 'Relations'), fmt(6912), '', 'OSM PBF · 2026-12-26'],
             [t('خطوط عليها وسوم', 'Tagged ways'), pc(taggedPct, 1), '', fmt(c.ways_tagged) + ' / ' + fmt(c.ways)],
             [t('خطوط عليها اسم', 'Named ways'), pc(c.ways_named / c.ways * 100, 1), '', fmt(c.ways_named)]],
      f: 'tagged_share = tagged_ways / ways × 100\n= ' + fmt(c.ways_tagged) + ' / ' + fmt(c.ways) + ' × 100 = ' + fmt(taggedPct, 2) + '%',
      as: t('الأعداد بعدّ مباشر لكل كائن في الملف، ومفيش تقدير.', 'Counts are direct over every object in the file, with no estimate.'),
      cn: t('من ' + fmt(c.ways, 0) + ' خط في الملف، ' + pc(taggedPct, 1) + ' عليهم وسوم والباقي هندسة خام. يعني الشغل الحقيقي متركز في جزء من الملف، والباقي نقاط بترسم شكل الطريق بس.',
        'Of ' + fmt(c.ways, 0) + ' ways in the file, ' + pc(taggedPct, 1) + ' carry tags and the rest is raw geometry: the real content sits in part of the file, the rest only draws shapes.')
    };
  }});

ana({ sec: 'extract',
  t: ['الأسماء العربية مقابل الإنجليزية', 'Arabic names against English names'],
  s: ['نسبة الخطوط اللي ليها name:ar مقابل name:en، والفرق بينهم.', 'Share of ways with name:ar against name:en, and the gap between them.'],
  ex: { what: ['بيعد الخطوط اللي ليها اسم عربي مكتوب، واللي ليها اسم إنجليزي، ويقارن النسبتين.',
               'Counts ways with an Arabic name and ways with an English name, and compares the two shares.'],
        ana: ['زي لافتة مكتوبة بلغتين: لو نسخة واحدة ناقصة، الزائر اللي بيقرا التانية بس هو اللي هيفهم.',
              'Like a bilingual sign: with one language missing, only the visitor who reads the other can follow it.'],
        why: ['التطبيق عربي وإنجليزي، ولو الأسماء في الخريطة بلغة واحدة فالمستخدم التاني هيشوف أرقام بدون أسماء.'] },
  run: function () {
    var c = DATA.meta.counts;
    var ar = c.ways_named_ar, en = c.ways_named_en, nm = c.ways_named;
    return {
      figs: [[t('خطوط باسم', 'Named ways'), fmt(nm), '', 'name=*'],
             [t('باسم عربي', 'With Arabic name'), pc(ar / nm * 100, 1), '', fmt(ar)],
             [t('باسم إنجليزي', 'With English name'), pc(en / nm * 100, 1), '', fmt(en)],
             [t('الفرق', 'Gap'), fmt(ar - en), t('خط', 'ways'), 'name:ar − name:en']],
      f: 'arabic_share = ' + fmt(ar) + ' / ' + fmt(nm) + ' = ' + fmt(ar / nm * 100, 2) + '%\nenglish_share = ' + fmt(en) + ' / ' + fmt(nm) + ' = ' + fmt(en / nm * 100, 2) + '%\ndiff = ' + fmt(ar - en) + ' ways',
      as: t('الوسمين مستقلين: خط ممكن يكون ليه الاتنين أو واحد أو ولا واحد.', 'The two tags are independent: a way may have both, one, or neither.'),
      cn: t('الاسم العربي موجود على ' + pc(ar / nm * 100, 1) + ' من الخطوط المسماة، والإنجليزي على ' + pc(en / nm * 100, 1) + '. الفرق ' + fmt(Math.abs(ar - en)) + ' خط بس، يعني الرسم في مصر شبه ثنائي اللغة، ومشكلة التطبيق مش في نقص لغة.',
        'Arabic names cover ' + pc(ar / nm * 100, 1) + ' of named ways and English ' + pc(en / nm * 100, 1) + '. The gap is only ' + fmt(Math.abs(ar - en)) + ' ways, so mapping in Egypt is close to bilingual and language coverage is not the app\'s problem.')
    };
  }});

ana({ sec: 'extract',
  t: ['الطرق اللي بدون اسم', 'Roads with no name'],
  s: ['نسبة الطرق بدون name ولا ref على المستوى الوطني وأعلى وأقل محافظة.', 'Share of roads with neither name nor ref nationally, and the highest and lowest governorate.'],
  ex: { what: ['بيحسب نسبة الطرق اللي مالهاش اسم ولا رقم طريق، على مستوى مصر وعلى مستوى كل محافظة.',
               'Computes the share of road ways with neither a name nor a road reference, nationally and per governorate.'],
        ana: ['زي شوارع في حي جديد بدون لافتات: الشارع موجود في الواقع، ومش موجود في أي دليل.',
              'Like streets in a new district with no signs: they exist, but no directory lists them.'],
        why: ['الاسم هو اللي بيخلي الطريق قابل للاستخدام في البحث والتوجيه، ونقصه بيقيس جودة الرسم.'] },
  run: function () {
    var totN = natSum('road_km');
    var unnamedKm = 0; GOVS.forEach(function (g) { unnamedKm += g.roads.unnamed / g.roads.count * g.roads.km; });
    var v = GOVS.map(function (g) { return { g: g, v: MET.road_unnamed.f(g) }; }).sort(function (a, b) { return a.v - b.v; });
    return {
      figs: [[t('بدون اسم (مصر)', 'Unnamed (Egypt)'), pc(unnamedKm / totN * 100, 1), '', t('تقدير بالطول', 'length-weighted')],
             [t('أقل محافظة', 'Lowest governorate'), pc(v[0].v, 1), '', esc(gname(v[0].g))],
             [t('أعلى محافظة', 'Highest governorate'), pc(v[v.length - 1].v, 1), '', esc(gname(v[v.length - 1].g))],
             [t('الفرق', 'Gap'), fmt(v[v.length - 1].v - v[0].v, 1), 'pp', 'max − min']],
      f: 'national = Σ unnamed_km / Σ road_km × 100 = ' + fmt(unnamedKm, 0) + ' / ' + fmt(totN, 0) + ' = ' + fmt(unnamedKm / totN * 100, 2) + '%\nrange = ' + fmt(v[v.length - 1].v, 1) + '% − ' + fmt(v[0].v, 1) + '% = ' + fmt(v[v.length - 1].v - v[0].v, 1) + ' pp',
      as: t('الرقم الوطني مرجّح بالطول: مجموع كيلومترات الطرق بدون اسم مقسوم على كل الكيلومترات. الطرق بدون ref وبدون name مع بعض.',
            'The national figure is length-weighted: kilometres of unnamed roads over all kilometres, counting roads with neither ref nor name.'),
      cn: t('أقل من نصف الطرق في مصر ليها اسم (' + pc(v[0].v, 1) + ' بدون اسم في أحسن محافظة)، والفرق بين المحافظات ' + fmt(v[v.length - 1].v - v[0].v, 1) + ' نقطة. النسبة العالية في المحافظات الصحراوية طبيعية للتراك، لكن نسب عالية في محافظات مأهولة معناها إن الرسم اتم بأدوات استيراد بدون أسماء.',
        'Fewer than half of Egypt\'s roads are named (' + pc(v[0].v, 1) + ' unnamed even in the best governorate), and governorates differ by ' + fmt(v[v.length - 1].v - v[0].v, 1) + ' points. High shares in desert governorates are expected for tracks, but high shares in populated ones mean bulk imports without names.')
    };
  }});

ana({ sec: 'extract',
  t: ['تغطية استخدام الأرض: قد إيه من مصر مصنّف', 'Land-use coverage: how much of Egypt is classified'],
  s: ['مساحة المضلعات المصنّفة (landuse) كنسبة من مساحة كل محافظة.', 'Area of classified land-use polygons as a share of each governorate area.'],
  ex: { what: ['بيحسب نسبة مساحة المحافظة اللي مغطاة بمضلع landuse بأي نوع.',
               'Computes the share of the governorate area covered by a land-use polygon of any type.'],
        ana: ['زي خريطة استخدام أرض لمدينة: الأجزاء الملوّنة معروفة، والباقي مش معروف مش فاضي.',
              'Like a city land-use map: the coloured parts are known, the rest is unknown rather than empty.'],
        why: ['كل رقم عن الزراعة أو العمران مبني على التغطية دي، فلازم تعرف حجمها قبل ما تثق فيه.'] },
  run: function () {
    var area = tot(function (g) { return g.area; });
    var lu = tot(function (g) { return g.lu.area; });
    var v = GOVS.map(function (g) { return { g: g, v: MET.lu_cov.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    return {
      figs: [[t('تغطية مصر', 'Egypt coverage'), pc(lu / area * 100, 1), '', fmt(lu, 0) + ' / ' + fmt(area, 0) + ' km²'],
             [t('أعلى محافظة', 'Highest'), pc(v[0].v, 1), '', esc(gname(v[0].g))],
             [t('وسيط المحافظات', 'Median'), pc(med(v.map(function (x) { return x.v; })), 1), '', t('27 محافظة', '27 governorates')],
             [t('أقل محافظة', 'Lowest'), pc(v[v.length - 1].v, 2), '', esc(gname(v[v.length - 1].g))]],
      f: 'coverage = Σ landuse_area / Σ area × 100\n= ' + fmt(lu, 0) + ' / ' + fmt(area, 0) + ' × 100 = ' + fmt(lu / area * 100, 2) + '%',
      as: t('الفراغ مش أرض فاضية: هو أرض مفيش عليها تصنيف في المستخرج.', 'A gap is not empty land: it is land with no classification in the extract.'),
      cn: t('أقل من ' + pc(lu / area * 100, 0) + ' من مساحة مصر مصنّف، وأعلى محافظة ' + pc(v[0].v, 1) + ' وأقلها ' + pc(v[v.length - 1].v, 2) + '. يعني أي جملة عن «الأرض الزراعية في مصر» من المصدر ده بتوصف جزء صغير جداً، والرقم الوطني بيقلل الزراعة بشدة.',
        'Under ' + pc(lu / area * 100, 0) + ' of Egypt is classified, from ' + pc(v[0].v, 1) + ' in the best governorate to ' + pc(v[v.length - 1].v, 2) + ' in the worst. Any sentence about "Egypt\'s farmland" from this source describes a very small part, and the national figure understates farming sharply.')
    };
  }});

ana({ sec: 'extract',
  t: ['نوع سطح الطريق: مجهول في معظم الشبكة', 'Road surface: unknown on most of the network'],
  s: ['نسبة الطرق اللي سطحها مكتوب، والمرصوف بين المعروف فقط.', 'Share of roads with a surface tag, and the paved share among the known ones.'],
  ex: { what: ['بيحسب نسبة الطرق اللي عليها وسم surface، وبعدين جوه الجزء المعروف بس نسبة المرصوف.',
               'Computes the share of roads carrying a surface tag, then the paved share inside that known part only.'],
        ana: ['زي ما تسأل عن حالة طريق وحد يجاوبك عن ربع الطريق بس، وتعمم الجواب على الكل.',
              'Like asking about a road\'s condition and getting an answer for a quarter of it, then applying it to all.'],
        why: ['ده أشهر غلط في تحليل الخرائط: نسبة محسوبة على جزء معروف بتتعرض كأنها نسبة الكل.'] },
  run: function () {
    var cov = GOVS.map(function (g) { return MET.surf_cov.f(g); });
    var known = 0, paved = 0;
    GOVS.forEach(function (g) { known += g.roads.paved + g.roads.unpaved; paved += g.roads.paved; });
    var km = natSum('road_km');
    return {
      figs: [[t('سطح معروف', 'Surface known'), pc(known / km * 100, 2), '', fmt(known, 0) + ' / ' + fmt(km, 0) + ' km'],
             [t('مرصوف بين المعروف', 'Paved among known'), pc(known ? paved / known * 100 : 0, 1), '', fmt(paved, 0) + ' km'],
             [t('أعلى تغطية سطح', 'Best coverage'), pc(Math.max.apply(null, cov), 1), '', 'max'],
             [t('وسيط التغطية', 'Median coverage'), pc(med(cov), 1), '', '27']],
      f: 'coverage = (paved_km + unpaved_km) / road_km × 100\n= ' + fmt(known, 0) + ' / ' + fmt(km, 0) + ' = ' + fmt(known / km * 100, 2) + '%\npaved|known = ' + fmt(paved, 0) + ' / ' + fmt(known, 0) + ' = ' + fmt(known ? paved / known * 100 : 0, 1) + '%',
      as: t('المرصوف محسوب من قيم surface المعروفة فقط، ومفيش أي استنتاج للباقي.', 'The paved share uses known surface values only, with no inference for the rest.'),
      cn: t('سطح الطريق معروف على ' + pc(known / km * 100, 2) + ' من الشبكة بس. يعني السؤال «كام كيلومتر مرصوف في مصر» مالوش جواب من المصدر، والجواب اللي ممكن يتقال (' + pc(known ? paved / known * 100 : 0, 1) + ') بيوصف الجزء المعروف بس، ومش ممثل بالضرورة.',
        'Surface is known for only ' + pc(known / km * 100, 2) + ' of the network. So "how many kilometres of Egypt are paved" has no answer from this source; the answer that can be given (' + pc(known ? paved / known * 100 : 0, 1) + ') describes only the known part and may not be representative.')
    };
  }});

ana({ sec: 'extract',
  t: ['الأشياء اللي وقعت خارج حدود المحافظات', 'Features that fall outside the governorate polygons'],
  s: ['طول الطرق وعدد المباني اللي ملقاتش محافظة، كنسبة من الإجمالي.', 'Road length and building count that matched no governorate, as a share of the total.'],
  ex: { what: ['كل شكل بيتنسب لمحافظة بنقطة في نصه؛ الجزء اللي نقطته وقعت خارج كل المضلعات بيتجمع لوحده هنا.',
               'Each feature is assigned by its midpoint; whatever midpoint falls outside every polygon is gathered here.'],
        ana: ['زي أوراق في ملف مش داخلة تحت أي قسم: مش ضايعة، لكن محتاجة قسم.',
              'Like papers in a file that fit no section: not lost, but they need a section.'],
        why: ['لو النسبة كبيرة يبقى فيه خلل في الحدود، ولو صغيرة يبقى التوزيع على المحافظات سليم.'] },
  run: function () {
    var ua = DATA.unassigned, km = natSum('road_km'), bld = natSum('bld');
    var pctKm = ua.roads_km / (km + ua.roads_km) * 100, pctB = ua.bld / (bld + ua.bld) * 100;
    return {
      figs: [[t('طرق خارج الحدود', 'Roads outside'), fmt(ua.roads_km, 1), 'km', pc(pctKm, 2)],
             [t('مباني خارج الحدود', 'Buildings outside'), fmt(ua.bld, 0), '', pc(pctB, 2)],
             [t('نقاط خدمات خارج الحدود', 'Service points outside'), fmt(ua.poi, 0), '', t('من 9 فئات', 'nine categories')],
             [t('حدود المحافظات', 'Governorate polygons'), fmt(27), '', t('من نفس المستخرج', 'from the same extract')]],
      f: 'share = outside / (inside + outside) × 100\nroads: ' + fmt(ua.roads_km, 1) + ' / (' + fmt(km, 0) + ' + ' + fmt(ua.roads_km, 1) + ') = ' + fmt(pctKm, 3) + '%',
      as: t('التناسب بنقطة منتصف الشكل، فالشكل اللي بيعبر حدود محافظتين بيتحسب في واحدة بس.', 'Assignment uses the feature midpoint, so a feature crossing two governorates counts in one only.'),
      cn: t('أقل من ربع في المية من الطرق و' + pc(pctB, 2) + ' من المباني وقعت خارج المضلعات. النسبة الصغيرة دي معناها إن حدود المحافظات مغطية مصر كلها تقريباً، والتوزيع على 27 محافظة سليم مش تقريبي.',
        'Under a quarter of one percent of roads and ' + pc(pctB, 2) + ' of buildings fell outside the polygons. Such a small share means the boundaries cover almost all of Egypt, so splitting the country into 27 governorates is sound rather than approximate.')
    };
  }});
