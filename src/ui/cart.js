// Shopping Cart Drawer, Ethiopian Checkout (Telebirr / CBE / Bank / COD), Receipt & Order History
import {
  BRANCHES,
  DELIVERY_ZONES,
  PAYMENT_METHODS,
  PROMO_CODES,
  STORE_INFO,
  formatETB,
} from '../data/products.js';
import { t } from '../data/i18n.js';
import { ICONS, escapeHtml } from './hud.js';

export function computeCartTotals(cart, promoCode, deliveryMode, deliveryZoneId) {
  const rawTotal = cart.reduce((s, item) => s + item.unitPrice * item.qty, 0);
  const promoKey = promoCode ? promoCode.toUpperCase() : '';
  const candidate = promoKey && Object.hasOwn(PROMO_CODES, promoKey) ? PROMO_CODES[promoKey] : null;
  // Require at least 2 items for BUNDLE5 discount
  const promo = candidate && (promoKey !== 'BUNDLE5' || cart.length >= 2) ? candidate : null;
  const discount = promo ? Math.round(rawTotal * promo.discount) : 0;
  const afterDiscount = Math.max(0, rawTotal - discount);
  // Ethiopian VAT-inclusive receipt breakdown (15%)
  const subtotalExVat = Math.round(afterDiscount / (1 + STORE_INFO.vatRate));
  const vat = afterDiscount - subtotalExVat;

  let deliveryFee = 0;
  const zone = DELIVERY_ZONES.find((z) => z.id === deliveryZoneId) || DELIVERY_ZONES[0];
  if (deliveryMode === 'delivery' && cart.length > 0) {
    deliveryFee = afterDiscount >= zone.freeOver ? 0 : zone.fee;
  }
  const grandTotal = afterDiscount + deliveryFee;
  return { rawTotal, discount, promo, subtotalExVat, vat, deliveryFee, grandTotal, zone };
}

function normalizeEthiopianPhone(raw) {
  const digits = raw.replace(/[^\d+]/g, '');
  if (/^\+?251[79]\d{8}$/.test(digits)) {
    const core = digits.replace(/^\+?251/, '');
    return `+251 ${core.slice(0, 2)} ${core.slice(2, 5)} ${core.slice(5)}`;
  }
  if (/^0[79]\d{8}$/.test(digits)) {
    const core = digits.slice(1);
    return `+251 ${core.slice(0, 2)} ${core.slice(2, 5)} ${core.slice(5)}`;
  }
  return null;
}

