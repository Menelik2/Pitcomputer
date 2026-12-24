// Firebase Auth (Google Sign-In) & Firestore Enterprise integration for Pitory Computer
import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const ADMIN_EMAIL = 'yenimovies2018@gmail.com';

// Firebase Auth pre-authorizes localhost, not numeric 127.0.0.1
if (typeof window !== 'undefined' && window.location.hostname === '127.0.0.1') {
  const next = new URL(window.location.href);
  next.hostname = 'localhost';
  window.location.replace(next.toString());
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const provider = new GoogleAuthProvider();

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function isAdminUser(user) {
  return !!(
    user &&
    user.email &&
    user.email.toLowerCase() === ADMIN_EMAIL &&
    user.emailVerified === true
  );
}

export function handleFirestoreError(error, operationType, path) {
  const code = error?.code || 'unknown';
  console.error(`Firestore ${operationType} failed at ${path} (${code})`);
  const friendly =
    code === 'permission-denied'
      ? 'You do not have permission to perform this action.'
      : code === 'unavailable'
        ? 'Network unavailable. Please check your connection and try again.'
        : 'Could not save to cloud database. Please verify your fields and try again.';
  const wrapped = new Error(friendly);
  wrapped.code = code;
  throw wrapped;
}

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export async function signOutUser() {
  await signOut(auth);
}

export async function ensureSignedIn() {
  if (auth.currentUser) return auth.currentUser;
  return signInWithGoogle();
}

export function subscribeUserData({ onOrders, onAllOrders, onWishlist, onProducts, onAuthChange }) {
  let unsubOrders = null;
  let unsubAllOrders = null;
  let unsubWishlist = null;
  let unsubProducts = null;

  const stopListeners = () => {
    if (unsubOrders) { unsubOrders(); unsubOrders = null; }
    if (unsubAllOrders) { unsubAllOrders(); unsubAllOrders = null; }
    if (unsubWishlist) { unsubWishlist(); unsubWishlist = null; }
    if (unsubProducts) { unsubProducts(); unsubProducts = null; }
  };

  const unsubAuth = onAuthStateChanged(auth, async (user) => {
    stopListeners();
    onAuthChange?.(user);
    if (!user) {
      onOrders?.([]);
      onAllOrders?.([]);
      onWishlist?.([]);
      return;
    }

    // Buyer's own orders
    const ordersQuery = query(
      collection(db, 'orders'),
      where('ownerId', '==', user.uid)
    );
    unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ ...d.data(), docId: d.id }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        onOrders?.(list);
      },
      (err) => {
        console.error('Orders listener failed:', err);
        onOrders?.([]);
      }
    );

    // Live catalog sync for signed-in users
    unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
          onProducts?.(list);
        } else {
          onProducts?.(null);
        }
      },
      (err) => {
        console.error('Products listener failed:', err);
      }
    );

    // Admin global orders stream
    if (isAdminUser(user)) {
      unsubAllOrders = onSnapshot(
        collection(db, 'orders'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ ...d.data(), docId: d.id }))
            .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
          onAllOrders?.(list);
        },
        (err) => {
          console.error('Admin orders listener failed:', err);
          onAllOrders?.([]);
        }
      );
    } else {
      onAllOrders?.([]);
    }

    // Wishlist doc scoped to user.uid
    const wlRef = doc(db, 'wishlists', user.uid);
    unsubWishlist = onSnapshot(
      wlRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          onWishlist?.(Array.isArray(data.productIds) ? data.productIds : []);
        } else {
          onWishlist?.([]);
        }
      },
      (err) => {
        console.error('Wishlist listener failed:', err);
        onWishlist?.([]);
      }
    );
  });

  return () => {
    stopListeners();
    unsubAuth();
  };
}

export async function fetchOrderItems(orderDocId) {
  const user = await ensureSignedIn();
  const q = isAdminUser(user)
    ? collection(db, 'orders', orderDocId, 'items')
    : query(collection(db, 'orders', orderDocId, 'items'), where('ownerId', '==', user.uid));
  try {
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `orders/${orderDocId}/items`);
  }
}

