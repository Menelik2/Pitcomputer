// Interactive 3D Product Inspector Slide-Over Drawer
import { BRANCHES, formatETB, getProductById, getTotalStock } from '../data/products.js';
import { isCabinetItem, isCabinetSavedInCloud } from '../data/cabinetItems.js';
import { isAdminUser } from '../firebase.js';
import { t } from '../data/i18n.js';
import { ICONS, escapeHtml } from './hud.js';

const DEFAULT_COLOR = { id: 'default', name: 'Standard', hex: '#4b5159', priceDelta: 0 };
const DEFAULT_OPTION = { id: 'std', label: 'Standard Spec', priceDelta: 0 };

function safeHex(raw) {
  const s = String(raw || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : '#4b5159';
}

export function renderInspector(container, state, engine, actions) {
  const product = state.selectedProductId ? getProductById(state.selectedProductId) : null;
  if (!product) {
    container.classList.remove('open');
    container.innerHTML = '';
    return;
  }

  const { lang, currency } = state;
  const isCabinet = isCabinetItem(product);
  const isAdmin = isAdminUser(state.user);
  const cabMeta = product.cabinetMeta || null;
  const cabSaved = isCabinet ? isCabinetSavedInCloud(product.id) : false;

  const colors = Array.isArray(product.colors) && product.colors.length > 0 ? product.colors : [DEFAULT_COLOR];
  const options = Array.isArray(product.options) && product.options.length > 0 ? product.options : [DEFAULT_OPTION];
  const specs = product.specs && typeof product.specs === 'object' ? product.specs : {};
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const stockMap = product.stock && typeof product.stock === 'object' ? product.stock : {};

  const sel = state.productSelections[product.id] || {
    colorId: colors[0].id,
    optionId: options[0].id,
  };
  const chosenColor = colors.find((c) => c.id === sel.colorId) || colors[0];
  const chosenOption = options.find((o) => o.id === sel.optionId) || options[0];
  const basePrice = Number(product.price) || 0;
  const unitPrice = Math.max(0, basePrice + (Number(chosenColor.priceDelta) || 0) + (Number(chosenOption.priceDelta) || 0));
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

  const sheetMode = state.inspectorSheetMode || 'default';
  container.classList.toggle('sheet-expanded', sheetMode === 'expanded');
  container.classList.toggle('sheet-collapsed', sheetMode === 'collapsed');

  container.innerHTML = `
    <div class="inspector-inner">
      <button type="button" class="inspector-grab-bar mobile-only" id="insp-toggle-sheet" aria-label="${sheetMode === 'expanded' ? t(lang, 'minimize') : t(lang, 'expand')}">
        <span class="grab-pill"></span>
        <span class="grab-label">${sheetMode === 'expanded' ? ICONS.chevronDown : ICONS.chevronUp} ${sheetMode === 'expanded' ? t(lang, 'minimize') : sheetMode === 'collapsed' ? t(lang, 'expand') : `${t(lang, 'specs')} & ${t(lang, 'expand')}`}</span>
      </button>
      <div class="inspector-head">
        <div>
          <span class="sku-line">${escapeHtml(product.brand)} · ${escapeHtml(product.sku)}${product.badge ? ` · <strong>${escapeHtml(product.badge)}</strong>` : ''}</span>
          <h2>${escapeHtml(product.name)}</h2>
          ${cabMeta ? `<div class="cab-location-pill">${escapeHtml(cabMeta.wallLabel)} · ${escapeHtml(cabMeta.bayLabel)} · ${escapeHtml(cabMeta.shelfLabel)}${cabSaved ? ' · Saved' : ' · Default Info'}</div>` : ''}
        </div>
        <button class="icon-btn" id="insp-close" aria-label="Close inspector">${ICONS.close}</button>
      </div>

      <div class="inspector-scroll">
        ${isAdmin ? `
          <div class="insp-admin-bar">
            <button type="button" class="btn-gold full sm" id="insp-edit-device">
              <span>${isCabinet ? 'Edit Shelf Device Info / Specs' : 'Edit Device Info'}</span>
            </button>
          </div>
        ` : (isCabinet ? `
          <div class="insp-admin-hint">
            <button type="button" class="link-btn" id="insp-admin-edit-signin">Admin? Sign in to edit this shelf device</button>
          </div>
        ` : '')}

        <div class="price-row">
          <div>
            ${unitPrice > 0 ? `
              <div class="price-main">${formatETB(unitPrice, currency)}</div>
              <div class="price-sub">
                ${currency === 'ETB'
                  ? `≈ ${formatETB(unitPrice, 'USD')} · Incl. 15% VAT`
                  : `${formatETB(unitPrice, 'ETB')} · Incl. 15% VAT`}
                ${product.oldPrice ? `<span class="old-price">${formatETB(product.oldPrice, currency)}</span>` : ''}
              </div>
            ` : `
              <div class="price-main price-tbd">Price on request</div>
              <div class="price-sub">Ask in Bahir Dar store</div>
            `}
          </div>
          <span class="stock-pill ${totalStock === 0 ? 'out' : totalStock <= 5 ? 'low' : 'in'}">
            ${totalStock === 0 ? t(lang, 'outOfStock') : totalStock <= 5 ? `${t(lang, 'lowStock')} (${totalStock})` : `${t(lang, 'inStock')} (${totalStock})`}
          </span>
        </div>

        <p class="insp-desc">${escapeHtml(product.shortDesc)}</p>

        ${!isCabinet ? `
        <!-- Live 3D Studio Controls -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'interact3D')}</div>
          <div class="chip-row">
            <button class="chip-btn ${engine.turntable ? 'active' : ''}" id="btn-3d-turntable">
              ${ICONS.cube}<span>${t(lang, 'turntable')}</span>
            </button>
            ${availableActions.map((act) => `
              <button class="chip-btn ${isActionActive(act) ? 'active' : ''}" data-3d-action="${escapeHtml(act)}" id="btn-3d-${escapeHtml(act)}">
                <span>${escapeHtml(actionLabels[act] || act)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Finish / Live 3D Color Swatches -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'finish')}: <strong>${escapeHtml(chosenColor.name)}</strong></div>
          <div class="swatch-row">
            ${colors.map((c) => `
              <button
                class="swatch-btn ${c.id === chosenColor.id ? 'active' : ''}"
                data-color-id="${escapeHtml(c.id)}"
                title="${escapeHtml(c.name)}${c.priceDelta ? ` (+${formatETB(c.priceDelta, currency)})` : ''}"
              >
                <span class="swatch-dot" style="background:${safeHex(c.hex)}"></span>
                <span class="swatch-name">${escapeHtml(c.name)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Spec Configuration -->
        <div class="insp-section">
          <div class="section-label">${escapeHtml(product.optionsLabel || t(lang, 'config'))}</div>
          <div class="option-list">
            ${options.map((opt) => {
              const delta = Number(opt.priceDelta) || 0;
              return `
                <button
                  class="option-btn ${opt.id === chosenOption.id ? 'active' : ''}"
                  data-option-id="${escapeHtml(opt.id)}"
                >
                  <span>${escapeHtml(opt.label)}</span>
                  <em>${delta === 0 ? 'Included' : (delta > 0 ? '+' : '') + formatETB(delta, currency)}</em>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        ` : ''}

        <!-- Bahir Dar Store Stock -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'availability')}</div>
          <div class="branch-list">
            ${BRANCHES.map((b) => {
              const qty = b.id === 'bahirdar' ? getTotalStock(product) : Math.max(0, Number(stockMap[b.id]) || 0);
              return `
                <div class="branch-row">
                  <span>${escapeHtml(lang === 'am' ? b.nameAm : b.name)}</span>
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
            ${Object.entries(specs).map(([k, v]) => `
              <div class="spec-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>
            `).join('')}
            <div class="spec-row"><dt>${t(lang, 'warranty')}</dt><dd>${escapeHtml(product.warranty)}</dd></div>
          </dl>
        </div>

        ${(!isCabinet || reviews.length > 0) ? `
        <!-- Reviews -->
        <div class="insp-section">
          <div class="section-label">${t(lang, 'reviews')} · ★ ${Number(product.rating ?? 0).toFixed(1)} (${Math.max(0, Number(product.reviewsCount) || 0)})</div>
          <div class="review-list">
            ${reviews.map((r) => {
              const stars = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
              return `
                <div class="review-item">
                  <div class="review-top">
                    <strong>${escapeHtml(r.author)}</strong>
                    <span class="muted">${escapeHtml(r.city)} · ${'★'.repeat(stars)}</span>
                  </div>
                  <p>${escapeHtml(r.text)}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ` : ''}
      </div>

      <div class="inspector-foot">
        <button class="icon-btn square ${isWished ? 'active-heart' : ''}" id="insp-wish" title="${t(lang, 'wishlist')}">
          ${ICONS.heart}
        </button>
        <button class="icon-btn square ${isCompared ? 'active-cmp' : ''}" id="insp-compare" title="${t(lang, 'compareBtn')}">
          ${ICONS.scale}
        </button>
        <button class="btn-primary full" id="insp-add-cart">
          ${ICONS.cart}<span>${unitPrice > 0 ? `${t(lang, 'addToCart')} · ${formatETB(unitPrice, currency)}` : 'Ask in Store'}</span>
        </button>
      </div>
    </div>
  `;

  container.classList.add('open');

  container.querySelector('#insp-close').addEventListener('click', actions.closeInspector);
  const toggleSheetBtn = container.querySelector('#insp-toggle-sheet');
  if (toggleSheetBtn) {
    toggleSheetBtn.addEventListener('click', () => {
      actions.toggleInspectorSheet?.();
    });
  }
  const editDeviceBtn = container.querySelector('#insp-edit-device');
  if (editDeviceBtn) {
    editDeviceBtn.addEventListener('click', () => {
      actions.openAdminEditProduct?.(product.id);
    });
  }
  const adminSignInBtn = container.querySelector('#insp-admin-edit-signin');
  if (adminSignInBtn) {
    adminSignInBtn.addEventListener('click', () => {
      actions.openAdminEditProduct?.(product.id);
    });
  }
  const turnBtn = container.querySelector('#btn-3d-turntable');
  if (turnBtn) {
    turnBtn.addEventListener('click', (e) => {
      const next = !engine.turntable;
      engine.setTurntable(next);
      e.currentTarget.classList.toggle('active', next);
    });
  }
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
  if (totalStock <= 0 || unitPrice <= 0) {
    addBtn.disabled = true;
  } else {
    addBtn.addEventListener('click', () => {
      actions.addToCart(product, chosenColor, chosenOption, unitPrice);
    });
  }
}
