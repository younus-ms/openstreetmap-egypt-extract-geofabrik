/* Section 2 — roads (part B) */

ana({ sec: 'roads',
  t: ['سرعة الطريق مكتوبة على كام كيلومتر؟', 'How much of the network has a speed limit recorded?'],
  s: ['نسبة الطرق اللي عليها maxspeed، وأعلى وأقل محافظة.', 'Share of roads carrying maxspeed, and the best and worst governorate.'],
  ex: { what: ['بيحسب نسبة أجزاء الطرق اللي مكتوب عليها السرعة القصوى من كل الطرق في المحافظة.',
               'Computes the share of road ways with a maxspeed value among all roads in the governorate.'],
        ana: ['زي طريق بدون لافتة سرعة: تعرف إنه طريق، ومش تعرف حدّه كام.',
              'Like a road with no speed sign: you know it is a road, not what its limit is.'],
        why: ['السرعة أساس أي تحليل مرور أو سلامة، وغيابها معناه إن التحليل ده مستحيل من المصدر.'] },
  run: function () {
    var nat = GOVS.reduce(function (s, g) { return s + g.roads.maxspeed; }, 0) / GOVS.reduce(function (s, g) { return s + g.roads.count; }, 0) * 100;
    var v = GOVS.map(function (g) { return { g: g, pct: g.roads.count ? g.roads.maxspeed / g.roads.count * 100 : 0 }; }).sort(function (a, b) { return b.pct - a.pct; });
    return {
      figs: [[t('مصر كلها', 'Egypt'), pc(nat, 2), '', ''],
             [t('أعلى محافظة', 'Top') + ': ' + gname(v[0].g), pc(v[0].pct, 1), '', ''],
             [t('أقل محافظة', 'Lowest') + ': ' + gname(v[v.length - 1].g), pc(v[v.length - 1].pct, 3), '', ''],
             [t('محافظات فوق 5%', 'Governorates above 5%'), String(v.filter(function (x) { return x.pct > 5; }).length), t('من 27', 'of 27'), '']],
      f: 'maxspeed_share = Σ maxspeed_ways / Σ road_ways × 100 = ' + pc(nat, 2),
      as: t('وجود الوسم مش معناه إن السرعة صح على الأرض، هو بيقول إن حد كتبها.', 'The tag existing does not make the limit correct on the ground; it says someone recorded it.'),
      cn: t('السرعة مكتوبة على ' + pc(nat, 2) + ' من الطرق فقط، و' + v.filter(function (x) { return x.pct > 5; }).length + ' محافظة بس فوق 5%. يعني أي تحليل لسرعة الطرق في مصر من المصدر ده مستحيل، والقيمة العالية في ' + gname(v[0].g) + ' استثناء مش قاعدة.',
        'A speed is recorded on only ' + pc(nat, 2) + ' of roads and only ' + v.filter(function (x) { return x.pct > 5; }).length + ' governorates exceed 5%. Any speed analysis for Egypt is impossible from this source, and the high value in ' + gname(v[0].g) + ' is an exception, not a rule.')
    };
  }});

