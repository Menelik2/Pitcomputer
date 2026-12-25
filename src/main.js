// Pitory Computer — Main Application Bootstrap
import './style.css';
import {
  DEFAULT_PRODUCTS,
  DELIVERY_ZONES,
  PROMO_CODES,
  ZONES,
  getProductById,
  getTotalStock,
  syncCatalogProducts,
} from './data/products.js';
import { CABINET_MODEL_TYPE, syncCabinetItems } from './data/cabinetItems.js';
import { t } from './data/i18n.js';
import { PitoryEngine } from './three/engine.js';
import {
  createLabelUpdater,
  renderMobileMenu,
  renderSupportModal,
  renderTopBar,
  renderWalkPad,
  renderZoneDock,
  showToast,
} from './ui/hud.js';
import { renderInspector } from './ui/inspector.js';
import {
  renderBundleModal,
  renderCatalogModal,
  renderCompareModal,
  renderProductDetailModal,
} from './ui/catalog.js';
import {
  renderCartDrawer,
  renderCheckoutModal,
  renderOrdersModal,
  renderReceiptModal,
} from './ui/cart.js';
import { isAdminEditing, openAdminEditProduct, renderAdminModal, resetAdminUi } from './ui/admin.js';
import {
  createProductInCloud,
  deleteOrderFromCloud,
  deleteProductInCloud,
  ensureSignedIn,
  fetchOrderItems,
  isAdminUser,
  restockProductBranchInCloud,
  saveOrderToCloud,
  saveWishlistToCloud,
  seedCatalogToCloud,
  signInWithGoogle,
  signOutUser,
  subscribeUserData,
  updateOrderStatusInCloud,
  updateProductInCloud,
} from './firebase.js';

const UI_PREFS_KEY = 'pitori_ui_prefs_v1';

function loadUiPrefs() {
  try {
    return JSON.parse(localStorage.getItem(UI_PREFS_KEY) || '{}');
  } catch {
    return {};
  }
}

const CART_KEY = 'pitori_cart_v1';

function loadSavedCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return {
      cart: Array.isArray(parsed.cart) ? parsed.cart.filter((i) => i && i.productId && i.qty > 0 && Number.isFinite(Number(i.unitPrice))) : [],
      promoCode: typeof parsed.promoCode === 'string' && Object.hasOwn(PROMO_CODES, parsed.promoCode) ? parsed.promoCode : '',
      deliveryZoneId: DELIVERY_ZONES.some((z) => z.id === parsed.deliveryZoneId) ? parsed.deliveryZoneId : DELIVERY_ZONES[0].id,
    };
  } catch {
    return {};
  }
}

const saved = loadUiPrefs();
const savedCart = loadSavedCart();

const state = {
  lang: ['en', 'am'].includes(saved.lang) ? saved.lang : 'en',
  currency: ['ETB', 'USD'].includes(saved.currency) ? saved.currency : 'ETB',
  lighting: ['daylight', 'studio', 'evening'].includes(saved.lighting) ? saved.lighting : 'daylight',
  activeZone: 'overview',
  walkMode: false,
  selectedProductId: null,
  showLabels: true,
  productSelections: {},
  user: null,
  wishlist: [],
  compareIds: [],
  cart: savedCart.cart || [],
  orders: [],
  adminOrders: [],
  cloudCatalogActive: false,
  promoCode: savedCart.promoCode || '',
  deliveryZoneId: savedCart.deliveryZoneId || DELIVERY_ZONES[0].id,
  cartOpen: false,
  modalType: null,
  detailProductId: null,
  catalogFilter: 'all',
  catalogQuery: '',
  catalogSort: 'featured',
  wishlistOnly: false,
};

