/* Section 4 — land use (part A) */
sec('land', 'استخدام الأرض', 'Land use');

function luNat(k) { var s = 0; GOVS.forEach(function (g) { s += luT(g, k); }); return s; }
function luKeys() { return Object.keys(GOVS.reduce(function (o, g) { for (var k in g.lu.type) o[k] = 1; return o; }, {})); }

ana({ sec: 'land',
  t: ['استخدام الأرض بأنواعه: مين بياخد أكبر مساحة', 'Land use by type: what takes the most area'],
  s: ['مساحة كل نوع استخدام أرض مرسوم، ونصيبه من المصنّف كله.', 'Area of every drawn land-use type and its share of all classified land.'],
  ex: { what: ['بيجمع مساحة كل نوع landuse على مستوى مصر، ويرتبهم، ويحسب نصيب كل نوع من المصنّف.',
               'Sums each land-use type nationally, ranks them, and computes each share of classified land.'],
        ana: ['زي ما تلون خريطة دولة بألوان الاستخدام: كل لون مساحته بتقول دوره.',
              'Like colouring a country map by land use: each colour\'s area says its role.'],
        why: ['الترتيب بيقول إيه اللي فعلاً مرسوم، وبيكشف إن أنواع مهمة زي الزراعة ممكن تكون أصغر من المتوقع.'] },
  run: function () {
    var tot = GOVS.reduce(function (s, g) { return s + g.lu.area; }, 0);
    var rows = luKeys().map(function (k) { return { k: k, a: luNat(k) }; }).filter(function (r) { return r.a > 0; }).sort(function (a, b) { return b.a - a.a; });
    var figs = rows.slice(0, 6).map(function (r) { return [r.k, fmt(r.a, 0), 'km²', pc(r.a / tot * 100, 1)]; });
    figs.push([t('المصنّف كله', 'All classified'), fmt(tot, 0), 'km²', '']);
    return {
      figs: figs,
      f: 'share(type) = area(type) / Σ area × 100\n' + rows[0].k + ': ' + fmt(rows[0].a, 0) + ' / ' + fmt(tot, 0) + ' = ' + fmt(rows[0].a / tot * 100, 1) + '%',
      as: t('المساحات لمضلعات مغلقة بس، والنوع اللي مش مرسوم مش موجود في القايمة.', 'Areas cover closed polygons only; a type nobody drew does not appear.'),
      cn: t('أكبر نوع مصنّف هو ' + rows[0].k + ' بـ ' + pc(rows[0].a / tot * 100, 1) + ' من المصنّف، والزراعة (' + (luNat('farmland') > 0 ? pc(luNat('farmland') / tot * 100, 1) : '0') + ') في المرتبة ' + (rows.findIndex(function (r) { return r.k === 'farmland'; }) + 1) + '. ترتيب زي ده بيقول إن اللي مرسوم في مصر مش هو اللي مهم على الأرض، لكن هو اللي حد اهتم يرسمه.',
        'The largest classified type is ' + rows[0].k + ' at ' + pc(rows[0].a / tot * 100, 1) + ' of classified land, with farmland at position ' + (rows.findIndex(function (r) { return r.k === 'farmland'; }) + 1) + '. Such an order says what is mapped in Egypt is what someone chose to map, not what matters on the ground.')
    };
  }});

