/* Section 2 — roads (part A) */
sec('roads', 'شبكة الطرق', 'The road network');

var CLSKEYS = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'service', 'living_street', 'pedestrian', 'track', 'footway', 'path', 'steps', 'cycleway', 'construction', 'other'];
function clsNat(k) { var s = 0; GOVS.forEach(function (g) { if (g.roads.cls[k]) s += g.roads.cls[k][1]; }); return s; }
function clsNatN(k) { var s = 0; GOVS.forEach(function (g) { if (g.roads.cls[k]) s += g.roads.cls[k][0]; }); return s; }
function roadTotal() { return natSum('road_km'); }

ana({ sec: 'roads',
  t: ['طول الشبكة بنوع الطريق: مين بيشيل الأغلبية', 'Network length by road class: what carries the majority'],
  s: ['طول كل نوع طريق في مصر ونصيبه من الشبكة كلها.', 'Length of every road class in Egypt and its share of the whole network.'],
  ex: { what: ['بيجمع طول كل نوع طريق على مستوى مصر، ويحسب نصيبه من إجمالي الكيلومترات المرسومة.',
               'Adds the length of every road class nationally and computes its share of all drawn kilometres.'],
        ana: ['زي ما تفصل مكونات خيط وتشوف كل لون قد إيه من الطول الكلي.',
              'Like separating the strands of a thread and seeing how much length each colour holds.'],
        why: ['لو نوع واحد بيشيل أغلب الطول، فأي تحليل عن «الطرق» في الحقيقة بيتكلم عن النوع ده.'] },
  run: function () {
    var tot = roadTotal();
    var rows = CLSKEYS.map(function (k) { return { k: k, km: clsNat(k) }; }).filter(function (r) { return r.km > 0; }).sort(function (a, b) { return b.km - a.km; });
    var top = rows[0], second = rows[1];
    var figs = rows.slice(0, 5).map(function (r) { return [r.k, fmt(r.km, 0), 'km', pc(r.km / tot * 100, 1)]; });
    figs.push([t('الإجمالي', 'Total'), fmt(tot, 0), 'km', '16 ' + t('نوعاً', 'classes')]);
    return {
      figs: figs,
      f: 'share(class) = km(class) / Σ km × 100\n' + top.k + ': ' + fmt(top.km, 0) + ' / ' + fmt(tot, 0) + ' = ' + fmt(top.km / tot * 100, 1) + '%',
      as: t('كل مسار مرسوم بيتحسب مرة، والطريق المزدوج المرسوم كمسارين بيتحسب مرتين.', 'Each drawn way counts once; a dual carriageway drawn as two ways counts twice.'),
      cn: t('الشوارع السكنية لوحدها ' + pc(top.km / tot * 100, 1) + ' من كل الكيلومترات، والنوع التاني (' + second.k + ') ' + pc(second.km / tot * 100, 1) +
        '. يعني رقم «' + fmt(tot, 0) + ' كم طرق» في مصر هو في أغلبه شوارع محلية، مش طرق سفر: أي مقارنة بالطرق السريعة لازم تفصلهم.',
        'Residential streets alone are ' + pc(top.km / tot * 100, 1) + ' of all kilometres and the next class (' + second.k + ') ' + pc(second.km / tot * 100, 1) +
        '. So "Egypt has ' + fmt(tot, 0) + ' km of road" is mostly local streets, not travel routes: any comparison with highways must separate them.')
    };
  }});

