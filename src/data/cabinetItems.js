// Pitory Computer — Editable Glass Wall Cabinet Display Devices
// Maps every physical device & box inside the West (left) and East (right) glass wall cabinets
// to an editable product record persisted in Firestore (/products/{id}) with modelType: 'cabinet-display'.

export const CABINET_MODEL_TYPE = 'cabinet-display';

const makeDefaultItem = (cfg) => ({
  id: cfg.id,
  sku: cfg.sku,
  name: cfg.name,
  brand: cfg.brand,
  category: cfg.category,
  modelType: CABINET_MODEL_TYPE,
  badge: cfg.badge || null,
  price: cfg.price ?? 0,
  oldPrice: cfg.oldPrice ?? null,
  rating: cfg.rating ?? 4.8,
  reviewsCount: cfg.reviewsCount ?? 0,
  warranty: cfg.warranty || '1 Year Pitory Warranty',
  shortDesc: cfg.shortDesc,
  featured: false,
  stock: { bahirdar: cfg.stock ?? 0 },
  colors: [{ id: 'standard', name: cfg.colorName || 'Standard', hex: cfg.colorHex || '#3b424c', priceDelta: 0 }],
  optionsLabel: 'Package',
  options: [{ id: 'std', label: 'Standard Retail Box', priceDelta: 0 }],
  specs: cfg.specs || {},
  reviews: [],
  cabinetMeta: {
    wall: cfg.wall, // 'left' (West) | 'right' (East)
    wallLabel: cfg.wall === 'left' ? 'West Wall Cabinet' : 'East Wall Cabinet',
    bay: cfg.bay, // 0, 1, 2
    bayLabel: `Bay ${cfg.bay + 1}`,
    shelfLabel: cfg.shelfLabel,
    kind: cfg.kind, // 'monitor' | 'tower' | 'box' | 'printer'
  },
});