ana({ sec: 'roads',
  t: ['عدد الحارات: تفصيل نادر', 'Lane counts: a rare level of detail'],
  s: ['نسبة الطرق اللي عليها عدد حارات، وأكثر محافظة تفصيلاً.', 'Share of roads carrying a lane count, and the most detailed governorate.'],
  ex: { what: ['بيحسب نسبة الطرق اللي مكتوب عليها عدد الحارات (lanes).',
               'Computes the share of road ways with a lanes value.'],
        ana: ['زي طريق تعرف إنه أربع حارات من لافتة: معلومة بتحول الخط على الخريطة لطريق حقيقي.',
              'Like knowing from a sign that a road has four lanes: that turns a line on a map into a real road.'],
        why: ['عدد الحارات هو اللي بيسمح بحساب سعة الطريق، وغيابه معناه إن السعة مش معروفة.'] },
  run: function () {
    var nat = GOVS.reduce(function (s, g) { return s + g.roads.lanes; }, 0) / GOVS.reduce(function (s, g) { return s + g.roads.count; }, 0) * 100;
    var v = GOVS.map(function (g) { return { g: g, pct: g.roads.count ? g.roads.lanes / g.roads.count * 100 : 0 }; }).sort(function (a, b) { return b.pct - a.pct; });
    return {
      figs: [[t('مصر كلها', 'Egypt'), pc(nat, 2), '', ''],
             [t('أعلى محافظة', 'Top') + ': ' + gname(v[0].g), pc(v[0].pct, 2), '', ''],
             [t('محافظات بصفر', 'Governorates at zero'), String(v.filter(function (x) { return x.pct === 0; }).length), t('من 27', 'of 27'), ''],
             [t('الوسيط', 'Median'), pc(med(v.map(function (x) { return x.pct; })), 2), '', '']],
      f: 'lanes_share = Σ lanes_ways / Σ road_ways × 100 = ' + pc(nat, 3),
      as: t('عدد الحارات مش لازم يكون مضبوط حتى لو موجود.', 'A lane count is not necessarily accurate even when present.'),
      cn: t('عدد الحارات مكتوب على ' + pc(nat, 2) + ' من الطرق، وفيه ' + v.filter(function (x) { return x.pct === 0; }).length + ' محافظة بدون أي طريق فيه عدد حارات. النتيجة إن حساب سعة الشبكة من المصدر ده غير ممكن، والتفصيل موجود في ' + gname(v[0].g) + ' لوحده تقريباً.',
        'Lane counts appear on ' + pc(nat, 2) + ' of roads, and ' + v.filter(function (x) { return x.pct === 0; }).length + ' governorates have none at all. Network capacity cannot be computed from this source, and the detail exists almost only in ' + gname(v[0].g) + '.')
    };
  }});

ana({ sec: 'roads',
  t: ['التقاطعات لكل 100 كم: مين شبكته متشابكة', 'Junctions per 100 km: whose network is interwoven'],
  s: ['ترتيب المحافظات بعدد التقاطعات لكل 100 كيلومتر من الطرق.', 'Governorates ranked by junctions per 100 km of road.'],
  ex: { what: ['بيحسب عدد التقاطعات (3 طرق أو أكتر) مقسوماً على طول الشبكة × 100.',
               'Computes junctions (three or more ways meeting) divided by network length, times 100.'],
        ana: ['زي عدد الأبواب في كل متر من ممر: بيقول الممر متفرع ولا مفتوح.',
              'Like doors per metre of corridor: it says whether the corridor branches.'],
        why: ['الشبكة اللي تقاطعاتها قليلة هي طرق طويلة عبر مساحات فاضية، والشبكة المتشابكة هي شوارع حي.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.junc_per_km.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    var figs = v.slice(0, 4).map(function (x) { return [gname(x.g), fmt(x.v, 1), 'per 100 km', fmt(x.g.junc, 0) + t(' تقاطع', ' junctions')]; });
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 2), 'per 100 km', '']);
    return {
      figs: figs,
      f: 'junc_per_100km = junctions / network_km × 100\ntop = ' + fmt(v[0].v, 2) + ' · bottom = ' + fmt(v[v.length - 1].v, 3),
      as: t('التقاطع محسوب من مراجع النقاط: أي نقطة بتشيل 3 طرق أو أكتر.', 'A junction is counted from node references: any node shared by three or more ways.'),
      cn: t('أعلى تشابك في ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ' لكل 100 كم) وأقل في ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 2) + '). الفرق ' + fmt(v[0].v / (v[v.length - 1].v || 1), 0) + ' ضعفاً بيقول إن نوع الشبكة نفسه مختلف: شوارع متقاطعة في المدن، وطرق خطية في الصحرا.',
        'The densest interweaving is ' + gname(v[0].g) + ' (' + fmt(v[0].v, 1) + ' per 100 km) and the sparsest ' + gname(v[v.length - 1].g) + ' (' + fmt(v[v.length - 1].v, 2) + '), a factor of ' + fmt(v[0].v / (v[v.length - 1].v || 1), 0) + '. That says the network type itself differs: crossing streets in towns, straight lines in the desert.')
    };
  }});