export function renderCartDrawer(container, state, actions) {
  if (!state.cartOpen) {
    container.classList.remove('open');
    return;
  }
  const { lang, currency, cart, promoCode } = state;
  const totals = computeCartTotals(cart, promoCode, 'delivery', state.deliveryZoneId);
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);

  container.innerHTML = `
    <div class="drawer-backdrop" id="cart-backdrop">
      <aside class="drawer-panel" role="dialog" aria-modal="true" aria-label="${t(lang, 'cart')}">
        <div class="modal-head">
          <div>
            <h2>${t(lang, 'cart')} (${itemCount})</h2>
            <p class="muted">${STORE_INFO.name} · Bahir Dar</p>
          </div>
          <button class="icon-btn" id="cart-close">${ICONS.close}</button>
        </div>

        <div class="drawer-body">
          ${cart.length === 0 ? `
            <div class="empty-state">
              <p>${t(lang, 'emptyCart')}</p>
              <button class="btn-primary" id="cart-browse">${t(lang, 'catalog')}</button>
            </div>
          ` : `
            <div class="cart-list">
              ${cart.map((item) => `
                <div class="cart-item">
                  <div class="cart-item-info">
                    <strong>${escapeHtml(item.name)}</strong>
                    <span class="muted">${escapeHtml(item.colorName)} · ${escapeHtml(item.optionLabel)}</span>
                    <div class="cart-item-price">${formatETB(item.unitPrice * item.qty, currency)}</div>
                  </div>
                  <div class="cart-qty">
                    <button class="qty-btn" data-qty-dec="${escapeHtml(item.key)}" aria-label="Decrease quantity">−</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" data-qty-inc="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button>
                    <button class="icon-btn sm" data-qty-del="${escapeHtml(item.key)}" title="Remove">${ICONS.trash}</button>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="promo-box">
              <input type="text" id="promo-input" placeholder="${t(lang, 'promoPlaceholder')}" value="${escapeHtml(promoCode || '')}" />
              ${promoCode ? `<button class="btn-outline" id="promo-clear" title="Clear promo">×</button>` : ''}
              <button class="btn-outline" id="promo-apply">${t(lang, 'apply')}</button>
            </div>
            ${totals.promo ? `<div class="promo-ok">✓ ${escapeHtml(totals.promo.label)} applied</div>` : ''}

            <div class="totals-box">
              <div><span>${t(lang, 'subtotal')} (ex-VAT)</span><span>${formatETB(totals.subtotalExVat, currency)}</span></div>
              <div><span>${t(lang, 'vat')}</span><span>${formatETB(totals.vat, currency)}</span></div>
              ${totals.discount > 0 ? `<div class="saving-line"><span>${t(lang, 'discount')}</span><strong>-${formatETB(totals.discount, currency)}</strong></div>` : ''}
              <div><span>${t(lang, 'delivery')} (${escapeHtml(totals.zone.city.split('—')[0].trim())})</span><span>${totals.deliveryFee === 0 ? t(lang, 'free') : formatETB(totals.deliveryFee, currency)}</span></div>
              <div class="total-line"><span>${t(lang, 'total')}</span><strong>${formatETB(totals.grandTotal, currency)}</strong></div>
            </div>
          `}
        </div>

        ${cart.length > 0 ? `
          <div class="drawer-foot">
            <button class="btn-primary full" id="cart-checkout-btn">
              <span>${t(lang, 'checkout')} · ${formatETB(totals.grandTotal, currency)}</span>
            </button>
          </div>
        ` : ''}
      </aside>
    </div>
  `;

  container.classList.add('open');
  container.querySelector('#cart-close').addEventListener('click', actions.closeCart);
  container.querySelector('#cart-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'cart-backdrop') actions.closeCart();
  });
  const browse = container.querySelector('#cart-browse');
  if (browse) browse.addEventListener('click', () => { actions.closeCart(); actions.openCatalog(); });
  container.querySelectorAll('[data-qty-inc]').forEach((b) => b.addEventListener('click', () => actions.updateCartQty(b.dataset.qtyInc, 1)));
  container.querySelectorAll('[data-qty-dec]').forEach((b) => b.addEventListener('click', () => actions.updateCartQty(b.dataset.qtyDec, -1)));
  container.querySelectorAll('[data-qty-del]').forEach((b) => b.addEventListener('click', () => actions.removeCartItem(b.dataset.qtyDel)));

  const promoInput = container.querySelector('#promo-input');
  const apply = container.querySelector('#promo-apply');
  const submitPromo = () => {
    if (!promoInput) return;
    actions.applyPromo(promoInput.value.trim().toUpperCase());
  };
  if (apply) apply.addEventListener('click', submitPromo);
  if (promoInput) {
    promoInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitPromo();
      }
    });
  }
  const clearPromo = container.querySelector('#promo-clear');
  if (clearPromo) clearPromo.addEventListener('click', () => actions.applyPromo(''));

  const checkout = container.querySelector('#cart-checkout-btn');
  if (checkout) checkout.addEventListener('click', actions.openCheckout);
}

let checkoutSubmitting = false;

function generateOrderId() {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < bytes.length; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `PTR-${year}-${suffix}`;
}

export function renderCheckoutModal(modal, state, actions) {
  const { lang, currency, cart, promoCode } = state;
  const form = {
    fullName: state.user?.displayName || '',
    phone: '',
    deliveryMode: 'delivery',
    zoneId: state.deliveryZoneId || DELIVERY_ZONES[0].id,
    branchId: BRANCHES[0].id,
    address: '',
    paymentId: 'telebirr',
    tin: '',
    error: '',
  };

  const paint = () => {
    const totals = computeCartTotals(cart, promoCode, form.deliveryMode, form.zoneId);
    const pay = PAYMENT_METHODS.find((m) => m.id === form.paymentId) || PAYMENT_METHODS[0];

    modal.innerHTML = `
      <div class="modal-backdrop" id="chk-backdrop">
        <div class="modal-card wide-card" role="dialog" aria-modal="true" aria-label="${t(lang, 'checkoutTitle')}">
          <div class="modal-head">
            <div>
              <h2>${t(lang, 'checkoutTitle')}</h2>
              <p class="muted">Ethiopia-wide delivery · Official VAT Invoice · TIN ${STORE_INFO.tin}</p>
            </div>
            <button class="icon-btn" id="chk-close">${ICONS.close}</button>
          </div>

          <form class="checkout-grid" id="chk-form">
            <div class="chk-left">
              <div class="mode-switch">
                <button type="button" class="mode-btn ${form.deliveryMode === 'delivery' ? 'active' : ''}" data-dmode="delivery">${t(lang, 'deliver')}</button>
                <button type="button" class="mode-btn ${form.deliveryMode === 'pickup' ? 'active' : ''}" data-dmode="pickup">${t(lang, 'pickup')}</button>
              </div>

              <div class="form-row-2">
                <label class="field-block">
                  <span>${t(lang, 'fullName')} *</span>
                  <input type="text" required maxlength="120" id="chk-name" placeholder="Abebe Bikila" value="${escapeHtml(form.fullName)}" />
                </label>
                <label class="field-block">
                  <span>${t(lang, 'phone')} *</span>
                  <input type="tel" required maxlength="32" id="chk-phone" placeholder="+251 91 234 5678 or 0912345678" value="${escapeHtml(form.phone)}" />
                </label>
              </div>

              ${form.deliveryMode === 'delivery' ? `
                <label class="field-block">
                  <span>${t(lang, 'city')}</span>
                  <select class="select-input" id="chk-zone">
                    ${DELIVERY_ZONES.map((z) => `
                      <option value="${z.id}" ${form.zoneId === z.id ? 'selected' : ''}>
                        ${escapeHtml(z.city)} (${z.eta} · ${formatETB(z.fee, 'ETB')})
                      </option>
                    `).join('')}
                  </select>
                </label>
                <label class="field-block">
                  <span>${t(lang, 'address')} *</span>
                  <input type="text" required maxlength="240" id="chk-address" placeholder="Kebele 14, Near Papyrus Hotel, Building 2" value="${escapeHtml(form.address)}" />
                </label>
              ` : `
                <label class="field-block">
                  <span>Select Store Location</span>
                  <select class="select-input" id="chk-branch">
                    ${BRANCHES.map((b) => `<option value="${b.id}" ${form.branchId === b.id ? 'selected' : ''}>${escapeHtml(b.name)} (${escapeHtml(b.area)})</option>`).join('')}
                  </select>
                </label>
              `}

              <label class="field-block">
                <span>Company TIN (optional, for corporate tax invoice)</span>
                <input type="text" maxlength="32" id="chk-tin" placeholder="00XXXXXXXX" value="${escapeHtml(form.tin)}" />
              </label>

              <div class="section-label" style="margin-top:12px">${t(lang, 'paymentMethod')}</div>
              <div class="pay-grid">
                ${PAYMENT_METHODS.map((m) => `
                  <button type="button" class="pay-card ${form.paymentId === m.id ? 'active' : ''}" data-pay="${m.id}">
                    <div class="pay-head">
                      <strong>${lang === 'am' ? m.nameAm : m.name}</strong>
                      <span class="pay-badge">${m.badge}</span>
                    </div>
                    <p>${m.subtitle}</p>
                  </button>
                `).join('')}
              </div>

              <div class="pay-note">
                <strong>${pay.accountLabel}:</strong> <code>${pay.accountValue}</code>
              </div>

              ${form.error ? `<div class="form-error" role="alert">${escapeHtml(form.error)}</div>` : ''}
            </div>

            <div class="chk-right">
              <div class="section-label">Order Summary</div>
              <div class="chk-items">
                ${cart.map((item) => `
                  <div class="chk-item-row">
                    <span>${item.qty}× ${escapeHtml(item.name)}</span>
                    <strong>${formatETB(item.unitPrice * item.qty, currency)}</strong>
                  </div>
                `).join('')}
              </div>
              <div class="totals-box">
                <div><span>${t(lang, 'subtotal')} (ex-VAT)</span><span>${formatETB(totals.subtotalExVat, currency)}</span></div>
                <div><span>${t(lang, 'vat')}</span><span>${formatETB(totals.vat, currency)}</span></div>
                ${totals.discount > 0 ? `<div class="saving-line"><span>${t(lang, 'discount')}</span><strong>-${formatETB(totals.discount, currency)}</strong></div>` : ''}
                <div><span>${t(lang, 'delivery')}</span><span>${totals.deliveryFee === 0 ? t(lang, 'free') : formatETB(totals.deliveryFee, currency)}</span></div>
                <div class="total-line"><span>${t(lang, 'total')}</span><strong>${formatETB(totals.grandTotal, currency)}</strong></div>
              </div>
              <button type="submit" class="btn-primary full" id="chk-submit" ${checkoutSubmitting ? 'disabled' : ''}>
                <span>${checkoutSubmitting ? 'Saving order…' : `${t(lang, 'placeOrder')} · ${formatETB(totals.grandTotal, 'ETB')}`}</span>
              </button>
              <p class="tiny-note">${state.user ? 'Order receipt will be saved to your account.' : 'You will be asked to sign in with Google to save your order receipt.'}</p>
            </div>
          </form>
        </div>
      </div>
    `;

    const syncInputs = () => {
      const n = modal.querySelector('#chk-name'); if (n) form.fullName = n.value;
      const ph = modal.querySelector('#chk-phone'); if (ph) form.phone = ph.value;
      const ad = modal.querySelector('#chk-address'); if (ad) form.address = ad.value;
      const tn = modal.querySelector('#chk-tin'); if (tn) form.tin = tn.value;
    };

    modal.querySelector('#chk-close').addEventListener('click', actions.closeModal);
    modal.querySelector('#chk-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'chk-backdrop') actions.closeModal();
    });
    modal.querySelectorAll('[data-dmode]').forEach((b) => {
      b.addEventListener('click', () => { syncInputs(); form.error = ''; form.deliveryMode = b.dataset.dmode; paint(); });
    });
    modal.querySelectorAll('[data-pay]').forEach((b) => {
      b.addEventListener('click', () => { syncInputs(); form.error = ''; form.paymentId = b.dataset.pay; paint(); });
    });
    const zEl = modal.querySelector('#chk-zone');
    if (zEl) {
      zEl.addEventListener('change', (e) => {
        syncInputs();
        form.error = '';
        form.zoneId = e.target.value;
        actions.setDeliveryZone?.(form.zoneId);
        paint();
      });
    }
    const bEl = modal.querySelector('#chk-branch');
    if (bEl) bEl.addEventListener('change', (e) => { syncInputs(); form.branchId = e.target.value; });

    modal.querySelector('#chk-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (checkoutSubmitting) return;
      syncInputs();

      if (cart.length === 0) {
        form.error = 'Your cart is empty.';
        paint(); return;
      }
      if (form.fullName.trim().length < 2) {
        form.error = 'Please enter your full name.';
        paint(); return;
      }
      const normalizedPhone = normalizeEthiopianPhone(form.phone.trim());
      if (!normalizedPhone) {
        form.error = 'Please enter a valid Ethiopian phone number (e.g. +251 91 234 5678 or 0912345678).';
        paint(); return;
      }
      if (form.deliveryMode === 'delivery' && form.address.trim().length < 3) {
        form.error = 'Please enter your street, building, or landmark for delivery.';
        paint(); return;
      }

      // Enforce Cash on Delivery limits accurately
      const isBahirDarZone = form.zoneId.startsWith('bahirdar-');
      if (form.paymentId === 'cod') {
        if (form.deliveryMode === 'delivery' && !isBahirDarZone) {
          form.error = 'Cash on Delivery is available in Bahir Dar only. Please choose Telebirr, CBE Birr, or Bank Transfer.';
          paint(); return;
        }
        if (totals.grandTotal > 250000) {
          form.error = 'Cash on Delivery is limited to orders up to ETB 250,000. Please choose Telebirr, CBE Birr, or Bank Transfer.';
          paint(); return;
        }
      }

      const orderId = generateOrderId();
      const branch = BRANCHES.find((b) => b.id === form.branchId) || BRANCHES[0];
      const deliveryLabel = (
        form.deliveryMode === 'pickup'
          ? `Pickup: ${branch.name}`
          : `${totals.zone.city} — ${form.address.trim()}`
      ).slice(0, 240);

      const order = {
        id: orderId,
        date: new Date().toLocaleString('en-ET', { dateStyle: 'medium', timeStyle: 'short' }),
        customer: form.fullName.trim().slice(0, 120),
        phone: normalizedPhone,
        tin: form.tin.trim() ? form.tin.trim().slice(0, 32) : null,
        deliveryLabel,
        eta: form.deliveryMode === 'pickup' ? 'Ready in 1 hour' : totals.zone.eta,
        payment: pay.name,
        items: cart.map((i) => ({ ...i })),
        totals,
      };

      checkoutSubmitting = true;
      form.error = '';
      paint();
      try {
        const savedOrder = await actions.completeOrder(order);
        checkoutSubmitting = false;
        if (state.modalType === 'checkout') {
          renderReceiptModal(modal, savedOrder || order, state, actions);
        }
      } catch (err) {
        checkoutSubmitting = false;
        if (err?.code === 'auth/popup-blocked' || err?.code === 'auth/unauthorized-domain') {
          form.error = 'Pop-up sign-in was blocked. Please allow pop-ups or open in Safari/Chrome to sign in.';
        } else if (err?.code === 'auth/popup-closed-by-user') {
          form.error = 'Sign-in was cancelled. Tap Confirm Order when ready.';
        } else if (err?.code === 'permission-denied') {
          form.error = 'Order rejected by security rules. Please verify your info and try again.';
        } else if (state.user) {
          form.error = 'Could not save your order right now. Please check your connection and try again.';
        } else {
          form.error = 'Please sign in with Google to save and confirm your order.';
        }
        if (state.modalType === 'checkout') paint();
      }
    });
  };

  modal.classList.add('open');
  paint();
}

export function renderReceiptModal(modal, order, state, actions) {
  const { lang } = state;
  const totals = order?.totals || {};
  modal.innerHTML = `
    <div class="modal-backdrop" id="rcp-backdrop">
      <div class="modal-card compact-card receipt-card" role="dialog" aria-modal="true" aria-label="Order Receipt">
        <div class="modal-head">
          <div>
            <span class="stock-pill in">${t(lang, 'orderConfirmed')}</span>
            <h2 style="margin-top:6px">${escapeHtml(order.id)}</h2>
            <p class="muted">${t(lang, 'vatInvoice')} · ${escapeHtml(order.date)}</p>
          </div>
          <button class="icon-btn" id="rcp-close">${ICONS.close}</button>
        </div>
        <div class="modal-body">
          <div class="info-block">
            <p><strong>${STORE_INFO.name} (${STORE_INFO.nameAm})</strong> · TIN ${STORE_INFO.tin}</p>
            <p><strong>Customer:</strong> ${escapeHtml(order.customer)} · ${escapeHtml(order.phone)}</p>
            ${order.tin ? `<p><strong>Buyer TIN:</strong> ${escapeHtml(order.tin)}</p>` : ''}
            <p><strong>Fulfillment:</strong> ${escapeHtml(order.deliveryLabel)} (${escapeHtml(order.eta)})</p>
            <p><strong>Payment:</strong> ${escapeHtml(order.payment)}</p>
          </div>
          <div class="chk-items">
            ${(order.items && order.items.length > 0) ? order.items.map((i) => `
              <div class="chk-item-row">
                <span>${Number(i.qty) || 1}× ${escapeHtml(i.name)} <em class="muted">(${escapeHtml(i.colorName)})</em></span>
                <strong>${formatETB((Number(i.unitPrice) || 0) * (Number(i.qty) || 1), 'ETB')}</strong>
              </div>
            `).join('') : `<div class="chk-item-row"><span>${escapeHtml(order.itemsSummary || `${order.itemCount || 1} item(s)`)}</span></div>`}
          </div>
          <div class="totals-box">
            <div><span>Subtotal (ex-VAT)</span><span>${formatETB(totals.subtotalExVat, 'ETB')}</span></div>
            <div><span>VAT (15%)</span><span>${formatETB(totals.vat, 'ETB')}</span></div>
            ${(Number(totals.discount) || 0) > 0 ? `<div class="saving-line"><span>Discount</span><strong>-${formatETB(totals.discount, 'ETB')}</strong></div>` : ''}
            <div><span>Delivery</span><span>${(Number(totals.deliveryFee) || 0) === 0 ? 'FREE' : formatETB(totals.deliveryFee, 'ETB')}</span></div>
            <div class="total-line"><span>Grand Total Paid/Due</span><strong>${formatETB(totals.grandTotal, 'ETB')}</strong></div>
          </div>
          <div class="pcard-actions" style="margin-top:16px">
            <button class="btn-outline" id="rcp-print">Print Receipt</button>
            <button class="btn-primary" id="rcp-done">Back to 3D Showroom</button>
          </div>
        </div>
      </div>
    </div>
  `;
  modal.classList.add('open');
  modal.querySelector('#rcp-close').addEventListener('click', actions.closeModal);
  modal.querySelector('#rcp-done').addEventListener('click', actions.closeModal);
  modal.querySelector('#rcp-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'rcp-backdrop') actions.closeModal();
  });
  modal.querySelector('#rcp-print').addEventListener('click', () => window.print());
}

export function renderOrdersModal(modal, state, actions) {
  modal.innerHTML = `
    <div class="modal-backdrop" id="ord-backdrop">
      <div class="modal-card compact-card" role="dialog" aria-modal="true" aria-label="${t(state.lang, 'orders')}">
        <div class="modal-head">
          <div>
            <h2>${t(state.lang, 'orders')} (${state.orders.length})</h2>
            <p class="muted">${state.user ? `Signed in as ${escapeHtml(state.user.email || 'Account')}` : 'Sign in to view your saved order receipts'}</p>
          </div>
          <button class="icon-btn" id="ord-close">${ICONS.close}</button>
        </div>
        <div class="modal-body">
          ${!state.user ? `
            <div class="empty-state">
              <p>Sign in with your Google Account to view your saved Pitory Computer tax invoices.</p>
              <button class="btn-primary" id="ord-signin">Sign in with Google</button>
            </div>
          ` : state.orders.length === 0 ? `<div class="empty-state">No orders placed yet. Complete a checkout to view your Ethiopian VAT tax invoice here.</div>` : `
            <div class="order-history-list">
              ${state.orders.map((o) => `
                <div class="order-row">
                  <div>
                    <strong>${escapeHtml(o.id)}</strong>
                    <span class="status-tag st-${escapeHtml(o.status || 'pending')}">${escapeHtml(o.status || 'pending')}</span>
                    <span class="muted">${escapeHtml(o.date)}</span>
                    <div class="muted">${o.itemCount || (o.items ? o.items.length : 1)} item(s) · ${escapeHtml(o.payment)} · ${escapeHtml(o.eta)}</div>
                  </div>
                  <div class="order-row-right">
                    <strong>${formatETB(o.totals?.grandTotal, 'ETB')}</strong>
                    <button class="btn-outline sm" data-open-order="${escapeHtml(o.docId || o.id)}">Invoice</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
  modal.classList.add('open');
  modal.querySelector('#ord-close').addEventListener('click', actions.closeModal);
  modal.querySelector('#ord-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'ord-backdrop') actions.closeModal();
  });
  const signInBtn = modal.querySelector('#ord-signin');
  if (signInBtn) signInBtn.addEventListener('click', actions.toggleAuth);
  modal.querySelectorAll('[data-open-order]').forEach((b) => {
    b.addEventListener('click', async () => {
      const ord = state.orders.find((o) => (o.docId || o.id) === b.dataset.openOrder);
      if (!ord || b.disabled) return;
      b.disabled = true;
      try {
        const items = ord.docId && actions.loadOrderItems ? await actions.loadOrderItems(ord.docId) : ord.items;
        if (state.modalType === 'orders') {
          renderReceiptModal(modal, { ...ord, items }, state, actions);
        }
      } catch {
        b.disabled = false;
        if (state.modalType === 'orders') {
          renderReceiptModal(modal, ord, state, actions);
        }
      }
    });
  });
}