export async function saveOrderToCloud(order) {
  const user = await ensureSignedIn();
  const orderRef = doc(collection(db, 'orders'));
  const itemsSummary = order.items
    .map((i) => `${i.qty}× ${i.name}`)
    .join(', ')
    .slice(0, 1000);

  const rawTotal = Math.round(Number(order.totals.rawTotal || 0));
  const discount = Math.min(rawTotal, Math.round(Number(order.totals.discount || 0)));
  const net = rawTotal - discount;
  const subtotalExVat = Math.round(net / 1.15);
  const vat = net - subtotalExVat;
  const deliveryFee = Math.round(Number(order.totals.deliveryFee || 0));
  const grandTotal = net + deliveryFee;

  const payload = {
    ownerId: user.uid,
    id: order.id,
    date: order.date,
    customer: order.customer,
    phone: order.phone,
    tin: order.tin || null,
    deliveryLabel: order.deliveryLabel,
    eta: order.eta,
    payment: order.payment,
    status: 'pending',
    itemCount: order.items.length,
    itemsSummary,
    totals: {
      rawTotal,
      discount,
      subtotalExVat,
      vat,
      deliveryFee,
      grandTotal,
    },
    createdAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(orderRef, payload);

  order.items.slice(0, 50).forEach((item, idx) => {
    const itemRef = doc(db, 'orders', orderRef.id, 'items', `item-${idx}`);
    const unitPrice = Number.isFinite(Number(item.unitPrice)) ? Math.max(0, Math.min(5500000, Math.round(Number(item.unitPrice)))) : 0;
    const qty = Number.isFinite(Number(item.qty)) ? Math.max(1, Math.min(100, Math.round(Number(item.qty)))) : 1;
    batch.set(itemRef, {
      ownerId: user.uid,
      productId: String(item.productId || '').slice(0, 63),
      name: String(item.name || 'Product').trim().slice(0, 120) || 'Product',
      colorName: String(item.colorName || 'Standard').trim().slice(0, 80) || 'Standard',
      optionLabel: String(item.optionLabel || 'Standard').trim().slice(0, 120) || 'Standard',
      unitPrice,
      qty,
    });
  });

  try {
    await batch.commit();
    return { ...payload, docId: orderRef.id, items: order.items };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `orders/${orderRef.id}`);
  }
}

export async function saveWishlistToCloud(productIds) {
  const user = await ensureSignedIn();
  const uniqueIds = [...new Set(productIds)].filter((x) => typeof x === 'string' && x.length >= 2 && x.length <= 63).slice(0, 50);
  try {
    await setDoc(doc(db, 'wishlists', user.uid), {
      ownerId: user.uid,
      productIds: uniqueIds,
      updatedAt: serverTimestamp(),
    });
    return uniqueIds;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `wishlists/${user.uid}`);
  }
}

// ============ ADMIN CRUD OPERATIONS ============

