(function (root) {
  'use strict';

  const defaultLocale = 'ar-EG';
  const offerTime = new Intl.DateTimeFormat(defaultLocale, { dateStyle: 'medium', timeStyle: 'short' });
  const avatar = 'assets/brand/icon-app-192.png';
  const icons = {
    mic: '<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.8 10.8v.8a6.2 6.2 0 0 0 12.4 0v-.8M12 17.8v3.4m-3 0h6"/>',
    send: '<path d="m21 3-7.4 18.1-3.2-7.5L3 10.4 21 3Zm-10.6 10.6L21 3"/>',
    audio: '<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4.5 4.5 0 0 1 0 6m3.2-8a7.6 7.6 0 0 1 0 10"/>',
    muted: '<path d="M11 5 6 9H3v6h3l5 4V5Zm5 5 4 4m0-4-4 4"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
    reset: '<path d="M3.7 10.5a8.5 8.5 0 1 1 1.6 6.5M3.7 10.5V5.1m0 5.4h5.4"/>',
    arrow: '<path d="M19 12H5m5 5-5-5 5-5"/>',
    link: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18m0-18a14 14 0 0 0 0 18"/>'
  };
  const startSuggestions = ['بكام شاورما فراخ؟', 'وجبة خفيفة تحت ٥٥٠ سعرة', 'طلبي وصل فين؟'];
  const arabicVoiceErrors = {
    denied: 'إذن الميكروفون مقفول. فعّله من إعدادات الجهاز أو اكتب رسالتك.',
    unavailable: 'التعرّف على الصوت مش متاح على الجهاز دلوقتي. تقدر تكتب رسالتك.',
    empty: 'ماسمعتش كلام واضح. جرّب تاني أو اكتب رسالتك.',
    busy: 'خدمة الصوت مشغولة. جرّب بعد لحظة.',
    timeout: 'ماسمعتش سؤال. تقدر تبدأ المحادثة تاني.',
    failed: 'التعرّف على الصوت اتعطّل. جرّب تاني، أو اكتب رسالتك.'
  };
  const englishVoiceErrors = {
    denied: 'Microphone permission is disabled. Review your device settings or type the message.',
    unavailable: 'Dictation is unavailable on this device. You can type the message.',
    empty: 'No clear speech was detected. Try again or type the message.',
    busy: 'The voice service is busy. Try again in a moment.',
    timeout: 'No question was heard. You can start the conversation again.',
    failed: 'Dictation encountered an error. Try again or type the message.'
  };
  const chatCopy = {
    ar: {
      name: 'بنانا', you: 'إنت', caption: 'اسأل عن منتج أو سعر أو طلب', log: 'محادثة بنانا',
      suggestions: 'اقتراحات بنانا', voiceToggle: 'الرد الصوتي بعد استخدام الميكروفون', voice: 'الرد الصوتي',
      reset: 'ابدأ محادثة جديدة', input: 'رسالتك لبنانا', placeholder: 'اكتب رسالة لبنانا…',
      send: 'إرسال الرسالة', mic: 'تسجيل رسالة صوتية', stopMic: 'إيقاف التسجيل الصوتي',
      micUnavailable: 'التسجيل الصوتي مش متاح على الجهاز', read: 'اسمع رد بنانا', stopRead: 'وقّف قراءة الرد',
      audioUnavailable: 'صوت بنانا مش متاح دلوقتي. الرد مكتوب في المحادثة.',
      listening: 'بنانا سامعاك… قول رسالتك.', reviewInput: 'راجع الكلام اللي اتكتب واضغط إرسال.',
      talk: 'اتكلم مع بنانا', stopTalk: 'إيقاف المحادثة',
      talkUnavailable: 'المحادثة الصوتية مش متاحة على الجهاز. اكتب سؤالك هنا.',
      talkStopped: 'المحادثة الصوتية اتوقفت.',
      talkStatus: {
        idle: 'اسأل بصوتك وبنانا هترد وتسمعك تاني.',
        listening: 'بنانا سامعاك… اتكلم دلوقتي.',
        thinking: 'بنانا بتراجع سؤالك…',
        speaking: 'بنانا بترد عليك…',
        waiting: 'لحظة وهتسمعك بنانا تاني…',
      },
      confirmAdd: 'تأكيد الإضافة للسلة',
      confirmItem: (name, count) => `اضغط تأكيد الإضافة عشان تضيف ${count} × ${name} للسلة.`,
      added: (name, count) => `اتضاف ${count} × ${name} للسلة.`,
      addFailed: 'تعذّر إضافة المنتج. تقدر تجرّب من شاشة المنتجات.',
      privacy: 'المحادثة للجلسة دي. الميكروفون بيستخدم خدمة الجهاز وقد يحتاج إنترنت. البحث المتصل بيرسل اسم المنتج أو السؤال اللي تختار إرساله.',
      error: 'حصلت مشكلة وأنا بردّ. جرّب تسألني تاني.',
      voiceErrors: arabicVoiceErrors,
    },
    en: {
      name: 'BANANA', you: 'You', caption: 'Ask about products, prices or orders', log: 'Chat with BANANA',
      suggestions: 'BANANA suggestions', voiceToggle: 'Speak replies to dictated messages', voice: 'Voice replies',
      reset: 'Start a new chat', input: 'Your message to BANANA', placeholder: 'Write to BANANA…',
      send: 'Send message', mic: 'Dictate a message', stopMic: 'Stop dictation',
      micUnavailable: 'Dictation is unavailable on this device', read: 'Hear the reply', stopRead: 'Stop reading the reply',
      audioUnavailable: 'Audio is unavailable right now. The reply is in the chat.',
      listening: 'Listening. Say your message.', reviewInput: 'Review the transcription and tap Send.',
      talk: 'Talk with BANANA', stopTalk: 'Stop conversation',
      talkUnavailable: 'Voice conversation is unavailable on this device. You can type here.',
      talkStopped: 'Voice conversation stopped.',
      talkStatus: {
        idle: 'Ask out loud. BANANA replies, then listens again.',
        listening: 'Listening now. Go ahead.',
        thinking: 'BANANA is checking your question…',
        speaking: 'BANANA is speaking…',
        waiting: 'BANANA will listen again in a moment…',
      },
      confirmAdd: 'Confirm add to cart',
      confirmItem: (name, count) => `Tap Confirm to add ${count} × ${name} to your cart.`,
      added: (name, count) => `Added ${count} × ${name} to your cart.`,
      addFailed: 'The item could not be added. Try again from the product list.',
      privacy: 'The chat stays in this session. Dictation uses your device’s service and may need internet. Connected lookups send the product name or question you choose.',
      error: 'There was a problem answering. Try asking again.',
      voiceErrors: englishVoiceErrors,
    }
  };
  const openLabels = {
    cart: 'افتح السلة',
    orders: 'افتح طلباتي',
    profile: 'افتح حسابي',
    location: 'اختار موقع التوصيل'
  };
  const stockLabels = { in_stock: 'متوفر', out_of_stock: 'خلص من المخزون', unknown: 'التوفّر غير مؤكد' };
  const requestLabels = {
    inventory: 'ابحث في المتاجر المتصلة',
    assistant: 'اسأل المساعد المتصل'
  };

  function icon(name) {
    return `<svg viewBox="0 0 24 24" class="assistant-icon" aria-hidden="true">${icons[name]}</svg>`;
  }

  function mount(container, {
    getContext, openView, showProducts, addProducts, connectionOptions, getInventory, askGeneral,
    getLocale, openTracking, openSupport,
  }) {
    if (!container) return null;
    container.classList.add('assistant');
    container.innerHTML = `
      <div class="assistant-card">
        <header class="assistant-header">
          <img class="assistant-avatar assistant-header-avatar" src="${avatar}" alt="">
          <div class="assistant-heading">
            <h1 id="assistant-title" tabindex="-1">بنانا</h1>
            <p data-assistant-caption>اسأل عن منتج أو سعر أو طلب</p>
          </div>
          <div class="assistant-header-controls">
            <button type="button" class="assistant-control assistant-toggle" aria-label="الرد الصوتي بعد استخدام الميكروفون" aria-pressed="true" data-assistant-toggle>
              <span data-assistant-volume>${icon('audio')}</span><span class="assistant-toggle-label">الرد الصوتي</span>
            </button>
            <button type="button" class="assistant-control" aria-label="ابدأ محادثة جديدة" title="ابدأ محادثة جديدة" data-assistant-reset disabled>${icon('reset')}</button>
          </div>
        </header>

        <section class="assistant-conversation" data-state="idle" aria-label="المحادثة الصوتية">
          <button class="assistant-conversation-toggle" type="button" aria-pressed="false">
            <span class="assistant-conversation-icon">${icon('mic')}</span>
            <span class="assistant-conversation-label">اتكلم مع بنانا</span>
          </button>
          <p class="assistant-conversation-status" role="status"></p>
        </section>
        <div class="assistant-feed" role="log" aria-label="محادثة بنانا" aria-live="polite" aria-relevant="additions"></div>
        <div class="assistant-compose">
          <div class="assistant-suggestions" aria-label="اقتراحات بنانا"></div>
          <p class="assistant-status" role="status" hidden></p>
          <form class="assistant-form">
            <button class="assistant-control assistant-mic" type="button" aria-label="تسجيل رسالة صوتية" title="تسجيل رسالة صوتية">${icon('mic')}</button>
            <input class="assistant-input" type="text" dir="auto" spellcheck="false" autocomplete="off" enterkeyhint="send" maxlength="200" aria-label="رسالتك لبنانا" placeholder="اكتب رسالة لبنانا…">
            <button class="assistant-control assistant-send" type="submit" aria-label="إرسال الرسالة" title="إرسال الرسالة" disabled>${icon('send')}</button>
          </form>
          <p class="assistant-privacy">المحادثة للجلسة دي. الميكروفون بيستخدم خدمة الجهاز وقد يحتاج إنترنت. البحث المتصل بيرسل اسم المنتج أو السؤال اللي تختار إرساله.</p>
        </div>
      </div>`;
    const find = (selector) => container.querySelector(selector);
    const feed = find('.assistant-feed');
    const suggestions = find('.assistant-suggestions');
    const form = find('.assistant-form');
    const input = find('.assistant-input');
    const status = find('.assistant-status');
    const mic = find('.assistant-mic');
    const send = find('.assistant-send');
    const toggle = find('[data-assistant-toggle]');
    const volumeIcon = find('[data-assistant-volume]');
    const reset = find('[data-assistant-reset]');
    const headerAvatar = find('.assistant-header-avatar');
    const talkPanel = find('.assistant-conversation');
    const talkButton = find('.assistant-conversation-toggle');
    const talkIcon = find('.assistant-conversation-icon');
    const talkLabel = find('.assistant-conversation-label');
    const talkStatus = find('.assistant-conversation-status');
    const Recognition = root.SpeechRecognition || root.webkitSpeechRecognition;
    let memory = {};
    let active = false;
    let voiceReplies = true;
    let voiceDraft = false;
    let listening = false;
    let recognition = null;
    let voiceGeneration = 0;
    let playback = null;
    let lookup = null;
    let turn = 0;
    let trackTimer;
    let language;
    let copy = chatCopy.ar;
    let conversation;
    let talkState = 'idle';
    let talkFeedback;
    const lookupControls = new WeakMap();

    function voiceLocale(tag) {
      return root.BananaAssistantLanguage?.select(tag || getLocale?.())?.locale || defaultLocale;
    }

    function controlLabel(button, label) {
      button.setAttribute('aria-label', label);
      button.title = label;
    }

    function syncLanguage() {
      const selected = voiceLocale();
      const changed = language !== selected;
      language = selected;
      if (changed) talkFeedback = '';
      const base = language.slice(0, 2).toLowerCase();
      copy = base === 'ar' ? chatCopy.ar : chatCopy.en;
      container.lang = language;
      container.dir = base === 'ar' || base === 'ur' ? 'rtl' : 'ltr';
      find('#assistant-title').textContent = copy.name;
      find('[data-assistant-caption]').textContent = copy.caption;
      find('.assistant-toggle-label').textContent = copy.voice;
      find('.assistant-privacy').textContent = copy.privacy;
      feed.setAttribute('aria-label', copy.log);
      suggestions.setAttribute('aria-label', copy.suggestions);
      controlLabel(toggle, copy.voiceToggle);
      controlLabel(reset, copy.reset);
      controlLabel(send, copy.send);
      input.setAttribute('aria-label', copy.input);
      input.placeholder = copy.placeholder;
      for (const button of feed.querySelectorAll('.assistant-read')) setPlayButton(button, playback?.button === button);
      return changed;
    }

    function nativeRequest() {
      return typeof root.BananaDevice?.request === 'function' ? root.BananaDevice : null;
    }

    function inAppVoice() {
      const native = nativeRequest();
      return native?.supportsInAppVoice === true ? native : null;
    }

    function canTalk() {
      const browserMic = root.isSecureContext && typeof Recognition === 'function';
      const browserVoice = root.speechSynthesis && typeof root.SpeechSynthesisUtterance === 'function';
      return Boolean(conversation && (inAppVoice() || browserMic) && (nativeRequest() || browserVoice));
    }

    function refreshTalk() {
      const talking = talkState !== 'idle';
      const available = canTalk();
      talkButton.disabled = !available || listening;
      talkPanel.dataset.state = talkState;
      talkPanel.setAttribute('aria-label', copy.talk);
      talkButton.setAttribute('aria-pressed', String(talking));
      talkLabel.textContent = talking ? copy.stopTalk : copy.talk;
      talkIcon.innerHTML = icon(talking ? 'stop' : 'mic');
      talkStatus.textContent = available ? (talkFeedback || copy.talkStatus[talkState]) : copy.talkUnavailable;
    }

    function setStatus(text) {
      status.textContent = text;
      status.hidden = !text;
    }

    function scrollFeed(row) {
      if (!active) return;
      if (row && row.offsetHeight > feed.clientHeight - 24) {
        feed.scrollTop += row.getBoundingClientRect().top - feed.getBoundingClientRect().top - 12;
      } else {
        feed.scrollTop = feed.scrollHeight;
      }
    }

    function refreshComposer() {
      const native = nativeRequest();
      const available = Boolean(native || (root.isSecureContext && Recognition));
      const talking = talkState !== 'idle';
      mic.disabled = talking || !available || (listening && Boolean(native));
      input.disabled = talking;
      toggle.disabled = talking;
      controlLabel(mic, !available ? copy.micUnavailable : listening ? copy.stopMic : copy.mic);
      mic.setAttribute('aria-pressed', String(listening));
      mic.innerHTML = icon(listening ? 'stop' : 'mic');
      headerAvatar.classList.toggle('assistant-avatar-listening', listening || talkState === 'listening');
      send.disabled = !input.value.trim() || listening || talking;
      refreshTalk();
    }

    function setPlayButton(button, isPlaying) {
      button.innerHTML = icon(isPlaying ? 'stop' : 'audio');
      button.setAttribute('aria-pressed', String(isPlaying));
      controlLabel(button, isPlaying ? copy.stopRead : copy.read);
    }

    function stopPlayback() {
      if (!playback) return;
      const { button, native } = playback;
      playback = null;
      setPlayButton(button, false);
      if (native) native.request('stopSpeaking').catch(() => {});
      else root.speechSynthesis?.cancel();
    }

    function browserSpeak(text, locale) {
      return new Promise((resolve, reject) => {
        const synthesis = root.speechSynthesis;
        if (!synthesis || typeof root.SpeechSynthesisUtterance !== 'function') {
          reject({ code: 'unavailable' });
          return;
        }
        const voices = synthesis.getVoices();
        const target = locale.toLowerCase();
        const base = target.split('-')[0];
        const best = voices.find((voice) => voice.lang.toLowerCase().replace('_', '-') === target)
          || voices.find((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === base);
        if (voices.length && !best) {
          reject({ code: 'unavailable' });
          return;
        }
        const utterance = new root.SpeechSynthesisUtterance(text);
        utterance.lang = locale;
        if (best) utterance.voice = best;
        utterance.onend = resolve;
        utterance.onerror = (event) => reject({
          code: ['interrupted', 'canceled'].includes(event.error) ? 'cancelled' : 'unavailable'
        });
        synthesis.speak(utterance);
      });
    }

    function speechParts(text) {
      const parts = [];
      let remaining = text.trim();
      while (remaining.length > 1500) {
        const space = remaining.lastIndexOf(' ', 1500);
        const end = space >= 1000 ? space : 1500;
        parts.push(remaining.slice(0, end));
        remaining = remaining.slice(end).trimStart();
      }
      if (remaining) parts.push(remaining);
      return parts;
    }

    async function speakText(text, tag, isCancelled) {
      const native = nativeRequest();
      const locale = voiceLocale(tag);
      for (const part of speechParts(text)) {
        if (isCancelled()) return;
        if (native) await native.request('speak', { text: part, locale });
        else await browserSpeak(part, locale);
      }
    }

    async function playReply(text, button, tag) {
      if (playback?.button === button) {
        stopPlayback();
        return;
      }
      if (listening || !active) return;
      conversation?.stop('action');
      stopPlayback();
      setStatus('');
      const native = nativeRequest();
      const current = { button, native };
      playback = current;
      setPlayButton(button, true);
      try {
        await speakText(text, tag, () => playback !== current);
      } catch (error) {
        if (playback === current && error?.code !== 'cancelled') {
          setStatus(copy.audioUnavailable);
        }
      } finally {
        if (playback === current) {
          playback = null;
          setPlayButton(button, false);
        }
      }
    }

    function makeAction(action, suppliedLabel) {
      const labels = root.BananaSupportLanguages?.get(language);
      const actionLabel = suppliedLabel || (action?.type === 'search' ? (copy === chatCopy.ar ? 'عرض المنتجات' : 'View products')
        : action?.type === 'open' ? openLabels[action.panel]
          : action?.type === 'track' ? labels?.track : action?.type === 'support' ? labels?.title : '');
      if (!actionLabel) return null;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'assistant-action';
      button.textContent = actionLabel;
      button.insertAdjacentHTML('beforeend', icon('arrow'));
      button.addEventListener('click', () => {
        if (action.type === 'confirm-voice-add') {
          const { productId, quantity } = action;
          const product = root.BananaLogic?.getProduct(productId);
          button.disabled = true;
          try {
            if (!product || typeof addProducts !== 'function' || addProducts(productId, quantity) === false) {
              throw new Error('Could not add item');
            }
            const count = new Intl.NumberFormat(voiceLocale()).format(quantity);
            appendMessage('assistant', copy.added(product.name, count), { locale: language });
          } catch {
            button.disabled = false;
            setStatus(copy.addFailed);
          }
          return;
        }
        conversation?.stop('action');
        if (action.type === 'search') showProducts?.(action);
        else if (action.type === 'track') openTracking?.(action.orderId);
        else if (action.type === 'support') openSupport?.(action.orderId, action.reason);
        else if (action.type === 'open') openView?.(action.panel);
      });
      return button;
    }

    function makeOffers(offers, sourceName) {
      if (!Array.isArray(offers) || !offers.length) return null;
      const list = document.createElement('ul');
      list.className = 'assistant-offers';
      list.setAttribute('aria-label', 'المتاجر والأسعار');
      for (const offer of offers) {
        if (!offer || typeof offer.productName !== 'string' || typeof offer.storeName !== 'string') continue;
        const item = document.createElement('li');
        const live = offer.source === 'live';
        item.className = 'assistant-offer';
        item.dataset.source = live ? 'live' : 'demo';

        const main = document.createElement('div');
        main.className = 'assistant-offer-main';
        const product = document.createElement('strong');
        product.textContent = offer.productName;
        main.append(product);
        if (Number.isFinite(offer.priceEgp) && offer.priceEgp >= 0) {
          const price = document.createElement('bdi');
          price.className = 'assistant-offer-price';
          price.textContent = root.BananaLogic.formatMoney(offer.priceEgp);
          main.append(price);
        }

        const store = document.createElement('p');
        store.className = 'assistant-offer-store';
        store.textContent = [offer.storeName, offer.area].filter(Boolean).join(' · ');
        const meta = document.createElement('div');
        meta.className = 'assistant-offer-meta';
        const source = document.createElement('span');
        source.className = 'assistant-offer-source';
        source.textContent = live ? 'متجر متصل' : 'كتالوج تجريبي';
        if (live && sourceName) source.title = sourceName;
        meta.append(source);

        if (live) {
          const stock = document.createElement('span');
          stock.className = 'assistant-offer-stock';
          const availability = Object.hasOwn(stockLabels, offer.availability) ? offer.availability : 'unknown';
          stock.textContent = stockLabels[availability];
          stock.dataset.stock = availability;
          meta.append(stock);
          const timestamp = typeof offer.updatedAt === 'string' ? Date.parse(offer.updatedAt) : NaN;
          if (Number.isFinite(timestamp)) {
            const updated = document.createElement('time');
            updated.dateTime = new Date(timestamp).toISOString();
            updated.textContent = `تحديث ${offerTime.format(timestamp)}`;
            meta.append(updated);
          }
        }
        item.append(main, store, meta);
        list.append(item);
      }
      return list.childElementCount ? list : null;
    }

    function setLookupNote(note, text) {
      note.textContent = text;
      note.hidden = !text;
    }

    function cancelLookup() {
      if (!lookup) return;
      lookup.controller.abort();
      lookup.button.disabled = false;
      setLookupNote(lookup.note, '');
      lookup = null;
    }

    function configureLookup(control) {
      const { button, note, request } = control;
      const connected = Boolean(connectionOptions?.()?.[request.kind]);
      if (connected === control.connected) return;
      control.connected = connected;
      button.textContent = connected ? requestLabels[request.kind] : 'إعداد الاتصال';
      button.insertAdjacentHTML('beforeend', icon('link'));
      setLookupNote(note, connected ? '' : request.kind === 'inventory'
        ? 'اربط مصدر مخزون عشان تبحث عن التوفّر والسعر في المتاجر المتصلة.'
        : 'اربط مساعد متصل من الإعدادات للأسئلة العامة.');
    }

    function makeLookup(request) {
      if (!request) return null;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'assistant-action assistant-online';
      const note = document.createElement('p');
      note.className = 'assistant-lookup-note';
      note.setAttribute('role', 'status');
      note.hidden = true;
      const control = { button, note, request };
      lookupControls.set(button, control);
      configureLookup(control);
      button.addEventListener('click', () => {
        if (control.connected) runLookup(request, button, note);
        else openView?.('connection');
      });
      return control;
    }

    async function runLookup(request, button, note) {
      if (!active || lookup?.button === button) return;
      conversation?.stop('action');
      cancelLookup();
      const controller = new AbortController();
      const current = { controller, button, note };
      const isInventory = request.kind === 'inventory';
      lookup = current;
      button.disabled = true;
      setLookupNote(note, isInventory ? 'بدور في مخزون المتاجر…' : 'مستني رد المساعد المتصل…');
      try {
        const payload = isInventory ? await getInventory(request.query, { signal: controller.signal })
          : await askGeneral(request.text, { signal: controller.signal });
        if (lookup !== current || !active) return;
        if (!payload || (isInventory && !payload.available)) {
          setLookupNote(note, isInventory
            ? 'المصدر المتصل ما عندوش مخزون متاح للبحث حاليًا.'
            : 'خدمة المساعد المتصل مش متاحة حاليًا.');
          return;
        }
        let result;
        if (isInventory) {
          result = root.BananaAssistant.respond(request.text, { ...getContext?.(), liveLookup: payload }, request.memory);
          if (request.turn === turn) {
            memory = result.memory || {};
            showSuggestions(result.suggestions);
          }
        } else {
          const answer = typeof payload.answer === 'string' ? payload.answer.trim() : '';
          if (!answer) throw new Error('Invalid answer');
          result = { text: answer, source: 'إجابة من المساعد المتصل' };
        }
        setLookupNote(note, '');
        const play = appendMessage('assistant', result.text, {
          ...result,
          locale: result.locale || request.locale,
          source: result.source || (typeof payload.source === 'string' ? payload.source : ''),
        });
        if (request.fromVoice && voiceReplies && request.turn === turn) {
          playReply(result.spokenText || result.text, play, result.locale || request.locale);
        }
      } catch {
        if (lookup === current) setLookupNote(note, isInventory
          ? 'الاتصال بمخزون المتاجر اتعطّل. جرّب تاني.'
          : 'الاتصال بالمساعد اتعطّل. جرّب تاني.');
      } finally {
        if (lookup === current) {
          lookup = null;
          button.disabled = false;
        }
      }
    }

    function appendMessage(speaker, text, { action, actionLabel, offers, heading, spokenText, source, request, locale } = {}) {
      const fromAssistant = speaker === 'assistant';
      const row = document.createElement('div');
      row.className = `assistant-message assistant-message-${speaker}`;
      if (fromAssistant) {
        const image = document.createElement('img');
        image.src = avatar;
        image.alt = '';
        image.className = 'assistant-avatar assistant-message-avatar';
        row.append(image);
      }
      const bubble = document.createElement('div');
      bubble.className = 'assistant-bubble';
      const body = document.createElement('p');
      body.className = 'assistant-message-text';
      body.dir = 'auto';
      if (locale) body.lang = voiceLocale(locale);
      body.textContent = offers?.length && heading ? heading : text;

      const speakerLabel = document.createElement('span');
      speakerLabel.className = 'assistant-speaker';
      speakerLabel.textContent = fromAssistant ? copy.name : copy.you;
      bubble.append(speakerLabel);
      if (source) {
        const sourceLabel = document.createElement('p');
        sourceLabel.className = 'assistant-response-source';
        sourceLabel.dir = 'auto';
        sourceLabel.textContent = source;
        bubble.append(sourceLabel);
      }
      bubble.append(body);
      let play;
      if (fromAssistant) {
        const results = makeOffers(offers, source);
        if (results) bubble.classList.add('assistant-bubble-with-offers');
        if (results) bubble.append(results);
        const tools = document.createElement('div');
        tools.className = 'assistant-message-tools';
        const button = makeAction(action, actionLabel);
        if (button) tools.append(button);
        const online = makeLookup(request);
        if (online) tools.append(online.button);
        play = document.createElement('button');
        play.type = 'button';
        play.className = 'assistant-control assistant-read';
        setPlayButton(play, false);
        play.addEventListener('click', () => playReply(spokenText || text, play, locale));
        tools.append(play);
        bubble.append(tools);
        if (online) bubble.append(online.note);
      }
      row.append(bubble);
      feed.append(row);
      scrollFeed(row);
      return play;
    }

    function showSuggestions(options) {
      suggestions.replaceChildren();
      for (const option of (options || []).slice(0, 4)) {
        const button = document.createElement('button');
        button.className = 'assistant-suggestion';
        button.type = 'button';
        button.textContent = option;
        button.addEventListener('click', () => submit(option));
        suggestions.append(button);
      }
      suggestions.hidden = !suggestions.childElementCount;
    }

    function submit(raw, fromVoice = false, voiceTurn = false) {
      const text = raw.trim();
      if (!text || listening || !active) return;
      if (!voiceTurn) conversation?.stop('action');
      clearTimeout(trackTimer);
      stopPlayback();
      setStatus('');
      input.value = '';
      voiceDraft = false;
      turn++;
      refreshComposer();
      appendMessage('user', text);
      reset.disabled = false;
      let response;
      let request;
      try {
        const previous = memory;
        response = root.BananaAssistant.respond(text, getContext?.() || {}, previous);
        memory = response.memory || {};
        if (response.action?.type === 'add') {
          const { productId, quantity } = response.action;
          const product = root.BananaLogic?.getProduct(productId);
          if (voiceTurn && product) {
            const count = new Intl.NumberFormat(voiceLocale(response.locale)).format(quantity);
            const confirmation = copy.confirmItem(product.name, count);
            response = {
              text: confirmation,
              action: { type: 'confirm-voice-add', productId, quantity },
              actionLabel: copy.confirmAdd,
              locale: response.locale,
            };
          } else if (voiceTurn || typeof addProducts !== 'function' || addProducts(productId, quantity) === false) {
            response = {
              text: copy.addFailed,
              action: { type: 'search', query: product?.name || '', category: 'all', maxKcal: null }
            };
          }
        }
        const query = root.BananaAssistant.vendorQuery?.(text, previous);
        if (response.needsGeneral && typeof askGeneral === 'function') {
          request = { kind: 'assistant', text, turn, fromVoice, locale: response.locale };
        } else if (query && typeof getInventory === 'function') {
          request = { kind: 'inventory', query, text, memory: previous, turn, fromVoice, locale: response.locale };
        }
      } catch {
        response = { text: copy.error };
      }
      const button = appendMessage('assistant', response.text, { ...response, request });
      showSuggestions(response.suggestions);
      if (voiceTurn) {
        if (response.action?.type === 'track' && openTracking) {
          return { ...response, end: true, afterSpeak: () => openTracking(response.action.orderId) };
        }
        return response;
      }
      const audio = fromVoice && voiceReplies && button
        ? playReply(response.spokenText || response.text, button, response.locale)
        : null;
      if (response.action?.type === 'track' && openTracking) {
        const sentTurn = turn;
        const follow = () => {
          clearTimeout(trackTimer);
          if (active && sentTurn === turn) openTracking(response.action.orderId);
        };
        if (audio) {
          trackTimer = setTimeout(follow, 1500);
          audio.finally(follow);
        } else {
          follow();
        }
      }
    }

    function listenInBrowser(locale) {
      return new Promise((resolve, reject) => {
        const speech = new Recognition();
        let transcript = '';
        recognition = speech;
        speech.lang = locale;
        speech.maxAlternatives = 1;
        speech.interimResults = false;
        speech.onresult = (event) => { transcript = event.results[0]?.[0]?.transcript || ''; };
        speech.onerror = (event) => reject({
          code: {
            'not-allowed': 'denied',
            'service-not-allowed': 'denied',
            'no-speech': 'empty',
            'aborted': 'cancelled',
            'language-not-supported': 'unavailable'
          }[event.error] || 'failed'
        });
        speech.onend = () => {
          if (recognition === speech) recognition = null;
          if (transcript) resolve({ transcript });
          else reject({ code: 'empty' });
        };
        try {
          speech.start();
        } catch {
          reject({ code: 'failed' });
        }
      });
    }

    function cancelBrowserMic() {
      const current = recognition;
      recognition = null;
      current?.abort();
    }

    function stopListening() {
      ++voiceGeneration;
      listening = false;
      cancelBrowserMic();
      refreshComposer();
    }

    async function listen() {
      if (!active || conversation?.isActive()) return;
      if (listening) {
        stopListening();
        setStatus('');
        return;
      }
      stopPlayback();
      const native = nativeRequest();
      if (!native && (!root.isSecureContext || !Recognition)) return;
      const generation = ++voiceGeneration;
      const locale = voiceLocale();
      listening = true;
      refreshComposer();
      setStatus(copy.listening);
      try {
        const result = native ? await native.request('speech', { locale }) : await listenInBrowser(locale);
        if (!active || generation !== voiceGeneration) return;
        const transcript = String(result?.transcript || '').trim();
        if (!transcript) {
          setStatus(copy.voiceErrors.empty);
          return;
        }
        input.value = transcript.slice(0, input.maxLength);
        voiceDraft = true;
        setStatus(copy.reviewInput);
      } catch (error) {
        if (active && generation === voiceGeneration) {
          setStatus(error?.code === 'cancelled' ? '' : copy.voiceErrors[error?.code] || copy.voiceErrors.failed);
        }
      } finally {
        if (generation === voiceGeneration) {
          listening = false;
          recognition = null;
          refreshComposer();
          scrollFeed();
        }
      }
    }

    function resetConversation() {
      clearTimeout(trackTimer);
      conversation?.stop('reset');
      talkFeedback = '';
      stopListening();
      stopPlayback();
      cancelLookup();
      memory = {};
      voiceDraft = false;
      input.value = '';
      reset.disabled = true;
      setStatus('');
      refreshComposer();
      feed.replaceChildren();
      const local = root.BananaAssistantLanguage?.select(language);
      appendMessage('assistant', local?.messages.greeting || 'أهلًا! أنا بنانا. اسألني عن المنتجات أو تابع طلبك.', { locale: language });
      const support = local?.messages;
      showSuggestions(local?.key === 'ar' || !local
        ? [...startSuggestions, support?.missingOption].filter(Boolean)
        : [support.ordersLabel, support.missingOption, support.damagedOption]);
    }

    conversation = root.BananaVoiceConversation?.create({
      listen() {
        const native = inAppVoice();
        const locale = voiceLocale();
        return native ? native.request('voiceListen', { locale }) : listenInBrowser(locale);
      },
      speak(reply, { signal }) {
        return speakText(reply.spokenText || reply.text, reply.locale, () => signal.aborted);
      },
      answer(transcript, { signal }) {
        if (signal.aborted || !active) throw new DOMException('Voice conversation stopped', 'AbortError');
        return submit(transcript, true, true);
      },
      stopListening() {
        const native = inAppVoice();
        if (native) return native.request('stopListening');
        cancelBrowserMic();
      },
      stopSpeaking() {
        const native = nativeRequest();
        if (native) return native.request('stopSpeaking');
        root.speechSynthesis?.cancel();
      },
      onState(state, { reason } = {}) {
        talkState = state;
        talkFeedback = state === 'idle' && reason === 'user' ? copy.talkStopped : '';
        refreshComposer();
      },
      onError(error, { phase } = {}) {
        if (phase === 'listening') talkFeedback = copy.voiceErrors[error?.code] || copy.voiceErrors.failed;
        else talkFeedback = phase === 'speaking' ? copy.audioUnavailable : copy.error;
        refreshTalk();
      },
    });

    talkButton.addEventListener('click', () => {
      if (!active || !canTalk() || listening || document.hidden) return;
      if (conversation.isActive()) {
        conversation.stop('user');
        return;
      }
      clearTimeout(trackTimer);
      stopPlayback();
      cancelLookup();
      setStatus('');
      conversation.start();
    });
    document.addEventListener('visibilitychange', () => {
      // Native listeners cancel upon backgrounding. The first permission prompt can hide WebKit briefly.
      if (document.hidden && !(talkState === 'listening' && inAppVoice())) conversation?.stop('hidden');
    });
    root.addEventListener('pagehide', () => conversation?.stop('hidden'));

    toggle.addEventListener('click', () => {
      voiceReplies = !voiceReplies;
      toggle.setAttribute('aria-pressed', String(voiceReplies));
      volumeIcon.innerHTML = icon(voiceReplies ? 'audio' : 'muted');
      if (!voiceReplies) stopPlayback();
    });
    reset.addEventListener('click', resetConversation);
    mic.addEventListener('click', listen);
    input.addEventListener('input', () => {
      if (!input.value.trim()) voiceDraft = false;
      refreshComposer();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (voiceDraft) input.blur();
      submit(input.value, voiceDraft);
    });

    syncLanguage();
    resetConversation();
    return {
      onEnter() {
        active = true;
        if (syncLanguage() && reset.disabled) resetConversation();
        for (const button of feed.querySelectorAll('.assistant-online')) configureLookup(lookupControls.get(button));
        refreshComposer();
        scrollFeed();
      },
      onLeave() {
        active = false;
        clearTimeout(trackTimer);
        conversation?.stop('leave');
        stopListening();
        stopPlayback();
        cancelLookup();
        setStatus('');
      }
    };
  }

  root.BananaAssistantUI = Object.freeze({ mount });
})(globalThis);