ana({ sec: 'roads',
  t: ['كثافة التقاطعات لكل 100 كم²', 'Junction density per 100 km²'],
  s: ['عدد التقاطعات مقابل مساحة المحافظة: مقياس كثافة الشبكة الفعلية.', 'Junctions against governorate area: a measure of real network density.'],
  ex: { what: ['بيحسب عدد التقاطعات في كل 100 كم² من مساحة المحافظة.',
               'Computes junctions per 100 km² of governorate area.'],
        ana: ['زي عدد مفترقات الطرق في كل كيلومتر مربع من حي: بيقيس كثافة الشوارع الحقيقية.',
              'Like crossroads per square kilometre of a district: it measures real street density.'],
        why: ['بيكمل كثافة الطرق: محافظة ممكن طرقها طويلة لكن فيها تقاطعات قليلة جداً لكل كم².'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: g.junc / (g.area / 100) }; }).sort(function (a, b) { return b.v - a.v; });
    var figs = v.slice(0, 4).map(function (x) { return [gname(x.g), fmt(x.v, 1), 'per 100 km²', fmt(x.g.junc, 0) + ' / ' + fmt(x.g.area, 0) + ' km²']; });
    figs.push([t('أقل واحدة', 'Lowest') + ': ' + gname(v[v.length - 1].g), fmt(v[v.length - 1].v, 3), 'per 100 km²', '']);
    return {
      figs: figs,
      f: 'junc_density(g) = junctions / (area / 100)\n' + gname(v[0].g) + ': ' + fmt(v[0].g.junc, 0) + ' / (' + fmt(v[0].g.area, 0) + ' / 100) = ' + fmt(v[0].v, 2),
      as: t('التقاطعات بتقيس التشابك مش جودة الطرق.', 'Junctions measure interconnection, not road quality.'),
      cn: t('كثافة التقاطعات في ' + gname(v[0].g) + ' ' + fmt(v[0].v / (v[v.length - 1].v || 0.001), 0) + ' ضعف أقل محافظة. ده بيأكد إن الفرق بين المحافظات مش بس في طول الطرق، لكن في وجود شبكة حضرية حقيقية من الأساس.',
        'Junction density in ' + gname(v[0].g) + ' is ' + fmt(v[0].v / (v[v.length - 1].v || 0.001), 0) + ' times the lowest governorate. This confirms the gap between governorates is not only road length but whether an urban network exists at all.')
    };
  }});

ana({ sec: 'roads',
  t: ['كام طريق لكل 1000 مبنى؟', 'How much road per 1,000 buildings?'],
  s: ['كيلومترات الطرق مقابل كل 1000 مبنى مرسوم، لكل محافظة.', 'Kilometres of road per 1,000 drawn buildings, per governorate.'],
  ex: { what: ['بيحسب طول الشبكة مقسوماً على عدد المباني × 1000.',
               'Computes network length divided by building count, times 1,000.'],
        ana: ['زي طول الشوارع في حي مقسوم على عدد بيوته: بيقول الشوارع دي بتخدم سكن ولا سفر.',
              'Like a district\'s street length divided by its houses: it says whether the streets serve homes or travel.'],
        why: ['الرقم العالي جداً معناه طرق طويلة عبر أرض بدون مباني، والمنخفض معناه شوارع سكنية كثيفة.'] },
  run: function () {
    var v = GOVS.filter(function (g) { return g.bld.count > 0; }).map(function (g) { return { g: g, v: MET.bld_per_road.f(g) }; });
    var nat = roadTotal() / natSum('bld') * 1000;
    var hi = v.slice().sort(function (a, b) { return b.v - a.v; });
    return {
      figs: [[t('مصر كلها', 'Egypt'), fmt(nat, 2), 'km/1000 ' + t('مبنى', 'buildings'), ''],
             [t('أعلى', 'Highest') + ': ' + gname(hi[0].g), fmt(hi[0].v, 1), '', ''],
             [t('أقل', 'Lowest') + ': ' + gname(hi[hi.length - 1].g), fmt(hi[hi.length - 1].v, 2), '', ''],
             [t('الفرق', 'Ratio'), fmt(hi[0].v / (hi[hi.length - 1].v || 1), 0) + '×', '', '']],
      f: 'km_per_1000 = network_km / buildings × 1000\nnational = ' + fmt(roadTotal(), 0) + ' / ' + fmt(natSum('bld'), 0) + ' × 1000 = ' + fmt(nat, 2),
      as: t('المباني المرسومة أقل من المباني الحقيقية، فالنسبة دي مقارنة داخل المصدر مش وصف للواقع.', 'Drawn buildings are fewer than real ones, so this compares inside the source, not reality.'),
      cn: t('وطنياً ' + fmt(nat, 1) + ' كم طريق لكل 1000 مبنى، وبين ' + fmt(hi[hi.length - 1].v, 1) + ' و' + fmt(hi[0].v, 0) + ' بين المحافظات. الفرق الضخم ده بيقول إن في محافظات الطرق فيها مرسومة بدون مبانيها، فمقارنة الطرق لوحدها بتبالغ في تغطيتها.',
        'Nationally ' + fmt(nat, 1) + ' km of road per 1,000 buildings, ranging from ' + fmt(hi[hi.length - 1].v, 1) + ' to ' + fmt(hi[0].v, 0) + ' across governorates. That huge spread says some governorates have roads drawn without their buildings, so comparing roads alone overstates their coverage.')
    };
  }});

