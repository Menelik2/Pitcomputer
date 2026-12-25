// Pitory Computer — Full-CRUD Admin Dashboard (Products, Branch Stock, Orders & Metrics)
import {
  CATEGORIES,
  DEFAULT_PRODUCTS,
  MODEL_TYPES,
  ORDER_STATUSES,
  PRODUCTS,
  formatETB,
  getTotalStock,
} from '../data/products.js';
import {
  SHOWROOM_TABLES,
  degToRad,
  detectTableAndSlot,
  findOccupantAt,
  findOpenPlacement,
  getTableById,
  radToDeg,
} from '../data/placement.js';
import {
  CABINET_ITEMS,
  CABINET_MODEL_TYPE,
  isCabinetItem,
  isCabinetSavedInCloud,
  stripCabinetLocalFields,
} from '../data/cabinetItems.js';
import { ADMIN_EMAIL, isAdminUser } from '../firebase.js';
import { ICONS, escapeHtml } from './hud.js';

let ui = {
  tab: 'products', // 'overview' | 'products' | 'cabinets' | 'orders' | 'lowstock'
  search: '',
  category: 'all',
  cabinetWall: 'all',
  orderStatus: 'all',
  editingProduct: null, // null | 'new' | product object
  confirmDeleteId: null,
  confirmDeleteOrderId: null,
  busy: false,
  error: '',
  uploadedImageData: null, // compressed data:image/... URI when uploading from device
  imageCleared: false,
  draftPlacement: null, // { tableId, slotId, x, y, z, rotDeg, scale }
  placementTouched: false,
  confirmSeed: false,
  returnToInspector: false,
};

export function resetAdminUi() {
  ui.editingProduct = null;
  ui.confirmDeleteId = null;
  ui.confirmDeleteOrderId = null;
  ui.confirmSeed = false;
  ui.error = '';
  ui.uploadedImageData = null;
  ui.imageCleared = false;
  ui.draftPlacement = null;
  ui.placementTouched = false;
  ui.returnToInspector = false;
}

export function openAdminEditProduct(product, { returnToInspector = false } = {}) {
  if (!product) return;
  ui.tab = isCabinetItem(product) ? 'cabinets' : 'products';
  ui.editingProduct = JSON.parse(JSON.stringify(product));
  ui.error = '';
  ui.uploadedImageData = null;
  ui.imageCleared = false;
  ui.draftPlacement = null;
  ui.placementTouched = false;
  ui.returnToInspector = !!returnToInspector;
}

export function isAdminEditing() {
  return !!ui.editingProduct;
}