export const DEFAULT_CABINET_ITEMS = [
  // ============ WEST WALL CABINET (Left — exact wall from shop photo) ============
  // Bay 1 (North)
  makeDefaultItem({
    id: 'cab-l0-top-monitor',
    wall: 'left', bay: 0, shelfLabel: 'Top Shelf', kind: 'monitor',
    sku: 'PTR-CAB-L01',
    name: 'Dell 24" Full HD IPS Monitor',
    brand: 'Dell',
    category: 'accessories',
    badge: 'Display',
    price: 24500,
    stock: 6,
    warranty: '1 Year Panel Warranty',
    shortDesc: 'Slim-bezel 24-inch 1080p IPS monitor with anti-glare finish and HDMI / VGA inputs — ready for office or home setups in Bahir Dar.',
    specs: { Size: '24" Full HD (1920 × 1080)', Panel: 'IPS Anti-Glare', Ports: 'HDMI, DisplayPort, VGA' },
  }),
  makeDefaultItem({
    id: 'cab-l0-mid-tower',
    wall: 'left', bay: 0, shelfLabel: 'Middle Shelf', kind: 'tower',
    sku: 'PTR-CAB-L02',
    name: 'Business Desktop PC Tower (Core i5)',
    brand: 'Pitory / Dell',
    category: 'desktops',
    price: 68500,
    stock: 4,
    warranty: '1 Year Hardware Warranty',
    shortDesc: 'Reliable mid-tower business PC configured for office productivity, accounting software, and POS systems.',
    specs: { Processor: 'Intel Core i5 (12th Gen)', Memory: '16GB DDR4', Storage: '512GB NVMe SSD' },
  }),
  makeDefaultItem({
    id: 'cab-l0-bot-tower',
    wall: 'left', bay: 0, shelfLabel: 'Bottom Shelf', kind: 'tower',
    sku: 'PTR-CAB-L03',
    name: 'Workstation Desktop PC Tower (Core i7)',
    brand: 'Pitory / HP',
    category: 'desktops',
    price: 94000,
    stock: 3,
    warranty: '1 Year Hardware Warranty',
    shortDesc: 'High-performance workstation tower built for engineering, design, and multitasking.',
    specs: { Processor: 'Intel Core i7', Memory: '32GB DDR4', Storage: '1TB NVMe SSD' },
  }),

  // Bay 2 (Center — Left red circle in user photo)
  makeDefaultItem({
    id: 'cab-l1-top-hikvision',
    wall: 'left', bay: 1, shelfLabel: 'Top Shelf', kind: 'box',
    sku: 'PTR-CAB-L11',
    name: 'Hikvision DS-7100 Series HD NVR Kit',
    brand: 'Hikvision',
    category: 'networking',
    badge: 'HD Security',
    price: 18500,
    stock: 5,
    warranty: '2 Years Security Warranty',
    shortDesc: 'Hikvision DS-7100 HD security DVR/NVR box for shop, home, and office CCTV recording with mobile phone viewing.',
    specs: { Model: 'DS-7100 Series', Channels: '4 / 8 Channel HD', Features: 'Remote Mobile View, Motion Alerts' },
  }),
  makeDefaultItem({
    id: 'cab-l1-mid-tplink',
    wall: 'left', bay: 1, shelfLabel: 'Middle Shelf (Left)', kind: 'box',
    sku: 'PTR-CAB-L12',
    name: 'TP-Link Archer AC1200 Dual-Band Router',
    brand: 'TP-Link',
    category: 'networking',
    badge: 'Dual Band',
    price: 6200,
    stock: 12,
    warranty: '1 Year Warranty',
    shortDesc: 'Fast dual-band AC1200 Wi-Fi router delivering stable coverage for homes, cafes, and small offices.',
    specs: { Speed: 'AC1200 (300 + 867 Mbps)', Bands: '2.4GHz & 5GHz Dual Band', Ports: '4× LAN, 1× WAN' },
  }),
  makeDefaultItem({
    id: 'cab-l1-mid-hikvision',
    wall: 'left', bay: 1, shelfLabel: 'Middle Shelf (Right)', kind: 'box',
    sku: 'PTR-CAB-L13',
    name: 'Hikvision Indoor/Outdoor CCTV Camera',
    brand: 'Hikvision',
    category: 'networking',
    badge: 'CCTV',
    price: 4200,
    stock: 14,
    warranty: '1 Year Warranty',
    shortDesc: 'Clear HD night-vision security camera compatible with Hikvision DVR/NVR systems.',
    specs: { Resolution: '1080p / 2MP HD', NightVision: 'Smart IR up to 20m', WeatherRating: 'IP66' },
  }),
  makeDefaultItem({
    id: 'cab-l1-bot-dell',
    wall: 'left', bay: 1, shelfLabel: 'Bottom Shelf', kind: 'box',
    sku: 'PTR-CAB-L14',
    name: 'Dell OptiPlex Business Desktop / Monitor Box',
    brand: 'Dell',
    category: 'desktops',
    badge: 'Business',
    price: 78500,
    stock: 4,
    warranty: '1 Year Dell Warranty',
    shortDesc: 'Sealed retail Dell OptiPlex business system box — ready for immediate pickup in Bahir Dar.',
    specs: { Series: 'Dell OptiPlex', Type: 'Sealed Business Desktop Box', Includes: 'Unit, Power Cable & Setup Guide' },
  }),

  // Bay 3 (South — Right red circle in user photo)
  makeDefaultItem({
    id: 'cab-l2-top-tools',
    wall: 'left', bay: 2, shelfLabel: 'Top Shelf (Left)', kind: 'box',
    sku: 'PTR-CAB-L21',
    name: '52 PCS Pro Socket & Repair Tool Kit',
    brand: 'Pro Kit',
    category: 'accessories',
    badge: 'Pro Kit',
    price: 4800,
    stock: 8,
    warranty: '6 Months Warranty',
    shortDesc: 'Complete 52-piece precision socket and maintenance tool set ideal for technicians, PC assembly, and office repairs.',
    specs: { Pieces: '52 PCS', Case: 'Hard Green Storage Box', Use: 'Hardware & Field Maintenance' },
  }),
  makeDefaultItem({
    id: 'cab-l2-top-toner',
    wall: 'left', bay: 2, shelfLabel: 'Top Shelf (Right)', kind: 'box',
    sku: 'PTR-CAB-L22',
    name: 'HP 80A LaserJet Toner Cartridge',
    brand: 'HP',
    category: 'printers',
    badge: 'HP Pro',
    price: 3900,
    stock: 15,
    warranty: 'Sealed Cartridge Guarantee',
    shortDesc: 'Sharp black laser toner cartridge compatible with HP LaserJet Pro 400 series printers.',
    specs: { Model: '80A (CF280A)', Color: 'Black', PageYield: '~2,700 Pages' },
  }),
  makeDefaultItem({
    id: 'cab-l2-mid-monitor',
    wall: 'left', bay: 2, shelfLabel: 'Middle Shelf', kind: 'monitor',
    sku: 'PTR-CAB-L23',
    name: 'Dell 24" Borderless Office Monitor',
    brand: 'Dell',
    category: 'accessories',
    badge: 'In Store',
    price: 26500,
    stock: 5,
    warranty: '1 Year Panel Warranty',
    shortDesc: 'Clean frameless monitor display — ideal dual-screen companion for laptops and desktops.',
    specs: { Size: '24" Full HD (1920 × 1080)', RefreshRate: '75Hz', Connectivity: 'HDMI, DisplayPort' },
  }),
  makeDefaultItem({
    id: 'cab-l2-bot-tplink',
    wall: 'left', bay: 2, shelfLabel: 'Bottom Shelf', kind: 'box',
    sku: 'PTR-CAB-L24',
    name: 'TP-Link Wi-Fi Router (AC1200 Box)',
    brand: 'TP-Link',
    category: 'networking',
    badge: 'Dual Band',
    price: 6200,
    stock: 10,
    warranty: '1 Year Warranty',
    shortDesc: 'Sealed TP-Link dual-band wireless router box with easy app setup and guest network support.',
    specs: { Speed: 'AC1200 Dual-Band', Antennas: '4× High-Gain External', Coverage: 'Up to 1,500 sq ft' },
  }),

  // ============ EAST WALL CABINET (Right) ============
  // Bay 1 (North)
  makeDefaultItem({
    id: 'cab-r0-top-monitor',
    wall: 'right', bay: 0, shelfLabel: 'Top Shelf', kind: 'monitor',
    sku: 'PTR-CAB-R01',
    name: '27" QHD Studio Display Monitor',
    brand: 'Dell / HP',
    category: 'accessories',
    price: 38500,
    stock: 3,
    warranty: '1 Year Panel Warranty',
    shortDesc: 'Crisp 27-inch desktop monitor for editing, spreadsheets, and multi-window work.',
    specs: { Size: '27" QHD / FHD IPS', Ports: 'HDMI, DisplayPort' },
  }),
  makeDefaultItem({
    id: 'cab-r0-mid-hp',
    wall: 'right', bay: 0, shelfLabel: 'Middle Shelf', kind: 'box',
    sku: 'PTR-CAB-R02',
    name: 'HP ProDesk / LaserJet Retail Box',
    brand: 'HP',
    category: 'printers',
    price: 45000,
    stock: 4,
    warranty: '1 Year HP Warranty',
    shortDesc: 'Original boxed HP office hardware unit ready for setup and delivery in Bahir Dar.',
    specs: { Brand: 'HP Original Sealed Box', Branch: 'Bahir Dar Showroom' },
  }),
  makeDefaultItem({
    id: 'cab-r0-bot-toner',
    wall: 'right', bay: 0, shelfLabel: 'Bottom Shelf (Left)', kind: 'box',
    sku: 'PTR-CAB-R03',
    name: 'HP 80A LaserJet Toner (Multi-Pack)',
    brand: 'HP',
    category: 'printers',
    price: 3900,
    stock: 16,
    warranty: 'Sealed Cartridge Guarantee',
    shortDesc: 'Genuine print quality black toner cartridge stocked for Bahir Dar offices and print shops.',
    specs: { Model: '80A (CF280A)', Color: 'Black' },
  }),
  makeDefaultItem({
    id: 'cab-r0-bot-printer',
    wall: 'right', bay: 0, shelfLabel: 'Bottom Shelf (Right)', kind: 'printer',
    sku: 'PTR-CAB-R04',
    name: '80mm Thermal POS Receipt Printer',
    brand: 'Epson / Xprinter',
    category: 'printers',
    price: 11500,
    stock: 7,
    warranty: '1 Year Warranty',
    shortDesc: 'Fast thermal receipt printer with auto-cutter and paper rolls — ideal for shops, restaurants, and pharmacies.',
    specs: { PaperWidth: '80mm Thermal', Connection: 'USB / LAN', Cutter: 'Auto-Cut' },
  }),

  // Bay 2 (Center)
  makeDefaultItem({
    id: 'cab-r1-top-monitor',
    wall: 'right', bay: 1, shelfLabel: 'Top Shelf', kind: 'monitor',
    sku: 'PTR-CAB-R11',
    name: 'Dell 24" Full HD Business Monitor',
    brand: 'Dell',
    category: 'accessories',
    price: 24500,
    stock: 5,
    warranty: '1 Year Panel Warranty',
    shortDesc: 'Display-ready Full HD IPS monitor stocked inside our East Wall showcase.',
    specs: { Size: '24" Full HD', Panel: 'IPS' },
  }),
  makeDefaultItem({
    id: 'cab-r1-mid-tower',
    wall: 'right', bay: 1, shelfLabel: 'Middle Shelf (Left)', kind: 'tower',
    sku: 'PTR-CAB-R12',
    name: 'Office Desktop PC Tower',
    brand: 'Pitory / Dell',
    category: 'desktops',
    price: 62000,
    stock: 5,
    warranty: '1 Year Hardware Warranty',
    shortDesc: 'Quiet office desktop tower with upgradeable RAM and SSD storage.',
    specs: { Memory: '8GB / 16GB DDR4', Storage: '512GB SSD' },
  }),
  makeDefaultItem({
    id: 'cab-r1-mid-hikvision',
    wall: 'right', bay: 1, shelfLabel: 'Middle Shelf (Right)', kind: 'box',
    sku: 'PTR-CAB-R13',
    name: 'Hikvision CCTV Security Box',
    brand: 'Hikvision',
    category: 'networking',
    price: 18500,
    stock: 6,
    warranty: '2 Years Security Warranty',
    shortDesc: 'Hikvision HD CCTV recorder/camera retail box stocked in Bahir Dar.',
    specs: { Brand: 'Hikvision', Series: 'DS-7100 HD' },
  }),
  makeDefaultItem({
    id: 'cab-r1-bot-tplink',
    wall: 'right', bay: 1, shelfLabel: 'Bottom Shelf (Left)', kind: 'box',
    sku: 'PTR-CAB-R14',
    name: 'TP-Link AC1200 Router Box',
    brand: 'TP-Link',
    category: 'networking',
    price: 6200,
    stock: 9,
    warranty: '1 Year Warranty',
    shortDesc: 'Dual-band Wi-Fi router box for fast home and office connectivity.',
    specs: { Speed: 'AC1200 Dual-Band' },
  }),
  makeDefaultItem({
    id: 'cab-r1-bot-tools',
    wall: 'right', bay: 1, shelfLabel: 'Bottom Shelf (Right)', kind: 'box',
    sku: 'PTR-CAB-R15',
    name: '52 PCS Socket Tool Kit Box',
    brand: 'Pro Kit',
    category: 'accessories',
    price: 4800,
    stock: 6,
    warranty: '6 Months Warranty',
    shortDesc: 'Durable 52-piece technician socket and driver set.',
    specs: { Pieces: '52 PCS' },
  }),

  // Bay 3 (South)
  makeDefaultItem({
    id: 'cab-r2-top-monitor',
    wall: 'right', bay: 2, shelfLabel: 'Top Shelf', kind: 'monitor',
    sku: 'PTR-CAB-R21',
    name: '24" Frameless Display Monitor',
    brand: 'Dell',
    category: 'accessories',
    price: 25500,
    stock: 4,
    warranty: '1 Year Panel Warranty',
    shortDesc: 'Sharp Full HD office monitor with narrow bezels for clean desk setups.',
    specs: { Size: '24" Full HD' },
  }),
  makeDefaultItem({
    id: 'cab-r2-mid-monitor',
    wall: 'right', bay: 2, shelfLabel: 'Middle Shelf', kind: 'monitor',
    sku: 'PTR-CAB-R22',
    name: '24" Anti-Glare LED Monitor',
    brand: 'HP / Dell',
    category: 'accessories',
    price: 23500,
    stock: 4,
    warranty: '1 Year Panel Warranty',
    shortDesc: 'Everyday business monitor with wide viewing angles and HDMI connectivity.',
    specs: { Size: '24" Full HD LED' },
  }),
  makeDefaultItem({
    id: 'cab-r2-bot-monitor',
    wall: 'right', bay: 2, shelfLabel: 'Bottom Shelf (Right)', kind: 'monitor',
    sku: 'PTR-CAB-R23',
    name: '22" Compact Office Monitor',
    brand: 'Dell',
    category: 'accessories',
    price: 19800,
    stock: 5,
    warranty: '1 Year Panel Warranty',
    shortDesc: 'Compact 22-inch monitor great for POS counters, reception desks, and CCTV viewing.',
    specs: { Size: '22" Full HD' },
  }),
  makeDefaultItem({
    id: 'cab-r2-bot-tplink',
    wall: 'right', bay: 2, shelfLabel: 'Bottom Shelf (Left)', kind: 'box',
    sku: 'PTR-CAB-R24',
    name: 'TP-Link Dual-Band Router Box',
    brand: 'TP-Link',
    category: 'networking',
    price: 6200,
    stock: 8,
    warranty: '1 Year Warranty',
    shortDesc: 'Reliable wireless router retail box for home and business networks.',
    specs: { Speed: 'AC1200 Dual-Band' },
  }),
];

