/* Har bir slayd uchun ma'ruzachi matni (skript).
   "▶" bilan boshlangan qatorlar — ekranda nima qilish kerakligi (harakat).
   {next} — keyingi ma'ruzachining ismi bilan almashtiriladi. */
window.SCRIPTS = [
  {
    slide: 1, presenter: 0, time: "1 daq",
    title: "Kirish: Random Forest Regressor",
    say: [
      `Assalomu alaykum! Bugun biz sizlarga Machine Learning'dagi eng mashhur va ishonchli algoritmlardan biri — Random Forest Regressor haqida gapirib beramiz.`,
      `Nomi murakkab tuyulishi mumkin, lekin taqdimot oxirida uning ortida juda oddiy g'oya turganini ko'rasiz: "Ko'p kishining fikri bitta kishinikidan yaxshiroq".`,
      `▶ Ekrandagi QR-kodni ko'rsating.`,
      `Bu QR-kodni hozircha eslab qoling — oxirida telefoningizdan kirib, o'zingiz sinab ko'rasiz va sun'iy "o'rmon" bilan bellashasiz.`,
      `Bizning jamoada 5 kishi, har birimiz 2 tadan slaydni tushuntiramiz. Boshladik!`
    ]
  },
  {
    slide: 2, presenter: 0, time: "1.5 daq",
    title: "Regressiya nima?",
    say: [
      `Avval asosiy savol: regressiya nima? Machine Learning'da ikkita katta vazifa bor.`,
      `Klassifikatsiya "qaysi turga kiradi?" degan savolga javob beradi: bu xat spammi yoki yo'qmi, rasmda mushukmi yoki it.`,
      `Regressiya esa "qancha?" degan savolga javob beradi: uy necha pul turadi, ertaga harorat necha gradus bo'ladi, do'kon qancha mahsulot sotadi. Javob har doim son bo'ladi.`,
      `▶ "Ma'lumotni ko'rsatish" tugmasini bosing.`,
      `Ekrandagi har bir nuqta — bitta sotilgan uy. Gorizontal o'qda uyning maydoni, vertikal o'qda narxi. Bizning maqsad — shu nuqtalardan qonuniyat topib, yangi uyning narxini bashorat qilish.`,
      `▶ "To'g'ri chiziq" tugmasini bosing.`,
      `Eng oddiy yo'l — to'g'ri chiziq o'tkazish, ya'ni chiziqli regressiya. Lekin ko'ryapsizki, haqiqiy ma'lumot to'g'ri chiziq emas — u egri-bugri. Bizga murakkab bog'lanishlarni o'zi topa oladigan model kerak. Shu yerda daraxtlar yordamga keladi. So'zni {next}ga beraman.`
    ]
  },
  {
    slide: 3, presenter: 1, time: "2 daq",
    title: "Decision Tree — qaror daraxti",
    say: [
      `Rahmat! Random Forest — bu daraxtlardan iborat o'rmon. Demak, avval bitta daraxtni tushunib olamiz.`,
      `Decision Tree — bu savollar zanjiri. Xuddi "20 ta savol" o'yiniga o'xshaydi: har bir savol ma'lumotni ikkiga bo'ladi.`,
      `▶ "Bo'lish ▶" tugmasini bir marta bosing.`,
      `Birinchi savol: "Maydon shu chegaradan kichikmi?". Algoritm bu chegarani tasodifan tanlamaydi: u barcha mumkin bo'lgan chegaralarni sinab ko'radi va ikkala guruh ichidagi tarqoqlik — dispersiya eng kichik bo'ladigan nuqtani tanlaydi.`,
      `Har bir guruh uchun bashorat — shu guruhdagi uylarning o'rtacha narxi. Grafikdagi gorizontal chiziqlar aynan shu o'rtachalar.`,
      `▶ "Bo'lish ▶" ni yana 2 marta bosing.`,
      `Keyin har bir guruh yana bo'linadi, yana bo'linadi... Natijada grafik zinapoyaga o'xshab qoladi. Har bir "pog'ona" — daraxtning bitta bargi, o'ngda esa daraxtning o'zi.`,
      `Yangi uy kelganda biz shunchaki tepadan savollarga javob berib pastga tushamiz va bargdagi o'rtacha narxni olamiz. Hammasi shu!`
    ]
  },
  {
    slide: 4, presenter: 1, time: "2 daq",
    title: "Bitta daraxtning muammosi: overfitting",
    say: [
      `Daraxt qancha chuqur bo'lsa, shuncha aniq bo'ladi deb o'ylashingiz mumkin. Keling, tekshirib ko'ramiz.`,
      `▶ "▶ Avto" tugmasini bosing yoki slayderni asta o'ngga suring.`,
      `Ko'k nuqtalar — model o'rgangan ma'lumot. Sariq nuqtalar — model hech qachon ko'rmagan yangi uylar.`,
      `Chuqurlik oshgan sari daraxt o'rgangan ma'lumotdagi xatoni nolga tushiradi — u har bir nuqtani yodlab oladi. Lekin o'ng tomondagi grafikka qarang: yangi uylardagi xato avval kamayadi, keyin yana o'sib ketadi!`,
      `Bu overfitting deyiladi. Imtihon savollarini yodlab olgan, lekin mavzuni tushunmagan talabani tasavvur qiling — yangi savol tushsa, javob bera olmaydi.`,
      `▶ "🔀 Ma'lumotni biroz o'zgartirish" tugmasini 2–3 marta bosing.`,
      `Ikkinchi muammo: ma'lumot biroz o'zgarsa, chuqur daraxt butunlay boshqacha bo'lib qoladi. Bu beqarorlik, ilmiy tilda "yuqori dispersiya" deyiladi.`,
      `Xo'sh, daraxtning aniqligini saqlab, uning beqarorligidan qanday qutulamiz? Javobni {next} aytib beradi.`
    ]
  },
  {
    slide: 5, presenter: 2, time: "2 daq",
    title: "Olomon donoligi",
    say: [
      `Rahmat! Javobni bir tarixiy voqeadan boshlaymiz. 1906-yili ingliz olimi Frensis Golton qishloq yarmarkasida qiziq hodisani kuzatgan.`,
      `800 ga yaqin odam buqaning vaznini taxmin qilgan. Birortasi ham aniq topa olmagan, lekin barcha taxminlarning o'rtachasi haqiqiy vazndan bor-yo'g'i 1 funt farq qilgan!`,
      `▶ "▶ Taxminlarni boshlash" tugmasini bosing.`,
      `Ekranda ham xuddi shu tajriba: bankadagi konfetlar soni. Har bir nuqta — bitta odamning taxmini. Kimdir juda ko'p, kimdir juda kam aytadi.`,
      `Lekin xatolar bir-birini yo'qotadi va o'rtacha qiymat haqiqatga juda yaqin keladi. Pastdagi raqamlarga qarang: bitta odamning o'rtacha xatosi katta, olomon o'rtachasining xatosi esa juda kichik.`,
      `Muhim shart bor: odamlar bir-biridan mustaqil o'ylashi kerak. Agar hamma bitta odamdan ko'chirsa, o'rtacha ham noto'g'ri chiqadi.`,
      `Random Forest aynan shu g'oya: ko'p daraxt — ko'p mustaqil "fikr", ularning o'rtachasi esa aniq bashorat. Lekin bitta ma'lumotdan qanday qilib turli xil daraxtlar o'stiramiz? Birinchi hiyla — bootstrap.`
    ]
  },
  {
    slide: 6, presenter: 2, time: "2 daq",
    title: "Bootstrap va Bagging",
    say: [
      `Bootstrap — bu "qaytarib solib tanlash". Tasavvur qiling, bizda 10 ta uy bor, har biri qutidagi bitta shar.`,
      `Har bir daraxt uchun qutidan tasodifan 10 marta shar olamiz, lekin har safar sharni qutiga qaytarib solamiz.`,
      `▶ "▶ Tanlash" tugmasini bosing.`,
      `Ko'ryapsizmi — ba'zi uylar ikki-uch marta tushdi, ba'zilari esa umuman tushmadi. Shuning uchun har bir daraxt biroz boshqacha ma'lumotni ko'radi va boshqacha o'sadi.`,
      `Tanlanmay qolgan uylar Out-of-Bag yoki qisqacha OOB deyiladi. O'rtacha har bir daraxt ma'lumotning taxminan 63 foizini ko'radi, 37 foizi chetda qoladi.`,
      `Bu juda foydali: OOB uylarni shu daraxt umuman ko'rmagan. Demak, ular yordamida modelni alohida test to'plamisiz ham tekshirish mumkin. Bu OOB score deyiladi.`,
      `Bootstrap qilib, keyin natijalarni o'rtachalash — Bagging deyiladi, ya'ni Bootstrap AGGregatING. Keyingi hiylani {next} tushuntiradi.`
    ]
  },
  {
    slide: 7, presenter: 3, time: "2 daq",
    title: "Tasodifiy belgilar (max_features)",
    say: [
      `Rahmat! Bootstrap yaxshi, lekin bitta muammo qoladi. Faraz qiling, uy narxiga eng kuchli ta'sir qiladigan belgi — maydon.`,
      `▶ "Hamma belgilar" rejimini bosing.`,
      `Agar har bir daraxt barcha belgilarni ko'rsa, deyarli hammasi birinchi savolni maydon haqida beradi. Daraxtlar bir-biriga juda o'xshab qoladi va bir xil xato qiladi — xuddi hamma bitta odamdan ko'chirgandek.`,
      `▶ "Tasodifiy 2 ta belgi" rejimini bosing, keyin "🔀 Qayta" ni bir necha marta bosing.`,
      `Yechim: har bir bo'linishda daraxtga barcha belgilarni emas, faqat tasodifiy bir nechtasini ko'rsatamiz. Mana: bir daraxt bu tugunda faqat "Xonalar" va "Bino yoshi"ni ko'rdi, boshqasi "Masofa" va "Metro"ni. Endi daraxtlar masalaga turli tomondan qaraydi.`,
      `sklearn'da bu max_features parametri. Regressiya uchun klassik tavsiya — belgilarning uchdan bir qismi. E'tibor bering: sklearn'da RandomForestRegressor uchun standart qiymat 1.0, ya'ni hamma belgilar. Shuning uchun uni o'zingiz sozlab ko'rganingiz foydali.`,
      `Endi nomi ham tushunarli: Random — tasodifiy ma'lumot va tasodifiy belgilar, Forest — ko'p daraxt.`
    ]
  },
  {
    slide: 8, presenter: 3, time: "2 daq",
    title: "Bashorat = daraxtlar o'rtachasi",
    say: [
      `Endi hammasini birlashtiramiz. Har bir daraxt o'z bashoratini beradi, o'rmonning javobi esa ularning oddiy o'rtachasi. Formula ekranda: N ta daraxt bashoratlarining yig'indisini N ga bo'lamiz.`,
      `▶ "▶ Daraxt qo'shish" tugmasini bosing (yoki slayderni suring).`,
      `Ingichka yashil chiziqlar — alohida daraxtlar: har biri notekis va shovqinli. Qalin oq chiziq — ularning o'rtachasi.`,
      `Daraxtlar soni ortgan sari o'rtacha chiziq silliqlashadi va haqiqiy qonuniyatga yaqinlashadi. O'ngdagi grafikda xato avval tez tushadi, keyin barqarorlashadi. Qizil chiziq — bitta daraxtning xatosi, o'rmon undan ancha yaxshi.`,
      `Muhim fakt: daraxtlar sonini oshirish overfittingga olib kelmaydi — faqat hisoblash vaqti oshadi. Amalda odatda 100 dan 500 gacha daraxt yetarli.`,
      `Endi buni Python'da qanday qilishni {next} ko'rsatadi.`
    ]
  },
  {
    slide: 9, presenter: 4, time: "2.5 daq",
    title: "Giperparametrlar, kod va belgilar muhimligi",
    say: [
      `Rahmat! Endi amaliyot. Python'da Random Forest atigi bir necha qator kod: kutubxonani import qilamiz, modelni yaratamiz, fit bilan o'qitamiz, predict bilan bashorat qilamiz.`,
      `Asosiy parametrlar: n_estimators — daraxtlar soni; max_depth — daraxtning maksimal chuqurligi; min_samples_leaf — bitta bargdagi eng kam uylar soni; max_features — har bo'linishda nechta belgi ko'rsatiladi.`,
      `▶ Slayderlarni o'zgartiring: avval daraxtlarni 1 ga tushiring, keyin 100 ga qaytaring. So'ng max_depth ni 2 ga tushiring.`,
      `Chapda jonli model ishlayapti: u 300 ta uy ma'lumotida o'qitilgan va 200 ta yangi uyda tekshiriladi. Parametrni o'zgartirsam, R² — aniqlik ko'rsatkichi va OOB baho darhol yangilanadi. O'ngdagi kod ham shu parametrlar bilan o'zgaryapti.`,
      `Pastda — belgilar muhimligi, feature importance: model qaysi belgiga ko'proq tayanganini ko'rsatadi. Bizda maydon va markazgacha masofa eng muhim chiqdi.`,
      `Bu Random Forestning katta afzalligi: u nafaqat bashorat qiladi, balki "nima uchun" degan savolga ham qisman javob beradi.`
    ]
  },
  {
    slide: 10, presenter: 4, time: "1.5 daq + o'yin",
    title: "Xulosa va o'yin",
    say: [
      `Xulosa qilsak, 4 ta asosiy g'oya: birinchi — daraxt bu savollar zanjiri, bargda o'rtacha qiymat turadi. Ikkinchi — bitta daraxt overfitting qiladi va beqaror. Uchinchi — bootstrap va tasodifiy belgilar orqali bir-biridan farqli daraxtlar o'stiramiz. To'rtinchi — ularning o'rtachasi aniq va barqaror bashorat beradi.`,
      `Afzalliklari: kam sozlash bilan ham yaxshi natija beradi, ma'lumotni normallashtirish shart emas, belgilar muhimligini ko'rsatadi va overfittingga chidamli.`,
      `Kamchiliklari: ko'p daraxt bo'lgani uchun sekinroq ishlaydi va ko'p xotira oladi, bitta daraxt kabi oson izohlanmaydi. Eng muhimi — o'rgangan ma'lumot chegarasidan tashqariga chiqa olmaydi: agar eng katta uy 160 m² bo'lsa, 300 m² li uyga ham taxminan o'sha narxni aytadi.`,
      `▶ QR-kodni ko'rsating.`,
      `Endi telefonlaringizni oling! QR-kodni skaner qiling va uy narxini taxmin qilib, o'rmon bilan bellashing. Kim o'rmonni yengsa — unga qarsaklar! Undan keyin savollaringizga javob beramiz.`
    ]
  }
];