ana({ sec: 'roads',
  t: ['الطرق الرئيسية مقابل المحلية', 'Main roads against local roads'],
  s: ['طول الطرق الرئيسية والطرق المحلية ونسبة كل منهما، والفرق بينهم.', 'Main-road and local-road length, their shares, and the gap between them.'],
  ex: { what: ['بيجمع الطرق الرئيسية (سريع، شرياني، رئيسي، ثانوي، فرعي) والطرق المحلية (سكني، خدمي، غير مصنف، مشي) ويقارنهم.',
               'Adds main roads (motorway to tertiary) and local roads (residential, service, unclassified, living street) and compares them.'],
        ana: ['زي الفرق بين الشرايين والشعيرات في جسم: الاتنين شبكة واحدة، لكن وظيفتهم مختلفة تماماً.',
              'Like arteries and capillaries: one network, two completely different jobs.'],
        why: ['الربط بين المحافظات بيعتمد على الرئيسية، والوصول للبيوت بيعتمد على المحلية، وخلطهم بيخفي أي واحدة ناقصة.'] },
  run: function () {
    var major = GOVS.reduce(function (s, g) { return s + clsSum(g, MAJOR); }, 0);
    var local = GOVS.reduce(function (s, g) { return s + clsSum(g, LOCAL); }, 0);
    var tot = roadTotal();
    return {
      figs: [[t('رئيسية', 'Main'), fmt(major, 0), 'km', pc(major / tot * 100, 1)],
             [t('محلية', 'Local'), fmt(local, 0), 'km', pc(local / tot * 100, 1)],
             [t('النسبة', 'Ratio'), fmt(local / major, 2) + ' : 1', '', t('محلية لكل رئيسية', 'local per main')],
             [t('الباقي (تراك وممرات)', 'Rest (tracks, paths)'), fmt(tot - major - local, 0), 'km', pc((tot - major - local) / tot * 100, 1)]],
      f: 'main = Σ motorway..tertiary = ' + fmt(major, 0) + ' km\nlocal = Σ residential,service,unclassified,living_street = ' + fmt(local, 0) + ' km\nratio = ' + fmt(local, 0) + ' / ' + fmt(major, 0) + ' = ' + fmt(local / major, 2),
      as: t('الوصلات (link) اتحسبت مع طريقها الأصلي.', 'Link roads are folded into their parent class.'),
      cn: t('الطرق المحلية ' + fmt(local / major, 1) + ' ضعف الرئيسية. النسبة دي عالية لأن الرسم اليدوي بيركز على الشوارع اللي الناس ساكنة فيها؛ ومعناها إن الرئيسية (اللي بتربط المحافظات) هي الجزء اللي ممكن يكون ناقص، لأن عدد المساهمين اللي بيرسموها أقل.',
        'Local roads are ' + fmt(local / major, 1) + ' times the main network. That ratio is high because hand mapping concentrates on streets where people live; it implies the main network, which links governorates, is the part more likely to be incomplete, since fewer mappers draw it.')
    };
  }});

ana({ sec: 'roads',
  t: ['كثافة الطرق: أعلى 5 وأقل 5', 'Road density: top five and bottom five'],
  s: ['ترتيب المحافظات بكثافة الطرق (كم لكل 100 كم²) مع الفرق بين الطرفين.', 'Governorates ranked by road density (km per 100 km²), with the gap between the ends.'],
  ex: { what: ['بيحسب كثافة الطرق لكل محافظة ويرتبها، ويقارن أعلى قيمة بأقل قيمة.',
               'Computes road density per governorate, ranks them, and compares the highest with the lowest.'],
        ana: ['زي ما تقارن كام متر شوارع في كل فدان بين حي قديم وحي صحراوي جديد.',
              'Like comparing metres of street per acre between an old district and a new desert one.'],
        why: ['الكثافة بتخلي المقارنة عادلة مهما اختلف حجم المحافظة.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.road_dens.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.v, 1), 'km/100 km²', fmt(x.g.area, 0) + ' km²']; });
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 2), 'km/100 km²', fmt(v[v.length - 1].g.area, 0) + ' km²']);
    return {
      figs: figs,
      f: 'density(g) = km(g) / (area(g) / 100)\ntop = ' + fmt(v[0].v, 2) + ', bottom = ' + fmt(v[v.length - 1].v, 2) + '\nratio = ' + fmt(v[0].v / (v[v.length - 1].v || 1), 1) + '×',
      as: t('المساحة من مضلع الحدود في نفس المستخرج، مش مساحة إدارية رسمية.', 'Area comes from the boundary polygon in the same extract, not an official figure.'),
      cn: t('أعلى كثافة ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ') وأقلها ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 2) + ')، بفرق ' + fmt(v[0].v / (v[v.length - 1].v || 1), 1) + ' ضعفاً. الفرق مش في الطرق بس: المحافظات الكبيرة مساحتها صحراء، فالكثافة المنخفضة فيها نتيجة طبيعية للمساحة مش دليل على نقص رسم.',
        'The highest density is ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ') and the lowest ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 2) + '), a factor of ' + fmt(v[0].v / (v[v.length - 1].v || 1), 1) + '. The gap is not only about roads: the big governorates are desert, so a low density is a consequence of area, not proof of thin mapping.')
    };
  }});

