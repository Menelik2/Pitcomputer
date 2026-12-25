// Pitory Computer — Showroom Table Registry, Slot Picker & Non-Overlapping Auto-Placement
// Exact coordinates synced with src/three/showroom.js

export const SHOWROOM_TABLES = [
  {
    id: 'laptops-front',
    label: 'Laptops Front Table (Oak)',
    category: 'laptops',
    bounds: { x: -7.9, z: 0.8, w: 4.6, d: 1.55, y: 0.94 },
    defaultRotDeg: 22,
    slots: [
      { id: 'lf-1', label: 'Left', position: [-9.2, 0.94, 0.8], rotDeg: 32 },
      { id: 'lf-2', label: 'Center', position: [-7.9, 0.94, 0.8], rotDeg: 22 },
      { id: 'lf-3', label: 'Right', position: [-6.6, 0.94, 0.8], rotDeg: 14 },
    ],
  },
  {
    id: 'laptops-rear',
    label: 'Laptops Rear Table (Oak)',
    category: 'laptops',
    bounds: { x: -7.9, z: -2.5, w: 4.6, d: 1.55, y: 0.94 },
    defaultRotDeg: 32,
    slots: [
      { id: 'lr-1', label: 'Left', position: [-9.2, 0.94, -2.5], rotDeg: 41 },
      { id: 'lr-2', label: 'Center', position: [-7.9, 0.94, -2.5], rotDeg: 32 },
      { id: 'lr-3', label: 'Right', position: [-6.6, 0.94, -2.5], rotDeg: 24 },
    ],
  },
  {
    id: 'desktops-wall',
    label: 'Desktops Table (Walnut)',
    category: 'desktops',
    bounds: { x: -3.8, z: -7.8, w: 6.2, d: 1.65, y: 0.92 },
    defaultRotDeg: 0,
    slots: [
      { id: 'dw-1', label: 'Left', position: [-5.4, 0.92, -7.8], rotDeg: 14 },
      { id: 'dw-2', label: 'Center', position: [-3.75, 0.92, -7.8], rotDeg: 0 },
      { id: 'dw-3', label: 'Right', position: [-2.1, 0.92, -7.8], rotDeg: -5 },
    ],
  },
  {
    id: 'networking-wall',
    label: 'Networking Counter (Slate)',
    category: 'networking',
    bounds: { x: 5.1, z: -7.8, w: 6.8, d: 1.5, y: 0.94 },
    defaultRotDeg: 0,
    slots: [
      { id: 'nw-1', label: 'Slot 1 (Left)', position: [2.6, 0.96, -7.75], rotDeg: 9 },
      { id: 'nw-2', label: 'Slot 2 (Mid-Left)', position: [4.0, 0.96, -7.75], rotDeg: 4 },
      { id: 'nw-3', label: 'Slot 3 (Center)', position: [5.4, 1.0, -7.8], rotDeg: -3 },
      { id: 'nw-4', label: 'Slot 4 (Mid-Right)', position: [6.55, 0.96, -7.75], rotDeg: 0 },
      { id: 'nw-5', label: 'Slot 5 (Right)', position: [7.5, 1.15, -7.75], rotDeg: 0 },
    ],
  },
  {
    id: 'accessories-wall',
    label: 'Accessories Wall Counter (Sage & Gold)',
    category: 'accessories',
    bounds: { x: 9.0, z: -0.5, w: 1.5, d: 8.2, y: 0.94 },
    defaultRotDeg: -85,
    slots: [
      { id: 'aw-1', label: 'Slot 1 (North)', position: [9.0, 0.94, -3.3], rotDeg: -89 },
      { id: 'aw-2', label: 'Slot 2 (Webcam)', position: [8.9, 0.94, -1.95], rotDeg: -86 },
      { id: 'aw-3', label: 'Slot 3 (Center)', position: [8.85, 0.94, -0.6], rotDeg: -89 },
      { id: 'aw-4', label: 'Slot 4', position: [8.85, 0.94, 0.95], rotDeg: -74 },
      { id: 'aw-5', label: 'Slot 5', position: [9.0, 0.94, 2.4], rotDeg: -83 },
      { id: 'aw-6', label: 'Slot 6 (South)', position: [8.95, 0.94, 3.25], rotDeg: -75 },
    ],
  },
  {
    id: 'accessories-bar',
    label: 'Accessories Showcase Row (Sage & Gold)',
    category: 'accessories',
    bounds: { x: 6.75, z: -2.0, w: 1.35, d: 4.6, y: 0.94 },
    defaultRotDeg: -78,
    slots: [
      { id: 'ab-1', label: 'Slot 1 (North)', position: [6.75, 0.94, -3.65], rotDeg: -78 },
      { id: 'ab-2', label: 'Slot 2 (Mid-N)', position: [6.75, 0.94, -2.55], rotDeg: -72 },
      { id: 'ab-3', label: 'Slot 3 (Mid-S)', position: [6.75, 0.94, -1.45], rotDeg: -80 },
      { id: 'ab-4', label: 'Slot 4 (South)', position: [6.75, 0.94, -0.35], rotDeg: -70 },
    ],
  },
  {
    id: 'accessories-island',
    label: 'Accessories Island (Sage & Gold)',
    category: 'accessories',
    bounds: { x: 7.1, z: 1.2, w: 1.2, d: 1.2, y: 0.94 },
    defaultRotDeg: -63,
    slots: [
      { id: 'ai-1', label: 'Center', position: [7.1, 0.94, 1.2], rotDeg: -63 },
    ],
  },
  {
    id: 'printers-bench',
    label: 'Printers Bench (Walnut)',
    category: 'printers',
    bounds: { x: 6.7, z: 6.0, w: 4.9, d: 2.75, y: 0.92 },
    defaultRotDeg: -26,
    slots: [
      { id: 'pb-1', label: 'Back-Left', position: [5.4, 0.92, 5.4], rotDeg: -29 },
      { id: 'pb-2', label: 'Back-Center', position: [6.7, 0.92, 5.35], rotDeg: -24 },
      { id: 'pb-3', label: 'Back-Right', position: [8.0, 0.92, 5.4], rotDeg: -45 },
      { id: 'pb-4', label: 'Front-Center', position: [6.7, 0.92, 6.75], rotDeg: -26 },
      { id: 'pb-5', label: 'Front-Right', position: [8.0, 0.92, 6.75], rotDeg: -32 },
    ],
  },
  {
    id: 'hero-rotunda',
    label: 'Hero Rotunda Pedestal (Center)',
    category: 'featured',
    bounds: { x: 0, z: 0.2, w: 1.8, d: 1.8, y: 1.24 },
    defaultRotDeg: -20,
    slots: [
      { id: 'hr-1', label: 'Center Spotlight', position: [0, 1.24, 0.2], rotDeg: -20 },
    ],
  },
];