/* Auditoriya berishi mumkin bo'lgan savollar va tayyor javoblar */
window.QA = [
  { q: `Random Forest va Gradient Boosting'ning farqi nima?`,
    a: `Random Forest'da daraxtlar bir-biridan mustaqil, parallel o'stiriladi va natija o'rtachalanadi — bu dispersiyani kamaytiradi. Boosting'da (XGBoost, LightGBM) daraxtlar ketma-ket o'stiriladi: har bir yangi daraxt oldingilarining xatosini tuzatadi — bu bias'ni kamaytiradi. Boosting ko'pincha biroz aniqroq, lekin sozlashga sezgirroq.` },
  { q: `Nega daraxtlar ko'p bo'lsa overfitting bo'lmaydi?`,
    a: `Har bir yangi daraxt o'rtachaga yana bir mustaqil "fikr" qo'shadi. O'rtacha olish shovqinni kamaytiradi, xato esa ma'lum bir chegaraga yaqinlashib, to'xtaydi. Overfitting har bir daraxtning chuqurligiga bog'liq, ularning soniga emas.` },
  { q: `Klassifikatsiyada Random Forest qanday ishlaydi?`,
    a: `Xuddi shunday, faqat o'rtacha o'rniga ovoz berish ishlatiladi: har bir daraxt bitta sinfga ovoz beradi, eng ko'p ovoz olgan sinf g'olib. sklearn'da bu RandomForestClassifier.` },
  { q: `Ma'lumotni normallashtirish (scaling) kerakmi?`,
    a: `Yo'q. Daraxt faqat "x chegaradan kichikmi?" deb taqqoslaydi, shuning uchun belgilarning masshtabi ahamiyatsiz.` },
  { q: `Kategorik belgilar (masalan, tuman nomi) bilan qanday ishlaydi?`,
    a: `sklearn'da ularni avval songa aylantirish kerak: One-Hot yoki Ordinal encoding. Daraxtlar ordinal kodlash bilan ham yaxshi ishlaydi.` },
  { q: `Nechta daraxt ishlatish kerak?`,
    a: `Odatda 100–500. Xato grafigi barqarorlashgan joydan ortig'i foyda bermaydi, faqat vaqt oladi. OOB score yoki cross-validation bilan tekshirish mumkin.` },
  { q: `Bo'sh (NaN) qiymatlar bo'lsa-chi?`,
    a: `Odatda oldindan to'ldiriladi (imputatsiya): o'rtacha, mediana yoki boshqa usul bilan. sklearn'ning yangi versiyalari ba'zi hollarda NaN bilan bevosita ishlay oladi.` },
  { q: `Random Forest qayerlarda ishlatiladi?`,
    a: `Ko'chmas mulk narxi, kredit riski, savdo hajmini prognoz qilish, tibbiyotda xavf baholash, qishloq xo'jaligida hosildorlik — jadval ko'rinishidagi deyarli har qanday ma'lumotda.` }
];