ana({ sec: 'roads',
  t: ['طرق تحت الإنشاء: البناء المرسوم', 'Roads under construction: building on the map'],
  s: ['طول الطرق الموسومة construction ونصيبها من الشبكة.', 'Length of ways tagged construction and its share of the network.'],
  ex: { what: ['بيحسب طول الطرق الموسومة highway=construction كنسبة من شبكة كل محافظة.',
               'Computes the length of ways tagged highway=construction as a share of each governorate network.'],
        ana: ['زي طريق على الخريطة بخط متقطع: مكتوب إنه هيتبني، مش موجود للاستخدام.',
              'Like a dashed road on a map: it says it will be built, it is not usable.'],
        why: ['الفرق بين طريق موجود وطريق تحت الإنشاء مهم في أي حساب للسعة، والمصدر بيفرّق بينهم بالوسم.'] },
  run: function () {
    var nat = clsNat('construction');
    var v = GOVS.map(function (g) { var c = g.roads.cls.construction ? g.roads.cls.construction[1] : 0; return { g: g, km: c, pct: g.roads.km ? c / g.roads.km * 100 : 0 }; }).sort(function (a, b) { return b.km - a.km; });
    return {
      figs: [[t('مصر كلها', 'Egypt'), fmt(nat, 0), 'km', pc(nat / roadTotal() * 100, 2)],
             [t('أعلى محافظة', 'Top') + ': ' + gname(v[0].g), fmt(v[0].km, 0), 'km', pc(v[0].pct, 2)],
             [t('محافظات بدون إنشاءات', 'Governorates with none'), String(v.filter(function (x) { return x.km === 0; }).length), t('من 27', 'of 27'), ''],
             [t('الثانية', 'Second') + ': ' + gname(v[1].g), fmt(v[1].km, 0), 'km', pc(v[1].pct, 2)]],
      f: 'construction_share = ' + fmt(nat, 0) + ' / ' + fmt(roadTotal(), 0) + ' × 100 = ' + fmt(nat / roadTotal() * 100, 2) + '%',
      as: t('الوسم بيتحط على الطرق المعلنة تحت الإنشاء، ومش كل طريق جديد بياخده.', 'The tag goes on roads declared under construction; not every new road gets it.'),
      cn: t('الطرق تحت الإنشاء ' + fmt(nat, 0) + ' كم بس (' + pc(nat / roadTotal() * 100, 2) + ' من الشبكة)، وأكترها في ' + gname(v[0].g) + '. الرقم ده أصغر بكتير من حجم التوسع العمراني المتوقع، ومعناه إن الطرق الجديدة بتتضاف كطرق مكتملة بدون مرحلة إنشاء، فمفيش طريقة تقيس بيه توسع الشبكة.',
        'Roads under construction total only ' + fmt(nat, 0) + ' km (' + pc(nat / roadTotal() * 100, 2) + ' of the network), most in ' + gname(v[0].g) + '. That is far below any expected urban expansion, which means new roads are added as finished roads without a construction stage, so this cannot measure network growth.')
    };
  }});

