// SVG Icon helpers & HUD / Floating Label / Zone Dock / Support UI
import { ZONES, STORE_INFO, formatETB, getProductById } from '../data/products.js';
import { t } from '../data/i18n.js';

export const ICONS = {
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  grid: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>`,
  cart: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.4L22 7H6"/></svg>`,
  layers: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></svg>`,
  scale: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M5 8h14M5 8l-2 6h4l-2-6Zm14 0-2 6h4l-2-6Z"/></svg>`,
  receipt: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 3h14v18l-2.5-2-2.5 2-2.5-2-2.5 2-2.5-2L5 21V3Z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>`,
  walk: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="13" cy="4" r="2"/><path d="m7 21 3-6 2 3 1 3M9 12l2-4 3 2 3 1M8 10l-3 3"/></svg>`,
  sun: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/></svg>`,
  moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>`,
  sparkle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 1.9 5.8L20 10.7l-5.2 2.4L12 19l-2.8-5.9L4 10.7l6.1-1.9L12 3Z"/></svg>`,
  info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/></svg>`,
  cube: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/></svg>`,
  trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>`,
  user: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>`,
  shield: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V6l-8-3Z"/></svg>`,
  menu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  chevronUp: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>`,
  chevronDown: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  arrowUp: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>`,
  arrowDown: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  arrowLeft: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
  arrowRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
};

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const PITORY_LOGO_SVG = (size = 36) => `
<svg class="pitory-emblem" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="pit-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#222832"/>
      <stop offset="55%" stop-color="#14181e"/>
      <stop offset="100%" stop-color="#0d1014"/>
    </linearGradient>
    <linearGradient id="pit-gold" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#f2d58d"/>
      <stop offset="50%" stop-color="#c39035"/>
      <stop offset="100%" stop-color="#ebd089"/>
    </linearGradient>
    <linearGradient id="pit-ivory" x1="18" y1="12" x2="48" y2="50" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fffdf8"/>
      <stop offset="100%" stop-color="#ddd5c4"/>
    </linearGradient>
    <linearGradient id="pit-sheen" x1="0" y1="0" x2="64" y2="34" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="pit-clip"><rect x="2" y="2" width="60" height="60" rx="15"/></clipPath>
  </defs>
  <g clip-path="url(#pit-clip)">
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#pit-bg)"/>
    <path d="M2 2H62V26L2 42V2Z" fill="url(#pit-sheen)"/>
    <path d="M18 14L38 14C44.8 14 49 18.2 49 24.4C49 30.6 44.8 34.8 38 34.8L29.5 34.8L24.2 29.1L37.4 29.1C40.7 29.1 42.6 27.3 42.6 24.4C42.6 21.5 40.7 19.7 37.4 19.7L24.6 19.7L18 14Z" fill="url(#pit-ivory)"/>
    <path d="M18 14L24.6 19.7V49.5L18 44.2V14Z" fill="url(#pit-ivory)"/>
    <path d="M24.6 34.8L31.4 34.8L24.6 41.6V34.8Z" fill="url(#pit-gold)"/>
    <path d="M18 14L24.6 19.7L38 19.7L33 14H18Z" fill="url(#pit-gold)" opacity="0.92"/>
    <path d="M24.6 42.8L30.8 37.2V45.4L24.6 49.5V42.8Z" fill="url(#pit-gold)" opacity="0.88"/>
    <rect x="14" y="55" width="12" height="2.4" rx="1.2" fill="#14854f"/>
    <rect x="26" y="55" width="12" height="2.4" fill="#e0ad3e"/>
    <rect x="38" y="55" width="12" height="2.4" rx="1.2" fill="#c0392f"/>
  </g>
  <rect x="2.5" y="2.5" width="59" height="59" rx="14.5" stroke="url(#pit-gold)" stroke-opacity="0.72" stroke-width="1.4"/>
</svg>`;