export function degToRad(deg) {
  return Number(((Number(deg) || 0) * Math.PI) / 180).toFixed(4) * 1;
}

export function radToDeg(rad) {
  const raw = Math.round(((Number(rad) || 0) * 180) / Math.PI);
  let norm = ((raw + 180) % 360 + 360) % 360 - 180;
  if (norm === -180 && raw > 0) norm = 180;
  return norm;
}

export function getTableById(tableId) {
  return SHOWROOM_TABLES.find((t) => t.id === tableId) || SHOWROOM_TABLES[0];
}

export function getDefaultTableForCategory(category) {
  const match = SHOWROOM_TABLES.find((t) => t.category === category);
  return match || SHOWROOM_TABLES[0];
}

export function findOccupantAt(position, products, ignoreId = null, radius = 0.72) {
  if (!Array.isArray(position) || position.length < 3) return null;
  const [px, , pz] = position;
  for (const p of products || []) {
    if (ignoreId && p.id === ignoreId) continue;
    const pos = p.placement?.position;
    if (!Array.isArray(pos) || pos.length < 3) continue;
    if (Math.hypot(pos[0] - px, pos[2] - pz) < radius) {
      return p;
    }
  }
  return null;
}

function minClearance(position, products, ignoreId = null) {
  const [px, , pz] = position;
  let minD = Infinity;
  for (const p of products || []) {
    if (ignoreId && p.id === ignoreId) continue;
    const pos = p.placement?.position;
    if (!Array.isArray(pos) || pos.length < 3) continue;
    const d = Math.hypot(pos[0] - px, pos[2] - pz);
    if (d < minD) minD = d;
  }
  return minD;
}

export function detectTableAndSlot(placement) {
  const pos = placement?.position;
  if (!Array.isArray(pos) || pos.length < 3) {
    return { tableId: 'custom', slotId: 'custom' };
  }
  let bestTable = null;
  let bestSlot = null;
  let bestDist = Infinity;

  for (const table of SHOWROOM_TABLES) {
    for (const slot of table.slots) {
      const d = Math.hypot(slot.position[0] - pos[0], slot.position[2] - pos[2]);
      const dy = Math.abs(slot.position[1] - pos[1]);
      if (d < bestDist && dy < 0.45) {
        bestDist = d;
        bestTable = table;
        bestSlot = slot;
      }
    }
  }

  if (bestTable && bestSlot && bestDist < 0.35) {
    return { tableId: bestTable.id, slotId: bestSlot.id };
  }

  // Fallback: see if coordinate lies inside a table footprint
  for (const table of SHOWROOM_TABLES) {
    const b = table.bounds;
    if (
      Math.abs(pos[0] - b.x) <= b.w / 2 + 0.1 &&
      Math.abs(pos[2] - b.z) <= b.d / 2 + 0.1 &&
      Math.abs(pos[1] - b.y) < 0.45
    ) {
      return { tableId: table.id, slotId: 'custom' };
    }
  }

  return { tableId: 'custom', slotId: 'custom' };
}

