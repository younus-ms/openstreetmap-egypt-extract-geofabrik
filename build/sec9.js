/* Section 9 — numbered comparisons and scenarios */
sec('scen', 'سيناريوهات ومقارنات مرقّمة', 'Numbered scenarios and comparisons');

ana({ sec: 'scen',
  t: ['لو كل محافظة وصلت كثافة الطرق في أعلى خمس', 'If every governorate reached the top-five road density'],
  s: ['كم كيلومتر طريق إضافي مطلوب لوصول كل محافظة لمتوسط أعلى خمس كثافات.', 'Extra road kilometres needed for every governorate to reach the top-five average density.'],
  ex: { what: ['بيحسب متوسط كثافة أعلى خمس محافظات، وبعدين الكيلومترات المطلوبة لكل محافظة للوصول للرقم ده.',
               'Computes the average density of the top five governorates, then the kilometres each governorate needs to reach it.'],
        ana: ['زي ما تقول لو كل حي بقى فيه نفس كثافة شوارع أحياء المركز: كام كيلومتر جديد محتاج.',
              'Like saying if every district had the street density of the downtown ones: how many new kilometres would that take.'],
        why: ['بيحول الفجوة من نسبة إلى كيلومترات، وده اللي بيتكلم عنه التخطيط.'] },
  run: function () {
    var v = GOVS.map(function (g) { return { g: g, v: MET.road_dens.f(g) }; }).sort(function (a, b) { return b.v - a.v; });
    var target = mean(v.slice(0, 5).map(function (x) { return x.v; }));
    var need = v.map(function (x) { return { g: x.g, add: Math.max(0, (target - x.v) * x.g.area / 100) }; });
    var total = need.reduce(function (s, x) { return s + x.add; }, 0);
    var worst = need.slice().sort(function (a, b) { return b.add - a.add; });
    return {
      figs: [[t('هدف الكثافة', 'Target density'), fmt(target, 1), 'km/100 km²', t('متوسط أعلى خمس', 'top-five average')],
             [t('كيلومترات مطلوبة', 'Kilometres needed'), fmt(total, 0), 'km', pc(total / roadTotal() * 100, 1) + ' ' + t('من الشبكة', 'of network')],
             [t('أكبر احتياج', 'Largest need') + ': ' + gname(worst[0].g), fmt(worst[0].add, 0), 'km', ''],
             [t('محافظات وصلت', 'Already there'), String(need.filter(function (x) { return x.add === 0; }).length), t('من 27', 'of 27'), '']],
      f: 'target = mean(top 5 densities) = ' + fmt(target, 2) + ' km/100 km²\nneed(g) = max(0, target − density) × area / 100\nΣ need = ' + fmt(total, 0) + ' km',
      as: t('بيفترض توزيع الطرق بالتساوي على مساحة المحافظة، وإن أعلى خمس كثافة هدف منطقي — اختيار تحليلي مش توصية.',
            'It assumes roads spread evenly over the whole area and treats the top-five density as a sensible target: an analytical choice, not a recommendation.'),
      cn: t('لو الهدف ده اتحقق، الشبكة تزيد ' + fmt(total, 0) + ' كم، أي ' + pc(total / roadTotal() * 100, 1) + ' من طولها الحالي. ' + worst[0].g + ' لوحدها محتاجة ' + fmt(worst[0].add, 0) +
        ' كم من الإجمالي، وده بيقول إن السيناريو ده مش واقعي: الفجوة في المحافظات الصحراوية مساحة مش طرق، والهدف الأنسب فيها هو ربط المدن مش كثافة موحدة.',
        'Meeting that target would add ' + fmt(total, 0) + ' km, ' + pc(total / roadTotal() * 100, 1) + ' of the current network. ' + worst[0].g + ' alone needs ' + fmt(worst[0].add, 0) +
        ' km of the total, which shows the scenario is unrealistic: the gap in desert governorates is area, not roads, and the right target there is connecting towns rather than uniform density.')
    };
  }});

