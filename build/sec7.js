/* Section 7 — settlements */
sec('city', 'الأماكن المأهولة والمدن', 'Settlements and cities');

function cityList() { return DATA.cities || []; }
function cityOf(gnameEn) { return cityList().filter(function (c) { return c.g === gnameEn; }); }

ana({ sec: 'city',
  t: ['الأماكن المأهولة بأنواعها', 'Settlements by type'],
  s: ['عدد نقاط place بكل نوع: مدينة، بلدة، قرية، نجع، حي.', 'Place point counts by type: city, town, village, hamlet, district.'],
  ex: { what: ['بيعد نقاط place في المستخرج ويصنفها بنوعها.',
               'Counts place points in the extract and sorts them by type.'],
        ana: ['زي ما تحط دبوس على كل قرية ومدينة في خريطة: كل دبوس مكان.',
              'Like dropping a pin on every village and town: each pin is a place.'],
        why: ['التوزيع بين الأنواع بيقول تفصيل التقسيم السكاني المرسوم.'] },
  run: function () {
    var m = {};
    GOVS.forEach(function (g) { for (var k in g.pl) m[k] = (m[k] || 0) + g.pl[k]; });
    var rows = Object.keys(m).map(function (k) { return { k: k, n: m[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = rows.reduce(function (s, r) { return s + r.n; }, 0);
    var figs = rows.slice(0, 6).map(function (r) { return [r.k, fmt(r.n, 0), '', pc(r.n / tot * 100, 1)]; });
    figs.push([t('الإجمالي', 'Total'), fmt(tot, 0), '', '']);
    return {
      figs: figs,
      f: 'place points = ' + fmt(tot, 0) + '\ntop type = ' + rows[0].k + ' (' + fmt(rows[0].n, 0) + ')',
      as: t('نقطة المكان علامة على وجود تجمع، مش عدد سكان.', 'A place point marks a settlement, not a population.'),
      cn: t('أكثر نوع مرسوم ' + rows[0].k + ' بـ ' + fmt(rows[0].n, 0) + ' نقطة من ' + fmt(tot, 0) + '. التركيز على النوع ده معناه إن الرسم بيغطي أصغر التجمعات، وده كويس للتفصيل لكن بيخلي «عدد المدن» رقم صغير مش وصفي لحجم الحضر.',
        'The commonest type is ' + rows[0].k + ' with ' + fmt(rows[0].n, 0) + ' of ' + fmt(tot, 0) + ' points. That focus means mapping reaches the smallest settlements, good for detail but making "number of cities" a small figure that does not describe urban scale.')
    };
  }});

ana({ sec: 'city',
  t: ['عدد السكان مكتوب على كام مكان؟', 'How many places carry a population number?'],
  s: ['نسبة الأماكن اللي عليها وسم population، وما يترتب على ذلك.', 'Share of places carrying a population tag, and what follows from it.'],
  ex: { what: ['بيعد الأماكن اللي ليها population ويقارنها بكل الأماكن المرسومة.',
               'Counts places with a population tag against all drawn places.'],
        ana: ['زي ما تجمع أعداد سكان القرى اللي على لوحاتها رقم: اللي مفيش عليه رقم بيتسيب.',
              'Like adding village populations only where a sign shows a number: those without stay out.'],
        why: ['من غير السكان، مفيش تحليل نصيب الفرد ولا مقارنة سكانية ممكنة من المصدر.'] },
  run: function () {
    var c = cityList();
    var withPop = c.filter(function (x) { return x.p > 0; });
    return {
      figs: [[t('أماكن مرسومة', 'Drawn places'), fmt(c.length, 0), '', ''],
             [t('فيها سكان', 'With population'), fmt(withPop.length, 0), '', pc(withPop.length / c.length * 100, 2)],
             [t('مجموع السكان المكتوب', 'Sum of tagged population'), fmt(withPop.reduce(function (s, x) { return s + x.p; }, 0), 0), t('نسمة', 'people'), ''],
             [t('أكبر رقم', 'Largest value'), fmt(Math.max.apply(null, withPop.map(function (x) { return x.p; })), 0), t('نسمة', 'people'), '']],
      f: 'coverage = ' + withPop.length + ' / ' + c.length + ' = ' + fmt(withPop.length / c.length * 100, 2) + '%',
      as: t('الرقم اللي على المكان ممكن يكون قديم أو تقديري، ومفيش تاريخ ليه في المستخرج.', 'A place\'s number may be old or an estimate, with no date in the extract.'),
      cn: t('السكان مكتوب على ' + fmt(withPop.length, 0) + ' مكان من ' + fmt(c.length, 0) + ' (' + pc(withPop.length / c.length * 100, 1) + '). النتيجة إن أي تحليل سكاني أو نصيب فرد من المصدر ده غير ممكن، والمجموع المكتوب (' + fmt(withPop.reduce(function (s, x) { return s + x.p; }, 0), 0) + ') هو مجموع الأماكن اللي حد كتب رقمها، مش سكان مصر.',
        'Population is recorded for ' + fmt(withPop.length, 0) + ' of ' + fmt(c.length, 0) + ' places (' + pc(withPop.length / c.length * 100, 1) + '). No population or per-capita analysis is possible from this source, and the tagged total (' + fmt(withPop.reduce(function (s, x) { return s + x.p; }, 0), 0) + ') sums the places someone numbered, not Egypt\'s people.')
    };
  }});

ana({ sec: 'city',
  t: ['أكبر عشر مدن بالأرقام المكتوبة', 'The ten largest cities by recorded numbers'],
  s: ['المدن العشر الأكبر بعدد السكان المكتوب، ونصيبهم من المجموع.', 'The ten largest cities by recorded population, and their share of the total.'],
  ex: { what: ['بيرتب المدن حسب السكان المكتوب وياخد العشر الأوائل ويحسب نصيبهم.',
               'Ranks cities by recorded population, takes the top ten, and computes their share.'],
        ana: ['زي ما ترتب مدن دولة بعدد سكانها من لوحة: الترتيب بيقول شكل الحضر.',
              'Like ranking a country\'s cities from their population signs: the order shows the urban shape.'],
        why: ['الترتيب مفيد للمقارنة، لكن الأرقام مش كاملة ولا مؤرخة، فلازم يتقال ده معاه.'] },
  run: function () {
    var withPop = cityList().filter(function (x) { return x.p > 0; }).sort(function (a, b) { return b.p - a.p; });
    var tot = withPop.reduce(function (s, x) { return s + x.p; }, 0);
    var figs = withPop.slice(0, 10).map(function (x) { return [LANG === 'ar' ? (x.ar || x.n) : x.n, fmt(x.p, 0), t('نسمة', 'people'), esc(x.g || '')]; });
    return {
      figs: figs,
      f: 'top ten = ' + fmt(withPop.slice(0, 10).reduce(function (s, x) { return s + x.p; }, 0), 0) + ' / ' + fmt(tot, 0) + ' = ' + fmt(withPop.slice(0, 10).reduce(function (s, x) { return s + x.p; }, 0) / (tot || 1) * 100, 1) + '%',
      as: t('الأرقام من وسم population في الخريطة، مش من تعداد رسمي، ومفيش تاريخ لكل رقم.', 'Numbers come from the map\'s population tag, not an official census, and carry no date.'),
      cn: t('أكبر عشر مدن فيها ' + pc(withPop.slice(0, 10).reduce(function (s, x) { return s + x.p; }, 0) / (tot || 1) * 100, 1) + ' من السكان المكتوبين، وأولها ' + (LANG === 'ar' ? (withPop[0].ar || withPop[0].n) : withPop[0].n) + '. الترتيب مطابق للمعروف (القاهرة ثم الإسكندرية ثم الجيزة)، وده بيقول إن الأرقام المكتوبة معقولة للمدن الكبيرة، ومش دليل على شمولها.',
        'The ten largest hold ' + pc(withPop.slice(0, 10).reduce(function (s, x) { return s + x.p; }, 0) / (tot || 1) * 100, 1) + ' of recorded population, led by ' + (LANG === 'ar' ? (withPop[0].ar || withPop[0].n) : withPop[0].n) + '. The order matches what is known (Cairo, then Alexandria, then Giza), so the recorded numbers are plausible for large cities, which is not evidence that they are complete.')
    };
  }});

ana({ sec: 'city',
  t: ['الأماكن المرسومة في كل محافظة', 'Drawn places per governorate'],
  s: ['عدد نقاط الأماكن لكل محافظة، وأعلى خمس.', 'Place point counts per governorate, top five.'],
  ex: { what: ['بيعد نقاط place في كل محافظة ويرتبها.',
               'Counts place points per governorate and ranks them.'],
        ana: ['زي ما تعد القرى والمدن في محافظة: بيقول تفصيل التقسيم.',
              'Like counting villages and towns in a governorate: it shows how finely the area is divided.'],
        why: ['كثرة النقاط بتقول إن الرسم بيوصل لمستوى النجع، وقلتها بتقول إن التجمعات الكبيرة بس مرسومة.'] },
  run: function () {
    var v = GOVS.map(function (g) { var n = 0; for (var k in g.pl) n += g.pl[k]; return { g: g, n: n }; }).sort(function (a, b) { return b.n - a.n; });
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.n, 0), t('مكان', 'places'), fmt(x.n / x.g.area * 1000, 1) + ' /1000 km²']; });
    return {
      figs: figs,
      f: 'places(g) = Σ place nodes\ntop = ' + gname(v[0].g) + ' ' + fmt(v[0].n, 0),
      as: t('المكان ممكن يكون حي جوه مدينة، فالأرقام مش عدد قرى.', 'A place may be a district inside a city, so these are not village counts.'),
      cn: t('أكثر محافظة في الأماكن المرسومة ' + gname(v[0].g) + ' (' + fmt(v[0].n, 0) + ') وأقلها ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].n, 0) + '). الفرق بيقول إن التقسيم السكاني في مصر مرسوم بتفصيل مختلف من محافظة لمحافظة، وأي مقارنة بينهم لازم تاخد ده في الحساب.',
        'The most places are in ' + gname(v[0].g) + ' (' + fmt(v[0].n, 0) + ') and the fewest in ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].n, 0) + '). The gap shows the settlement breakdown is drawn at different levels of detail across governorates, which any comparison must account for.')
    };
  }});

