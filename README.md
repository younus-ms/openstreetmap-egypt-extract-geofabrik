# خرائط الشارع المفتوحة — مصر — OpenStreetMap Egypt extract (Geofabrik)

![لقطة من البرنامج / Screenshot](shots/01-overview-ar.png)

**أسئلة يجيبها:** أين تتكدس الطرق والمباني؟ وأي المحافظات أكثر نقاط اهتمام؟
**Questions it answers:** Where do roads and buildings cluster, and which governorates hold the most points of interest?

### تطبيق تحليل ومحاكاة أوفلاين من مستخرج OpenStreetMap لمصر — ملف HTML واحد

---

## بالعربي

### إيه ده؟
تطبيق واحد، ملف HTML واحد، بيفتح بالدبل كليك من غير إنترنت ومن غير تثبيت. جواه لقطة كاملة من **مستخرج OpenStreetMap لمصر من Geofabrik**: 21,546,568 نقطة، 2,436,937 خط، 6,912 علاقة، اتحللت كلها واتجمعت على 27 محافظة.

**الملف:** `OSM-Egypt.html` (حوالي 850 كيلوبايت، والبيانات محسوبة ومخزّنة جواه).

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | 8 أرقام رئيسية، خريطة كثافة الطرق، أعلى 8 وأقل 5 محافظات، أربع جمل محسوبة من الأرقام، وجدول 27 محافظة |
| الخريطة | 24 مقياساً تختار منها، خريطة المحافظات بلون حسب المقياس، وأرقام المحافظة المختارة كلها، ورسم انتشار كثافة الطرق أمام كثافة المباني |
| مقارنة | مقياس + المحافظات اللي تختارها: أعمدة أفقية، جدول بالفروق عن الأعلى والوسيط، وتركيب شبكة الطرق لكل محافظة |
| محاكاة | 5 محاكيات: نمو شبكة الطرق، اللحاق بوسيط الكثافة، نمو المباني والأرض اللي بتاخدها، الوصول لكثافة خدمات مستهدفة، وحد الزراعة المرسومة — كل واحدة بمُدخلات منك ومعادلة ظاهرة |
| التحليلات | **102 تحليلاً مرقّماً** في 9 أقسام: المستخرج نفسه، الطرق، المباني، استخدام الأرض، المياه والنقل، الخدمات، الأماكن المأهولة، جودة البيانات والمنهج، وسيناريوهات مرقّمة |
| المصادر والمنهج | المصدر بالرابط والبصمة والحجم والتاريخ، الترخيص، خطوات الحساب، الحدود والفراغات، وتنزيل CSV |

### اللي مطلوب وموجود
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين** — مفيش أي طلب شبكة وقت التشغيل، والبيانات كلها جوه الملف.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، واتجاه RTL كامل.
- **شرح مبسط** مطوي على **كل شاشة وكل رسم وكل جدول وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم.
- **102 تحليل مرقّم** في 9 أقسام، كل واحد بأرقامه المحسوبة، والمعادلة بأرقام حقيقية، والافتراض، وخلاصة مستخرجة من الأرقام نفسها.
- **مصر أولاً**: الموضوع هو مصر، والمقارنة بين 27 محافظة، والمدن، والأماكن المأهولة.
- **كل رقم بيسمّي مؤشره وسنته** (تاريخ اللقطة 2026-12-26)، والفراغ بيفضل فراغ ومكتوب بالاسم.
- **الترخيص جوه التطبيق**: ODbL 1.0، مع النسبة لمؤلفي OpenStreetMap والمشاركة بالمثل، ومسار التنزيل وتاريخه وحجمه وبصمة MD5.
- **تصدير CSV** لكل المقاييس وللأماكن المأهولة.

### البيانات والمنهج
- **المصدر:** Geofabrik — مستخرج OpenStreetMap لمصر. الملف: `egypt-latest.osm.pbf`، 179,625,163 بايت، MD5 `6c94bdb165180769cd202a4096f9d5e9`، أُنشئ 2026-12-26T00:16:37Z، والبيانات محدّثة حتى 2026-12-25T21:21:35Z (تسلسل 7,430,858).
- **الترخيص:** ODbL 1.0 (قاعدة بيانات مفتوحة) — النسبة لمؤلفي OpenStreetMap إلزامية، والمشاركة بالمثل إلزامية.
- **حدود المحافظات:** 27 علاقة `admin_level=4` من نفس المستخرج، اتجمعت من طرق الحدود واتحولت لمضلعات. مجموع مساحاتها 1,072,890 كم² ويساوي مضلع الدولة نفسه، يعني مفيش تراكب ولا فراغ.
- **الأطوال:** كل خط بيتقسم لقطاعات بين نقطة ونقطة، كل قطاع بمعادلة haversine على نصف قطر 6,371,008.8 م، وبعدين بيتجمع. الطريق المرسوم كمسارين بيتحسب مرتين.
- **المساحات:** معادلة مساحة كروية على حدود المضلع. مساحات استخدام الأرض والمسطحات الطبيعية بتتحسب **بقص المضلع على حدود المحافظة** (تقاطع هندسي) مش بنقطة المنتصف.
- **التنسب:** الأشكال الخطية (طرق، سكة، ترع) بتتنسب بنقطة المنتصف؛ الجزء اللي وقع بره كل المضلعات (899.7 كم طرق، 1,397 مبنى، 4,389.7 كم² استخدام أرض، 86,353.9 كم² طبيعي) معلن في التطبيق ومش مخفي.

