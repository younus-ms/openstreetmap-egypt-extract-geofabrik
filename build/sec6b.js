/* Section 6 — services (part B) */

ana({ sec: 'poi',
  t: ['محطات الوقود: توزيع على الطرق', 'Fuel stations: spread along the roads'],
  s: ['عدد محطات الوقود في كل محافظة، وأعلى خمس، والمحطات لكل 100 كم طريق.', 'Fuel station counts per governorate, top five, and stations per 100 km of road.'],
  ex: { what: ['بيعد النقاط الموسومة amenity=fuel ويقارنها بطول شبكة الطرق.',
               'Counts points tagged amenity=fuel and compares them with network length.'],
        ana: ['زي ما تعد محطات البنزين على طريق سفر: كل محطة نقطة بتخدم مسافة.',
              'Like counting petrol stations along a travel road: each serves a stretch.'],
        why: ['التوزيع بيقول الطرق الطويلة اللي بتتخدم، وغيابها بيقول إن الطريق مرسوم بدون خدماته.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.fuel.f(g), per: g.roads.km ? MET.fuel.f(g) / g.roads.km * 100 : 0 }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    return {
      figs: [[t('محطات', 'Stations'), fmt(tot, 0), '', 'amenity=fuel'],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].n, 0), '', fmt(v[0].per, 2) + ' /100 km'],
             [t('لكل 100 كم طريق', 'Per 100 km of road'), fmt(tot / roadTotal() * 100, 2), '', ''],
             [t('محافظات بصفر', 'Governorates at zero'), String(v.filter(function (x) { return x.n === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'stations = ' + fmt(tot, 0) + '\nper 100 km = ' + fmt(tot, 0) + ' / ' + fmt(roadTotal(), 0) + ' × 100 = ' + fmt(tot / roadTotal() * 100, 2),
      as: t('المحطات الصغيرة على الطرق الصحراوية مش كلها مرسومة.', 'Small desert-road stations are not all mapped.'),
      cn: t('محطات الوقود ' + fmt(tot, 0) + ' أي ' + fmt(tot / roadTotal() * 100, 2) + ' لكل 100 كم طريق، وأكبرها في ' + gname(v[0].g) + '. الرقم منخفض جداً مقارنة بشبكة طرق ' + fmt(roadTotal(), 0) + ' كم، ومعناه إن خدمات الطرق مش مرسومة، فالسفر الطويل في مصر يظهر في البيانات بدون بنزين.',
        'Fuel stations number ' + fmt(tot, 0) + ', ' + fmt(tot / roadTotal() * 100, 2) + ' per 100 km of road, most in ' + gname(v[0].g) + '. That is very low for a ' + fmt(roadTotal(), 0) + ' km network, which means roadside services are not mapped: long-distance travel in Egypt appears in the data without fuel.')
    };
  }});

ana({ sec: 'poi',
  t: ['البنوك وأجهزة الصراف', 'Banks and cash machines'],
  s: ['عدد البنوك وأجهزة الصراف، وتركزها في المحافظات.', 'Bank and ATM counts, and their concentration across governorates.'],
  ex: { what: ['بيعد النقاط الموسومة bank و atm ويقارن المحافظات.',
               'Counts points tagged bank and atm and compares governorates.'],
        ana: ['زي ما تعد فروع البنوك وماكينات الفلوس في مدينة: كل واحد نقطة.',
              'Like counting bank branches and cash machines in a city: each is a point.'],
        why: ['الخدمات المالية مؤشر على النشاط الاقتصادي المرسوم، مش على عدد السكان.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.banks.f(g) }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    var top3 = v.slice(0, 3).reduce(function (s, x) { return s + x.n; }, 0);
    return {
      figs: [[t('بنوك وأجهزة', 'Banks and ATMs'), fmt(tot, 0), '', ''],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].n, 0), '', pc(v[0].n / (tot || 1) * 100, 1)],
             [t('أعلى 3', 'Top three'), pc(top3 / (tot || 1) * 100, 1), '', ''],
             [t('محافظات بصفر', 'Governorates at zero'), String(v.filter(function (x) { return x.n === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'total = ' + fmt(tot, 0) + '\ntop three share = ' + fmt(top3, 0) + ' / ' + fmt(tot, 0) + ' = ' + fmt(top3 / (tot || 1) * 100, 1) + '%',
      as: t('أجهزة الصراف كتير مرسومة جوه فروع أو مولات مش كنقاط مستقلة.', 'Many cash machines sit inside branches or malls and are not separate points.'),
      cn: t('الخدمات المالية ' + fmt(tot, 0) + '، وأعلى 3 محافظات فيها ' + pc(top3 / (tot || 1) * 100, 1) + ' منها، و' + v.filter(function (x) { return x.n === 0; }).length + ' محافظة بدون أي خدمة مالية مرسومة. التركيز ده معناه إن الوصول المالي في الخريطة مركز في القاهرة والإسكندرية، ومحافظات كاملة مش موجودة فيها الخدمة أصلاً في البيانات.',
        'Financial services number ' + fmt(tot, 0) + '; the top three governorates hold ' + pc(top3 / (tot || 1) * 100, 1) + ' of them and ' + v.filter(function (x) { return x.n === 0; }).length + ' have none at all. The concentration means mapped financial access sits in Cairo and Alexandria, with entire governorates holding no such service in the data.')
    };
  }});

ana({ sec: 'poi',
  t: ['المطاعم والمقاهي: فين الحياة اليومية', 'Restaurants and cafes: where daily life is mapped'],
  s: ['عدد المطاعم والمقاهي، وتركزها في ثلاث محافظات.', 'Restaurant and cafe counts, and their concentration in three governorates.'],
  ex: { what: ['بيعد المطاعم والمقاهي والأكل السريع، ويقيس تركيزها.',
               'Counts restaurants, cafes and fast food, and measures their concentration.'],
        ana: ['زي ما تعد الكراسي على الرصيف: بتركز في الأماكن اللي فيها ناس بتقعد.',
              'Like counting pavement chairs: they cluster where people sit.'],
        why: ['تركيزها في محافظة معينة بيقول إن الرسم فيها بيغطي الحياة اليومية مش المباني بس.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.restaurants.f(g) }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    var cairo = ['Cairo', 'Giza', 'Alexandria'].reduce(function (s, n) { return s + MET.restaurants.f(BY[n]); }, 0);
    return {
      figs: [[t('مطاعم ومقاهي', 'Restaurants and cafes'), fmt(tot, 0), '', ''],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].n, 0), '', pc(v[0].n / (tot || 1) * 100, 1)],
             [t('القاهرة والجيزة والإسكندرية', 'Cairo, Giza, Alexandria'), pc(cairo / (tot || 1) * 100, 1), '', fmt(cairo, 0)],
             [t('محافظات بصفر', 'Governorates at zero'), String(v.filter(function (x) { return x.n === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'total = ' + fmt(tot, 0) + '\nthree-governorate share = ' + fmt(cairo, 0) + ' / ' + fmt(tot, 0) + ' = ' + fmt(cairo / (tot || 1) * 100, 1) + '%',
      as: t('المطاعم الكبيرة ممكن تكون مرسومة كمبنى بدل نقطة.', 'Large restaurants may be drawn as buildings instead of points.'),
      cn: t('المطاعم والمقاهي ' + fmt(tot, 0) + '، وثلاث محافظات فيها ' + pc(cairo / (tot || 1) * 100, 1) + ' منها. التركيز الشديد ده معناه إن الرقم الوطني للمطاعم هو رقم القاهرة الكبرى تقريباً، وإن محافظات كاملة (عددها ' + v.filter(function (x) { return x.n === 0; }).length + ') فيها صفر مش لأن مفيهاش مطاعم لكن لأنها مش مرسومة.',
        'Restaurants and cafes total ' + fmt(tot, 0) + ', with three governorates holding ' + pc(cairo / (tot || 1) * 100, 1) + '. That heavy concentration means the national figure is essentially Greater Cairo, and the ' + v.filter(function (x) { return x.n === 0; }).length + ' governorates showing zero have none not because they lack cafes but because they are unmapped.')
    };
  }});

ana({ sec: 'poi',
  t: ['الفنادق والسياحة: فين الخريطة بتتكلم سياحة', 'Hotels and tourism: where the map speaks tourism'],
  s: ['عدد الفنادق ومخيمات السياحة، وأعلى المحافظات.', 'Hotel and campsite counts, and the leading governorates.'],
  ex: { what: ['بيعد tourism=hotel ومخيمات ومواقع سياحية في كل محافظة.',
               'Counts tourism=hotel, campsites and attractions per governorate.'],
        ana: ['زي ما تعد لوحات الفنادق على طريق ساحلي: كل لوحة نقطة.',
              'Like counting hotel signs on a coastal road: each sign is a point.'],
        why: ['تركزها في محافظات بعينها بيعكس السياحة الحقيقية، وغيابها في محافظات تانية بيعكس الرسم.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.hotels.f(g), t: poiCat(g, 'tourism') }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    var top = v.slice(0, 4);
    return {
      figs: top.map(function (x) { return [gname(x.g), fmt(x.n, 0), t('فندق', 'hotels'), fmt(x.t, 0) + ' ' + t('نقطة سياحية', 'tourism points')]; }),
      f: 'hotels = ' + fmt(tot, 0) + '\ntop four = ' + pc(top.reduce(function (s, x) { return s + x.n; }, 0) / (tot || 1) * 100, 1) + '%',
      as: t('الفنادق الصغيرة والبنسيونات مش كلها مرسومة، والوسم اختياري.', 'Small hotels and pensions are not all mapped; the tag is optional.'),
      cn: t('الفنادق ' + fmt(tot, 0) + '، وأعلى أربع محافظات فيها ' + pc(top.reduce(function (s, x) { return s + x.n; }, 0) / (tot || 1) * 100, 1) + ' منها، وأولها ' + gname(top[0].g) + '. التوزيع بيطابق السياحة الساحلية والأثرية، ومحافظات الدلتا بتظهر بدون فنادق لأن الرسم فيها موجّه للسكن والزراعة مش للسياحة.',
        'Hotels number ' + fmt(tot, 0) + '; the top four governorates hold ' + pc(top.reduce(function (s, x) { return s + x.n; }, 0) / (tot || 1) * 100, 1) + ' of them, led by ' + gname(top[0].g) + '. The pattern matches coastal and heritage tourism, while Delta governorates show none because mapping there aims at housing and farming, not tourism.')
    };
  }});

ana({ sec: 'poi',
  t: ['المواقع الأثرية: مصر في الخريطة', 'Heritage sites: Egypt on the map'],
  s: ['عدد النقاط التاريخية بأنواعها، وأعلى المحافظات.', 'Historic point counts by type, and the leading governorates.'],
  ex: { what: ['بيعد النقاط الموسومة historic (مقابر، أطلال، مواقع أثرية، نُصب) في كل محافظة.',
               'Counts points tagged historic (tombs, ruins, archaeological sites, memorials) per governorate.'],
        ana: ['زي ما تعد لوحات المواقع الأثرية: كل لوحة موقع.',
              'Like counting heritage markers: each marker is a site.'],
        why: ['مصر فيها مواقع أثرية أكتر بكتير من المرسوم، والرقم ده بيقيس الرسم مش الواقع.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.historic.f(g) }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = v.reduce(function (s, x) { return s + x.n; }, 0);
    var types = {};
    GOVS.forEach(function (g) { for (var k in (g.poi.historic || {})) types[k] = (types[k] || 0) + g.poi.historic[k]; });
    var topT = Object.keys(types).map(function (k) { return { k: k, n: types[k] }; }).sort(function (a, b) { return b.n - a.n; });
    return {
      figs: [[t('مواقع تاريخية', 'Historic points'), fmt(tot, 0), '', 'historic=*'],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].n, 0), '', pc(v[0].n / (tot || 1) * 100, 1)],
             [t('أكثر نوع', 'Most common type'), topT[0].k, '', fmt(topT[0].n, 0)],
             [t('محافظات بصفر', 'Governorates at zero'), String(v.filter(function (x) { return x.n === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'historic points = ' + fmt(tot, 0) + '\nmost common type: ' + topT[0].k + ' (' + fmt(topT[0].n, 0) + ')',
      as: t('المواقع الكبيرة مرسومة كمضلع أو كمنطقة، والنقاط بتغطي جزء.', 'Large sites are drawn as polygons or areas; points cover part.'),
      cn: t('المواقع التاريخية ' + fmt(tot, 0) + '، وأكبرها ' + gname(v[0].g) + '، وأكثر نوع ' + topT[0].k + '. الرقم صغير جداً مقابل تراث مصر الفعلي، ومعناه إن أغلب المواقع الأثرية مش مرسومة كنقاط، وأي خطة سياحية مبنية على الخريطة دي هتتجاهل معظم التراث.',
        'Historic points number ' + fmt(tot, 0) + ', most in ' + gname(v[0].g) + ', with ' + topT[0].k + ' the commonest type. That is very small against Egypt\'s actual heritage, so most sites are not mapped as points and any tourism plan built on this map would miss most of it.')
    };
  }});

ana({ sec: 'poi',
  t: ['الخدمات تتبع الطرق: ارتباط الكثافتين', 'Services follow roads: the correlation of two densities'],
  s: ['ارتباط سبيرمان بين كثافة الخدمات وكثافة الطرق.', 'Spearman correlation between service density and road density.'],
  ex: { what: ['بيحسب ارتباط الرتب بين كثافة نقاط الخدمات وكثافة الطرق في 27 محافظة.',
               'Computes the rank correlation between service density and road density across 27 governorates.'],
        ana: ['زي ما تلاحظ إن المناطق اللي شوارعها أكتر فيها محلات أكتر: التزامن مش السبب.',
              'Like noticing that areas with more streets have more shops: co-movement, not cause.'],
        why: ['لو الارتباط قوي، فالمحافظات مرسومة بنفس المستوى في الاتنين، ولو ضعيف ففيه تفاوت في نوع التغطية.'] },
  run: function () {
    var x = GOVS.map(function (g) { return MET.poi_dens.f(g); });
    var y = GOVS.map(function (g) { return MET.road_dens.f(g); });
    var rho = spearman(x, y);
    return {
      figs: [[t('سبيرمان', 'Spearman'), fmt(rho, 2), '', 'n = 27'],
             [t('أكثف خدمات', 'Densest services'), gname(GOVS.slice().sort(function (a, b) { return MET.poi_dens.f(b) - MET.poi_dens.f(a); })[0]), '', ''],
             [t('أكثف طرق', 'Densest roads'), gname(GOVS.slice().sort(function (a, b) { return MET.road_dens.f(b) - MET.road_dens.f(a); })[0]), '', ''],
             [t('التفسير', 'Reading'), rho > 0.6 ? t('تزامن قوي', 'strong co-movement') : rho > 0.3 ? t('تزامن متوسط', 'moderate') : t('ضعيف', 'weak'), '', '']],
      f: 'ρ(poi_density, road_density) = ' + fmt(rho, 3),
      as: t('الارتباط بيقيس الترتيب، ومش بيثبت إن الطرق بتجيب الخدمات.', 'Correlation compares ranks; it does not prove roads bring services.'),
      cn: t('الارتباط ' + fmt(rho, 2) + '. ' + (rho > 0.6 ? 'التزامن قوي، يعني الرسم بيتقدم في الطرق والخدمات مع بعض، فمحافظة طرقها مرسومة كويس خدماتها كذلك — والنتيجة إن المقارنة بين المحافظات في مؤشر واحد بتعكس مستوى الرسم أكتر من الواقع.'
        : 'التزامن ضعيف، يعني الطرق والخدمات اترسموا بحملات مختلفة، فمقارنة محافظة بمحافظة لازم تستخدم المؤشرين مش واحد.'),
        'The correlation is ' + fmt(rho, 2) + '. ' + (rho > 0.6 ? 'The co-movement is strong, so roads and services advance together and a governorate with well-mapped roads has well-mapped services; comparing governorates on one indicator therefore reflects mapping level more than reality.'
        : 'The co-movement is weak, so roads and services were mapped in different campaigns, and a governorate comparison must use both indicators, not one.'))
    };
  }});

ana({ sec: 'poi',
  t: ['المرافق كنقاط ولا كمضلعات', 'Amenities as points or as polygons'],
  s: ['مقارنة عدد المرافق المرسومة كنقطة بعددها المرسوم كمضلع.', 'Amenity counts drawn as points compared with those drawn as polygons.'],
  ex: { what: ['بيقارن عدد نقاط amenity بعدد مضلعات amenity (مدرسة كمساحة، مستشفى كمبنى).',
               'Compares amenity points with amenity polygons (a school as an area, a hospital as a building).'],
        ana: ['زي ما تفرق بين دبوس على الخريطة ومساحة محاطة بخط: الاتنين نفس المكان، والتوصيف مختلف.',
              'Like telling a pin from an enclosed area: same place, different description.'],
        why: ['لو أغلب المرافق مرسومة كنقاط، فمساحاتها مش معروفة، وده بيمنع أي تحليل مساحي للخدمات.'] },
  run: function () {
    var p = GOVS.reduce(function (s, g) { return s + poiCat(g, 'amenity'); }, 0);
    var a = GOVS.reduce(function (s, g) { return s + (g.ama.type ? Object.keys(g.ama.type).reduce(function (x, k) { return x + g.ama.type[k][0]; }, 0) : 0); }, 0);
    var aArea = GOVS.reduce(function (s, g) { return s + g.ama.area; }, 0);
    return {
      figs: [[t('مرافق كنقاط', 'Amenities as points'), fmt(p, 0), '', ''],
             [t('مرافق كمضلعات', 'Amenities as polygons'), fmt(a, 0), '', ''],
             [t('نسبة المضلعات', 'Polygon share'), pc(a / (p + a) * 100, 1), '', ''],
             [t('مساحة المضلعات', 'Polygon area'), fmt(aArea, 1), 'km²', '']],
      f: 'polygon_share = ' + fmt(a, 0) + ' / (' + fmt(p, 0) + ' + ' + fmt(a, 0) + ') = ' + fmt(a / (p + a) * 100, 1) + '%',
      as: t('المضلع ممكن يكون مرسوم كمنطقة خدمة أو كبناء، والاتنين بيتحسبوا هنا.', 'A polygon may be a service area or a building; both count here.'),
      cn: t('المضلعات ' + pc(a / (p + a) * 100, 1) + ' من المرافق المرسومة، أي إن أغلب الخدمات مرسومة كنقاط بمساحة غير معروفة (' + fmt(aArea, 1) + ' كم² للمضلعات فقط). النتيجة إن أي حساب لمساحة الأراضي الخدمية في مصر مستحيل من المصدر، والحجم الحقيقي للخدمات مش موجود.',
        'Polygons are ' + pc(a / (p + a) * 100, 1) + ' of drawn amenities, so most services are points with unknown area (polygons total only ' + fmt(aArea, 1) + ' km²). Land area used by services in Egypt cannot be computed from this source, and the real scale of services is absent.')
    };
  }});