function persistUiPrefs() {
  try {
    localStorage.setItem(
      UI_PREFS_KEY,
      JSON.stringify({
        lang: state.lang,
        currency: state.currency,
        lighting: state.lighting,
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function persistCart() {
  try {
    localStorage.setItem(
      CART_KEY,
      JSON.stringify({
        cart: state.cart,
        promoCode: state.promoCode,
        deliveryZoneId: state.deliveryZoneId,
      })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

const canvas = document.getElementById('scene-canvas');
const labelsLayer = document.getElementById('labels-layer');
const topbarEl = document.getElementById('topbar');
const hintBarEl = document.getElementById('hint-bar');
const dockEl = document.getElementById('zone-dock');
const walkPadEl = document.getElementById('walk-pad');
const inspectorEl = document.getElementById('inspector-panel');
const cartEl = document.getElementById('cart-host');
const mobileMenuEl = document.getElementById('mobile-menu-host');
const modalEl = document.getElementById('modal-host');
const loaderEl = document.getElementById('loader');

const isTouchDevice = () =>
  window.matchMedia?.('(pointer: coarse)')?.matches || window.innerWidth <= 860;

const updateLabels = createLabelUpdater(labelsLayer, () => state, (productId) => {
  actions.inspectIn3D(productId);
});

const engine = new PitoryEngine(canvas, {
  onSelectProduct: (id) => {
    if (state.walkMode) {
      state.walkMode = false;
      engine.setWalkMode(false);
    }
    state.mobileMenuOpen = false;
    state.selectedProductId = id;
    state.inspectorSheetMode = 'default';
    renderAll();
  },
  onHoverProduct: () => {},
  onLabelsUpdate: updateLabels,
  onZoneChange: (zoneId) => {
    state.activeZone = zoneId;
    renderDockAndHint();
  },
});

function applyBodyTheme() {
  document.body.classList.toggle('theme-evening', state.lighting === 'evening');
  document.body.classList.toggle('theme-studio', state.lighting === 'studio');
  document.body.classList.toggle('theme-daylight', state.lighting === 'daylight');
  engine.setLighting(state.lighting);
}

function renderTop() {
  renderTopBar(
    topbarEl,
    {
      ...state,
      isAdmin: isAdminUser(state.user),
      cartCount: state.cart.reduce((s, i) => s + i.qty, 0),
      compareCount: state.compareIds.length,
      ordersCount: state.orders.length,
    },
    actions
  );
}

function renderMenu() {
  renderMobileMenu(
    mobileMenuEl,
    {
      ...state,
      isAdmin: isAdminUser(state.user),
      compareCount: state.compareIds.length,
      ordersCount: state.orders.length,
    },
    actions
  );
}

function renderWalk() {
  renderWalkPad(walkPadEl, state, engine);
}

function renderDockAndHint() {
  renderZoneDock(dockEl, state, actions);
  const touch = isTouchDevice();
  hintBarEl.textContent = state.walkMode
    ? t(state.lang, touch ? 'walkTouchHint' : 'walkHint')
    : t(state.lang, touch ? 'touchHint' : 'hint');
  renderWalk();
}

function renderModal() {
  if (!state.modalType) {
    modalEl.classList.remove('open');
    renderWalk();
    return;
  }
  if (state.modalType === 'catalog') renderCatalogModal(modalEl, state, actions);
  if (state.modalType === 'product') renderProductDetailModal(modalEl, state, actions);
  if (state.modalType === 'compare') renderCompareModal(modalEl, state, actions);
  if (state.modalType === 'bundle') renderBundleModal(modalEl, state, actions);
  if (state.modalType === 'checkout') renderCheckoutModal(modalEl, state, actions);
  if (state.modalType === 'orders') renderOrdersModal(modalEl, state, actions);
  if (state.modalType === 'admin') renderAdminModal(modalEl, state, actions);
  if (state.modalType === 'support') renderSupportModal(modalEl, state, actions.closeModal);
  renderWalk();
}

function renderAll() {
  renderTop();
  renderDockAndHint();
  renderInspector(inspectorEl, state, engine, actions);
  renderCartDrawer(cartEl, state, actions);
  renderMenu();
  renderModal();
}

const actions = {
  goToZone(zoneId) {
    state.activeZone = zoneId;
    state.selectedProductId = null;
    state.inspectorSheetMode = 'default';
    state.mobileMenuOpen = false;
    state.modalType = null;
    if (state.walkMode) {
      state.walkMode = false;
      engine.setWalkMode(false);
    }
    engine.goToZone(zoneId);
    renderAll();
  },
  inspectIn3D(productId) {
    state.modalType = null;
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.inspectorSheetMode = 'default';
    if (state.walkMode) {
      state.walkMode = false;
      engine.setWalkMode(false);
    }
    state.selectedProductId = productId;
    engine.focusProduct(productId);
    renderAll();
  },
  closeInspector() {
    state.selectedProductId = null;
    state.inspectorSheetMode = 'default';
    engine.clearSelection();
    engine.goToZone(state.activeZone || 'overview');
    renderInspector(inspectorEl, state, engine, actions);
    renderWalk();
  },
  toggleInspectorSheet() {
    const order = ['default', 'expanded', 'collapsed'];
    const cur = state.inspectorSheetMode || 'default';
    state.inspectorSheetMode = order[(order.indexOf(cur) + 1) % order.length];
    renderInspector(inspectorEl, state, engine, actions);
  },
  selectColor(productId, colorId) {
    const product = getProductById(productId);
    if (!product) return;
    state.productSelections[productId] = {
      ...(state.productSelections[productId] || { optionId: product.options[0].id }),
      colorId,
    };
    const col = product.colors.find((c) => c.id === colorId);
    if (col) engine.setProductColor(productId, col.hex);
    renderInspector(inspectorEl, state, engine, actions);
  },
  selectOption(productId, optionId) {
    const product = getProductById(productId);
    if (!product) return;
    state.productSelections[productId] = {
      ...(state.productSelections[productId] || { colorId: product.colors[0].id }),
      optionId,
    };
    renderInspector(inspectorEl, state, engine, actions);
  },
  async toggleAuth() {
    try {
      if (state.user) {
        await signOutUser();
        showToast('Signed out');
      } else {
        await signInWithGoogle();
        showToast('Signed in successfully', 'success');
      }
    } catch (err) {
      if (err?.code === 'auth/popup-blocked') {
        showToast('Please allow pop-ups in your browser to sign in');
      } else if (err?.code !== 'auth/popup-closed-by-user') {
        showToast('Sign-in was cancelled or unavailable');
      }
    }
  },
  async toggleWishlist(productId) {
    if (!state.user) {
      try {
        await ensureSignedIn();
        showToast('Signed in! Tap the heart again once your saved items load.');
      } catch (err) {
        if (err?.code === 'auth/popup-blocked') {
          showToast('Allow pop-ups in Safari/Chrome to sign in and save');
        } else {
          showToast('Sign in with Google to save wishlist items');
        }
      }
      return;
    }
    const next = state.wishlist.includes(productId)
      ? state.wishlist.filter((id) => id !== productId)
      : [...state.wishlist, productId];
    try {
      const savedList = await saveWishlistToCloud(next);
      state.wishlist = savedList;
      showToast(savedList.includes(productId) ? 'Saved to wishlist' : 'Removed from saved items', 'success');
      renderInspector(inspectorEl, state, engine, actions);
      if (state.modalType === 'catalog') renderCatalogModal(modalEl, state, actions);
      if (state.modalType === 'product') renderProductDetailModal(modalEl, state, actions);
    } catch {
      showToast('Could not update wishlist right now');
    }
  },
  toggleCompare(productId) {
    const idx = state.compareIds.indexOf(productId);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        state.compareIds.shift();
        showToast('Compare list holds 3 items — replaced oldest');
      }
      state.compareIds.push(productId);
      showToast(`Added to compare (${state.compareIds.length}/3)`, 'success');
    }
    renderTop();
    renderInspector(inspectorEl, state, engine, actions);
  },
  addToCart(product, color, option, unitPrice, silent = false) {
    const totalStock = getTotalStock(product);
    if (totalStock <= 0) {
      showToast('This item is currently out of stock');
      return;
    }
    const maxStock = Math.max(1, Math.min(100, totalStock));
    const safeUnitPrice = Math.max(0, Number(unitPrice) || 0);
    const key = `${product.id}|${color.id}|${option.id}`;
    const existing = state.cart.find((i) => i.key === key);
    if (existing) {
      if (existing.qty >= maxStock) {
        showToast(`Maximum available quantity reached (${maxStock})`);
        return;
      }
      existing.qty += 1;
    } else {
      if (state.cart.length >= 50) {
        showToast('Cart holds up to 50 line items per order');
        return;
      }
      state.cart.push({
        key,
        productId: product.id,
        name: product.name,
        colorName: color.name,
        optionLabel: option.label,
        unitPrice: safeUnitPrice,
        qty: 1,
      });
    }
    persistCart();
    renderTop();
    renderCartDrawer(cartEl, state, actions);
    if (!silent) showToast(`${t(state.lang, 'added')}: ${product.name}`, 'success');
  },
  updateCartQty(key, delta) {
    const item = state.cart.find((i) => i.key === key);
    if (!item) return;
    if (delta > 0) {
      const p = getProductById(item.productId);
      const maxStock = p
        ? Math.min(100, getTotalStock(p))
        : 100;
      if (item.qty >= maxStock) {
        showToast(`Maximum available quantity reached (${maxStock})`);
        return;
      }
    }
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((i) => i.key !== key);
      if (state.cart.length === 0) state.promoCode = '';
      else if (state.promoCode === 'BUNDLE5' && state.cart.length < 2) state.promoCode = '';
    }
    persistCart();
    renderTop();
    renderCartDrawer(cartEl, state, actions);
  },
  removeCartItem(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    if (state.cart.length === 0) state.promoCode = '';
    else if (state.promoCode === 'BUNDLE5' && state.cart.length < 2) state.promoCode = '';
    persistCart();
    renderTop();
    renderCartDrawer(cartEl, state, actions);
  },
  setDeliveryZone(zoneId) {
    state.deliveryZoneId = zoneId;
    persistCart();
    renderCartDrawer(cartEl, state, actions);
  },
  applyPromo(code) {
    if (!code) {
      state.promoCode = '';
      showToast('Promo code cleared');
    } else if (code === 'BUNDLE5' && state.cart.length < 2) {
      showToast('Add at least 2 items to use BUNDLE5');
    } else if (Object.hasOwn(PROMO_CODES, code)) {
      state.promoCode = code;
      showToast(`Promo applied: ${PROMO_CODES[code].label}`, 'success');
    } else {
      showToast('Invalid code — try PITORY10, BDR5, or BUNDLE5');
    }
    persistCart();
    renderCartDrawer(cartEl, state, actions);
  },
  openMobileMenu() {
    state.cartOpen = false;
    state.mobileMenuOpen = true;
    renderCartDrawer(cartEl, state, actions);
    renderMenu();
    renderWalk();
  },
  closeMobileMenu() {
    state.mobileMenuOpen = false;
    renderMenu();
    renderWalk();
  },
  openCart() {
    state.modalType = null;
    state.mobileMenuOpen = false;
    state.cartOpen = true;
    renderMenu();
    renderModal();
    renderCartDrawer(cartEl, state, actions);
  },
  closeCart() {
    state.cartOpen = false;
    renderCartDrawer(cartEl, state, actions);
    renderWalk();
  },
  openCatalog() {
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.modalType = 'catalog';
    renderMenu();
    renderCartDrawer(cartEl, state, actions);
    renderModal();
  },
  openProductInfo(productId) {
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.detailProductId = productId;
    state.modalType = 'product';
    renderMenu();
    renderCartDrawer(cartEl, state, actions);
    renderModal();
  },
  openBundle() {
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.modalType = 'bundle';
    renderMenu();
    renderModal();
  },
  openCompare() {
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.modalType = 'compare';
    renderMenu();
    renderModal();
  },
  openOrders() {
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.modalType = 'orders';
    renderMenu();
    renderModal();
  },
  openAdmin() {
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.modalType = 'admin';
    renderMenu();
    renderCartDrawer(cartEl, state, actions);
    renderModal();
  },
  openSupport() {
    state.mobileMenuOpen = false;
    state.modalType = 'support';
    renderMenu();
    renderModal();
  },
  openCheckout() {
    state.cartOpen = false;
    state.mobileMenuOpen = false;
    state.modalType = 'checkout';
    renderMenu();
    renderCartDrawer(cartEl, state, actions);
    renderModal();
  },
  closeModal() {
    if (state.modalType === 'admin') resetAdminUi();
    state.modalType = null;
    modalEl.classList.remove('open');
    renderWalk();
  },
  updateCatalogState(patch, rerender = true) {
    Object.assign(state, patch);
    if (rerender) renderCatalogModal(modalEl, state, actions);
  },
  async completeOrder(order) {
    const savedOrder = await saveOrderToCloud(order);
    state.cart = [];
    state.promoCode = '';
    persistCart();
    renderTop();
    showToast(`Order ${order.id} confirmed!`, 'success');
    return savedOrder;
  },
  loadOrderItems(orderDocId) {
    return fetchOrderItems(orderDocId);
  },
  // ============ ADMIN CRUD HANDLERS ============
  openAdminEditProduct(productId) {
    const item = getProductById(productId);
    if (!item) return;
    if (isAdminUser(state.user)) {
      openAdminEditProduct(item, { returnToInspector: true });
    }
    state.mobileMenuOpen = false;
    state.modalType = 'admin';
    renderModal();
  },
  async adminSeedCatalog(defaultList) {
    const list = defaultList || DEFAULT_PRODUCTS;
    await seedCatalogToCloud(list);
    showToast(`Seeded ${list.length} default showroom products!`, 'success');
  },
  async adminSaveProduct(product, isNew) {
    if (isNew) {
      await createProductInCloud(product);
      showToast(`Created: ${product.name}`, 'success');
    } else {
      await updateProductInCloud(product);
      showToast(`Updated: ${product.name}`, 'success');
    }
  },
  async adminRestockBranch(productId, branchId = 'bahirdar', delta = 5, currentStock = null) {
    await restockProductBranchInCloud(productId, branchId, delta, currentStock);
    showToast(`Added +${delta} units to Bahir Dar stock`, 'success');
  },
  async adminDeleteProduct(productId) {
    await deleteProductInCloud(productId);
    showToast('Product deleted from catalog & 3D showroom');
  },
  async adminUpdateOrderStatus(orderDocId, status) {
    await updateOrderStatusInCloud(orderDocId, status);
    showToast(`Order status updated to "${status}"`, 'success');
  },
  async adminDeleteOrder(orderDocId) {
    await deleteOrderFromCloud(orderDocId);
    showToast('Order deleted');
  },
  async adminOpenOrderInvoice(orderDocId) {
    const ord = state.adminOrders.find((o) => o.docId === orderDocId);
    if (!ord) return;
    try {
      const items = await fetchOrderItems(orderDocId);
      if (state.modalType === 'admin') {
        renderReceiptModal(modalEl, { ...ord, items }, state, actions);
      }
    } catch {
      showToast('Could not load order items right now');
    }
  },
  toggleCurrency() {
    state.currency = state.currency === 'ETB' ? 'USD' : 'ETB';
    persistUiPrefs();
    renderAll();
    showToast(`Currency switched to ${state.currency}`);
  },
  toggleLang() {
    state.lang = state.lang === 'en' ? 'am' : 'en';
    persistUiPrefs();
    renderAll();
    showToast(state.lang === 'am' ? 'ቋንቋ፡ አማርኛ' : 'Language: English');
  },
  toggleWalk() {
    state.walkMode = !state.walkMode;
    if (state.walkMode && state.selectedProductId) {
      state.selectedProductId = null;
      engine.clearSelection();
      renderInspector(inspectorEl, state, engine, actions);
    }
    engine.setWalkMode(state.walkMode);
    renderDockAndHint();
    const touch = isTouchDevice();
    showToast(state.walkMode
      ? (touch ? 'Walk Mode: Hold arrow buttons to walk' : 'Walk Mode: WASD / Arrows to explore')
      : 'Orbit Mode enabled');
  },
  cycleLighting() {
    const order = ['daylight', 'studio', 'evening'];
    state.lighting = order[(order.indexOf(state.lighting) + 1) % order.length];
    persistUiPrefs();
    applyBodyTheme();
    renderDockAndHint();
  },
};

function reconcileStateWithCatalog() {
  const beforeCartLen = state.cart.length;
  state.cart = state.cart.filter((item) => !!getProductById(item.productId));
  if (state.cart.length !== beforeCartLen) {
    if (state.cart.length === 0) state.promoCode = '';
    else if (state.promoCode === 'BUNDLE5' && state.cart.length < 2) state.promoCode = '';
    persistCart();
    showToast('An unavailable item was removed from your cart');
  }
  state.compareIds = state.compareIds.filter((id) => !!getProductById(id));
  if (state.selectedProductId && !getProductById(state.selectedProductId)) {
    state.selectedProductId = null;
    engine.clearSelection();
  }
  if (state.detailProductId && !getProductById(state.detailProductId)) {
    state.detailProductId = null;
    if (state.modalType === 'product') state.modalType = 'catalog';
  }
}

// Live Firebase subscriptions gated strictly inside onAuthStateChanged
subscribeUserData({
  onOrders: (orders) => {
    state.orders = orders;
    renderTop();
    if (state.mobileMenuOpen) renderMenu();
    if (state.modalType === 'orders') renderOrdersModal(modalEl, state, actions);
  },
  onAllOrders: (allOrders) => {
    state.adminOrders = allOrders;
    if (state.modalType === 'admin' && !isAdminEditing()) renderAdminModal(modalEl, state, actions);
  },
  onWishlist: (wishlist) => {
    state.wishlist = wishlist;
    renderInspector(inspectorEl, state, engine, actions);
    if (state.modalType === 'catalog') renderCatalogModal(modalEl, state, actions);
  },
  onProducts: (cloudProducts) => {
    if (cloudProducts && cloudProducts.length > 0) {
      const floorProducts = cloudProducts.filter((p) => p.modelType !== CABINET_MODEL_TYPE);
      const cabinetCloud = cloudProducts.filter((p) => p.modelType === CABINET_MODEL_TYPE);
      syncCabinetItems(cabinetCloud);
      state.cloudCatalogActive = floorProducts.length > 0;
      const activeFloor = floorProducts.length > 0 ? floorProducts : DEFAULT_PRODUCTS;
      syncCatalogProducts(activeFloor);
      engine.syncProducts(activeFloor);
    } else {
      syncCabinetItems([]);
      state.cloudCatalogActive = false;
      syncCatalogProducts(DEFAULT_PRODUCTS);
      engine.syncProducts(DEFAULT_PRODUCTS);
    }
    reconcileStateWithCatalog();
    // Never wipe an active Admin edit form or Checkout form during background sync
    renderTop();
    renderDockAndHint();
    renderInspector(inspectorEl, state, engine, actions);
    if (state.cartOpen) renderCartDrawer(cartEl, state, actions);
    if (state.modalType && state.modalType !== 'checkout' && !(state.modalType === 'admin' && isAdminEditing())) {
      renderModal();
    }
  },
  onAuthChange: (user) => {
    state.user = user;
    renderTop();
    if (state.mobileMenuOpen) renderMenu();
    if (state.modalType === 'orders') renderOrdersModal(modalEl, state, actions);
    if (state.modalType === 'admin' && !isAdminEditing()) renderAdminModal(modalEl, state, actions);
    if (state.modalType === 'checkout') renderCheckoutModal(modalEl, state, actions);
  },
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
    if (e.key === 'Escape') actions.closeModal();
    return;
  }
  if (e.key === 'Escape') {
    if (state.modalType) actions.closeModal();
    else if (state.mobileMenuOpen) actions.closeMobileMenu();
    else if (state.cartOpen) actions.closeCart();
    else if (state.selectedProductId) actions.closeInspector();
    return;
  }
  // Ignore single-key navigation shortcuts while modals, menu, or cart drawer are open
  if (state.modalType || state.cartOpen || state.mobileMenuOpen) return;

  if (e.key === '/') {
    e.preventDefault();
    actions.openCatalog();
    setTimeout(() => modalEl.querySelector('#cat-search')?.focus(), 40);
  } else if (e.shiftKey && (e.key === 'A' || e.key === 'a')) {
    actions.openAdmin();
  } else if (e.key === 'r' || e.key === 'R') {
    actions.goToZone('overview');
  } else {
    const idx = parseInt(e.key, 10) - 1;
    if (idx >= 0 && idx < ZONES.length) {
      actions.goToZone(ZONES[idx].id);
    }
  }
});

// Boot
applyBodyTheme();
renderAll();
setTimeout(() => loaderEl.classList.add('done'), 420);