ana({ sec: 'roads',
  t: ['توزيع الكثافة: متوسط مقابل وسيط', 'Density distribution: mean against median'],
  s: ['هل الكثافات متساوية ولا مكدسة في طرف؟ مقارنة المتوسط بالوسيط.', 'Are densities even or bunched at one end? Mean compared with median.'],
  ex: { what: ['بيحسب متوسط كثافة الطرق ووسيطها والفرق بينهم، عشان يبين شكل التوزيع.',
               'Computes the mean and median road density and their gap, to show the shape of the distribution.'],
        ana: ['زي ما تقول متوسط دخل حي فيه ملياردير: المتوسط بيرتفع، والوسيط بيقول الحقيقة.',
              'Like average income in a district with one billionaire: the mean jumps, the median tells the truth.'],
        why: ['المتوسط الأعلى من الوسيط معناها إن قلة محافظات كثيفة جداً بترفع الرقم، فالمتوسط مش وصف للمحافظة العادية.'] },
  run: function () {
    var a = GOVS.map(function (g) { return MET.road_dens.f(g); });
    var m = mean(a), md = med(a), mx = Math.max.apply(null, a);
    return {
      figs: [[t('المتوسط', 'Mean'), fmt(m, 1), 'km/100 km²', ''],
             [t('الوسيط', 'Median'), fmt(md, 1), 'km/100 km²', ''],
             [t('الأعلى', 'Max'), fmt(mx, 1), 'km/100 km²', ''],
             [t('المتوسط ÷ الوسيط', 'Mean ÷ median'), fmt(m / md, 2), '', '']],
      f: 'mean = Σ density / 27 = ' + fmt(m, 2) + '\nmedian = ' + fmt(md, 2) + '\nmax / median = ' + fmt(mx / md, 1) + '×',
      as: t('الوسط الحسابي بيتأثر بالقيم العالية جداً، والوسيط لأ.', 'The mean is pulled by extreme values, the median is not.'),
      cn: t('المتوسط ' + fmt(m / md, 2) + ' ضعف الوسيط، وأعلى محافظة ' + fmt(mx / md, 1) + ' ضعف الوسيط. يعني «المحافظة المصرية المتوسطة» رقم مضلل: نص المحافظات أقل من الوسيط بكتير، والقيمة العالية بتشد المتوسط لفوق.',
        'The mean is ' + fmt(m / md, 2) + ' times the median and the top governorate ' + fmt(mx / md, 1) + ' times it. So "the average Egyptian governorate" is a misleading number: half the governorates sit well below the median and the top value drags the mean up.')
    };
  }});

ana({ sec: 'roads',
  t: ['الكثافة والمساحة: هل الكبيرة أقل كثافة؟', 'Density and area: are big governorates thinner?'],
  s: ['ارتباط سبيرمان بين مساحة المحافظة وكثافة طرقها.', 'Spearman correlation between governorate area and its road density.'],
  ex: { what: ['بيحسب ارتباط الرتب بين المساحة والكثافة: هل المحافظات الأكبر بترتيب أعلى في الكثافة الأقل؟',
               'Computes the rank correlation between area and density: do larger governorates rank lower on density?'],
        ana: ['زي ما تلاحظ إن الفصول الكبيرة فيها طلبة أقل لكل متر: المساحة نفسها بتغيّر الرقم.',
              'Like noticing that big classrooms hold fewer students per metre: the size itself changes the number.'],
        why: ['لو الارتباط قوي، فمقارنة الكثافة بين محافظة صحراوية ومحافظة دلتا لازم تتفسر بحذر.'] },
  run: function () {
    var ar = GOVS.map(function (g) { return g.area; });
    var de = GOVS.map(function (g) { return MET.road_dens.f(g); });
    var rho = spearman(ar, de);
    var whyAr = rho < -0.4 ? 'المحافظات الأكبر فعلاً أقل كثافة بترتيب واضح، فالكثافة المنخفضة في الصحرا نتيجة المساحة قبل أي حكم على التغطية.' : (rho > 0.4 ? 'المحافظات الأكبر بترتيب أعلى كثافة، وده غير متوقع ويحتاج مراجعة بيانات.' : 'مفيش علاقة قوية بين المساحة والكثافة، فالفروق بترجع لسبب تاني غير الحجم.');
    var whyEn = rho < -0.4 ? 'larger governorates really do rank lower on density, so the thin desert numbers follow from area before any judgement about coverage.' : (rho > 0.4 ? 'larger governorates rank higher, which is unexpected and needs a data review.' : 'there is no strong link between area and density, so the differences come from something other than size.');
    return {
      figs: [[t('سبيرمان', 'Spearman'), fmt(rho, 2), '', t('−1 إلى +1', '−1 to +1')],
             [t('أكبر محافظة', 'Largest'), gname(GOVS.slice().sort(function (a, b) { return b.area - a.area; })[0]), '', fmt(Math.max.apply(null, ar), 0) + ' km²'],
             [t('كثافتها', 'Its density'), fmt(MET.road_dens.f(GOVS.slice().sort(function (a, b) { return b.area - a.area; })[0]), 2), 'km/100 km²', ''],
             [t('عدد المحافظات', 'Governorates'), '27', '', '']],
      f: 'ρ = 1 − 6Σd²/(n(n²−1)) = ' + fmt(rho, 3) + '   (n = 27)',
      as: t('سبيرمان بيقيس ترتيب القيم مش قيمتها، فمش بيتأثر بمحافظة شاذة واحدة.', 'Spearman compares ranks rather than values, so one outlier does not dominate.'),
      cn: t('الارتباط ' + fmt(rho, 2) + '، يعني ' + whyAr, 'The correlation is ' + fmt(rho, 2) + ', so ' + whyEn)
    };
  }});