ana({ sec: 'scen',
  t: ['لو كل مصر بنفس كثافة القاهرة من المباني', 'If all Egypt had Cairo\'s building density'],
  s: ['عدد المباني اللي هيطلع لو كل محافظة خدت كثافة القاهرة، والفرق عن الواقع.', 'Buildings implied if every governorate took Cairo\'s density, and the gap to reality.'],
  ex: { what: ['بياخد كثافة المباني في القاهرة ويطبقها على مساحة كل محافظة، ويقارن بالمرسوم فعلاً.',
               'Takes Cairo\'s building density, applies it to every governorate area, and compares with what is drawn.'],
        ana: ['زي ما تقول لو كل حي بقى زحمة زي وسط البلد: الرقم بيطلع مستحيل، وده هو المقصود.',
              'Like saying if every district were as crowded as downtown: the number comes out impossible, and that is the point.'],
        why: ['السيناريو المستحيل بيثبت إن الكثافة في مصر مش موزعة، وإن المتوسط الوطني مش هدف.'] },
  run: function () {
    var cairo = BY.Cairo;
    var cd = MET.bld_dens.f(cairo);
    var area = tot(function (g) { return g.area; });
    var implied = cd * area;
    var actual = natSum('bld');
    return {
      figs: [[t('كثافة القاهرة', 'Cairo density'), fmt(cd, 1), 'per km²', ''],
             [t('مباني لو طُبقت', 'Buildings if applied'), fmt(implied, 0), '', t('على كل مصر', 'over all Egypt')],
             [t('المرسوم فعلاً', 'Actually drawn'), fmt(actual, 0), '', ''],
             [t('الفرق', 'Ratio'), fmt(implied / actual, 1) + '×', '', '']],
      f: 'implied = density(Cairo) × Σ area = ' + fmt(cd, 2) + ' × ' + fmt(area, 0) + ' = ' + fmt(implied, 0) + '\nactual = ' + fmt(actual, 0) + '\nratio = ' + fmt(implied / actual, 1),
      as: t('السيناريو مستحيل عملياً؛ الغرض منه قياس حجم التركز مش التخطيط.', 'The scenario is practically impossible; its purpose is to size concentration, not to plan.'),
      cn: t('لو طبقت كثافة القاهرة على مساحة مصر كلها، المباني تبقى ' + fmt(implied, 0) + '، أي ' + fmt(implied / actual, 1) + ' ضعف المرسوم. الرقم ده مستحيل على الأرض، ومعناه إن نص المباني المرسومة في مصر تقريباً في مساحة صغيرة جداً، وإن أي متوسط وطني للكثافة بيمحو الفرق بين القاهرة والصحرا.',
        'Applying Cairo\'s density to all of Egypt would imply ' + fmt(implied, 0) + ' buildings, ' + fmt(implied / actual, 1) + ' times what is drawn. The figure is impossible on the ground, and it shows that roughly half of Egypt\'s drawn buildings sit in a very small area, so any national density average erases the difference between Cairo and the desert.')
    };
  }});

ana({ sec: 'scen',
  t: ['مليون مبنى جديد: كام أرض؟', 'One million new buildings: how much land?'],
  s: ['مساحة الأرض اللي بياخدها مليون مبنى بمتوسط البصمة الحالي.', 'Ground taken by a million buildings at the current average footprint.'],
  ex: { what: ['بيضرب مليون مبنى في متوسط مساحة السطح المرسوم، ويقارن الناتج بمساحات معروفة.',
               'Multiplies a million buildings by the average drawn footprint and compares the result with known areas.'],
        ana: ['زي ما تحسب مساحة كراسة لو حطيت مليون ورقة جنب بعض: الرقم بيحسسك بالحجم.',
              'Like computing the area of a notebook if a million sheets were laid side by side: the number gives a feel for scale.'],
        why: ['بيحول عدد المباني (رقم مجرد) إلى أرض (مورد محدود)، وده أساس أي نقاش عن التوسع.'] },
  run: function () {
    var avg = tot(function (g) { return g.bld.area; }) * 1e6 / natSum('bld');
    var km2 = 1e6 * avg / 1e6;
    var farm = tot(function (g) { return luT(g, 'farmland'); });
    var cairoArea = BY.Cairo.area;
    return {
      figs: [[t('متوسط البصمة', 'Average footprint'), fmt(avg, 0), 'm²', ''],
             [t('أرض مليون مبنى', 'Land for 1m buildings'), fmt(km2, 1), 'km²', ''],
             [t('من الزراعة المرسومة', 'Of drawn farmland'), pc(km2 / (farm || 1) * 100, 2), '', fmt(farm, 0) + ' km²'],
             [t('مقابل مساحة القاهرة', 'Against Cairo area'), pc(km2 / cairoArea * 100, 1), '', fmt(cairoArea, 0) + ' km²']],
      f: 'land = 1,000,000 × ' + fmt(avg, 1) + ' m² / 1e6 = ' + fmt(km2, 1) + ' km²',
      as: t('بيفترض إن المباني الجديدة على أرض فاضية بنفس متوسط البصمة، ومش بيحسب الأدوار ولا الإحلال.', 'It assumes new buildings take empty land at the same average footprint, ignoring floors and replacement.'),
      cn: t('مليون مبنى بياخدوا ' + fmt(km2, 1) + ' كم²، أي ' + pc(km2 / (farm || 1) * 100, 2) + ' من الأرض الزراعية المرسومة و' + pc(km2 / cairoArea * 100, 1) +
        ' من مساحة القاهرة. الرقم صغير بالنسبة للصحرا وكبير بالنسبة للزراعة، والخلاصة إن السؤال مش «فيه أرض؟» لكن «فين الأرض اللي مش زراعية؟»',
        'A million buildings take ' + fmt(km2, 1) + ' km², ' + pc(km2 / (farm || 1) * 100, 2) + ' of drawn farmland and ' + pc(km2 / cairoArea * 100, 1) +
        ' of Cairo\'s area. That is small against the desert and large against farmland, so the question is not whether land exists but where the non-farm land is.')
    };
  }});

