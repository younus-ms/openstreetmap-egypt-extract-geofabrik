/* Section 3 — buildings (part B) */

function btypeNat(k) { var s = 0; GOVS.forEach(function (g) { if (g.bld.type[k]) s += g.bld.type[k][0]; }); return s; }
function btypeArea(k) { var s = 0; GOVS.forEach(function (g) { if (g.bld.type[k]) s += g.bld.type[k][1]; }); return s; }

ana({ sec: 'bld',
  t: ['تركيب المباني بنوعها', 'The mix of building types'],
  s: ['أكبر أنواع المباني عدداً، ومنها نسبة الأنواع المحددة.', 'The largest building types by count, and the type mix inside the typed part.'],
  ex: { what: ['بيرتب أنواع المباني المرسومة حسب العدد، ويعرض النوع المحدد فقط (بدون yes).',
               'Ranks drawn building types by count, showing only recorded types (excluding yes).'],
        ana: ['زي تصنيف بيوت حي: سكني، تجاري، مدرسة، مسجد: كل نوع ليه معنى مختلف.',
              'Like sorting a district\'s buildings: housing, trade, school, mosque, each with a different meaning.'],
        why: ['لما نوع المبنى مكتوب، تقدر تفصل العمران السكني عن الصناعي، وده مستحيل من الرقم الإجمالي.'] },
  run: function () {
    var keys = Object.keys(GOVS.reduce(function (o, g) { for (var k in g.bld.type) o[k] = 1; return o; }, {}));
    var rows = keys.filter(function (k) { return k !== 'yes'; }).map(function (k) { return { k: k, n: btypeNat(k), a: btypeArea(k) }; })
      .sort(function (a, b) { return b.n - a.n; });
    var typed = rows.reduce(function (s, r) { return s + r.n; }, 0);
    var figs = rows.slice(0, 5).map(function (r) { return [r.k, fmt(r.n, 0), '', pc(r.n / typed * 100, 1)]; });
    figs.push([t('إجمالي المحدد', 'All typed'), fmt(typed, 0), '', pc(typed / natSum('bld') * 100, 1)]);
    return {
      figs: figs,
      f: 'type_share = count(type) / Σ count(typed) × 100\ntyped total = ' + fmt(typed, 0),
      as: t('النسب جوه الجزء المحدد بس، مش من كل المباني.', 'Shares are inside the typed part only, not among all buildings.'),
      cn: t('أكبر نوع محدد هو ' + rows[0].k + ' بـ ' + fmt(rows[0].n, 0) + ' مبنى، والجزء المحدد كله ' + fmt(typed, 0) + ' مبنى بس. يعني حتى في الجزء المحدد، التركيز على نوع واحد معناه إن الأنواع التانية (صناعي، تعليمي، ديني) مش مرسومة كفاية لتحليلها لوحدها.',
        'The largest recorded type is ' + rows[0].k + ' with ' + fmt(rows[0].n, 0) + ' buildings, and the whole typed part is only ' + fmt(typed, 0) + '. Even inside that part, one type dominates, so the others (industrial, educational, religious) are too thin to analyse on their own.')
    };
  }});