export function renderTopBar(container, state, actions) {
  const { lang, currency, cartCount, compareCount, ordersCount, isAdmin } = state;
  const userLabel = state.user ? escapeHtml(state.user.displayName?.split(' ')[0] || 'Account') : 'Sign in';
  const mobileBadge = compareCount + (ordersCount > 0 ? 1 : 0);
  container.innerHTML = `
    <div class="topbar-brand" role="button" tabindex="0" id="btn-brand-home" title="Return to Showroom Overview">
      <div class="brand-mark-svg">
        ${PITORY_LOGO_SVG(36)}
      </div>
      <div class="brand-text">
        <h1>${lang === 'am' ? STORE_INFO.nameAm : 'PITORY <span>COMPUTER</span>'}</h1>
        <p>${t(lang, 'brandSub')}</p>
      </div>
    </div>

    <div class="topbar-actions">
      <button class="pill-btn" id="btn-open-catalog" title="${t(lang, 'catalog')} (/)">
        ${ICONS.grid}<span class="hide-xs">${t(lang, 'catalog')}</span>
      </button>
      <button class="pill-btn hide-md" id="btn-open-bundle" title="${t(lang, 'bundle')}">
        ${ICONS.layers}<span>${t(lang, 'bundle')}</span>
      </button>
      <button class="pill-btn hide-md" id="btn-open-compare" title="${t(lang, 'compare')}">
        ${ICONS.scale}<span>${t(lang, 'compare')}</span>
        ${compareCount > 0 ? `<em class="badge">${compareCount}</em>` : ''}
      </button>
      <button class="pill-btn hide-md" id="btn-open-orders" title="${t(lang, 'orders')}">
        ${ICONS.receipt}<span>${t(lang, 'orders')}</span>
        ${ordersCount > 0 ? `<em class="badge subtle">${ordersCount}</em>` : ''}
      </button>
      <button class="pill-btn ${isAdmin ? 'admin-pill' : 'hide-md'}" id="btn-open-admin" title="Admin Dashboard (CRUD)">
        ${ICONS.shield}<span class="hide-sm">Admin</span>
      </button>
      <button class="pill-btn hide-md" id="btn-open-support" title="${t(lang, 'support')}">
        ${ICONS.info}
      </button>

      <div class="divider-v hide-md"></div>

      <button class="pill-btn compact hide-md" id="btn-toggle-currency" title="Switch currency ETB / USD">
        ${currency}
      </button>
      <button class="pill-btn compact hide-md" id="btn-toggle-lang" title="Switch English / Amharic">
        ${lang === 'en' ? 'አማ' : 'EN'}
      </button>
      <button class="pill-btn compact hide-md" id="btn-auth" title="${state.user ? `Signed in as ${escapeHtml(state.user.email || '')} — tap to sign out` : 'Sign in with Google'}">
        ${ICONS.user}<span>${userLabel}</span>
      </button>
      <button class="pill-btn primary-pill" id="btn-open-cart" aria-label="${t(lang, 'cart')}">
        ${ICONS.cart}<span class="hide-xs">${t(lang, 'cart')}</span>
        <em class="badge light" id="cart-badge">${cartCount}</em>
      </button>
      <button class="pill-btn compact mobile-only menu-btn" id="btn-open-menu" aria-label="${t(lang, 'menu')}" title="${t(lang, 'menu')}">
        ${ICONS.menu}
        ${mobileBadge > 0 ? `<span class="menu-dot" aria-hidden="true"></span>` : ''}
      </button>
    </div>
  `;

  const homeBtn = container.querySelector('#btn-brand-home');
  homeBtn.addEventListener('click', () => actions.goToZone('overview'));
  homeBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      actions.goToZone('overview');
    }
  });
  container.querySelector('#btn-open-catalog').addEventListener('click', actions.openCatalog);
  container.querySelector('#btn-open-bundle').addEventListener('click', actions.openBundle);
  container.querySelector('#btn-open-compare').addEventListener('click', actions.openCompare);
  container.querySelector('#btn-open-orders').addEventListener('click', actions.openOrders);
  container.querySelector('#btn-open-admin').addEventListener('click', actions.openAdmin);
  container.querySelector('#btn-open-support').addEventListener('click', actions.openSupport);
  container.querySelector('#btn-toggle-currency').addEventListener('click', actions.toggleCurrency);
  container.querySelector('#btn-toggle-lang').addEventListener('click', actions.toggleLang);
  container.querySelector('#btn-auth').addEventListener('click', actions.toggleAuth);
  container.querySelector('#btn-open-cart').addEventListener('click', actions.openCart);
  container.querySelector('#btn-open-menu').addEventListener('click', actions.openMobileMenu);
}

