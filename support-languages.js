(function (root) {
  'use strict';

  const languages = ['ar', 'en', 'fr', 'es', 'de', 'hi', 'ur'];
  const strings = {
    title: ['دعم الطلب', 'Order support', 'Assistance commande', 'Ayuda con el pedido', 'Bestellhilfe', 'ऑर्डर सहायता', 'آرڈر کی مدد'],
    order: ['طلب', 'Order', 'Commande', 'Pedido', 'Bestellung', 'ऑर्डर', 'آرڈر'],
    back: ['طلباتي', 'My orders', 'Mes commandes', 'Mis pedidos', 'Meine Bestellungen', 'मेरे ऑर्डर', 'میرے آرڈر'],
    track: ['تتبّع الطلب', 'Track order', 'Suivre la commande', 'Seguir el pedido', 'Bestellung verfolgen', 'ऑर्डर ट्रैक करें', 'آرڈر ٹریک کریں'],
    empty: ['اختار طلب من قائمة طلباتك.', 'Choose an order from your orders.', 'Choisissez une commande dans votre liste.', 'Elige un pedido de tu lista.', 'Wähle eine Bestellung aus deiner Liste.', 'अपनी सूची से कोई ऑर्डर चुनें।', 'اپنی فہرست سے کوئی آرڈر منتخب کریں۔'],
    deliveredOnly: ['تقدر تطلب استرداد منتج بعد استلام الطلب.', 'You can request an item refund after delivery.', 'Vous pouvez demander un remboursement après la livraison.', 'Puedes pedir un reembolso después de la entrega.', 'Nach der Zustellung kannst du eine Erstattung beantragen.', 'डिलीवरी के बाद आइटम की वापसी राशि माँग सकते हैं।', 'ڈیلیوری کے بعد کسی آئٹم کی واپسی کی درخواست دے سکتے ہیں۔'],
    loading: ['بنراجع تفاصيل الطلب…', 'Loading order details…', 'Chargement de la commande…', 'Cargando el pedido…', 'Bestelldaten werden geladen…', 'ऑर्डर की जानकारी लोड हो रही है…', 'آرڈر کی تفصیل لوڈ ہو رہی ہے…'],
    loadFailed: ['تعذّر تحميل تفاصيل الدعم من الخادم.', 'Could not load support details from the server.', 'Impossible de charger les détails d’assistance.', 'No se pudieron cargar los detalles de ayuda.', 'Die Hilfedaten konnten nicht geladen werden.', 'सर्वर से सहायता की जानकारी नहीं मिली।', 'سرور سے مدد کی تفصیل لوڈ نہیں ہوئی۔'],
    retry: ['حاول تاني', 'Try again', 'Réessayer', 'Reintentar', 'Erneut versuchen', 'फिर कोशिश करें', 'دوبارہ کوشش کریں'],
    connect: ['إعداد الاتصال', 'Connection settings', 'Paramètres de connexion', 'Configurar conexión', 'Verbindung einrichten', 'कनेक्शन सेटिंग', 'کنکشن کی ترتیبات'],
    chooseReason: ['إيه المشكلة؟', 'What went wrong?', 'Quel est le problème ?', '¿Qué pasó?', 'Was ist das Problem?', 'क्या समस्या हुई?', 'کیا مسئلہ ہوا؟'],
    missing: ['منتج مفقود', 'Missing item', 'Article manquant', 'Falta un producto', 'Artikel fehlt', 'आइटम नहीं मिला', 'آئٹم نہیں ملا'],
    damaged: ['منتج تالف', 'Damaged item', 'Article endommagé', 'Producto dañado', 'Artikel beschädigt', 'आइटम खराब मिला', 'آئٹم خراب ملا'],
    item: ['المنتج', 'Item', 'Article', 'Producto', 'Artikel', 'आइटम', 'آئٹم'],
    chooseItem: ['اختار المنتج', 'Choose the item', 'Choisir un article', 'Elige el producto', 'Artikel wählen', 'आइटम चुनें', 'آئٹم منتخب کریں'],
    quantity: ['الكمية', 'Quantity', 'Quantité', 'Cantidad', 'Menge', 'मात्रा', 'مقدار'],
    noQuantity: ['كل المنتجات في الطلب عليها طلبات دعم مسجلة بالفعل.', 'Support requests already cover all items in this order.', 'Toutes les unités de cette commande sont déjà couvertes.', 'Las solicitudes existentes cubren todo el pedido.', 'Alle Artikel sind bereits in Supportfällen erfasst.', 'इस ऑर्डर के सभी आइटम की सहायता माँगी जा चुकी है।', 'اس آرڈر کے تمام آئٹمز کی مدد پہلے ہی مانگی جا چکی ہے۔'],
    photo: ['صورة المنتج التالف', 'Photo of the damaged item', 'Photo de l’article endommagé', 'Foto del producto dañado', 'Foto des beschädigten Artikels', 'खराब आइटम की फ़ोटो', 'خراب آئٹم کی تصویر'],
    photoHint: ['صوّر المنتج والمشكلة بوضوح. الصورة بتتبعت للمراجعة بعد تأكيدك.', 'Show the item and damage clearly. The photo is sent after you confirm.', 'Montrez l’article et les dégâts. La photo part après votre confirmation.', 'Muestra el producto y el daño. La foto se envía al confirmar.', 'Zeige den Artikel und den Schaden deutlich. Das Foto wird nach deiner Bestätigung gesendet.', 'आइटम और नुकसान साफ़ दिखाएँ। पुष्टि के बाद ही फ़ोटो भेजी जाएगी।', 'آئٹم اور نقصان واضح دکھائیں۔ تصدیق کے بعد تصویر بھیجی جائے گی۔'],
    takePhoto: ['التقط صورة', 'Take photo', 'Prendre une photo', 'Tomar foto', 'Foto aufnehmen', 'फ़ोटो लें', 'تصویر کھینچیں'],
    choosePhoto: ['اختار صورة', 'Choose photo', 'Choisir une photo', 'Elegir foto', 'Foto auswählen', 'फ़ोटो चुनें', 'تصویر منتخب کریں'],
    removePhoto: ['احذف الصورة', 'Remove photo', 'Retirer la photo', 'Quitar foto', 'Foto entfernen', 'फ़ोटो हटाएँ', 'تصویر ہٹائیں'],
    photoOriginal: ['الصورة الأصلية ومعلومات الملف المتاحة هتتبعَت للمراجعة.', 'The original image and its available file information will be sent for review.', 'L’image originale et ses informations de fichier seront envoyées pour vérification.', 'La imagen original y sus datos disponibles se enviarán para revisión.', 'Das Originalbild und verfügbare Dateiinformationen werden zur Prüfung gesendet.', 'मूल फ़ोटो और उपलब्ध फ़ाइल जानकारी समीक्षा के लिए भेजी जाएगी।', 'اصل تصویر اور دستیاب فائل کی معلومات جائزے کے لیے بھیجی جائیں گی۔'],
    photoConverted: ['الصورة اتجهزت كملف JPEG أصغر للمراجعة.', 'The image was prepared as a smaller JPEG for review.', 'L’image a été préparée en JPEG allégé pour vérification.', 'La imagen se preparó como JPEG reducido para revisión.', 'Das Bild wurde zur Prüfung als kleineres JPEG vorbereitet.', 'फ़ोटो को समीक्षा के लिए छोटा JPEG बनाया गया है।', 'تصویر جائزے کے لیے مختصر JPEG میں تیار کی گئی ہے۔'],
    photoProcessing: ['بنجهّز الصورة…', 'Preparing the photo…', 'Préparation de la photo…', 'Preparando la foto…', 'Foto wird vorbereitet…', 'फ़ोटो तैयार हो रही है…', 'تصویر تیار ہو رہی ہے…'],
    photoInvalid: ['اختار صورة JPEG أو PNG سليمة.', 'Choose a valid JPEG or PNG image.', 'Choisissez une image JPEG ou PNG valide.', 'Elige una imagen JPEG o PNG válida.', 'Wähle ein gültiges JPEG- oder PNG-Bild.', 'एक मान्य JPEG या PNG फ़ोटो चुनें।', 'درست JPEG یا PNG تصویر منتخب کریں۔'],
    photoTooLarge: ['جرّب صورة أصغر توضح المشكلة.', 'Try a smaller image showing the damage.', 'Essayez une image plus petite montrant les dégâts.', 'Prueba con una imagen más pequeña que muestre el daño.', 'Versuche es mit einem kleineren Bild des Schadens.', 'नुकसान दिखाने वाली छोटी फ़ोटो आज़माएँ।', 'نقصان دکھانے والی چھوٹی تصویر آزمائیں۔'],
    photoRequired: ['أضف صورة واضحة للمنتج التالف.', 'Add a clear photo of the damaged item.', 'Ajoutez une photo nette de l’article endommagé.', 'Añade una foto clara del producto dañado.', 'Füge ein klares Foto des beschädigten Artikels hinzu.', 'खराब आइटम की साफ़ फ़ोटो जोड़ें।', 'خراب آئٹم کی واضح تصویر شامل کریں۔'],
    review: ['راجع الطلب', 'Review request', 'Vérifier la demande', 'Revisar solicitud', 'Anfrage prüfen', 'अनुरोध देखें', 'درخواست کا جائزہ'],
    reviewIntro: ['راجع المنتج والكمية قبل إرسال طلب الاسترداد.', 'Check the item and quantity before sending the refund request.', 'Vérifiez l’article et la quantité avant l’envoi.', 'Revisa el producto y la cantidad antes de enviar.', 'Prüfe Artikel und Menge vor dem Absenden der Erstattung.', 'वापसी का अनुरोध भेजने से पहले आइटम और मात्रा जाँचें।', 'رقم کی واپسی کی درخواست سے پہلے آئٹم اور مقدار دیکھیں۔'],
    edit: ['عدّل', 'Edit', 'Modifier', 'Editar', 'Bearbeiten', 'बदलें', 'ترمیم کریں'],
    send: ['أرسل طلب الاسترداد', 'Send refund request', 'Envoyer la demande de remboursement', 'Enviar solicitud de reembolso', 'Erstattung beantragen', 'वापसी अनुरोध भेजें', 'رقم کی واپسی کی درخواست بھیجیں'],
    sending: ['جاري إرسال الطلب…', 'Sending request…', 'Envoi de la demande…', 'Enviando solicitud…', 'Anfrage wird gesendet…', 'अनुरोध भेजा जा रहा है…', 'درخواست بھیجی جا رہی ہے…'],
    receipt: ['تم تسجيل طلب الدعم', 'Support request recorded', 'Demande enregistrée', 'Solicitud registrada', 'Anfrage erfasst', 'सहायता अनुरोध दर्ज हुआ', 'مدد کی درخواست درج ہو گئی'],
    reference: ['مرجع الدعم', 'Support reference', 'Référence d’assistance', 'Referencia de ayuda', 'Supportreferenz', 'सहायता संदर्भ', 'مدد کا حوالہ'],
    history: ['طلبات الدعم', 'Support requests', 'Demandes d’assistance', 'Solicitudes de ayuda', 'Supportanfragen', 'सहायता अनुरोध', 'مدد کی درخواستیں'],
    noHistory: ['لسه مفيش طلب دعم للطلب ده.', 'This order has no support requests yet.', 'Cette commande n’a pas encore de demande.', 'Este pedido aún no tiene solicitudes.', 'Zu dieser Bestellung gibt es noch keine Anfrage.', 'इस ऑर्डर की अभी कोई सहायता माँग नहीं है।', 'اس آرڈر کے لیے ابھی کوئی مدد کی درخواست نہیں ہے۔'],
    demo: ['محاكاة للاسترداد التجريبي.', 'Demo refund simulation.', 'Simulation de remboursement.', 'Simulación de reembolso.', 'Erstattungssimulation.', 'वापसी का डेमो।', 'رقم کی واپسی کی مشق۔'],
    credited: ['تم تسجيل الاسترداد التجريبي', 'Demo refund credited', 'Remboursement de test enregistré', 'Reembolso de prueba acreditado', 'Demo-Erstattung gutgeschrieben', 'डेमो राशि वापस हुई', 'آزمائشی رقم واپس ہوئی'],
    pending: ['قيد المراجعة', 'Under review', 'En cours de vérification', 'En revisión', 'In Prüfung', 'समीक्षा में', 'جائزے میں'],
    rejected: ['الطلب مرفوض', 'Request declined', 'Demande refusée', 'Solicitud rechazada', 'Anfrage abgelehnt', 'अनुरोध अस्वीकृत', 'درخواست رد ہوئی'],
    photoReceived: ['الصورة وصلت للمراجعة.', 'Photo received for review.', 'Photo reçue pour vérification.', 'Foto recibida para revisión.', 'Foto zur Prüfung erhalten.', 'फ़ोटो समीक्षा के लिए मिल गई।', 'تصویر جائزے کے لیے موصول ہوئی۔'],
    update: ['حدّث حالة الطلب', 'Refresh request status', 'Actualiser le statut', 'Actualizar el estado', 'Status aktualisieren', 'अनुरोध की स्थिति रीफ़्रेश करें', 'درخواست کی حالت تازہ کریں'],
    failed: ['تعذّر تأكيد تسجيل الطلب. جرّب تاني أو راجع حالة الطلب.', 'We could not confirm submission. Retry or refresh the request status.', 'Envoi non confirmé. Réessayez ou actualisez le statut.', 'El envío no se confirmó. Reintenta o actualiza el estado.', 'Die Übermittlung konnte nicht bestätigt werden. Versuche es erneut oder lade den Status neu.', 'भेजे जाने की पुष्टि नहीं हुई। फिर कोशिश करें या स्थिति देखें।', 'درخواست بھیجنے کی تصدیق نہ ہو سکی۔ دوبارہ کوشش کریں یا حالت دیکھیں۔'],
    quantityExceeded: ['الكمية المتاحة اتغيّرت. حدّث الحالة واختار الكمية من جديد.', 'The available quantity changed. Refresh the status and select the quantity again.', 'La quantité disponible a changé. Actualisez et choisissez-la à nouveau.', 'La cantidad disponible cambió. Actualiza y elige de nuevo.', 'Die verfügbare Menge hat sich geändert. Aktualisiere den Status und wähle erneut.', 'उपलब्ध मात्रा बदल गई है। स्थिति रीफ़्रेश कर दोबारा चुनें।', 'دستیاب مقدار بدل گئی ہے۔ حالت تازہ کرکے دوبارہ منتخب کریں۔'],
    expired: ['انتهت صلاحية بيانات الدعم. حدّث حالة الطلب.', 'The support session expired. Refresh the request status.', 'La session a expiré. Actualisez le statut.', 'La sesión venció. Actualiza el estado.', 'Die Sitzung ist abgelaufen. Aktualisiere den Status.', 'सहायता सत्र समाप्त हुआ। अनुरोध की स्थिति देखें।', 'مدد کا سیشن ختم ہو گیا۔ درخواست کی حالت تازہ کریں۔']
  };

  function get(locale) {
    const tag = typeof locale === 'string' && /^[a-z]{2}(?:-[a-z]{2}|-[0-9]{3})?$/i.test(locale) ? locale : 'ar-EG';
    const base = tag.split('-')[0].toLowerCase();
    const index = languages.indexOf(base);
    const position = index < 0 ? 1 : index;
    const table = Object.fromEntries(Object.entries(strings).map(([key, values]) => [key, values[position]]));
    return { ...table, tag: index < 0 ? 'en' : tag, dir: base === 'ar' || base === 'ur' ? 'rtl' : 'ltr' };
  }

  root.BananaSupportLanguages = Object.freeze({ get });
})(globalThis);
