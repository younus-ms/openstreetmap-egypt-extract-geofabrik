/* Section 6 — services (part A) */
sec('poi', 'الخدمات ونقاط الاهتمام', 'Services and points of interest');

ana({ sec: 'poi',
  t: ['الخدمات بفئاتها: مين الأكبر', 'Services by category: which is largest'],
  s: ['عدد النقاط في كل فئة من الفئات التسع، ونصيبها.', 'Point counts in each of the nine categories, and their shares.'],
  ex: { what: ['بيعد نقاط OSM في الفئات التسع (مرافق، محلات، سياحة، مكاتب، صحة، ترفيه، تاريخي، حرف، طوارئ).',
               'Counts OSM points in the nine categories (amenity, shop, tourism, office, healthcare, leisure, historic, craft, emergency).'],
        ana: ['زي ما تعد لافتات المحلات والخدمات في مدينة وتصنفها بنوعها.',
              'Like counting shop and service signs in a city and sorting them by type.'],
        why: ['التوزيع بين الفئات بيقول إيه اللي الناس رسمته، وإيه اللي لسه مش مرسوم.'] },
  run: function () {
    var rows = POI_MAIN.map(function (c) { return { c: c, n: GOVS.reduce(function (s, g) { return s + poiCat(g, c); }, 0) }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = rows.reduce(function (s, r) { return s + r.n; }, 0);
    var figs = rows.map(function (r) { return [r.c, fmt(r.n, 0), '', pc(r.n / tot * 100, 1)]; });
    return {
      figs: figs,
      f: 'total = ' + fmt(tot, 0) + ' points\n' + rows[0].c + ' = ' + pc(rows[0].n / tot * 100, 1) + ' of them',
      as: t('الفئات التسع مش كل أنواع النقاط: أبراج الكهرباء والحواجز والسكك مش داخلة.', 'These nine categories are not all point types: power towers, barriers and railway furniture are excluded.'),
      cn: t('إجمالي نقاط الخدمات ' + fmt(tot, 0) + '، وأكبرها ' + rows[0].c + ' بـ ' + pc(rows[0].n / tot * 100, 1) + '، وأصغرها ' + rows[rows.length - 1].c + ' بـ ' + pc(rows[rows.length - 1].n / tot * 100, 2) + '. التركيز على فئة واحدة معناه إن تفصيل الرسم متفاوت: خدمات معينة مرسومة بغزارة وتانية شبه غايبة، فمقارنة الفئات ببعضها بتقيس اهتمام المساهمين مش وفرة الخدمة.',
        'Total service points are ' + fmt(tot, 0) + ', led by ' + rows[0].c + ' at ' + pc(rows[0].n / tot * 100, 1) + ' and smallest ' + rows[rows.length - 1].c + ' at ' + pc(rows[rows.length - 1].n / tot * 100, 2) + '. One category dominating means uneven mapping: some services are mapped abundantly and others barely, so comparing categories measures mapper interest, not service supply.')
    };
  }});

ana({ sec: 'poi',
  t: ['أكثر عشر خدمات مرسومة في مصر', 'The ten most mapped amenities in Egypt'],
  s: ['أنواع amenity الأكثر عدداً، ونصيبها من كل المرافق.', 'The most frequent amenity values and their share of all amenities.'],
  ex: { what: ['بيرتب قيم amenity (مدرسة، مسجد، صيدلية، مطعم…) حسب العدد على مستوى مصر.',
               'Ranks amenity values (school, place of worship, pharmacy, restaurant…) by national count.'],
        ana: ['زي ما تعمل قايمة بأكتر الحاجات المتكررة في شارع: بتعرف شكل المكان من غير زيارة.',
              'Like listing the most repeated things on a street: you learn the place\'s shape without visiting.'],
        why: ['الترتيب بيكشف إن بعض الخدمات المهمة (مستشفيات، جامعات) قليلة جداً في الرسم.'] },
  run: function () {
    var m = {};
    GOVS.forEach(function (g) { for (var k in (g.poi.amenity || {})) m[k] = (m[k] || 0) + g.poi.amenity[k]; });
    var rows = Object.keys(m).map(function (k) { return { k: k, n: m[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = rows.reduce(function (s, r) { return s + r.n; }, 0);
    var figs = rows.slice(0, 10).map(function (r) { return [r.k, fmt(r.n, 0), '', pc(r.n / tot * 100, 1)]; });
    return {
      figs: figs,
      f: 'total amenity = ' + fmt(tot, 0) + '\ntop ten = ' + pc(rows.slice(0, 10).reduce(function (s, r) { return s + r.n; }, 0) / tot * 100, 1) + ' of all amenities',
      as: t('النقاط بس: المرافق المرسومة كمضلع مش محسوبة هنا.', 'Points only: amenities drawn as polygons are not counted here.'),
      cn: t('أعلى عشر قيم بتشيل ' + pc(rows.slice(0, 10).reduce(function (s, r) { return s + r.n; }, 0) / tot * 100, 1) + ' من المرافق، وأولها ' + rows[0].k + '. ده معناه إن الرسم بيركز على عناصر يومية متكررة، والخدمات الكبيرة والمؤسسية (مستشفى، جامعة، محكمة) أقل بكثير — وده حد على أي تحليل خدمي.',
        'The top ten values hold ' + pc(rows.slice(0, 10).reduce(function (s, r) { return s + r.n; }, 0) / tot * 100, 1) + ' of amenities, led by ' + rows[0].k + '. Mapping concentrates on everyday repeated features, while large institutional services (hospital, university, court) are far thinner: a limit on any service analysis.')
    };
  }});

ana({ sec: 'poi',
  t: ['كثافة الخدمات: أعلى 5 محافظات', 'Service density: top five governorates'],
  s: ['عدد نقاط الخدمات لكل 100 كم²، وترتيب المحافظات.', 'Service points per 100 km², with governorates ranked.'],
  ex: { what: ['بيحسب نقاط الخدمات مقسومة على مساحة المحافظة × 100.',
               'Computes service points divided by governorate area, times 100.'],
        ana: ['زي ما تحسب كام محل وخدمة في كل كيلومتر مربع: بيركز على الأماكن النشطة.',
              'Like counting shops and services per square kilometre: it concentrates on active places.'],
        why: ['بيخلي المقارنة عادلة بين محافظة صغيرة كثيفة ومحافظة صحراوية كبيرة.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.poi_dens.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    var nat = natSum('poi_total') / (tot(function (g) { return g.area; }) / 100);
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.v, 1), 'per 100 km²', fmt(poiMain(x.g), 0) + t(' نقطة', ' points')]; });
    figs.push([t('مصر كلها', 'Egypt'), fmt(nat, 1), 'per 100 km²', '']);
    return {
      figs: figs,
      f: 'density(g) = points / (area/100)\nnational = ' + fmt(nat, 2),
      as: t('الكثافة بتقيس رسم الخدمات مش توفيرها.', 'Density measures mapped services, not their supply.'),
      cn: t('أعلى كثافة في ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ') وأقلها في ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 3) + ')، بفرق ' + fmt(v[0].v / (v[v.length - 1].v || 0.001), 0) + ' ضعف. الفرق ده مش توفير خدمات، هو فرق رسم: الخدمات في المدن مرسومة، وفي الصحرا مش موجودة أصلاً على الخريطة.',
        'The highest density is ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ') and the lowest ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 3) + '), a factor of ' + fmt(v[0].v / (v[v.length - 1].v || 0.001), 0) + '. That is not a difference in services but in mapping: city services are drawn, desert ones were never on the map.')
    };
  }});