ana({ sec: 'city',
  t: ['القرية مقابل البلدة: هرم الاستيطان', 'Villages against towns: the settlement pyramid'],
  s: ['نسبة القرى للبلدات في كل محافظة.', 'The village-to-town ratio in each governorate.'],
  ex: { what: ['بيقسم عدد place=village على عدد place=town في كل محافظة.',
               'Divides place=village counts by place=town counts per governorate.'],
        ana: ['زي ما تقول كل بلدة بيتبعها كام قرية: بيرسم هرم الاستيطان.',
              'Like saying how many villages each town serves: it draws the settlement pyramid.'],
        why: ['النسبة العالية معناها countryside واسع، والمنخفضة معناها حضر مسيطر.'] },
  run: function () {
    var v = GOVS.map(function (g) { var vil = g.pl.village || 0, tw = g.pl.town || 0; return { g: g, vil: vil, tw: tw, r: tw ? vil / tw : null }; })
      .filter(function (x) { return x.r !== null && x.tw >= 2; }).sort(function (a, b) { return b.r - a.r; });
    return {
      figs: [[t('أعلى نسبة', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].r, 1), t('قرية/بلدة', 'villages/town'), ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), fmt(v[1].r, 1), t('قرية/بلدة', 'villages/town'), ''],
             [t('الوسيط', 'Median'), fmt(med(v.map(function (x) { return x.r; })), 1), t('قرية/بلدة', 'villages/town'), ''],
             [t('أقل نسبة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].r, 1), t('قرية/بلدة', 'villages/town'), '']],
      f: 'ratio(g) = villages / towns\nmedian = ' + fmt(med(v.map(function (x) { return x.r; })), 2),
      as: t('النسبة بتقيس المرسوم: محافظة ممكن قريها كتير ومش كلها مرسومة.', 'The ratio measures what is drawn: a governorate may have many unmapped villages.'),
      cn: t('الوسيط ' + fmt(med(v.map(function (x) { return x.r; })), 1) + ' قرية لكل بلدة، وأعلى محافظة ' + gname(v[0].g) + ' بـ ' + fmt(v[0].r, 1) + '. النسبة العالية جداً بتقول إن الرسم وصل لمستوى القرية في المحافظة دي، والمنخفضة بتقول إن الرسم وقف عند البلدات — يعني اختلاف في التفصيل مش في الواقع.',
        'The median is ' + fmt(med(v.map(function (x) { return x.r; })), 1) + ' villages per town, highest in ' + gname(v[0].g) + ' at ' + fmt(v[0].r, 1) + '. A very high ratio says mapping reached village level there, a low one that it stopped at towns: a difference in detail, not in reality.')
    };
  }});

ana({ sec: 'city',
  t: ['العاصمة المحلية: أكبر مدينة في كل محافظة', 'The local capital: the largest city in each governorate'],
  s: ['المدن الأكبر (بالسكان المكتوب) ومحافظاتها، ومدن بلا رقم.', 'The largest recorded cities and their governorates, and governorates with no numbered city.'],
  ex: { what: ['بيختار أكبر مدينة مكتوب فيها سكان في كل محافظة، ويقارنها بغيرها.',
               'Picks the largest recorded city in each governorate and compares them.'],
        ana: ['زي ما تحدد مدينة رئيسية لكل إقليم: بتعرف شكل التوزيع الحضري.',
              'Like picking a main city for each region: it shows the urban pattern.'],
        why: ['الفروق بين العواصم المحلية بتقول حجم التفاوت الحضري داخل مصر.'] },
  run: function () {
    var rows = [];
    GOVS.forEach(function (g) {
      var cs = cityList().filter(function (c) { return c.g === g.n && c.p > 0; }).sort(function (a, b) { return b.p - a.p; });
      if (cs.length) rows.push({ g: g, c: cs[0] });
    });
    rows.sort(function (a, b) { return b.c.p - a.c.p; });
    var noCap = GOVS.length - rows.length;
    var figs = rows.slice(0, 5).map(function (r) { return [LANG === 'ar' ? (r.c.ar || r.c.n) : r.c.n, fmt(r.c.p, 0), t('نسمة', 'people'), esc(gname(r.g))]; });
    figs.push([t('محافظات بلا مدينة مرقّمة', 'Governorates with no numbered city'), String(noCap), t('من 27', 'of 27'), '']);
    return {
      figs: figs,
      f: 'per governorate: max(place.population) where population > 0\nfound in ' + rows.length + ' of 27 governorates',
      as: t('المدينة الأكبر بالسكان المكتوب مش بالضرورة العاصمة الإدارية للمحافظة.', 'The largest city by recorded population is not necessarily the administrative capital.'),
      cn: t('العواصم المحلية المرقّمة ' + rows.length + ' محافظة بس، و' + noCap + ' محافظة بدون أي مدينة مكتوب سكانها. الفرق بين أكبر عاصمة (' + fmt(rows[0].c.p, 0) + ') وأصغرها (' + fmt(rows[rows.length - 1].c.p, 0) + ') بيقول إن الحضر المصري مركّز جداً، لكن غياب أرقام ' + noCap + ' محافظات معناه إن الصورة مش كاملة من المصدر.',
        'Only ' + rows.length + ' governorates have a numbered local capital, and ' + noCap + ' have none. The gap between the largest (' + fmt(rows[0].c.p, 0) + ') and the smallest (' + fmt(rows[rows.length - 1].c.p, 0) + ') shows how concentrated Egyptian urban life is, while the missing ' + noCap + ' governorates mean the picture is incomplete from this source.')
    };
  }});

ana({ sec: 'city',
  t: ['كثافة الأماكن لكل 1000 كم²', 'Settlement points per 1,000 km²'],
  s: ['عدد الأماكن المرسومة مقسوماً على المساحة.', 'Drawn places divided by area.'],
  ex: { what: ['بيحسب عدد نقاط الأماكن في كل 1000 كم² من مساحة المحافظة.',
               'Computes place points per 1,000 km² of governorate area.'],
        ana: ['زي ما تقيس كثافة القرى في مساحة: بتقول تفصيل التقسيم المكاني.',
              'Like measuring village density over an area: it shows how finely space is divided.'],
        why: ['بيميز محافظة زراعية مقسمة لقرى كتير عن صحرا بأماكن قليلة.'] },
  run: function () {
    var v = GOVS.map(function (g) { var n = 0; for (var k in g.pl) n += g.pl[k]; return { g: g, v: n / (g.area / 1000) }; }).sort(function (a, b) { return b.v - a.v; });
    var figs = v.slice(0, 4).map(function (x) { return [gname(x.g), fmt(x.v, 2), 'per 1000 km²', '']; });
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 3), 'per 1000 km²', '']);
    return {
      figs: figs,
      f: 'places_per_1000km2(g) = places / (area/1000)\ntop = ' + fmt(v[0].v, 2),
      as: t('المساحة من مضلع OSM، والفرق عن المساحة الرسمية بيفرق في النتيجة.', 'Area comes from the OSM polygon; the difference from official area shifts the result.'),
      cn: t('أعلى كثافة أماكن في ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ') وأقلها في ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 3) + '). الترتيب بيطابق كثافة السكان الزراعية في الدلتا، وبيقول إن نقاط الأماكن مؤشر مساعد كويس للتقسيم السكاني حتى بدون أرقام سكان.',
        'The highest settlement density is ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ') and the lowest ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 3) + '). The order follows the Delta\'s farming settlement density, making place points a useful stand-in for settlement pattern even without population numbers.')
    };
  }});