export function renderZoneDock(container, state, actions) {
  const { lang, activeZone, walkMode, lighting } = state;
  const lightIcon = lighting === 'evening' ? ICONS.moon : lighting === 'studio' ? ICONS.sparkle : ICONS.sun;
  const lightLabel = t(lang, lighting);

  container.innerHTML = `
    <div class="dock-zones" role="tablist" aria-label="Showroom Zones">
      ${ZONES.map((z) => `
        <button
          class="dock-btn ${activeZone === z.id ? 'active' : ''}"
          data-zone="${z.id}"
          id="zone-btn-${z.id}"
          title="${z.label} (${z.shortcut})"
        >
          <span>${lang === 'am' ? z.labelAm : z.label}</span>
        </button>
      `).join('')}
    </div>
    <div class="dock-controls">
      <button class="dock-tool ${walkMode ? 'active' : ''}" id="btn-walk-mode" title="Toggle Walkthrough Mode" aria-label="${walkMode ? t(lang, 'orbitMode') : t(lang, 'walkMode')}">
        ${ICONS.walk}<span class="hide-sm">${walkMode ? t(lang, 'orbitMode') : t(lang, 'walkMode')}</span>
      </button>
      <button class="dock-tool" id="btn-cycle-lighting" title="Cycle Lighting Preset" aria-label="${lightLabel}">
        ${lightIcon}<span class="hide-sm">${lightLabel}</span>
      </button>
    </div>
  `;

  container.querySelectorAll('.dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => actions.goToZone(btn.dataset.zone));
  });
  container.querySelector('#btn-walk-mode').addEventListener('click', actions.toggleWalk);
  container.querySelector('#btn-cycle-lighting').addEventListener('click', actions.cycleLighting);

  const activePill = container.querySelector('.dock-btn.active');
  if (activePill && activePill.scrollIntoView) {
    requestAnimationFrame(() => {
      try {
        activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch {
        // Ignore on older browsers
      }
    });
  }
}

