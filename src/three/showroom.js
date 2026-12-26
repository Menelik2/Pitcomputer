// Photorealistic Architectural 3D Showroom modeled directly after the real Pitory Computer shop in Bahir Dar
// Upgrades: 1024px Calacatta marble porcelain tiles, contact AO shadow decals, wall/ceiling corner AO,
// rounded bullnose sage-teal countertops with mirror-gold bands, 3D standoff neon sign medallion & glow wash,
// dot-pitch warm LED tape inside brass glass cabinets, realistic multi-leaf fiddle-leaf fig plants,
// live POS cashier desk with ergonomic wheeled chair, white side printer, thermal rolls & wall notice.
import * as THREE from 'three';
import {
  createMarbleTileTextures,
  createBrushedMetalTexture,
  createPlasterTexture,
  createSignTexture,
  createNeonPitorySignTexture,
  createShopBoxTexture,
  createBahirDarStreetTexture,
  createContactShadowTexture,
  createLedStripTexture,
  createPosScreenTexture,
  createWallNoticeTexture,
  createGlowHaloTexture,
} from './textures.js';
import { buildShopBoss } from './boss.js';

export function buildShowroom(scene) {
  const group = new THREE.Group();
  group.name = 'showroom';

  const marble = createMarbleTileTextures();
  const brushedMetalBump = createBrushedMetalTexture();
  const plasterTex = createPlasterTexture();
  const neonSignTex = createNeonPitorySignTexture();
  const streetTex = createBahirDarStreetTexture();
  const rectShadowTex = createContactShadowTexture('rect');
  const circleShadowTex = createContactShadowTexture('circle');
  const ledTapeTexH = createLedStripTexture([6, 1]);
  const ledTapeTexV = createLedStripTexture([10, 1]);
  const posScreenTex = createPosScreenTexture();
  const noticeTex = createWallNoticeTexture();
  const redWashTex = createGlowHaloTexture('rgba(255,48,38,0.62)', 'rgba(255,58,42,0.18)');
  const cyanWashTex = createGlowHaloTexture('rgba(56,232,255,0.52)', 'rgba(56,232,255,0.14)');
  const bulbHaloTex = createGlowHaloTexture('rgba(255,250,234,0.65)', 'rgba(255,244,218,0.14)');

  // --- PHOTOREALISTIC MATERIALS ---
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: marble.map,
    roughnessMap: marble.roughnessMap,
    bumpMap: marble.bumpMap,
    bumpScale: 0.006,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.52,
    clearcoatRoughness: 0.14,
  });

  const wallMat = new THREE.MeshStandardMaterial({
    color: '#ebe8e0',
    map: plasterTex,
    roughness: 0.92,
    metalness: 0.0,
  });

  const counterTopMat = new THREE.MeshStandardMaterial({
    color: '#6e8c92',
    roughness: 0.22,
    metalness: 0.16,
    envMapIntensity: 1.15,
  });

  const flutedMat = new THREE.MeshStandardMaterial({
    color: '#5a767c',
    roughness: 0.44,
    metalness: 0.08,
  });

  const fluteRecessMat = new THREE.MeshStandardMaterial({
    color: '#3f565b',
    roughness: 0.65,
    metalness: 0.05,
  });

  const headerSageMat = new THREE.MeshStandardMaterial({
    color: '#829281',
    roughness: 0.34,
    metalness: 0.14,
  });

  const mirrorGoldMat = new THREE.MeshStandardMaterial({
    color: '#e2bd55',
    bumpMap: brushedMetalBump,
    bumpScale: 0.0018,
    roughness: 0.12,
    metalness: 0.96,
    envMapIntensity: 1.35,
  });

  const slatBlueMat = new THREE.MeshStandardMaterial({
    color: '#3d4b5c',
    roughness: 0.48,
    metalness: 0.16,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#1b2028',
    bumpMap: brushedMetalBump,
    bumpScale: 0.004,
    roughness: 0.38,
    metalness: 0.62,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#e2e6ec',
    roughness: 0.12,
    metalness: 0.96,
    envMapIntensity: 1.3,
  });

  const cabinetWhiteMat = new THREE.MeshStandardMaterial({
    color: '#eceae4',
    roughness: 0.42,
    metalness: 0.02,
  });

  // Real dot-pitch warm LED tape inside glass cabinets
  const warmLedTapeH = new THREE.MeshStandardMaterial({
    map: ledTapeTexH,
    emissiveMap: ledTapeTexH,
    emissive: '#ffd580',
    emissiveIntensity: 1.9,
    roughness: 0.25,
  });
  const warmLedTapeV = new THREE.MeshStandardMaterial({
    map: ledTapeTexV,
    emissiveMap: ledTapeTexV,
    emissive: '#ffd580',
    emissiveIntensity: 1.75,
    roughness: 0.25,
  });

  const warmLedMat = new THREE.MeshStandardMaterial({
    color: '#fff8e1',
    emissive: '#ffd27a',
    emissiveIntensity: 1.85,
    roughness: 0.2,
  });

  const ceilingLedMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#f2f7ff',
    emissiveIntensity: 2.2,
    roughness: 0.12,
  });

  const showcaseGlassMat = new THREE.MeshStandardMaterial({
    color: '#e2f0f6',
    transparent: true,
    opacity: 0.14,
    roughness: 0.06,
    metalness: 0.28,
    envMapIntensity: 1.2,
  });

  const rectAoMat = new THREE.MeshBasicMaterial({
    map: rectShadowTex,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const circleAoMat = new THREE.MeshBasicMaterial({
    map: circleShadowTex,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });

  const addRectAO = (x, z, w, d, opacity = 0.42) => {
    const mat = opacity === 0.42 ? rectAoMat : new THREE.MeshBasicMaterial({ map: rectShadowTex, transparent: true, opacity, depthWrite: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.003, z);
    group.add(p);
  };
  const addCircleAO = (x, z, r, opacity = 0.46) => {
    const mat = opacity === 0.46 ? circleAoMat : new THREE.MeshBasicMaterial({ map: circleShadowTex, transparent: true, opacity, depthWrite: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), mat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.003, z);
    group.add(p);
  };

  // Helper: subtle architectural corner AO shadow plane (kills "flat CG room" look)
  const makeCornerAo = (w, h, darkColor = 'rgba(20,28,36,0.28)', vertical = false) => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = vertical ? ctx.createLinearGradient(0, 0, 0, 64) : ctx.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, darkColor);
    g.addColorStop(1, 'rgba(20,28,36,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
  };

  // Retail box textures for authentic cabinet stock
  const hpBrownTex = createShopBoxTexture('hp', 'LAPTOP · MONITOR', { bg: '#c09c6e', fg: '#1e1b18', accent: '#2b241c', badge: 'ORIGINAL' });
  const dellBrownTex = createShopBoxTexture('DELL', 'OPTIPLEX · MONITOR', { bg: '#b48f63', fg: '#1a1a1a', accent: '#1e3a5f', badge: 'BUSINESS' });
  const hikTex = createShopBoxTexture('HIKVISION', 'CCTV · DS-7100 NVR', { bg: '#f4f3f0', fg: '#1f2328', accent: '#c92a2a', badge: 'HD SECURITY' });
  const tplinkTex = createShopBoxTexture('TP-LINK', 'Wi-Fi Router AC1200', { bg: '#e8f7fb', fg: '#0c5268', accent: '#14a3c7', badge: 'DUAL BAND' });
  const tonerTex = createShopBoxTexture('80A', 'LaserJet Toner', { bg: '#d8dbe0', fg: '#1d2229', accent: '#364152', badge: 'HP PRO' });
  const toolsTex = createShopBoxTexture('52 PCS', 'SOCKET TOOLS', { bg: '#2c5e38', fg: '#f6d84a', accent: '#1a3822', badge: 'PRO KIT' });
  const makeBoxMat = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.52 });

  // --- FLOOR (1024px glossy Calacatta marble porcelain tiles) ---
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 24), floorMat);
  floor.position.set(0, -0.1, -0.5);
  floor.receiveShadow = true;
  group.add(floor);

  // Mirror-gold baseboards & wall-floor contact AO strip
  const northBaseboard = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.13, 0.1), mirrorGoldMat);
  northBaseboard.position.set(0, 0.065, -9.96);
  group.add(northBaseboard);
  const eastBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 22), mirrorGoldMat);
  eastBaseboard.position.set(11.96, 0.065, 0.4);
  group.add(eastBaseboard);
  const westBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.13, 22), mirrorGoldMat);
  westBaseboard.position.set(-11.96, 0.065, 0.4);
  group.add(westBaseboard);

  // Subtle floor ring inlay framing the hero centerpiece
  const ringInlay = new THREE.Mesh(new THREE.RingGeometry(2.74, 2.83, 72), mirrorGoldMat);
  ringInlay.rotation.x = -Math.PI / 2;
  ringInlay.position.set(0, 0.005, 0.2);
  ringInlay.receiveShadow = true;
  group.add(ringInlay);

  // --- BACK NORTH WALL + ARCHITECTURAL CORNER & CEILING AO ---
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(30, 7.3, 0.4), wallMat);
  northWall.position.set(0, 3.65, -10.2);
  northWall.receiveShadow = true;
  group.add(northWall);

  // Soft ceiling-to-wall cove shadow strips along north/east/west ceiling edges
  const northCeilAo = makeCornerAo(24.6, 0.9, 'rgba(24,30,38,0.22)', true);
  northCeilAo.position.set(0, 6.7, -9.98);
  group.add(northCeilAo);
  const eastCeilAo = makeCornerAo(22, 0.9, 'rgba(24,30,38,0.2)', true);
  eastCeilAo.rotation.y = -Math.PI / 2;
  eastCeilAo.position.set(11.98, 6.7, 0.4);
  group.add(eastCeilAo);
  const westCeilAo = makeCornerAo(22, 0.9, 'rgba(24,30,38,0.18)', true);
  westCeilAo.rotation.y = Math.PI / 2;
  westCeilAo.position.set(-11.98, 6.7, 0.4);
  group.add(westCeilAo);

  // Vertical corner shadow creases (NE & NW corners)
  const nwAo = makeCornerAo(1.3, 7.15, 'rgba(24,30,38,0.22)', false);
  nwAo.position.set(-11.35, 3.575, -9.98);
  group.add(nwAo);
  const neAo = makeCornerAo(1.3, 7.15, 'rgba(24,30,38,0.22)', false);
  neAo.rotation.z = Math.PI;
  neAo.position.set(11.35, 3.575, -9.98);
  group.add(neAo);

  // Framed Bahir Dar Official Store notice / warranty sign on right plaster area (photo-4)
  const noticeFrame = new THREE.Group();
  const nBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.8, 0.03), mirrorGoldMat);
  const nFace = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.72), new THREE.MeshStandardMaterial({ map: noticeTex, roughness: 0.4 }));
  nFace.position.z = 0.018;
  noticeFrame.add(nBack, nFace);
  noticeFrame.position.set(3.55, 4.15, -9.98);
  group.add(noticeFrame);

  // Realistic light switch / power outlet plate on right plaster wall
  const outletPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.02), cabinetWhiteMat);
  outletPlate.position.set(3.55, 1.45, -9.98);
  group.add(outletPlate);

  // Center slate-blue vertical fluted slat wall (photo-1..photo-4)
  const slatBacking = new THREE.Mesh(new THREE.BoxGeometry(5.12, 6.9, 0.12), new THREE.MeshStandardMaterial({ color: '#212a36', roughness: 0.8 }));
  slatBacking.position.set(0.35, 3.45, -9.95);
  group.add(slatBacking);

  for (let x = -2.14; x <= 2.84; x += 0.16) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.095, 6.9, 0.15), slatBlueMat);
    slat.position.set(x, 3.45, -9.84);
    slat.receiveShadow = true;
    group.add(slat);
  }
  for (const fx of [-2.22, 2.92]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.055, 6.9, 0.17), mirrorGoldMat);
    trim.position.set(fx, 3.45, -9.85);
    group.add(trim);
  }
  // Subtle drop shadows flanking the slat feature wall onto white plaster
  const slatLeftAo = makeCornerAo(0.55, 6.9, 'rgba(18,24,32,0.22)', false);
  slatLeftAo.rotation.z = Math.PI;
  slatLeftAo.position.set(-2.52, 3.45, -9.98);
  group.add(slatLeftAo);
  const slatRightAo = makeCornerAo(0.55, 6.9, 'rgba(18,24,32,0.22)', false);
  slatRightAo.position.set(3.22, 3.45, -9.98);
  group.add(slatRightAo);

  // --- 3D STANDOFF NEON PITORY COMPUTER SIGN (physical disc + 3D cyan ring + glow wash!) ---
  const neonWashRed = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.3),
    new THREE.MeshBasicMaterial({ map: redWashTex, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  neonWashRed.position.set(0.35, 3.92, -9.75);
  group.add(neonWashRed);

  const neonWashCyan = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshBasicMaterial({ map: cyanWashTex, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  neonWashCyan.position.set(0.35, 4.18, -9.74);
  group.add(neonWashCyan);

  // Frosted acrylic circular medallion mounted on 4 brushed chrome standoff pins
  const medDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.035, 48),
    new THREE.MeshPhysicalMaterial({ color: '#d8e8f0', roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.52 })
  );
  medDisc.rotation.x = Math.PI / 2;
  medDisc.position.set(0.35, 4.02, -9.67);
  group.add(medDisc);

  const cyanRingMat = new THREE.MeshStandardMaterial({
    color: '#9ef9ff',
    emissive: '#38e8ff',
    emissiveIntensity: 2.2,
    roughness: 0.18,
  });
  const medNeonRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.022, 14, 64), cyanRingMat);
  medNeonRing.position.set(0.35, 4.02, -9.64);
  group.add(medNeonRing);

  // 4 chrome standoff pins securing medallion to slate-blue slats
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 12), chromeMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(0.35 + Math.cos(a) * 0.34, 4.02 + Math.sin(a) * 0.34, -9.73);
    group.add(pin);
  }

  const neonPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 1.65),
    new THREE.MeshBasicMaterial({
      map: neonSignTex,
      transparent: true,
      alphaTest: 0.02,
      toneMapped: false,
    })
  );
  neonPlane.position.set(0.35, 3.95, -9.6);
  group.add(neonPlane);

  const neonRedGlow = new THREE.PointLight('#ff3b30', 5.8, 7.2, 1.7);
  neonRedGlow.position.set(0.35, 3.95, -8.7);
  group.add(neonRedGlow);
  const neonCyanGlow = new THREE.PointLight('#38e8ff', 3.8, 5.8, 1.8);
  neonCyanGlow.position.set(0.35, 4.35, -8.85);
  group.add(neonCyanGlow);

  // White ceiling security dome CCTV camera (photo-1..photo-4)
  const cctvGroup = new THREE.Group();
  const cctvBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 20), cabinetWhiteMat);
  const cctvCollar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 10, 24), darkMetalMat);
  cctvCollar.rotation.x = Math.PI / 2;
  cctvCollar.position.y = -0.02;
  const cctvDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#141920', roughness: 0.06, metalness: 0.45, clearcoat: 0.85 })
  );
  cctvDome.rotation.x = Math.PI;
  cctvDome.position.y = -0.02;
  cctvGroup.add(cctvBase, cctvCollar, cctvDome);
  cctvGroup.position.set(3.4, 6.72, -9.45);
  group.add(cctvGroup);

  // North-East dark slate backing inset behind Networking zone
  const netWallPanel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.8, 0.12), darkMetalMat);
  netWallPanel.position.set(6.4, 2.55, -9.94);
  netWallPanel.receiveShadow = true;
  group.add(netWallPanel);
  const netTrimTop = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.06, 0.16), mirrorGoldMat);
  netTrimTop.position.set(6.4, 4.98, -9.92);
  group.add(netTrimTop);

  // Upper sage-olive fascia panels along north wing walls
  const northLeftHeader = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.1, 0.45), headerSageMat);
  northLeftHeader.position.set(-7.1, 6.25, -9.82);
  group.add(northLeftHeader);
  const northLeftHeaderGold = new THREE.Mesh(new THREE.BoxGeometry(9.05, 0.06, 0.48), mirrorGoldMat);
  northLeftHeaderGold.position.set(-7.1, 5.7, -9.81);
  group.add(northLeftHeaderGold);

  const northRightHeader = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.1, 0.45), headerSageMat);
  northRightHeader.position.set(7.4, 6.25, -9.82);
  group.add(northRightHeader);
  const northRightHeaderGold = new THREE.Mesh(new THREE.BoxGeometry(8.45, 0.06, 0.48), mirrorGoldMat);
  northRightHeaderGold.position.set(7.4, 5.7, -9.81);
  group.add(northRightHeaderGold);

  const makeZoneSign = (text, sub, pos, rotY = 0, w = 2.65) => {
    const tex = createSignTexture(text, sub, {
      bg: '#26303d', fg: '#fbf9f4', accent: '#f0cf72', w: 768, h: 192, fontSize: 64,
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.64, 0.09), mirrorGoldMat);
    frame.position.set(pos[0], pos[1], pos[2]);
    frame.rotation.y = rotY;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w, 0.52),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: '#ffffff',
        emissiveIntensity: 0.42,
      })
    );
    face.position.z = 0.05;
    frame.add(face);
    group.add(frame);
  };

  makeZoneSign('LAPTOPS', 'ላፕቶፖች', [-11.52, 5.2, -3.5], Math.PI / 2, 2.75);
  makeZoneSign('DESKTOPS', 'ዴስክቶፖች', [-5.3, 3.25, -9.82], 0, 2.65);
  makeZoneSign('NETWORKING', 'ኔትወርክ', [6.3, 3.25, -9.82], 0, 2.8);
  makeZoneSign('ACCESSORIES', 'አክሰሰሪዎች', [11.52, 5.2, -0.5], -Math.PI / 2, 2.95);
  makeZoneSign('PRINTERS', 'ፕሪንተሮች', [7.2, 2.85, 5.2], -Math.PI / 2, 2.2);

  // Registry of clickable display devices inside the glass wall cabinets
  const cabinetEntries = new Map();

  // --- BRASS-TRIMMED ILLUMINATED GLASS DISPLAY CABINET WITH DOT-PITCH LED TAPE ---
  const buildDisplayCabinet = (x, z, len, rotY = 0, bays = 3, stockVariant = 'right') => {
    const cab = new THREE.Group();
    const depth = 0.74;
    const totalH = 5.45;
    const baseH = 0.88;
    const headerH = 0.92;
    const vitrineH = totalH - baseH - headerH;
    const bayW = len / bays;

    const registerCabinetItem = (obj, itemId) => {
      if (!obj || !itemId) return;
      obj.traverse((child) => {
        if (child.isMesh) {
          child.userData.productId = itemId;
          child.userData.isCabinetItem = true;
        }
      });
      cabinetEntries.set(itemId, {
        id: itemId,
        group: obj,
        wall: stockVariant,
      });
    };

    const base = new THREE.Mesh(new THREE.BoxGeometry(len, baseH, depth), flutedMat);
    base.position.set(0, baseH / 2, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    cab.add(base);

    const baseGoldTop = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.055, depth + 0.04), mirrorGoldMat);
    baseGoldTop.position.set(0, baseH + 0.025, 0);
    cab.add(baseGoldTop);
    const baseGoldFoot = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.065, depth + 0.04), mirrorGoldMat);
    baseGoldFoot.position.set(0, 0.032, 0);
    cab.add(baseGoldFoot);

    for (let i = 0; i < bays; i++) {
      const bx = -len / 2 + bayW * (i + 0.5);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.045), chromeMat);
      handle.position.set(bx, baseH - 0.24, depth / 2 + 0.022);
      cab.add(handle);
      // Drawer divider seam
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.015, baseH - 0.14, 0.02), fluteRecessMat);
      seam.position.set(-len / 2 + bayW * i, baseH / 2, depth / 2 + 0.005);
      cab.add(seam);
    }

    const back = new THREE.Mesh(new THREE.BoxGeometry(len, vitrineH + 0.1, 0.06), cabinetWhiteMat);
    back.position.set(0, baseH + vitrineH / 2, -depth / 2 + 0.03);
    back.receiveShadow = true;
    cab.add(back);

    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, vitrineH + 0.1, depth), cabinetWhiteMat);
      side.position.set(sx * (len / 2 - 0.03), baseH + vitrineH / 2, 0);
      cab.add(side);
    }

    const header = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, headerH, depth + 0.04), headerSageMat);
    header.position.set(0, baseH + vitrineH + headerH / 2, 0.01);
    header.castShadow = true;
    cab.add(header);
    const hBotGold = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.055, depth + 0.06), mirrorGoldMat);
    hBotGold.position.set(0, baseH + vitrineH + 0.025, 0.01);
    cab.add(hBotGold);
    const hTopGold = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.055, depth + 0.06), mirrorGoldMat);
    hTopGold.position.set(0, baseH + vitrineH + headerH - 0.025, 0.01);
    cab.add(hTopGold);

    const shelfYs = [baseH + vitrineH * 0.34, baseH + vitrineH * 0.67];
    const monitorScreenMat = new THREE.MeshPhysicalMaterial({ color: '#141920', roughness: 0.1, metalness: 0.35, clearcoat: 0.65 });

    const addMonitor = (mx, my, mz, itemId) => {
      const mon = new THREE.Group();
      const baseM = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.024, 0.22), darkMetalMat);
      const neckM = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.05), darkMetalMat);
      neckM.position.set(0, 0.135, -0.04);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.56, 0.038), darkMetalMat);
      panel.position.set(0, 0.44, 0);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.49), monitorScreenMat);
      scr.position.set(0, 0.445, 0.021);
      // Tiny silver DELL logo dot on lower chin bezel
      const logo = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.008), chromeMat);
      logo.position.set(0, 0.178, 0.021);
      mon.add(baseM, neckM, panel, scr, logo);
      mon.position.set(mx, my, mz);
      cab.add(mon);
      registerCabinetItem(mon, itemId);
    };

    const addTower = (tx, ty, tz, itemId) => {
      const g = new THREE.Group();
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.42), darkMetalMat);
      t.position.y = 0.34;
      const pwr = new THREE.Mesh(new THREE.CircleGeometry(0.015, 12), new THREE.MeshBasicMaterial({ color: '#4ade80' }));
      pwr.position.set(0.09, 0.58, 0.212);
      const vent = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.22), new THREE.MeshStandardMaterial({ color: '#0d1015', roughness: 0.9 }));
      vent.position.set(0, 0.2, 0.212);
      g.add(t, pwr, vent);
      g.position.set(tx, ty, tz);
      cab.add(g);
      registerCabinetItem(g, itemId);
    };

    const addBox = (bx, by, bz, bw, bh, bd, tex, itemId) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), makeBoxMat(tex));
      b.position.set(bx, by + bh / 2, bz);
      b.castShadow = true;
      cab.add(b);
      registerCabinetItem(b, itemId);
    };

    for (let i = 0; i <= bays; i++) {
      const vx = -len / 2 + i * bayW;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.065, vitrineH, 0.075), mirrorGoldMat);
      post.position.set(vx, baseH + vitrineH / 2, depth / 2 - 0.01);
      cab.add(post);

      if (i < bays) {
        const cx = vx + bayW / 2;
        const hSeam = new THREE.Mesh(new THREE.BoxGeometry(0.04, headerH, 0.05), mirrorGoldMat);
        hSeam.position.set(vx, baseH + vitrineH + headerH / 2, depth / 2 + 0.02);
        cab.add(hSeam);

        // Authentic dot-pitch warm LED tape strips inside each bay!
        const ledTop = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.14, 0.036, 0.042), warmLedTapeH);
        ledTop.position.set(cx, baseH + vitrineH - 0.03, depth / 2 - 0.12);
        cab.add(ledTop);
        const ledLeft = new THREE.Mesh(new THREE.BoxGeometry(0.032, vitrineH - 0.1, 0.03), warmLedTapeV);
        ledLeft.position.set(vx + 0.08, baseH + vitrineH / 2, -depth / 2 + 0.09);
        cab.add(ledLeft);
        const ledRight = ledLeft.clone();
        ledRight.position.x = vx + bayW - 0.08;
        cab.add(ledRight);

        // Tiny recessed ceiling puck spot inside each bay
        const bayPuck = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), ceilingLedMat);
        bayPuck.rotation.x = Math.PI / 2;
        bayPuck.position.set(cx, baseH + vitrineH - 0.012, 0.06);
        cab.add(bayPuck);

        shelfYs.forEach((sy) => {
          const sh = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.06, 0.045, depth - 0.08), cabinetWhiteMat);
          sh.position.set(cx, sy, 0);
          sh.receiveShadow = true;
          cab.add(sh);
          const shTrim = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.04, 0.054, 0.038), mirrorGoldMat);
          shTrim.position.set(cx, sy, depth / 2 - 0.035);
          cab.add(shTrim);
        });

        // Two overlapping sliding glass doors with center overlap seam & chrome pulls
        const doorW = (bayW - 0.06) / 2;
        const doorL = new THREE.Mesh(new THREE.PlaneGeometry(doorW, vitrineH - 0.06), showcaseGlassMat);
        doorL.position.set(cx - doorW / 2 + 0.02, baseH + vitrineH / 2, depth / 2 - 0.008);
        const doorR = new THREE.Mesh(new THREE.PlaneGeometry(doorW, vitrineH - 0.06), showcaseGlassMat);
        doorR.position.set(cx + doorW / 2 - 0.02, baseH + vitrineH / 2, depth / 2 - 0.022);
        const seamLine = new THREE.Mesh(
          new THREE.BoxGeometry(0.012, vitrineH - 0.08, 0.012),
          new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4 })
        );
        seamLine.position.set(cx, baseH + vitrineH / 2, depth / 2 - 0.015);
        cab.add(doorL, doorR, seamLine);

        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.03), darkMetalMat);
        clip.position.set(cx - 0.25, baseH + 0.06, depth / 2 + 0.005);
        cab.add(clip);

        if (stockVariant === 'right') {
          if (i === 0) {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06, 'cab-r0-top-monitor');
            addBox(cx, shelfYs[0] + 0.022, -0.04, 1.15, 0.56, 0.34, hpBrownTex, 'cab-r0-mid-hp');
            addBox(cx - 0.28, baseH + 0.045, -0.04, 0.72, 0.38, 0.42, tonerTex, 'cab-r0-bot-toner');
            const prt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.38), cabinetWhiteMat);
            prt.position.set(cx + 0.48, baseH + 0.22, -0.04);
            cab.add(prt);
            registerCabinetItem(prt, 'cab-r0-bot-printer');
            // Tiny stack of white thermal receipt paper rolls (photo-6)
            for (let r = 0; r < 3; r++) {
              const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 14), cabinetWhiteMat);
              roll.position.set(cx + 0.18 + r * 0.12, baseH + 0.11, 0.18);
              cab.add(roll);
            }
          } else if (i === 1) {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06, 'cab-r1-top-monitor');
            addTower(cx - 0.38, shelfYs[0] + 0.022, -0.02, 'cab-r1-mid-tower');
            addBox(cx + 0.34, shelfYs[0] + 0.022, -0.02, 0.62, 0.4, 0.3, hikTex, 'cab-r1-mid-hikvision');
            addBox(cx - 0.35, baseH + 0.045, 0, 0.78, 0.36, 0.26, tplinkTex, 'cab-r1-bot-tplink');
            addBox(cx + 0.46, baseH + 0.045, 0, 0.56, 0.42, 0.28, toolsTex, 'cab-r1-bot-tools');
          } else {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06, 'cab-r2-top-monitor');
            addMonitor(cx, shelfYs[0] + 0.022, -0.06, 'cab-r2-mid-monitor');
            addMonitor(cx + 0.16, baseH + 0.045, -0.06, 'cab-r2-bot-monitor');
            addBox(cx - 0.55, baseH + 0.045, 0.02, 0.42, 0.36, 0.24, tplinkTex, 'cab-r2-bot-tplink');
          }
        } else {
          if (i === 0) {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06, 'cab-l0-top-monitor');
            addTower(cx, shelfYs[0] + 0.022, -0.04, 'cab-l0-mid-tower');
            addTower(cx, baseH + 0.045, -0.04, 'cab-l0-bot-tower');
          } else if (i === 1) {
            addBox(cx, shelfYs[1] + 0.022, -0.04, 1.18, 0.48, 0.32, hikTex, 'cab-l1-top-hikvision');
            addBox(cx - 0.22, shelfYs[0] + 0.022, -0.02, 0.72, 0.48, 0.28, tplinkTex, 'cab-l1-mid-tplink');
            addBox(cx + 0.42, shelfYs[0] + 0.022, 0, 0.44, 0.42, 0.24, hikTex, 'cab-l1-mid-hikvision');
            addBox(cx, baseH + 0.045, -0.04, 0.85, 0.42, 0.3, dellBrownTex, 'cab-l1-bot-dell');
          } else {
            addBox(cx - 0.2, shelfYs[1] + 0.022, -0.04, 0.92, 0.56, 0.3, toolsTex, 'cab-l2-top-tools');
            addBox(cx + 0.48, shelfYs[1] + 0.022, -0.02, 0.36, 0.5, 0.26, tonerTex, 'cab-l2-top-toner');
            addMonitor(cx, shelfYs[0] + 0.022, -0.06, 'cab-l2-mid-monitor');
            addBox(cx, baseH + 0.045, -0.02, 0.92, 0.46, 0.3, tplinkTex, 'cab-l2-bot-tplink');
          }
        }
      }
    }

    cab.position.set(x, 0, z);
    cab.rotation.y = rotY;
    group.add(cab);
  };

  // --- EAST WALL (Accessories Showcase Cabinet) ---
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.3, 22), wallMat);
  eastWall.position.set(12.2, 3.65, 0.4);
  eastWall.receiveShadow = true;
  group.add(eastWall);
  buildDisplayCabinet(11.55, -0.5, 9.8, -Math.PI / 2, 3, 'right');
  addRectAO(11.45, -0.5, 1.35, 10.4, 0.38);

  // --- WEST WALL (Illuminated Display Cabinet + Open Bahir Dar Palm Boulevard Window) ---
  const westRearWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.3, 11.4), wallMat);
  westRearWall.position.set(-12.2, 3.65, -4.5);
  westRearWall.receiveShadow = true;
  group.add(westRearWall);
  buildDisplayCabinet(-11.55, -3.5, 8.8, Math.PI / 2, 3, 'left');
  addRectAO(-11.45, -3.5, 1.35, 9.4, 0.38);

  // South-West panoramic frameless glass window opening to sunlit Bahir Dar street & palms
  const westLower = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 10.6), wallMat);
  westLower.position.set(-12.2, 0.225, 6.4);
  group.add(westLower);
  const westUpper = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.85, 10.6), wallMat);
  westUpper.position.set(-12.2, 6.375, 6.4);
  group.add(westUpper);
  const westGlass = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 5.0), showcaseGlassMat);
  westGlass.rotation.y = Math.PI / 2;
  westGlass.position.set(-12.16, 2.95, 6.4);
  group.add(westGlass);
  // Subtle chrome glass transom patch fittings (exact detail from photo-1!)
  for (const gz of [2.5, 6.4, 10.3]) {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), chromeMat);
    patch.position.set(-12.12, 5.38, gz);
    group.add(patch);
  }

  // Sunlit Bahir Dar palm-tree boulevard outside the storefront window
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 12),
    new THREE.MeshBasicMaterial({ map: streetTex, side: THREE.DoubleSide })
  );
  skyPanel.rotation.y = Math.PI / 2;
  skyPanel.position.set(-16.2, 3.6, 4.0);
  group.add(skyPanel);

  // --- TALL NARROW GOLD-TRIMMED CORNER STOCK RACKS ---
  const buildCornerBoxRack = (x, z, rotY = 0) => {
    const rack = new THREE.Group();
    const rw = 1.45;
    const rd = 0.65;
    const rh = 4.6;
    const back = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, 0.05), cabinetWhiteMat);
    back.position.set(0, rh / 2, -rd / 2 + 0.03);
    rack.add(back);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, rh, rd), cabinetWhiteMat);
      side.position.set(sx * (rw / 2 - 0.025), rh / 2, 0);
      rack.add(side);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.055, rh, 0.06), mirrorGoldMat);
      trim.position.set(sx * (rw / 2 - 0.025), rh / 2, rd / 2);
      rack.add(trim);
    }
    const levels = [0.06, 1.15, 2.25, 3.35, rh - 0.05];
    levels.forEach((ly, idx) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(rw - 0.04, 0.045, rd), cabinetWhiteMat);
      sh.position.set(0, ly, 0);
      rack.add(sh);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.02, 0.055, 0.035), mirrorGoldMat);
      edge.position.set(0, ly, rd / 2);
      rack.add(edge);
      if (idx < 4) {
        const tex = idx === 0 ? hikTex : idx === 1 ? hpBrownTex : idx === 2 ? dellBrownTex : hpBrownTex;
        const bx = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.42), makeBoxMat(tex));
        bx.position.set(0, ly + 0.36, 0);
        rack.add(bx);
      }
    });
    rack.position.set(x, 0, z);
    rack.rotation.y = rotY;
    group.add(rack);
    addRectAO(x, z, 1.15, 1.9, 0.42);
  };
  buildCornerBoxRack(-11.4, 2.3, Math.PI / 2);
  buildCornerBoxRack(11.4, 6.2, -Math.PI / 2);

  // --- FRAMELESS GLASS STOREFRONT ENTRANCE DOORS (stainless steel pull handles) ---
  const addDoorHandle = (hx, hz) => {
    const g = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 16), chromeMat);
    bar.position.y = 1.15;
    const stand1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 12), chromeMat);
    stand1.rotation.x = Math.PI / 2;
    stand1.position.set(0, 1.65, -0.07);
    const stand2 = stand1.clone();
    stand2.position.y = 0.65;
    g.add(bar, stand1, stand2);
    g.position.set(hx, 0, hz);
    group.add(g);
  };
  const doorL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.9, 0.04), showcaseGlassMat);
  doorL.position.set(-10.4, 2.45, 10.6);
  const doorR = doorL.clone();
  doorR.position.set(10.4, 2.45, 10.6);
  group.add(doorL, doorR);
  addDoorHandle(-9.25, 10.52);
  addDoorHandle(9.25, 10.52);

  // --- CLEAN WHITE CEILING WITH RECESSED LED DOWNLIGHTS & SOFT GLOW HALOS ---
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 24),
    new THREE.MeshStandardMaterial({ color: '#ecebe6', roughness: 0.94, side: THREE.FrontSide })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 7.15, -0.5);
  group.add(ceiling);

  const downlightCoords = [
    [-7.6, -4.5], [-7.6, 1.0], [-7.6, 6.2],
    [0, -7.2], [0, -1.6], [0, 4.2],
    [7.6, -4.5], [7.6, 1.0], [7.6, 6.2],
  ];
  const haloDiscMat = new THREE.MeshBasicMaterial({ map: bulbHaloTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  downlightCoords.forEach(([lx, lz]) => {
    const bezel = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.28, 32), darkMetalMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(lx, 7.135, lz);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.19, 32), ceilingLedMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(lx, 7.125, lz);
    const haloDisc = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), haloDiscMat);
    haloDisc.rotation.x = Math.PI / 2;
    haloDisc.position.set(lx, 7.11, lz);
    group.add(bezel, bulb, haloDisc);
  });

  // Circular mirror-gold pendant ring chandelier above Hero Rotunda
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.058, 18, 72), mirrorGoldMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 5.1, 0.2);
  group.add(halo);
  const haloGlow = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.036, 12, 72), warmLedMat);
  haloGlow.rotation.x = Math.PI / 2;
  haloGlow.position.set(0, 5.04, 0.2);
  group.add(haloGlow);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.05, 8), darkMetalMat);
    wire.position.set(Math.cos(a) * 2.15, 6.1, 0.2 + Math.sin(a) * 2.15);
    group.add(wire);
  }

  // --- HELPER: PHOTOREALISTIC FLUTED SAGE-TEAL & MIRROR-GOLD COUNTER (with bullnose rim & AO) ---
  const makeFlutedCounter = (x, z, w, d, h = 0.94, { flutesFront = true, flutesBack = false, flutesSides = false } = {}) => {
    const t = new THREE.Group();

    // Toe-kick mirror-gold base band + crisp recessed groove shadow
    const kick = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.135, d - 0.02), mirrorGoldMat);
    kick.position.y = 0.068;
    t.add(kick);

    // Deeper dark recess core creates authentic light/shadow flutes
    const bodyH = h - 0.34;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w - 0.09, bodyH, d - 0.09), fluteRecessMat);
    body.position.y = 0.135 + bodyH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    t.add(body);

    const ribGeo = new THREE.CylinderGeometry(0.044, 0.044, bodyH, 12);
    const addRibsAlongX = (rz) => {
      const span = w - 0.16;
      const step = 0.115;
      const count = Math.max(2, Math.floor(span / step));
      for (let i = 0; i <= count; i++) {
        const rx = -span / 2 + (i / count) * span;
        const rib = new THREE.Mesh(ribGeo, flutedMat);
        rib.position.set(rx, 0.135 + bodyH / 2, rz);
        t.add(rib);
      }
    };
    const addRibsAlongZ = (rx) => {
      const span = d - 0.16;
      const step = 0.115;
      const count = Math.max(2, Math.floor(span / step));
      for (let i = 0; i <= count; i++) {
        const rz = -span / 2 + (i / count) * span;
        const rib = new THREE.Mesh(ribGeo, flutedMat);
        rib.position.set(rx, 0.135 + bodyH / 2, rz);
        t.add(rib);
      }
    };
    if (flutesFront) addRibsAlongX(d / 2 - 0.045);
    if (flutesBack) addRibsAlongX(-d / 2 + 0.045);
    if (flutesSides) {
      addRibsAlongZ(w / 2 - 0.045);
      addRibsAlongZ(-w / 2 + 0.045);
    }

    // Iconic wide mirror-gold fascia collar band with crisp bevel lip
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(w - 0.025, 0.135, d - 0.025), mirrorGoldMat);
    goldBand.position.y = h - 0.142;
    t.add(goldBand);

    // Glossy sage-slate countertop slab (exact top height = h) with rounded bullnose perimeter!
    const top = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, 0.08, d - 0.05), counterTopMat);
    top.position.y = h - 0.04;
    top.castShadow = true;
    top.receiveShadow = true;
    t.add(top);
    const edgeR = 0.039;
    const edgeXGeo = new THREE.CylinderGeometry(edgeR, edgeR, w - 0.05, 12);
    const edgeZGeo = new THREE.CylinderGeometry(edgeR, edgeR, d - 0.05, 12);
    for (const sz of [-1, 1]) {
      const ex = new THREE.Mesh(edgeXGeo, counterTopMat);
      ex.rotation.z = Math.PI / 2;
      ex.position.set(0, h - edgeR, sz * (d / 2 - 0.025));
      t.add(ex);
    }
    for (const sx of [-1, 1]) {
      const ez = new THREE.Mesh(edgeZGeo, counterTopMat);
      ez.rotation.x = Math.PI / 2;
      ez.position.set(sx * (w / 2 - 0.025), h - edgeR, 0);
      t.add(ez);
    }
    // Corner rounded bullnose spheres
    const cSphere = new THREE.SphereGeometry(edgeR, 12, 10);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cs = new THREE.Mesh(cSphere, counterTopMat);
        cs.position.set(sx * (w / 2 - 0.025), h - edgeR, sz * (d / 2 - 0.025));
        t.add(cs);
      }
    }

    // Subtle cable grommet puck
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.008, 20), darkMetalMat);
    puck.position.set(0, h + 0.004, 0);
    t.add(puck);

    t.position.set(x, 0, z);
    group.add(t);

    // Grounded soft contact shadow right under counter
    addRectAO(x, z, w + 0.85, d + 0.85, 0.45);
    return t;
  };

  // --- 1. CENTER HERO ROTUNDA PLINTH (fluted sage-teal & mirror-gold, top = 1.24) ---
  addCircleAO(0, 0.2, 2.35, 0.48);
  const rotBase = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.66, 0.14, 64), mirrorGoldMat);
  rotBase.position.set(0, 0.07, 0.2);
  rotBase.receiveShadow = true;
  group.add(rotBase);

  const rotCore = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.42, 0.88, 64), fluteRecessMat);
  rotCore.position.set(0, 0.58, 0.2);
  rotCore.castShadow = true;
  rotCore.receiveShadow = true;
  group.add(rotCore);

  const rotRibGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.88, 12);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rib = new THREE.Mesh(rotRibGeo, flutedMat);
    rib.position.set(Math.cos(a) * 1.43, 0.58, 0.2 + Math.sin(a) * 1.43);
    group.add(rib);
  }

  const rotGoldCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.48, 0.135, 64), mirrorGoldMat);
  rotGoldCollar.position.set(0, 1.09, 0.2);
  group.add(rotGoldCollar);

  const rotundaTop = new THREE.Mesh(new THREE.CylinderGeometry(1.53, 1.53, 0.08, 64), counterTopMat);
  rotundaTop.position.set(0, 1.2, 0.2);
  rotundaTop.receiveShadow = true;
  group.add(rotundaTop);

  const rotundaRim = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.036, 14, 72), counterTopMat);
  rotundaRim.rotation.x = Math.PI / 2;
  rotundaRim.position.set(0, 1.2, 0.2);
  group.add(rotundaRim);

  // --- 2. LAPTOPS WING COUNTERS (West — exact heights/positions synced with placement.js & products/hp!) ---
  makeFlutedCounter(-7.9, 0.8, 4.6, 1.55, 0.94, { flutesFront: true, flutesBack: true, flutesSides: true });
  makeFlutedCounter(-7.9, -2.5, 4.6, 1.55, 0.94, { flutesFront: true, flutesBack: true, flutesSides: true });

  // --- 3. DESKTOPS STUDIO COUNTER (North-West) ---
  makeFlutedCounter(-3.8, -7.8, 6.2, 1.65, 0.92, { flutesFront: true, flutesSides: true });

  // --- 4. NETWORKING COUNTER (North-East) + Tinted Glass Server Rack ---
  makeFlutedCounter(5.1, -7.8, 6.8, 1.5, 0.94, { flutesFront: true, flutesSides: true });

  addRectAO(9.2, -8.4, 1.85, 1.55, 0.45);
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.55, 0.85), new THREE.MeshStandardMaterial({ color: '#161a20', roughness: 0.36, metalness: 0.65 }));
  rackFrame.position.set(9.2, 1.275, -8.4);
  rackFrame.castShadow = true;
  group.add(rackFrame);
  const rackGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.34), showcaseGlassMat);
  rackGlass.position.set(9.2, 1.28, -7.95);
  group.add(rackGlass);
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 0.04), darkMetalMat);
    blade.position.set(9.2, 0.72 + i * 0.3, -7.99);
    group.add(blade);
    const u = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.03, 0.02), new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? '#38bdf8' : '#22c55e',
      emissive: i % 2 === 0 ? '#0284c7' : '#16a34a',
      emissiveIntensity: 1.65,
    }));
    u.position.set(9.2, 0.75 + i * 0.3, -7.965);
    group.add(u);
  }

  // --- 5. ACCESSORIES BAR & MINI ISLAND (East) ---
  makeFlutedCounter(9.0, -0.5, 1.5, 8.2, 0.94, { flutesFront: true, flutesBack: true, flutesSides: true });
  makeFlutedCounter(7.1, 1.2, 1.2, 1.2, 0.94, { flutesFront: true, flutesBack: true, flutesSides: true });

  // --- 6. PRINTERS & OFFICE BENCH (South-East) ---
  makeFlutedCounter(6.7, 6.0, 4.9, 2.75, 0.92, { flutesFront: true, flutesBack: true, flutesSides: true });
  for (let i = 0; i < 3; i++) {
    const ream = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.09, 0.3),
      new THREE.MeshStandardMaterial({ color: i === 2 ? '#e3e8ef' : '#f7f8fa', roughness: 0.85 })
    );
    ream.position.set(4.85, 0.965 + i * 0.092, 6.6);
    ream.rotation.y = (i - 1) * 0.08;
    group.add(ream);
  }

  // --- 7. REAL CENTER CASHIER DESK (live POS monitor, keyboard, receipt printer, side white printer, wheeled chair!) ---
  makeFlutedCounter(0.5, -7.7, 2.05, 0.92, 0.86, { flutesFront: true, flutesSides: true });

  const posMon = new THREE.Group();
  posMon.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.2), darkMetalMat));
  const posNeck = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.24, 0.045), darkMetalMat);
  posNeck.position.set(0, 0.12, -0.04);
  const posPanel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.43, 0.036), darkMetalMat);
  posPanel.position.set(0, 0.36, 0);
  // Live lit POS screen facing viewer inside desk!
  const posScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.65, 0.38),
    new THREE.MeshStandardMaterial({
      map: posScreenTex,
      emissiveMap: posScreenTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.65,
      roughness: 0.22,
    })
  );
  posScreen.position.set(0, 0.36, -0.02);
  posScreen.rotation.y = Math.PI;
  posMon.add(posNeck, posPanel, posScreen);
  posMon.position.set(0.78, 0.87, -7.52);
  posMon.rotation.y = -0.22;
  group.add(posMon);

  // Keyboard & mouse on cashier desk
  const kbd = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.16), darkMetalMat);
  kbd.position.set(0.28, 0.87, -7.76);
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), darkMetalMat);
  mouse.scale.set(0.85, 0.55, 1.35);
  mouse.position.set(0.6, 0.872, -7.78);
  group.add(kbd, mouse);

  // Small black thermal receipt printer with protruding white paper lip
  const posPrinter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), darkMetalMat);
  posPrinter.position.set(-0.22, 0.93, -7.65);
  const receiptLip = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.1), cabinetWhiteMat);
  receiptLip.position.set(-0.22, 1.02, -7.65);
  receiptLip.rotation.x = -0.25;
  group.add(posPrinter, receiptLip);

  // Compact white HP printer tucked on floor beside the cashier desk (exact detail from photo-1..photo-4!)
  const sidePrt = new THREE.Group();
  const spBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.38), cabinetWhiteMat);
  spBody.position.y = 0.15;
  spBody.castShadow = true;
  const spSlot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.04), darkMetalMat);
  spSlot.position.set(0, 0.18, 0.185);
  sidePrt.add(spBody, spSlot);
  sidePrt.position.set(1.25, 0, -9.2);
  group.add(sidePrt);

  // Realistic ergonomic mesh office chair with rounded cushions, silver spine & 5-star caster wheels
  const chair = new THREE.Group();
  addCircleAO(0.18, -8.68, 0.56, 0.36);
  const meshMat = new THREE.MeshStandardMaterial({ color: '#1b2027', roughness: 0.78, metalness: 0.1 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: '#181c22', roughness: 0.86, metalness: 0.05 });

  // Rounded upholstered seat cushion
  const cSeat = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.44, 6, 16), cushionMat);
  cSeat.rotation.z = Math.PI / 2;
  cSeat.scale.set(1.0, 1.0, 5.4);
  cSeat.position.set(0, 0.485, 0.02);
  cSeat.castShadow = true;
  cSeat.receiveShadow = true;

  // Slightly contoured rounded mesh backrest
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.62, 0.048), meshMat);
  cBack.position.set(0, 0.85, -0.24);
  cBack.rotation.x = -0.1;
  cBack.castShadow = true;
  // Side frame rails flanking mesh back
  for (const sx of [-0.245, 0.245]) {
    const rail = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.58, 6, 12), darkMetalMat);
    rail.position.set(sx, 0.85, -0.24);
    rail.rotation.x = -0.1;
    chair.add(rail);
  }
  const topRail = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.48, 6, 12), darkMetalMat);
  topRail.rotation.z = Math.PI / 2;
  topRail.position.set(0, 1.155, -0.27);
  // Subtle ergonomic lumbar pad + chrome spine
  const cSpine = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.56, 0.036), chromeMat);
  cSpine.position.set(0, 0.77, -0.275);
  cSpine.rotation.x = -0.1;
  const cLumbar = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.34, 6, 12), darkMetalMat);
  cLumbar.rotation.z = Math.PI / 2;
  cLumbar.position.set(0, 0.72, -0.258);
  // Rounded padded headrest behind neck
  const cHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.22, 6, 14), cushionMat);
  cHead.rotation.z = Math.PI / 2;
  cHead.scale.set(1.0, 1.0, 0.68);
  cHead.position.set(0, 1.275, -0.295);
  const hPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.026), chromeMat);
  hPost.position.set(0, 1.2, -0.285);
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.38, 16), chromeMat);
  cStem.position.y = 0.28;
  // Rounded T-armrests
  for (const sx of [-0.29, 0.29]) {
    const aPost = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.048), darkMetalMat);
    aPost.position.set(sx, 0.585, -0.01);
    const aPad = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.22, 6, 12), cushionMat);
    aPad.rotation.x = Math.PI / 2;
    aPad.scale.set(1.15, 1, 0.58);
    aPad.position.set(sx, 0.695, 0.04);
    chair.add(aPost, aPad);
  }
  // 5-star chrome/matte base with twin caster wheels
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.042), darkMetalMat);
    arm.position.set(Math.cos(a) * 0.16, 0.09, Math.sin(a) * 0.16);
    arm.rotation.y = -a;
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.026, 14), darkMetalMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.cos(a) * 0.3, 0.032, Math.sin(a) * 0.3);
    chair.add(arm, wheel);
  }
  chair.add(cSeat, cBack, topRail, cSpine, cLumbar, cHead, hPost, cStem);
  const boss = buildShopBoss();
  chair.add(boss.group);
  chair.position.set(0.18, 0, -8.68);
  chair.rotation.y = 0.18;
  group.add(chair);

  // Glossy light-cyan plastic step stool beside cashier desk (photo-1..photo-4)
  const stoolMat = new THREE.MeshPhysicalMaterial({ color: '#58c7da', roughness: 0.28, clearcoat: 0.45 });
  const stepStool = new THREE.Group();
  const stTop = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.042, 0.25), stoolMat);
  stTop.position.y = 0.38;
  stepStool.add(stTop);
  for (const sx of [-0.12, 0.12]) {
    for (const sz of [-0.09, 0.09]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.38, 0.044), stoolMat);
      leg.position.set(sx, 0.19, sz);
      stepStool.add(leg);
    }
  }
  stepStool.position.set(1.22, 0, -8.65);
  group.add(stepStool);

  // --- PHOTOREALISTIC ARCHITECTURAL FIDDLE-LEAF FIG PLANTS (individual sculpted glossy leaves!) ---
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.11, 0.06, 0.17, 0.22, 0.12, 0.36);
  leafShape.bezierCurveTo(0.07, 0.44, 0.02, 0.48, 0, 0.5);
  leafShape.bezierCurveTo(-0.02, 0.48, -0.07, 0.44, -0.12, 0.36);
  leafShape.bezierCurveTo(-0.17, 0.22, -0.11, 0.06, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
  // Give each leaf a gentle organic droop/curl
  const lPos = leafGeo.attributes.position;
  for (let i = 0; i < lPos.count; i++) {
    const lx = lPos.getX(i);
    const ly = lPos.getY(i);
    lPos.setZ(i, -ly * ly * 0.45 + Math.abs(lx) * 0.16);
  }
  leafGeo.computeVertexNormals();

  const leafMats = [
    new THREE.MeshStandardMaterial({ color: '#2b5e39', roughness: 0.36, metalness: 0.04, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: '#387043', roughness: 0.38, metalness: 0.04, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: '#244d30', roughness: 0.4, metalness: 0.03, side: THREE.DoubleSide }),
  ];

  const makeRealisticPlant = (x, z, scale = 1, seedVal = 17) => {
    let s = seedVal;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    const p = new THREE.Group();
    addCircleAO(x, z, 0.68 * scale, 0.46);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.31, 0.72, 32),
      new THREE.MeshPhysicalMaterial({ color: '#e8e5df', roughness: 0.42, clearcoat: 0.25 })
    );
    pot.position.y = 0.36;
    pot.castShadow = true;
    pot.receiveShadow = true;
    p.add(pot);

    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.395, 0.02, 12, 36), mirrorGoldMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.72;
    p.add(potRim);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.365, 0.365, 0.05, 24),
      new THREE.MeshStandardMaterial({ color: '#3a2c20', roughness: 0.96 })
    );
    soil.position.y = 0.7;
    p.add(soil);

    const stemMat = new THREE.MeshStandardMaterial({ color: '#5a4230', roughness: 0.85 });
    const branches = [
      { ang: 0.2, tilt: 0.14, h: 1.45, baseR: 0.036 },
      { ang: 2.3, tilt: 0.22, h: 1.18, baseR: 0.028 },
      { ang: 4.3, tilt: 0.18, h: 1.05, baseR: 0.026 },
    ];
    branches.forEach((b) => {
      const br = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, b.baseR, b.h, 8), stemMat);
      trunk.position.y = b.h / 2;
      trunk.castShadow = true;
      br.add(trunk);

      // Attach lush sculpted broad leaf blades spiraling up each stem
      const leafCount = 13;
      for (let i = 0; i < leafCount; i++) {
        const frac = 0.38 + (i / leafCount) * 0.62;
        const leaf = new THREE.Mesh(leafGeo, leafMats[i % leafMats.length]);
        const yaw = i * 2.39996 + rand() * 0.35; // Golden-angle phyllotaxis!
        const pitch = 0.55 + (1 - frac) * 0.58 + (rand() - 0.5) * 0.18;
        const lScale = (0.72 + (1 - Math.abs(frac - 0.7) * 1.1) * 0.52) * (0.88 + rand() * 0.24);
        leaf.position.set(Math.cos(yaw) * 0.03, b.h * frac, Math.sin(yaw) * 0.03);
        leaf.rotation.set(pitch, yaw, (rand() - 0.5) * 0.25, 'YXZ');
        leaf.scale.setScalar(lScale);
        br.add(leaf);
      }

      br.position.y = 0.68;
      br.rotation.y = b.ang;
      br.rotation.z = b.tilt;
      p.add(br);
    });

    p.position.set(x, 0, z);
    p.scale.setScalar(scale);
    group.add(p);
  };

  makeRealisticPlant(-10.5, -8.8, 1.12, 101);
  makeRealisticPlant(-10.7, 7.6, 1.05, 203);
  makeRealisticPlant(10.5, -8.4, 0.96, 307);

  // Subtle floating dust / light motes
  const moteCount = 80;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 23;
    motePos[i * 3 + 1] = 0.8 + Math.random() * 5.0;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 18;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: '#eef4f8', size: 0.04, transparent: true, opacity: 0.26 })
  );
  group.add(motes);

  // --- BALANCED ARCHITECTURAL LIGHTING (richer contrast so marble & white walls never wash out!) ---
  const hemi = new THREE.HemisphereLight('#f2f6fb', '#a9b3ba', 0.78);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight('#fff6e5', 1.48);
  sunKey.position.set(-14, 11.5, 9);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.camera.left = -16;
  sunKey.shadow.camera.right = 16;
  sunKey.shadow.camera.top = 14;
  sunKey.shadow.camera.bottom = -14;
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 42;
  sunKey.shadow.bias = -0.0004;
  sunKey.shadow.normalBias = 0.02;
  scene.add(sunKey);

  const fillLight = new THREE.DirectionalLight('#cfe2fa', 0.58);
  fillLight.position.set(14, 8.5, 8);
  scene.add(fillLight);

  const heroSpot = new THREE.SpotLight('#fffaf0', 30, 16, Math.PI / 4.2, 0.55, 1.35);
  heroSpot.position.set(0, 5.4, 1.3);
  heroSpot.target.position.set(0, 1.1, 0.2);
  heroSpot.castShadow = true;
  scene.add(heroSpot, heroSpot.target);

  const deskSpot = new THREE.PointLight('#fff1d6', 7.5, 12, 1.6);
  deskSpot.position.set(-3.8, 3.8, -6.2);
  scene.add(deskSpot);

  const netSpot = new THREE.PointLight('#d6ecff', 7.5, 12, 1.6);
  netSpot.position.set(5.2, 3.8, -6.2);
  scene.add(netSpot);

  const accSpot = new THREE.PointLight('#fff3dc', 8.5, 13, 1.5);
  accSpot.position.set(8.6, 3.5, -0.5);
  scene.add(accSpot);

  const prtSpot = new THREE.PointLight('#fff4e3', 7.2, 12, 1.5);
  prtSpot.position.set(6.7, 3.4, 5.8);
  scene.add(prtSpot);

  scene.add(group);

  const applyLightingPreset = (preset) => {
    if (preset === 'evening') {
      scene.background = new THREE.Color('#121820');
      scene.fog = new THREE.Fog('#121820', 22, 46);
      hemi.intensity = 0.24;
      sunKey.intensity = 0.26;
      sunKey.color.set('#9ab8e4');
      fillLight.intensity = 0.18;
      heroSpot.intensity = 52;
      deskSpot.intensity = 15;
      netSpot.intensity = 16;
      accSpot.intensity = 17;
      prtSpot.intensity = 14;
      neonRedGlow.intensity = 14;
      neonCyanGlow.intensity = 9;
      neonWashRed.material.opacity = 0.92;
      neonWashCyan.material.opacity = 0.85;
      warmLedMat.emissiveIntensity = 3.0;
      warmLedTapeH.emissiveIntensity = 3.0;
      warmLedTapeV.emissiveIntensity = 2.8;
      ceilingLedMat.emissiveIntensity = 1.4;
      haloDiscMat.opacity = 0.35;
      motes.material.opacity = 0.52;
    } else if (preset === 'studio') {
      scene.background = new THREE.Color('#eceff2');
      scene.fog = new THREE.Fog('#eceff2', 26, 54);
      hemi.intensity = 1.15;
      sunKey.intensity = 1.38;
      sunKey.color.set('#ffffff');
      fillLight.intensity = 0.95;
      heroSpot.intensity = 24;
      deskSpot.intensity = 6;
      netSpot.intensity = 6;
      accSpot.intensity = 6.5;
      prtSpot.intensity = 6;
      neonRedGlow.intensity = 4.4;
      neonCyanGlow.intensity = 2.8;
      neonWashRed.material.opacity = 0.36;
      neonWashCyan.material.opacity = 0.34;
      warmLedMat.emissiveIntensity = 1.35;
      warmLedTapeH.emissiveIntensity = 1.4;
      warmLedTapeV.emissiveIntensity = 1.35;
      ceilingLedMat.emissiveIntensity = 2.1;
      haloDiscMat.opacity = 0.45;
      motes.material.opacity = 0.12;
    } else {
      // Daylight (crisp bright Bahir Dar shop with rich architectural contrast)
      scene.background = new THREE.Color('#dde2e7');
      scene.fog = new THREE.Fog('#dde2e7', 26, 54);
      hemi.intensity = 0.78;
      sunKey.intensity = 1.48;
      sunKey.color.set('#fff6e5');
      fillLight.intensity = 0.58;
      heroSpot.intensity = 30;
      deskSpot.intensity = 7.5;
      netSpot.intensity = 7.5;
      accSpot.intensity = 8.5;
      prtSpot.intensity = 7.2;
      neonRedGlow.intensity = 5.8;
      neonCyanGlow.intensity = 3.8;
      neonWashRed.material.opacity = 0.48;
      neonWashCyan.material.opacity = 0.44;
      warmLedMat.emissiveIntensity = 1.85;
      warmLedTapeH.emissiveIntensity = 1.9;
      warmLedTapeV.emissiveIntensity = 1.75;
      ceilingLedMat.emissiveIntensity = 2.2;
      haloDiscMat.opacity = 0.55;
      motes.material.opacity = 0.26;
    }
    boss.applyLighting?.(preset);
  };

  applyLightingPreset('daylight');

  return { group, motes, cabinetEntries, boss, applyLightingPreset };
}