### التحقق
20 رقماً اتراجعوا **مستقلين** بكود منفصل تماماً عن كود بناء التطبيق: العدّ والأطوال من ملف PBF عبر pyosmium بقارئه وفهرسه الخاص، ومساحات المباني من حزمة shapefiles عبر pyshp، والمقارنة بما **يعرضه الصفحة فعلاً** في متصفح Chrome حقيقي. النتيجة: **20/20 مطابق** (تفاصيل في `data/verification.json` و`verify_compare.py`).

التحقق كشف غلطتين حقيقيتين قبل التسليم:
1. **مساحات استخدام الأرض** كانت بتتحسب بنقطة المنتصف، فمضلعات ضخمة بتعدي حدود مصر كانت بتتحسب بالكامل في محافظة واحدة (الأرض العسكرية طلعت 6,248 كم² بدل 1,932، والقاهرة طلعت أكبر محافظة زراعة!). اتصلحت بقص المضلع على حدود المحافظة، والأجزاء اللي بره حدود مصر بقت مستبعدة ومعلنة.
2. **الترتيب المركب** (تحليل 102) كان بيعكس الاتجاه: كان بيعتبر أقل قيمة هي الأفضل. اتصلح.

### الملفات
```
OSM-Egypt.html              التطبيق (افتحه بالدبل كليك)
screenshots/                10 صور حقيقية من التطبيق (5 شاشات × عربي/إنجليزي)
data/snapshot.json          اللقطة المحسوبة (نفسها المدمجة في الملف)
data/verification.json      نتيجة التحقق المستقل (20 فحصاً)
data/pbf_checks.json        الأرقام المحسوبة مستقلة من PBF
data/shp_figs.json          الأرقام المحسوبة مستقلة من حزمة shapefiles
build/                      كود البناء: الهيكل، المحرك، ملفات التحليلات، سكربت التجميع
extract/                    سكربتات استخراج وتجميع اللقطة من الملف الخام
verify_compare.py           مقارنة الأرقام المستقلة بما تعرضه الصفحة
LOG.md                      سجل المشروع
CODE-GUIDE.md               دليل الكود جزءاً جزءاً
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش أي تثبيت ومفيش إنترنت.
- الأرقام كلها إنجليزية (1234.5) في اللغتين عشان النقل لإكسل مايتلغبطش.
- زر «تنزيل CSV» بينزّل ملف بترميز UTF-8 مع BOM عشان يفتح عربي صح في إكسل.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline and holds a complete snapshot of the **Geofabrik OpenStreetMap extract for Egypt**: 21,546,568 nodes, 2,436,937 ways and 6,912 relations, parsed and aggregated onto the 27 governorates.

**File:** `OSM-Egypt.html` (about 850 KB, all figures computed and stored inside).

### Screens
| Screen | What it holds |
|---|---|
| Overview | Eight headline numbers, a road-density map, the top 8 and bottom 5 governorates, four sentences computed from the numbers, and a 27-row governorate table |
| Map | 24 selectable measures, the governorates coloured by the chosen measure, every number for the selected governorate, and road density against building density |
| Comparison | A measure plus the governorates you pick: horizontal bars, a gap table against the highest and the median, and the road-network mix of each |
| Simulation | Five simulations: road-network growth, catching up with the median density, building growth and the land it takes, reaching a target service density, and the ceiling of drawn farmland. Each takes your inputs and shows its formula |
| Analyses | **102 numbered analyses** in nine sections: the extract itself, roads, buildings, land use, water and transport, services, settlements, data quality and method, and numbered scenarios |
| Sources & method | The source with URL, checksum, size and date; the licence; the computation steps; the limits and gaps; CSV export |

### Verification
20 figures were recomputed by code that shares nothing with the build pipeline: counts and lengths from the PBF through pyosmium's own reader and location index, building areas from the Geofabrik shapefile package through pyshp, all compared with **what the page actually prints** in a real Chrome browser. Result: **20/20 match** (`data/verification.json`, `verify_compare.py`).

The check caught two real errors before delivery: land-use and natural areas were assigned by midpoint, so polygons crossing Egypt's borders were counted whole in one governorate (military land came out at 6,248 km² instead of 1,932, and Cairo appeared as the largest farming governorate); they are now clipped to governorate boundaries with the out-of-country part declared. The composite ranking in analysis 102 had its direction reversed and was fixed.

### Files
```
OSM-Egypt.html              the app (double-click it)
screenshots/                10 real screenshots (5 screens × Arabic/English)
data/snapshot.json          the computed snapshot embedded in the file
data/verification.json      the independent check (20 figures)
data/pbf_checks.json        figures recomputed independently from the PBF
data/shp_figs.json          figures recomputed independently from the shapefile package
build/                      build code: shell, engine, analysis files, build script
extract/                    scripts that build the snapshot from the raw extract
verify_compare.py           compares the independent figures with the rendered page
LOG.md                      project log
CODE-GUIDE.md               a part-by-part guide to the code
```

## لينكس / Linux

```bash
bash run.sh
# ثم افتح http://localhost:8000/OSM-Egypt.html في المتصفح
```

نفس الخطوات من شِل: السكربت يبدأ سيرفر محلي على المنفذ 8000 (غيّره بـ `PORT=9000 bash run.sh`).

```bash
bash run.sh
# then open http://localhost:8000/OSM-Egypt.html in the browser
```

The same steps from a shell: the script starts a local server on port 8000 (change it with `PORT=9000 bash run.sh`).