const SAFE_HTTPS_RE = /^https:\/\/[^\s/@:]+(\.[^\s/@:]+)+(:[0-9]{1,5})?([/?#]\S*)?$/;
const SAFE_DATA_IMG_RE = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;

function isSafeImgSrc(raw) {
  const s = String(raw || '').trim();
  return (s.length <= 1000 && SAFE_HTTPS_RE.test(s)) || (s.length <= 350000 && SAFE_DATA_IMG_RE.test(s));
}

function compressImageFile(file, maxDim = 720) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f7f5f0';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        const tryEncode = (mime, q) => {
          try {
            const out = canvas.toDataURL(mime, q);
            return out.startsWith(`data:${mime};base64,`) ? out : null;
          } catch {
            return null;
          }
        };

        const attempts = [
          ['image/webp', 0.8],
          ['image/jpeg', 0.78],
          ['image/webp', 0.62],
          ['image/jpeg', 0.62],
          ['image/jpeg', 0.45],
        ];
        for (const [mime, q] of attempts) {
          const out = tryEncode(mime, q);
          if (out && out.length <= 340000) {
            return resolve(out);
          }
        }
        reject(new Error('Image is too large even after compression. Try a smaller photo.'));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function renderSlotPillsMarkup(tableId, activeSlotId, ignoreId) {
  if (tableId === 'custom') {
    return `<span class="adm-helper">Using custom X / Y / Z coordinates inside the showroom.</span>`;
  }
  const table = getTableById(tableId);
  return table.slots
    .map((slot) => {
      const occupant = findOccupantAt(slot.position, PRODUCTS, ignoreId, 0.72);
      const isSelected = slot.id === activeSlotId;
      const cls = `slot-pill ${isSelected ? 'active' : ''} ${occupant ? 'occupied' : 'free'}`;
      const title = occupant ? `Occupied by ${occupant.name}` : 'Open slot';
      return `<button type="button" class="${cls}" data-slot-pick="${slot.id}" title="${escapeHtml(title)}">
        <span>${escapeHtml(slot.label)}</span>
        <small>${occupant ? 'Used' : 'Free'}</small>
      </button>`;
    })
    .join('');
}

export function renderAdminModal(modal, state, actions) {
  const { user, currency, adminOrders = [], cloudCatalogActive } = state;
  const isAdmin = isAdminUser(user);

  const closeAndReset = () => {
    ui.editingProduct = null;
    ui.confirmDeleteId = null;
    ui.confirmDeleteOrderId = null;
    ui.error = '';
    ui.uploadedImageData = null;
    ui.imageCleared = false;
    ui.draftPlacement = null;
    ui.placementTouched = false;
    actions.closeModal();
  };

  if (!user || !isAdmin) {
    modal.innerHTML = `
      <div class="modal-backdrop" id="adm-backdrop">
        <div class="modal-card compact-card" role="dialog" aria-modal="true" aria-label="Admin Dashboard">
          <div class="modal-head">
            <div>
              <h2>Admin Dashboard</h2>
              <p class="muted">Pitory Computer Store Management</p>
            </div>
            <button class="icon-btn" id="adm-close">${ICONS.close}</button>
          </div>
          <div class="modal-body empty-state">
            ${!user ? `
              <p>Sign in with the store owner Google account to create, edit, or delete products and manage customer orders.</p>
              <button class="btn-primary" id="adm-signin">Sign in with Google</button>
            ` : `
              <p>Signed in as <strong>${escapeHtml(user.email || 'user')}</strong>. Admin CRUD access is restricted to <strong>${escapeHtml(ADMIN_EMAIL)}</strong>.</p>
              <button class="btn-outline" id="adm-signout">Sign out &amp; switch account</button>
            `}
          </div>
        </div>
      </div>
    `;
    modal.classList.add('open');
    modal.querySelector('#adm-close').addEventListener('click', closeAndReset);
    modal.querySelector('#adm-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'adm-backdrop') closeAndReset();
    });
    const si = modal.querySelector('#adm-signin');
    if (si) si.addEventListener('click', actions.toggleAuth);
    const so = modal.querySelector('#adm-signout');
    if (so) so.addEventListener('click', actions.toggleAuth);
    return;
  }

  // Admin metrics
  const totalProducts = PRODUCTS.length;
  const totalUnits = PRODUCTS.reduce((s, p) => s + getTotalStock(p), 0);
  const lowStockItems = PRODUCTS.filter((p) => getTotalStock(p) <= 5);
  const revenue = adminOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + (Number(o.totals?.grandTotal) || 0), 0);

  const renderFormView = () => {
    const isNew = ui.editingProduct === 'new';
    const p = isNew
      ? {
          id: '',
          sku: `PTR-NEW-${String(Math.floor(100 + Math.random() * 899))}`,
          name: '',
          brand: 'Pitory',
          category: 'laptops',
          modelType: 'laptop-pro',
          modelUrl: '',
          imageUrl: '',
          badge: '',
          price: 95000,
          oldPrice: '',
          warranty: '1 Year Pitory Official Warranty',
          shortDesc: '',
          stock: { bahirdar: 5 },
          colors: [{ id: 'titanium', name: 'Space Gray', hex: '#4b5159', priceDelta: 0 }],
          optionsLabel: 'Configuration',
          options: [{ id: 'std', label: 'Standard Spec', priceDelta: 0 }],
        }
      : ui.editingProduct;

    const primaryColor = p.colors?.[0] || { name: 'Standard', hex: '#4b5159' };
    const activeImg = ui.imageCleared
      ? ''
      : (ui.uploadedImageData || (isSafeImgSrc(p.imageUrl) ? p.imageUrl : ''));
    const existingRemoteImgUrl = !ui.imageCleared && !ui.uploadedImageData && SAFE_HTTPS_RE.test(String(p.imageUrl || ''))
      ? String(p.imageUrl)
      : '';
    const isGlbModel = p.modelType === 'custom-glb';
    const isPhotoStand = p.modelType === 'photo-stand';
    const isCabinet = !isNew && isCabinetItem(p);
    const cabMeta = isCabinet ? p.cabinetMeta : null;
    const cabSaved = isCabinet ? isCabinetSavedInCloud(p.id) : false;

    if (!ui.draftPlacement) {
      if (isNew) {
        const auto = findOpenPlacement({ category: p.category, products: PRODUCTS });
        ui.draftPlacement = {
          tableId: auto.tableId,
          slotId: auto.slotId,
          x: auto.placement.position[0],
          y: auto.placement.position[1],
          z: auto.placement.position[2],
          rotDeg: radToDeg(auto.placement.rotation[1]),
          scale: auto.placement.scale,
        };
      } else {
        const detected = detectTableAndSlot(p.placement);
        const pos = p.placement?.position || [0, 0.94, 4.2];
        const rot = p.placement?.rotation || [0, 0, 0];
        ui.draftPlacement = {
          tableId: detected.tableId,
          slotId: detected.slotId,
          x: Number(pos[0] || 0),
          y: Number(pos[1] || 0.94),
          z: Number(pos[2] || 0),
          rotDeg: radToDeg(rot[1] || 0),
          scale: Number(p.placement?.scale || 1.05),
        };
      }
    }
    const dp = ui.draftPlacement;
    const initOccupant = isCabinet ? null : findOccupantAt([dp.x, dp.y, dp.z], PRODUCTS, isNew ? null : p.id, 0.72);
    const specEntries = p.specs && typeof p.specs === 'object' ? Object.entries(p.specs) : [];

    return `
      <form id="adm-product-form" class="adm-form">
        <div class="adm-form-head">
          <h3>${isNew ? 'Create New Product' : isCabinet ? `Edit Shelf Device: ${escapeHtml(p.name)}` : `Edit: ${escapeHtml(p.name)}`}</h3>
          <button type="button" class="btn-outline sm" id="adm-cancel-edit">${ui.returnToInspector ? 'Back to 3D View' : 'Back to List'}</button>
        </div>

        ${cabMeta ? `
          <div class="adm-cab-banner">
            <strong>${escapeHtml(cabMeta.wallLabel)} · ${escapeHtml(cabMeta.bayLabel)} · ${escapeHtml(cabMeta.shelfLabel)}</strong>
            <span class="cab-status-chip ${cabSaved ? 'saved' : 'default'}">${cabSaved ? 'Saved in Cloud' : 'Default Info'}</span>
          </div>
        ` : ''}

        ${ui.error ? `<div class="form-error" role="alert">${escapeHtml(ui.error)}</div>` : ''}

        <div class="form-row-2">
          <label class="field-block">
            <span>${isCabinet ? 'Device Name *' : 'Product Name *'}</span>
            <input type="text" id="af-name" required maxlength="120" placeholder="Dell XPS 15 OLED" value="${escapeHtml(p.name)}" />
          </label>
          <label class="field-block">
            <span>Brand *</span>
            <input type="text" id="af-brand" required maxlength="60" placeholder="Dell" value="${escapeHtml(p.brand)}" />
          </label>
        </div>

        <div class="form-row-2">
          <label class="field-block">
            <span>SKU *</span>
            <input type="text" id="af-sku" required maxlength="40" value="${escapeHtml(p.sku)}" />
          </label>
          <label class="field-block">
            <span>Product ID (slug) ${isNew ? '' : '· locked'}</span>
            <input type="text" id="af-id" maxlength="63" placeholder="auto-from-name" value="${escapeHtml(p.id)}" ${isNew ? '' : 'readonly'} />
          </label>
        </div>

        <div class="form-row-2">
          <label class="field-block">
            <span>Category *</span>
            <select class="select-input" id="af-category">
              ${CATEGORIES.filter((c) => c.id !== 'all').map((c) => `<option value="${c.id}" ${p.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
          </label>
          ${isCabinet ? `
            <input type="hidden" id="af-model" value="${CABINET_MODEL_TYPE}" />
            <label class="field-block">
              <span>Display Location</span>
              <input type="text" value="Wall Cabinet (Fixed Shelf)" readonly />
            </label>
          ` : `
            <label class="field-block">
              <span>3D Showroom Model *</span>
              <select class="select-input" id="af-model">
                ${MODEL_TYPES.map((m) => `<option value="${m.id}" ${p.modelType === m.id ? 'selected' : ''}>${m.label}</option>`).join('')}
              </select>
            </label>
          `}
        </div>

        <div class="adm-3d-box">
          <div class="adm-3d-head">
            <span id="adm-media-title">${isGlbModel ? 'Custom 3D File (.glb / .gltf URL)' : isPhotoStand ? 'Photo 3D Display Stand' : 'Optional Product Photo (Catalog & Stand)'}</span>
          </div>

          <div id="adm-glb-field" style="${isGlbModel ? '' : 'display:none'}">
            <label class="field-block">
              <span>3D Model URL (https://... .glb or .gltf)</span>
              <input type="url" id="af-model-url" maxlength="1000" placeholder="https://example.com/models/laptop.glb" value="${escapeHtml(p.modelUrl || '')}" />
            </label>
            <p class="adm-helper" style="margin-top:4px">Auto-scales and centers onto the showroom table. If the host blocks CORS or fails to load, the product photo display stand is shown as a fallback.</p>
          </div>

          <label class="field-block">
            <span>Product Photo URL (optional)</span>
            <input type="url" id="af-image-url" maxlength="1000" placeholder="https://example.com/product.jpg" value="${escapeHtml(existingRemoteImgUrl)}" />
          </label>

          <div class="adm-media-row">
            <label class="btn-outline sm adm-upload-btn" for="af-photo-file">
              <span>Upload Photo</span>
              <input type="file" id="af-photo-file" accept="image/*" style="display:none" />
            </label>
            ${activeImg ? `<img src="${escapeHtml(activeImg)}" alt="Preview" class="adm-thumb-preview" id="adm-photo-preview" referrerpolicy="no-referrer" />` : `<img src="" alt="Preview" class="adm-thumb-preview" id="adm-photo-preview" style="display:none" referrerpolicy="no-referrer" />`}
            <button type="button" class="btn-outline sm" id="af-clear-photo" style="${activeImg ? '' : 'display:none'}">Remove Photo</button>
            <span class="adm-helper" id="adm-photo-status">${ui.uploadedImageData ? `Compressed photo ready (${Math.round(ui.uploadedImageData.length / 1024)} KB) — saved free in database` : 'Upload from iPhone camera/gallery or paste a photo link.'}</span>
          </div>
        </div>

        ${!isCabinet ? `
        <div class="adm-3d-box" id="adm-placement-box">
          <div class="adm-3d-head">
            <span>3D Showroom Placement &amp; Rotation</span>
            <button type="button" class="btn-outline sm" id="af-auto-place">Auto-Find Free Slot</button>
          </div>

          <label class="field-block">
            <span>Showroom Table</span>
            <select class="select-input" id="af-table">
              ${SHOWROOM_TABLES.map((t) => `<option value="${t.id}" ${dp.tableId === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
              <option value="custom" ${dp.tableId === 'custom' ? 'selected' : ''}>Custom X / Y / Z Coordinates</option>
            </select>
          </label>

          <div class="slot-pills" id="af-slots">
            ${renderSlotPillsMarkup(dp.tableId, dp.slotId, isNew ? null : p.id)}
          </div>

          <div class="adm-overlap-warn" id="af-overlap-warn" style="${initOccupant ? '' : 'display:none'}">
            ${initOccupant ? `Overlaps with "${escapeHtml(initOccupant.name)}" — tap Auto-Find Free Slot to avoid overlap.` : ''}
          </div>

          <div class="form-row-2">
            <div class="field-block">
              <span>Rotation: <strong id="af-rot-readout">${dp.rotDeg}°</strong></span>
              <div class="adm-slider-row">
                <input type="range" id="af-rot-deg" min="-180" max="180" step="1" value="${dp.rotDeg}" />
              </div>
              <div class="rot-presets">
                ${[-90, 0, 45, 90, 180].map((ang) => `<button type="button" class="rot-btn" data-rot-preset="${ang}">${ang}°</button>`).join('')}
              </div>
            </div>
            <div class="field-block">
              <span>3D Size / Scale: <strong id="af-scale-readout">${dp.scale.toFixed(2)}×</strong></span>
              <div class="adm-slider-row">
                <input type="range" id="af-scale" min="0.5" max="2.0" step="0.05" value="${dp.scale}" />
              </div>
              <span class="adm-helper" id="af-pos-summary">x: ${dp.x.toFixed(2)} · y: ${dp.y.toFixed(2)} · z: ${dp.z.toFixed(2)}</span>
            </div>
          </div>

          <details class="adm-coords-details" ${dp.tableId === 'custom' ? 'open' : ''}>
            <summary>Fine-tune exact X / Y / Z position</summary>
            <div class="form-row-3" style="margin-top:8px">
              <label class="field-block">
                <span>X (Left/Right)</span>
                <input type="number" id="af-pos-x" step="0.05" min="-10.8" max="10.8" value="${dp.x.toFixed(2)}" />
              </label>
              <label class="field-block">
                <span>Y (Height)</span>
                <input type="number" id="af-pos-y" step="0.02" min="0.2" max="3.5" value="${dp.y.toFixed(2)}" />
              </label>
              <label class="field-block">
                <span>Z (Back/Front)</span>
                <input type="number" id="af-pos-z" step="0.05" min="-8.6" max="8.6" value="${dp.z.toFixed(2)}" />
              </label>
            </div>
          </details>
        </div>
        ` : ''}

        <div class="form-row-3">
          <label class="field-block">
            <span>Price (ETB) *</span>
            <input type="number" id="af-price" required min="0" max="5000000" step="1" value="${Number(p.price || 0)}" />
          </label>
          <label class="field-block">
            <span>Old Price (optional)</span>
            <input type="number" id="af-oldprice" min="0" max="10000000" step="1" placeholder="None" value="${p.oldPrice ? Number(p.oldPrice) : ''}" />
          </label>
          <label class="field-block">
            <span>Badge (optional)</span>
            <input type="text" id="af-badge" maxlength="32" placeholder="New / Sale" value="${escapeHtml(p.badge || '')}" />
          </label>
        </div>

        <label class="field-block">
          <span>Stock: Bahir Dar *</span>
          <input type="number" id="af-bahirdar" required min="0" max="10000" value="${getTotalStock(p)}" />
        </label>

        ${!isCabinet ? `
        <div class="form-row-3">
          <label class="field-block">
            <span>Primary Finish Name</span>
            <input type="text" id="af-color-name" maxlength="40" value="${escapeHtml(primaryColor.name)}" />
          </label>
          <label class="field-block">
            <span>3D Chassis Color</span>
            <input type="color" id="af-color-hex" value="${escapeHtml(primaryColor.hex || '#4b5159')}" class="color-input" />
          </label>
          <label class="field-block">
            <span>Warranty *</span>
            <input type="text" id="af-warranty" required maxlength="120" value="${escapeHtml(p.warranty)}" />
          </label>
        </div>
        ` : `
        <input type="hidden" id="af-color-name" value="${escapeHtml(primaryColor.name)}" />
        <input type="hidden" id="af-color-hex" value="${escapeHtml(primaryColor.hex || '#4b5159')}" />
        <label class="field-block">
          <span>Warranty *</span>
          <input type="text" id="af-warranty" required maxlength="120" value="${escapeHtml(p.warranty)}" />
        </label>
        `}

        <label class="field-block">
          <span>Short Description *</span>
          <textarea id="af-desc" required maxlength="600" rows="3" class="text-area">${escapeHtml(p.shortDesc)}</textarea>
        </label>

        <div class="adm-3d-box" id="adm-specs-box">
          <div class="adm-3d-head">
            <span>Device Specifications (Key → Value)</span>
            <button type="button" class="btn-outline sm" id="af-add-spec">+ Add Spec</button>
          </div>
          <div class="adm-specs-list" id="af-specs-list">
            ${(specEntries.length > 0 ? specEntries : [['Model', '']]).map(([k, v]) => `
              <div class="adm-spec-row">
                <input type="text" class="spec-key-input" maxlength="40" placeholder="Spec name (e.g. RAM)" value="${escapeHtml(k)}" />
                <input type="text" class="spec-val-input" maxlength="160" placeholder="Value (e.g. 16GB DDR4)" value="${escapeHtml(String(v ?? ''))}" />
                <button type="button" class="btn-outline sm danger-text spec-del-btn" aria-label="Remove spec">${ICONS.trash}</button>
              </div>
            `).join('')}
          </div>
          <span class="adm-helper">Add details like Model, Resolution, Ports, Speed, Size, or Condition.</span>
        </div>

        <div class="adm-form-foot">
          <button type="button" class="btn-outline" id="adm-cancel-edit-2">Cancel</button>
          <button type="submit" class="btn-primary" id="adm-save-btn" ${ui.busy ? 'disabled' : ''}>
            ${ui.busy ? 'Saving…' : isNew ? 'Create Product' : 'Save Changes'}
          </button>
        </div>
      </form>
    `;
  };

  const renderOverview = () => {
    const byCat = CATEGORIES.filter((c) => c.id !== 'all').map((c) => {
      const items = PRODUCTS.filter((p) => p.category === c.id);
      const units = items.reduce((s, p) => s + getTotalStock(p), 0);
      return { ...c, count: items.length, units };
    });
    const maxUnits = Math.max(1, ...byCat.map((c) => c.units));

    return `
      <div class="adm-kpis">
        <div class="kpi-card"><span>Products</span><strong>${totalProducts}</strong></div>
        <div class="kpi-card"><span>Inventory Units</span><strong>${totalUnits}</strong></div>
        <div class="kpi-card"><span>Orders</span><strong>${adminOrders.length}</strong></div>
        <div class="kpi-card"><span>Revenue (${currency})</span><strong>${formatETB(revenue, currency)}</strong></div>
      </div>

      <div class="adm-section">
        <div class="section-label">Inventory by Category (Bahir Dar)</div>
        <div class="adm-bars">
          ${byCat.map((c) => `
            <div class="adm-bar-row">
              <span class="bar-label">${c.label} (${c.count})</span>
              <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.units / maxUnits) * 100)}%"></div></div>
              <strong class="bar-val">${c.units} u.</strong>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="adm-quick-actions">
        <button class="btn-primary" id="adm-quick-new">+ Add Product</button>
        <button class="btn-outline" id="adm-quick-orders">Manage Orders (${adminOrders.length})</button>
        ${cloudCatalogActive && ui.confirmSeed ? `
          <button class="btn-outline" id="adm-seed-cancel" ${ui.busy ? 'disabled' : ''}>Cancel Reset</button>
          <button class="btn-primary" id="adm-seed-confirm" ${ui.busy ? 'disabled' : ''}>Confirm Reset ${DEFAULT_PRODUCTS.length} Defaults</button>
        ` : `
          <button class="btn-outline" id="adm-seed-btn" ${ui.busy ? 'disabled' : ''}>
            ${cloudCatalogActive ? `Reset Default ${DEFAULT_PRODUCTS.length} Products` : `Seed ${DEFAULT_PRODUCTS.length} Default Products`}
          </button>
        `}
      </div>
    `;
  };

  const renderProductsTab = () => {
    const q = ui.search.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (ui.category !== 'all' && p.category !== ui.category) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return `
      <div class="adm-toolbar">
        <div class="search-wrap">
          ${ICONS.search}
          <input type="text" id="adm-search" placeholder="Search name, brand, SKU…" value="${escapeHtml(ui.search)}" />
        </div>
        <select id="adm-cat-filter" class="select-input">
          ${CATEGORIES.map((c) => `<option value="${c.id}" ${ui.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}
        </select>
        ${!cloudCatalogActive ? `<button class="btn-outline sm" id="adm-seed-inline">Seed ${DEFAULT_PRODUCTS.length}</button>` : ''}
        <button class="btn-primary sm" id="adm-new-btn">+ New Product</button>
      </div>

      <div class="adm-list">
        ${list.map((p) => {
          const total = getTotalStock(p);
          const confirming = ui.confirmDeleteId === p.id;
          return `
            <div class="adm-item">
              <div class="adm-item-main">
                <div class="adm-item-title">
                  <strong>${escapeHtml(p.name)}</strong>
                  ${p.badge ? `<span class="pcard-badge">${escapeHtml(p.badge)}</span>` : ''}
                </div>
                <div class="muted">${escapeHtml(p.brand)} · ${escapeHtml(p.sku)} · ${escapeHtml(p.category)} · Bahir Dar Stock: ${total}</div>
              </div>
              <div class="adm-item-right">
                <span class="adm-price">${formatETB(p.price, currency)}</span>
                <div class="adm-btns">
                  <button class="btn-outline sm" data-adm-3d="${escapeHtml(p.id)}" title="Inspect in 3D">${ICONS.cube}</button>
                  <button class="btn-outline sm" data-adm-edit="${escapeHtml(p.id)}">Edit</button>
                  ${confirming ? `
                    <button class="btn-danger sm" data-adm-confirm-del="${escapeHtml(p.id)}">Confirm</button>
                    <button class="btn-outline sm" data-adm-cancel-del>No</button>
                  ` : `
                    <button class="btn-outline sm danger-text" data-adm-del="${escapeHtml(p.id)}">${ICONS.trash}</button>
                  `}
                </div>
              </div>
            </div>
          `;
        }).join('')}
        ${list.length === 0 ? `<div class="empty-state">No products match your filter.</div>` : ''}
      </div>
    `;
  };

  const renderCabinetsTab = () => {
    const q = ui.search.trim().toLowerCase();
    const list = CABINET_ITEMS.filter((item) => {
      if (ui.cabinetWall !== 'all' && item.cabinetMeta?.wall !== ui.cabinetWall) return false;
      if (q) {
        const metaStr = `${item.cabinetMeta?.wallLabel || ''} ${item.cabinetMeta?.bayLabel || ''} ${item.cabinetMeta?.shelfLabel || ''}`.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.sku.toLowerCase().includes(q) ||
          metaStr.includes(q)
        );
      }
      return true;
    });

    return `
      <div class="adm-toolbar">
        <div class="cat-tabs compact-tabs">
          <button class="tab-pill ${ui.cabinetWall === 'all' ? 'active' : ''}" data-cab-wall="all">All (${CABINET_ITEMS.length})</button>
          <button class="tab-pill ${ui.cabinetWall === 'left' ? 'active' : ''}" data-cab-wall="left">West Wall (${CABINET_ITEMS.filter((i) => i.cabinetMeta?.wall === 'left').length})</button>
          <button class="tab-pill ${ui.cabinetWall === 'right' ? 'active' : ''}" data-cab-wall="right">East Wall (${CABINET_ITEMS.filter((i) => i.cabinetMeta?.wall === 'right').length})</button>
        </div>
        <div class="search-wrap">
          ${ICONS.search}
          <input type="text" id="adm-cab-search" placeholder="Search shelf device, bay, brand…" value="${escapeHtml(ui.search)}" />
        </div>
      </div>

      <p class="adm-helper" style="margin-bottom:10px">Tip: You can also tap any box, monitor, or tower directly inside the 3D glass cabinets and tap <strong>Edit Shelf Device Info</strong>.</p>

      <div class="adm-list">
        ${list.map((item) => {
          const total = getTotalStock(item);
          const saved = isCabinetSavedInCloud(item.id);
          const m = item.cabinetMeta || {};
          return `
            <div class="adm-item">
              <div class="adm-item-main">
                <div class="adm-item-title">
                  <strong>${escapeHtml(item.name)}</strong>
                  <span class="cab-status-chip ${saved ? 'saved' : 'default'}">${saved ? 'Saved' : 'Default'}</span>
                </div>
                <div class="muted">${escapeHtml(m.wallLabel || '')} · ${escapeHtml(m.bayLabel || '')} · ${escapeHtml(m.shelfLabel || '')} · ${escapeHtml(item.brand)} · Stock: ${total}</div>
              </div>
              <div class="adm-item-right">
                <span class="adm-price">${Number(item.price) > 0 ? formatETB(item.price, currency) : 'Ask'}</span>
                <div class="adm-btns">
                  <button class="btn-outline sm" data-adm-3d="${escapeHtml(item.id)}" title="Focus in 3D">${ICONS.cube}</button>
                  <button class="btn-primary sm" data-cab-edit="${escapeHtml(item.id)}">Edit</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
        ${list.length === 0 ? `<div class="empty-state">No shelf devices match your filter.</div>` : ''}
      </div>
    `;
  };

  const renderOrdersTab = () => {
    const list = adminOrders.filter((o) => ui.orderStatus === 'all' || (o.status || 'pending') === ui.orderStatus);
    return `
      <div class="adm-toolbar">
        <div class="cat-tabs compact-tabs">
          ${['all', ...ORDER_STATUSES].map((st) => `
            <button class="tab-pill ${ui.orderStatus === st ? 'active' : ''}" data-ord-filter="${st}">
              ${st === 'all' ? 'All' : st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="adm-list">
        ${list.length === 0 ? `<div class="empty-state">No customer orders yet${ui.orderStatus !== 'all' ? ` with status "${ui.orderStatus}"` : ''}.</div>` : list.map((o) => {
          const st = o.status || 'pending';
          const confirming = ui.confirmDeleteOrderId === o.docId;
          return `
            <div class="adm-item">
              <div class="adm-item-main">
                <div class="adm-item-title">
                  <strong>${escapeHtml(o.id)}</strong>
                  <span class="status-tag st-${escapeHtml(st)}">${escapeHtml(st)}</span>
                </div>
                <div class="muted">${escapeHtml(o.customer)} · ${escapeHtml(o.phone)} · ${escapeHtml(o.payment)}</div>
                <div class="muted">${escapeHtml(o.itemsSummary || `${o.itemCount || 1} item(s)`)} · ${escapeHtml(o.date)}</div>
              </div>
              <div class="adm-item-right">
                <span class="adm-price">${formatETB(o.totals?.grandTotal || 0, 'ETB')}</span>
                <div class="adm-btns">
                  <select class="select-input sm-select" data-ord-status="${escapeHtml(o.docId)}">
                    ${ORDER_STATUSES.map((opt) => `<option value="${opt}" ${st === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                  </select>
                  <button class="btn-outline sm" data-ord-view="${escapeHtml(o.docId)}">Invoice</button>
                  ${confirming ? `
                    <button class="btn-danger sm" data-ord-confirm-del="${escapeHtml(o.docId)}">Confirm</button>
                    <button class="btn-outline sm" data-ord-cancel-del>No</button>
                  ` : `
                    <button class="btn-outline sm danger-text" data-ord-del="${escapeHtml(o.docId)}">${ICONS.trash}</button>
                  `}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  };

  const renderLowStockTab = () => `
    <div class="adm-list">
      ${lowStockItems.length === 0 ? `<div class="empty-state">All products have healthy inventory (&gt; 5 units).</div>` : lowStockItems.map((p) => `
        <div class="adm-item">
          <div class="adm-item-main">
            <strong>${escapeHtml(p.name)}</strong>
            <div class="muted">Bahir Dar Stock: ${getTotalStock(p)}</div>
          </div>
          <div class="adm-btns">
            <button class="btn-primary sm" data-restock="${escapeHtml(p.id)}">+5 Bahir Dar</button>
            <button class="btn-outline sm" data-adm-edit="${escapeHtml(p.id)}">Edit</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  modal.innerHTML = `
    <div class="modal-backdrop" id="adm-backdrop">
      <div class="modal-card wide-card adm-card" role="dialog" aria-modal="true" aria-label="Admin Dashboard">
        <div class="modal-head">
          <div>
            <h2>Admin Dashboard</h2>
            <p class="muted">${escapeHtml(user.email)} · ${cloudCatalogActive ? 'Synced to live catalog' : 'Using default catalog (click Seed to edit persistently)'}</p>
          </div>
          <button class="icon-btn" id="adm-close">${ICONS.close}</button>
        </div>

        ${ui.editingProduct ? `<div class="modal-body">${renderFormView()}</div>` : `
          <div class="cat-tabs">
            <button class="tab-pill ${ui.tab === 'overview' ? 'active' : ''}" data-adm-tab="overview">Overview</button>
            <button class="tab-pill ${ui.tab === 'products' ? 'active' : ''}" data-adm-tab="products">Products (${totalProducts})</button>
            <button class="tab-pill ${ui.tab === 'cabinets' ? 'active' : ''}" data-adm-tab="cabinets">Cabinets (${CABINET_ITEMS.length})</button>
            <button class="tab-pill ${ui.tab === 'orders' ? 'active' : ''}" data-adm-tab="orders">Orders (${adminOrders.length})</button>
            <button class="tab-pill ${ui.tab === 'lowstock' ? 'active' : ''}" data-adm-tab="lowstock">Low Stock (${lowStockItems.length})</button>
          </div>
          <div class="modal-body">
            ${ui.error ? `<div class="form-error" style="margin-bottom:12px">${escapeHtml(ui.error)}</div>` : ''}
            ${ui.tab === 'overview' ? renderOverview() : ui.tab === 'cabinets' ? renderCabinetsTab() : ui.tab === 'orders' ? renderOrdersTab() : ui.tab === 'lowstock' ? renderLowStockTab() : renderProductsTab()}
          </div>
        `}
      </div>
    </div>
  `;

  modal.classList.add('open');

  // Common bindings
  modal.querySelector('#adm-close').addEventListener('click', closeAndReset);
  modal.querySelector('#adm-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'adm-backdrop') closeAndReset();
  });

  modal.querySelectorAll('[data-adm-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      ui.tab = b.dataset.admTab;
      ui.error = '';
      renderAdminModal(modal, state, actions);
    });
  });

  // Form bindings
  const formEl = modal.querySelector('#adm-product-form');
  if (formEl) {
    const resetFormDrafts = () => {
      ui.uploadedImageData = null;
      ui.imageCleared = false;
      ui.draftPlacement = null;
      ui.placementTouched = false;
    };
    const cancel = () => {
      const goBackTo3D = ui.returnToInspector;
      ui.editingProduct = null;
      ui.error = '';
      ui.returnToInspector = false;
      resetFormDrafts();
      if (goBackTo3D) {
        actions.closeModal();
      } else {
        renderAdminModal(modal, state, actions);
      }
    };
    modal.querySelector('#adm-cancel-edit').addEventListener('click', cancel);
    modal.querySelector('#adm-cancel-edit-2').addEventListener('click', cancel);

    // Dynamic Specifications key/value editor
    const specsListEl = modal.querySelector('#af-specs-list');
    const addSpecBtn = modal.querySelector('#af-add-spec');
    const bindSpecDelete = (btn) => {
      btn.addEventListener('click', () => {
        btn.closest('.adm-spec-row')?.remove();
      });
    };
    specsListEl?.querySelectorAll('.spec-del-btn').forEach(bindSpecDelete);
    if (addSpecBtn && specsListEl) {
      addSpecBtn.addEventListener('click', () => {
        if (specsListEl.querySelectorAll('.adm-spec-row').length >= 20) return;
        const row = document.createElement('div');
        row.className = 'adm-spec-row';
        row.innerHTML = `
          <input type="text" class="spec-key-input" maxlength="40" placeholder="Spec name (e.g. RAM)" value="" />
          <input type="text" class="spec-val-input" maxlength="160" placeholder="Value (e.g. 16GB DDR4)" value="" />
          <button type="button" class="btn-outline sm danger-text spec-del-btn" aria-label="Remove spec">${ICONS.trash}</button>
        `;
        specsListEl.appendChild(row);
        bindSpecDelete(row.querySelector('.spec-del-btn'));
        row.querySelector('.spec-key-input')?.focus();
      });
    }

    // Placement & rotation live controls (update DOM in-place so typed fields are never lost)
    const isNewForm = ui.editingProduct === 'new';
    const ignoreProdId = isNewForm ? null : ui.editingProduct.id;
    const catSelectEl = modal.querySelector('#af-category');
    const tableSel = modal.querySelector('#af-table');
    const slotsWrap = modal.querySelector('#af-slots');
    const autoPlaceBtn = modal.querySelector('#af-auto-place');
    const rotSlider = modal.querySelector('#af-rot-deg');
    const rotReadout = modal.querySelector('#af-rot-readout');
    const scaleSlider = modal.querySelector('#af-scale');
    const scaleReadout = modal.querySelector('#af-scale-readout');
    const posSummary = modal.querySelector('#af-pos-summary');
    const overlapWarn = modal.querySelector('#af-overlap-warn');
    const posXEl = modal.querySelector('#af-pos-x');
    const posYEl = modal.querySelector('#af-pos-y');
    const posZEl = modal.querySelector('#af-pos-z');
    const coordsDetails = modal.querySelector('.adm-coords-details');

    const syncPlacementUI = () => {
      const dp = ui.draftPlacement;
      if (!dp) return;
      if (tableSel && tableSel.value !== dp.tableId) tableSel.value = dp.tableId;
      if (rotSlider) rotSlider.value = String(dp.rotDeg);
      if (rotReadout) rotReadout.textContent = `${dp.rotDeg}°`;
      if (scaleSlider) scaleSlider.value = String(dp.scale);
      if (scaleReadout) scaleReadout.textContent = `${Number(dp.scale).toFixed(2)}×`;
      if (posXEl) posXEl.value = Number(dp.x).toFixed(2);
      if (posYEl) posYEl.value = Number(dp.y).toFixed(2);
      if (posZEl) posZEl.value = Number(dp.z).toFixed(2);
      if (posSummary) posSummary.textContent = `x: ${Number(dp.x).toFixed(2)} · y: ${Number(dp.y).toFixed(2)} · z: ${Number(dp.z).toFixed(2)}`;
      if (coordsDetails && dp.tableId === 'custom') coordsDetails.open = true;

      if (slotsWrap) {
        slotsWrap.innerHTML = renderSlotPillsMarkup(dp.tableId, dp.slotId, ignoreProdId);
        slotsWrap.querySelectorAll('[data-slot-pick]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const tbl = getTableById(dp.tableId);
            const slot = tbl.slots.find((s) => s.id === btn.dataset.slotPick);
            if (!slot) return;
            ui.placementTouched = true;
            dp.slotId = slot.id;
            dp.x = slot.position[0];
            dp.y = slot.position[1];
            dp.z = slot.position[2];
            dp.rotDeg = slot.rotDeg;
            syncPlacementUI();
          });
        });
      }

      if (overlapWarn) {
        const occ = findOccupantAt([dp.x, dp.y, dp.z], PRODUCTS, ignoreProdId, 0.72);
        if (occ) {
          overlapWarn.textContent = `Overlaps with "${occ.name}" — tap Auto-Find Free Slot to avoid overlap.`;
          overlapWarn.style.display = '';
        } else {
          overlapWarn.textContent = '';
          overlapWarn.style.display = 'none';
        }
      }
    };

    // Initial slot click listeners
    syncPlacementUI();

    if (tableSel) {
      tableSel.addEventListener('change', () => {
        const val = tableSel.value;
        ui.placementTouched = true;
        if (val === 'custom') {
          ui.draftPlacement.tableId = 'custom';
          ui.draftPlacement.slotId = 'custom';
        } else {
          const tbl = getTableById(val);
          const pick = findOpenPlacement({
            category: catSelectEl?.value || tbl.category,
            preferredTableId: val,
            products: PRODUCTS,
            ignoreId: ignoreProdId,
          });
          // Stay on the selected table even if its slots are crowded
          if (pick.tableId === val) {
            ui.draftPlacement.tableId = val;
            ui.draftPlacement.slotId = pick.slotId;
            ui.draftPlacement.x = pick.placement.position[0];
            ui.draftPlacement.y = pick.placement.position[1];
            ui.draftPlacement.z = pick.placement.position[2];
            ui.draftPlacement.rotDeg = radToDeg(pick.placement.rotation[1]);
          } else {
            const first = tbl.slots[0];
            ui.draftPlacement.tableId = val;
            ui.draftPlacement.slotId = first.id;
            ui.draftPlacement.x = first.position[0];
            ui.draftPlacement.y = first.position[1];
            ui.draftPlacement.z = first.position[2];
            ui.draftPlacement.rotDeg = first.rotDeg;
          }
        }
        syncPlacementUI();
      });
    }

    if (autoPlaceBtn) {
      autoPlaceBtn.addEventListener('click', () => {
        ui.placementTouched = true;
        const pref = ui.draftPlacement?.tableId && ui.draftPlacement.tableId !== 'custom'
          ? ui.draftPlacement.tableId
          : null;
        const pick = findOpenPlacement({
          category: catSelectEl?.value || 'laptops',
          preferredTableId: pref,
          products: PRODUCTS,
          ignoreId: ignoreProdId,
        });
        ui.draftPlacement.tableId = pick.tableId;
        ui.draftPlacement.slotId = pick.slotId;
        ui.draftPlacement.x = pick.placement.position[0];
        ui.draftPlacement.y = pick.placement.position[1];
        ui.draftPlacement.z = pick.placement.position[2];
        ui.draftPlacement.rotDeg = radToDeg(pick.placement.rotation[1]);
        syncPlacementUI();
      });
    }

    if (catSelectEl) {
      catSelectEl.addEventListener('change', () => {
        if (isNewForm && !ui.placementTouched) {
          const pick = findOpenPlacement({
            category: catSelectEl.value,
            products: PRODUCTS,
            ignoreId: null,
          });
          ui.draftPlacement.tableId = pick.tableId;
          ui.draftPlacement.slotId = pick.slotId;
          ui.draftPlacement.x = pick.placement.position[0];
          ui.draftPlacement.y = pick.placement.position[1];
          ui.draftPlacement.z = pick.placement.position[2];
          ui.draftPlacement.rotDeg = radToDeg(pick.placement.rotation[1]);
          syncPlacementUI();
        }
      });
    }

    if (rotSlider) {
      rotSlider.addEventListener('input', () => {
        ui.placementTouched = true;
        ui.draftPlacement.rotDeg = Math.round(Number(rotSlider.value) || 0);
        if (rotReadout) rotReadout.textContent = `${ui.draftPlacement.rotDeg}°`;
      });
    }
    modal.querySelectorAll('[data-rot-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.placementTouched = true;
        ui.draftPlacement.rotDeg = Number(btn.dataset.rotPreset);
        if (rotSlider) rotSlider.value = String(ui.draftPlacement.rotDeg);
        if (rotReadout) rotReadout.textContent = `${ui.draftPlacement.rotDeg}°`;
      });
    });

    if (scaleSlider) {
      scaleSlider.addEventListener('input', () => {
        ui.placementTouched = true;
        ui.draftPlacement.scale = Math.max(0.5, Math.min(2.0, Number(scaleSlider.value) || 1.0));
        if (scaleReadout) scaleReadout.textContent = `${ui.draftPlacement.scale.toFixed(2)}×`;
      });
    }

    [
      [posXEl, 'x', -10.8, 10.8],
      [posYEl, 'y', 0.2, 3.5],
      [posZEl, 'z', -8.6, 8.6],
    ].forEach(([el, key, lo, hi]) => {
      if (!el) return;
      el.addEventListener('change', () => {
        const raw = el.value.trim();
        if (raw === '' || !Number.isFinite(Number(raw))) {
          el.value = Number(ui.draftPlacement[key]).toFixed(2);
          return;
        }
        const v = Math.max(lo, Math.min(hi, Number(raw)));
        ui.placementTouched = true;
        ui.draftPlacement[key] = Number(v.toFixed(2));
        ui.draftPlacement.slotId = 'custom';
        syncPlacementUI();
      });
    });

    // Dynamic toggle for Custom GLB URL / Photo Stand header without losing typed fields
    const modelSel = modal.querySelector('#af-model');
    const glbBox = modal.querySelector('#adm-glb-field');
    const mediaTitle = modal.querySelector('#adm-media-title');
    if (modelSel && glbBox && mediaTitle) {
      modelSel.addEventListener('change', () => {
        const val = modelSel.value;
        glbBox.style.display = val === 'custom-glb' ? '' : 'none';
        mediaTitle.textContent =
          val === 'custom-glb'
            ? 'Custom 3D File (.glb / .gltf URL)'
            : val === 'photo-stand'
              ? 'Photo 3D Display Stand'
              : 'Optional Product Photo (Catalog & Stand)';
      });
    }

    // Photo upload (auto-compressed WebP/JPEG) + preview + clear
    const photoFileInput = modal.querySelector('#af-photo-file');
    const photoUrlInput = modal.querySelector('#af-image-url');
    const photoPreview = modal.querySelector('#adm-photo-preview');
    const photoStatus = modal.querySelector('#adm-photo-status');
    const clearPhotoBtn = modal.querySelector('#af-clear-photo');

    const showPreview = (src, statusMsg) => {
      if (photoPreview) {
        if (src) {
          photoPreview.src = src;
          photoPreview.style.display = '';
        } else {
          photoPreview.src = '';
          photoPreview.style.display = 'none';
        }
      }
      if (clearPhotoBtn) clearPhotoBtn.style.display = src ? '' : 'none';
      if (photoStatus && statusMsg !== undefined) photoStatus.textContent = statusMsg;
    };

    if (photoFileInput) {
      photoFileInput.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        showPreview('', 'Compressing photo…');
        try {
          const dataUrl = await compressImageFile(file, 720);
          ui.uploadedImageData = dataUrl;
          ui.imageCleared = false;
          if (photoUrlInput) photoUrlInput.value = '';
          showPreview(dataUrl, `Compressed photo ready (${Math.round(dataUrl.length / 1024)} KB) — saved free in database`);
        } catch (err) {
          showPreview('', err?.message || 'Could not process image.');
        } finally {
          photoFileInput.value = '';
        }
      });
    }

    if (photoUrlInput) {
      photoUrlInput.addEventListener('input', () => {
        const u = photoUrlInput.value.trim();
        if (u) {
          ui.uploadedImageData = null;
          ui.imageCleared = false;
          if (u.length <= 1000 && SAFE_HTTPS_RE.test(u)) {
            showPreview(u, 'Using external photo link.');
          } else {
            showPreview('', 'Enter a valid https:// photo URL.');
          }
        } else if (!ui.uploadedImageData) {
          ui.imageCleared = true;
          showPreview('', 'Upload from iPhone camera/gallery or paste a photo link.');
        }
      });
    }

    if (clearPhotoBtn) {
      clearPhotoBtn.addEventListener('click', () => {
        ui.uploadedImageData = null;
        ui.imageCleared = true;
        if (photoUrlInput) photoUrlInput.value = '';
        showPreview('', 'Photo removed. Branded Pitory display card will show in 3D.');
      });
    }

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (ui.busy) return;
      const isNew = ui.editingProduct === 'new';
      const orig = isNew ? null : ui.editingProduct;
      const name = modal.querySelector('#af-name').value.trim();
      const brand = modal.querySelector('#af-brand').value.trim();
      const sku = modal.querySelector('#af-sku').value.trim();
      const rawId = modal.querySelector('#af-id').value.trim() || slugify(name);
      const id = slugify(rawId);
      const category = modal.querySelector('#af-category').value;
      const modelType = modal.querySelector('#af-model').value;
      const rawModelUrl = modal.querySelector('#af-model-url')?.value.trim() || '';
      const rawImgUrl = modal.querySelector('#af-image-url')?.value.trim() || '';
      const priceRaw = modal.querySelector('#af-price').value.trim();
      const price = priceRaw !== '' ? Number(priceRaw) : NaN;
      const oldPriceRaw = modal.querySelector('#af-oldprice').value.trim();
      const oldPrice = oldPriceRaw !== '' && Number.isFinite(Number(oldPriceRaw)) && Number(oldPriceRaw) > 0
        ? Number(oldPriceRaw)
        : null;
      const badge = modal.querySelector('#af-badge').value.trim() || null;
      const bahirdar = Math.max(0, Math.round(Number(modal.querySelector('#af-bahirdar').value || 0)));
      const colorName = modal.querySelector('#af-color-name').value.trim() || 'Standard';
      const colorHex = modal.querySelector('#af-color-hex').value || '#4b5159';
      const warranty = modal.querySelector('#af-warranty').value.trim();
      const shortDesc = modal.querySelector('#af-desc').value.trim();

      if (id.length < 2 || name.length < 2 || !Number.isFinite(price) || price < 0) {
        ui.error = 'Please enter a valid product name, ID, and non-negative price.';
        renderAdminModal(modal, state, actions);
        return;
      }
      if (rawModelUrl && (rawModelUrl.length > 1000 || !SAFE_HTTPS_RE.test(rawModelUrl))) {
        ui.error = 'Custom 3D Model URL must be a valid https:// link (no spaces).';
        renderAdminModal(modal, state, actions);
        return;
      }
      if (rawImgUrl && (rawImgUrl.length > 1000 || !SAFE_HTTPS_RE.test(rawImgUrl))) {
        ui.error = 'Product Photo URL must be a valid https:// link (no spaces).';
        renderAdminModal(modal, state, actions);
        return;
      }

      const modelUrl = rawModelUrl || null;
      const imageUrl = ui.imageCleared
        ? null
        : (ui.uploadedImageData || rawImgUrl || (orig?.imageUrl && String(orig.imageUrl).startsWith('data:image/') ? orig.imageUrl : null));

      const existingColors = orig?.colors?.length ? [...orig.colors] : [];
      if (existingColors.length > 0) {
        existingColors[0] = { ...existingColors[0], name: colorName, hex: colorHex };
      } else {
        existingColors.push({ id: slugify(colorName) || 'default', name: colorName, hex: colorHex, priceDelta: 0 });
      }

      const isCabSave = modelType === CABINET_MODEL_TYPE || isCabinetItem(id);

      const collectedSpecs = {};
      modal.querySelectorAll('#af-specs-list .adm-spec-row').forEach((row) => {
        const k = row.querySelector('.spec-key-input')?.value.trim().slice(0, 40) || '';
        const v = row.querySelector('.spec-val-input')?.value.trim().slice(0, 160) || '';
        if (k && v && Object.keys(collectedSpecs).length < 20) {
          collectedSpecs[k] = v;
        }
      });

      const dp = ui.draftPlacement || {};
      const parseCoord = (el, fallback, lo, hi) => {
        const raw = el?.value?.trim() ?? '';
        const n = raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : Number(fallback || 0);
        return Number(Math.max(lo, Math.min(hi, n)).toFixed(2));
      };
      const finalX = parseCoord(posXEl, dp.x, -10.8, 10.8);
      const finalY = parseCoord(posYEl, dp.y ?? 0.94, 0.2, 3.5);
      const finalZ = parseCoord(posZEl, dp.z, -8.6, 8.6);
      const finalRotDeg = Number.isFinite(Number(rotSlider?.value)) ? Number(rotSlider.value) : Number(dp.rotDeg || 0);
      const finalScale = Number.isFinite(Number(scaleSlider?.value)) ? Math.max(0.5, Math.min(2.0, Number(scaleSlider.value))) : Number(dp.scale || 1.05);
      const origRot = Array.isArray(orig?.placement?.rotation) && orig.placement.rotation.length === 3 ? orig.placement.rotation : [0, 0, 0];

      const placement = isCabSave ? undefined : {
        position: [finalX, finalY, finalZ],
        rotation: [Number(origRot[0]) || 0, degToRad(finalRotDeg), Number(origRot[2]) || 0],
        scale: Number(finalScale.toFixed(2)),
      };

      const payload = stripCabinetLocalFields({
        ...(orig || {}),
        id,
        sku,
        name,
        brand,
        category,
        modelType: isCabSave ? CABINET_MODEL_TYPE : modelType,
        modelUrl: isCabSave ? null : modelUrl,
        imageUrl,
        badge,
        price,
        oldPrice,
        warranty,
        shortDesc,
        stock: { bahirdar },
        colors: existingColors,
        ...(isCabSave ? {} : {
          placement,
          inspectOffset: orig?.inspectOffset || [1.65, 1.15, 2.0],
        }),
        optionsLabel: orig?.optionsLabel || 'Configuration',
        options: orig?.options?.length ? orig.options : [{ id: 'std', label: 'Standard Spec', priceDelta: 0 }],
        specs: Object.keys(collectedSpecs).length > 0 ? collectedSpecs : { Warranty: warranty },
        reviews: orig?.reviews || [],
        rating: orig?.rating ?? 4.8,
        reviewsCount: orig?.reviewsCount ?? 0,
      });
      if (isCabSave) {
        delete payload.placement;
        delete payload.inspectOffset;
      }

      const shouldCreate = isCabSave ? !isCabinetSavedInCloud(id) : isNew;
      const goBackTo3D = ui.returnToInspector;

      ui.busy = true;
      ui.error = '';
      renderAdminModal(modal, state, actions);
      try {
        await actions.adminSaveProduct(payload, shouldCreate);
        ui.editingProduct = null;
        ui.returnToInspector = false;
        resetFormDrafts();
        ui.tab = isCabSave ? 'cabinets' : 'products';
        if (goBackTo3D) {
          actions.closeModal();
          return;
        }
      } catch (err) {
        ui.error = err?.message || 'Failed to save product.';
      } finally {
        ui.busy = false;
        if (state.modalType === 'admin') renderAdminModal(modal, state, actions);
      }
    });
    return;
  }

  // Overview quick buttons
  const qNew = modal.querySelector('#adm-quick-new');
  if (qNew) qNew.addEventListener('click', () => {
    ui.editingProduct = 'new';
    ui.uploadedImageData = null;
    ui.imageCleared = false;
    ui.draftPlacement = null;
    ui.placementTouched = false;
    renderAdminModal(modal, state, actions);
  });
  const qOrd = modal.querySelector('#adm-quick-orders');
  if (qOrd) qOrd.addEventListener('click', () => { ui.tab = 'orders'; renderAdminModal(modal, state, actions); });

  const runSeed = async () => {
    if (ui.busy) return;
    ui.busy = true;
    ui.error = '';
    ui.confirmSeed = false;
    renderAdminModal(modal, state, actions);
    try {
      await actions.adminSeedCatalog(DEFAULT_PRODUCTS);
    } catch (err) {
      ui.error = err?.message || 'Failed to seed catalog.';
    } finally {
      ui.busy = false;
      if (state.modalType === 'admin') renderAdminModal(modal, state, actions);
    }
  };
  const seedBtn = modal.querySelector('#adm-seed-btn');
  if (seedBtn) {
    seedBtn.addEventListener('click', () => {
      if (cloudCatalogActive) {
        ui.confirmSeed = true;
        renderAdminModal(modal, state, actions);
      } else {
        runSeed();
      }
    });
  }
  const seedCancel = modal.querySelector('#adm-seed-cancel');
  if (seedCancel) seedCancel.addEventListener('click', () => { ui.confirmSeed = false; renderAdminModal(modal, state, actions); });
  const seedConfirm = modal.querySelector('#adm-seed-confirm');
  if (seedConfirm) seedConfirm.addEventListener('click', runSeed);
  const seedInline = modal.querySelector('#adm-seed-inline');
  if (seedInline) seedInline.addEventListener('click', runSeed);

  // Products list bindings
  const newBtn = modal.querySelector('#adm-new-btn');
  if (newBtn) newBtn.addEventListener('click', () => {
    ui.editingProduct = 'new';
    ui.error = '';
    ui.uploadedImageData = null;
    ui.imageCleared = false;
    ui.draftPlacement = null;
    ui.placementTouched = false;
    renderAdminModal(modal, state, actions);
  });

  const sInput = modal.querySelector('#adm-search');
  if (sInput) {
    sInput.addEventListener('input', (e) => {
      ui.search = e.target.value;
      renderAdminModal(modal, state, actions);
      const next = modal.querySelector('#adm-search');
      if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
    });
  }
  const catSel = modal.querySelector('#adm-cat-filter');
  if (catSel) catSel.addEventListener('change', (e) => { ui.category = e.target.value; renderAdminModal(modal, state, actions); });

  modal.querySelectorAll('[data-adm-3d]').forEach((b) => {
    b.addEventListener('click', () => actions.inspectIn3D(b.dataset.adm3d));
  });
  modal.querySelectorAll('[data-adm-edit]').forEach((b) => {
    b.addEventListener('click', () => {
      const target = PRODUCTS.find((p) => p.id === b.dataset.admEdit);
      if (target) {
        openAdminEditProduct(target, { returnToInspector: false });
        renderAdminModal(modal, state, actions);
      }
    });
  });
  modal.querySelectorAll('[data-cab-wall]').forEach((b) => {
    b.addEventListener('click', () => {
      ui.cabinetWall = b.dataset.cabWall;
      renderAdminModal(modal, state, actions);
    });
  });
  const cabSearch = modal.querySelector('#adm-cab-search');
  if (cabSearch) {
    cabSearch.addEventListener('input', (e) => {
      ui.search = e.target.value;
      renderAdminModal(modal, state, actions);
      const next = modal.querySelector('#adm-cab-search');
      if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
    });
  }
  modal.querySelectorAll('[data-cab-edit]').forEach((b) => {
    b.addEventListener('click', () => {
      const target = CABINET_ITEMS.find((c) => c.id === b.dataset.cabEdit);
      if (target) {
        openAdminEditProduct(target, { returnToInspector: false });
        renderAdminModal(modal, state, actions);
      }
    });
  });
  modal.querySelectorAll('[data-adm-del]').forEach((b) => {
    b.addEventListener('click', () => { ui.confirmDeleteId = b.dataset.admDel; renderAdminModal(modal, state, actions); });
  });
  modal.querySelectorAll('[data-adm-cancel-del]').forEach((b) => {
    b.addEventListener('click', () => { ui.confirmDeleteId = null; renderAdminModal(modal, state, actions); });
  });
  modal.querySelectorAll('[data-adm-confirm-del]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (ui.busy) return;
      ui.busy = true;
      b.disabled = true;
      try {
        await actions.adminDeleteProduct(b.dataset.admConfirmDel);
        ui.confirmDeleteId = null;
      } catch (err) {
        ui.error = err?.message || 'Delete failed.';
      } finally {
        ui.busy = false;
        if (state.modalType === 'admin') renderAdminModal(modal, state, actions);
      }
    });
  });

  // Low-stock quick restock (atomic Firestore increment)
  modal.querySelectorAll('[data-restock]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (b.disabled) return;
      b.disabled = true;
      try {
        const target = PRODUCTS.find((p) => p.id === b.dataset.restock);
        if (actions.adminRestockBranch) {
          await actions.adminRestockBranch(b.dataset.restock, 'bahirdar', 5, target?.stock || null);
        } else {
          if (!target) return;
          const updated = {
            ...JSON.parse(JSON.stringify(target)),
            stock: { bahirdar: getTotalStock(target) + 5 },
          };
          await actions.adminSaveProduct(updated, false);
        }
      } catch (err) {
        ui.error = err?.message || 'Restock failed.';
        if (state.modalType === 'admin') renderAdminModal(modal, state, actions);
      } finally {
        b.disabled = false;
      }
    });
  });

  // Orders tab bindings
  modal.querySelectorAll('[data-ord-filter]').forEach((b) => {
    b.addEventListener('click', () => { ui.orderStatus = b.dataset.ordFilter; renderAdminModal(modal, state, actions); });
  });
  modal.querySelectorAll('[data-ord-status]').forEach((sel) => {
    sel.addEventListener('change', async (e) => {
      sel.disabled = true;
      try {
        await actions.adminUpdateOrderStatus(sel.dataset.ordStatus, e.target.value);
      } catch (err) {
        ui.error = err?.message || 'Failed to update order status.';
        if (state.modalType === 'admin') renderAdminModal(modal, state, actions);
      } finally {
        sel.disabled = false;
      }
    });
  });
  modal.querySelectorAll('[data-ord-view]').forEach((b) => {
    b.addEventListener('click', () => actions.adminOpenOrderInvoice(b.dataset.ordView));
  });
  modal.querySelectorAll('[data-ord-del]').forEach((b) => {
    b.addEventListener('click', () => { ui.confirmDeleteOrderId = b.dataset.ordDel; renderAdminModal(modal, state, actions); });
  });
  modal.querySelectorAll('[data-ord-cancel-del]').forEach((b) => {
    b.addEventListener('click', () => { ui.confirmDeleteOrderId = null; renderAdminModal(modal, state, actions); });
  });
  modal.querySelectorAll('[data-ord-confirm-del]').forEach((b) => {
    b.addEventListener('click', async () => {
      if (ui.busy) return;
      ui.busy = true;
      b.disabled = true;
      try {
        await actions.adminDeleteOrder(b.dataset.ordConfirmDel);
        ui.confirmDeleteOrderId = null;
      } catch (err) {
        ui.error = err?.message || 'Order delete failed.';
      } finally {
        ui.busy = false;
        if (state.modalType === 'admin') renderAdminModal(modal, state, actions);
      }
    });
  });
}
