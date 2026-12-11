(function (root) {
  'use strict';

  const storageKey = 'banana-live-tracking-v1';
  const orderPattern = /^BN-[A-Z0-9]{6}$/;
  const sessionPattern = /^[a-f0-9]{32}$/;
  const tokenPattern = /^[a-f0-9]{64}$/;
  const stages = { preparing: 1, picked_up: 2, en_route: 2, delivered: 3 };
  const labels = { preparing: 'قيد التجهيز', picked_up: 'استلم المندوب الطلب', en_route: 'في الطريق', delivered: 'تم التسليم' };
  const areas = {
    luxor: { latitude: 25.6872, longitude: 32.6396 },
    karnak: { latitude: 25.7186, longitude: 32.6583 },
    esna: { latitude: 25.2933, longitude: 32.5544 },
    armant: { latitude: 25.6170, longitude: 32.5350 },
    qurna: { latitude: 25.6880, longitude: 32.6050 },
    adaisat: { latitude: 25.75, longitude: 32.66 },
    bayadiya: { latitude: 25.66, longitude: 32.61 },
    maadi: { latitude: 29.9586, longitude: 31.2580 },
    zamalek: { latitude: 30.0626, longitude: 31.2186 },
  };
  const service = root.BananaService;
  const formatter = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  const sessions = new Map();

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    for (const [id, session] of Object.entries(saved).slice(-80)) {
      if (orderPattern.test(id) && validSession(session) && Date.parse(session.expiresAt) > Date.now()) {
        sessions.set(id, session);
      }
    }
  } catch {
    // A missing session store leaves a clean setup.
  }

  function validSession(session) {
    if (!session || typeof session.endpoint !== 'string' || !sessionPattern.test(session.sessionId) ||
        !tokenPattern.test(session.customerToken) || !tokenPattern.test(session.driverToken) ||
        !Number.isFinite(Date.parse(session.expiresAt))) return false;
    try {
      return service.normalizeOrigin(session.endpoint) === session.endpoint;
    } catch {
      return false;
    }
  }

  function saveSessions() {
    try {
      const entries = [...sessions.entries()].slice(-80);
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(entries)));
    } catch {
      // The live session remains available while the app is open.
    }
  }

  function orderStatus(orderId) {
    const session = sessions.get(orderId);
    if (!session || Date.parse(session.expiresAt) <= Date.now() || !Object.hasOwn(stages, session.status)) {
      return null;
    }
    return { stage: stages[session.status], label: labels[session.status] };
  }

  function mount(container, { orderId, region, onSetup, onDemo, onStatus } = {}) {
    if (!orderPattern.test(orderId)) throw new TypeError('Invalid local order.');
    container.innerHTML = `
      <section class="live-tracking-panel" aria-label="تتبع المندوب">
        <div class="live-tracking-bar">
          <div><h2>التتبع الحي</h2><p class="note live-tracking-status" role="status"></p></div>
          <button class="button button-yellow live-start" type="button">ابدأ مشاركة المندوب</button>
        </div>
        <div class="live-tracking-map"></div>
        <p class="live-tracking-message" role="status" hidden></p>
        <div class="live-tracking-actions">
          <button class="button button-outline live-setup" type="button">إعداد الخادم</button>
          <button class="button button-outline live-demo" type="button">عرض المحاكاة</button>
          <button class="button button-outline live-share" type="button" aria-expanded="false" hidden>رابط المندوب</button>
        </div>
        <div class="live-tracking-share" hidden>
          <label>رابط مشاركة الموقع للمندوب<input type="text" readonly dir="ltr" aria-label="رابط المندوب"></label>
          <p class="note">المندوب يفتح الرابط على جهازه ويوافق على مشاركة موقعه. شارك الرابط مع المندوب فقط.</p>
          <div class="live-tracking-actions">
            <button class="button button-yellow live-copy" type="button">انسخ الرابط</button>
            <button class="button button-outline live-revoke" type="button">إنهاء المشاركة ومسح المسار</button>
          </div>
        </div>
      </section>`;
    const find = (selector) => container.querySelector(selector);
    const alert = find('.live-tracking-message');
    const status = find('.live-tracking-status');
    const start = find('.live-start');
    const share = find('.live-share');
    const linkBox = find('.live-tracking-share');
    const driverLink = linkBox.querySelector('input');
    const map = root.BananaLiveMap.mount(find('.live-tracking-map'), {
      initialCenter: areas[region] || areas.luxor, initialZoom: 14,
    });
    let session = sessions.get(orderId);
    let pending = false;
    let destroyed = false;
    let connected = false;
    let timer;
    let activeRequest;
    let lastSnapshot;
    let positionKey = '';

    function message(text) {
      alert.textContent = text;
      alert.hidden = !text;
    }

    function renderControls() {
      const endpoint = service.origin();
      start.hidden = Boolean(session);
      start.disabled = pending;
      start.textContent = pending ? 'جاري بدء المشاركة…' : 'ابدأ مشاركة المندوب';
      share.hidden = !session;
      find('.live-revoke').disabled = pending;
      if (session) {
        const fragment = new URLSearchParams({ session: session.sessionId, token: session.driverToken });
        driverLink.value = `${session.endpoint}/driver/#${fragment}`;
      } else {
        linkBox.hidden = true;
        share.setAttribute('aria-expanded', 'false');
        driverLink.value = '';
        status.textContent = endpoint ? 'ابدأ جلسة وابعث الرابط للمندوب.' : 'اضبط عنوان خادم بنانا لبدء التتبع.';
      }
    }

    function updateMap(snapshot) {
      const positions = Array.isArray(snapshot?.positions) ? snapshot.positions.slice(-250) : [];
      const last = Date.parse(positions.at(-1)?.recordedAt);
      const hasFix = Number.isFinite(last);
      const fresh = connected && hasFix && Date.now() - last <= 30000;
      const mapStatus = snapshot?.status === 'delivered' ? 'ended'
        : fresh ? 'live' : hasFix ? 'stale' : 'waiting';
      const key = JSON.stringify([mapStatus, positions]);
      if (positionKey !== key) {
        map.update({ positions, status: mapStatus });
        positionKey = key;
      }
      const orderLabel = labels[snapshot?.status] || 'في انتظار تحديث الطلب';
      if (!hasFix) {
        status.textContent = `${orderLabel} · في انتظار أول موقع من المندوب`;
      } else {
        const signal = fresh && snapshot?.status !== 'delivered' ? 'موقع حديث' : 'آخر موقع وارد';
        status.textContent = `${orderLabel} · ${signal} الساعة ${formatter.format(last)}`;
      }
    }

    function clearSession(text) {
      sessions.delete(orderId);
      saveSessions();
      session = undefined;
      lastSnapshot = undefined;
      connected = false;
      updateMap(null);
      renderControls();
      message(text);
    }

    function tickLater() {
      if (!destroyed && session && session.status !== 'delivered' && !document.hidden) {
        clearTimeout(timer);
        timer = setTimeout(poll, 4000);
      }
    }

    async function poll() {
      if (destroyed || pending || activeRequest || !session || document.hidden) return;
      if (Date.parse(session.expiresAt) <= Date.now()) {
        clearSession('انتهت جلسة التتبع. ابدأ جلسة جديدة عند الحاجة.');
        return;
      }
      const controller = new AbortController();
      const activeSession = session;
      activeRequest = controller;
      try {
        const snapshot = await service.request('/api/tracking/sessions/' + activeSession.sessionId, {
          endpoint: activeSession.endpoint,
          token: activeSession.customerToken,
          signal: controller.signal,
        });
        if (destroyed || activeSession !== session || controller.signal.aborted) return;
        if (!snapshot || snapshot.orderId !== orderId || !Object.hasOwn(stages, snapshot.status)) {
          throw new Error('Invalid tracking response.');
        }
        connected = true;
        lastSnapshot = snapshot;
        if (session.status !== snapshot.status) {
          session.status = snapshot.status;
          saveSessions();
        }
        onStatus?.(snapshot.status);
        updateMap(snapshot);
        message('');
      } catch (error) {
        if (destroyed || activeSession !== session || controller.signal.aborted) return;
        connected = false;
        if ([401, 403, 404, 410].includes(error?.status)) {
          clearSession('الجلسة انتهت أو الرابط اتلغى. تقدر تبدأ جلسة جديدة.');
          return;
        }
        updateMap(lastSnapshot);
        message('الاتصال مؤقتًا غير متاح. هنحاول تاني.');
      } finally {
        if (activeRequest === controller) activeRequest = undefined;
        tickLater();
      }
    }

    async function begin() {
      if (pending || session) return;
      const endpoint = service.origin();
      if (!endpoint) {
        onSetup?.();
        return;
      }
      pending = true;
      message('');
      renderControls();
      try {
        const record = { ...await service.request('/api/tracking/sessions', { method: 'POST', body: { orderId }, endpoint }), endpoint };
        if (!validSession(record)) throw new Error('Invalid tracking session.');
        sessions.set(orderId, record);
        saveSessions();
        if (destroyed) return;
        session = record;
        linkBox.hidden = false;
        share.setAttribute('aria-expanded', 'true');
      } catch {
        if (!destroyed) message('تعذّر بدء المشاركة. راجع عنوان الخادم والاتصال وحاول مرة تانية.');
      } finally {
        pending = false;
        if (!destroyed) {
          renderControls();
          poll();
        }
      }
    }

    async function revoke() {
      if (pending || !session) return;
      pending = true;
      clearTimeout(timer);
      activeRequest?.abort();
      renderControls();
      const current = session;
      try {
        await service.request('/api/tracking/sessions/' + current.sessionId, {
          method: 'DELETE', endpoint: current.endpoint, token: current.customerToken,
        });
        if (destroyed) {
          sessions.delete(orderId);
          saveSessions();
          return;
        }
        clearSession('تم إنهاء المشاركة ومسح المسار.');
      } catch (error) {
        if ([404, 410].includes(error?.status)) {
          sessions.delete(orderId);
          saveSessions();
          if (!destroyed) clearSession('انتهت جلسة المشاركة.');
        } else if (!destroyed) {
          message('تعذّر إيقاف المشاركة. راجع الاتصال وحاول مرة تانية.');
        }
      } finally {
        pending = false;
        if (!destroyed) {
          renderControls();
          poll();
        }
      }
    }

    async function copy() {
      try {
        await navigator.clipboard.writeText(driverLink.value);
        if (!destroyed) message('تم نسخ رابط المندوب.');
      } catch {
        driverLink.focus();
        driverLink.select();
        message('الرابط متحدد. انسخه وأرسله للمندوب.');
      }
    }

    function onVisibility() {
      if (document.hidden) clearTimeout(timer);
      else poll();
    }

    start.addEventListener('click', begin);
    share.addEventListener('click', () => {
      linkBox.hidden = !linkBox.hidden;
      share.setAttribute('aria-expanded', String(!linkBox.hidden));
    });
    find('.live-demo').addEventListener('click', onDemo);
    find('.live-setup').addEventListener('click', onSetup);
    find('.live-copy').addEventListener('click', copy);
    find('.live-revoke').addEventListener('click', revoke);
    document.addEventListener('visibilitychange', onVisibility);
    updateMap(null);
    renderControls();
    if (session) {
      status.textContent = 'جاري الاتصال بجلسة المندوب…';
      poll();
    }
    return {
      refresh: renderControls,
      destroy() {
        destroyed = true;
        clearTimeout(timer);
        activeRequest?.abort();
        document.removeEventListener('visibilitychange', onVisibility);
        map.destroy();
      },
    };
  }

  root.BananaLiveTracking = Object.freeze({ mount, orderStatus });
})(globalThis);