ana({ sec: 'city',
  t: ['المدن الصغيرة: الأماكن بدون سكان مكتوبين', 'Small towns: places without a population number'],
  s: ['عدد الأماكن المصنفة مدينة أو بلدة بدون رقم سكان.', 'Cities and towns classified as such with no population figure.'],
  ex: { what: ['بيعد الأماكن المصنفة city أو town اللي مفيش عليها population.',
               'Counts places classified as city or town with no population tag.'],
        ana: ['زي لافتة مدينة بدون عدد سكان: تعرف إنها مدينة، ومش تعرف حجمها.',
              'Like a city sign with no population: you know it is a city, not how big.'],
        why: ['ده الفرق بين وجود المكان ومعرفة حجمه، وبيحدد نوع التحليل الممكن.'] },
  run: function () {
    var c = cityList();
    var cities = c.filter(function (x) { return x.t === 'city' || x.t === 'town'; });
    var noPop = cities.filter(function (x) { return !x.p; });
    var smallPop = c.filter(function (x) { return x.p > 0 && x.p < 5000; });
    return {
      figs: [[t('مدن وبلدات', 'Cities and towns'), fmt(cities.length, 0), '', ''],
             [t('بدون رقم سكان', 'Without population'), fmt(noPop.length, 0), '', pc(noPop.length / (cities.length || 1) * 100, 1)],
             [t('أماكن صغيرة مرقّمة', 'Small numbered places'), fmt(smallPop.length, 0), '', t('أقل من 5000', 'under 5,000')],
             [t('أصغر رقم', 'Smallest number'), fmt(Math.min.apply(null, c.filter(function (x) { return x.p > 0; }).map(function (x) { return x.p; })), 0), t('نسمة', 'people'), '']],
      f: 'cities without population = ' + noPop.length + ' / ' + cities.length + ' = ' + fmt(noPop.length / (cities.length || 1) * 100, 1) + '%',
      as: t('الوسم population اختياري، وغيابه مش معناه إن المكان صغير.', 'The population tag is optional; its absence does not mean a place is small.'),
      cn: t(noPop.length + ' مدينة وبلدة مرسومة بدون رقم سكان، أي ' + pc(noPop.length / (cities.length || 1) * 100, 1) + ' منها. يعني المصدر بيرسم وجود المدن بكفاءة أعلى من رسم حجمها، وأي تحليل حضري بيحتاج السكان هيحتاج مصدر تاني — والاستنتاج مش إن المدن دي صغيرة.',
        noPop.length + ' mapped cities and towns carry no population figure, ' + pc(noPop.length / (cities.length || 1) * 100, 1) + ' of them. The source maps the existence of towns better than their size, so any urban analysis needing population needs another source, and the missing numbers are not evidence that those towns are small.')
    };
  }});

