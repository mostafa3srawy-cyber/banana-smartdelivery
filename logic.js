(function (root) {
  'use strict';

  const catalog = typeof module === 'object' && module.exports
    ? require('./catalog.js')
    : root.BananaCatalog;
  const { categories, stores, products } = catalog;
  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  const storesById = new Map(stores.map((store) => [store.id, store]));
  const productsById = new Map(products.map((product) => [product.id, product]));

  const synonymGroups = [
    ['طعمية', 'طعميه', 'فلافل', 'falafel', 'taameya', 'tameya'],
    ['فراخ', 'فرخة', 'دجاج', 'تشيكن', 'chicken'],
    ['تونا', 'تونة', 'tuna'],
    ['باستا', 'مكرونة', 'معكرونة', 'مقارونة', 'pasta'],
    ['شاورما', 'shawarma', 'shawerma'],
    ['بطاطس', 'potato', 'potatoes'],
    ['بطاطا', 'batata'],
    ['سلطة', 'salad'],
    ['كوباية', 'كوب', 'cup'],
    ['عصير', 'juice'],
    ['برتقال', 'اورنج', 'orange'],
    ['لاتيه', 'لاتي', 'latte'],
    ['آيس', 'ايسد', 'مثلج', 'iced'],
    ['إسباني', 'سبانش', 'سبانيش', 'spanish'],
    ['براوني', 'براونيز', 'brownie', 'brownies'],
    ['شوكولاتة', 'شيكولاتة', 'شوكولاته', 'شكولاتة', 'chocolate'],
    ['موز', 'banana', 'bananas'],
    ['sunscreen', 'سنبلوك', 'صنبلوك', 'سانسكرين'],
    ['كمامة', 'كمامات', 'mask', 'masks'],
    ['شاش', 'gauze'],
    ['لصقة', 'لصقات', 'لاصق', 'bandage', 'bandages'],
    ['ترمومتر', 'ثيرمومتر', 'thermometer'],
    ['سوبرماركت', 'supermarket', 'grocery'],
    ['فاكهة', 'فواكه', 'fruit'],
    ['خضار', 'خضروات', 'vegetables'],
    ['تفاح', 'تفاحة', 'apple'],
    ['أحمر', 'أحمره', 'حمرا', 'حمراء', 'red'],
    ['أخضر', 'خضرا', 'خضراء', 'green'],
  ];

  const stopWords = new Set(
    'عايز عاوز عايزه عاوزه عايزة عاوزة عايزين محتاج محتاجه ممكن لو أريد ابحث دور لي ليا من في على عن مع فوق جنب أكل وجبة وجبه وجبات أطلب أديني اعرض هات حاجة حاجه حاجات شيء عندكم عندك يكون تكون فيها فيه عند يحتوي تحتوي بـ ب و أو اقل تحت أقل لحد حتى سعره سعرات سعرة حراريه حرارية كالوري كالوريز كيلو kcal calorie calories find show me i want would like a an the with under max less than food meal meals please for'.split(' ').map(normalize),
  );
  const lightTerms = new Set(['دايت', 'خفيف', 'خفيفة', 'لايت', 'قليل', 'قليلة', 'diet', 'light'].map(normalize));
  const proteinTerms = new Set(['بروتين', 'بروتيني', 'protein'].map(normalize));
  const caloriesPattern = /(?:<=?|≤|ب?اقل(?: من)?|تحت|لحد|حتي|حد اقصي|under|max(?:imum)?|less than|up to)\s*(\d+)\s*(?:سعرات?|سعره|كالوري(?:ز)?|kcal|calories?)?\b|\b(\d+)\s*(?:سعرات?|سعره|كالوري(?:ز)?|kcal|calories?)(?![\p{L}])/u;
  const aliases = new Map();
  for (const group of synonymGroups) {
    const terms = [...new Set(group.map(normalize))];
    for (const term of terms) aliases.set(term, terms);
  }

  const productIndex = products.map((product) => {
    const store = storesById.get(product.storeId);
    const storeCategory = getCategory(store.category);
    const productCategory = getProductCategory(product);
    return {
      product,
      storeCategoryId: storeCategory.id,
      productCategoryId: productCategory.id,
      name: tokenize(normalize(product.name)),
      tags: tokenize(normalize(product.tags.join(' '))),
      description: tokenize(normalize(product.description)),
      store: tokenize(normalize(store.name)),
      category: tokenize(normalize(`${productCategory.name} ${storeCategory.name}`)),
    };
  });
  const numberFormat = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });

  function normalize(value) {
    return String(value ?? '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\p{M}\u0640]/gu, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
      .replace(/[^\p{L}\p{N}<>≤=]+/gu, ' ')
      .replace(/(?:صن|سان)\s*(?:بلوك|سكرين)/g, 'sunscreen')
      .replace(/سوبر\s+ماركت/g, 'سوبرماركت')
      .trim();
  }

  function tokenize(value) {
    const tokens = value.match(/[\p{L}\p{N}]+/gu) ?? [];
    return tokens.map((token) => token.length > 4 && token.startsWith('ال') ? token.slice(2) : token);
  }

  function getCategory(id) {
    return categoriesById.get(id);
  }

  function getStore(id) {
    return storesById.get(id);
  }

  function getProduct(id) {
    return productsById.get(id);
  }

  function getProductCategory(product) {
    return getCategory(product?.category ?? getStore(product?.storeId)?.category);
  }

  function matchWeight(words, term, options, weight) {
    if (words.includes(term)) return weight;
    if (words.some((word) => options.includes(word))) return weight * 0.85;
    if (term.length >= 3 && words.some((word) => word.startsWith(term) && word.length - term.length <= 2)) {
      return weight * 0.5;
    }
    return 0;
  }

  function search(query, { category, maxKcal, productOnly = false } = {}) {
    const text = normalize(query);
    const calorieMatch = text.match(caloriesPattern);
    const calorieText = calorieMatch ? Number(calorieMatch[1] ?? calorieMatch[2]) : Infinity;
    const calorieFilter = maxKcal === undefined || maxKcal === null || maxKcal === '' ? Infinity : Number(maxKcal);
    const terms = tokenize(text.replace(caloriesPattern, ' '));
    const light = terms.some((term) => lightTerms.has(term));
    const protein = terms.some((term) => proteinTerms.has(term));
    const calorieLimit = Math.min(calorieText, calorieFilter, light && !calorieMatch ? 550 : Infinity);
    const keywords = [...new Set(terms.filter((term) => !stopWords.has(term) && !lightTerms.has(term) && !proteinTerms.has(term)))];
    const matches = [];

    for (const entry of productIndex) {
      const { product } = entry;
      if (category && category !== 'all' && entry.productCategoryId !== category && entry.storeCategoryId !== category) continue;
      if (calorieLimit !== Infinity && (!product.nutrition || !(product.nutrition.kcal <= calorieLimit))) continue;
      if (protein && (!product.nutrition || product.nutrition.protein < 15)) continue;

      let score = 0;
      for (const term of keywords) {
        const options = aliases.get(term) ?? [term];
        const termScore = Math.max(
          matchWeight(entry.name, term, options, 18),
          matchWeight(entry.tags, term, options, 11),
          productOnly ? 0 : matchWeight(entry.description, term, options, 6),
          productOnly ? 0 : matchWeight(entry.store, term, options, 5),
          productOnly ? 0 : matchWeight(entry.category, term, options, 4),
        );
        if (termScore === 0) {
          score = -1;
          break;
        }
        score += termScore;
      }
      if (score < 0) continue;
      if (protein) score += product.nutrition.protein / 10;
      matches.push({ product, score });
    }

    return matches.sort((first, second) => second.score - first.score).map(({ product }) => product);
  }

  function validQuantity(quantity) {
    const value = Number(quantity);
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }

  function sanitizeCart(cart) {
    const sanitized = {};
    for (const [productId, quantity] of Object.entries(cart ?? {})) {
      const valid = validQuantity(quantity);
      if (valid && productsById.has(productId)) sanitized[productId] = valid;
    }
    return sanitized;
  }

  function setQuantity(cart, productId, quantity) {
    const nextCart = sanitizeCart(cart);
    if (!productsById.has(productId)) return nextCart;
    const valid = validQuantity(quantity);
    if (valid) nextCart[productId] = valid;
    else delete nextCart[productId];
    return nextCart;
  }

  function addToCart(cart, productId, amount = 1) {
    if (!productsById.has(productId) || !Number.isSafeInteger(amount)) return sanitizeCart(cart);
    const quantity = validQuantity(cart?.[productId]) + amount;
    return Number.isSafeInteger(quantity) ? setQuantity(cart, productId, quantity) : sanitizeCart(cart);
  }

  function quote(cart, requestedMode = 'separate') {
    const byStore = new Map();
    let subtotal = 0;
    let count = 0;
    for (const [productId, quantity] of Object.entries(sanitizeCart(cart))) {
      const product = getProduct(productId);
      const store = getStore(product.storeId);
      const total = product.price * quantity;
      if (!byStore.has(store.id)) byStore.set(store.id, { store, items: [], subtotal: 0 });
      const group = byStore.get(store.id);
      group.items.push({ product, quantity, total });
      group.subtotal += total;
      subtotal += total;
      count += quantity;
    }

    const groups = [...byStore.values()];
    const storeCount = groups.length;
    let bundleReason = '';
    if (storeCount < 2 || storeCount > 3) {
      bundleReason = 'التوصيل المجمّع متاح لسلة من متجرين أو ثلاثة.';
    } else if (new Set(groups.map(({ store }) => store.zone)).size !== 1) {
      bundleReason = 'التوصيل المجمّع يتطلب متاجر في نفس المنطقة.';
    } else if (groups.some(({ store }) => store.hot)) {
      bundleReason = 'الوجبات الساخنة تحتاج توصيل منفصل.';
    } else if (groups.some(({ items }) => items.some(({ product }) => product.prescription))) {
      bundleReason = 'المنتجات الوصفية تحتاج توصيل منفصل.';
    }

    const bundleEligible = bundleReason === '';
    const separateFee = groups.reduce((total, { store }) => total + store.fee, 0);
    const bundleFee = bundleEligible ? 22 + 9 * (storeCount - 1) : null;
    const mode = bundleEligible && requestedMode === 'bundle' ? 'bundle' : 'separate';
    const deliveryFee = mode === 'bundle' ? bundleFee : separateFee;
    const serviceFee = count > 0 ? 5 : 0;
    return {
      groups,
      subtotal,
      count,
      bundleEligible,
      bundleReason,
      separateFee,
      bundleFee,
      mode,
      deliveryFee,
      serviceFee,
      total: subtotal + deliveryFee + serviceFee,
    };
  }

  function formatMoney(amount) {
    return `${numberFormat.format(amount)} ج.م`;
  }

  const logic = { normalize, getCategory, getStore, getProduct, getProductCategory, search, sanitizeCart, setQuantity, addToCart, quote, formatMoney };
  if (typeof module === 'object' && module.exports) module.exports = logic;
  root.BananaLogic = logic;
})(typeof globalThis === 'object' ? globalThis : window);