ana({ sec: 'poi',
  t: ['تركيز الخدمات: كام محافظة بتشيل نص النقاط؟', 'Service concentration: how few governorates hold half the points?'],
  s: ['نصيب أكبر المحافظات من نقاط الخدمات، ومؤشر التركيز.', 'The largest governorates\' share of service points, and a concentration index.'],
  ex: { what: ['بيرتب المحافظات بعدد نقاط الخدمات ويحسب نصيب أكبرها ومؤشر HHI.',
               'Ranks governorates by service points and computes top shares and an HHI.'],
        ana: ['زي ما تشوف نص مطاعم المدينة في شارع واحد: التركيز بيوصف شكل النشاط.',
              'Like seeing half a city\'s restaurants on one street: concentration describes the shape of activity.'],
        why: ['التركيز العالي معناه إن الرقم الوطني بيوصف مدينة واحدة تقريباً.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: poiMain(g) }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    var shares = v.map(function (x) { return x.n / tot; });
    var h = hhi(shares) * 10000;
    var acc = 0, k = 0;
    while (acc < 0.5 && k < v.length) { acc += shares[k]; k++; }
    return {
      figs: [[t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), pc(shares[0] * 100, 1), '', fmt(v[0].n, 0) + ' ' + t('نقطة', 'points')],
             [t('نص النقاط في', 'Half the points in'), String(k), t('محافظة', 'governorates'), ''],
             [t('أعلى 3', 'Top three'), pc(shares.slice(0, 3).reduce(function (a, b) { return a + b; }, 0) * 100, 1), '', ''],
             [t('HHI', 'HHI'), fmt(h, 0), '', t('من 10,000', 'of 10,000')]],
      f: 'HHI = Σ share² × 10,000 = ' + fmt(h, 0) + '\ncumulative to 50%: ' + k,
      as: t('HHI محسوب على 27 محافظة؛ 370 متساوٍ تماماً، وفوق 2500 تركيز عالي.', 'HHI over 27 units: 370 is perfectly even, above 2,500 is highly concentrated.'),
      cn: t('نص نقاط الخدمات في ' + k + ' محافظات من 27، ومؤشر التركيز ' + fmt(h, 0) + ' (' + (h > 2500 ? 'تركيز عالي' : h > 1500 ? 'متوسط' : 'متقارب') + '). ده معناه إن الرقم الوطني للخدمات بيوصف القاهرة الكبرى بالأساس، وأي خطة مبنية عليه هتكون مبنية على مدينة واحدة.',
        'Half the service points sit in ' + k + ' of 27 governorates with an HHI of ' + fmt(h, 0) + ' (' + (h > 2500 ? 'highly concentrated' : h > 1500 ? 'moderate' : 'even') + '). The national service figure therefore describes Greater Cairo above all, and any plan built on it is built on one city.')
    };
  }});