const SAFE_HTTPS_RE = /^https:\/\/[^\s/@:]+(\.[^\s/@:]+)+(:[0-9]{1,5})?([/?#]\S*)?$/;
const SAFE_DATA_IMG_RE = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;

function clampInt(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampFloat(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeModelUrl(raw) {
  const s = String(raw || '').trim();
  if (!s || s.length > 1000) return null;
  if (!SAFE_HTTPS_RE.test(s)) return null;
  return s;
}

function sanitizeImageUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (s.length <= 350000 && SAFE_DATA_IMG_RE.test(s)) {
    return s;
  }
  if (s.length <= 1000 && SAFE_HTTPS_RE.test(s)) {
    return s;
  }
  return null;
}

function sanitizeColorHex(raw) {
  const s = String(raw || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : '#374151';
}

function buildProductPayload(p, isNew = false) {
  const id = String(p.id || '').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '').slice(0, 63);
  if (id.length < 2) {
    throw new Error('Product ID must be at least 2 alphanumeric characters.');
  }
  const safeColors = Array.isArray(p.colors) && p.colors.length > 0
    ? p.colors.slice(0, 10).map((c) => ({
        id: String(c?.id || 'default').slice(0, 40),
        name: String(c?.name || 'Standard').trim().slice(0, 60) || 'Standard',
        hex: sanitizeColorHex(c?.hex),
        priceDelta: clampInt(c?.priceDelta, -500000, 2000000, 0),
      }))
    : [{ id: 'default', name: 'Standard', hex: '#374151', priceDelta: 0 }];

  const safeOptions = Array.isArray(p.options) && p.options.length > 0
    ? p.options.slice(0, 10).map((o) => ({
        id: String(o?.id || 'std').slice(0, 40),
        label: String(o?.label || 'Standard Spec').trim().slice(0, 120) || 'Standard Spec',
        priceDelta: clampInt(o?.priceDelta, -500000, 2000000, 0),
      }))
    : [{ id: 'std', label: 'Standard Spec', priceDelta: 0 }];

  const payload = {
    id,
    sku: String(p.sku || 'PTR-NEW').trim().slice(0, 40) || 'PTR-NEW',
    name: String(p.name || 'Untitled Product').trim().slice(0, 120) || 'Untitled Product',
    brand: String(p.brand || 'Pitory').trim().slice(0, 60) || 'Pitory',
    category: ['laptops', 'desktops', 'accessories', 'printers', 'networking'].includes(p.category) ? p.category : 'laptops',
    modelType: String(p.modelType || 'laptop-pro').trim().slice(0, 40) || 'laptop-pro',
    modelUrl: sanitizeModelUrl(p.modelUrl),
    imageUrl: sanitizeImageUrl(p.imageUrl),
    badge: p.badge && String(p.badge).trim() ? String(p.badge).trim().slice(0, 32) : null,
    price: clampInt(p.price, 0, 5000000, 0),
    oldPrice: p.oldPrice != null && p.oldPrice !== '' ? clampInt(p.oldPrice, 0, 10000000, 0) : null,
    rating: clampFloat(p.rating, 0, 5, 4.8),
    reviewsCount: clampInt(p.reviewsCount, 0, 100000, 0),
    warranty: String(p.warranty || '1 Year Pitory Warranty').trim().slice(0, 120) || '1 Year Pitory Warranty',
    shortDesc: String(p.shortDesc || 'Official Pitory Computer Ethiopia product.').trim().slice(0, 600) || 'Official Pitory Computer Ethiopia product.',
    featured: !!p.featured,
    screenTheme: p.screenTheme ? String(p.screenTheme).trim().slice(0, 32) : null,
    stock: {
      bahirdar: p.stock?.bahirdar != null
        ? clampInt(p.stock.bahirdar, 0, 10000, 0)
        : clampInt(
            (Number(p.stock?.bole) || 0) +
              (Number(p.stock?.piassa) || 0) +
              (Number(p.stock?.megenagna) || 0),
            0,
            10000,
            0
          ),
    },
    placement: p.placement && typeof p.placement === 'object'
      ? {
          position: Array.isArray(p.placement.position) && p.placement.position.length === 3
            ? [
                clampFloat(p.placement.position[0], -15, 15, 0),
                clampFloat(p.placement.position[1], -1, 8, 0.94),
                clampFloat(p.placement.position[2], -15, 15, 0),
              ]
            : [0, 0.94, 4.2],
          rotation: Array.isArray(p.placement.rotation) && p.placement.rotation.length === 3
            ? [
                clampFloat(p.placement.rotation[0], -7, 7, 0),
                clampFloat(p.placement.rotation[1], -7, 7, 0),
                clampFloat(p.placement.rotation[2], -7, 7, 0),
              ]
            : [0, 0, 0],
          scale: clampFloat(p.placement.scale, 0.2, 3.0, 1.05),
        }
      : undefined,
    inspectOffset: Array.isArray(p.inspectOffset) && p.inspectOffset.length === 3
      ? [
          clampFloat(p.inspectOffset[0], -20, 20, 1.65),
          clampFloat(p.inspectOffset[1], -20, 20, 1.15),
          clampFloat(p.inspectOffset[2], -20, 20, 2.0),
        ]
      : undefined,
    colors: safeColors,
    optionsLabel: String(p.optionsLabel || 'Configuration').trim().slice(0, 64) || 'Configuration',
    options: safeOptions,
    specs: p.specs && typeof p.specs === 'object' ? p.specs : { Warranty: String(p.warranty || '1 Year Warranty').trim().slice(0, 120) },
    reviews: Array.isArray(p.reviews) ? p.reviews.slice(0, 50) : [],
    updatedAt: serverTimestamp(),
  };
  if (isNew) payload.createdAt = serverTimestamp();
  Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
  return payload;
}

export async function createProductInCloud(product) {
  const user = await ensureSignedIn();
  if (!isAdminUser(user)) throw new Error('Admin access required');
  const payload = buildProductPayload(product, true);
  try {
    await setDoc(doc(db, 'products', payload.id), payload);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `products/${payload.id}`);
  }
}

export async function updateProductInCloud(product) {
  const user = await ensureSignedIn();
  if (!isAdminUser(user)) throw new Error('Admin access required');
  const payload = buildProductPayload(product, false);
  const { id, createdAt: _createdAt, ...updateFields } = payload;
  try {
    await updateDoc(doc(db, 'products', id), updateFields);
    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `products/${id}`);
  }
}

export async function restockProductBranchInCloud(productId, branchId = 'bahirdar', delta = 5, currentStock = null) {
  const user = await ensureSignedIn();
  if (!isAdminUser(user)) throw new Error('Admin access required');
  if (branchId !== 'bahirdar') {
    throw new Error('Only Bahir Dar stock branch is enabled');
  }
  const safeDelta = clampInt(delta, 1, 1000, 5);
  try {
    const hasLegacy = currentStock && currentStock.bahirdar == null;
    if (hasLegacy) {
      const base =
        Math.max(0, Number(currentStock.bole) || 0) +
        Math.max(0, Number(currentStock.piassa) || 0) +
        Math.max(0, Number(currentStock.megenagna) || 0);
      await updateDoc(doc(db, 'products', productId), {
        stock: { bahirdar: clampInt(base + safeDelta, 0, 10000, safeDelta) },
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', productId), {
        'stock.bahirdar': increment(safeDelta),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `products/${productId}`);
  }
}

export async function deleteProductInCloud(productId) {
  const user = await ensureSignedIn();
  if (!isAdminUser(user)) throw new Error('Admin access required');
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
  }
}

export async function seedCatalogToCloud(defaultProducts) {
  const user = await ensureSignedIn();
  if (!isAdminUser(user)) throw new Error('Admin access required');
  try {
    const existingSnap = await getDocs(collection(db, 'products'));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    const batch = writeBatch(db);
    defaultProducts.forEach((p) => {
      const normalizedId = String(p.id || '').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '').slice(0, 63);
      const exists = existingIds.has(normalizedId);
      const payload = buildProductPayload(p, !exists);
      if (exists) {
        const { id, createdAt: _createdAt, ...updateFields } = payload;
        batch.update(doc(db, 'products', id), updateFields);
      } else {
        batch.set(doc(db, 'products', payload.id), payload);
      }
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'products');
  }
}

export async function updateOrderStatusInCloud(orderDocId, status) {
  const user = await ensureSignedIn();
  if (!isAdminUser(user)) throw new Error('Admin access required');
  try {
    await updateDoc(doc(db, 'orders', orderDocId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${orderDocId}`);
  }
}

export async function deleteOrderFromCloud(orderDocId) {
  const user = await ensureSignedIn();
  if (!isAdminUser(user)) throw new Error('Admin access required');
  try {
    const itemsSnap = await getDocs(collection(db, 'orders', orderDocId, 'items'));
    const batch = writeBatch(db);
    itemsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'orders', orderDocId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `orders/${orderDocId}`);
  }
}