ana({ sec: 'land',
  t: ['الأراضي الزراعية المرسومة', 'Drawn farmland'],
  s: ['إجمالي مساحة farmland ونصيبها من مساحة مصر، وأعلى ثلاث محافظات.', 'Total farmland area, its share of Egypt, and the top three governorates.'],
  ex: { what: ['بيجمع مساحة المضلعات الموسومة farmland ويقارنها بمساحة مصر، ويرتب المحافظات.',
               'Sums polygons tagged farmland, compares them with Egypt\'s area, and ranks governorates.'],
        ana: ['زي ما تلوّن الحقول على خريطة: الملوّن زراعة، والباقي مش معروف مش صحرا.',
              'Like colouring fields on a map: what is coloured is farmland, the rest is unknown rather than desert.'],
        why: ['أي مقارنة بين الزراعة والعمران لازم تبدأ من هنا، مع معرفة إن التغطية جزئية.'] },
  run: function () {
    var f = luNat('farmland'), area = tot(function (g) { return g.area; });
    var v = GOVS.map(function (g) { return { g: g, a: luT(g, 'farmland') }; }).sort(function (x, y) { return y.a - x.a; });
    return {
      figs: [[t('مساحة', 'Area'), fmt(f, 0), 'km²', 'landuse=farmland'],
             [t('من مساحة مصر', 'Of Egypt\'s area'), pc(f / area * 100, 2), '', fmt(area, 0) + ' km²'],
             [t('أعلى محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].a, 0), 'km²', pc(v[0].a / f * 100, 1) + ' ' + t('من الزراعة', 'of farmland')],
             [t('تلات محافظات', 'Top three'), pc((v[0].a + v[1].a + v[2].a) / f * 100, 1), '', t('من الزراعة المرسومة', 'of drawn farmland')]],
      f: 'farmland = ' + fmt(f, 0) + ' km²\nshare of Egypt = ' + fmt(f, 0) + ' / ' + fmt(area, 0) + ' = ' + fmt(f / area * 100, 3) + '%',
      as: t('الأرض الزراعية الحقيقية أكبر من كده بكتير؛ الرقم ده بيقيس الرسم.', 'Real farmland is far larger; this measures the mapping.'),
      cn: t('الزراعة المرسومة ' + fmt(f, 0) + ' كم² أي ' + pc(f / area * 100, 2) + ' من مصر، وثلاث محافظات بس فيها ' + pc((v[0].a + v[1].a + v[2].a) / f * 100, 1) + ' منها. التركيز ده معناه إن رسم الزراعة اتم في محافظات معينة، والرقم الوطني بيوصف حملة رسم مش أرض زراعية.',
        'Drawn farmland is ' + fmt(f, 0) + ' km², ' + pc(f / area * 100, 2) + ' of Egypt, and three governorates hold ' + pc((v[0].a + v[1].a + v[2].a) / f * 100, 1) + ' of it. That concentration means farmland mapping happened in particular governorates, so the national figure describes a mapping campaign, not farmland.')
    };
  }});

ana({ sec: 'land',
  t: ['نسبة الزراعة من مساحة كل محافظة', 'Farmland share of each governorate'],
  s: ['ترتيب المحافظات بنسبة الأرض الزراعية المرسومة من مساحتها.', 'Governorates ranked by drawn farmland share of their area.'],
  ex: { what: ['بيحسب مساحة farmland مقسومة على مساحة المحافظة، ويرتب.',
               'Computes farmland area divided by governorate area and ranks.'],
        ana: ['زي ما تقول نص أرض المحافظة زراعة: النسبة بتوصف شكلها بسرعة.',
              'Like saying half a governorate\'s land is farmed: the share describes its shape quickly.'],
        why: ['بتفرق بين محافظة دلتا زراعية ومحافظة صحراوية بنفس المساحة.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.farm_pct.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), pc(x.v, 1), '', fmt(luT(x.g, 'farmland'), 0) + ' km²']; });
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), pc(v[v.length - 1].v, 2), '', '']);
    return {
      figs: figs,
      f: 'farm_share(g) = farmland(g) / area(g) × 100\ntop = ' + fmt(v[0].v, 2) + '%',
      as: t('النسبة بتقيس المرسوم من الزراعة، مش الزراعة الفعلية.', 'The share measures drawn farmland, not actual farming.'),
      cn: t('أعلى نسبة ' + gname(v[0].g) + ' (' + pc(v[0].v, 1) + ') وأقل نسبة ' + gname(v[v.length - 1].g) + ' (' + pc(v[v.length - 1].v, 2) + '). الترتيب بيطابق جغرافيا الدلتا والوادي، يعني الرسم بيركز على الزراعة الحقيقية في المناطق الزراعية، وبيسيب الصحرا بدون تصنيف — وده سلوك منطقي مش خطأ.',
        'The highest share is ' + gname(v[0].g) + ' (' + pc(v[0].v, 1) + ') and the lowest ' + gname(v[v.length - 1].g) + ' (' + pc(v[v.length - 1].v, 2) + '). The order follows Delta and valley geography, meaning mapping concentrates on real farming areas and leaves the desert unclassified: sensible behaviour, not an error.')
    };
  }});

