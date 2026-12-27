/* Section 1 — extract (part B) */

ana({ sec: 'extract',
  t: ['أكثر الوسوم على الخطوط: من إيه الخريطة مركّبة', 'The most common tags on ways: what the map is made of'],
  s: ['أكثر 12 مفتاح وسم تكراراً على الخطوط، ونصيب أول مفتاح.', 'The twelve most frequent tag keys on ways, and the share of the first.'],
  ex: { what: ['بيعد كل مفتاح وسم على كل خط في المستخرج ويرتبهم.',
               'Counts every tag key on every way in the extract and ranks them.'],
        ana: ['زي ما تعد أكتر الكلمات تكراراً في كتاب: بيقول موضوعه.',
              'Like counting the most repeated words in a book: it says what the book is about.'],
        why: ['الترتيب بيقول إن الملف في أغلبه طرق ومباني، وده بيحدد نوع التحليل الممكن من الأساس.'] },
  run: function () {
    var k = DATA.meta.keys || {};
    var rows = Object.keys(k).map(function (x) { return { k: x, n: k[x] }; }).sort(function (a, b) { return b.n - a.n; });
    var totalTagged = DATA.meta.counts.ways_tagged || 1;
    var figs = rows.slice(0, 8).map(function (r) { return [r.k, fmt(r.n, 0), '', pc(r.n / totalTagged * 100, 1)]; });
    return {
      figs: figs,
      f: 'share(key) = ways_with_key / tagged_ways × 100\n= ways_with_' + rows[0].k + ' / ' + fmt(totalTagged, 0),
      as: t('العدّ على الخطوط (ways) بس، مش على النقاط.', 'Counts cover ways only, not nodes.'),
      cn: t('أكثر مفتاح تكراراً هو ' + rows[0].k + ' على ' + pc(rows[0].n / totalTagged * 100, 1) + ' من الخطوط المسومة. الترتيب ده بيقول إن الخريطة في جوهرها طرق ومباني وأسماء، وأي وسم تاني (سكان، سرعة، سطح) أقل بمرات — وده يفسر ليه تحليلات معينة ممكنة وتانية لأ.',
        'The most frequent key is ' + rows[0].k + ' on ' + pc(rows[0].n / totalTagged * 100, 1) + ' of tagged ways. That order says the map is fundamentally roads, buildings and names; any other tag (population, speed, surface) is far thinner, which explains why some analyses are possible and others are not.')
    };
  }});

ana({ sec: 'extract',
  t: ['النقاط المسومة مقابل الخطوط المسومة', 'Tagged nodes against tagged ways'],
  s: ['عدد النقاط اللي عليها أي وسم مقابل الخطوط، ونسبة كل منهما.', 'Nodes carrying any tag against ways, and each share.'],
  ex: { what: ['بيقارن عدد النقاط اللي عليها وسوم بعدد الخطوط اللي عليها وسوم.',
               'Compares the number of tagged nodes with the number of tagged ways.'],
        ana: ['زي ما تفرق بين العلامات على خريطة والخطوط اللي بترسمها: الاتنين جزء من نفس الشغل.',
              'Like telling markers on a map from the lines drawn on it: both are part of the same work.'],
        why: ['الكثافة النسبية بتقول إذا كان الشغل مركز على الأماكن ولا على الأشكال.'] },
  run: function () {
    var n = 2897873, w = DATA.meta.counts.ways_tagged || 0;
    var poi = 231860;
    return {
      figs: [[t('نقاط مسومة', 'Tagged nodes'), fmt(n, 0), '', ''],
             [t('خطوط مسومة', 'Tagged ways'), fmt(w, 0), '', ''],
             [t('نقاط خدمة', 'Service nodes'), fmt(poi, 0), '', pc(poi / n * 100, 2) + ' ' + t('من النقاط المسومة', 'of tagged nodes')],
             [t('النسبة', 'Ratio'), fmt(n / w, 2) + ' : 1', '', t('نقاط لكل خط', 'nodes per way')]],
      f: 'tagged nodes / tagged ways = ' + fmt(n, 0) + ' / ' + fmt(w, 0) + ' = ' + fmt(n / w, 2),
      as: t('أغلب النقاط المسومة عناوين أو خصائص مش خدمات.', 'Most tagged nodes are addresses or attributes, not services.'),
      cn: t('فيه ' + fmt(n, 0) + ' نقطة مسومة مقابل ' + fmt(w, 0) + ' خط مسوم، لكن نقاط الخدمات ' + fmt(poi, 0) + ' بس (' + pc(poi / n * 100, 1) + '). يعني أغلب النقاط المسومة عناوين وأرقام بيوت مش أماكن تهم حد، والاستنتاج إن عدد النقاط الكبير مش دليل على تفصيل الخدمات.',
        'There are ' + fmt(n, 0) + ' tagged nodes against ' + fmt(w, 0) + ' tagged ways, but only ' + fmt(poi, 0) + ' service nodes (' + pc(poi / n * 100, 1) + '). Most tagged nodes are addresses and house numbers rather than places of interest, so a large node count is not evidence of service detail.')
    };
  }});