export function createLabelUpdater(layer, getState, onClickProduct) {
  const nodes = new Map();
  const compactName = (name) =>
    name
      .replace(' Wireless Mouse', '')
      .replace(' Mechanical Keyboard', '')
      .replace(' Studio Headset', '')
      .replace(' Color InkTank', '')
      .replace(' Thermal Receipt POS', '')
      .replace(' Ceiling Access Point', ' AP')
      .replace(' Tri-Band Wi-Fi 6', '')
      .replace(' Workstation', '')
      .replace(' Office Bundle', '')
      .replace(' Business', '')
      .replace(' Gaming', '')
      .replace(' OLED', '')
      .replace(' Gen 12', '')
      .replace(' 2TB SSD & Hub Kit', ' 2TB Kit');

  return (labels) => {
    const { currency, showLabels, selectedProductId, productSelections, activeZone } = getState();
    const seen = new Set();
    const presentIds = new Set(labels.map((l) => l.id));
    if (!showLabels) {
      nodes.forEach((el) => { el.style.opacity = '0'; el.style.pointerEvents = 'none'; });
      return;
    }

    const vw = window.visualViewport?.width || window.innerWidth;
    const vh = window.visualViewport?.height || window.innerHeight;
    const isMobile = vw <= 640;

    // Prioritize selected/hovered/featured, then current active zone, then nearest; suppress screen-space collisions
    const sorted = [...labels].sort((a, b) => {
      if (a.active !== b.active) return a.active ? -1 : 1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      const pa = getProductById(a.id);
      const pb = getProductById(b.id);
      const aInZone = pa && activeZone !== 'overview' && pa.category === activeZone;
      const bInZone = pb && activeZone !== 'overview' && pb.category === activeZone;
      if (aInZone !== bInZone) return aInZone ? -1 : 1;
      return a.dist - b.dist;
    });

    const placedBoxes = [];
    const padX = isMobile ? 48 : 84;
    const topSafe = isMobile ? 64 : 76;
    const bottomSafe = isMobile
      ? (selectedProductId ? Math.round(vh * 0.56) : 88)
      : 92;
    const maxW = vw - padX;
    const boxHalfW = isMobile ? 66 : 95;
    const boxH = isMobile ? 30 : 34;

    sorted.forEach(({ id, x, y, active, featured }) => {
      // Hide unrelated clutter when inspecting a product closely
      if (selectedProductId && !active) return;
      // Keep tags clear of top nav bar, bottom dock, and mobile Inspector sheet
      if (y < topSafe || y > vh - bottomSafe || x < padX || x > maxW) return;

      // Simple collision check so background labels never stack on each other
      const box = { l: x - boxHalfW, r: x + boxHalfW, t: y - boxH, b: y + 4 };
      const collides = !active && placedBoxes.some((o) =>
        !(box.r < o.l || box.l > o.r || box.b < o.t || box.t > o.b)
      );
      if (collides) return;
      placedBoxes.push(box);

      const p = getProductById(id);
      if (!p) return;
      seen.add(id);

      const colors = Array.isArray(p.colors) && p.colors.length > 0 ? p.colors : [];
      const options = Array.isArray(p.options) && p.options.length > 0 ? p.options : [];
      const sel = productSelections?.[id];
      const color = sel ? colors.find((c) => c.id === sel.colorId) || colors[0] : colors[0];
      const opt = sel ? options.find((o) => o.id === sel.optionId) || options[0] : options[0];
      const livePrice = Math.max(0, (Number(p.price) || 0) + (Number(color?.priceDelta) || 0) + (Number(opt?.priceDelta) || 0));

      let el = nodes.get(id);
      if (!el) {
        el = document.createElement('button');
        el.className = 'label-tag';
        el.id = `label-${String(id).replace(/[^a-z0-9-]/gi, '')}`;
        const nameSpan = document.createElement('span');
        nameSpan.className = 'lbl-name';
        const priceSpan = document.createElement('span');
        priceSpan.className = 'lbl-price';
        el.appendChild(nameSpan);
        el.appendChild(priceSpan);
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          onClickProduct(id);
        });
        layer.appendChild(el);
        nodes.set(id, el);
      }
      el.classList.toggle('active', active);
      el.classList.toggle('featured', featured);
      const shortName = compactName(String(p.name || 'Product'));
      const priceText = livePrice > 0 ? formatETB(livePrice, currency) : 'Ask in store';
      if (el.dataset.cache !== `${shortName}|${priceText}`) {
        el.firstChild.textContent = shortName;
        el.lastChild.textContent = priceText;
        el.dataset.cache = `${shortName}|${priceText}`;
      }
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.style.zIndex = active ? '25' : featured ? '18' : '10';
    });

    nodes.forEach((el, id) => {
      if (!getProductById(id) && !presentIds.has(id)) {
        el.remove();
        nodes.delete(id);
        return;
      }
      if (!seen.has(id)) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
    });
  };
}

export function showToast(message, type = 'info') {
  const host = document.getElementById('toast-host');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 280);
  }, 2600);
}