function buildTableGridCandidates(table) {
  const b = table.bounds;
  const out = [];
  if (b.w >= b.d) {
    const usableW = Math.max(0.6, b.w - 1.1);
    const cols = Math.max(3, Math.floor(usableW / 0.85) + 1);
    const rows = b.d >= 2.2 ? 2 : 1;
    for (let r = 0; r < rows; r++) {
      const z = rows === 1 ? b.z : b.z + (r === 0 ? -b.d * 0.24 : b.d * 0.24);
      for (let c = 0; c < cols; c++) {
        const t = cols === 1 ? 0.5 : c / (cols - 1);
        const x = b.x - usableW / 2 + t * usableW;
        out.push([Number(x.toFixed(2)), b.y, Number(z.toFixed(2))]);
      }
    }
  } else {
    const usableD = Math.max(0.6, b.d - 1.1);
    const rows = Math.max(4, Math.floor(usableD / 0.85) + 1);
    for (let r = 0; r < rows; r++) {
      const t = rows === 1 ? 0.5 : r / (rows - 1);
      const z = b.z - usableD / 2 + t * usableD;
      out.push([b.x, b.y, Number(z.toFixed(2))]);
    }
  }
  return out;
}

/**
 * Picks the best open, non-overlapping placement inside the showroom.
 * Priority: preferredTableId curated slots → same-category table slots →
 * grid spacing across preferred/category tables → least-crowded slot anywhere.
 */
export function findOpenPlacement({ category, preferredTableId = null, products = [], ignoreId = null } = {}) {
  const catTables = SHOWROOM_TABLES.filter((t) => t.category === category);
  const orderedTables = [];
  if (preferredTableId) {
    const pref = SHOWROOM_TABLES.find((t) => t.id === preferredTableId);
    if (pref) orderedTables.push(pref);
  }
  for (const t of catTables) {
    if (!orderedTables.includes(t)) orderedTables.push(t);
  }
  for (const t of SHOWROOM_TABLES) {
    if (t.id !== 'hero-rotunda' && !orderedTables.includes(t)) orderedTables.push(t);
  }

  // Pass 1: Curated slots with comfortable clearance (>= 0.85m)
  for (const table of orderedTables) {
    for (const slot of table.slots) {
      if (minClearance(slot.position, products, ignoreId) >= 0.85) {
        return {
          tableId: table.id,
          slotId: slot.id,
          placement: {
            position: [...slot.position],
            rotation: [0, degToRad(slot.rotDeg), 0],
            scale: 1.05,
          },
        };
      }
    }
  }

  // Pass 2: Automatically spaced grid points on preferred + category tables (>= 0.72m)
  const prefInDifferentCat = preferredTableId && !catTables.some((t) => t.id === preferredTableId);
  const gridTargets = orderedTables.slice(0, Math.max(1, catTables.length + (prefInDifferentCat ? 1 : 0)));
  for (const table of gridTargets) {
    for (const pos of buildTableGridCandidates(table)) {
      if (minClearance(pos, products, ignoreId) >= 0.72) {
        return {
          tableId: table.id,
          slotId: 'custom',
          placement: {
            position: pos,
            rotation: [0, degToRad(table.defaultRotDeg), 0],
            scale: 1.0,
          },
        };
      }
    }
  }

  // Pass 3: Fallback to the single position with the largest clearance anywhere
  let best = { tableId: orderedTables[0].id, slotId: 'custom', position: [...orderedTables[0].slots[0].position], rotDeg: orderedTables[0].defaultRotDeg, dist: -1 };
  for (const table of orderedTables) {
    for (const pos of buildTableGridCandidates(table)) {
      const d = minClearance(pos, products, ignoreId);
      if (d > best.dist) {
        best = { tableId: table.id, slotId: 'custom', position: pos, rotDeg: table.defaultRotDeg, dist: d };
      }
    }
  }

  return {
    tableId: best.tableId,
    slotId: best.slotId,
    placement: {
      position: best.position,
      rotation: [0, degToRad(best.rotDeg), 0],
      scale: 0.95,
    },
  };
}