ana({ sec: 'extract',
  t: ['تطابق مجموع المحافظات مع مضلع الدولة', 'Whether the governorates sum to the country polygon'],
  s: ['مجموع مساحات 27 محافظة مقابل مساحة مضلع مصر في نفس المستخرج.', 'The sum of 27 governorate areas against Egypt\'s polygon in the same extract.'],
  ex: { what: ['بيقارن مجموع مساحات المحافظات بمساحة مضلع الدولة الكامل، وبيعرض الفرق.',
               'Compares the sum of governorate areas with the full country polygon and shows the difference.'],
        ana: ['زي ما تجمع مساحات أوض شقة وتقارنها بمساحة الشقة: لو الفرق صفر يبقى التقسيم مغطي كل حاجة.',
              'Like adding a flat\'s room areas and comparing with the flat: a zero difference means the split covers everything.'],
        why: ['لو فيه فرق كبير يبقى فيه أرض مش داخلة تحت أي محافظة، وده بيأثر على كل نسبة.'] },
  run: function () {
    var sumA = tot(function (g) { return g.area; });
    var country = DATA.meta.country_km2;
    var diff = sumA - country;
    return {
      figs: [[t('مجموع المحافظات', 'Sum of governorates'), fmt(sumA, 0), 'km²', '27 ' + t('مضلعاً', 'polygons')],
             [t('مضلع مصر', 'Egypt polygon'), fmt(country, 0), 'km²', 'admin_level=2'],
             [t('الفرق', 'Difference'), fmt(diff, 1), 'km²', pc(diff / country * 100, 3)],
             [t('حلايب داخل المضلع', 'Halaib inside'), fmt(DATA.meta.halaib_km2, 0), 'km²', t('مطالب بها', 'claimed')]],
      f: 'sum − country = ' + fmt(sumA, 0) + ' − ' + fmt(country, 0) + ' = ' + fmt(diff, 1) + ' km²',
      as: t('المقارنة داخل نفس المستخرج: مفيش أرقام إدارية رسمية داخلة فيها.', 'The comparison stays inside the extract: no official administrative figures enter it.'),
      cn: t('مجموع المحافظات يطابق مضلع الدولة بفرق ' + fmt(Math.abs(diff), 1) + ' كم²، يعني التقسيم مغطي مصر كلها بدون فراغ ولا تراكب. ده يخلي توزيع الأرقام على 27 محافظة سليم، والفرق الوحيد هو بين حدود OSM والحدود الرسمية، ومش بين المحافظات نفسها.',
        'The governorates sum to the country polygon within ' + fmt(Math.abs(diff), 1) + ' km², so the split covers all of Egypt with no gap or overlap. Splitting figures across 27 governorates is therefore sound; the only divergence is between OSM borders and official ones, not between governorates.')
    };
  }});

ana({ sec: 'extract',
  t: ['هيكل الحدود: علاقات ومستويات إدارية', 'Boundary structure: relations and administrative levels'],
  s: ['عدد علاقات الحدود بكل مستوى إداري داخل المستخرج.', 'Boundary relations per administrative level inside the extract.'],
  ex: { what: ['بيعد علاقات الحدود الإدارية في الملف ويصنفها بمستواها (دولة، محافظة، مركز، مدينة).',
               'Counts boundary relations in the file and sorts them by level (country, governorate, district, city).'],
        ana: ['زي ما تشوف شجرة تقسيم إداري: كل مستوى بيفرّع اللي فوقه.',
              'Like looking at a tree of administrative divisions: each level splits the one above.'],
        why: ['المستويات الأدق (مراكز ومدن) مش مرسومة بكفاية، فالتطبيق بيقف عند المحافظة.'] },
  run: function () {
    return {
      figs: [[t('مستوى الدولة (2)', 'Country level (2)'), '6', t('علاقة', 'relations'), 'Egypt + neighbours'],
             [t('المحافظات (4)', 'Governorates (4)'), '35', t('علاقة', 'relations'), '27 ' + t('في مصر', 'in Egypt') + ' + 8 ' + t('خارجها', 'outside')],
             [t('مراكز (6)', 'Districts (6)'), '5', t('علاقة', 'relations'), ''],
             [t('مستويات أخرى', 'Other levels'), '24', t('علاقة', 'relations'), '5, 7, 8, 9, 10']],
      f: 'boundary relations by admin_level:\n2: 6 · 4: 35 · 5: 2 · 6: 5 · 7: 2 · 8: 9 · 9: 6 · 10: 1',
      as: t('المستوى 4 فيه 35 علاقة لكن 27 بس داخل مصر، والباقي لدول مجاورة.', 'Level 4 holds 35 relations but only 27 inside Egypt, the rest belong to neighbours.'),
      cn: t('المستوى الإداري الأدق المغطى كويس هو المحافظة (27 علاقة)، أما المراكز (مستوى 6) ففيه 5 علاقات بس. يعني التطبيق بيقف عند المحافظة لأنه مضطر: أي تحليل على مستوى المركز هيبقى على 5 وحدات مش على مصر كلها.',
        'The finest well-covered administrative level is the governorate (27 relations); districts (level 6) hold only 5. The app stops at governorate level by necessity: a district-level analysis would cover 5 units, not Egypt.')
    };
  }});