ana({ sec: 'bld',
  t: ['كثافة المباني جوه الأرض السكنية المرسومة', 'Building density inside drawn residential land'],
  s: ['عدد المباني لكل كيلومتر مربع من landuse=residential.', 'Buildings per square kilometre of landuse=residential.'],
  ex: { what: ['بيحسب عدد المباني مقسوماً على مساحة المضلعات المرسومة كسكني، لكل محافظة.',
               'Computes buildings divided by the area of polygons drawn as residential land, per governorate.'],
        ana: ['زي ما تعد البيوت في منطقة سكنية معروفة حدودها: الرقم بيوصف كثافة السكن الحقيقية.',
              'Like counting houses inside a residential area with known borders: the number describes real housing density.'],
        why: ['بيفصل كثافة السكن عن مساحة الصحرا اللي بتخفض كثافة المحافظة كلها.'] },
  run: function () {
    var v = GOVS.filter(function (g) { return luT(g, 'residential') > 0; })
      .map(function (g) { return { g: g, v: g.bld.count / luT(g, 'residential') }; }).sort(function (a, b) { return b.v - a.v; });
    var figs = v.slice(0, 4).map(function (x) { return [gname(x.g), fmt(x.v, 0), 'per km²', fmt(luT(x.g, 'residential'), 1) + ' km² ' + t('سكني', 'residential')]; });
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 0), 'per km²', '']);
    return {
      figs: figs,
      f: 'density_in_residential(g) = buildings / residential_landuse_area\n' + gname(v[0].g) + ': ' + fmt(v[0].g.bld.count, 0) + ' / ' + fmt(luT(v[0].g, 'residential'), 2) + ' = ' + fmt(v[0].v, 0),
      as: t('بيفترض إن المباني كلها جوه المضلعات السكنية، وده مش صحيح بالضرورة.', 'It assumes all buildings sit inside the residential polygons, which is not necessarily true.'),
      cn: t('الكثافة جوه السكن المرسوم من ' + fmt(v[v.length - 1].v, 0) + ' لـ ' + fmt(v[0].v, 0) + ' مبنى لكل كم². الرقم ده أعلى بكتير من كثافة المحافظة كلها، ومعناه إن أرقام الكثافة على مساحة المحافظة بتخفي كثافة السكن الحقيقية بعشرات المرات.',
        'Density inside drawn residential land runs from ' + fmt(v[v.length - 1].v, 0) + ' to ' + fmt(v[0].v, 0) + ' buildings per km². That is far above whole-governorate density, which means density measured over the full area hides real housing density by orders of magnitude.')
    };
  }});

ana({ sec: 'bld',
  t: ['المباني الزراعية: الصوب والمنشآت', 'Agricultural buildings: greenhouses and sheds'],
  s: ['عدد ومساحة المباني الموسومة greenhouse ومواشي، وأكبر محافظة.', 'Count and area of buildings tagged greenhouse, and the largest governorate.'],
  ex: { what: ['بيعد المباني الموسومة greenhouse، ويجمع مساحتها، ويحدد أكبر محافظة.',
               'Counts buildings tagged greenhouse, sums their area, and identifies the largest governorate.'],
        ana: ['زي صوب زراعية على أطراف المدينة: مباني بمساحة كبيرة وسقف خفيف، مش سكن.',
              'Like greenhouses on a city\'s edge: large roofs, light structures, not housing.'],
        why: ['المباني الزراعية بتفسر جزء من متوسط المساحة العالي، ولازم تتشال لو بتقارن حجم البيوت.'] },
  run: function () {
    var n = btypeNat('greenhouse'), a = btypeArea('greenhouse');
    var v = GOVS.map(function (g) { return { g: g, n: g.bld.type.greenhouse ? g.bld.type.greenhouse[0] : 0, a: g.bld.type.greenhouse ? g.bld.type.greenhouse[1] : 0 }; }).sort(function (x, y) { return y.a - x.a; });
    var totalA = tot(function (g) { return g.bld.area; });
    return {
      figs: [[t('عدد', 'Count'), fmt(n, 0), '', pc(n / natSum('bld') * 100, 2) + ' ' + t('من المباني', 'of buildings')],
             [t('مساحة', 'Area'), fmt(a, 1), 'km²', pc(a / totalA * 100, 1) + ' ' + t('من مساحة الأسطح', 'of footprint')],
             [t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].a, 1), 'km²', ''],
             [t('متوسط الواحد', 'Average each'), fmt(n ? a * 1e6 / n : 0, 0), 'm²', '']],
      f: 'greenhouse: ' + fmt(n, 0) + ' buildings, ' + fmt(a, 2) + ' km²\nshare of footprint = ' + fmt(a, 2) + ' / ' + fmt(totalA, 2) + ' = ' + fmt(a / totalA * 100, 2) + '%',
      as: t('الوسم greenhouse بيتحط على الصوب، ومش كل مزرعة مرسومة كمبنى.', 'The greenhouse tag marks polytunnels; not every farm is drawn as a building.'),
      cn: t('الصوب ' + pc(n / natSum('bld') * 100, 2) + ' من عدد المباني لكن ' + pc(a / totalA * 100, 1) + ' من مساحة الأسطح، بمتوسط ' + fmt(n ? a * 1e6 / n : 0, 0) + ' م² للواحد. يعني عدد صغير من المباني الكبيرة بياخد مساحة أكبر من نصيبها، وده بيفسر جزء من ارتفاع متوسط المساحة في محافظات معينة.',
        'Greenhouses are ' + pc(n / natSum('bld') * 100, 2) + ' of buildings but ' + pc(a / totalA * 100, 1) + ' of footprint, at ' + fmt(n ? a * 1e6 / n : 0, 0) + ' m² each. A small number of large structures takes more than its share of area, explaining part of the high average footprint in some governorates.')
    };
  }});

