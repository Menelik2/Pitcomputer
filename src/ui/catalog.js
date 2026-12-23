// Catalog Search/Filter Modal, Product Detail Info Modal, Side-by-Side Compare Modal & Office Bundle Builder
import { BRANCHES, CATEGORIES, PRODUCTS, formatETB, getProductById, getTotalStock } from '../data/products.js';
import { t } from '../data/i18n.js';
import { ICONS, escapeHtml } from './hud.js';

function getSelectedVariant(product, state) {
  const sel = state.productSelections?.[product.id];
  const color = (sel && product.colors.find((c) => c.id === sel.colorId)) || product.colors[0];
  const option = (sel && product.options.find((o) => o.id === sel.optionId)) || product.options[0];
  const unitPrice = product.price + (color.priceDelta || 0) + (option.priceDelta || 0);
  return { color, option, unitPrice };
}

function filterCatalogProducts(state) {
  const { catalogFilter, catalogQuery, catalogSort, wishlistOnly, wishlist } = state;
  let list = PRODUCTS.filter((p) => {
    if (catalogFilter !== 'all' && p.category !== catalogFilter) return false;
    if (wishlistOnly && !wishlist.includes(p.id)) return false;
    if (catalogQuery) {
      const q = catalogQuery.trim().toLowerCase();
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q)
        );
      }
    }
    return true;
  });

  if (catalogSort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (catalogSort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
  if (catalogSort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  return list;
}

function safeProductImg(raw) {
  const s = String(raw || '').trim();
  if ((s.length <= 1000 && /^https:\/\/[^\s/@]+(\.[^\s/@]+)+(\/\S*)?$/.test(s)) ||
      (s.length <= 350000 && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(s))) {
    return s;
  }
  return '';
}

function renderCatalogCardsMarkup(list, state) {
  const { currency, wishlist, compareIds } = state;
  if (list.length === 0) {
    return `<div class="empty-state">No products matched your filter.</div>`;
  }
  return list
    .map((p) => {
      const stock = getTotalStock(p);
      const compared = compareIds.includes(p.id);
      const wished = wishlist.includes(p.id);
      const { unitPrice } = getSelectedVariant(p, state);
      const img = safeProductImg(p.imageUrl);
      return `
        <article class="product-card tappable" data-pid="${p.id}" role="button" tabindex="0" aria-label="View details for ${escapeHtml(p.name)}">
          ${img ? `<div class="pcard-thumb"><img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" loading="lazy" /></div>` : ''}
          <div class="pcard-top">
            <span class="pcard-cat">${escapeHtml(p.brand)} · ${escapeHtml(p.category)}</span>
            ${p.badge ? `<span class="pcard-badge">${escapeHtml(p.badge)}</span>` : ''}
          </div>
          <h3>${escapeHtml(p.name)}</h3>
          <p class="pcard-desc">${escapeHtml(p.shortDesc)}</p>
          <div class="pcard-meta">
            <span class="pcard-price">${formatETB(unitPrice, currency)}</span>
            <span class="muted">★ ${p.rating} · ${stock} left</span>
          </div>
          <div class="pcard-actions">
            <button class="btn-outline" data-view-3d="${p.id}">${ICONS.cube}<span>3D</span></button>
            <button class="icon-btn square sm ${wished ? 'active-heart' : ''}" data-wish="${p.id}" title="Save">${ICONS.heart}</button>
            <button class="icon-btn square sm ${compared ? 'active-cmp' : ''}" data-cmp="${p.id}" title="Compare">${ICONS.scale}</button>
            <button class="btn-primary sm" data-quick-add="${p.id}">${ICONS.cart}<span>Add</span></button>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderCatalogModal(modal, state, actions) {
  const { lang, catalogFilter, catalogQuery, catalogSort, wishlistOnly, wishlist } = state;
  const list = filterCatalogProducts(state);

  modal.innerHTML = `
    <div class="modal-backdrop" id="cat-backdrop">
      <div class="modal-card wide-card" role="dialog" aria-modal="true" aria-label="${t(lang, 'catalog')}">
        <div class="modal-head">
          <div>
            <h2>${t(lang, 'catalog')}</h2>
            <p class="muted" id="cat-count">${list.length} of ${PRODUCTS.length} items · Tap any product for details</p>
          </div>
          <button class="icon-btn" id="cat-close">${ICONS.close}</button>
        </div>

        <div class="catalog-toolbar">
          <div class="search-wrap">
            ${ICONS.search}
            <input type="text" id="cat-search" placeholder="${t(lang, 'searchPlaceholder')}" value="${escapeHtml(catalogQuery)}" />
          </div>
          <select id="cat-sort" class="select-input">
            <option value="featured" ${catalogSort === 'featured' ? 'selected' : ''}>Featured</option>
            <option value="price-asc" ${catalogSort === 'price-asc' ? 'selected' : ''}>Price: Low → High</option>
            <option value="price-desc" ${catalogSort === 'price-desc' ? 'selected' : ''}>Price: High → Low</option>
            <option value="rating" ${catalogSort === 'rating' ? 'selected' : ''}>Top Rated</option>
          </select>
          <button class="chip-btn ${wishlistOnly ? 'active' : ''}" id="cat-wish-toggle">
            ${ICONS.heart}<span>${t(lang, 'saved')} (${wishlist.length})</span>
          </button>
        </div>

        <div class="cat-tabs">
          ${CATEGORIES.map((c) => `
            <button class="tab-pill ${catalogFilter === c.id ? 'active' : ''}" data-cat="${c.id}">
              ${lang === 'am' ? c.labelAm : c.label}
            </button>
          `).join('')}
        </div>

        <div class="catalog-grid" id="cat-grid">
          ${renderCatalogCardsMarkup(list, state)}
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');

  const bindCardActions = () => {
    modal.querySelectorAll('.product-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        actions.openProductInfo(card.dataset.pid);
      });
      card.addEventListener('keydown', (e) => {
        if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          actions.openProductInfo(card.dataset.pid);
        }
      });
    });
    modal.querySelectorAll('[data-view-3d]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        actions.inspectIn3D(b.dataset.view3d);
      });
    });
    modal.querySelectorAll('[data-wish]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        actions.toggleWishlist(b.dataset.wish);
      });
    });
    modal.querySelectorAll('[data-cmp]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        actions.toggleCompare(b.dataset.cmp);
        const grid = modal.querySelector('#cat-grid');
        if (grid) {
          grid.innerHTML = renderCatalogCardsMarkup(filterCatalogProducts(state), state);
          bindCardActions();
        }
      });
    });
    modal.querySelectorAll('[data-quick-add]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = getProductById(b.dataset.quickAdd);
        if (!p) return;
        const { color, option, unitPrice } = getSelectedVariant(p, state);
        actions.addToCart(p, color, option, unitPrice);
      });
    });
  };

  bindCardActions();

  modal.querySelector('#cat-close').addEventListener('click', actions.closeModal);
  modal.querySelector('#cat-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'cat-backdrop') actions.closeModal();
  });

  // Update only grid + count on typing so iOS Safari never drops keyboard focus
  const searchInput = modal.querySelector('#cat-search');
  searchInput.addEventListener('input', (e) => {
    actions.updateCatalogState({ catalogQuery: e.target.value }, false);
    const filtered = filterCatalogProducts(state);
    const grid = modal.querySelector('#cat-grid');
    const count = modal.querySelector('#cat-count');
    if (count) count.textContent = `${filtered.length} of ${PRODUCTS.length} items · Tap any product for details`;
    if (grid) {
      grid.innerHTML = renderCatalogCardsMarkup(filtered, state);
      bindCardActions();
    }
  });
  modal.querySelector('#cat-sort').addEventListener('change', (e) => {
    actions.updateCatalogState({ catalogSort: e.target.value }, true);
  });
  modal.querySelector('#cat-wish-toggle').addEventListener('click', () => {
    actions.updateCatalogState({ wishlistOnly: !wishlistOnly }, true);
  });
  modal.querySelectorAll('[data-cat]').forEach((b) => {
    b.addEventListener('click', () => actions.updateCatalogState({ catalogFilter: b.dataset.cat }, true));
  });
}

export function renderProductDetailModal(modal, state, actions) {
  const product = state.detailProductId ? getProductById(state.detailProductId) : null;
  if (!product) {
    actions.openCatalog();
    return;
  }

  const { lang, currency, wishlist, compareIds } = state;
  const { color: chosenColor, option: chosenOption, unitPrice } = getSelectedVariant(product, state);
  const totalStock = getTotalStock(product);
  const isWished = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  modal.innerHTML = `
    <div class="modal-backdrop" id="pinfo-backdrop">
      <div class="modal-card compact-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(product.name)}">
        <div class="modal-head">
          <div>
            <button type="button" class="pinfo-back" id="pinfo-back">← ${t(lang, 'catalog')}</button>
            <span class="sku-line" style="display:block;margin-top:4px">${escapeHtml(product.brand)} · ${escapeHtml(product.sku)}${product.badge ? ` · <strong>${escapeHtml(product.badge)}</strong>` : ''}</span>
            <h2 style="margin-top:2px">${escapeHtml(product.name)}</h2>
          </div>
          <button class="icon-btn" id="pinfo-close">${ICONS.close}</button>
        </div>

        <div class="modal-body pinfo-body">
          ${safeProductImg(product.imageUrl) ? `<img class="pinfo-hero-img" src="${escapeHtml(safeProductImg(product.imageUrl))}" alt="${escapeHtml(product.name)}" />` : ''}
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

          <p class="insp-desc">${escapeHtml(product.shortDesc)}</p>

          <div class="insp-section">
            <div class="section-label">${t(lang, 'finish')}: <strong>${escapeHtml(chosenColor.name)}</strong></div>
            <div class="swatch-row">
              ${product.colors.map((c) => `
                <button
                  class="swatch-btn ${c.id === chosenColor.id ? 'active' : ''}"
                  data-pinfo-color="${escapeHtml(c.id)}"
                >
                  <span class="swatch-dot" style="background:${escapeHtml(c.hex)}"></span>
                  <span class="swatch-name">${escapeHtml(c.name)}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="insp-section">
            <div class="section-label">${escapeHtml(product.optionsLabel || t(lang, 'config'))}</div>
            <div class="option-list">
              ${product.options.map((opt) => `
                <button
                  class="option-btn ${opt.id === chosenOption.id ? 'active' : ''}"
                  data-pinfo-option="${escapeHtml(opt.id)}"
                >
                  <span>${escapeHtml(opt.label)}</span>
                  <em>${opt.priceDelta === 0 ? 'Included' : (opt.priceDelta > 0 ? '+' : '') + formatETB(opt.priceDelta, currency)}</em>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="insp-section">
            <div class="section-label">${t(lang, 'availability')}</div>
            <div class="branch-list">
              ${BRANCHES.map((b) => {
                const qty = product.stock?.[b.id] || 0;
                return `
                  <div class="branch-row">
                    <span>${lang === 'am' ? b.nameAm : b.name}</span>
                    <strong class="${qty > 0 ? 'qty-ok' : 'qty-zero'}">${qty > 0 ? `${qty} avail.` : 'Order'}</strong>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="insp-section">
            <div class="section-label">${t(lang, 'specs')}</div>
            <dl class="specs-grid">
              ${Object.entries(product.specs || {}).map(([k, v]) => `
                <div class="spec-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>
              `).join('')}
              <div class="spec-row"><dt>${t(lang, 'warranty')}</dt><dd>${escapeHtml(product.warranty)}</dd></div>
            </dl>
          </div>

          ${product.reviews && product.reviews.length > 0 ? `
            <div class="insp-section">
              <div class="section-label">${t(lang, 'reviews')} · ★ ${product.rating} (${product.reviewsCount})</div>
              <div class="review-list">
                ${product.reviews.map((r) => `
                  <div class="review-item">
                    <div class="review-top">
                      <strong>${escapeHtml(r.author)}</strong>
                      <span class="muted">${escapeHtml(r.city)} · ${'★'.repeat(r.rating || 5)}</span>
                    </div>
                    <p>${escapeHtml(r.text)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="drawer-foot pinfo-foot">
          <button class="btn-outline" id="pinfo-3d">${ICONS.cube}<span>3D</span></button>
          <button class="icon-btn square ${isWished ? 'active-heart' : ''}" id="pinfo-wish" title="${t(lang, 'wishlist')}">${ICONS.heart}</button>
          <button class="icon-btn square ${isCompared ? 'active-cmp' : ''}" id="pinfo-cmp" title="${t(lang, 'compareBtn')}">${ICONS.scale}</button>
          <button class="btn-primary full" id="pinfo-add" ${totalStock <= 0 ? 'disabled' : ''}>
            ${ICONS.cart}<span>${t(lang, 'addToCart')} · ${formatETB(unitPrice, currency)}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');

  modal.querySelector('#pinfo-close').addEventListener('click', actions.closeModal);
  modal.querySelector('#pinfo-back').addEventListener('click', actions.openCatalog);
  modal.querySelector('#pinfo-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'pinfo-backdrop') actions.closeModal();
  });
  modal.querySelector('#pinfo-3d').addEventListener('click', () => actions.inspectIn3D(product.id));
  modal.querySelector('#pinfo-wish').addEventListener('click', () => actions.toggleWishlist(product.id));
  modal.querySelector('#pinfo-cmp').addEventListener('click', () => {
    actions.toggleCompare(product.id);
    renderProductDetailModal(modal, state, actions);
  });
  modal.querySelectorAll('[data-pinfo-color]').forEach((b) => {
    b.addEventListener('click', () => {
      actions.selectColor(product.id, b.dataset.pinfoColor);
      renderProductDetailModal(modal, state, actions);
    });
  });
  modal.querySelectorAll('[data-pinfo-option]').forEach((b) => {
    b.addEventListener('click', () => {
      actions.selectOption(product.id, b.dataset.pinfoOption);
      renderProductDetailModal(modal, state, actions);
    });
  });
  const addBtn = modal.querySelector('#pinfo-add');
  if (totalStock > 0) {
    addBtn.addEventListener('click', () => {
      actions.addToCart(product, chosenColor, chosenOption, unitPrice);
    });
  }
}

export function renderCompareModal(modal, state, actions) {
  const { currency, compareIds } = state;
  const items = compareIds.map(getProductById).filter(Boolean);

  modal.innerHTML = `
    <div class="modal-backdrop" id="cmp-backdrop">
      <div class="modal-card wide-card" role="dialog" aria-modal="true" aria-label="Compare Devices">
        <div class="modal-head">
          <div>
            <h2>Compare Devices (${items.length}/3)</h2>
            <p class="muted">Compare up to 3 computers or hardware items side-by-side</p>
          </div>
          <button class="icon-btn" id="cmp-close">${ICONS.close}</button>
        </div>
        <div class="modal-body">
          ${items.length === 0 ? `
            <div class="empty-state">
              <p>No items selected for comparison yet.</p>
              <button class="btn-primary" id="cmp-browse">Browse Catalog</button>
            </div>
          ` : `
            <div class="compare-grid" style="grid-template-columns: repeat(${items.length}, minmax(200px, 1fr))">
              ${items.map((p) => {
                const { unitPrice } = getSelectedVariant(p, state);
                return `
                  <div class="compare-col">
                    <div class="cmp-col-head">
                      <span class="pcard-cat">${escapeHtml(p.brand)} · ${escapeHtml(p.category)}</span>
                      <button class="icon-btn sm" data-rm-cmp="${p.id}" title="Remove">${ICONS.close}</button>
                    </div>
                    <h3 class="tappable-title" data-cmp-info="${p.id}">${escapeHtml(p.name)}</h3>
                    <div class="pcard-price">${formatETB(unitPrice, currency)}</div>
                    <div class="cmp-rating">★ ${p.rating} (${p.reviewsCount} reviews) · ${getTotalStock(p)} in stock</div>
                    <dl class="specs-grid">
                      ${Object.entries(p.specs).map(([k, v]) => `<div class="spec-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}
                      <div class="spec-row"><dt>Warranty</dt><dd>${escapeHtml(p.warranty)}</dd></div>
                    </dl>
                    <div class="pcard-actions">
                      <button class="btn-outline" data-cmp-3d="${p.id}">${ICONS.cube}<span>3D</span></button>
                      <button class="btn-primary sm" data-cmp-add="${p.id}">${ICONS.cart}<span>Add</span></button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');
  modal.querySelector('#cmp-close').addEventListener('click', actions.closeModal);
  modal.querySelector('#cmp-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'cmp-backdrop') actions.closeModal();
  });
  const browse = modal.querySelector('#cmp-browse');
  if (browse) browse.addEventListener('click', actions.openCatalog);
  modal.querySelectorAll('[data-cmp-info]').forEach((h) => {
    h.addEventListener('click', () => actions.openProductInfo(h.dataset.cmpInfo));
  });
  modal.querySelectorAll('[data-rm-cmp]').forEach((b) => {
    b.addEventListener('click', () => {
      actions.toggleCompare(b.dataset.rmCmp);
      renderCompareModal(modal, state, actions);
    });
  });
  modal.querySelectorAll('[data-cmp-3d]').forEach((b) => {
    b.addEventListener('click', () => actions.inspectIn3D(b.dataset.cmp3d));
  });
  modal.querySelectorAll('[data-cmp-add]').forEach((b) => {
    b.addEventListener('click', () => {
      const p = getProductById(b.dataset.cmpAdd);
      if (!p) return;
      const { color, option, unitPrice } = getSelectedVariant(p, state);
      actions.addToCart(p, color, option, unitPrice);
    });
  });
}

export function renderBundleModal(modal, state, actions) {
  const { lang, currency } = state;
  const computers = PRODUCTS.filter((p) => p.category === 'laptops' || p.category === 'desktops');
  const printers = PRODUCTS.filter((p) => p.category === 'printers');
  const nets = PRODUCTS.filter((p) => p.category === 'networking');
  const accs = PRODUCTS.filter((p) => p.category === 'accessories');

  const picked = {
    comp: computers[0].id,
    acc: accs[1].id,
    prt: printers[0].id,
    net: nets[0].id,
  };

  const paint = () => {
    const items = [picked.comp, picked.acc, picked.prt, picked.net]
      .filter(Boolean)
      .map(getProductById)
      .filter(Boolean);
    const eligible = items.length >= 2;
    const raw = items.reduce((s, p) => s + getSelectedVariant(p, state).unitPrice, 0);
    const saving = eligible ? Math.round(raw * 0.05) : 0;
    const finalTotal = raw - saving;

    modal.innerHTML = `
      <div class="modal-backdrop" id="bnd-backdrop">
        <div class="modal-card compact-card" role="dialog" aria-modal="true" aria-label="${t(lang, 'bundleTitle')}">
          <div class="modal-head">
            <div>
              <h2>${t(lang, 'bundleTitle')}</h2>
              <p class="muted">${t(lang, 'bundleDesc')}</p>
            </div>
            <button class="icon-btn" id="bnd-close">${ICONS.close}</button>
          </div>
          <div class="modal-body bundle-form">
            <label class="field-block">
              <span>1. Laptop or Desktop</span>
              <select class="select-input" data-slot="comp">
                ${computers.map((p) => `<option value="${p.id}" ${picked.comp === p.id ? 'selected' : ''}>${escapeHtml(p.name)} — ${formatETB(getSelectedVariant(p, state).unitPrice, currency)}</option>`).join('')}
              </select>
            </label>
            <label class="field-block">
              <span>2. Accessory</span>
              <select class="select-input" data-slot="acc">
                <option value="" ${!picked.acc ? 'selected' : ''}>None (skip)</option>
                ${accs.map((p) => `<option value="${p.id}" ${picked.acc === p.id ? 'selected' : ''}>${escapeHtml(p.name)} — ${formatETB(getSelectedVariant(p, state).unitPrice, currency)}</option>`).join('')}
              </select>
            </label>
            <label class="field-block">
              <span>3. Printer</span>
              <select class="select-input" data-slot="prt">
                <option value="" ${!picked.prt ? 'selected' : ''}>None (skip)</option>
                ${printers.map((p) => `<option value="${p.id}" ${picked.prt === p.id ? 'selected' : ''}>${escapeHtml(p.name)} — ${formatETB(getSelectedVariant(p, state).unitPrice, currency)}</option>`).join('')}
              </select>
            </label>
            <label class="field-block">
              <span>4. Networking</span>
              <select class="select-input" data-slot="net">
                <option value="" ${!picked.net ? 'selected' : ''}>None (skip)</option>
                ${nets.map((p) => `<option value="${p.id}" ${picked.net === p.id ? 'selected' : ''}>${escapeHtml(p.name)} — ${formatETB(getSelectedVariant(p, state).unitPrice, currency)}</option>`).join('')}
              </select>
            </label>

            <div class="bundle-summary">
              <div><span>${items.length} item(s) regular total</span><span>${formatETB(raw, currency)}</span></div>
              <div class="${eligible ? 'saving-line' : 'muted'}">
                <span>${eligible ? 'Pitory Office Bundle (5% off · BUNDLE5)' : 'Add at least 2 items to unlock 5% off'}</span>
                <strong>${eligible ? `-${formatETB(saving, currency)}` : '—'}</strong>
              </div>
              <div class="total-line"><span>Bundle Estimate</span><strong>${formatETB(finalTotal, currency)}</strong></div>
            </div>

            <button class="btn-primary full" id="bnd-add-all">
              ${ICONS.layers}<span>${eligible ? t(lang, 'addBundle') : 'Add Selected Item to Cart'}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    modal.querySelector('#bnd-close').addEventListener('click', actions.closeModal);
    modal.querySelector('#bnd-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'bnd-backdrop') actions.closeModal();
    });
    modal.querySelectorAll('select[data-slot]').forEach((s) => {
      s.addEventListener('change', (e) => {
        picked[s.dataset.slot] = e.target.value;
        paint();
      });
    });
    modal.querySelector('#bnd-add-all').addEventListener('click', () => {
      items.forEach((p) => {
        const { color, option, unitPrice } = getSelectedVariant(p, state);
        actions.addToCart(p, color, option, unitPrice, true);
      });
      if (eligible) actions.applyPromo('BUNDLE5');
      actions.closeModal();
      actions.openCart();
    });
  };

  modal.classList.add('open');
  paint();
}
