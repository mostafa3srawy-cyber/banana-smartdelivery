(function (root) {
  'use strict';

  const maximumSourceBytes = 20 * 1024 * 1024;
  const maximumPhotoBytes = 256 * 1024;
  const maximumPhotoSide = 1600;
  const jpegFrames = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  const photoTypes = 'image/jpeg,image/png';

  function photoError(code) {
    return Object.assign(new Error(code), { code });
  }

  function imageHeader(buffer) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    if (bytes.length >= 24 && bytes.subarray(0, 8).every((value, index) => value === [137, 80, 78, 71, 13, 10, 26, 10][index]) &&
        view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452) {
      return { mimeType: 'image/png', width: view.getUint32(16), height: view.getUint32(20) };
    }
    if (bytes.length < 9 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
    let marker = 2;
    while (marker + 3 < bytes.length && bytes[marker] === 0xff) {
      while (bytes[marker] === 0xff) marker++;
      if (marker + 2 >= bytes.length) break;
      const kind = bytes[marker++];
      if (kind === 0xda || kind === 0xd9) break;
      if (kind === 0x01 || (kind >= 0xd0 && kind <= 0xd7)) continue;
      const length = view.getUint16(marker);
      if (length < 2 || marker + length > bytes.length) break;
      if (jpegFrames.has(kind) && length >= 8) {
        return { mimeType: 'image/jpeg', width: view.getUint16(marker + 5), height: view.getUint16(marker + 3) };
      }
      marker += length;
    }
    return null;
  }

  async function preparePhoto(file) {
    if (file.size > maximumSourceBytes) throw photoError('photoTooLarge');
    const info = imageHeader(await file.arrayBuffer());
    if (!info || !info.width || !info.height) throw photoError('photoInvalid');
    if (info.width > 12000 || info.height > 12000 || info.width * info.height > 40000000) {
      throw photoError('photoTooLarge');
    }
    const source = new Blob([file], { type: info.mimeType });
    const sourceURL = URL.createObjectURL(source);
    const image = new Image();
    image.src = sourceURL;
    try {
      await image.decode();
      if (info.mimeType === 'image/jpeg' && source.size <= maximumPhotoBytes &&
          Math.max(info.width, info.height) <= maximumPhotoSide) {
        return { blob: source, original: true };
      }
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw photoError('photoInvalid');
      for (const side of [1100, 820]) {
        const scale = Math.min(1, side / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        for (const quality of [0.85, 0.68, 0.51]) {
          const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
          if (blob?.type === 'image/jpeg' && blob.size <= maximumPhotoBytes) return { blob, original: false };
        }
      }
      throw photoError('photoTooLarge');
    } finally {
      URL.revokeObjectURL(sourceURL);
    }
  }

  async function photoPayload(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const parts = [];
    for (let index = 0; index < bytes.length; index += 16384) {
      parts.push(String.fromCharCode(...bytes.subarray(index, index + 16384)));
    }
    return { mimeType: 'image/jpeg', base64: btoa(parts.join('')) };
  }

  function requestId() {
    return root.crypto.randomUUID?.() ||
      Array.from(root.crypto.getRandomValues(new Uint8Array(16)), (value) => value.toString(16).padStart(2, '0')).join('');
  }

  function mount(container, {
    getContext, getOrders, getLocale, getSupportOrder, fetchOrder, submitClaim,
    onSuccess, openTracking, openConnection, openOrders,
  } = {}) {
    if (!container) return null;
    container.classList.add('support-workflow');
    const loadOrder = getSupportOrder || fetchOrder;
    let epoch = 0;
    let photoEpoch = 0;
    let controller = null;
    let order;
    let copy;
    let snapshot;
    let page;
    let reason;
    let selectedId;
    let quantity;
    let photo;
    let processingPhoto;
    let pending;
    let receipt;
    let alert;
    let formatter;
    let number;

    function getItem() {
      return snapshot?.items?.find(({ productId }) => productId === selectedId);
    }

    function releasePhoto() {
      photoEpoch++;
      processingPhoto = false;
      if (photo) URL.revokeObjectURL(photo.url);
      photo = null;
    }

    function onLeave() {
      epoch++;
      controller?.abort();
      controller = null;
      releasePhoto();
      pending = null;
      snapshot = null;
      receipt = null;
      order = null;
      container.replaceChildren();
    }

    function button(label, action, style = 'outline') {
      return `<button class="button button-${style}" data-support-action="${action}" type="button">${label}</button>`;
    }

    function setText(selector, text) {
      const element = container.querySelector(selector);
      if (element) element.textContent = text;
    }

    function photoMarkup(isReview) {
      if (reason !== 'damaged') return '';
      return `<div class="support-photo">
        <h3>${copy.photo}</h3>
        ${photo ? `<img class="support-preview" alt="${copy.photo}"><p class="support-note">${photo.original ? copy.photoOriginal : copy.photoConverted}</p>` : ''}
        ${isReview ? '' : `<p class="support-note">${processingPhoto ? copy.photoProcessing : copy.photoHint}</p>
          <div class="support-buttons">
            ${root.BananaAndroidNative ? '' : `<label class="button button-outline support-file-button"><input class="support-file" type="file" accept="${photoTypes}" capture="environment">${copy.takePhoto}</label>`}
            <label class="button button-outline support-file-button"><input class="support-file" type="file" accept="${photoTypes}">${copy.choosePhoto}</label>
            ${photo ? button(copy.removePhoto, 'remove-photo') : ''}
          </div>`}
      </div>`;
    }

    function renderClaim(claim) {
      const knownStatus = { credited: copy.credited, review: copy.pending, rejected: copy.rejected };
      const entry = document.createElement('li');
      entry.className = 'support-result';
      const title = document.createElement('strong');
      title.setAttribute('dir', 'auto');
      title.textContent = `${claim.productName} × ${number.format(claim.quantity)}`;
      const meta = document.createElement('span');
      meta.className = 'support-note';
      meta.textContent = claim.reason === 'damaged' ? copy.damaged : copy.missing;
      const status = document.createElement('span');
      status.className = 'support-status';
      status.dataset.status = Object.hasOwn(knownStatus, claim.status) ? claim.status : 'review';
      status.textContent = knownStatus[status.dataset.status];
      entry.append(title, meta, status);
      if (claim.status === 'credited' && typeof claim.amountEgp === 'number' && Number.isFinite(claim.amountEgp)) {
        const amount = document.createElement('bdi');
        amount.className = 'support-amount';
        amount.textContent = formatter.format(claim.amountEgp);
        entry.append(amount);
      }
      if (claim.evidenceReceived) {
        const evidence = document.createElement('span');
        evidence.className = 'support-note';
        evidence.textContent = copy.photoReceived;
        entry.append(evidence);
      }
      if (typeof claim.id === 'string') {
        const ref = document.createElement('span');
        ref.className = 'support-note support-ref';
        const id = document.createElement('bdi');
        id.textContent = claim.id;
        ref.append(copy.reference, ' ', id);
        entry.append(ref);
      }
      return entry;
    }

    function renderHistory() {
      const list = container.querySelector('.support-history-list');
      if (!list) return;
      const claims = Array.isArray(snapshot?.claims) ? snapshot.claims : [];
      for (const claim of claims) list.append(renderClaim(claim));
      if (!claims.length) {
        const item = document.createElement('li');
        item.className = 'support-note';
        item.textContent = copy.noHistory;
        list.append(item);
      }
      if (receipt) container.querySelector('.support-receipt-list').append(renderClaim(receipt));
    }

    function renderFields() {
      const product = container.querySelector('#support-product');
      if (!product) return;
      for (const item of snapshot.items) {
        const option = document.createElement('option');
        option.value = item.productId;
        option.textContent = `${item.productName} · ${number.format(item.refundableQuantity)}`;
        option.disabled = item.refundableQuantity < 1;
        product.append(option);
      }
      product.value = selectedId;
      const amount = container.querySelector('#support-quantity');
      const limit = Math.min(getItem()?.refundableQuantity || 0, 99);
      for (let count = 1; count <= limit; count++) {
        const option = document.createElement('option');
        option.value = count;
        option.textContent = number.format(count);
        amount.append(option);
      }
      amount.disabled = limit < 1;
      if (limit) amount.value = quantity;
    }

    function mainMarkup() {
      if (!order) return `<section class="support-card"><p>${copy.empty}</p></section>`;
      if (page === 'locked') return `<section class="support-card"><p>${copy.deliveredOnly}</p></section>`;
      if (page === 'loading') return `<section class="support-card" role="status">${copy.loading}</section>`;
      if (page === 'error') return `<section class="support-card"><p role="status">${copy.loadFailed}</p>
        <div class="support-buttons">${button(copy.retry, 'refresh')}${openConnection ? button(copy.connect, 'connect') : ''}</div></section>`;

      let content;
      if (page === 'receipt') {
        content = `<section class="support-card" role="status">
          <h2 id="support-step" tabindex="-1">${copy.receipt}</h2>
          <ul class="support-receipt-list"></ul>
          ${button(copy.update, 'refresh')}
        </section>`;
      } else if (page === 'review' || page === 'sending') {
        const sending = page === 'sending';
        content = `<form class="support-card" data-support-form="submit" aria-busy="${sending}">
          <h2 id="support-step" tabindex="-1">${copy.review}</h2>
          <p class="support-note">${copy.reviewIntro}</p>
          <dl class="support-summary">
            <dt>${copy.item}</dt><dd id="support-selected-item" dir="auto"></dd>
            <dt>${copy.quantity}</dt><dd>${number.format(quantity)}</dd>
            <dt>${copy.chooseReason}</dt><dd>${copy[reason]}</dd>
          </dl>
          ${photoMarkup(true)}
          <p class="support-alert" role="alert" tabindex="-1" hidden></p>
          <div class="support-buttons">
            <button class="button button-yellow" type="submit" ${sending ? 'disabled' : ''}>${sending ? copy.sending : copy.send}</button>
            <button class="button button-outline" data-support-action="edit" type="button" ${sending ? 'disabled' : ''}>${copy.edit}</button>
            ${alert ? button(copy.update, 'refresh') : ''}
          </div>
        </form>`;
      } else if (!snapshot?.items?.some(({ refundableQuantity }) => refundableQuantity > 0)) {
        content = `<section class="support-card"><p>${copy.noQuantity}</p></section>`;
      } else {
        content = `<form class="support-card" data-support-form="review" novalidate>
          <fieldset class="support-reasons">
            <legend>${copy.chooseReason}</legend>
            <label class="support-reason"><input type="radio" name="support-reason" value="missing" ${reason === 'missing' ? 'checked' : ''}>${copy.missing}</label>
            <label class="support-reason"><input type="radio" name="support-reason" value="damaged" ${reason === 'damaged' ? 'checked' : ''}>${copy.damaged}</label>
          </fieldset>
          <div class="support-fields">
            <label for="support-product">${copy.item}<select id="support-product" required><option value="">${copy.chooseItem}</option></select></label>
            <label for="support-quantity">${copy.quantity}<select id="support-quantity" required></select></label>
          </div>
          ${photoMarkup(false)}
          <p class="support-alert" role="alert" tabindex="-1" hidden></p>
          <button class="button button-yellow" type="submit" ${processingPhoto ? 'disabled' : ''}>${copy.review}</button>
        </form>`;
      }
      return `<div class="support-layout">${content}
        <section class="support-card support-history">
          <div class="support-history-head"><h2>${copy.history}</h2>${page === 'editing' ? button(copy.update, 'refresh') : ''}</div>
          ${snapshot?.mode === 'demo' ? `<p class="support-note">${copy.demo}</p>` : ''}
          <ul class="support-history-list"></ul>
        </section>
      </div>`;
    }

    function render(focusSelector) {
      container.lang = copy.tag;
      container.dir = copy.dir;
      container.innerHTML = `<header class="support-header">
        <div><h1 id="support-title" tabindex="-1">${copy.title}</h1>${order ? `<p>${copy.order} <bdi id="support-order-code"></bdi></p>` : ''}</div>
        <div class="support-buttons">${order && openTracking ? button(copy.track, 'track') : ''}${openOrders ? button(copy.back, 'back') : ''}</div>
      </header>${mainMarkup()}`;
      setText('#support-order-code', order?.id);
      setText('#support-selected-item', getItem()?.productName);
      const error = container.querySelector('.support-alert');
      if (error && alert) {
        error.textContent = copy[alert] || copy.failed;
        error.hidden = false;
      }
      const preview = container.querySelector('.support-preview');
      if (preview && photo) preview.src = photo.url;
      renderFields();
      renderHistory();
      if (focusSelector) {
        const focus = container.querySelector(focusSelector);
        focus?.focus({ preventScroll: true });
        focus?.scrollIntoView({ block: 'nearest' });
      }
    }

    async function refresh() {
      const keepReceipt = receipt?.id;
      controller?.abort();
      controller = new AbortController();
      const current = controller;
      const operation = ++epoch;
      releasePhoto();
      pending = null;
      snapshot = null;
      alert = '';
      page = 'loading';
      render();
      try {
        const result = await loadOrder(order.id, { signal: current.signal });
        if (operation !== epoch) return;
        if (result?.orderId !== order.id || !Array.isArray(result.items)) throw new Error('Invalid order response');
        snapshot = result;
        receipt = keepReceipt && result.claims?.find(({ id }) => id === keepReceipt);
        const item = getItem();
        if (!item || item.refundableQuantity < 1) selectedId = '';
        quantity = Math.min(quantity, item?.refundableQuantity || 1);
        page = receipt ? 'receipt' : 'editing';
      } catch {
        if (operation !== epoch) return;
        page = 'error';
      } finally {
        if (operation === epoch) {
          controller = null;
          render();
        }
      }
    }

    function open(orderId, initialReason) {
      onLeave();
      const context = getContext?.(orderId) || {};
      order = context.order || getOrders?.().find(({ id }) => id === orderId);
      if (order?.id !== orderId) order = null;
      copy = root.BananaSupportLanguages.get(getLocale?.() || context.locale || context.language || 'ar-EG');
      formatter = new Intl.NumberFormat(copy.tag, { style: 'currency', currency: 'EGP' });
      number = new Intl.NumberFormat(copy.tag);
      reason = initialReason === 'damaged' ? 'damaged' : 'missing';
      selectedId = '';
      quantity = 1;
      alert = '';
      if (!order || order.stage !== 3) {
        page = 'locked';
        render();
        return;
      }
      if (typeof loadOrder !== 'function') {
        page = 'error';
        render();
        return;
      }
      refresh();
    }

    async function receivePhoto(file) {
      releasePhoto();
      pending = null;
      alert = '';
      const operation = photoEpoch;
      processingPhoto = true;
      render();
      try {
        const prepared = await preparePhoto(file);
        if (operation !== photoEpoch) return;
        photo = { ...prepared, url: URL.createObjectURL(prepared.blob) };
      } catch (error) {
        if (operation !== photoEpoch) return;
        alert = error?.code === 'photoTooLarge' ? 'photoTooLarge' : 'photoInvalid';
      } finally {
        if (operation === photoEpoch) {
          processingPhoto = false;
          render();
        }
      }
    }

    function review() {
      if (processingPhoto) return;
      if (!getItem() || quantity < 1 || quantity > getItem().refundableQuantity) {
        alert = 'chooseItem';
      } else if (reason === 'damaged' && !photo) {
        alert = 'photoRequired';
      } else {
        pending ??= { productId: selectedId, quantity, reason, requestId: requestId() };
        alert = '';
        page = 'review';
      }
      render(page === 'review' ? '#support-step' : '.support-alert');
    }

    async function submit() {
      if (page !== 'review' || !pending || typeof submitClaim !== 'function') return;
      const operation = ++epoch;
      const upload = photo?.blob;
      controller = new AbortController();
      const current = controller;
      page = 'sending';
      alert = '';
      render();
      try {
        if (upload && !pending.photo) {
          const image = await photoPayload(upload);
          if (operation !== epoch) return;
          pending.photo = image;
        }
        const result = await submitClaim(order.id, pending, { signal: current.signal });
        if (operation !== epoch) return;
        if (!result?.claim || result.order?.orderId !== order.id || !Array.isArray(result.order.items)) {
          throw new Error('Invalid claim response');
        }
        snapshot = result.order;
        receipt = result.claim;
        pending = null;
        page = 'receipt';
        releasePhoto();
        onSuccess?.(result);
      } catch (error) {
        if (operation !== epoch) return;
        page = 'review';
        const code = error?.code;
        if (code === 'quantity_exceeded') alert = 'quantityExceeded';
        else if (code === 'order_expired' || code === 'invalid_token') alert = 'expired';
        else if (code === 'photo_required') alert = 'photoRequired';
        else if (code === 'photo_too_large' || code === 'photo_dimensions') alert = 'photoTooLarge';
        else if (code === 'invalid_photo' || code === 'photo_invalid' || code === 'photo_type_mismatch' || code === 'photo_unsupported') alert = 'photoInvalid';
        else alert = 'failed';
      } finally {
        if (operation === epoch) {
          controller = null;
          render(page === 'receipt' ? '#support-step' : '.support-alert');
        }
      }
    }

    container.addEventListener('click', (event) => {
      const action = event.target.closest('[data-support-action]')?.dataset.supportAction;
      if (action === 'track' && order) openTracking?.(order.id);
      if (action === 'back') openOrders?.();
      if (action === 'connect') openConnection?.();
      if (action === 'refresh') refresh();
      if (action === 'remove-photo') {
        releasePhoto();
        pending = null;
        alert = '';
        render();
      }
      if (action === 'edit') {
        page = 'editing';
        alert = '';
        render('#support-product');
      }
    });

    container.addEventListener('change', (event) => {
      const field = event.target;
      if (page !== 'editing') return;
      if (field.name === 'support-reason' && field.checked) {
        reason = field.value === 'damaged' ? 'damaged' : 'missing';
        releasePhoto();
        pending = null;
        alert = '';
        render('input[name="support-reason"]:checked');
      } else if (field.id === 'support-product') {
        if (selectedId !== field.value) {
          selectedId = field.value;
          quantity = 1;
          pending = null;
          alert = '';
          render('#support-product');
        }
      } else if (field.id === 'support-quantity') {
        quantity = Number(field.value);
        pending = null;
      } else if (field.matches('.support-file') && field.files?.[0]) {
        receivePhoto(field.files[0]);
      }
    });

    container.addEventListener('submit', (event) => {
      const form = event.target.dataset.supportForm;
      if (!form) return;
      event.preventDefault();
      if (form === 'review' && page === 'editing') review();
      if (form === 'submit') submit();
    });

    return { open, onLeave };
  }

  root.BananaSupportUI = Object.freeze({ mount });
})(globalThis);
