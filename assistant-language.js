(function (root) {
  'use strict';

  const languages = {
    ar: { locale: 'ar-EG', messages: {
      stages: ['اتأكد', 'قيد التجهيز', 'في الطريق', 'اتسلّم'],
      noOrder: 'لسه مفيش طلبات محفوظة على الجهاز ده.',
      unknownOrder: 'رقم الطلب ده مش موجود في طلبات الجهاز.',
      noActive: 'مفيش طلب نشط دلوقتي. تقدر تراجع طلباتك السابقة.',
      localTrack: (id, stage) => `طلبك التجريبي ${id} ${stage}. افتح التتبع عشان تشوف آخر موقع شاركه المندوب لو متاح.`,
      liveTrack: (id, stage) => `آخر تحديث للطلب ${id} إنه ${stage}. افتح التتبع عشان تشوف آخر موقع شاركه المندوب لو متاح.`,
      delivered: (id, stage) => `الطلب ${id} ${stage}. تقدر تراجع تفاصيل التتبع.`,
      chooseReason: 'إيه المشكلة في الطلب؟ اختار منتج ناقص أو منتج تالف عشان تفتح طلب مراجعة.',
      missing: (id) => `افتح طلب مراجعة للطلب ${id} وحدد المنتج الناقص. الاسترداد يتوقف على قبول الطلب بعد المراجعة.`,
      damaged: (id) => `افتح طلب مراجعة للطلب ${id} وأرفق صورة واضحة للمنتج التالف قبل الإرسال. الاسترداد يتوقف على قبول الطلب بعد المراجعة.`,
      missingOption: 'فيه منتج ناقص', damagedOption: 'فيه منتج تالف',
      trackLabel: 'تتبع على الخريطة', supportLabel: 'افتح طلب المراجعة', ordersLabel: 'افتح طلباتي',
      general: 'السؤال ده محتاج مصدر معلومات عام. أقدر أجاوب محليًا عن المنتجات والمتاجر والطلبات في بنانا.',
      greeting: 'أنا بنانا. أقدر أساعدك تلاقي منتجات، تتابع طلبك، أو تطلب مراجعة لو فيه منتج ناقص أو تالف.'
    } },
    en: { locale: 'en-US', messages: {
      stages: ['confirmed', 'being prepared', 'on the way', 'delivered'],
      noOrder: 'There are no orders saved on this device yet.',
      unknownOrder: 'That order number does not appear in your saved orders.',
      noActive: 'You have no active orders. You can see your past orders in order history.',
      localTrack: (id, stage) => `Demo order ${id} is ${stage}. Open tracking to see the last location shared by the courier, if available.`,
      liveTrack: (id, stage) => `The latest status for order ${id} is ${stage}. Open tracking to see the last location shared by the courier, if available.`,
      delivered: (id, stage) => `Order ${id} has been ${stage}. You can review its tracking details.`,
      chooseReason: 'What happened with your order? Choose a missing or damaged item to start a review request.',
      missing: (id) => `Open a review request for order ${id} and identify the missing item. A refund requires approval after review.`,
      damaged: (id) => `Open a review request for order ${id} and attach a clear photo of the damaged item before sending it. A refund requires approval after review.`,
      missingOption: 'An item is missing', damagedOption: 'An item is damaged',
      trackLabel: 'Track on the map', supportLabel: 'Open a review request', ordersLabel: 'Open my orders',
      general: 'That question needs a general information source. I can answer questions about BANANA products, stores and orders locally.',
      greeting: 'I’m BANANA. I can help you find products, track an order or report a missing or damaged item.'
    } },
    fr: { locale: 'fr-FR', messages: {
      stages: ['confirmée', 'en préparation', 'en route', 'livrée'],
      noOrder: 'Aucune commande n’est encore enregistrée sur cet appareil.',
      unknownOrder: 'Ce numéro ne figure pas parmi vos commandes enregistrées.',
      noActive: 'Vous n’avez aucune commande en cours. Vous pouvez consulter vos commandes précédentes.',
      localTrack: (id, stage) => `La commande de démonstration ${id} est ${stage}. Ouvrez le suivi pour voir la dernière position partagée par le livreur, si elle est disponible.`,
      liveTrack: (id, stage) => `La commande ${id} est ${stage} d’après la dernière mise à jour. Ouvrez le suivi pour voir la dernière position partagée par le livreur, si elle est disponible.`,
      delivered: (id, stage) => `La commande ${id} est ${stage}. Vous pouvez consulter son suivi.`,
      chooseReason: 'Quel est le problème avec votre commande ? Choisissez un article manquant ou endommagé pour ouvrir une demande.',
      missing: (id) => `Ouvrez une demande pour la commande ${id} et précisez l’article manquant. Un remboursement nécessite une validation après examen.`,
      damaged: (id) => `Ouvrez une demande pour la commande ${id} et joignez une photo claire de l’article endommagé avant de l’envoyer. Un remboursement nécessite une validation après examen.`,
      missingOption: 'Un article est manquant', damagedOption: 'Un article est endommagé',
      trackLabel: 'Suivre sur la carte', supportLabel: 'Ouvrir une demande', ordersLabel: 'Voir mes commandes',
      general: 'Cette question nécessite une source d’informations générales. Ici, je peux répondre au sujet des produits, magasins et commandes BANANA.',
      greeting: 'Je suis BANANA. Je peux vous aider à trouver un produit, suivre une commande ou signaler un article manquant ou endommagé.'
    } },
    es: { locale: 'es-ES', messages: {
      stages: ['confirmado', 'en preparación', 'en camino', 'entregado'],
      noOrder: 'Todavía no hay pedidos guardados en este dispositivo.',
      unknownOrder: 'Ese número no aparece entre tus pedidos guardados.',
      noActive: 'No tienes pedidos activos. Puedes consultar tus pedidos anteriores.',
      localTrack: (id, stage) => `El pedido de demostración ${id} está ${stage}. Abre el seguimiento para ver la última ubicación compartida por el repartidor, si está disponible.`,
      liveTrack: (id, stage) => `El último estado del pedido ${id} es ${stage}. Abre el seguimiento para ver la última ubicación compartida por el repartidor, si está disponible.`,
      delivered: (id, stage) => `El pedido ${id} está ${stage}. Puedes consultar los detalles del seguimiento.`,
      chooseReason: '¿Qué pasó con tu pedido? Elige un artículo faltante o dañado para abrir una solicitud.',
      missing: (id) => `Abre una solicitud para el pedido ${id} e indica qué artículo falta. El reembolso está sujeto a revisión y aprobación.`,
      damaged: (id) => `Abre una solicitud para el pedido ${id} y adjunta una foto clara del artículo dañado antes de enviarla. El reembolso está sujeto a revisión y aprobación.`,
      missingOption: 'Falta un artículo', damagedOption: 'Un artículo está dañado',
      trackLabel: 'Seguir en el mapa', supportLabel: 'Abrir una solicitud', ordersLabel: 'Ver mis pedidos',
      general: 'Para esa pregunta hace falta una fuente de información general. Aquí puedo responder sobre productos, tiendas y pedidos de BANANA.',
      greeting: 'Soy BANANA. Puedo ayudarte a buscar un producto, seguir un pedido o informar de un artículo faltante o dañado.'
    } },
    de: { locale: 'de-DE', messages: {
      stages: ['bestätigt', 'in Vorbereitung', 'unterwegs', 'zugestellt'],
      noOrder: 'Auf diesem Gerät sind noch keine Bestellungen gespeichert.',
      unknownOrder: 'Diese Bestellnummer steht nicht in deinen gespeicherten Bestellungen.',
      noActive: 'Du hast keine laufenden Bestellungen. Du kannst deine früheren Bestellungen öffnen.',
      localTrack: (id, stage) => `Die Demo-Bestellung ${id} ist ${stage}. In der Sendungsverfolgung siehst du den zuletzt geteilten Standort des Kuriers, falls verfügbar.`,
      liveTrack: (id, stage) => `Laut letztem Stand ist Bestellung ${id} ${stage}. In der Sendungsverfolgung siehst du den zuletzt geteilten Standort des Kuriers, falls verfügbar.`,
      delivered: (id, stage) => `Bestellung ${id} ist ${stage}. Du kannst die Details der Sendungsverfolgung ansehen.`,
      chooseReason: 'Was ist mit deiner Bestellung passiert? Wähle einen fehlenden oder beschädigten Artikel, um eine Anfrage zu öffnen.',
      missing: (id) => `Öffne eine Anfrage für Bestellung ${id} und gib an, welcher Artikel fehlt. Eine Erstattung setzt eine Prüfung und Genehmigung voraus.`,
      damaged: (id) => `Öffne eine Anfrage für Bestellung ${id} und füge vor dem Absenden ein deutliches Foto des beschädigten Artikels hinzu. Eine Erstattung setzt eine Prüfung und Genehmigung voraus.`,
      missingOption: 'Ein Artikel fehlt', damagedOption: 'Ein Artikel ist beschädigt',
      trackLabel: 'Auf der Karte verfolgen', supportLabel: 'Anfrage öffnen', ordersLabel: 'Meine Bestellungen öffnen',
      general: 'Für diese Frage brauchst du eine allgemeine Informationsquelle. Hier kann ich zu Produkten, Geschäften und Bestellungen von BANANA helfen.',
      greeting: 'Ich bin BANANA. Ich kann dir bei der Produktsuche, bei der Sendungsverfolgung oder beim Melden eines fehlenden oder beschädigten Artikels helfen.'
    } },
    hi: { locale: 'hi-IN', messages: {
      stages: ['पुष्टि हो गई है', 'तैयार हो रहा है', 'रास्ते में है', 'डिलीवर हो गया है'],
      noOrder: 'इस डिवाइस पर अभी कोई ऑर्डर सेव नहीं है।',
      unknownOrder: 'यह नंबर आपके सेव किए गए ऑर्डरों में नहीं है।',
      noActive: 'अभी कोई ऑर्डर सक्रिय नहीं है। आप पुराने ऑर्डर देख सकते हैं।',
      localTrack: (id, stage) => `डेमो ऑर्डर ${id} की स्थिति — ${stage}। डिलीवरी पार्टनर की साझा की गई आखिरी लोकेशन, अगर उपलब्ध हो, ट्रैकिंग में देखें।`,
      liveTrack: (id, stage) => `ऑर्डर ${id} की ताज़ा स्थिति — ${stage}। डिलीवरी पार्टनर की साझा की गई आखिरी लोकेशन, अगर उपलब्ध हो, ट्रैकिंग में देखें।`,
      delivered: (id, stage) => `ऑर्डर ${id} ${stage}। आप ट्रैकिंग का विवरण देख सकते हैं।`,
      chooseReason: 'ऑर्डर में क्या समस्या है? जाँच के लिए कोई सामान गायब है या खराब है, यह चुनें।',
      missing: (id) => `ऑर्डर ${id} की जाँच के लिए अनुरोध खोलें और बताएं कि कौन-सा सामान गायब है। रिफंड के लिए जाँच और मंज़ूरी ज़रूरी है।`,
      damaged: (id) => `ऑर्डर ${id} की जाँच के लिए अनुरोध खोलें। भेजने से पहले खराब सामान की साफ़ फोटो लगाएँ। रिफंड के लिए जाँच और मंज़ूरी ज़रूरी है।`,
      missingOption: 'एक सामान गायब है', damagedOption: 'एक सामान खराब है',
      trackLabel: 'मैप पर ट्रैक करें', supportLabel: 'जाँच का अनुरोध खोलें', ordersLabel: 'मेरे ऑर्डर देखें',
      general: 'इस सवाल के लिए सामान्य जानकारी का स्रोत चाहिए। यहाँ मैं BANANA के सामान, दुकानों और ऑर्डरों के बारे में बता सकता हूँ।',
      greeting: 'मैं BANANA हूँ। सामान खोजने, ऑर्डर ट्रैक करने या गायब या खराब सामान की रिपोर्ट करने में मदद कर सकता हूँ।'
    } },
    ur: { locale: 'ur-PK', messages: {
      stages: ['تصدیق ہو گئی ہے', 'تیار ہو رہا ہے', 'راستے میں ہے', 'پہنچ گیا ہے'],
      noOrder: 'اس ڈیوائس پر ابھی کوئی آرڈر محفوظ نہیں ہے۔',
      unknownOrder: 'یہ نمبر آپ کے محفوظ آرڈرز میں موجود نہیں ہے۔',
      noActive: 'اس وقت کوئی آرڈر جاری نہیں ہے۔ آپ پچھلے آرڈرز دیکھ سکتے ہیں۔',
      localTrack: (id, stage) => `آزمائشی آرڈر ${id} کی حالت ${stage}۔ اگر ڈرائیور نے مقام شیئر کیا ہے تو آخری مقام ٹریکنگ میں دیکھ سکتے ہیں۔`,
      liveTrack: (id, stage) => `آرڈر ${id} کی تازہ حالت ${stage}۔ اگر ڈرائیور نے مقام شیئر کیا ہے تو آخری مقام ٹریکنگ میں دیکھ سکتے ہیں۔`,
      delivered: (id, stage) => `آرڈر ${id} ${stage}۔ آپ ٹریکنگ کی تفصیل دیکھ سکتے ہیں۔`,
      chooseReason: 'آرڈر میں کیا مسئلہ ہے؟ جانچ کی درخواست کے لیے بتائیں کہ کوئی چیز غائب ہے یا خراب ہے۔',
      missing: (id) => `آرڈر ${id} کی جانچ کی درخواست کھولیں اور بتائیں کہ کون سی چیز غائب ہے۔ رقم کی واپسی کے لیے جانچ اور منظوری ضروری ہے۔`,
      damaged: (id) => `آرڈر ${id} کی جانچ کی درخواست کھولیں۔ بھیجنے سے پہلے خراب چیز کی واضح تصویر لگائیں۔ رقم کی واپسی کے لیے جانچ اور منظوری ضروری ہے۔`,
      missingOption: 'ایک چیز غائب ہے', damagedOption: 'ایک چیز خراب ہے',
      trackLabel: 'نقشے پر ٹریک کریں', supportLabel: 'جانچ کی درخواست کھولیں', ordersLabel: 'میرے آرڈرز دیکھیں',
      general: 'اس سوال کے لیے عام معلومات کا ذریعہ چاہیے۔ یہاں میں BANANA کی مصنوعات، دکانوں اور آرڈرز کے بارے میں بتا سکتا ہوں۔',
      greeting: 'میں BANANA ہوں۔ میں کوئی چیز تلاش کرنے، آرڈر ٹریک کرنے یا غائب اور خراب چیز کی اطلاع دینے میں مدد کر سکتا ہوں۔'
    } }
  };

  function select(value) {
    if (typeof value !== 'string') return undefined;
    const key = value.toLowerCase().split('-')[0];
    if (!Object.hasOwn(languages, key)) return undefined;
    const entry = languages[key];
    const locale = /^[a-z]{2}-[a-z]{2}$/i.test(value) ? value : entry.locale;
    return { key, locale, messages: entry.messages };
  }

  const language = { select };
  if (typeof module === 'object' && module.exports) module.exports = language;
  root.BananaAssistantLanguage = language;
})(typeof globalThis === 'object' ? globalThis : window);