ana({ sec: 'land',
  t: ['الأرض المبنية المرسومة', 'Drawn built-up land'],
  s: ['مساحة المضلعات السكنية والتجارية والصناعية والإنشاءات، ونصيبها.', 'Area of residential, commercial, industrial and construction land, and its share.'],
  ex: { what: ['بيجمع مساحة المضلعات المرسومة كأرض مبنية ويقارنها بمساحة مصر.',
               'Sums polygons drawn as built-up land and compares them with Egypt\'s area.'],
        ana: ['زي ما تحدد الأحياء والمصانع على خريطة: ده اللي المدينة بتشغله.',
              'Like marking districts and factories: this is what the city occupies.'],
        why: ['مقارنتها بالزراعة بتقول حجم التوسع العمراني المرسوم بالنسبة للأرض الزراعية.'] },
  run: function () {
    var b = tot(function (g) { return BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0); });
    var area = tot(function (g) { return g.area; });
    var v = GOVS.map(function (g) { return { g: g, a: BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0) }; }).sort(function (x, y) { return y.a - x.a; });
    return {
      figs: [[t('مساحة', 'Area'), fmt(b, 0), 'km²', 'residential+commercial+industrial+construction+retail'],
             [t('من مساحة مصر', 'Of Egypt'), pc(b / area * 100, 3), '', ''],
             [t('أعلى محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].a, 0), 'km²', ''],
             [t('تلات محافظات', 'Top three'), pc((v[0].a + v[1].a + v[2].a) / b * 100, 1), '', '']],
      f: 'built = ' + fmt(b, 0) + ' km²\nshare = ' + fmt(b, 0) + ' / ' + fmt(area, 0) + ' = ' + fmt(b / area * 100, 3) + '%',
      as: t('الأرض المبنية في الواقع أكبر بكتير؛ المضلعات بتغطي المرسوم بس.', 'Real built-up land is far larger; polygons cover only what was drawn.'),
      cn: t('الأرض المبنية المرسومة ' + fmt(b, 0) + ' كم² أي ' + pc(b / area * 100, 3) + ' من مصر، وأكبرها ' + gname(v[0].g) + '. النسبة الصغيرة جداً دي مش لأن مصر فاضية، لكن لأن المضلعات المبنية مش مرسومة على مستوى الحضر كله؛ فهي حد أدنى مش قياس.',
        'Drawn built-up land is ' + fmt(b, 0) + ' km², ' + pc(b / area * 100, 3) + ' of Egypt, largest in ' + gname(v[0].g) + '. That tiny share is not because Egypt is empty but because built-up polygons are not mapped across whole cities: it is a floor, not a measurement.')
    };
  }});

ana({ sec: 'land',
  t: ['الأرض العسكرية: مساحة مقفولة داخل الحدود', 'Military land: closed areas inside the borders'],
  s: ['مساحة landuse=military، ومقارنتها بالزراعة والأرض المبنية.', 'Area tagged landuse=military, compared with farmland and built-up land.'],
  ex: { what: ['بيجمع مساحة المضلعات الموسومة military ويقارنها بغيره من الأنواع.',
               'Sums polygons tagged military and compares them with other types.'],
        ana: ['زي ما تلاقي مساحة كبيرة مسوّرة على الخريطة بدون تفصيل: معروفة الحدود، مجهولة الاستخدام.',
              'Like a large fenced area on a map with no detail: known borders, unknown use.'],
        why: ['مساحة عسكرية كبيرة في الأرقام بتغيّر أي حساب عن «الأرض المتاحة» أو «الأرض المبنية».'] },
  run: function () {
    var m = luNat('military'), f = luNat('farmland'), b = tot(function (g) { return BUILT.reduce(function (s, k) { return s + luT(g, k); }, 0); });
    var v = GOVS.map(function (g) { return { g: g, a: luT(g, 'military') }; }).sort(function (x, y) { return y.a - x.a; });
    return {
      figs: [[t('عسكري', 'Military'), fmt(m, 0), 'km²', 'landuse=military'],
             [t('مقابل الزراعة', 'Against farmland'), pc(m / f * 100, 1), '', fmt(f, 0) + ' km²'],
             [t('مقابل المبنية', 'Against built-up'), fmt(m / (b || 1), 1) + '×', '', fmt(b, 0) + ' km²'],
             [t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].a, 0), 'km²', pc(v[0].a / m * 100, 1)]],
      f: 'military = ' + fmt(m, 0) + ' km²\nmilitary / farmland = ' + fmt(m, 0) + ' / ' + fmt(f, 0) + ' = ' + fmt(m / f * 100, 1) + '%',
      as: t('الوسم military بيتحط على مناطق عسكرية معروفة الحدود؛ مش كل المناطق العسكرية مرسومة.', 'The military tag marks fenced military areas; not all are mapped.'),
      cn: t('الأرض العسكرية المرسومة ' + fmt(m, 0) + ' كم²، أي ' + pc(m / f * 100, 1) + ' من الزراعة المرسومة و' + fmt(m / (b || 1), 1) + ' ضعف الأرض المبنية. ده معناه إن أكبر مساحات مصنّفة في مصر بعد الزراعة مش عمران ولا صناعة، لكن مناطق مقفولة — وده بيفسر ليه الأرقام الزراعية والعمرانية تبدو صغيرة.',
        'Drawn military land is ' + fmt(m, 0) + ' km², ' + pc(m / f * 100, 1) + ' of drawn farmland and ' + fmt(m / (b || 1), 1) + ' times built-up land. The largest classified areas in Egypt after farmland are therefore neither urban nor industrial but closed areas, which explains why farming and settlement figures look small.')
    };
  }});

