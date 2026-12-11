(function (root) {
  'use strict';

  const storageKey = 'banana-service-origin-v1';
  const packagedOrigin = 'https://appassets.androidplatform.net';
  const webOrigin = /^https?:$/.test(location.protocol) && location.origin !== packagedOrigin ? location.origin : '';
  const loopback = /^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/;
  const bundled = location.origin === packagedOrigin || location.protocol === 'file:';
  const mobileOrigin = 'https://banana-production-05248f24.up.railway.app';
  // التطبيق المثبّت بيتكلم مع خادم بنانا الأساسي. صفحة ويب مستضافة مش عند الخادم مابتبعتش طلب /api من نفس الاستضافة
  // (كان بيرجع 404)، وبتبدأ ببيانات المتاجر المرفقة لحد ما المستخدم يحدد عنوان الخادم من الإعدادات.
  const defaultOrigin = bundled ? mobileOrigin : webOrigin === mobileOrigin ? webOrigin : '';
  const codeFormat = /^[A-Za-z0-9_-]{24,128}$/;
  let accessCode = '';
  let selected = '';

  try {
    selected = normalizeOrigin(localStorage.getItem(storageKey) || '');
  } catch {
    // An invalid or unavailable saved address is ignored.
  }

  function normalizeOrigin(value) {
    const text = String(value || '').trim();
    if (!text) return '';
    let url;
    try {
      url = new URL(text);
    } catch {
      throw new Error('اكتب عنوان الخادم كاملًا، مثال https://example.com');
    }
    const localPreview = loopback.test(url.origin) && url.origin === webOrigin;
    if ((url.protocol !== 'https:' && !localPreview) || url.username || url.password || url.search || url.hash ||
        url.pathname !== '/' || url.origin === packagedOrigin) {
      throw new Error('استخدم عنوان HTTPS للخادم من غير مسار أو بيانات دخول.');
    }
    return url.origin;
  }

  function origin() {
    return selected || defaultOrigin;
  }

  function configure(address, code) {
    const nextOrigin = normalizeOrigin(address);
    const nextCode = typeof code === 'string' ? code.trim() : '';
    if (nextCode && !codeFormat.test(nextCode)) throw new Error('تأكد من رمز الوصول لخدمة المساعد.');
    if (nextCode && !(nextOrigin || defaultOrigin)) throw new Error('أدخل عنوان الخادم للمساعد المتصل.');
    selected = nextOrigin;
    accessCode = nextCode;
    try {
      if (selected) localStorage.setItem(storageKey, selected);
      else localStorage.removeItem(storageKey);
    } catch {
      return false;
    }
    return true;
  }

  function fail(status, message) {
    return Object.assign(new Error(message), { status });
  }

  async function request(path, { method = 'GET', body, token, endpoint = origin(), signal } = {}) {
    if (!endpoint) throw fail(0, 'اربط التطبيق بخادم بنانا أولًا.');
    if (signal?.aborted) throw fail(0, 'اتلغى الطلب.');
    let status;
    let data;
    if (typeof root.BananaDevice?.request === 'function' && !loopback.test(endpoint)) {
      ({ status, data } = await root.BananaDevice.request('api', { origin: endpoint, path, method, token, body }));
    } else {
      const controller = new AbortController();
      const abort = () => controller.abort();
      if (signal?.aborted) abort();
      signal?.addEventListener('abort', abort, { once: true });
      const timer = setTimeout(abort, 12000);
      try {
        const headers = { Accept: 'application/json' };
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        if (token) headers.Authorization = `Bearer ${token}`;
        const response = await fetch(endpoint + path, {
          method, headers, body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal, credentials: 'omit', redirect: 'error', cache: 'no-store',
          referrerPolicy: 'no-referrer',
        });
        status = response.status;
        data = response.status === 204 ? null : await response.json();
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
      }
    }

    if (signal?.aborted) throw fail(0, 'اتلغى الطلب.');
    if (!Number.isInteger(status) || status < 200 || status >= 300) {
      throw fail(status, 'الخادم لم يكمل الطلب.');
    }
    return data;
  }

  function connectionOptions() {
    return { inventory: Boolean(origin()), assistant: Boolean(origin() && accessCode) };
  }

  function getInventory({ query }, { signal } = {}) {
    const text = String(query || '').trim().slice(0, 160);
    if (!origin() || !text) return Promise.resolve(null);
    return request('/api/inventory?q=' + encodeURIComponent(text), { signal });
  }

  async function askGeneral(question, { signal } = {}) {
    if (!connectionOptions().assistant) throw fail(0, 'خدمة الأسئلة العامة محتاجة ربط من إعدادات التطبيق.');
    const data = await request('/api/assistant', {
      method: 'POST', token: accessCode, body: { question }, signal,
    });
    if (!data || typeof data.answer !== 'string' || !data.answer.trim()) {
      throw fail(502, 'الرد من خدمة المساعد مش متاح دلوقتي.');
    }
    return data;
  }

  root.BananaService = Object.freeze({ origin, configure, normalizeOrigin, request, connectionOptions, getInventory, askGeneral });
})(globalThis);
