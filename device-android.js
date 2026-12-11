(function () {
  'use strict';

  const native = window.BananaAndroidNative;
  if (!native || typeof native.request !== 'function') return;

  const requests = new Map();
  const session = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let sequence = 0;

  window.BananaDevice = Object.freeze({
    supportsInAppVoice: true,
    request(kind, payload = {}) {
      return new Promise((resolve, reject) => {
        const id = `${session}-${++sequence}`;
        requests.set(id, { resolve, reject });
        try {
          native.request(id, kind, JSON.stringify(payload));
        } catch (error) {
          requests.delete(id);
          const unavailable = new Error('Android device feature is unavailable.');
          unavailable.code = 'unavailable';
          reject(unavailable);
        }
      });
    },
  });

  window.bananaAndroidComplete = (id, response) => {
    const request = requests.get(id);
    if (!request) return;
    requests.delete(id);
    if (response.ok) {
      request.resolve(response.value);
      return;
    }
    const error = new Error(response.message);
    error.code = response.code;
    request.reject(error);
  };
}());
