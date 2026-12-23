// Interactive 3D Product Inspector Slide-Over Drawer
import { BRANCHES, formatETB, getProductById, getTotalStock } from '../data/products.js';
import { t } from '../data/i18n.js';
import { ICONS } from './hud.js';

export function renderInspector(container, state, engine, actions) {
  const product = state.selectedProductId ? getProductById(state.selectedProductId) : null;
  if (!product) {
    container.classList.remove('open');
    container.innerHTML = '';
    return;
  }

  const { lang, currency } = state;
  const sel = state.productSelections[product.id] || {
    colorId: product.colors[0].id,
    optionId: product.options[0].id,
  };
  const chosenColor = product.colors.find((c) => c.id === sel.colorId) || product.colors[0];
  const chosenOption = product.options.find((o) => o.id === sel.optionId) || product.options[0];
  const unitPrice = product.price + (chosenColor.priceDelta || 0) + (chosenOption.priceDelta || 0);
  const totalStock = getTotalStock(product);
  const isWished = state.wishlist.includes(product.id);
  const isCompared = state.compareIds.includes(product.id);

  const entry = engine.entries.get(product.id);
  const availableActions = entry?.availableActions || [];

  const f = entry?.features || {};
  const isActionActive = (act) => {
    if (act === 'openLid') return f.lidOpen === true;
    if (act === 'spinFans') return f.fanBoost === true;
    if (act === 'scanLid') return f.scannerOpen === true;
    if (act === 'wifiPulse') return f.wifiActive !== false;
    return false;
  };
  const actionLabels = {
    openLid: f.lidOpen ? 'Close Lid' : 'Open Lid',
    spinFans: f.fanBoost ? 'Fans: Boost' : t(lang, 'spinFans'),
    scanLid: f.scannerOpen ? 'Close Scanner' : 'Open Scanner',
    wifiPulse: f.wifiActive !== false ? 'Signal: On' : 'Signal: Off',
  };

  container.innerHTML = `
    <div class="inspector-inner">
      <div class="inspector-head">
        <div>
          <span class="sku-line">${product.brand} · ${product.sku}${product.badge ? ` · <strong>${product.badge}</strong>` : ''}</span>
          <h2>${product.name}</h2>
        </div>
        <button class="icon-btn" id="insp-close" aria-label="Close inspector">${ICONS.close}</button>
      </div>

      <div class="inspector-scroll">
        <div class="price-row">
          <div>
            <div class="price-main">${formatETB(unitPrice, currency)}</div>
            <div class="price-sub">
              ${currency === 'ETB'
                ? `≈ ${formatETB(unitPrice, 'USD')} · Incl. 15% VAT`
                : `${formatETB(unitPrice, 'ETB')} · Incl. 15% VAT`}
              ${product.oldPrice ? `<span class="old-price">${formatETB(product.oldPrice, currency)}</span>` : ''}
            </div>
          </div>
          <span class="stock-pill ${totalStock === 0 ? 'out' : totalStock <= 5 ? 'low' : 'in'}">
            ${totalStock === 0 ? t(lang, 'outOfStock') : totalStock <= 5 ? `${t(lang, 'lowStock')} (${totalStock})` : `${t(lang, 'inStock')} (${totalStock})`}
          </span>
        </div>

        <p class="insp-desc">${product.shortDesc}</p>

        <!-- Live 3D Studio Controls -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'interact3D')}</div>
          <div class="chip-row">
            <button class="chip-btn ${engine.turntable ? 'active' : ''}" id="btn-3d-turntable">
              ${ICONS.cube}<span>${t(lang, 'turntable')}</span>
            </button>
            ${availableActions.map((act) => `
              <button class="chip-btn ${isActionActive(act) ? 'active' : ''}" data-3d-action="${act}" id="btn-3d-${act}">
                <span>${actionLabels[act] || act}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Finish / Live 3D Color Swatches -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'finish')}: <strong>${chosenColor.name}</strong></div>
          <div class="swatch-row">
            ${product.colors.map((c) => `
              <button
                class="swatch-btn ${c.id === chosenColor.id ? 'active' : ''}"
                data-color-id="${c.id}"
                title="${c.name}${c.priceDelta ? ` (+${formatETB(c.priceDelta, currency)})` : ''}"
              >
                <span class="swatch-dot" style="background:${c.hex}"></span>
                <span class="swatch-name">${c.name}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Spec Configuration -->
        <div class="insp-section">
          <div class="section-label">${product.optionsLabel || t(lang, 'config')}</div>
          <div class="option-list">
            ${product.options.map((opt) => `
              <button
                class="option-btn ${opt.id === chosenOption.id ? 'active' : ''}"
                data-option-id="${opt.id}"
              >
                <span>${opt.label}</span>
                <em>${opt.priceDelta === 0 ? 'Included' : (opt.priceDelta > 0 ? '+' : '') + formatETB(opt.priceDelta, currency)}</em>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Addis Ababa Branch Stock -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'availability')}</div>
          <div class="branch-list">
            ${BRANCHES.map((b) => {
              const qty = product.stock[b.id] || 0;
              return `
                <div class="branch-row">
                  <span>${lang === 'am' ? b.nameAm : b.name}</span>
                  <strong class="${qty > 0 ? 'qty-ok' : 'qty-zero'}">${qty > 0 ? `${qty} avail.` : 'Order'}</strong>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Technical Specs -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'specs')}</div>
          <dl class="specs-grid">
            ${Object.entries(product.specs).map(([k, v]) => `
              <div class="spec-row"><dt>${k}</dt><dd>${v}</dd></div>
            `).join('')}
            <div class="spec-row"><dt>${t(lang, 'warranty')}</dt><dd>${product.warranty}</dd></div>
          </dl>
        </div>

        <!-- Reviews -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'reviews')} · ★ ${product.rating} (${product.reviewsCount})</div>
          <div class="review-list">
            ${product.reviews.map((r) => `
              <div class="review-item">
                <div class="review-top">
                  <strong>${r.author}</strong>
                  <span class="muted">${r.city} · ${'★'.repeat(r.rating)}</span>
                </div>
                <p>${r.text}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="inspector-foot">
        <button class="icon-btn square ${isWished ? 'active-heart' : ''}" id="insp-wish" title="${t(lang, 'wishlist')}">
          ${ICONS.heart}
        </button>
        <button class="icon-btn square ${isCompared ? 'active-cmp' : ''}" id="insp-compare" title="${t(lang, 'compareBtn')}">
          ${ICONS.scale}
        </button>
        <button class="btn-primary full" id="insp-add-cart">
          ${ICONS.cart}<span>${t(lang, 'addToCart')} · ${formatETB(unitPrice, currency)}</span>
        </button>
      </div>
    </div>
  `;

  container.classList.add('open');

  container.querySelector('#insp-close').addEventListener('click', actions.closeInspector);
  container.querySelector('#btn-3d-turntable').addEventListener('click', (e) => {
    const next = !engine.turntable;
    engine.setTurntable(next);
    e.currentTarget.classList.toggle('active', next);
  });
  container.querySelectorAll('[data-3d-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset['3dAction'];
      engine.triggerProductAction(product.id, act);
      renderInspector(container, state, engine, actions);
    });
  });
  container.querySelectorAll('[data-color-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.selectColor(product.id, btn.dataset.colorId);
    });
  });
  container.querySelectorAll('[data-option-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.selectOption(product.id, btn.dataset.optionId);
    });
  });
  container.querySelector('#insp-wish').addEventListener('click', () => actions.toggleWishlist(product.id));
  container.querySelector('#insp-compare').addEventListener('click', () => actions.toggleCompare(product.id));
  const addBtn = container.querySelector('#insp-add-cart');
  if (totalStock <= 0) {
    addBtn.disabled = true;
  } else {
    addBtn.addEventListener('click', () => {
      actions.addToCart(product, chosenColor, chosenOption, unitPrice);
    });
  }
}