export function renderSupportModal(modal, state, onClose) {
  modal.innerHTML = `
    <div class="modal-backdrop" id="support-backdrop">
      <div class="modal-card compact-card">
        <div class="modal-head">
          <div>
            <h2>${STORE_INFO.name}</h2>
            <p class="muted">${STORE_INFO.nameAm} · Bahir Dar</p>
          </div>
          <button class="icon-btn" id="support-close">${ICONS.close}</button>
        </div>
        <div class="modal-body support-grid">
          <div class="info-block">
            <h4>Flagship Showroom</h4>
            <p>${state.lang === 'am' ? STORE_INFO.addressAm : STORE_INFO.address}</p>
            <p class="muted">${STORE_INFO.hours}</p>
          </div>
          <div class="info-block">
            <h4>Direct Sales & Corporate Quotes</h4>
            <p><strong>Tel:</strong> ${STORE_INFO.phone}</p>
            <p><strong>Mobile / Telegram:</strong> ${STORE_INFO.mobile} (${STORE_INFO.telegram})</p>
            <p><strong>Email:</strong> ${STORE_INFO.email}</p>
            <p><strong>TIN:</strong> ${STORE_INFO.tin} (Official VAT Receipts)</p>
          </div>
          <div class="info-block">
            <h4>Store Location</h4>
            <ul class="clean-list">
              <li>Bahir Dar Main Store (Primary stock &amp; pickup hub)</li>
              <li>Nationwide delivery available across Ethiopia</li>
            </ul>
          </div>
          <div class="info-block">
            <h4>Keyboard Shortcuts</h4>
            <div class="shortcut-row"><kbd>1</kbd>–<kbd>6</kbd> Jump zones · <kbd>/</kbd> Search · <kbd>R</kbd> Reset view · <kbd>Esc</kbd> Close</div>
          </div>
        </div>
      </div>
    </div>
  `;
  modal.classList.add('open');
  modal.querySelector('#support-close').addEventListener('click', onClose);
  modal.querySelector('#support-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'support-backdrop') onClose();
  });
}