ana({ sec: 'land',
  t: ['المحاجر: أين التعدين على الخريطة', 'Quarries: where mining appears on the map'],
  s: ['مساحة المضلعات الموسومة quarry، وأكبر المحافظات.', 'Area of polygons tagged quarry, and the largest governorates.'],
  ex: { what: ['بيجمع مساحة المضلعات الموسومة quarry ويرتب المحافظات.',
               'Sums polygons tagged quarry and ranks governorates.'],
        ana: ['زي حفرة كبيرة في الصحرا: مساحة معروفة، ونوعها مكتوب.',
              'Like a big pit in the desert: known area, recorded type.'],
        why: ['التعدين بيفسر جزء من الأرض المصنّفة في الصحرا، وبيوضح إن التصنيف مش زراعة بس.'] },
  run: function () {
    var q = luNat('quarry');
    var v = GOVS.map(function (g) { return { g: g, a: luT(g, 'quarry') }; }).sort(function (x, y) { return y.a - x.a; });
    return {
      figs: [[t('مساحة', 'Area'), fmt(q, 1), 'km²', 'landuse=quarry'],
             [t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), fmt(v[0].a, 1), 'km²', pc(v[0].a / (q || 1) * 100, 1)],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), fmt(v[1].a, 1), 'km²', ''],
             [t('محافظات فيها محاجر', 'Governorates with quarries'), String(v.filter(function (x) { return x.a > 0; }).length), t('من 27', 'of 27'), '']],
      f: 'quarry = ' + fmt(q, 2) + ' km² across ' + v.filter(function (x) { return x.a > 0; }).length + ' governorates',
      as: t('المحاجر المرسومة أقل بكتير من الحقيقية، والوسم بيتحط على اللي حد رسمه.', 'Drawn quarries are far fewer than real ones; the tag marks what someone mapped.'),
      cn: t('المحاجر ' + fmt(q, 1) + ' كم² في ' + v.filter(function (x) { return x.a > 0; }).length + ' محافظة، أكبرها ' + gname(v[0].g) + ' بـ ' + pc(v[0].a / (q || 1) * 100, 1) + '. الرقم صغير جداً بالنسبة لتعدين مصر الفعلي، ومعناه إن المحاجر مش مرسومة كمضلعات في معظمها، فأي حساب للأرض المتأثرة بالتعدين من المصدر ده مش ممكن.',
        'Quarries cover ' + fmt(q, 1) + ' km² in ' + v.filter(function (x) { return x.a > 0; }).length + ' governorates, ' + gname(v[0].g) + ' leading with ' + pc(v[0].a / (q || 1) * 100, 1) + '. That is tiny against real mining in Egypt, so quarries are mostly not drawn as polygons and land affected by mining cannot be computed from this source.')
    };
  }});