ana({ sec: 'poi',
  t: ['المدارس: العدد والكثافة', 'Schools: count and density'],
  s: ['عدد المدارس المرسومة كنقطة، وأعلى المحافظات، والمدارس لكل 1000 مبنى.', 'Drawn school points, the leading governorates, and schools per 1,000 buildings.'],
  ex: { what: ['بيعد النقاط الموسومة amenity=school ويقارنها بعدد المباني.',
               'Counts points tagged amenity=school and compares them with building counts.'],
        ana: ['زي ما تعد بوابات المدارس في مدينة: كل بوابة مدرسة واحدة.',
              'Like counting school gates in a city: each gate is one school.'],
        why: ['نسبة المدارس للمباني بتقول حاجة عن تغطية التعليم المرسومة، مع العلم إن مدارس كتير مرسومة كمضلع.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.schools.f(g), per: g.bld.count ? MET.schools.f(g) / g.bld.count * 1000 : 0 }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    return {
      figs: [[t('مدارس', 'Schools'), fmt(tot, 0), '', 'amenity=school'],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].n, 0), '', fmt(v[0].per, 1) + ' /1000 ' + t('مبنى', 'buildings')],
             [t('لكل 1000 مبنى', 'Per 1,000 buildings'), fmt(tot / natSum('bld') * 1000, 2), '', ''],
             [t('محافظات بلا مدارس', 'Governorates with none'), String(v.filter(function (x) { return x.n === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'schools = ' + fmt(tot, 0) + '\nper 1000 buildings = ' + fmt(tot, 0) + ' / ' + fmt(natSum('bld'), 0) + ' × 1000 = ' + fmt(tot / natSum('bld') * 1000, 2),
      as: t('مدارس كتير مرسومة كمضلع مش نقطة، فالعدد أقل من الحقيقي.', 'Many schools are drawn as polygons, not points, so the count is below reality.'),
      cn: t('المدارس المرسومة كنقطة ' + fmt(tot, 0) + '، أي ' + fmt(tot / natSum('bld') * 1000, 2) + ' مدرسة لكل 1000 مبنى، وأكبرها في ' + gname(v[0].g) + '. الرقم بيقيس رسم المدارس كنقاط، ومقارنة المحافظات بيه سليمة، لكن استخدامه كعدد مدارس في مصر هيقلل الرقم الحقيقي بمرات.',
        'Schools drawn as points number ' + fmt(tot, 0) + ', or ' + fmt(tot / natSum('bld') * 1000, 2) + ' per 1,000 buildings, most in ' + gname(v[0].g) + '. The figure measures schools mapped as points; comparing governorates with it is sound, using it as Egypt\'s school count would understate reality several times over.')
    };
  }});

ana({ sec: 'poi',
  t: ['مستشفيات مقابل صيدليات: شكل النظام الصحي', 'Hospitals against pharmacies: the shape of the health system'],
  s: ['نسبة المستشفيات للصيدليات والعيادات في كل محافظة.', 'The hospital-to-pharmacy and clinic ratio in each governorate.'],
  ex: { what: ['بيقارن عدد المستشفيات بعدد الصيدليات والعيادات في كل محافظة.',
               'Compares hospital counts with pharmacy and clinic counts per governorate.'],
        ana: ['زي ما تقارن عدد المستشفيات بعدد الصيدليات في مدينة: الأولى بتعالج، والتانية بتصرف.',
              'Like comparing hospitals with pharmacies in a city: the first treats, the second dispenses.'],
        why: ['النسبة بتقول شكل الرعاية المرسومة: مراكز كبيرة قليلة ولا شبكة صيدليات واسعة.'] },
  run: function () {
    var h = GOVS.reduce(function (s, g) { return s + MET.hospitals.f(g); }, 0);
    var p = GOVS.reduce(function (s, g) { return s + MET.pharmacies.f(g); }, 0);
    var c = GOVS.reduce(function (s, g) { return s + poiN(g, 'amenity', 'clinic') + poiN(g, 'amenity', 'doctors'); }, 0);
    var v = GOVS.map(function (g) { return { g: g, h: MET.hospitals.f(g), p: MET.pharmacies.f(g) }; }).filter(function (x) { return x.h > 0; })
      .map(function (x) { return { g: x.g, r: x.p / x.h }; }).sort(function (a, b) { return b.r - a.r; });
    return {
      figs: [[t('مستشفيات', 'Hospitals'), fmt(h, 0), '', 'amenity=hospital'],
             [t('صيدليات', 'Pharmacies'), fmt(p, 0), '', 'amenity=pharmacy'],
             [t('عيادات وأطباء', 'Clinics and doctors'), fmt(c, 0), '', 'amenity=clinic/doctors'],
             [t('صيدلية لكل مستشفى', 'Pharmacies per hospital'), fmt(p / (h || 1), 1), '', '']],
      f: 'pharmacies / hospitals = ' + fmt(p, 0) + ' / ' + fmt(h, 0) + ' = ' + fmt(p / (h || 1), 1),
      as: t('المستشفيات الكبيرة مرسومة كمضلع غالباً، فعدد المستشفيات كنقاط أقل من الحقيقي.', 'Large hospitals are often drawn as polygons, so the hospital point count is below reality.'),
      cn: t('فيه ' + fmt(p, 0) + ' صيدلية مقابل ' + fmt(h, 0) + ' مستشفى، أي ' + fmt(p / (h || 1), 1) + ' صيدلية لكل مستشفى، وأعلى محافظة في النسبة ' + (v.length ? gname(v[0].g) : '—') + '. النسبة دي مش خلل صحي بالضرورة: الصيدلية أصغر وأسهل في الرسم، لكن الفرق الكبير معناه إن صورة النظام الصحي من المصدر مش متوازنة، والمستشفيات هي الجزء الناقص.',
        'There are ' + fmt(p, 0) + ' pharmacies against ' + fmt(h, 0) + ' hospitals, ' + fmt(p / (h || 1), 1) + ' pharmacies per hospital, highest in ' + (v.length ? gname(v[0].g) : '—') + '. That is not necessarily a health problem: a pharmacy is smaller and easier to map, but the wide gap means the source\'s picture of the health system is unbalanced, with hospitals the missing part.')
    };
  }});

ana({ sec: 'poi',
  t: ['دور العبادة: عدد بلا تفريق', 'Places of worship: a count without a split'],
  s: ['عدد دور العبادة المرسومة، وأعلى المحافظات، وما لا يقوله الوسم.', 'Drawn places of worship, the leading governorates, and what the tag does not say.'],
  ex: { what: ['بيعد النقاط الموسومة amenity=place_of_worship، وبيوضح إن الوسم مش بيقول الدين.',
               'Counts points tagged amenity=place_of_worship and notes that the tag carries no religion.'],
        ana: ['زي ما تعد أبواب الجوامع والكنائس مع بعض: العدد الكلي معروف، والتفصيل لأ.',
              'Like counting mosque and church doors together: the total is known, the split is not.'],
        why: ['دور العبادة من أشهر العلامات في الحواري، فعددها مؤشر قوي على تفصيل الرسم.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.worship.f(g) }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    var mosq = GOVS.reduce(function (s, g) { return s + (g.bld.type.mosque ? g.bld.type.mosque[0] : 0); }, 0);
    return {
      figs: [[t('دور عبادة (نقاط)', 'Worship places (points)'), fmt(tot, 0), '', 'amenity=place_of_worship'],
             [t('مباني موسومة مسجد', 'Buildings tagged mosque'), fmt(mosq, 0), '', 'building=mosque'],
             [t('أعلى محافظة', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].n, 0), '', ''],
             [t('لكل 1000 مبنى', 'Per 1,000 buildings'), fmt(tot / natSum('bld') * 1000, 1), '', '']],
      f: 'worship points = ' + fmt(tot, 0) + '\nper 1000 buildings = ' + fmt(tot / natSum('bld') * 1000, 2),
      as: t('الوسم مش بيقول الدين، والتفريق بين مسجد وكنيسة غير ممكن من المصدر بدون وسوم تانية غير موثوقة.', 'The tag does not carry religion; separating mosques from churches is not possible from this source without unreliable secondary tags.'),
      cn: t('دور العبادة المرسومة كنقاط ' + fmt(tot, 0) + '، وأكبرها في ' + gname(v[0].g) + '، مقابل ' + fmt(mosq, 0) + ' مبنى موسوم مسجد. الفرق بين الرقمين بيقول إن جزء كبير مرسوم كنقطة وجزء كمبنى، وأي تحليل ديني من المصدر ده مش ممكن — والمصدر نفسه مش بينفي وجود الكنايس، هو بس مش بيفرّق.',
        'Places of worship mapped as points total ' + fmt(tot, 0) + ', most in ' + gname(v[0].g) + ', against ' + fmt(mosq, 0) + ' buildings tagged mosque. The gap shows part is mapped as points and part as buildings, and no religious breakdown is possible from this source: it does not deny churches, it simply does not separate them.')
    };
  }});