ana({ sec: 'roads',
  t: ['التراك: الطرق الترابية في كل محافظة', 'Tracks: unpaved farm and desert roads'],
  s: ['نسبة الطرق الترابية من شبكة كل محافظة، وأعلى خمس محافظات.', 'Track share of each governorate network, and the top five.'],
  ex: { what: ['بيحسب طول الطرق من نوع track كنسبة من شبكة المحافظة، ويرتب المحافظات.',
               'Computes track length as a share of each governorate network and ranks them.'],
        ana: ['زي الدروب الترابية بين الحقول: مش طرق بالمعنى الرسمي، لكنها جزء من اللي بيترسم.',
              'Like dirt paths between fields: not roads in the formal sense, but part of what gets mapped.'],
        why: ['كثرة التراك بتحول الرقم الوطني: محافظة تراكها كتير بتزيد إجمالي «الطرق» بدون أي طريق ممهد.'] },
  run: function () {
    var v = GOVS.map(function (g) { var t2 = g.roads.cls.track ? g.roads.cls.track[1] : 0; return { g: g, km: t2, pct: g.roads.km ? t2 / g.roads.km * 100 : 0 }; }).sort(function (a, b) { return b.pct - a.pct; });
    var nat = clsNat('track') / roadTotal() * 100;
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), pc(x.pct, 1), '', fmt(x.km, 0) + ' km']; });
    figs.push([t('مصر كلها', 'Egypt'), pc(nat, 1), '', fmt(clsNat('track'), 0) + ' km']);
    return {
      figs: figs,
      f: 'track_share(g) = track_km / network_km × 100\nnational = ' + fmt(clsNat('track'), 0) + ' / ' + fmt(roadTotal(), 0) + ' = ' + fmt(nat, 2) + '%',
      as: t('التراك مش بالضرورة غير مرصوف فعلاً؛ الوسم هو اللي بيقول كده.', 'A track is not necessarily unpaved in reality; the tag says so.'),
      cn: t('التراك ' + pc(nat, 1) + ' من الشبكة وطنياً، وبتوصل لـ ' + pc(v[0].pct, 1) + ' في ' + gname(v[0].g) + '. يعني في محافظات، أغلب «الطرق» المرسومة هي دروب زراعية أو صحراوية، وده بيغيّر معنى رقم الطرق تماماً.',
        'Tracks are ' + pc(nat, 1) + ' of the national network, rising to ' + pc(v[0].pct, 1) + ' in ' + gname(v[0].g) + '. In some governorates most "roads" on the map are farm or desert tracks, which changes what the road total means.')
    };
  }});