ana({ sec: 'bld',
  t: ['تركيز العمران في القاهرة الكبرى', 'Concentration of buildings in Greater Cairo'],
  s: ['نصيب القاهرة والجيزة والقليوبية من المباني ومساحة الأسطح.', 'The share of Cairo, Giza and Qalyubia in buildings and footprint.'],
  ex: { what: ['بيجمع المباني في ثلاث محافظات ويقارنها بالإجمالي الوطني.',
               'Sums buildings in three governorates and compares them with the national total.'],
        ana: ['زي ما تشوف نص بيوت البلد في مدينة واحدة: التركيز بيغيّر معنى أي متوسط.',
              'Like seeing half a country\'s houses in one city: concentration changes what an average means.'],
        why: ['لو نصيبهم ضخم، فالمتوسط الوطني بيوصف القاهرة أكتر ما بيوصف مصر.'] },
  run: function () {
    var trio = ['Cairo', 'Giza', 'Qalyubia'];
    var b = trio.reduce(function (s, n) { return s + BY[n].bld.count; }, 0);
    var a = trio.reduce(function (s, n) { return s + BY[n].bld.area; }, 0);
    var ar = trio.reduce(function (s, n) { return s + BY[n].area; }, 0);
    return {
      figs: [[t('مباني', 'Buildings'), fmt(b, 0), '', pc(b / natSum('bld') * 100, 1) + ' ' + t('من مصر', 'of Egypt')],
             [t('مساحة الأسطح', 'Footprint'), fmt(a, 1), 'km²', pc(a / tot(function (g) { return g.bld.area; }) * 100, 1)],
             [t('مساحة الأرض', 'Land area'), fmt(ar, 0), 'km²', pc(ar / tot(function (g) { return g.area; }) * 100, 2)],
             [t('كثافة الثلاثة', 'Their density'), fmt(b / ar, 1), 'per km²', '']],
      f: 'share = (Cairo + Giza + Qalyubia) / Egypt\nbuildings ' + fmt(b, 0) + ' / ' + fmt(natSum('bld'), 0) + ' = ' + fmt(b / natSum('bld') * 100, 2) + '%',
      as: t('التقسيم على المحافظات زي ما هي في المستخرج، مش على تجمع القاهرة الكبرى الرسمي.', 'The split follows the extract\'s governorates, not the official Greater Cairo definition.'),
      cn: t('الثلاث محافظات فيها ' + pc(b / natSum('bld') * 100, 1) + ' من مباني مصر و' + pc(a / tot(function (g) { return g.bld.area; }) * 100, 1) + ' من مساحة الأسطح، على ' + pc(ar / tot(function (g) { return g.area; }) * 100, 2) + ' من مساحة الأرض بس. التركيز ده معناه إن أي متوسط وطني للمباني هو في الحقيقة متوسط القاهرة الكبرى مع أطراف.',
        'The three governorates hold ' + pc(b / natSum('bld') * 100, 1) + ' of Egypt\'s buildings and ' + pc(a / tot(function (g) { return g.bld.area; }) * 100, 1) + ' of footprint on just ' + pc(ar / tot(function (g) { return g.area; }) * 100, 2) + ' of the land. That concentration means any national building average is really a Greater Cairo average with some edges.')
    };
  }});