ana({ sec: 'roads',
  t: ['العلاقة بين كثافة الطرق وكثافة المباني', 'The link between road density and building density'],
  s: ['ارتباط سبيرمان بين المقياسين على مستوى 27 محافظة.', 'Spearman correlation between the two measures across 27 governorates.'],
  ex: { what: ['بيحسب ارتباط الرتب بين كثافة الطرق وكثافة المباني: هل المحافظات اللي طرقها أكثف مبانيها أكثف؟',
               'Computes the rank correlation between road density and building density: do governorates with denser roads have denser buildings?'],
        ana: ['زي ما تلاحظ إن الحي اللي شوارعه أكتر بيوته أكتر: الرقم بيقيس التزامن مش السبب.',
              'Like noticing that districts with more streets have more houses: the number measures co-movement, not cause.'],
        why: ['الارتباط القوي معناه إن الرسم بيتقدم في الاتنين مع بعض، والضعيف معناه إن جزء من الرسم متقدم وجزء لأ.'] },
  run: function () {
    var x = GOVS.map(function (g) { return MET.road_dens.f(g); });
    var y = GOVS.map(function (g) { return MET.bld_dens.f(g); });
    var rho = spearman(x, y);
    var hiR = GOVS.slice().sort(function (a, b) { return MET.road_dens.f(b) - MET.road_dens.f(a); })[0];
    var hiB = GOVS.slice().sort(function (a, b) { return MET.bld_dens.f(b) - MET.bld_dens.f(a); })[0];
    return {
      figs: [[t('سبيرمان', 'Spearman'), fmt(rho, 2), '', 'n = 27'],
             [t('أكثف طرق', 'Densest roads'), gname(hiR), '', fmt(MET.road_dens.f(hiR), 1)],
             [t('أكثف مباني', 'Densest buildings'), gname(hiB), '', fmt(MET.bld_dens.f(hiB), 2)],
             [t('نفس المحافظة؟', 'Same governorate?'), hiR.n === hiB.n ? t('نعم', 'Yes') : t('لا', 'No'), '', '']],
      f: 'ρ(road_density, building_density) = ' + fmt(rho, 3),
      as: t('الارتباط وصف للترتيب، ومش إثبات إن الطرق بتجيب المباني أو العكس.', 'Correlation describes ordering; it does not prove roads bring buildings or the reverse.'),
      cn: t('الارتباط ' + fmt(rho, 2) + ' — ' + (rho > 0.7 ? 'قوي جداً، يعني الرسم بيتقدم في الاتنين مع بعض، وأي محافظة طرقها مرسومة كويس مبانيها كذلك.'
        : rho > 0.4 ? 'متوسط، يعني فيه محافظات اترسمت طرقها قبل مبانيها.' : 'ضعيف، يعني الطرق والمباني بيتحسبوا بحملات مختلفة، والأرقام مش بديل عن بعض.') +
        ' أعلى كثافة طرق في ' + gname(hiR) + ' وأعلى كثافة مباني في ' + gname(hiB) + (hiR.n === hiB.n ? ' (نفس المحافظة).' : ' (مختلفتين).'),
        'The correlation is ' + fmt(rho, 2) + ' — ' + (rho > 0.7 ? 'very strong, so mapping advances on both together and a governorate with well-mapped roads has well-mapped buildings.'
        : rho > 0.4 ? 'moderate, so some governorates had roads mapped before buildings.' : 'weak, so roads and buildings were mapped in different campaigns and neither number substitutes for the other.') +
        ' The densest roads are in ' + gname(hiR) + ' and the densest buildings in ' + gname(hiB) + (hiR.n === hiB.n ? ' (the same governorate).' : ' (different ones).'))
    };
  }});