ana({ sec: 'roads',
  t: ['الأرصفة والممرات: شبكة المشي', 'Footways and paths: the walking network'],
  s: ['نسبة الأرصفة والممرات والسلالم من شبكة كل محافظة.', 'Footway, path and steps share of each governorate network.'],
  ex: { what: ['بيحسب طول footway و path و steps كنسبة من الشبكة، ويرتب المحافظات.',
               'Computes footway, path and steps length as a share of the network and ranks governorates.'],
        ana: ['زي ما تعد الممرات اللي بيمشي فيها الناس في حي، مش الشوارع اللي بتمشي فيها العربيات.',
              'Like counting the passages people walk through in a district, not the streets cars use.'],
        why: ['وجودها بيقول إن الرسم بيغطي المشي، وغيابها بيقول إن المدينة مرسومة من منظور السواقة بس.'] },
  run: function () {
    var v = GOVS.map(function (g) { var f = (g.roads.cls.footway ? g.roads.cls.footway[1] : 0) + (g.roads.cls.path ? g.roads.cls.path[1] : 0) + (g.roads.cls.steps ? g.roads.cls.steps[1] : 0); return { g: g, km: f, pct: g.roads.km ? f / g.roads.km * 100 : 0 }; }).sort(function (a, b) { return b.pct - a.pct; });
    var nat = (clsNat('footway') + clsNat('path') + clsNat('steps')) / roadTotal() * 100;
    return {
      figs: [[t('أعلى محافظة', 'Top') + ': ' + gname(v[0].g), pc(v[0].pct, 2), '', fmt(v[0].km, 0) + ' km'],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), pc(v[1].pct, 2), '', fmt(v[1].km, 0) + ' km'],
             [t('مصر كلها', 'Egypt'), pc(nat, 2), '', fmt(clsNat('footway') + clsNat('path') + clsNat('steps'), 0) + ' km'],
             [t('أقل محافظة', 'Lowest') + ': ' + gname(v[v.length - 1].g), pc(v[v.length - 1].pct, 3), '', fmt(v[v.length - 1].km, 0) + ' km']],
      f: 'foot_share(g) = (footway+path+steps) / network × 100\nnational = ' + fmt(clsNat('footway') + clsNat('path') + clsNat('steps'), 0) + ' / ' + fmt(roadTotal(), 0) + ' = ' + fmt(nat, 2) + '%',
      as: t('الممرات المرسومة مش كل ممرات المشي الموجودة.', 'Drawn paths are not all the walking routes that exist.'),
      cn: t('شبكة المشي ' + pc(nat, 1) + ' من كل الكيلومترات، وأعلى محافظة ' + gname(v[0].g) + ' بـ ' + pc(v[0].pct, 1) + '. النسبة المنخفضة وطنياً معناها إن الرسم في مصر بيركز على الطرق اللي بتمشي عليها العربيات، والمشي متغطي في محافظات قليلة بس.',
        'The walking network is ' + pc(nat, 1) + ' of all kilometres, led by ' + gname(v[0].g) + ' at ' + pc(v[0].pct, 1) + '. The low national share means mapping in Egypt concentrates on roads cars use, with walking covered in only a few governorates.')
    };
  }});