export function renderMobileMenu(container, state, actions) {
  if (!state.mobileMenuOpen) {
    container.classList.remove('open');
    container.innerHTML = '';
    return;
  }
  const { lang, currency, compareCount, ordersCount, isAdmin, user } = state;
  const userTitle = user
    ? escapeHtml(user.displayName || user.email || 'Account')
    : 'Sign in with Google';
  const userSub = user ? escapeHtml(user.email || 'Signed in · Tap to sign out') : 'Sync wishlist, orders & admin access';

  container.innerHTML = `
    <div class="modal-backdrop mobile-menu-backdrop" id="mmenu-backdrop">
      <div class="mobile-menu-sheet" role="dialog" aria-modal="true" aria-label="${t(lang, 'menu')}">
        <div class="modal-head">
          <div>
            <h2>${t(lang, 'menu')}</h2>
            <p class="muted">${STORE_INFO.name} · ${lang === 'am' ? 'ባህር ዳር' : 'Bahir Dar'}</p>
          </div>
          <button class="icon-btn" id="mmenu-close" aria-label="Close menu">${ICONS.close}</button>
        </div>

        <div class="mobile-menu-body">
          <div class="mmenu-grid">
            <button class="mmenu-tile" id="mmenu-catalog">
              ${ICONS.grid}
              <span>${t(lang, 'catalog')}</span>
            </button>
            <button class="mmenu-tile" id="mmenu-bundle">
              ${ICONS.layers}
              <span>${t(lang, 'bundle')}</span>
            </button>
            <button class="mmenu-tile" id="mmenu-compare">
              ${ICONS.scale}
              <span>${t(lang, 'compare')}${compareCount > 0 ? ` (${compareCount})` : ''}</span>
            </button>
            <button class="mmenu-tile" id="mmenu-orders">
              ${ICONS.receipt}
              <span>${t(lang, 'orders')}${ordersCount > 0 ? ` (${ordersCount})` : ''}</span>
            </button>
          </div>

          <div class="mmenu-list">
            <button class="mmenu-row ${isAdmin ? 'highlight' : ''}" id="mmenu-admin">
              <span class="mmenu-row-left">${ICONS.shield}<strong>Admin Dashboard</strong></span>
              <span class="muted">${isAdmin ? 'Owner' : 'Manage'}</span>
            </button>
            <button class="mmenu-row" id="mmenu-support">
              <span class="mmenu-row-left">${ICONS.info}<span>${t(lang, 'support')}</span></span>
              <span class="muted">Bahir Dar</span>
            </button>
            <button class="mmenu-row" id="mmenu-currency">
              <span class="mmenu-row-left"><strong>${currency}</strong><span>Currency (ETB / USD)</span></span>
              <span class="chip-inline">Switch</span>
            </button>
            <button class="mmenu-row" id="mmenu-lang">
              <span class="mmenu-row-left"><strong>${lang === 'en' ? 'EN' : 'አማ'}</strong><span>Language (English / አማርኛ)</span></span>
              <span class="chip-inline">${lang === 'en' ? 'አማ' : 'EN'}</span>
            </button>
            <button class="mmenu-row" id="mmenu-auth">
              <span class="mmenu-row-left">
                ${ICONS.user}
                <span class="mmenu-auth-text">
                  <strong>${userTitle}</strong>
                  <small class="muted">${userSub}</small>
                </span>
              </span>
              <span class="chip-inline">${user ? 'Sign out' : 'Sign in'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  container.classList.add('open');

  const close = () => actions.closeMobileMenu();
  container.querySelector('#mmenu-close').addEventListener('click', close);
  container.querySelector('#mmenu-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'mmenu-backdrop') close();
  });
  container.querySelector('#mmenu-catalog').addEventListener('click', () => { close(); actions.openCatalog(); });
  container.querySelector('#mmenu-bundle').addEventListener('click', () => { close(); actions.openBundle(); });
  container.querySelector('#mmenu-compare').addEventListener('click', () => { close(); actions.openCompare(); });
  container.querySelector('#mmenu-orders').addEventListener('click', () => { close(); actions.openOrders(); });
  container.querySelector('#mmenu-admin').addEventListener('click', () => { close(); actions.openAdmin(); });
  container.querySelector('#mmenu-support').addEventListener('click', () => { close(); actions.openSupport(); });
  container.querySelector('#mmenu-currency').addEventListener('click', () => {
    actions.toggleCurrency();
  });
  container.querySelector('#mmenu-lang').addEventListener('click', () => {
    actions.toggleLang();
  });
  container.querySelector('#mmenu-auth').addEventListener('click', () => {
    close();
    actions.toggleAuth();
  });
}

export function renderWalkPad(container, state, engine) {
  const show = !!state.walkMode && !state.selectedProductId && !state.modalType && !state.cartOpen && !state.mobileMenuOpen;
  if (!show) {
    container.classList.remove('open');
    container.innerHTML = '';
    delete container.dataset.mounted;
    engine.setVirtualMove(0, 0);
    return;
  }

  if (!container.dataset.mounted) {
    container.innerHTML = `
      <div class="dpad-grid" role="group" aria-label="Touch walk movement">
        <button type="button" class="dpad-btn up" data-fwd="1" data-rt="0" aria-label="Walk forward">${ICONS.arrowUp}</button>
        <button type="button" class="dpad-btn left" data-fwd="0" data-rt="-1" aria-label="Walk left">${ICONS.arrowLeft}</button>
        <button type="button" class="dpad-btn right" data-fwd="0" data-rt="1" aria-label="Walk right">${ICONS.arrowRight}</button>
        <button type="button" class="dpad-btn down" data-fwd="-1" data-rt="0" aria-label="Walk backward">${ICONS.arrowDown}</button>
      </div>
    `;
    container.dataset.mounted = '1';

    container.querySelectorAll('.dpad-btn').forEach((btn) => {
      const fwd = Number(btn.dataset.fwd) || 0;
      const rt = Number(btn.dataset.rt) || 0;
      const start = (e) => {
        e.preventDefault();
        btn.classList.add('pressed');
        engine.setVirtualMove(fwd, rt);
      };
      const stop = () => {
        btn.classList.remove('pressed');
        engine.setVirtualMove(0, 0);
      };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('pointerleave', stop);
    });
  }
  container.classList.add('open');
}