ana({ sec: 'scen',
  t: ['الدلتا والوادي والصحرا: ثلاث مجموعات', 'Delta, valley and desert: three groups'],
  s: ['مقارنة ستة مؤشرات بين ثلاث مجموعات من المحافظات.', 'Six measures compared across three groups of governorates.'],
  ex: { what: ['بيقسم المحافظات لثلاث مجموعات (دلتا، وادي، صحرا وسواحل) ويحسب متوسط كل مؤشر في كل مجموعة.',
               'Splits governorates into three groups (Delta, valley, desert and coasts) and averages each measure per group.'],
        ana: ['زي ما تقارن ثلاث مناطق في مدينة: نفس المؤشرات، ظروف مختلفة.',
              'Like comparing three areas of a city: same measures, different conditions.'],
        why: ['التقسيم بيوضح إن المتوسط الوطني الواحد بيخلط ثلاث واقعات مختلفة، والفرق بين المجموعات أهم من الفرق بين المحافظات.' ] },
  run: function () {
    var delta = ['Cairo', 'Qalyubia', 'Sharqia', 'Dakahlia', 'Gharbia', 'Monufia', 'Beheira', 'Kafr El Sheikh', 'Damietta'];
    var valley = ['Giza', 'Faiyum', 'Beni Suef', 'Minya', 'Asyut', 'Sohag', 'Qena', 'Luxor', 'Aswan'];
    var desert = GOVS.map(function (g) { return g.n; }).filter(function (n) { return delta.indexOf(n) < 0 && valley.indexOf(n) < 0; });
    function agg(list, f) { return mean(list.map(function (n) { return f(BY[n]); })); }
    var keys = ['road_dens', 'bld_dens', 'poi_dens', 'farm_pct', 'lu_cov', 'rail_km'];
    var figs = keys.map(function (k) {
      return [mname(k), fmt(agg(delta, MET[k].f), 1), fmt(agg(valley, MET[k].f), 1), fmt(agg(desert, MET[k].f), 1) + ' (' + MET[k].u + ')'];
    });
    return {
      figs: figs,
      f: 'group mean per measure\ndelta n = ' + delta.length + ', valley n = ' + valley.length + ', desert n = ' + desert.length + '\ncolumns: Delta · Valley · Desert',
      as: t('التقسيم تحليلي مش رسمي، والمتوسط داخل كل مجموعة بيتأثر بالمحافظات الكبيرة.', 'The split is analytical, not official, and each group mean is pulled by its large governorates.'),
      cn: t('الدلتا أعلى من الصحرا في كثافة الطرق (' + fmt(agg(delta, MET.road_dens.f), 1) + ' مقابل ' + fmt(agg(desert, MET.road_dens.f), 1) + ') والخدمات (' + fmt(agg(delta, MET.poi_dens.f), 1) + ' مقابل ' + fmt(agg(desert, MET.poi_dens.f), 1) +
        ')، والصحرا أعلى في تغطية استخدام الأرض نسبةً لأن مساحتها كبيرة ومرسوم فيها مضلعات ضخمة. الخلاصة إن أي سياسة واحدة لمصر كلها هتكون غلط في مجموعتين على الأقل.',
        'The Delta beats the desert on road density (' + fmt(agg(delta, MET.road_dens.f), 1) + ' against ' + fmt(agg(desert, MET.road_dens.f), 1) + ') and services (' + fmt(agg(delta, MET.poi_dens.f), 1) + ' against ' + fmt(agg(desert, MET.poi_dens.f), 1) +
        '), while the desert scores higher on land-use coverage because its large area holds large polygons. A single policy for all Egypt would therefore be wrong for at least two of the three groups.')
    };
  }});

