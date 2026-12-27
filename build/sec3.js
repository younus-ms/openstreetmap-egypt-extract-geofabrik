/* Section 3 — buildings (part A) */
sec('bld', 'المباني', 'Buildings');

ana({ sec: 'bld',
  t: ['عدد المباني المرسومة: ومين نوعه مجهول', 'Drawn buildings: and how many have no type'],
  s: ['إجمالي المباني، ونسبة اللي نوعها building=yes فقط.', 'Total buildings, and the share tagged only building=yes.'],
  ex: { what: ['بيعد كل المباني المرسومة كمضلع، ويفصل اللي نوعها مكتوب عن اللي مكتوب عليها building=yes بس.',
               'Counts every building drawn as a polygon and separates those with a recorded type from those tagged only building=yes.'],
        ana: ['زي كشف بيوت فيه العنوان بس بدون نوع السكن: تعرف إنه بيت، ومش تعرف سكني ولا تجاري.',
              'Like a housing list with addresses but no type: you know it is a building, not whether it is housing or trade.'],
        why: ['كل تحليل بيفصل أنواع المباني محدود بنسبة المباني اللي نوعها معروف.'] },
  run: function () {
    var n = natSum('bld');
    var yes = GOVS.reduce(function (s, g) { return s + (g.bld.type.yes ? g.bld.type.yes[0] : 0); }, 0);
    return {
      figs: [[t('مباني', 'Buildings'), fmt(n, 0), '', '2026-12-26'],
             [t('نوعها yes فقط', 'Tagged yes only'), fmt(yes, 0), '', pc(yes / n * 100, 1)],
             [t('نوعها محدد', 'With a type'), fmt(n - yes, 0), '', pc((n - yes) / n * 100, 1)],
             [t('مساحة السطح الكلية', 'Total footprint'), fmt(tot(function (g) { return g.bld.area; }), 1), 'km²', '']],
      f: 'typed_share = (all − yes_only) / all × 100\n= (' + fmt(n, 0) + ' − ' + fmt(yes, 0) + ') / ' + fmt(n, 0) + ' = ' + fmt((n - yes) / n * 100, 2) + '%',
      as: t('building=yes معناه «مبنى» بدون تحديد النوع، مش معناه إنه سكني.', 'building=yes means "a building" with no type, not that it is residential.'),
      cn: t('من ' + fmt(n, 0) + ' مبنى، ' + pc(yes / n * 100, 1) + ' نوعها مجهول (yes بس) و' + pc((n - yes) / n * 100, 1) + ' نوعها محدد. يعني أي رقم عن «المباني السكنية» في مصر من المصدر ده بيغطي جزء صغير من المباني، والغالبية رقم إجمالي بدون نوع.',
        'Of ' + fmt(n, 0) + ' buildings, ' + pc(yes / n * 100, 1) + ' have no type and ' + pc((n - yes) / n * 100, 1) + ' do. Any figure about "residential buildings" in Egypt from this source covers a small part, while the majority is a total without a type.')
    };
  }});

