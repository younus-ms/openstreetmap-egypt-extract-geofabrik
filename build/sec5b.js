/* Section 5 — water and transport (part B) */

ana({ sec: 'water',
  t: ['كثافة السكة لكل 1000 كم²', 'Railway density per 1,000 km²'],
  s: ['طول السكة مقسوماً على المساحة، وترتيب المحافظات.', 'Railway length divided by area, with governorates ranked.'],
  ex: { what: ['بيحسب طول السكة في كل 1000 كم² من مساحة المحافظة.',
               'Computes railway length per 1,000 km² of governorate area.'],
        ana: ['زي ما تقيس كام متر سكة في كل كيلومتر مربع: بتقول تغطية النقل الحديدي.',
              'Like metres of track per square kilometre: it gives rail coverage.'],
        why: ['بيخلي المقارنة عادلة بين محافظة صغيرة كثيفة السكة ومحافظة صحراوية كبيرة.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: g.rw.km / (g.area / 1000) }; }).sort(function (a, b) { return b.v - a.v; });
    var nat = GOVS.reduce(function (s, g) { return s + g.rw.km; }, 0) / (tot(function (g) { return g.area; }) / 1000);
    return {
      figs: [[t('مصر كلها', 'Egypt'), fmt(nat, 1), 'km/1000 km²', ''],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].v, 1), 'km/1000 km²', ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), fmt(v[1].v, 1), 'km/1000 km²', ''],
             [t('محافظات بلا سكة', 'Governorates with none'), String(v.filter(function (x) { return x.v === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'rail_density(g) = rail_km / (area/1000)\nnational = ' + fmt(nat, 2),
      as: t('السكة الكثيفة مش بالضرورة مستخدمة؛ الكثافة بتقيس الوجود مش الحركة.', 'Dense track is not necessarily used; density measures presence, not traffic.'),
      cn: t('كثافة السكة وطنياً ' + fmt(nat, 1) + ' كم لكل 1000 كم²، وأعلى محافظة ' + gname(v[0].g) + ' بـ ' + fmt(v[0].v, 1) + '، و' + v.filter(function (x) { return x.v === 0; }).length + ' محافظة بدون سكة. الفرق الضخم ده معناه إن النقل الحديدي في مصر شبكة واحدة تمر في الوادي والدلتا، مش شبكة وطنية — وده قرار تاريخي مش نقص بيانات.',
        'National railway density is ' + fmt(nat, 1) + ' km per 1,000 km², highest in ' + gname(v[0].g) + ' at ' + fmt(v[0].v, 1) + ', with ' + v.filter(function (x) { return x.v === 0; }).length + ' governorates holding no track. That spread means Egyptian rail is one line through the valley and Delta, not a national grid: a historical fact, not a data gap.')
    };
  }});

ana({ sec: 'water',
  t: ['محطات القطر: فين السكة بتخدم ناس', 'Rail stations: where the railway serves people'],
  s: ['عدد محطات القطر والمترو في كل محافظة.', 'Rail and metro station counts per governorate.'],
  ex: { what: ['بيعد النقاط الموسومة محطة سكة أو مترو أو موقف قطر.',
               'Counts points tagged as a railway station, metro station or halt.'],
        ana: ['زي ما تعد محطات المترو على خط: كل محطة نقطة بيستخدمها ناس.',
              'Like counting metro stations on a line: each is a point people use.'],
        why: ['المحطات بتقول فين السكة بتخدم فعلاً، مش بس فين الخط بيعدي.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: MET.stations.f(g) }; }).sort(function (a, b) { return b.n - a.n; });
    var nat = v.reduce(function (s, x) { return s + x.n; }, 0);
    var railKm = GOVS.reduce(function (s, g) { return s + g.rw.km; }, 0);
    return {
      figs: [[t('محطات', 'Stations'), fmt(nat, 0), '', ''],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].n, 0), '', ''],
             [t('محطة لكل 100 كم سكة', 'Stations per 100 km of rail'), fmt(nat / (railKm || 1) * 100, 1), '', ''],
             [t('محافظات بلا محطات', 'Governorates with none'), String(v.filter(function (x) { return x.n === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'stations = ' + fmt(nat, 0) + '\nper 100 km rail = ' + fmt(nat, 0) + ' / ' + fmt(railKm, 0) + ' × 100 = ' + fmt(nat / (railKm || 1) * 100, 1),
      as: t('المحطة المرسومة كنقطة بس هي اللي بتتحسب؛ المحطات الكبيرة المرسومة كمضلع ممكن تكون ناقصة.', 'Only stations drawn as points count; large stations drawn as polygons may be missing.'),
      cn: t('فيه ' + fmt(nat, 0) + ' محطة مرسومة، أي ' + fmt(nat / (railKm || 1) * 100, 1) + ' محطة لكل 100 كم سكة، وفي ' + v.filter(function (x) { return x.n === 0; }).length + ' محافظة بدون أي محطة. الرقم ده أقل من الواقع بكتير (مصر فيها محطات أكتر)، فالمصدر بيسمح بترتيب المحافظات مش بعدّ المحطات.',
        'There are ' + fmt(nat, 0) + ' drawn stations, ' + fmt(nat / (railKm || 1) * 100, 1) + ' per 100 km of track, and ' + v.filter(function (x) { return x.n === 0; }).length + ' governorates with none. That is well below reality (Egypt has more stations), so the source supports ranking governorates, not counting stations.')
    };
  }});

ana({ sec: 'water',
  t: ['المطارات والمدارج', 'Airports and runways'],
  s: ['عدد المطارات المرسومة، وطول المدارج، وأكبر محافظة.', 'Drawn airports, runway length, and the largest governorate.'],
  ex: { what: ['بيعد نقاط aeroway=aerodrome ويجمع طول المدارج (runway) في كل محافظة.',
               'Counts aeroway=aerodrome points and sums runway length per governorate.'],
        ana: ['زي ما تعد ممرات الطيران على خريطة دولة: كل ممر مطار.',
              'Like counting runways on a country map: each runway is an airport.'],
        why: ['عدد المطارات القليل في مصر بيعكس الواقع، ومقارنته بالطرق بتوضح خريطة النقل.'] },
  run: function () {
    var ap = GOVS.reduce(function (s, g) { return s + poiN(g, 'aeroway', 'aerodrome'); }, 0);
    var rw = GOVS.reduce(function (s, g) { return s + g.aw.rwy; }, 0);
    var v = GOVS.map(function (g) { return { g: g, n: poiN(g, 'aeroway', 'aerodrome'), rw: g.aw.rwy }; }).sort(function (a, b) { return b.rw - a.rw; });
    return {
      figs: [[t('مطارات', 'Airports'), fmt(ap, 0), '', 'aeroway=aerodrome'],
             [t('طول المدارج', 'Runway length'), fmt(rw, 0), 'km', 'aeroway=runway'],
             [t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].rw, 1), 'km', fmt(v[0].n, 0) + ' ' + t('مطار', 'airports')],
             [t('مطارات لكل 100 ألف كم²', 'Airports per 100,000 km²'), fmt(ap / (tot(function (g) { return g.area; }) / 100000), 1), '', '']],
      f: 'airports = ' + fmt(ap, 0) + '\nrunways = ' + fmt(rw, 0) + ' km\ndensity = ' + fmt(ap / (tot(function (g) { return g.area; }) / 100000), 1) + ' per 100,000 km²',
      as: t('المطارات العسكرية والمهبط الصغيرة مش كلها مرسومة، والعدّ بيمسك اللي حد رسمه.', 'Military airfields and small strips are not all drawn; the count captures what was mapped.'),
      cn: t('المطارات المرسومة ' + fmt(ap, 0) + ' بطول مدارج ' + fmt(rw, 0) + ' كم، أكبرها في ' + gname(v[0].g) + '. العدد صغير جداً بالنسبة لمساحة مصر، وده بيعكس قلة المطارات المدنية فعلاً مش نقص رسم، لأن المطارات من أوضح المعالم اللي بتترسم.',
        'Drawn airports number ' + fmt(ap, 0) + ' with ' + fmt(rw, 0) + ' km of runway, most in ' + gname(v[0].g) + '. That is very few for Egypt\'s size and reflects genuinely few civil airports rather than thin mapping, since airports are among the most visible landmarks.')
    };
  }});

ana({ sec: 'water',
  t: ['الطريق مقابل السكة: مين بيشيل النقل', 'Road against rail: who carries transport'],
  s: ['كم كيلومتر طريق مقابل كل كيلومتر سكة، لكل محافظة.', 'Kilometres of road per kilometre of rail, per governorate.'],
  ex: { what: ['بيقسم طول الطرق على طول السكة في كل محافظة.',
               'Divides road length by railway length in each governorate.'],
        ana: ['زي ما تقارن عدد الشوارع بعدد خطوط القطر في مدينة: بتقول اعتماد النقل على إيه.',
              'Like comparing street count with train lines in a city: it says what transport relies on.'],
        why: ['النسبة العالية جداً معناها إن النقل كله على الطرق، والمنخفضة معناها إن السكة جزء كبير.'] },
  run: function () {
    var v = GOVS.filter(function (g) { return g.rw.km > 0; }).map(function (g) { return { g: g, v: g.roads.km / g.rw.km }; }).sort(function (a, b) { return a.v - b.v; });
    var nat = roadTotal() / GOVS.reduce(function (s, g) { return s + g.rw.km; }, 0);
    var noRail = GOVS.filter(function (g) { return g.rw.km === 0; }).length;
    return {
      figs: [[t('مصر كلها', 'Egypt'), fmt(nat, 0) + ' : 1', '', ''],
             [t('أقل نسبة', 'Lowest') + ': ' + gname(v[0].g), fmt(v[0].v, 1) + ' : 1', '', ''],
             [t('أعلى نسبة', 'Highest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 0) + ' : 1', '', ''],
             [t('محافظات بلا سكة', 'Governorates without rail'), String(noRail), t('من 27', 'of 27'), '']],
      f: 'road_per_rail = ' + fmt(roadTotal(), 0) + ' / ' + fmt(GOVS.reduce(function (s, g) { return s + g.rw.km; }, 0), 0) + ' = ' + fmt(nat, 0) + ' : 1',
      as: t('الطول مش الحركة: كيلومتر طريق واحد ممكن يشيل حمل أكبر من كيلومتر سكة.', 'Length is not traffic: one kilometre of road can carry more than one of rail.'),
      cn: t('وطنياً ' + fmt(nat, 0) + ' كم طريق لكل كيلومتر سكة، وفي ' + noRail + ' محافظة مفيش سكة خالص. النسبة دي بتقول إن النقل في مصر معتمد على الطرق بنسبة ساحقة، والسكة شبكة مساندة مش أساسية خارج الوادي.',
        'Nationally ' + fmt(nat, 0) + ' km of road per kilometre of rail, with ' + noRail + ' governorates holding no track at all. Transport in Egypt therefore rests overwhelmingly on roads, with rail a supporting network outside the valley.')
    };
  }});

ana({ sec: 'water',
  t: ['الوادي والدلتا مقابل الصحرا: مقارنة مجموعتين', 'Valley and Delta against the desert: a two-group comparison'],
  s: ['مقارنة كثافة الطرق والسكة والمباني بين مجموعتين من المحافظات.', 'Road, rail and building density compared between two groups of governorates.'],
  ex: { what: ['بيقسم المحافظات لمجموعتين (وادي ودلتا، وصحرا وسواحل) ويقارن متوسط كل مؤشر بينهم.',
               'Splits governorates into two groups (valley and Delta, desert and coasts) and compares average measures.'],
        ana: ['زي ما تقارن حي سكني قديم بمنطقة جديدة على أطراف المدينة: نفس المحافظة، أرقام مختلفة تماماً.',
              'Like comparing an old residential district with a new edge area: same country, very different numbers.'],
        why: ['المقارنة بين مجموعتين بتفصل الجغرافيا عن مستوى التغطية، وبتقول إن أي متوسط وطني بيخلط حاجتين مختلفتين.'] },
  run: function () {
    var valley = ['Cairo', 'Giza', 'Qalyubia', 'Sharqia', 'Dakahlia', 'Gharbia', 'Monufia', 'Beheira', 'Kafr El Sheikh', 'Damietta', 'Faiyum', 'Beni Suef', 'Minya', 'Asyut', 'Sohag', 'Qena', 'Luxor', 'Aswan'];
    var desert = GOVS.map(function (g) { return g.n; }).filter(function (n) { return valley.indexOf(n) < 0; });
    function agg(list, f) { var a = list.map(function (n) { return f(BY[n]); }); return mean(a); }
    var rows = [
      [t('كثافة الطرق', 'Road density'), agg(valley, MET.road_dens.f), agg(desert, MET.road_dens.f), 'km/100 km²'],
      [t('كثافة المباني', 'Building density'), agg(valley, MET.bld_dens.f), agg(desert, MET.bld_dens.f), 'per km²'],
      [t('تغطية استخدام الأرض', 'Land-use cover'), agg(valley, MET.lu_cov.f), agg(desert, MET.lu_cov.f), '%'],
      [t('كثافة الخدمات', 'Service density'), agg(valley, MET.poi_dens.f), agg(desert, MET.poi_dens.f), 'per 100 km²'],
      [t('نسبة الزراعة', 'Farmland share'), agg(valley, MET.farm_pct.f), agg(desert, MET.farm_pct.f), '%']
    ];
    return {
      figs: rows.map(function (r) { return [r[0], fmt(r[1], 1) + ' / ' + fmt(r[2], 1), r[3], fmt(r[1] / (r[2] || 0.001), 0) + '×']; }),
      f: 'group mean of each measure\nvalley n = ' + valley.length + ', desert n = ' + desert.length,
      as: t('التقسيم اختياري: 18 محافظة وادي ودلتا و9 صحرا وسواحل، وده تصنيف تحليلي مش رسمي.', 'The split is a choice: 18 valley and Delta governorates against 9 desert and coastal ones, an analytical grouping not an official one.'),
      cn: t('كل مؤشر في الوادي أعلى من الصحرا بمرات: كثافة الطرق ' + fmt(rows[0][1] / (rows[0][2] || 0.001), 0) + '×، المباني ' + fmt(rows[1][1] / (rows[1][2] || 0.001), 0) + '×، والخدمات ' + fmt(rows[3][1] / (rows[3][2] || 0.001), 0) + '×. الفرق ده أكبر من أي فرق بين محافظتين في نفس المجموعة، فالمتوسط الوطني الواحد بيخلط عالمين مختلفين ومش بيوصف أي منهما.',
        'Every measure is higher in the valley by multiples: road density ' + fmt(rows[0][1] / (rows[0][2] || 0.001), 0) + '×, buildings ' + fmt(rows[1][1] / (rows[1][2] || 0.001), 0) + '×, services ' + fmt(rows[3][1] / (rows[3][2] || 0.001), 0) + '×. That gap is larger than any difference within a group, so a single national average mixes two different worlds and describes neither.')
    };
  }});

ana({ sec: 'water',
  t: ['السكة مقابل الطرق: من يخدم المحافظات الفقيرة سكةً', 'Which governorates have rail but little road'],
  s: ['محافظات فيها سكة عالية وكثافة طرق منخفضة.', 'Governorates with high rail length and low road density.'],
  ex: { what: ['بيرتب المحافظات بطول السكة، ويقارن كثافة طرقها، ويحدد اللي فيها سكة أكتر من المتوقع.',
               'Ranks governorates by rail length, compares their road density, and finds those with more rail than expected.'],
        ana: ['زي محافظة السكة فيها خط رئيسي والطرق الفرعية قليلة: النقل موجود، والتوزيع لأ.',
              'Like a governorate with a main rail line but few side roads: transport exists, distribution does not.'],
        why: ['بيكشف محافظات بتعتمد على السكة في الربط، وده بيغير أولويات التطوير فيها.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, rail: g.rw.km, road: MET.road_dens.f(g) }; });
    var mdRail = med(v.map(function (x) { return x.rail; }));
    var mdRoad = med(v.map(function (x) { return x.road; }));
    var mix = v.filter(function (x) { return x.rail > mdRail && x.road < mdRoad; }).sort(function (a, b) { return b.rail - a.rail; });
    var figs = mix.slice(0, 4).map(function (x) { return [gname(x.g), fmt(x.rail, 0) + ' km', 'rail', fmt(x.road, 1) + ' km/100 km²']; });
    if (!mix.length) figs.push([t('لا يوجد', 'None'), '—', '', '']);
    figs.push([t('الوسيط', 'Medians'), fmt(mdRail, 0) + ' km / ' + fmt(mdRoad, 1), 'rail / road', '']);
    return {
      figs: figs,
      f: 'rail > median(' + fmt(mdRail, 1) + ' km) AND road_density < median(' + fmt(mdRoad, 1) + ')\nmatches = ' + mix.length,
      as: t('الوسيط حد اختياري، ولو استخدمت حدا تاني هتتغير القايمة.', 'The median is an arbitrary threshold; a different one changes the list.'),
      cn: t(mix.length ? ('فيه ' + mix.length + ' محافظة عندها سكة فوق الوسيط وطرق تحت الوسيط، أكبرها ' + gname(mix[0].g) + '. يعني النقل العام موجود فيها كخط، لكن شبكة الطرق اللي بتوصل الناس للسكة ضعيفة — وده بيقلل فايدة السكة نفسها.')
        : ('مفيش محافظة عندها سكة فوق الوسيط وطرق تحت الوسيط، يعني السكة والطرق بيتحركوا مع بعض ومفيش محافظة معتمدة على السكة لوحدها.'),
        mix.length ? ('There are ' + mix.length + ' governorates with rail above the median and roads below it, led by ' + gname(mix[0].g) + '. Public transport exists there as a line, but the road network feeding it is weak, which limits the railway\'s usefulness.')
        : ('No governorate has rail above the median and roads below it, so rail and roads move together and none relies on rail alone.'))
    };
  }});
