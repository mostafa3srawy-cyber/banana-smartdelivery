(function (root) {
  'use strict';

  const service = root.BananaService;
  const storageKey = 'banana-support-receipts-v1';
  const orderPattern = /^BN-[A-Z0-9]{6}$/;
  const proofs = new Map();
  const inFlight = new Map();

  function validProof(record) {
    return record && orderPattern.test(record.orderId) && /^[a-f0-9]{32}$/.test(record.proofId) &&
      /^[a-f0-9]{64}$/.test(record.supportToken) && Date.parse(record.expiresAt) > Date.now() &&
      typeof record.endpoint === 'string';
  }

  function keyFor(orderId, endpoint) {
    return `${endpoint}/${orderId}`;
  }

  try {
    const records = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(records)) {
      for (const record of records.slice(-60)) {
        if (validProof(record) && service.normalizeOrigin(record.endpoint) === record.endpoint) {
          proofs.set(keyFor(record.orderId, record.endpoint), record);
        }
      }
    }
  } catch {
    // A clean receipt cache still allows new demo claims.
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify([...proofs.values()].filter(validProof).slice(-60)));
    } catch {
      // The receipt is usable for this session.
    }
  }

  function assertDelivered(order) {
    if (!order || !orderPattern.test(order.id) || order.stage !== 3 || !Array.isArray(order.stores)) {
      throw Object.assign(new Error('Order must be delivered.'), { code: 'order_not_delivered' });
    }
  }

  async function proofFor(order, endpoint) {
    assertDelivered(order);
    const key = keyFor(order.id, endpoint);
    const cached = proofs.get(key);
    if (validProof(cached)) return cached;
    if (inFlight.has(key)) return inFlight.get(key);
    const pending = (async () => {
      const quantities = new Map();
      for (const store of order.stores) {
        for (const item of store.items) quantities.set(item.id, (quantities.get(item.id) || 0) + item.quantity);
      }
      const items = [...quantities].map(([productId, quantity]) => ({ productId, quantity }));
      const result = await service.request('/api/support/demo-orders', {
        method: 'POST', endpoint, body: { orderId: order.id, items },
      });
      const record = {
        endpoint, orderId: order.id, proofId: result?.proofId, supportToken: result?.supportToken, expiresAt: result?.expiresAt,
      };
      if (result?.mode !== 'demo' || result?.orderId !== order.id || !validProof(record)) {
        throw Object.assign(new Error('Invalid support receipt.'), { code: 'invalid_receipt' });
      }
      proofs.set(key, record);
      save();
      return record;
    })();
    inFlight.set(key, pending);
    try {
      return await pending;
    } finally {
      inFlight.delete(key);
    }
  }

  function abortIfNeeded(signal) {
    if (signal?.aborted) throw new DOMException('Request aborted.', 'AbortError');
  }

  async function getOrder(order, { signal } = {}) {
    abortIfNeeded(signal);
    const endpoint = service.origin();
    const proof = await proofFor(order, endpoint);
    abortIfNeeded(signal);
    try {
      return await service.request('/api/support/orders/' + proof.proofId, {
        token: proof.supportToken, endpoint, signal,
      });
    } catch (error) {
      if ([404, 410].includes(error.status)) {
        proofs.delete(keyFor(order.id, endpoint));
        save();
      }
      throw error;
    }
  }

  async function submitClaim(order, payload, { signal } = {}) {
    abortIfNeeded(signal);
    const endpoint = service.origin();
    const proof = await proofFor(order, endpoint);
    abortIfNeeded(signal);
    return service.request('/api/support/orders/' + proof.proofId + '/claims', {
      method: 'POST', body: payload, token: proof.supportToken, endpoint, signal,
    });
  }

  root.BananaSupportService = Object.freeze({ getOrder, submitClaim });
})(globalThis);