ana({ sec: 'bld',
  t: ['كثافة المباني: أعلى 5 وأقل 5 محافظات', 'Building density: top five and bottom five'],
  s: ['عدد المباني المرسومة لكل كيلومتر مربع.', 'Drawn buildings per square kilometre.'],
  ex: { what: ['بيحسب عدد المباني مقسوماً على مساحة المحافظة، ويرتب المحافظات.',
               'Computes buildings divided by governorate area and ranks governorates.'],
        ana: ['زي ما تعد البيوت في كل كيلومتر مربع من حي: بيبان في المناطق المبنية وبيختفي في الصحرا.',
              'Like counting houses per square kilometre of a district: visible in built-up areas, invisible in desert.'],
        why: ['أوضح مقياس لكثافة العمران المرسوم، وبيستخدم في مقارنة المحافظات.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.bld_dens.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.v, 2), 'per km²', fmt(x.g.bld.count, 0) + t(' مبنى', ' buildings')]; });
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 4), 'per km²', '']);
    return {
      figs: figs,
      f: 'bld_density(g) = buildings / area\n' + gname(v[0].g) + ': ' + fmt(v[0].g.bld.count, 0) + ' / ' + fmt(v[0].g.area, 0) + ' = ' + fmt(v[0].v, 3),
      as: t('المباني المرسومة أقل من الحقيقية في كل المحافظات، فالكثافة دي حد أدنى.', 'Drawn buildings are fewer than real ones everywhere, so this density is a floor.'),
      cn: t('أعلى كثافة ' + gname(v[0].g) + ' (' + fmt(v[0].v, 2) + ' مبنى/كم²) وأقلها ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 4) + ')، بفرق ' + fmt(v[0].v / (v[v.length - 1].v || 0.001), 0) + ' ضعف. الفرق ده مش عمراني بحت: المحافظات الصحراوية مساحتها بتخفض الكثافة حتى لو فيها مدن مرسومة.',
        'The highest density is ' + gname(v[0].g) + ' (' + fmt(v[0].v, 2) + ' per km²) and the lowest ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 4) + '), a factor of ' + fmt(v[0].v / (v[v.length - 1].v || 0.001), 0) + '. The gap is not purely urban: desert area lowers density even where towns are mapped.')
    };
  }});

ana({ sec: 'bld',
  t: ['متوسط مساحة المبنى: مين عنده أكبر', 'Average footprint: who has the largest'],
  s: ['مساحة السطح ÷ عدد المباني، مرتبة، وأعلى ثلاث محافظات.', 'Footprint divided by building count, ranked, with the top three.'],
  ex: { what: ['بيحسب متوسط مساحة سطح المبنى في كل محافظة من الأرقام المرسومة.',
               'Computes the average building footprint per governorate from the drawn figures.'],
        ana: ['زي ما تقسم مساحة فصل على عدد الطلبة: بيطلع نصيب الطالب.',
              'Like dividing a classroom by its students: you get one share.'],
        why: ['المتوسط العالي مش بالضرورة قصور: ممكن يكون مزارع أو منشآت صناعية مرسومة كمبنى.'] },
  run: function () {
    var v = GOVS.filter(function (g) { return g.bld.count > 0; }).map(function (g) { return { g: g, v: MET.bld_avg.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    var nat = tot(function (g) { return g.bld.area; }) * 1e6 / natSum('bld');
    var figs = v.slice(0, 3).map(function (x) { return [gname(x.g), fmt(x.v, 0), 'm²', fmt(x.g.bld.count, 0) + t(' مبنى', ' buildings')]; });
    figs.push([t('مصر كلها', 'Egypt'), fmt(nat, 0), 'm²', '']);
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 0), 'm²', '']);
    return {
      figs: figs,
      f: 'avg_footprint(g) = footprint_area(g) × 1e6 / buildings(g)\nnational = ' + fmt(tot(function (g) { return g.bld.area; }), 2) + ' km² × 1e6 / ' + fmt(natSum('bld'), 0) + ' = ' + fmt(nat, 0) + ' m²',
      as: t('المباني المرسومة كمضلع بس هي اللي داخلة، والمتوسط بيتأثر بالمنشآت الكبيرة.', 'Only buildings drawn as polygons count, and the mean is pulled by large facilities.'),
      cn: t('المتوسط الوطني ' + fmt(nat, 0) + ' م²، وأعلى محافظة ' + gname(v[0].g) + ' بـ ' + fmt(v[0].v, 0) + ' م² وأقلها ' + fmt(v[v.length - 1].v, 0) + '. المتوسط العالي جداً في ' + gname(v[0].g) + ' مش كثافة سكن، هو منشآت كبيرة زي مزارع أو صناعة مرسومة كمبنى، ولو اعتبرته حجم بيت هتغلط في تفسير العمران.',
        'The national average is ' + fmt(nat, 0) + ' m², from ' + fmt(v[0].v, 0) + ' m² in ' + gname(v[0].g) + ' down to ' + fmt(v[v.length - 1].v, 0) + '. The very high average in ' + gname(v[0].g) + ' is not housing density but large facilities such as farms or industry drawn as buildings, so reading it as house size would misread the settlement.')
    };
  }});

