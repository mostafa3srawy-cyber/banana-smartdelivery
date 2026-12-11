(function (root) {
  'use strict';

  const commonJS = typeof module === 'object' && module.exports;
  const catalog = commonJS ? require('./catalog.js') : root.BananaCatalog;
  const logic = commonJS ? require('./logic.js') : root.BananaLogic;
  const languages = commonJS ? require('./assistant-language.js') : root.BananaAssistantLanguage;
  const number = new Intl.NumberFormat('ar-EG');
  const updatedDate = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });
  const maxInput = 200;
  const maxOptions = 3;
  const maxOffers = 6;
  const caloriePresets = [350, 550, 750];
  const storeAreas = {
    luxor: 'الأقصر، الأقصر',
    karnak: 'الكرنك، الأقصر',
    esna: 'إسنا، الأقصر',
    armant: 'أرمنت، الأقصر',
    qurna: 'القرنة، الأقصر',
    adaisat: 'العديسات، الأقصر',
    bayadiya: 'البياضية، الأقصر',
    maadi: 'المعادي، القاهرة',
    zamalek: 'الزمالك، القاهرة',
  };
  const defaultSuggestions = ['ألاقي تفاح أحمر فين وبكام؟', 'وجبة خفيفة تحت ٥٥٠ سعرة', 'طلبي فين؟'];
  const affirmations = new Set(['ايوه', 'ايوه ضيفه', 'ايوه ضيفها', 'اه ضيفه', 'تمام ضيفه', 'ضيفه', 'ضيفها', 'اكد الاضافه', 'نعم', 'yes', 'confirm']);
  const cancellations = new Set(['لا', 'لا ضيفش', 'لا تضيف', 'ما تضيفش', 'مش عايز', 'مش عايزه', 'الغاء', 'الغي', 'كنسل', 'no', 'cancel']);
  const quantityWords = { واحد: 1, واحده: 1, اتنين: 2, اثنين: 2, اثنتين: 2, تلاته: 3, ثلاثه: 3, اربعه: 4, خمسه: 5 };
  const choiceWords = { اول: 0, الاول: 0, الاولي: 0, التاني: 1, الثاني: 1, التانيه: 1, الثالث: 2, التالت: 2, التالته: 2, الرابع: 3, الرابعه: 3, الخامس: 4, الخامسه: 4, السادس: 5, السادسه: 5 };
  const categoryAliases = new Map([
    ['مطعم', 'restaurant'], ['وجبات', 'restaurant'], ['اكل', 'restaurant'],
    ['بقاله', 'grocery'], ['سوبرماركت', 'grocery'], ['سوبر', 'grocery'],
    ['فاكهه', 'produce'], ['فواكه', 'produce'], ['خضار', 'produce'], ['خضروات', 'produce'],
    ['احتياجات', 'daily'], ['مستلزمات البيت', 'daily'],
    ['صيدليه', 'pharmacy'], ['صيدليات', 'pharmacy'],
    ['حلويات', 'sweets'], ['حلو', 'sweets'], ['حاجه حلوه', 'sweets'],
    ['مشروب', 'drinks'], ['مشروبات', 'drinks'],
  ]);
  for (const category of catalog.categories) categoryAliases.set(logic.normalize(category.name), category.id);

  const addPattern = /(?:^| )(?:اضيف|اضف|ضف|ضيف|ضيفه|ضيفها|زود|add)(?: |$)/u;
  const addWithCartPattern = /(?:^| )(?:عايز|عاوزه|عايزه|عاوز|حط|حطي|ضيف|اضف) (.+?) (?:في السله|للسله|السله)(?: بتاعتي)?$/u;
  const caloriePattern = /(?:^| )(?:[وب]?(?:اقل من|تحت|لحد|حتي|حد اقصي)|under|less than|max|<=?|≤) *(\d+)(?: *(?:سعرات|سعره|كالوري(?:ز)?|kcal|calories?)(?: حراريه)?)?(?= |$)|(?:^| )(\d+) *(?:سعرات|سعره|كالوري(?:ز)?|kcal|calories?)(?: حراريه)?(?= |$)/u;
  const nutritionPattern = /(?:^| )(?:السعرات|سعرات|سعره|كالوري|كربوهيدرات|دهون|البروتين|بروتين|القيم الغذائيه|التغذيه)(?: |$)/u;
  const lightPattern = /(?:^| )(?:خفيف|خفيفه|دايت|لايت|قليل السعرات|light)(?: |$)/u;
  const pricePattern = /(?:^| )(?:و?بكام|بكم|سعر|سعره|السعر|اسعار|تكلفه|price)(?: |$)/u;
  const wherePattern = /(?:^| )(?:فين|وين|اين|الاقي|اجيب|اشتري|متاح|متوفر|موجود|بيتباع|يتباع|يباع|انهي محل|اي محل|انهي متجر|اي متجر|اقرب|what store|where|available)(?: |$)/u;
  const shoppingPattern = /(?:^| )(?:الاقي|اجيب|اشتري|متاح|متوفر|بيتباع|يتباع|يباع|انهي محل|اي محل|انهي متجر|اي متجر|what store|available|ابحث عن|ابحثلي عن|دورلي علي|دور علي|وريني|find)(?: |$)/u;
  const comparePattern = /(?:^| )(?:الارخص|ارخص|افضل سعر|اقل سعر|قارن|مقارنه|cheapest|compare)(?: |$)/u;
  const lookupWords = /(?:^| )(?:و?بكام|بكم|سعره|السعر|اسعار|تكلفه|price|الارخص|ارخص|افضل سعر|اقل سعر|قارن|مقارنه|cheapest|compare|سعر|فين الاقي|فين اجيب|فين|وين|اين|الاقي|اجيب|اشتري|متاح|متوفر|موجود|بيتباع|يتباع|يباع|انهي محل|اي محل|انهي متجر|اي متجر|اقرب محل|اقرب متجر|اقرب|what store|where|available)(?= |$)/gu;
  const orderCodePattern = /(?:^| )bn ([a-z0-9]{6})(?: |$)/u;
  const savedOrderCode = /^BN-[A-Z0-9]{6}$/;
  const allergyPattern = /(?:^| )(?:و?(?:الحساسيه|حساسيه)|اقدر اكل لو|gluten|allergies|allergy)(?: |$)/u;
  const medicinePattern = /(?:^| )(?:علاج|جرعه|تشخيص|وصفه طبيه|المضاد الحيوي|مضاد حيوي|دواء ل|ادويه ل)(?: |$)/u;
  const generalQuestionPattern = /^(?:ايه هو|ايه هي|ما هو|ما هي|ماذا|ليه|لماذا|كيف|ازاي|مين|من (?:بني|اخترع|كتب)|اين (?:تقع|توجد)|امتي|متي|what is|who|when|why|how)(?: |$)/u;
  const productReference = /^(?:هو|هي|ده|دي|دول|هذا|هذه|المنتج|المنتج ده|it|that one)$/u;

  const servicePatterns = {
    ar: {
      order: /(?:^| )(?:طلبي|طلبنا|الطلب|اوردر|الاوردر|الشحنه|المندوب|السائق|الدليفري|الكوموند|الكومونده|لكوموند|لكومونده|كوموندي|طلب التوصيل)(?: |$)/u,
      track: /(?:^| )(?:فين|وين|اين|شلون|امتي|متي|وقتاش|وكتاش|نتبع|نتابع|واش وصل|حاله|وصل|يوصل|ليه متاخر|متاخر|ما وصل|ماوصل|ما وصلش|ماوصلش)(?: |$)/u,
      directTrack: /(?:^| )(?:تتبع|متابعه الطلب|وصل فين|وصل لوين)(?: |$)/u,
      list: /^(?:(?:افتح|وريني|اعرض) )?(?:طلباتي|الطلبات)$/u,
      item: /(?:^| )(?:(?:ال)?(?:منتج|صنف|قطعه|حاجه|شي|عنصر|علبه)|وصلني|وصلنيش|وصلت|جاني|جاتني|لقيت|توصلت)(?: |$)/u,
      missing: /(?:^| )(?:ناقص(?:ه)?|مفقود(?:ه)?|مش موجوده? في الطلب|(?:منتج|صنف|قطعه|حاجه) (?:ما ?وصل(?:ش|نيش|تش)|لم يصل))(?= |$)/u,
      damaged: /(?:^| )(?:تالف(?:ه)?|متضرر(?:ه)?|متلف(?:ه)?|معطوب(?:ه)?|مكسور(?:ه)?|بايظ(?:ه)?|مسكوب(?:ه)?|ممزق(?:ه)?|اتكسر|اتكسرت|اتكب|خاسر(?:ه)?)(?: |$)/u,
      refund: /(?:^| )(?:استرداد|استرجاع|استرجع فلوسي|استرد فلوسي|ارجع فلوسي|فلوسي ترجع|رجعوا لي فلوسي|ابي فلوسي|بغيت فلوسي|ابغى فلوسي|عايز فلوسي|عاوزه فلوسي|ارجع حقي)(?: |$)/u,
      language: /\p{Script=Arabic}/u,
    },
    en: {
      order: /\b(?:my order|the order|order status|delivery|courier|driver|rider|package)\b/u,
      track: /\b(?:where|when|status|track|tracking|location|late|delayed|on the way|not arrived|not delivered)\b/u,
      directTrack: /\b(?:track my order|order tracking)\b|^track$/u, list: /^(?:open |show )?(?:my )?orders$/u,
      item: /\b(?:item|product|bag|box|bottle|arrived|delivered)\b/u,
      missing: /\b(?:missing|left out|short an item|did not receive (?:an|one|the) item|didn t receive (?:an|one|the) item)\b/u,
      damaged: /\b(?:damaged|broken|crushed|spoiled|leaking|spilled|torn)\b/u,
      refund: /\b(?:refund|reimbursement|money back|reimburse)\b/u, language: /\b(?:hello|help|hi|where|what|why|how|please|thanks)\b/u,
    },
    fr: {
      order: /\b(?:commande|livraison|livreur|colis)\b/u,
      track: /\b(?:ou|quand|suivi|suivre|statut|retard|pas recue|pas arrive)\b/u,
      list: /^(?:(?:voir|ouvre|montre) )?mes commandes$/u,
      item: /\b(?:article|produit|arrive|livre|carton|boite)\b/u,
      missing: /\b(?:manqu(?:e|ant|ante|ants|antes)|oublie|incomplete|non livre)\b/u,
      damaged: /\b(?:abime(?:e|es|s)?|endommage(?:e|es|s)?|casse(?:e|es|s)?|ecrase|renverse|dechire)\b/u,
      refund: /\b(?:remboursement|rembourser|rembourse)\b/u, language: /\b(?:bonjour|salut|pourquoi|comment|merci|quelle|quel)\b/u,
    },
    es: {
      order: /\b(?:pedido|envio|entrega|repartidor|paquete)\b/u,
      track: /\b(?:donde|cuando|seguimiento|rastrear|rastreo|estado|retraso|no llega)\b/u,
      list: /^(?:(?:abrir|ver|muestra) )?mis pedidos$/u,
      item: /\b(?:articulo|producto|llego|recibi|caja)\b/u,
      missing: /\b(?:falt(?:a|an|ante|antes)|no recibi (?:un|el) (?:producto|articulo)|incompleto)\b/u,
      damaged: /\b(?:danad[oa]s?|rot[oa]s?|aplastad[oa]s?|derramad[oa]s?|estropead[oa]s?)\b/u,
      refund: /\b(?:reembolso|devolucion|reembolsar|devuelvan mi dinero)\b/u, language: /\b(?:hola|gracias|donde|cuando|porque|cual|quisiera)\b/u,
    },
    de: {
      order: /\b(?:bestellung|lieferung|kurier|paket|sendung|fahrer)\b/u,
      track: /\b(?:wo|wann|sendungsverfolgung|verfolgen|status|verspatet|nicht angekommen)\b/u,
      list: /^(?:zeige |offne )?meine bestellungen(?: offnen)?$/u,
      item: /\b(?:artikel|produkt|angekommen|erhalten|schachtel)\b/u,
      missing: /\b(?:fehlt|fehlen|fehlender|fehlendes|fehlende|unvollstandig)\b/u,
      damaged: /\b(?:beschadigt(?:e|er|es)?|kaputt|zerbrochen|ausgelaufen|zerdruckt)\b/u,
      refund: /\b(?:ruckerstattung|erstattung|geld zuruck|erstatten)\b/u, language: /\b(?:hallo|danke|warum|wie|wieso|welche|bitte)\b/u,
    },
    hi: {
      order: /ऑर्डर|आर्डर|डिलीवरी|डिलीवर|कूरियर|पार्सल/u,
      track: /कहाँ|कहां|कहा|कब|ट्रैक|स्थिति|देर|नहीं आया/u,
      list: /^मेरे ऑर्डर(?: दिखाओ| देखें)?$/u,
      item: /सामान|आइटम|मिला|डिब्बा/u,
      missing: /गायब|कम मिला|सामान नहीं मिला|आइटम नहीं मिला|अधूरा/u,
      damaged: /खराब|क्षतिग्रस्त|टूटा|टूटी|फटा|गिर गया/u,
      refund: /रिफंड|पैसे वापस|धनवापसी/u, language: /\p{Script=Devanagari}/u,
    },
    ur: {
      order: /آرڈر|ارڈر|پارسل|ڈلیوری|ڈیلیوری|ڈلیور|ڈرائیور/u,
      track: /کہاں|کب|ٹریک|حالت|تاخیر|نہیں آیا/u,
      list: /^میرے آرڈرز?(?: دکھائیں| دیکھیں)?$/u,
      item: /سامان|چیز|ملا|ملی|ڈبہ/u,
      missing: /غائب|سامان کم|چیز نہیں ملی|ادھورا/u,
      damaged: /خراب|ٹوٹا|ٹوٹی|نقصان|پھٹا|بکھرا/u,
      refund: /رقم واپس|پیسے واپس|ریفنڈ/u, language: /[ٹڈڑںھۓیےہ]/u,
    },
  };

  function response(text, memory, action, suggestions) {
    return { text, memory, ...(action ? { action } : {}), ...(suggestions ? { suggestions } : {}) };
  }

  function messageWithLocale(locale, text, memory, action, actionLabel, suggestions) {
    return { ...response(text, memory, action, suggestions), locale, ...(actionLabel ? { actionLabel } : {}) };
  }

  function serviceRequest(input, text, preferredLocale, pending) {
    // The storefront normalizer removes diacritics. Hindi needs its vowel marks to match phrases.
    const original = String(input ?? '').slice(0, maxInput).normalize('NFKC').toLowerCase();
    const scriptText = original.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
    const codeMatch = text.match(orderCodePattern);
    const code = codeMatch ? `BN-${codeMatch[1].toUpperCase()}` : undefined;
    let detected;
    let intent;
    for (const [key, patterns] of Object.entries(servicePatterns)) {
      const phrase = key === 'hi' || key === 'ur' ? scriptText : text;
      const namesOrder = patterns.order.test(phrase);
      const refund = patterns.refund.test(phrase);
      const damaged = patterns.damaged.test(phrase);
      const missing = patterns.missing.test(phrase);
      const relevant = namesOrder || patterns.item.test(phrase) || refund || Boolean(pending) || Boolean(code);
      if ((damaged || missing) && relevant) {
        intent = { kind: 'support', reason: damaged && missing ? undefined : damaged ? 'damaged' : 'missing' };
      } else if (refund) {
        intent = { kind: 'support' };
      } else if (patterns.list.test(phrase)) {
        intent = { kind: 'orders' };
      } else if ((namesOrder && patterns.track.test(phrase)) || patterns.directTrack?.test(phrase)) {
        intent = { kind: 'track' };
      }
      if (intent) {
        detected = key;
        break;
      }
    }
    if (!detected) {
      detected = ['hi', 'ur', 'fr', 'es', 'de', 'en', 'ar'].find((key) => servicePatterns[key].language.test(key === 'hi' || key === 'ur' ? scriptText : text));
    }
    const language = languages.select(preferredLocale) ?? languages.select(detected) ?? languages.select('ar');
    return { language, code, ...(intent ?? (code ? { kind: 'track' } : {})) };
  }

  function productNames(products) {
    return products.map(({ name }) => name).join('، ');
  }

  function productIds(products) {
    return products.map(({ id }) => id);
  }

  function lookup(ids) {
    return (ids ?? []).map(logic.getProduct).filter(Boolean);
  }

  function cleanQuery(text) {
    return text
      .trim()
      .replace(/^(?:(?:طب|طيب|انا|ممكن|لو سمحت|من فضلك|وريني|اعرض لي|اعرض|ابحث عن|ابحثلي عن|ابحث|دورلي علي|دور علي|دور|عايز|عاوزه|عايزه|عاوز|هات|فيه عندك|عندكم|عندك|ايه فيه من|ايه|هل فيه|هل|browse|show me|find)(?: |$))+/u, '')
      .replace(/ (?:لو سمحت|من فضلك|من عندكم|عندك|عندكم|please)$/u, '')
      .trim();
  }

  function candidates(query) {
    if (!query) return [];
    const exact = catalog.products.filter(({ id, name }) => logic.normalize(id) === query || logic.normalize(name) === query);
    if (exact.length) return exact;
    const results = logic.search(query, { productOnly: true });
    const withoutArticle = query.replace(/^ال(?=\p{L}{3})/u, '');
    return results.length || withoutArticle === query ? results : logic.search(withoutArticle, { productOnly: true });
  }

  function productKey(name) {
    return logic.normalize(name).split(' ').map((word) => word.length > 4 ? word.replace(/^ال/u, '') : word).join(' ');
  }

  function demoOffer(product) {
    const store = logic.getStore(product.storeId);
    return {
      productId: product.id,
      productName: product.name,
      storeName: store.name,
      area: storeAreas[store.zone] ?? '',
      priceEgp: product.price,
      availability: product.availability ?? 'unknown',
      source: 'demo',
    };
  }

  function scopedQuery(text, inferArea = false) {
    const clean = ` ${text} `;
    const stores = catalog.stores.map(({ name }) => logic.normalize(name)).sort((a, b) => b.length - a.length);
    const storeName = stores.find((name) => clean.includes(` ${name} `));
    const areas = Object.values(storeAreas).map((name) => logic.normalize(name.split('،')[0]));
    let area = areas.find((name) => clean.includes(` ${name} `) || clean.includes(` ب${name} `));
    let query = clean;
    for (const part of [storeName, area].filter(Boolean)) query = query.replace(` ${part} `, ' ');
    if (area) query = query.replace(` ب${area} `, ' ');
    if (!area && !storeName && inferArea) {
      const place = query.trim().match(/(?:^| )(?:و?في(?: منطقه| حي)?) ([\p{L}][\p{L} ]{2,40})$/u);
      if (place) {
        area = place[1];
        query = query.trim().slice(0, place.index);
      }
    }
    query = query.trim().replace(/^(?:في|من|عند|وفي)(?: |$)/u, '').replace(/(?:^| )(?:في|من|عند)$/u, '');
    return { query: cleanQuery(query), area, storeName };
  }

  function offersInScope(offers, { area, storeName }) {
    return offers.filter((offer) =>
      (!area || ` ${logic.normalize(offer.area)} `.includes(` ${area} `)) &&
      (!storeName || logic.normalize(offer.storeName) === storeName));
  }

  function offerLookup(text, memory) {
    const comparing = comparePattern.test(text);
    const hasOfferQuestion = comparing || wherePattern.test(text) || pricePattern.test(text);
    const previous = memory.lastOffer;
    const stripped = text.replace(lookupWords, ' ').replace(/ +/g, ' ').trim();
    const scope = scopedQuery(stripped, hasOfferQuestion || Boolean(previous));
    const scopeFollowup = !scope.query && (scope.area || scope.storeName);
    if (!hasOfferQuestion && !(scopeFollowup && previous)) return null;
    let query = scope.query;
    if (comparing && /^(?:واحد|حاجه|اختيار|منتج|سعر)$/u.test(query)) query = '';
    const index = choiceIndex(query);
    if (index !== undefined) {
      const offer = previous?.offers[index];
      return { comparing, query: offer?.productName, area: scope.area, storeName: offer?.storeName ? logic.normalize(offer.storeName) : scope.storeName };
    }
    if (!query || productReference.test(query)) {
      query = previous?.query || (comparing ? logic.getCategory(previous?.category)?.name : undefined);
      if (!scope.area && !scope.storeName) {
        scope.area = previous?.area;
        scope.storeName = previous?.storeName;
      }
    }
    return { ...scope, comparing, query };
  }

  function liveOffers(lookup) {
    if (lookup?.available !== true || !Array.isArray(lookup.offers)) return [];
    return lookup.offers.flatMap((offer) => {
      if (!offer || typeof offer.productName !== 'string' || !offer.productName.trim() ||
          typeof offer.storeName !== 'string' || !offer.storeName.trim()) return [];
      const priceEgp = Number.isFinite(offer.priceEgp) && offer.priceEgp >= 0 ? offer.priceEgp : null;
      const availability = ['in_stock', 'out_of_stock', 'unknown'].includes(offer.availability) ? offer.availability : 'unknown';
      return [{
        productName: offer.productName.trim().slice(0, 160),
        storeName: offer.storeName.trim().slice(0, 120),
        area: typeof offer.area === 'string' ? offer.area.trim().slice(0, 120) : '',
        priceEgp,
        availability,
        source: 'live',
        sourceName: typeof lookup.source === 'string' ? lookup.source.slice(0, 120) : undefined,
        updatedAt: typeof offer.updatedAt === 'string' && Number.isFinite(Date.parse(offer.updatedAt)) ? offer.updatedAt : undefined,
        url: typeof offer.url === 'string' && /^https:\/\//i.test(offer.url) ? offer.url : undefined,
      }];
    });
  }

  function offerSummary(offer) {
    const price = offer.priceEgp === null ? 'السعر مش منشور' : logic.formatMoney(offer.priceEgp);
    const place = offer.area ? `، ${offer.area}` : '';
    const availability = { in_stock: 'متوفر', out_of_stock: 'نفد', unknown: 'التوفر غير مؤكد' }[offer.availability];
    const freshness = offer.updatedAt ? `، آخر تحديث ${updatedDate.format(new Date(offer.updatedAt))}` : '';
    return `${offer.productName} من ${offer.storeName}${place}، ${price}، ${availability}${freshness}`;
  }

  function withOffers(heading, offers, criteria, memory, action) {
    const best = criteria.comparing && offers.filter(({ priceEgp, availability }) => priceEgp !== null && availability === 'in_stock')
      .sort((first, second) => first.priceEgp - second.priceEgp)[0];
    const ordered = best ? [best, ...offers.filter((offer) => offer !== best)] : offers;
    const visible = ordered.slice(0, maxOffers);
    const countShown = visible.length;
    const more = offers.length > countShown ? ' فيه كمان نتائج من نفس البحث.' : '';
    const comparison = criteria.comparing ? best ? ' أقل سعر متوفر في النتائج ظاهر أولًا.' : ' مفيش عرض بسعر وتوفر مؤكدين للمقارنة.' : '';
    const intro = `${heading}${comparison}`;
    const text = `${intro} ${visible.map(offerSummary).join('. ')}.${more}`;
    const lastOffer = { query: criteria.query, category: criteria.category, area: criteria.area, storeName: criteria.storeName, offers: visible };
    const lastProductIds = visible.map(({ productId }) => productId).filter(Boolean);
    return { ...response(text, { ...memory, lastOffer, lastProductIds }, action), heading: intro, offers: visible };
  }

  function normalizeInput(input) {
    return logic.normalize(String(input ?? '').slice(0, maxInput)).replace(/^يا بنانا (?=.)/u, '');
  }

  function nutritionLookup(text) {
    const asksAboutValues = /(?:^| )(?:كام|كم|السعرات|سعرات|سعره|دهون|كربوهيدرات|التغذيه|القيم الغذائيه)(?: |$)/u.test(text);
    return nutritionPattern.test(text) && asksAboutValues && !caloriePattern.test(text) && !lightPattern.test(text);
  }

  function categoryFor(query) {
    return categoryAliases.get(query) ?? categoryAliases.get(query.replace(/^ال/u, ''));
  }

  function vendorQuery(input, memory = {}) {
    const original = String(input ?? '');
    const text = normalizeInput(original);
    if (!text || allergyPattern.test(text) || medicinePattern.test(text) || nutritionLookup(text) ||
        addPattern.test(text) || addWithCartPattern.test(text) || serviceRequest(input, text, undefined, memory.supportPending).kind ||
        caloriePattern.test(text) || lightPattern.test(text) || generalQuestionPattern.test(text) ||
        original.includes('@') || /\b\d{7,}\b/u.test(text) || /(?:^| )(?:السله|سلتي|الدفع|التوصيل|موقعي|الموقع|عنواني|حسابي|الاعدادات|كلمه السر|رقم تليفون|الجو|الطقس)(?: |$)/u.test(text)) return null;
    const lookup = offerLookup(text, memory);
    const query = lookup ? lookup.query : cleanQuery(text);
    if (!query || categoryFor(query) || /^(?:كل المنتجات|الكتالوج|كل الاصناف|الكل|الفئات)$/u.test(query)) return null;
    const shoppingRequest = shoppingPattern.test(text) || pricePattern.test(text) || comparePattern.test(text);
    if (!shoppingRequest && !candidates(query).length && !(lookup && memory.lastOffer?.query === query)) return null;
    return { query, ...(lookup?.area ? { area: lookup.area } : {}), ...(lookup?.storeName ? { storeName: lookup.storeName } : {}) };
  }

  function localOffers(criteria, products) {
    return offersInScope(products.map(demoOffer), criteria);
  }

  function matchingLiveOffers(criteria, lookup) {
    const offers = offersInScope(liveOffers(lookup), criteria);
    const exact = offers.filter(({ productName }) => productKey(productName) === productKey(criteria.query));
    return exact.length ? exact : offers;
  }

  function offerReply(criteria, context, memory) {
    const { query, area, storeName } = criteria;
    if (!query) {
      const previous = memory.lastOffer?.offers ?? [];
      if (previous.length) {
        return response(`تقصد أنهي منتج؟ ${previous.map(({ productName }) => productName).join('، ')}.`, memory, null,
          previous.map(({ productName }) => `سعر ${productName}`));
      }
      return response('قول لي اسم المنتج اللي عايز تعرف سعره أو مكانه.', memory, null, defaultSuggestions);
    }

    const fromMerchant = matchingLiveOffers(criteria, context.liveLookup);
    if (fromMerchant.length) {
      return withOffers('العروض حسب آخر بيانات المتاجر.', fromMerchant, criteria, memory);
    }

    const category = categoryFor(query);
    const found = category ? logic.search('', { category }) : candidates(productKey(query));
    const matches = localOffers(criteria, found);
    const noLiveMatch = context.liveLookup?.available === true ? 'مصدر المتاجر المتصل ما رجّعش عرض مطابق. ' : '';
    const demo = `${noLiveMatch}الأسعار والتوفر التاليين من الكتالوج التجريبي.`;
    const action = !area && !storeName ? { type: 'search', query: category ? '' : query, category: category ?? 'all', maxKcal: null } : undefined;
    if (matches.length) return withOffers(demo, matches, criteria, memory, action);

    if (found.length) {
      const heading = `${noLiveMatch}ملقتش المنتج في المكان اللي طلبته. فيه أمثلة في أماكن تانية في الكتالوج التجريبي.`;
      return withOffers(heading, localOffers({}, found), { ...criteria, comparing: false }, memory);
    }
    const [type, ...qualifiers] = productKey(query).split(' ');
    const alternatives = qualifiers.length ? localOffers(criteria, candidates(type)) : [];
    if (alternatives.length && alternatives.length < catalog.products.length) {
      const heading = `${noLiveMatch}ملقتش المنتج بالوصف ده. دي بدائل قريبة من الكتالوج التجريبي.`;
      return withOffers(heading, alternatives, { ...criteria, comparing: false }, memory);
    }
    return response(`${noLiveMatch}ملقتش «${query}» في الكتالوج التجريبي. جرّب اسم المنتج على العبوة أو اسم أبسط.`, { ...memory, lastOffer: undefined, lastProductIds: [] }, null, ['كل المنتجات']);
  }

  function choiceIndex(text) {
    return Object.hasOwn(choiceWords, text) ? choiceWords[text] : /^[1-6]$/.test(text) ? Number(text) - 1 : undefined;
  }

  function pick(text, products) {
    const index = choiceIndex(text);
    if (index !== undefined) return products[index];
    const scope = scopedQuery(text);
    const found = scope.query ? candidates(scope.query) : products;
    const matches = localOffers(scope, found.filter(({ id }) => products.some((product) => product.id === id)));
    return matches.length === 1 ? logic.getProduct(matches[0].productId) : undefined;
  }

  function askToConfirm(product, quantity, memory) {
    if (product.availability !== 'in_stock') return response(`${product.name} مش متاح للإضافة في الكتالوج التجريبي.`, memory);
    const pending = { kind: 'confirm', productId: product.id, quantity };
    const price = logic.formatMoney(quantity * product.price);
    return response(`أضيف ${number.format(quantity)} × ${product.name} من ${logic.getStore(product.storeId).name} للسلة؟ السعر التجريبي ${price}.`, { ...memory, pending }, null, ['أيوه، ضيفه', 'إلغاء']);
  }

  function addOptions(products) {
    return products.map((product) => `${product.name} من ${logic.getStore(product.storeId).name}`);
  }

  function followPending(text, previous, memory) {
    if (!previous) return undefined;
    if (cancellations.has(text) || /^(?:متضيفش|ماتضيفش|ما تضيفش|ما تضفش|مش عايز|لا تضيف)/u.test(text)) {
      return response('تمام، الإضافة اتلغت.', memory);
    }
    if (previous.kind === 'confirm' && affirmations.has(text)) {
      const product = logic.getProduct(previous.productId);
      const quantity = previous.quantity;
      if (product?.availability === 'in_stock' && validQuantity(quantity)) {
        return response(`اتأكدت إضافة ${number.format(quantity)} × ${product.name} للسلة.`, memory, { type: 'add', productId: product.id, quantity });
      }
    }
    if (previous.kind === 'choose' && validQuantity(previous.quantity)) {
      const products = lookup(previous.productIds);
      const product = pick(cleanQuery(text), products);
      if (product) return askToConfirm(product, previous.quantity, memory);
      if (affirmations.has(text)) {
        return response(`تقصد أنهي واحد؟ ${addOptions(products).join('، ')}.`, { ...memory, pending: previous }, null, [...addOptions(products), 'إلغاء']);
      }
    }
    return undefined;
  }

  function validQuantity(quantity) {
    return Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99;
  }

  function requestAdd(text, command, memory) {
    const phrase = (command?.[1] ?? text.replace(addPattern, ' ')).trim()
      .replace(/ (?:في السله|للسله|السله)(?: بتاعتي)?$/u, '')
      .replace(/^للسله /u, '');
    const [first, ...rest] = cleanQuery(phrase).split(' ');
    const quantity = quantityWords[first] ?? (/^\d+$/.test(first) ? Number(first) : undefined);
    const searchText = (quantity === undefined ? [first, ...rest] : rest).join(' ').trim();
    if (quantity !== undefined && !validQuantity(quantity)) {
      return response('قول لي كمية صحيحة من ١ إلى ٩٩ للإضافة.', memory);
    }
    const prior = lookup(memory.lastProductIds);
    const index = choiceIndex(searchText);
    const isReference = /^(?:ده|دي|دول|هذا|هذه|it)$/u.test(searchText) || /^(?:ضيفه|ضيفها)(?: |$)/u.test(text);
    const scope = scopedQuery(searchText);
    const scopedMatches = localOffers(scope, candidates(scope.query)).map(({ productId }) => logic.getProduct(productId));
    const matches = index !== undefined ? prior.slice(index, index + 1) : isReference ? prior : scopedMatches;
    if (matches.length === 1) return askToConfirm(matches[0], quantity ?? 1, memory);
    if (matches.length > 1) {
      const options = matches.slice(0, maxOptions);
      const pending = { kind: 'choose', productIds: productIds(options), quantity: quantity ?? 1 };
      const labels = addOptions(options);
      return response(`تقصد أنهي منتج؟ ${labels.join('، ')}.`, { ...memory, pending }, null, [...labels, 'إلغاء']);
    }
    return response('قول لي اسم المنتج اللي عايز تضيفه. مثلًا «ضيف ساندوتش فلافل».', memory);
  }

  function cartReply(context, memory, deliveryQuestion) {
    const { count, total, separateFee, bundleFee, bundleEligible, bundleReason } = logic.quote(context.cart, context.deliveryMode);
    if (!count) return response('السلة لسه فاضية. ممكن تدور على منتج باسمه وتضيفه.', memory, { type: 'open', panel: 'cart' });
    const summary = `فيه ${number.format(count)} قطعة في السلة، والإجمالي التجريبي ${logic.formatMoney(total)}.`;
    const delivery = bundleEligible
      ? `التوصيل المجمّع ${logic.formatMoney(bundleFee)} والمنفصل ${logic.formatMoney(separateFee)}.`
      : `${bundleReason} رسوم التوصيل المنفصل ${logic.formatMoney(separateFee)}.`;
    return response(deliveryQuestion ? `${summary} ${delivery}` : summary, memory, { type: 'open', panel: 'cart' });
  }

  function orderReply(context, memory, service, pending) {
    const { language: { key, locale, messages }, kind, reason } = service;
    const list = { type: 'open', panel: 'orders' };
    const saved = Array.isArray(context.orders) ? context.orders : [context.order];
    const orders = saved.filter((order) => savedOrderCode.test(order?.id ?? '') && Number.isInteger(order.stage) && order.stage >= 0 && order.stage <= 3)
      .sort((first, second) => (second.createdAt ?? 0) - (first.createdAt ?? 0));
    const code = service.code ?? (kind === 'support' ? pending?.orderId : undefined);
    if (!orders.length && !code) return messageWithLocale(locale, messages.noOrder, memory, list, messages.ordersLabel);
    if (kind === 'orders') return messageWithLocale(locale, `${messages.ordersLabel}.`, memory, list, messages.ordersLabel);
    const explicit = code ? orders.find(({ id }) => id === code) : undefined;
    if (code && !explicit) return messageWithLocale(locale, messages.unknownOrder, memory, list, messages.ordersLabel);

    if (kind === 'support') {
      const order = explicit ?? orders.find(({ stage }) => stage === 3) ?? orders[0];
      if (!reason) {
        return messageWithLocale(locale, messages.chooseReason, { ...memory, supportPending: { orderId: order.id } }, null, null,
          [messages.missingOption, messages.damagedOption]);
      }
      const action = { type: 'support', orderId: order.id, reason };
      return messageWithLocale(locale, messages[reason](order.id), memory, action, messages.supportLabel);
    }

    const order = explicit ?? orders.find(({ stage }) => stage < 3);
    if (!order) return messageWithLocale(locale, messages.noActive, memory, list, messages.ordersLabel);
    const stage = key === 'ar' && order.liveStatus ? order.liveStatus : messages.stages[order.stage];
    const describe = order.stage === 3 ? messages.delivered : order.liveStatus ? messages.liveTrack : messages.localTrack;
    return messageWithLocale(locale, describe(order.id, stage), memory, { type: 'track', orderId: order.id }, messages.trackLabel);
  }

  function detailQuery(text) {
    return cleanQuery(text
      .replace(/(?:^| )(?:بكام|بكم|السعر|سعر|اسعار|تكلفه|price|كام|كم|فيه|فيه كام|في|السعرات الحراريه|السعرات|سعرات|سعره|كالوري|كربوهيدرات|دهون|البروتين|بروتين|القيم الغذائيه|التغذيه)(?= |$)/gu, ' ')
      .replace(/ +/g, ' ').trim());
  }

  function details(text, memory, nutritionQuestion) {
    const detail = detailQuery(text);
    const query = /^(?:هو|هي|ده|دي|دول|هذا|هذه|it)$/u.test(detail) ? '' : detail;
    const previous = lookup(memory.lastProductIds);
    const product = pick(query, previous);
    const namedProduct = query && choiceIndex(query) === undefined;
    const matches = product ? [product] : namedProduct ? candidates(query) : query ? [] : previous;
    if (matches.length !== 1) {
      if (!matches.length) return response('قول لي اسم المنتج عشان أراجع بياناته في الكتالوج.', memory);
      const options = matches.slice(0, maxOptions);
      const topic = nutritionQuestion ? 'سعرات' : 'سعر';
      return response(`تقصد أنهي منتج؟ ${productNames(options)}.`, { ...memory, lastProductIds: productIds(options) }, null, options.map(({ name }) => `${topic} ${name}`));
    }

    const [selected] = matches;
    const nextMemory = { ...memory, lastProductIds: [selected.id] };
    if (!nutritionQuestion) return response(`سعر ${selected.name} في الكتالوج ${logic.formatMoney(selected.price)}.`, nextMemory);
    const nutrition = selected.nutrition;
    if (!nutrition) return response(`السعرات والقيم الغذائية لـ${selected.name} لسه مش متاحة في الكتالوج.`, nextMemory);
    return response(`${selected.name} فيه تقريبًا ${number.format(nutrition.kcal)} سعرة للحصة (${nutrition.portion})، و${number.format(nutrition.protein)} جم بروتين، و${number.format(nutrition.carbs)} جم كربوهيدرات، و${number.format(nutrition.fat)} جم دهون. الأرقام تقديرية للعرض التجريبي.`, nextMemory);
  }

  function search(text, context, memory) {
    const calorieCheck = text.match(caloriePattern);
    const light = lightPattern.test(text);
    const maxKcal = calorieCheck ? Number(calorieCheck[1] ?? calorieCheck[2]) : light ? 550 : null;
    if (maxKcal !== null && (!Number.isSafeInteger(maxKcal) || maxKcal <= 0)) {
      return response('قول لي حد سعرات أكبر من صفر، مثل «وجبة تحت ٣٥٠ سعرة».', memory);
    }
    const queryText = cleanQuery(text.replace(caloriePattern, ' ').replace(lightPattern, ' ').replace(/ +/g, ' '));
    const query = maxKcal && /^(?:وجبه|وجبات|اكل|و|والوجبات|meal|meals|food)?$/u.test(queryText) ? '' : queryText;
    const category = categoryFor(query);
    const previous = memory.lastSearch ?? context;
    const keepPrevious = maxKcal !== null && !query && /^(?:و |وتحت|واقل|طيب |طب )/u.test(text);
    const criteria = {
      query: category ? '' : keepPrevious ? (previous.query ?? '') : query,
      category: category ?? (keepPrevious ? (previous.category ?? 'all') : 'all'),
      maxKcal,
    };
    const matches = logic.search(criteria.query, criteria);
    const nextMemory = { ...memory, lastSearch: criteria, lastProductIds: productIds(matches.slice(0, maxOptions)) };
    const action = { type: 'search', ...criteria };
    if (maxKcal && !caloriePresets.includes(maxKcal)) {
      action.query = `${criteria.query} تحت ${maxKcal} سعرة`.trim();
      action.maxKcal = null;
    }

    if (!maxKcal && category && matches.length) {
      return withOffers('الأسعار والتوفر التاليين من الكتالوج التجريبي.', localOffers({}, matches), criteria, nextMemory, action);
    }
    if (!maxKcal && criteria.query && vendorQuery(text, memory)) {
      return offerReply({ query: criteria.query, comparing: false }, context, nextMemory);
    }
    if (!matches.length) {
      if (maxKcal === null && /^(?:هل|ايه|ما|كم)(?: |$)/u.test(text)) return generalReply(nextMemory);
      const extra = maxKcal === null ? 'جرّب اسم أقصر أو افتح كل المنتجات.' : 'جرّب حد سعرات مختلف. الفلتر بيشمل المنتجات اللي لها بيانات تغذية تقديرية.';
      const reply = response(`ملقتش نتيجة مناسبة في الكتالوج. ${extra}`, { ...nextMemory, lastOffer: undefined }, null, ['كل المنتجات']);
      return maxKcal !== null ? reply : { ...reply, needsGeneral: true };
    }
    const options = matches.slice(0, maxOptions);
    const summary = options.map((product) => {
      const kcal = maxKcal && product.nutrition ? ` · ${number.format(product.nutrition.kcal)} سعرة تقريبًا` : '';
      return `${product.name} (${logic.formatMoney(product.price)}${kcal})`;
    }).join('، ');
    const suffix = matches.length > options.length ? ' وفيه كمان نتائج في الكتالوج.' : '.';
    return response(`لقيت ${summary}${suffix}`, nextMemory, action);
  }

  function generalReply(memory, language = languages.select('ar')) {
    return { ...messageWithLocale(language.locale, language.messages.general, memory), needsGeneral: true };
  }

  function respond(input, context = {}, memory = {}) {
    const text = normalizeInput(input);
    const { pending, supportPending, ...cleanMemory } = memory;
    const service = serviceRequest(input, text, context.locale, supportPending);
    if (!text) return response('اكتب أو قول لي بتدور على إيه.', memory, null, defaultSuggestions);
    const follow = followPending(text, pending, cleanMemory);
    if (follow) return follow;
    const localGreeting = /^(?:नमस्ते|नमस्कार|سلام|السلام علیکم)[।!. ]*$/u.test(String(input ?? '').normalize('NFKC').trim());
    if (localGreeting || /^(?:اهلا|اهلين|هاي|السلام عليكم|ازيك|اسمك ايه|انت مين|ايه اللي تقدر تعمله|بتعمل ايه|مساعده|hello|hi|help|bonjour|salut|hola|hallo)(?: يا بنانا| بنانا| banana)?$/u.test(text)) {
      const { locale, key, messages } = service.language;
      return messageWithLocale(locale, messages.greeting, cleanMemory, null, null, key === 'ar' ? defaultSuggestions : [messages.ordersLabel, messages.missingOption, messages.damagedOption]);
    }
    if (allergyPattern.test(text)) {
      return response('الكتالوج التجريبي ما فيهوش بيانات مؤكدة عن مسببات الحساسية. اتأكد من المكونات ومسببات الحساسية مع المتجر قبل الطلب.', cleanMemory);
    }
    if (medicinePattern.test(text)) {
      return response('لو محتاج علاج أو جرعة، اسأل صيدلي أو طبيب. تقدر تتصفح مستلزمات العناية المتاحة في قسم الصيدليات.', cleanMemory, null, ['وريني الصيدليات']);
    }
    if (service.kind) return orderReply(context, cleanMemory, service, supportPending);
    if (/^(?:لا |ما |مش عايز |متضيفش|ماتضيفش)/u.test(text) && (addPattern.test(text) || /ضيفش|ضفش/u.test(text))) {
      return response('تمام.', cleanMemory);
    }
    const addWithCart = text.match(addWithCartPattern);
    if (addPattern.test(text) || addWithCart) return requestAdd(text, addWithCart, cleanMemory);

    if (/(?:^| )(?:لوحه العميل|لوحه التحكم|حسابي|ملفي|الملف الشخصي|الاعدادات|اعدادات|profile|settings)(?: |$)/u.test(text)) {
      return response('تقدر تراجع حسابك من لوحة العميل.', cleanMemory, { type: 'open', panel: 'profile' });
    }
    if (/(?:^| )(?:موقعي|الموقع|عنواني|عنوان التوصيل|مكاني|مكان التوصيل|gps|location)(?: |$)/u.test(text)) {
      return response('تقدر تحدد عنوان التوصيل أو تختار مشاركة موقع جهازك من شاشة العنوان.', cleanMemory, { type: 'open', panel: 'location' });
    }
    const deliveryQuestion = /(?:^| )(?:مجمع|المجمع|الدمج|رسوم التوصيل|سعر التوصيل|التوصيل بكام|توصيل واحد)(?: |$)/u.test(text);
    if (deliveryQuestion || /(?:^| )(?:السله|سلتي|اجمالي الطلب|الاجمالي|cart)(?: |$)/u.test(text)) return cartReply(context, cleanMemory, deliveryQuestion);
    if (/(?:^| )(?:ادفع|الدفع|تاكيد الطلب|checkout|payment)(?: |$)/u.test(text)) {
      return response('تقدر تراجع السلة وتأكد طلب تجريبي. الدفع والتوصيل في النسخة دي محاكاة.', cleanMemory, { type: 'open', panel: 'cart' });
    }

    if (/^(?:وريني |اعرض )?(?:كل المنتجات|الكتالوج|كل الاصناف|الكل|الفئات)$/u.test(text)) {
      return response('تقدر تتصفح كل المنتجات في الكتالوج.', { ...cleanMemory, lastSearch: undefined, lastOffer: undefined, lastProductIds: [] }, { type: 'search', query: '', category: 'all', maxKcal: null });
    }
    if (nutritionLookup(text)) return details(text, cleanMemory, true);
    if (caloriePattern.test(text) || lightPattern.test(text)) return search(text, context, cleanMemory);
    const lookup = offerLookup(text, cleanMemory);
    if (lookup && !generalQuestionPattern.test(text)) {
      const result = offerReply(lookup, context, cleanMemory);
      const isGeneral = lookup.query && !result.offers && !vendorQuery(text, cleanMemory);
      if (!isGeneral) return result;
      return service.language.key === 'ar' ? { ...result, needsGeneral: true } : generalReply(result.memory, service.language);
    }
    if (generalQuestionPattern.test(text)) return generalReply(cleanMemory, service.language);
    const result = search(text, context, cleanMemory);
    return result.needsGeneral && service.language.key !== 'ar' ? generalReply(result.memory, service.language) : result;
  }

  const assistant = { respond, vendorQuery };
  if (commonJS) module.exports = assistant;
  root.BananaAssistant = assistant;
})(typeof globalThis === 'object' ? globalThis : window);
