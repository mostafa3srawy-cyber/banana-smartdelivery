(function (root) {
  "use strict";

  const categories = [
    { id: "restaurant", name: "مطاعم", icon: "🍔", color: "#FFD339" },
    { id: "grocery", name: "سوبرماركت", icon: "🛒", color: "#FFF2C8" },
    { id: "produce", name: "فاكهة وخضار", icon: "🍎", color: "#FFF2C8" },
    { id: "daily", name: "احتياجات يومية", icon: "📦", color: "#FFF2C8" },
    { id: "pharmacy", name: "صيدليات", icon: "🩹", color: "#FFF2C8" },
    { id: "sweets", name: "حلويات", icon: "🍩", color: "#FFF2C8" },
    { id: "drinks", name: "مشروبات", icon: "🧋", color: "#FFF2C8" }
  ];

  const homeCategoryIds = ["restaurant", "grocery", "produce", "daily", "pharmacy"];
  const homeCategories = homeCategoryIds.map((id) => categories.find((category) => category.id === id));

  const stores = [
    { id: "grill", name: "ركن الشاورما", category: "restaurant", zone: "luxor", fee: 28, hot: true, eta: "٢٥–٣٥ دقيقة" },
    { id: "green-kitchen", name: "جرين كيتشن", category: "restaurant", zone: "luxor", fee: 24, hot: false, eta: "٢٥–٤٠ دقيقة" },
    { id: "fresh-market", name: "ماركت على قدّ الإيد", category: "grocery", zone: "luxor", fee: 22, hot: false, eta: "٢٠–٣٥ دقيقة" },
    { id: "corner-market", name: "ماركت الركن", category: "grocery", zone: "karnak", fee: 24, hot: false, eta: "٢٥–٤٠ دقيقة" },
    { id: "sugar-room", name: "بيت الحلو", category: "sweets", zone: "luxor", fee: 24, hot: false, eta: "٢٠–٣٠ دقيقة" },
    { id: "sip", name: "سِب كافيه", category: "drinks", zone: "luxor", fee: 20, hot: false, eta: "٢٠–٣٠ دقيقة" },
    { id: "nile-juice", name: "عصير عالنيل", category: "drinks", zone: "karnak", fee: 25, hot: false, eta: "٣٠–٤٥ دقيقة" },
    { id: "care-pharmacy", name: "صيدلية العناية", category: "pharmacy", zone: "luxor", fee: 25, hot: false, eta: "٢٠–٣٥ دقيقة" },
    { id: "wellness-pharmacy", name: "صيدلية الياسمين", category: "pharmacy", zone: "luxor", fee: 24, hot: false, eta: "٢٠–٣٠ دقيقة" }
  ];

  const products = [
    {
      id: "chicken-shawarma", storeId: "grill", name: "شاورما فراخ",
      description: "ساندوتش فراخ متبّلة، ثومية ومخلل في عيش صاج.", price: 145, icon: "🌯",
      nutrition: { kcal: 520, protein: 29, carbs: 47, fat: 24, portion: "ساندوتش ٢٤٠ جم" },
      featured: true, tags: ["شاورما", "ساندوتش", "فراخ", "دجاج", "تشيكن"]
    },
    {
      id: "spanish-latte", storeId: "sip", name: "سبانش لاتيه",
      description: "إسبريسو بارد مع لبن ولمسة لبن مكثف محلّى.", price: 105, icon: "🧋",
      featured: true, tags: ["قهوة", "كوفي", "ايس لاتيه", "لاتيه بارد", "اسباني"]
    },
    {
      id: "chicken-bowl", storeId: "green-kitchen", name: "تشيكن بروتين بول",
      description: "دجاج مشوي، أرز بني وخضار مع صوص ليمون على الجنب.", price: 185, icon: "🥗",
      nutrition: { kcal: 490, protein: 38, carbs: 44, fat: 17, portion: "طبق ٣٣٠ جم" },
      featured: true, tags: ["فراخ", "دجاج", "تشيكن", "بروتين", "دايت", "مشوي", "خضار"]
    },
    {
      id: "brownies", storeId: "sugar-room", name: "براونيز شوكولاتة",
      description: "قطعتان براونيز بالشوكولاتة، طرية من جوّه.", price: 85, icon: "🍫",
      featured: true, tags: ["براوني", "كيك", "شوكولاتة", "حلو"]
    },
    {
      id: "orange-juice", storeId: "sip", name: "عصير برتقال فريش",
      description: "برتقال معصور من غير سكر مضاف. كوب ٣٠٠ مل.", price: 70, icon: "🍊",
      featured: true, tags: ["عصير", "برتقال", "فريش", "مشروب بارد", "بدون سكر مضاف"]
    },
    {
      id: "sunscreen", storeId: "care-pharmacy", name: "واقي شمس SPF 50",
      description: "لوشن واقي شمس للاستخدام اليومي. عبوة ٥٠ مل.", price: 255, icon: "🧴",
      featured: true, tags: ["واقي الشمس", "صن بلوك", "سان سكرين", "عناية بالبشرة"]
    },
    {
      id: "falafel-sandwich", storeId: "grill", name: "ساندوتش فلافل",
      description: "فلافل سخنة مع سلطة وطحينة في عيش بلدي.", price: 45, icon: "🧆",
      nutrition: { kcal: 340, protein: 12, carbs: 47, fat: 12, portion: "ساندوتش ١٦٠ جم" },
      featured: false, tags: ["فلافل", "طعمية", "ساندوتش", "فطار", "طحينة"]
    },
    {
      id: "tuna-salad", storeId: "green-kitchen", name: "سلطة تونة",
      description: "تونة مع خس وخيار وطماطم وخلطة ليمون وزيت زيتون.", price: 155, icon: "🥗",
      nutrition: { kcal: 320, protein: 27, carbs: 17, fat: 16, portion: "طبق ٢٨٠ جم" },
      featured: false, tags: ["تونة", "تونا", "سلطة", "دايت", "بروتين", "خضار"]
    },
    {
      id: "chicken-pasta", storeId: "grill", name: "مكرونة بالفراخ",
      description: "مكرونة بيني مع قطع فراخ وصوص طماطم وجبنة.", price: 165, icon: "🍝",
      nutrition: { kcal: 680, protein: 32, carbs: 84, fat: 24, portion: "طبق ٣٨٠ جم" },
      featured: false, tags: ["مكرونة", "باستا", "بيني", "فراخ", "دجاج", "تشيكن"]
    },
    {
      id: "potatoes", storeId: "fresh-market", category: "produce", name: "بطاطس بلدي",
      description: "كيلو بطاطس مناسبة للتحمير والطبخ.", price: 28, icon: "🥔",
      featured: false, tags: ["بطاطس", "خضار", "كيلو"]
    },
    {
      id: "sweet-potatoes", storeId: "fresh-market", category: "produce", name: "بطاطا حلوة",
      description: "كيلو بطاطا للفرن أو الشوي.", price: 40, icon: "🍠",
      featured: false, tags: ["بطاطا", "بطاطا حلوة", "خضار", "كيلو"]
    },
    {
      id: "bananas", storeId: "fresh-market", category: "produce", name: "موز بلدي",
      description: "كيلو موز بلدي طازة.", price: 60, icon: "🍌",
      featured: false, tags: ["موز", "فاكهة", "فواكه", "كيلو"]
    },
    {
      id: "red-apple", storeId: "fresh-market", category: "produce", name: "تفاح أحمر",
      description: "تفاحة حمراء طازة بالقطعة.", price: 18, icon: "🍎",
      featured: false, tags: ["تفاح", "فاكهة", "فواكه", "تفاحة", "قطعة"]
    },
    {
      id: "red-apple-zamalek", storeId: "corner-market", category: "produce", name: "تفاح أحمر",
      description: "تفاحة حمراء طازة بالقطعة.", price: 15, icon: "🍎",
      featured: false, tags: ["تفاح", "فاكهة", "فواكه", "تفاحة", "قطعة"]
    },
    {
      id: "green-apple", storeId: "corner-market", category: "produce", name: "تفاح أخضر",
      description: "تفاحة خضراء طازة بالقطعة.", price: 16, icon: "🍏",
      featured: false, tags: ["تفاح", "فاكهة", "فواكه", "تفاحة", "قطعة"]
    },
    {
      id: "greek-yogurt", storeId: "fresh-market", name: "زبادي يوناني سادة",
      description: "عبوة زبادي يوناني سادة ١٦٠ جم.", price: 37, icon: "🥛",
      featured: false, tags: ["زبادي", "لبن", "ألبان", "فطار"]
    },
    {
      id: "paper-tissues", storeId: "fresh-market", category: "daily", name: "مناديل ورقية",
      description: "علبة فيها ١٠٠ منديل ورقي ناعم.", price: 32, icon: "🧻",
      featured: false, tags: ["مناديل", "منديل", "ورق", "مستلزمات البيت"]
    },
    {
      id: "dish-soap", storeId: "fresh-market", category: "daily", name: "سائل غسيل أطباق",
      description: "عبوة ٥٠٠ مل برائحة الليمون.", price: 48, icon: "🧴",
      featured: false, tags: ["صابون", "سائل مواعين", "مواعين", "أطباق", "منظفات"]
    },
    {
      id: "kitchen-rolls", storeId: "fresh-market", category: "daily", name: "رول مطبخ",
      description: "عبوة فيها رولين من مناديل المطبخ.", price: 56, icon: "🧻",
      featured: false, tags: ["مناديل مطبخ", "رول ورق", "ورق", "مستلزمات البيت"]
    },
    {
      id: "cheesecake", storeId: "sugar-room", name: "تشيز كيك فراولة",
      description: "قطعة تشيز كيك كريمي بطبقة فراولة وقاعدة بسكوت.", price: 115, icon: "🍰",
      featured: false, tags: ["جبنة", "كيك", "فراولة", "حلو", "بسكوت"]
    },
    {
      id: "mint-lemonade", storeId: "nile-juice", name: "ليمون بالنعناع",
      description: "ليمون معصور ونعناع طازة. كوب ٣٠٠ مل.", price: 65, icon: "🍋",
      featured: false, tags: ["عصير", "ليمون", "نعناع", "فريش", "مشروب بارد"]
    },
    {
      id: "gauze", storeId: "wellness-pharmacy", name: "شاش معقّم",
      description: "١٠ قطع شاش معقّم مغلّفة، مقاس ٧٫٥ × ٧٫٥ سم.", price: 42, icon: "🩹",
      featured: false, tags: ["شاش", "مستلزمات", "إسعافات أولية"]
    },
    {
      id: "bandages", storeId: "wellness-pharmacy", name: "لصقات جروح",
      description: "عبوة ٢٠ لصقة بأحجام مختلفة.", price: 49, icon: "🩹",
      featured: false, tags: ["بلاستر", "لصقات", "لاصق", "مستلزمات", "إسعافات أولية"]
    },
    {
      id: "thermometer", storeId: "care-pharmacy", name: "ميزان حرارة رقمي",
      description: "جهاز قياس حرارة رقمي مع علبة حفظ.", price: 165, icon: "🌡️",
      featured: false, tags: ["ترمومتر", "ميزان حرارة", "مستلزمات"]
    },
    {
      id: "toothbrush", storeId: "care-pharmacy", name: "فرشاة أسنان ناعمة",
      description: "فرشاة أسنان للبالغين بشعيرات ناعمة.", price: 58, icon: "🪥",
      featured: false, tags: ["أسنان", "عناية بالفم", "فرشة أسنان"]
    },
    {
      id: "face-masks", storeId: "wellness-pharmacy", name: "كمامات استخدام واحد",
      description: "عبوة ١٠ كمامات بثلاث طبقات.", price: 45, icon: "😷",
      featured: false, tags: ["كمامة", "كمامات", "ماسك", "مستلزمات"]
    }
  ].map((product) => ({ availability: "in_stock", ...product, nutrition: product.nutrition ?? null, prescription: false }));

  const catalog = { categories, homeCategories, stores, products, featured: products.filter((product) => product.featured) };
  root.BananaCatalog = catalog;

  if (typeof module === "object" && module.exports) {
    module.exports = catalog;
  }
})(globalThis);