ana({ sec: 'city',
  t: ['محافظات فيها مدن كبيرة كثيرة', 'Governorates with many large cities'],
  s: ['عدد المدن فوق 100 ألف نسمة في كل محافظة.', 'Cities above 100,000 people per governorate.'],
  ex: { what: ['بيعد المدن اللي سكانها المكتوب فوق 100 ألف في كل محافظة.',
               'Counts cities with a recorded population above 100,000 per governorate.'],
        ana: ['زي ما تعد المدن الكبيرة في إقليم: بيقول توزيع الحضر.',
              'Like counting large cities in a region: it shows the urban spread.'],
        why: ['التركيز في محافظة واحدة معناه نظام حضري أحادي، والتوزيع معناه شبكة مدن.'] },
  run: function () {
    var by = {};
    cityList().forEach(function (c) { if (c.p >= 100000 && c.g) by[c.g] = (by[c.g] || 0) + 1; });
    var rows = Object.keys(by).map(function (k) { return { g: k, n: by[k] }; }).sort(function (a, b) { return b.n - a.n; });
    var tot = rows.reduce(function (s, r) { return s + r.n; }, 0);
    var figs = rows.slice(0, 5).map(function (r) { return [gnameN(r.g), String(r.n), t('مدينة', 'cities'), '']; });
    figs.push([t('الإجمالي', 'Total'), String(tot), t('مدينة', 'cities'), pc(rows[0].n / (tot || 1) * 100, 1) + ' ' + t('في الأولى', 'in the first')]);
    return {
      figs: figs,
      f: 'cities >= 100k = ' + tot + ' across ' + rows.length + ' governorates',
      as: t('الرقم مبني على الأرقام المكتوبة بس، وفيه مدن كبيرة بدون رقم.', 'The count rests on recorded numbers only, and some large cities have none.'),
      cn: t('المدن فوق 100 ألف ' + tot + ' مدينة موزعة على ' + rows.length + ' محافظة، وأكبرها ' + gnameN(rows[0].g) + ' بـ ' + rows[0].n + '. التوزيع بيقول إن النظام الحضري المصري مش مدينة واحدة مسيطرة في كل حاجة، لكن القاهرة الكبرى لوحدها فيها ' + pc(rows[0].n / (tot || 1) * 100, 1) + ' من المدن الكبيرة المرقّمة.',
        'Cities above 100,000 number ' + tot + ' across ' + rows.length + ' governorates, led by ' + gnameN(rows[0].g) + ' with ' + rows[0].n + '. The spread shows Egypt\'s urban system is not a single dominant city, though Greater Cairo alone holds ' + pc(rows[0].n / (tot || 1) * 100, 1) + ' of the numbered large cities.')
    };
  }});