export const CABINET_ITEMS = DEFAULT_CABINET_ITEMS.map((item) => ({ ...item }));
const defaultById = new Map(DEFAULT_CABINET_ITEMS.map((item) => [item.id, item]));
const savedCloudIds = new Set();

export function syncCabinetItems(cloudCabinetList) {
  savedCloudIds.clear();
  const cloudById = new Map();
  if (Array.isArray(cloudCabinetList)) {
    cloudCabinetList.forEach((doc) => {
      if (doc && doc.id && defaultById.has(doc.id)) {
        cloudById.set(doc.id, doc);
        savedCloudIds.add(doc.id);
      }
    });
  }
  const merged = DEFAULT_CABINET_ITEMS.map((def) => {
    const cloud = cloudById.get(def.id);
    if (!cloud) return { ...def };
    return {
      ...def,
      ...cloud,
      modelType: CABINET_MODEL_TYPE,
      cabinetMeta: def.cabinetMeta,
    };
  });
  CABINET_ITEMS.splice(0, CABINET_ITEMS.length, ...merged);
}

export function getCabinetItemById(id) {
  return CABINET_ITEMS.find((item) => item.id === id) || null;
}

export function isCabinetItem(itemOrId) {
  if (!itemOrId) return false;
  if (typeof itemOrId === 'string') return defaultById.has(itemOrId);
  return itemOrId.modelType === CABINET_MODEL_TYPE || defaultById.has(itemOrId.id);
}

export function isCabinetSavedInCloud(id) {
  return savedCloudIds.has(id);
}

export function stripCabinetLocalFields(product) {
  if (!product || typeof product !== 'object') return product;
  const { cabinetMeta: _meta, ...rest } = product;
  return rest;
}