ana({ sec: 'roads',
  t: ['تركيز الشبكة: كام محافظة بتشيل نص الطرق؟', 'Network concentration: how few governorates hold half the roads?'],
  s: ['نصيب أكبر المحافظات من الطول الكلي، ومؤشر تركيز (HHI).', 'The largest governorates\' share of total length, and a concentration index (HHI).'],
  ex: { what: ['بيرتب المحافظات بطول الشبكة ويحسب نصيب أكبرها، ومؤشر هيرفندال اللي بيقيس التركيز.',
               'Ranks governorates by network length, computes the top shares, and a Herfindahl index of concentration.'],
        ana: ['زي ما تشوف نص تجارة المدينة في كام محل: التركيز بيقول إن السوق مش موزع.',
              'Like seeing that half a city\'s trade sits in a few shops: concentration says the market is not spread.'],
        why: ['لو التركيز عالي، فأي متوسط وطني بيتحكم فيه عدد صغير من المحافظات.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, km: g.roads.km }; }).sort(function (a, b) { return b.km - a.km; });
    var tot = roadTotal();
    var shares = v.map(function (x) { return x.km / tot; });
    var h = hhi(shares) * 10000;
    var acc = 0, k = 0;
    while (acc < 0.5 && k < v.length) { acc += shares[k]; k++; }
    return {
      figs: [[t('أكبر محافظة', 'Largest') + ': ' + gname(v[0].g), pc(shares[0] * 100, 1), '', fmt(v[0].km, 0) + ' km'],
             [t('نص الطرق في', 'Half the network in'), String(k), t('محافظة', 'governorates'), t('من 27', 'of 27')],
             [t('أعلى 5', 'Top five'), pc(shares.slice(0, 5).reduce(function (a, b) { return a + b; }, 0) * 100, 1), '', ''],
             [t('مؤشر التركيز HHI', 'HHI'), fmt(h, 0), '', t('من 10,000', 'out of 10,000')]],
      f: 'share(i) = km(i) / Σ km\nHHI = Σ share² × 10,000 = ' + fmt(h, 0) + '\ncumulative to 50%: ' + k + ' governorates',
      as: t('HHI محسوب على 27 محافظة؛ 370 تقريباً يعني توزيع متساوٍ تماماً، وأعلى من 2500 يعني تركيز عالي.', 'HHI over 27 units: about 370 is perfectly even, above 2,500 is highly concentrated.'),
      cn: t('نص الطرق في ' + k + ' محافظات بس من 27، ومؤشر التركيز ' + fmt(h, 0) + ' (' + (h > 2500 ? 'تركيز عالي' : h > 1500 ? 'تركيز متوسط' : 'توزيع متقارب') + '). ده معناه إن أي «متوسط وطني» للطرق بيتحكم فيه عدد صغير من المحافظات، والمقارنة بين المحافظات أهم من الرقم الوطني.',
        'Half the network sits in just ' + k + ' of 27 governorates, with an HHI of ' + fmt(h, 0) + ' (' + (h > 2500 ? 'highly concentrated' : h > 1500 ? 'moderately concentrated' : 'fairly even') + '). Any national average is therefore dominated by a few governorates, and comparing governorates matters more than the national total.')
    };
  }});

ana({ sec: 'roads',
  t: ['كثافة الطرق الرئيسية: شبكة الربط', 'Main-road density: the connecting network'],
  s: ['طول الطرق الرئيسية لكل 100 كم² في كل محافظة.', 'Main-road length per 100 km² in each governorate.'],
  ex: { what: ['بيحسب الطرق من سريع لفرعي لكل 100 كم²، منفصلة عن الشوارع المحلية.',
               'Computes motorway-to-tertiary length per 100 km², separate from local streets.'],
        ana: ['زي ما تقيس الشرايين في الجسم من غير الشعيرات: بتربط الأطراف ببعض.',
              'Like measuring arteries without capillaries: they link the limbs.'],
        why: ['هي الشبكة اللي بتربط المحافظات، وكثافتها بتقول حاجة عن الربط الإقليمي مش عن الشوارع.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: clsSum(g, MAJOR) / (g.area / 100) }; }).sort(function (a, b) { return b.v - a.v; });
    var nat = GOVS.reduce(function (s, g) { return s + clsSum(g, MAJOR); }, 0) / (tot(function (g) { return g.area; }) / 100);
    var figs = v.slice(0, 4).map(function (x) { return [gname(x.g), fmt(x.v, 2), 'km/100 km²', fmt(clsSum(x.g, MAJOR), 0) + ' km']; });
    figs.push([t('مصر كلها', 'Egypt'), fmt(nat, 2), 'km/100 km²', '']);
    return {
      figs: figs,
      f: 'main_density(g) = Σ(motorway..tertiary) / (area/100)\nnational = ' + fmt(nat, 2),
      as: t('الوصلات محسوبة مع طريقها الأصلي.', 'Link roads are counted with their parent class.'),
      cn: t('كثافة الرئيسية وطنياً ' + fmt(nat, 2) + ' لكل 100 كم²، وأعلى محافظة ' + gname(v[0].g) + ' بـ ' + fmt(v[0].v, 1) + '. الفرق بين المحافظات هنا أصغر بكتير من الفرق في الكثافة الكلية، لأن شبكة الربط موزعة على الدولة كلها مش على الأحياء.',
        'National main-road density is ' + fmt(nat, 2) + ' per 100 km², led by ' + gname(v[0].g) + ' at ' + fmt(v[0].v, 1) + '. The spread here is far narrower than in total density, because the connecting network is spread over the whole country rather than over neighbourhoods.')
    };
  }});