ana({ sec: 'bld',
  t: ['عدد الأدوار: المعلومة اللي بتخلي المساحة البنائية ممكنة', 'Floor counts: the fact that makes built space computable'],
  s: ['نسبة المباني بعدد أدوار، ومتوسط الأدوار حيث مكتوب.', 'Share of buildings with a floor count, and average floors where recorded.'],
  ex: { what: ['بيحسب نسبة المباني اللي عليها building:levels ومتوسط الأدوار في الجزء ده.',
               'Computes the share of buildings with building:levels and the average floors in that part.'],
        ana: ['زي عمارة من غير بيان أدوار: تعرف إنها عمارة، ومش تعرف تسكن كام دور.',
              'Like a block with no floor count: you know it is a block, not how many flats it holds.'],
        why: ['من غير الأدوار، مساحة البناء الكلية (الأرض × الأدوار) مش قابلة للحساب من المصدر.'] },
  run: function () {
    var n = natSum('bld'), lv = GOVS.reduce(function (s, g) { return s + g.bld.lv; }, 0);
    var avgLv = GOVS.reduce(function (s, g) { return s + g.bld.lvsum; }, 0) / (lv || 1);
    var v = GOVS.map(function (g) { return { g: g, pct: MET.bld_lv.f(g) }; }).sort(function (a, b) { return b.pct - a.pct; });
    return {
      figs: [[t('مباني بعدد أدوار', 'Buildings with floors'), fmt(lv, 0), '', pc(lv / n * 100, 2)],
             [t('متوسط الأدوار', 'Average floors'), fmt(avgLv, 2), t('دور', 'floors'), t('حيث مكتوب', 'where recorded')],
             [t('أعلى تغطية', 'Best coverage') + ': ' + gname(v[0].g), pc(v[0].pct, 1), '', ''],
             [t('محافظات بصفر', 'Governorates at zero'), String(v.filter(function (x) { return x.pct === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'levels_share = ' + fmt(lv, 0) + ' / ' + fmt(n, 0) + ' = ' + fmt(lv / n * 100, 3) + '%\navg_levels = Σ levels / ' + fmt(lv, 0) + ' = ' + fmt(avgLv, 3),
      as: t('المتوسط محسوب على المباني اللي أدوارها مكتوبة فقط، ومش ممثل لكل المباني.', 'The average covers only buildings with a recorded floor count and is not representative of all.'),
      cn: t('الأدوار مكتوبة على ' + pc(lv / n * 100, 2) + ' من المباني فقط، ومتوسطها ' + fmt(avgLv, 1) + ' دور. النتيجة إن مساحة البناء الكلية في مصر غير معروفة من المصدر: عندنا الأرض اللي المباني واقفة عليها، ومش عندنا الأدوار اللي فوقيها.',
        'Floors are recorded for only ' + pc(lv / n * 100, 2) + ' of buildings, averaging ' + fmt(avgLv, 1) + '. Total built space in Egypt is therefore unknown from this source: we have the ground the buildings stand on, not the floors above it.')
    };
  }});

ana({ sec: 'bld',
  t: ['تقدير مساحة البناء الكلية (بافتراض)', 'Estimating total built space (an assumption)'],
  s: ['مساحة السطح × متوسط الأدوار في الجزء المعروف، مطبقة على كل المباني.', 'Footprint × average floors in the known part, applied to all buildings.'],
  ex: { what: ['بيستخدم متوسط الأدوار في المباني اللي أدوارها مكتوبة، ويطبقه على إجمالي مساحة الأسطح عشان يطلع تقدير لمساحة البناء.',
               'Takes the average floors among buildings that record them and applies it to all footprint area to estimate built space.'],
        ana: ['زي ما تعرف متوسط أدوار عمارة من عمارة واحدة في الشارع وتطبقه على الشارع كله: تقدير، مش قياس.',
              'Like taking the average floors from one block on a street and applying it to the whole street: an estimate, not a measurement.'],
        why: ['الفرق بين الأرض والأدوار هو الفرق بين مدينة أفقية ومدينة رأسية، والتقدير ده بيقوله بالتقريب مع افتراضه ظاهر.'] },
  run: function () {
    var area = tot(function (g) { return g.bld.area; });
    var lv = GOVS.reduce(function (s, g) { return s + g.bld.lv; }, 0);
    var avgLv = GOVS.reduce(function (s, g) { return s + g.bld.lvsum; }, 0) / (lv || 1);
    var est = area * avgLv;
    return {
      figs: [[t('مساحة السطح', 'Footprint'), fmt(area, 1), 'km²', t('مقيسة', 'measured')],
             [t('متوسط الأدوار', 'Average floors'), fmt(avgLv, 2), '', t('من ' + fmt(lv, 0) + ' مبنى', 'from ' + fmt(lv, 0) + ' buildings')],
             [t('تقدير مساحة البناء', 'Estimated built space'), fmt(est, 1), 'km²', t('تقدير', 'estimate')],
             [t('التقدير ÷ المساحة', 'Estimate ÷ area'), pc(est / tot(function (g) { return g.area; }) * 100, 3), '', '']],
      f: 'built_space ≈ footprint × avg_levels\n= ' + fmt(area, 2) + ' km² × ' + fmt(avgLv, 3) + ' = ' + fmt(est, 2) + ' km²',
      as: t('افتراض: متوسط الأدوار في المباني المكتوبة يمثل كل المباني، وده غير مضمون لأن المباني اللي أدوارها مكتوبة غالباً اللي حد اهتم بيها.',
            'Assumption: the average floors among recorded buildings represents all buildings, which is not guaranteed because recorded ones are usually the ones someone cared about.'),
      cn: t('التقدير ' + fmt(est, 0) + ' كم² مساحة بناء، أي ' + pc(est / tot(function (g) { return g.area; }) * 100, 2) + ' من مساحة مصر. الرقم ده تقدير مش قياس، ولو المتوسط الحقيقي 3 أدوار بدل ' + fmt(avgLv, 1) + ' التقدير هيزيد ' + fmt(est * (3 / avgLv - 1), 0) + ' كم²، فالتقدير ده حد أدنى محتمل مش رقم نهائي.',
        'The estimate is ' + fmt(est, 0) + ' km² of built space, ' + pc(est / tot(function (g) { return g.area; }) * 100, 2) + ' of Egypt. It is an estimate, not a measurement: at three real floors instead of ' + fmt(avgLv, 1) + ' it rises by ' + fmt(est * (3 / avgLv - 1), 0) + ' km², so treat it as a likely floor rather than a final number.')
    };
  }});

ana({ sec: 'bld',
  t: ['المباني اللي ليها اسم', 'Buildings that carry a name'],
  s: ['نسبة المباني المسماة في كل محافظة، وأعلى ثلاث.', 'Named building share per governorate, and the top three.'],
  ex: { what: ['بيحسب نسبة المباني اللي عليها وسم name من كل المباني المرسومة.',
               'Computes the share of drawn buildings carrying a name tag.'],
        ana: ['زي ما تدور على عمارة بالاسم في حي: لو الاسم مش مكتوب، لازم توصفها بعنوان.',
              'Like looking for a block by name: with no name you must describe it by address.'],
        why: ['الأسماء هي اللي بتخلي المبنى قابل للاستخدام في البحث، ونقصها معناه إن الخريطة مفيدة للرسم مش للناس.'] },
  run: function () {
    var n = natSum('bld'), named = GOVS.reduce(function (s, g) { return s + g.bld.named; }, 0);
    var v = GOVS.map(function (g) { return { g: g, pct: MET.bld_named.f(g) }; }).sort(function (a, b) { return b.pct - a.pct; });
    return {
      figs: [[t('مباني مسماة', 'Named buildings'), fmt(named, 0), '', pc(named / n * 100, 2)],
             [t('أعلى', 'Top') + ': ' + gname(v[0].g), pc(v[0].pct, 1), '', ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), pc(v[1].pct, 1), '', ''],
             [t('محافظات بدون أسماء', 'Governorates with none'), String(v.filter(function (x) { return x.pct === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'named_share = ' + fmt(named, 0) + ' / ' + fmt(n, 0) + ' = ' + fmt(named / n * 100, 3) + '%',
      as: t('المبنى ممكن يكون معروف باسمه للحي كله ومش مكتوب في الخريطة.', 'A building may be known by name locally and not recorded in the map.'),
      cn: t('المباني المسماة ' + pc(named / n * 100, 2) + ' فقط، وفي ' + v.filter(function (x) { return x.pct === 0; }).length + ' محافظة مفيش ولا مبنى مسمى. يعني المباني في الخريطة دي أشكال مش أماكن معروفة، وأي استخدام بيعتمد على الأسماء هيحتاج مصدر تاني.',
        'Only ' + pc(named / n * 100, 2) + ' of buildings are named, and ' + v.filter(function (x) { return x.pct === 0; }).length + ' governorates have no named building at all. The buildings on this map are shapes, not known places, and any use that depends on names needs another source.')
    };
  }});

ana({ sec: 'bld',
  t: ['العناوين: مبنى بعنوان في كام محافظة', 'Addresses: how many governorates have addressed buildings'],
  s: ['نسبة المباني اللي عليها شارع أو مدينة في العنوان.', 'Share of buildings with a street or city in the address.'],
  ex: { what: ['بيحسب نسبة المباني اللي عليها addr:street أو addr:city.',
               'Computes the share of buildings carrying addr:street or addr:city.'],
        ana: ['زي ما تحتاج عنوان لتوصيل طلب: المبنى المرسوم من غير عنوان مش قابل للتوصيل.',
              'Like needing an address to deliver an order: a drawn building without one cannot be delivered to.'],
        why: ['العنوان هو الفرق بين خريطة للرسم وخريطة للاستخدام اليومي.'] },
  run: function () {
    var n = natSum('bld'), a = GOVS.reduce(function (s, g) { return s + g.bld.addr; }, 0);
    var v = GOVS.map(function (g) { return { g: g, pct: g.bld.count ? g.bld.addr / g.bld.count * 100 : 0 }; }).sort(function (x, y) { return y.pct - x.pct; });
    return {
      figs: [[t('مباني بعنوان', 'Addressed buildings'), fmt(a, 0), '', pc(a / n * 100, 2)],
             [t('أعلى', 'Top') + ': ' + gname(v[0].g), pc(v[0].pct, 1), '', ''],
             [t('محافظات بصفر', 'Governorates at zero'), String(v.filter(function (x) { return x.pct === 0; }).length), t('من 27', 'of 27'), ''],
             [t('الوسيط', 'Median'), pc(med(v.map(function (x) { return x.pct; })), 2), '', '']],
      f: 'addr_share = ' + fmt(a, 0) + ' / ' + fmt(n, 0) + ' = ' + fmt(a / n * 100, 3) + '%',
      as: t('العنوان ممكن يكون على نقطة منفصلة مش على المبنى، فالنسبة دي حد أدنى.', 'An address may sit on a separate point rather than the building, so this is a floor.'),
      cn: t('العناوين على ' + pc(a / n * 100, 2) + ' من المباني، وفي ' + v.filter(function (x) { return x.pct === 0; }).length + ' محافظة بدون أي عنوان. النتيجة إن التوصيل أو البحث بالعنوان من المصدر ده مستحيل في معظم مصر، والخريطة صالحة للتحليل المكاني مش للخدمات.',
        'Addresses sit on ' + pc(a / n * 100, 2) + ' of buildings and ' + v.filter(function (x) { return x.pct === 0; }).length + ' governorates have none. Delivery or address search is therefore impossible from this source across most of Egypt: the map suits spatial analysis, not services.')
    };
  }});