ana({ sec: 'bld',
  t: ['كام مبنى لكل مكان مأهول؟', 'How many buildings per settlement?'],
  s: ['عدد المباني مقسوماً على عدد نقاط الأماكن في المحافظة.', 'Buildings divided by the number of place points in the governorate.'],
  ex: { what: ['بيحسب متوسط عدد المباني لكل نقطة مكان مرسومة (مدينة، قرية، نجع).',
               'Computes buildings per drawn place point (city, village, hamlet).'],
        ana: ['زي ما تقسم عدد بيوت القرية على عدد النجوع: بيقول حجم المكان المرسوم.',
              'Like dividing a village\'s houses by its hamlets: it says the size of the drawn settlement.'],
        why: ['الرقم بيبين إذا كانت الأماكن مرسومة بتفصيل (كل نجع نقطة) ولا بشكل عام.'] },
  run: function () {
    var v = GOVS.filter(function (g) { var n = 0; for (var k in g.pl) n += g.pl[k]; return n > 0; })
      .map(function (g) { var n = 0; for (var k in g.pl) n += g.pl[k]; return { g: g, v: g.bld.count / n, n: n }; }).sort(function (a, b) { return b.v - a.v; });
    var natN = GOVS.reduce(function (s, g) { for (var k in g.pl) s += g.pl[k]; return s; }, 0);
    return {
      figs: [[t('أماكن مرسومة', 'Drawn places'), fmt(natN, 0), '', 'place=*'],
             [t('مباني لكل مكان', 'Buildings per place'), fmt(natSum('bld') / natN, 0), '', t('وطنياً', 'national')],
             [t('أعلى', 'Highest') + ': ' + gname(v[0].g), fmt(v[0].v, 0), '', ''],
             [t('أقل', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 0), '', '']],
      f: 'per_place = buildings / places\nnational = ' + fmt(natSum('bld'), 0) + ' / ' + fmt(natN, 0) + ' = ' + fmt(natSum('bld') / natN, 1),
      as: t('نقطة المكان مش عدد سكان: هي علامة على وجود تجمع.', 'A place point is not a population count: it marks that a settlement exists.'),
      cn: t('وطنياً ' + fmt(natSum('bld') / natN, 0) + ' مبنى لكل نقطة مكان، وأعلى محافظة ' + gname(v[0].g) + ' بـ ' + fmt(v[0].v, 0) + '. الفرق الكبير معناه إن تفصيل التقسيم السكاني مختلف: في محافظات كل نجع نقطة، وفي تانية التجمعات الكبيرة بس اللي مرسومة.',
        'Nationally ' + fmt(natSum('bld') / natN, 0) + ' buildings per place point, rising to ' + fmt(v[0].v, 0) + ' in ' + gname(v[0].g) + '. The wide spread means the settlement breakdown differs: some governorates give every hamlet a point, others only map the large settlements.')
    };
  }});

ana({ sec: 'bld',
  t: ['مساحة الأسطح مقابل الأرض السكنية', 'Footprint against residential land'],
  s: ['نسبة مساحة أسطح المباني من مساحة المضلعات السكنية المرسومة.', 'Footprint area as a share of drawn residential land area.'],
  ex: { what: ['بيقسم مساحة أسطح المباني على مساحة المضلعات المرسومة كسكني، لكل محافظة.',
               'Divides building footprint area by the area of polygons drawn as residential land.'],
        ana: ['زي ما تحسب نسبة المباني من مساحة الحي: الباقي شوارع وأفنية.',
              'Like computing the built share of a district: the rest is streets and yards.'],
        why: ['نسبة معقولة (20–50%) معناها إن المضلعات السكنية والمباني متسقة، ونسبة فوق 100% معناها إن فيه مباني بره المضلعات.'] },
  run: function () {
    var v = GOVS.filter(function (g) { return luT(g, 'residential') > 0; })
      .map(function (g) { return { g: g, v: g.bld.area / luT(g, 'residential') * 100 }; }).sort(function (a, b) { return b.v - a.v; });
    return {
      figs: [[t('أعلى', 'Highest') + ': ' + gname(v[0].g), pc(v[0].v, 1), '', ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), pc(v[1].v, 1), '', ''],
             [t('الوسيط', 'Median'), pc(med(v.map(function (x) { return x.v; })), 1), '', ''],
             [t('أقل', 'Lowest') + ': ' + gname(v[v.length - 1].g), pc(v[v.length - 1].v, 1), '', '']],
      f: 'ratio = footprint_area / residential_landuse × 100\nmedian = ' + fmt(med(v.map(function (x) { return x.v; })), 1) + '%',
      as: t('المباني مش كلها جوه المضلعات السكنية، والمضلعات مش كلها سكن فعلي.', 'Not all buildings sit inside residential polygons, and not all those polygons are real housing.'),
      cn: t('الوسيط ' + pc(med(v.map(function (x) { return x.v; })), 1) + '، لكن أعلى محافظة ' + gname(v[0].g) + ' عند ' + pc(v[0].v, 0) + '. النسبة فوق 100% معناها إن المباني في المحافظة دي أكتر من الأرض السكنية المرسومة، يعني المضلعات ناقصة أو المباني مرسومة بره نطاقها — تناقض داخلي في البيانات لازم يتقال.',
        'The median is ' + pc(med(v.map(function (x) { return x.v; })), 1) + ', but ' + gname(v[0].g) + ' reaches ' + pc(v[0].v, 0) + '. A share above 100% means that governorate has more building footprint than drawn residential land, so either the polygons are incomplete or buildings sit outside them: an internal contradiction in the data that must be named.')
    };
  }});

