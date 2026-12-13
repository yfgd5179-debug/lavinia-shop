/* ============================================================
   LAVINIA لافينيا — قسم المبخرات (ملف مستقل)
   ------------------------------------------------------------
   هذا الملف لا يُنشأ من لوحة التحكم، لذلك تبقى بيانات
   المبخرات موجودة حتى عند إعادة تصدير products.js.
   كل تركيبة (قاعدة × شعار) منتج حقيقي في السلة.
   ============================================================ */

const MAB = {
  price: 5000,
  img: (base, logo) => `img/mabkhara/${base}-${logo}.jpg`,
  logoImg: logo => `img/mabkhara/logo-${logo}.jpg`,

  /* القاعدة السفلية — الجزء الأبيض من المبخرة */
  base: [
    { id: "cylinder", name: "كوب أسطواني",  note: "شكل طويل أنيق" },
    { id: "fluted",   name: "كرة مضلعة",    note: "دوائر ناعمة" },
    { id: "square",   name: "مربعة مزخرفة", note: "حواف محفورة" },
    { id: "scale",    name: "كرة الحراشف",  note: "نقش الحراشف" },
    { id: "lotus",    name: "زهرة اللوتس",  note: "بتلات اللوتس" }
  ],

  /* الشعار على الغطاء العلوي الذهبي */
  logo: [
    { id: "hilal", name: "الهلال والنجمة", emoji: "🌙" },
    { id: "flame", name: "الشعلة",         emoji: "🔥" },
    { id: "mono",  name: "المونوغرام",     emoji: "✨" }
  ]
};

/* 15 تركيبة — المعرفات ثابتة حتى لا تتغير السلة المحفوظة */
MAB.items = [];
MAB.base.forEach((b, bi) => {
  MAB.logo.forEach((l, li) => {
    MAB.items.push({
      id: 101 + bi * MAB.logo.length + li,
      base: b.id,
      logo: l.id,
      name: `مبخرة ${b.name} + ${l.name}`,
      price: MAB.price,
      category: "mabkhara",
      desc: `${b.note} — غطاء ذهبي بشعار ${l.name}`,
      image: MAB.img(b.id, l.id)
    });
  });
});

MAB.find = (base, logo) => MAB.items.find(i => i.base === base && i.logo === logo);
MAB.card = baseId => MAB.find(baseId, "hilal"); /* الصورة الافتراضية في البطاقة */

if (typeof PRODUCTS !== "undefined") PRODUCTS.push(...MAB.items);
