/* ============================================================
   LAVINIA لافينيا — Veri dosyası
   Bu dosya yönetim panelinden (admin.html) otomatik üretildi.
   Elle düzenlemek yerine paneli kullanın; elle yapılan
   değişiklikler bir sonraki dışa aktarımda silinir.
   ============================================================ */

const SHOP = {
  "name": "LAVINIA لافينيا",
  "whatsapp": "9647706425356",
  "instagram": "https://www.instagram.com/lavinia.shop.iq/",
  "currency": "د.ع",
  "city": "كركوك"
};

const CATEGORIES = [
  {
    "id": "candles",
    "name": "شموع معطرة",
    "emoji": "🕯️"
  },
  {
    "id": "bath",
    "name": "حجر تركي",
    "emoji": "🧼"
  },
  {
    "id": "ceramics",
    "name": "سيراميك",
    "emoji": "🏺"
  },
  {
    "id": "handmade",
    "name": "أعمال يدوية",
    "emoji": "✨"
  },
  {
    "id": "gifts",
    "name": "هدايا",
    "emoji": "🎁"
  }
];

const GOVERNORATES = [
  "كركوك",
  "بغداد",
  "أربيل",
  "البصرة",
  "الموصل",
  "النجف",
  "كربلاء",
  "ديالى",
  "الأنبار",
  "صلاح الدين",
  "ذي قار",
  "ميسان",
  "واسط",
  "السليمانية",
  "دهوك",
  "نينوى",
  "بابل",
  "القادسية",
  "المثنى"
];

const PRODUCTS = [
  {
    "name": "التمثال لا اسمع لا ارى لا اتكلم",
    "price": 3000,
    "category": "bath",
    "desc": "تمثال من وحي الصمت",
    "image": "img/products/p1.jpg",
    "id": 1
  },
  {
    "name": "سيت حجر تركي 4 قطع",
    "price": 15000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p2.jpg",
    "id": 2
  },
  {
    "name": "الفتيات الحايرات",
    "price": 9000,
    "category": "bath",
    "desc": "3 قطع",
    "image": "img/products/p3.jpg",
    "id": 3
  },
  {
    "name": "سيت حجر تركي 4 قطع",
    "price": 15000,
    "category": "candles",
    "desc": "سيت تركي مع شمع معطر و مبخرة",
    "image": "img/products/p4.jpg",
    "id": 4
  },
  {
    "name": "صينية اكسسوارات مهفة",
    "price": 3000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p5.jpg",
    "id": 5
  },
  {
    "name": "صينية مع فازا 2 قطع",
    "price": 7000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p6.jpg",
    "id": 6
  },
  {
    "name": "طبق مع هيكل عنف ض المراءة",
    "price": 7000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p7.jpg",
    "id": 7
  },
  {
    "name": "طبق مع فازا مع قوطية 3 قطع",
    "price": 10000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p8.jpg",
    "id": 8
  },
  {
    "name": "صينية غيمة",
    "price": 5000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p9.jpg",
    "id": 9
  },
  {
    "name": "علبة اكسسوار شكل محار",
    "price": 500,
    "category": "bath",
    "desc": "",
    "image": "img/products/p10.jpg",
    "id": 10
  },
  {
    "name": "محار صغير",
    "price": 2000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p11.jpg",
    "id": 11
  },
  {
    "name": "صينية غيمة مع فتاة حائرة",
    "price": 8000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p12.jpg",
    "id": 12
  },
  {
    "name": "صينية اكسسوارات مهفة",
    "price": 3000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p13.jpg",
    "id": 13
  },
  {
    "name": "فتاة حائرة",
    "price": 3000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p14.jpg",
    "id": 14
  },
  {
    "name": "تِمْثَال عَاشِقَيْن",
    "price": 3000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p15.jpg",
    "id": 15
  },
  {
    "name": "سيت بخور مع تمثال نجم",
    "price": 8000,
    "category": "bath",
    "desc": "3 قطع",
    "image": "img/products/p16.jpg",
    "id": 16
  },
  {
    "name": "سيت حجر تركي",
    "price": 10000,
    "category": "bath",
    "desc": "3 قطع",
    "image": "img/products/p17.jpg",
    "id": 17
  },
  {
    "name": "سيت حجر تركي مع مبخرة",
    "price": 10000,
    "category": "bath",
    "desc": "3 قطع",
    "image": "img/products/p18.jpg",
    "id": 18
  },
  {
    "name": "فازا مع صينية",
    "price": 6000,
    "category": "bath",
    "desc": "3 قطع",
    "image": "img/products/p19.jpg",
    "id": 19
  },
  {
    "name": "مبخرة حجر تركي",
    "price": 5000,
    "category": "bath",
    "desc": "",
    "image": "img/products/p20.jpg",
    "id": 20
  },
  {
    "name": "سيت حجر تركي",
    "price": 15000,
    "category": "bath",
    "desc": "4 قطع",
    "image": "img/products/p21.jpg",
    "id": 21
  }
];