ana({ sec: 'scen',
  t: ['ترتيب مركب: أربعة مؤشرات بوزن متساوٍ', 'A composite ranking: four measures, equal weights'],
  s: ['ترتيب المحافظات على مجموع رتب أربعة مؤشرات، وأعلى خمس وأقل خمس.', 'Governorates ranked by summed ranks of four measures, top five and bottom five.'],
  ex: { what: ['بيحول أربعة مؤشرات (طرق، مباني، خدمات، تغطية استخدام أرض) لرتب، ويجمعها بوزن متساوٍ، ويطلع ترتيب مركب.',
               'Converts four measures (roads, buildings, services, land-use coverage) into ranks, sums them with equal weights, and produces a composite order.'],
        ana: ['زي ما تعمل تقييم مدرسة بأربع مواد وتجمع الدرجات: الترتيب بيعتمد على اختيار المواد والأوزان.',
              'Like grading a school on four subjects and summing the marks: the order depends on the subjects and the weights.'],
        why: ['الترتيب المركب بيسهل المقارنة، لكنه قرار تحليلي مش حقيقة، ولازم يتقال ده معاه.'] },
  run: function () {
    var keys = ['road_dens', 'bld_dens', 'poi_dens', 'lu_cov'];
    var ranksBy = keys.map(function (k) {
      var vals = GOVS.map(function (g) { return MET[k].f(g); });
      var r = ranks(vals);
      return r;
    });
    // invert so that a higher value earns a better (lower) score
    var n = GOVS.length;
    var comp = GOVS.map(function (g, i) { return { g: g, s: keys.reduce(function (acc, k, ki) { return acc + (n + 1 - ranksBy[ki][i]); }, 0) }; });
    comp.sort(function (a, b) { return b.s - a.s; });
    var figs = comp.slice(0, 5).map(function (x) { return [gname(x.g), String(x.s), t('مجموع رتب', 'sum of ranks'), '']; });
    figs.push([t('أقل خمسة', 'Bottom five'), comp.slice(-5).map(function (x) { return gname(x.g); }).join(' · '), '', '']);
    return {
      figs: figs,
      f: 'score(g) = Σ (28 − rank) over the four measures, so a higher score is better\nhighest score = best position; ' + comp.length + ' governorates ranked',
      as: t('الأوزان متساوية بالاختيار، ولو غيّرت وزن أي مؤشر هيتغير الترتيب.', 'The weights are equal by choice; changing any weight changes the order.'),
      cn: t('أول الترتيب المركب ' + gname(comp[0].g) + ' بمجموع رتب ' + comp[0].s + '، وآخر الترتيب ' + gname(comp[comp.length - 1].g) + ' بـ ' + comp[comp.length - 1].s +
        '. الفرق الكبير بين الطرفين بيقول إن الفروق بين المحافظات مش في مؤشر واحد، لكن في الأربعة مع بعض — يعني مفيش محافظة قوية في حاجة وضعيفة في التلاتة التانيين.',
        'The composite is led by ' + gname(comp[0].g) + ' with a summed rank of ' + comp[0].s + ' and closed by ' + gname(comp[comp.length - 1].g) + ' at ' + comp[comp.length - 1].s +
        '. The wide spread between the ends shows the differences between governorates are not in one measure but in all four together: no governorate is strong in one and weak in the other three.')
    };
  }});