ana({ sec: 'bld',
  t: ['أنواع المباني بالمساحة: مين بياخد أكتر أرض', 'Building types by area: what takes the most ground'],
  s: ['أكبر أنواع المباني بمساحة السطح، ومتوسط مساحة الواحد.', 'Building types ranked by footprint area, with the average per building.'],
  ex: { what: ['بيرتب أنواع المباني حسب مساحة السطح الكلية، ويحسب متوسط مساحة المبنى في كل نوع.',
               'Ranks building types by total footprint and computes the average per building in each type.'],
        ana: ['زي ما تقارن مساحة مصنع بمساحة بيت: العدد واحد والتأثير على الأرض مختلف.',
              'Like comparing a factory with a house: both count as one, their effect on land differs.'],
        why: ['بيوضح إن عدد المباني مقياس ضعيف لوحده، والمساحة بتقول حاجة تانية.'] },
  run: function () {
    var keys = Object.keys(GOVS.reduce(function (o, g) { for (var k in g.bld.type) o[k] = 1; return o; }, {}));
    var rows = keys.map(function (k) { var a = btypeArea(k), n = btypeNat(k); return { k: k, a: a, n: n, avg: n ? a * 1e6 / n : 0 }; })
      .filter(function (r) { return r.a > 0; }).sort(function (a, b) { return b.a - a.a; });
    var figs = rows.slice(0, 4).map(function (r) { return [r.k, fmt(r.a, 1), 'km²', fmt(r.avg, 0) + ' m² ' + t('للواحد', 'each')]; });
    figs.push([t('الأنواع كلها', 'All types'), fmt(tot(function (g) { return g.bld.area; }), 1), 'km²', '']);
    return {
      figs: figs,
      f: 'area(type) = Σ footprint\naverage = area × 1e6 / count',
      as: t('المساحة محسوبة للمضلعات المغلقة بس؛ المبنى المرسوم كخط مساحته صفر.', 'Area covers closed polygons only; a building drawn as a line has zero area.'),
      cn: t('أكبر نوع بالمساحة ' + rows[0].k + ' (' + fmt(rows[0].a, 1) + ' كم² بمتوسط ' + fmt(rows[0].avg, 0) + ' م²)، وأصغر نوع في القايمة ' + rows[rows.length - 1].k + '. الترتيب بالمساحة مختلف عن الترتيب بالعدد، يعني أي تحليل بيعد المباني بس بيقلل من تأثير المنشآت الكبيرة على الأرض.',
        'The largest type by area is ' + rows[0].k + ' (' + fmt(rows[0].a, 1) + ' km², averaging ' + fmt(rows[0].avg, 0) + ' m² each), the smallest ' + rows[rows.length - 1].k + '. The order by area differs from the order by count, so counting buildings alone understates how much ground large facilities take.')
    };
  }});