ana({ sec: 'roads',
  t: ['الكباري: فين الطرق بتعدي مية أو وديان', 'Bridges: where roads cross water or valleys'],
  s: ['عدد أجزاء الطرق الموسومة كوبري، وأعلى خمس محافظات، والكثافة لكل 100 كم.', 'Bridged road pieces, the top five governorates, and density per 100 km.'],
  ex: { what: ['بيعد أجزاء الطرق الموسومة bridge=yes في كل محافظة، ويقارنها بطول الشبكة.',
               'Counts road ways tagged bridge=yes per governorate and compares them with network length.'],
        ana: ['زي ما تعد الكباري على طريق زراعي: كل كوبري جزء منفصل من الطريق.',
              'Like counting bridges on a farm road: each bridge is a separate piece of road.'],
        why: ['الكباري بتقول فين الأرض فيها مية أو وديان، وبتفسر ليه الشبكة في الدلتا طويلة ومتشابكة.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, n: g.roads.bridge, per: g.roads.km ? g.roads.bridge / g.roads.km * 100 : 0 }; }).sort(function (a, b) { return b.n - a.n; });
    var nat = GOVS.reduce(function (s, g) { return s + g.roads.bridge; }, 0);
    var figs = v.slice(0, 5).map(function (x) { return [gname(x.g), fmt(x.n, 0), '', fmt(x.per, 2) + ' /100 km']; });
    figs.push([t('مصر كلها', 'Egypt'), fmt(nat, 0), '', fmt(nat / roadTotal() * 100, 2) + ' /100 km']);
    return {
      figs: figs,
      f: 'bridges = Σ bridge=yes ways = ' + fmt(nat, 0) + '\nper 100 km = ' + fmt(nat, 0) + ' / ' + fmt(roadTotal(), 0) + ' × 100 = ' + fmt(nat / roadTotal() * 100, 2),
      as: t('العدّ بيحسب أجزاء الطرق مش عدد الكباري الهندسية: كوبري طويل ممكن يكون عدة أجزاء.', 'The count is of road pieces, not engineering bridges: a long bridge may be several ways.'),
      cn: t('فيه ' + fmt(nat, 0) + ' جزء طريق موسم كوبري في مصر، أكترها في ' + gname(v[0].g) + ' (' + fmt(v[0].n, 0) + '). الكثافة المنخفضة وطنياً (' + fmt(nat / roadTotal() * 100, 2) + ' لكل 100 كم) معناها إن وسم الكباري مش مستخدم بكثافة، مش إن مصر مفيهاش كباري.',
        'Egypt has ' + fmt(nat, 0) + ' bridged road pieces, most in ' + gname(v[0].g) + ' (' + fmt(v[0].n, 0) + '). The low national rate (' + fmt(nat / roadTotal() * 100, 2) + ' per 100 km) means the bridge tag is used sparingly, not that Egypt lacks bridges.')
    };
  }});

ana({ sec: 'roads',
  t: ['اتجاه واحد: تفصيل المرور في المدن', 'One-way streets: traffic detail in towns'],
  s: ['نسبة الشوارع الموسومة اتجاه واحد في كل محافظة.', 'Share of road ways tagged one-way in each governorate.'],
  ex: { what: ['بيحسب نسبة الطرق اللي عليها oneway=yes من كل طرق المحافظة.',
               'Computes the share of road ways tagged oneway=yes in each governorate.'],
        ana: ['زي شوارع وسط البلد: اتجاه واحد بيسرّع الحركة وبيصعّب الوصول.',
              'Like downtown streets: one-way speeds traffic and complicates access.'],
        why: ['نسبة عالية معناها إن حد رسم تفاصيل المرور فعلاً، والنسبة الصفرية معناها إن الشوارع مرسومة كخطوط بس.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, pct: MET.oneway_pct.f(g) }; }).sort(function (a, b) { return b.pct - a.pct; });
    var nat = GOVS.reduce(function (s, g) { return s + g.roads.oneway; }, 0) / GOVS.reduce(function (s, g) { return s + g.roads.count; }, 0) * 100;
    return {
      figs: [[t('أعلى محافظة', 'Top') + ': ' + gname(v[0].g), pc(v[0].pct, 1), '', ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), pc(v[1].pct, 1), '', ''],
             [t('مصر كلها', 'Egypt'), pc(nat, 1), '', ''],
             [t('أقل محافظة', 'Lowest') + ': ' + gname(v[v.length - 1].g), pc(v[v.length - 1].pct, 2), '', '']],
      f: 'oneway_share(g) = oneway_ways / all_road_ways × 100\nnational = ' + pc(nat, 2),
      as: t('الوسم بيغطي الشوارع اللي المرور فيها اتجاه واحد فعلاً، ومش كل الشوارع.', 'The tag covers streets that really are one-way, not all streets.'),
      cn: t('النسبة الوطنية ' + pc(nat, 1) + '، وأعلى محافظة ' + gname(v[0].g) + ' بـ ' + pc(v[0].pct, 1) + '، وأقلها ' + pc(v[v.length - 1].pct, 2) + '. الفرق الكبير ده مش عن المرور في الواقع، هو عن مستوى التفصيل: في محافظات الشوارع مرسومة كخطوط بدون أي وصف مروري.',
        'The national share is ' + pc(nat, 1) + ', from ' + pc(v[0].pct, 1) + ' in ' + gname(v[0].g) + ' down to ' + pc(v[v.length - 1].pct, 2) + '. That spread is not about real traffic, it is about detail: in some governorates streets are drawn as bare lines with no traffic description.')
    };
  }});
