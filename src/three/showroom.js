// Architectural 3D Showroom modeled directly after the real Pitory Computer shop in Bahir Dar
// Features: fluted sage-teal & mirror-gold counters, backlit vertical slate-blue slat wall with
// red/cyan neon PITORY COMPUTER sign, brass-trimmed LED-lit glass display cabinets stocked with
// monitors/towers/HP/DELL/Hikvision/TP-Link boxes, marble-veined white porcelain floor tiles,
// central cashier desk with mesh chair & Dell POS monitor, and Bahir Dar palm boulevard exterior.
import * as THREE from 'three';
import {
  createMarbleTileTextures,
  createBrushedMetalTexture,
  createPlasterTexture,
  createSignTexture,
  createNeonPitorySignTexture,
  createShopBoxTexture,
  createBahirDarStreetTexture,
} from './textures.js';

export function buildShowroom(scene) {
  const group = new THREE.Group();
  group.name = 'showroom';

  const marble = createMarbleTileTextures();
  const brushedMetalBump = createBrushedMetalTexture();
  const plasterTex = createPlasterTexture();
  const neonSignTex = createNeonPitorySignTexture();
  const streetTex = createBahirDarStreetTexture();

  // --- AUTHENTIC REAL-SHOP MATERIALS ---
  const floorMat = new THREE.MeshPhysicalMaterial({
    map: marble.map,
    roughnessMap: marble.roughnessMap,
    bumpMap: marble.bumpMap,
    bumpScale: 0.004,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.56,
    clearcoatRoughness: 0.14,
  });

  // Crisp warm off-white plaster walls (matching photo-1..photo-4)
  const wallMat = new THREE.MeshStandardMaterial({
    color: '#f2f0ea',
    map: plasterTex,
    roughness: 0.9,
    metalness: 0.0,
  });

  // Sage-slate / dusty blue-teal solid countertop (signature real-shop color)
  const counterTopMat = new THREE.MeshPhysicalMaterial({
    color: '#7c979c',
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.44,
    clearcoatRoughness: 0.2,
  });

  // Slightly deeper sage-teal for vertical fluted slats on counters
  const flutedMat = new THREE.MeshStandardMaterial({
    color: '#678287',
    roughness: 0.42,
    metalness: 0.08,
  });

  // Muted celadon/olive upper cabinet header fascia (photo-1, photo-5, photo-6, photo-8)
  const headerSageMat = new THREE.MeshStandardMaterial({
    color: '#8f9e8e',
    roughness: 0.36,
    metalness: 0.12,
  });

  // Mirror gold / polished brass trim band (signature real-shop accent)
  const mirrorGoldMat = new THREE.MeshStandardMaterial({
    color: '#e0bc56',
    bumpMap: brushedMetalBump,
    bumpScale: 0.002,
    roughness: 0.15,
    metalness: 0.96,
  });

  // Deep slate-blue vertical slat feature wall behind neon logo (photo-1..photo-4)
  const slatBlueMat = new THREE.MeshStandardMaterial({
    color: '#435162',
    roughness: 0.52,
    metalness: 0.14,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#20262e',
    bumpMap: brushedMetalBump,
    bumpScale: 0.005,
    roughness: 0.42,
    metalness: 0.55,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#dde2e8',
    roughness: 0.16,
    metalness: 0.94,
  });

  const cabinetWhiteMat = new THREE.MeshStandardMaterial({
    color: '#f4f3ef',
    roughness: 0.5,
    metalness: 0.02,
  });

  // Warm golden-white LED strip lights inside glass cabinets
  const warmLedMat = new THREE.MeshStandardMaterial({
    color: '#fff8e1',
    emissive: '#ffd27a',
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });

  // Cool bright ceiling recessed LED downlight disc
  const ceilingLedMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#eef6ff',
    emissiveIntensity: 2.1,
    roughness: 0.15,
  });

  // Sliding tempered glass for showcase cabinets & entrance doors
  const showcaseGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#e4f0f5',
    transparent: true,
    opacity: 0.15,
    roughness: 0.06,
    metalness: 0.12,
  });

  // Retail box textures for authentic cabinet stock
  const hpBrownTex = createShopBoxTexture('hp', 'LAPTOP · MONITOR', { bg: '#c09c6e', fg: '#1e1b18', accent: '#2b241c', badge: 'ORIGINAL' });
  const dellBrownTex = createShopBoxTexture('DELL', 'OPTIPLEX · MONITOR', { bg: '#b48f63', fg: '#1a1a1a', accent: '#1e3a5f', badge: 'BUSINESS' });
  const hikTex = createShopBoxTexture('HIKVISION', 'CCTV · DS-7100 NVR', { bg: '#f4f3f0', fg: '#1f2328', accent: '#c92a2a', badge: 'HD SECURITY' });
  const tplinkTex = createShopBoxTexture('TP-LINK', 'Wi-Fi Router AC1200', { bg: '#e8f7fb', fg: '#0c5268', accent: '#14a3c7', badge: 'DUAL BAND' });
  const tonerTex = createShopBoxTexture('80A', 'LaserJet Toner', { bg: '#d8dbe0', fg: '#1d2229', accent: '#364152', badge: 'HP PRO' });
  const toolsTex = createShopBoxTexture('52 PCS', 'SOCKET TOOLS', { bg: '#2c5e38', fg: '#f6d84a', accent: '#1a3822', badge: 'PRO KIT' });

  const makeBoxMat = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });

  // --- FLOOR (Glossy white marble porcelain tiles) ---
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 24), floorMat);
  floor.position.set(0, -0.1, -0.5);
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle mirror-gold toe-kick / floor baseboards grounding perimeter walls
  const northBaseboard = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.12, 0.1), mirrorGoldMat);
  northBaseboard.position.set(0, 0.06, -9.96);
  group.add(northBaseboard);
  const eastBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 22), mirrorGoldMat);
  eastBaseboard.position.set(11.96, 0.06, 0.4);
  group.add(eastBaseboard);
  const westBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 22), mirrorGoldMat);
  westBaseboard.position.set(-11.96, 0.06, 0.4);
  group.add(westBaseboard);

  // Decorative mirror-gold floor ring framing the center hero plinth
  const ringInlay = new THREE.Mesh(new THREE.RingGeometry(2.75, 2.84, 64), mirrorGoldMat);
  ringInlay.rotation.x = -Math.PI / 2;
  ringInlay.position.set(0, 0.005, 0.2);
  ringInlay.receiveShadow = true;
  group.add(ringInlay);

  // --- BACK NORTH WALL (White plaster flanking iconic vertical slate-blue slat panel) ---
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(30, 7.3, 0.4), wallMat);
  northWall.position.set(0, 3.65, -10.2);
  northWall.receiveShadow = true;
  group.add(northWall);

  // Center slate-blue vertical fluted slat wall (exact focal feature from photo-1..photo-4)
  const slatBacking = new THREE.Mesh(new THREE.BoxGeometry(5.1, 6.8, 0.12), new THREE.MeshStandardMaterial({ color: '#2b3542', roughness: 0.72 }));
  slatBacking.position.set(0.35, 3.4, -9.95);
  group.add(slatBacking);

  for (let x = -2.1; x <= 2.8; x += 0.18) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 6.8, 0.14), slatBlueMat);
    slat.position.set(x, 3.4, -9.85);
    slat.castShadow = true;
    slat.receiveShadow = true;
    group.add(slat);
  }
  // Thin gold vertical side trims framing the center feature wall
  for (const fx of [-2.22, 2.92]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 6.8, 0.16), mirrorGoldMat);
    trim.position.set(fx, 3.4, -9.86);
    group.add(trim);
  }

  // --- AUTHENTIC RED & CYAN NEON PITORY COMPUTER WALL SIGN (floats right on slats) ---
  const neonPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 1.65),
    new THREE.MeshBasicMaterial({
      map: neonSignTex,
      transparent: true,
      alphaTest: 0.02,
      toneMapped: false,
    })
  );
  neonPlane.position.set(0.35, 3.95, -9.71);
  group.add(neonPlane);

  // Subtle ambient red/cyan neon glow lights washing across the slate-blue slats
  const neonRedGlow = new THREE.PointLight('#ff3b30', 5.2, 6.5, 1.7);
  neonRedGlow.position.set(0.35, 3.95, -8.8);
  group.add(neonRedGlow);
  const neonCyanGlow = new THREE.PointLight('#38e8ff', 3.4, 5.2, 1.8);
  neonCyanGlow.position.set(0.35, 4.35, -8.9);
  group.add(neonCyanGlow);

  // White ceiling security dome camera (spotted top-right of back wall in photo-1..photo-4)
  const cctvGroup = new THREE.Group();
  const cctvBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 20), cabinetWhiteMat);
  const cctvDome = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#1a2029', roughness: 0.1, metalness: 0.35 }));
  cctvDome.rotation.x = Math.PI;
  cctvDome.position.y = -0.02;
  cctvGroup.add(cctvBase, cctvDome);
  cctvGroup.position.set(3.4, 6.65, -9.45);
  group.add(cctvGroup);

  // North-East technical dark slate backing inset behind Networking zone
  const netWallPanel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.8, 0.12), darkMetalMat);
  netWallPanel.position.set(6.4, 2.55, -9.94);
  netWallPanel.receiveShadow = true;
  group.add(netWallPanel);
  const netTrimTop = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.06, 0.16), mirrorGoldMat);
  netTrimTop.position.set(6.4, 4.98, -9.92);
  group.add(netTrimTop);

  // Upper sage-olive fascia panels along north wing walls (matching real shop cabinets)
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

  // Zone signage helper (sleek dark slate & mirror-gold accent plaques)
  const makeZoneSign = (text, sub, pos, rotY = 0, w = 2.65) => {
    const tex = createSignTexture(text, sub, {
      bg: '#2c3643', fg: '#fbf9f4', accent: '#f0cf72', w: 768, h: 192, fontSize: 64,
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.62, 0.08), mirrorGoldMat);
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
    face.position.z = 0.045;
    frame.add(face);
    group.add(frame);
  };

  makeZoneSign('LAPTOPS', 'ላፕቶፖች', [-11.52, 5.2, -3.5], Math.PI / 2, 2.75);
  makeZoneSign('DESKTOPS', 'ዴስክቶፖች', [-5.3, 3.25, -9.82], 0, 2.65);
  makeZoneSign('NETWORKING', 'ኔትወርክ', [6.3, 3.25, -9.82], 0, 2.8);
  makeZoneSign('ACCESSORIES', 'አክሰሰሪዎች', [11.52, 5.2, -0.5], -Math.PI / 2, 2.95);
  makeZoneSign('PRINTERS', 'ፕሪንተሮች', [7.2, 2.85, 5.2], -Math.PI / 2, 2.2);

  // --- HELPER: REAL SHOP BRASS-TRIMMED ILLUMINATED GLASS DISPLAY CABINET (photo-5..photo-10) ---
  const buildDisplayCabinet = (x, z, len, rotY = 0, bays = 3, stockVariant = 'right') => {
    const cab = new THREE.Group();
    const depth = 0.72;
    const totalH = 5.45;
    const baseH = 0.88;
    const headerH = 0.92;
    const vitrineH = totalH - baseH - headerH; // 3.65m glass showcase height
    const bayW = len / bays;

    // Lower sage-teal drawer base cabinet with silver handles & gold top trim
    const base = new THREE.Mesh(new THREE.BoxGeometry(len, baseH, depth), flutedMat);
    base.position.set(0, baseH / 2, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    cab.add(base);

    const baseGoldTop = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.05, depth + 0.04), mirrorGoldMat);
    baseGoldTop.position.set(0, baseH + 0.025, 0);
    cab.add(baseGoldTop);
    const baseGoldFoot = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.06, depth + 0.04), mirrorGoldMat);
    baseGoldFoot.position.set(0, 0.03, 0);
    cab.add(baseGoldFoot);

    for (let i = 0; i < bays; i++) {
      const bx = -len / 2 + bayW * (i + 0.5);
      // Drawer seam & silver handle
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.04), chromeMat);
      handle.position.set(bx, baseH - 0.24, depth / 2 + 0.02);
      cab.add(handle);
    }

    // Back white melamine wall of cabinet
    const back = new THREE.Mesh(new THREE.BoxGeometry(len, vitrineH + 0.1, 0.06), cabinetWhiteMat);
    back.position.set(0, baseH + vitrineH / 2, -depth / 2 + 0.03);
    back.receiveShadow = true;
    cab.add(back);

    // Side panels
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, vitrineH + 0.1, depth), cabinetWhiteMat);
      side.position.set(sx * (len / 2 - 0.03), baseH + vitrineH / 2, 0);
      cab.add(side);
    }

    // Sage-olive upper header valance with mirror-gold border frame
    const header = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, headerH, depth + 0.04), headerSageMat);
    header.position.set(0, baseH + vitrineH + headerH / 2, 0.01);
    header.castShadow = true;
    cab.add(header);
    const hBotGold = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.055, depth + 0.06), mirrorGoldMat);
    hBotGold.position.set(0, baseH + vitrineH + 0.025, 0.01);
    cab.add(hBotGold);
    const hTopGold = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.05, depth + 0.06), mirrorGoldMat);
    hTopGold.position.set(0, baseH + vitrineH + headerH - 0.025, 0.01);
    cab.add(hTopGold);

    // Vertical mirror-gold bay dividers + warm vertical LED strips + internal shelves + retail items
    const shelfYs = [baseH + vitrineH * 0.34, baseH + vitrineH * 0.67];
    const monitorScreenMat = new THREE.MeshStandardMaterial({ color: '#1b2028', roughness: 0.18, metalness: 0.35 });

    const addMonitor = (mx, my, mz) => {
      const mon = new THREE.Group();
      const baseM = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.2), darkMetalMat);
      const neckM = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.05), darkMetalMat);
      neckM.position.set(0, 0.13, -0.04);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.56, 0.04), darkMetalMat);
      panel.position.set(0, 0.44, 0);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.5), monitorScreenMat);
      scr.position.set(0, 0.44, 0.022);
      mon.add(baseM, neckM, panel, scr);
      mon.position.set(mx, my, mz);
      cab.add(mon);
    };

    const addTower = (tx, ty, tz) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.68, 0.42), darkMetalMat);
      t.position.set(tx, ty + 0.34, tz);
      cab.add(t);
    };

    const addBox = (bx, by, bz, bw, bh, bd, tex) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), makeBoxMat(tex));
      b.position.set(bx, by + bh / 2, bz);
      b.castShadow = true;
      cab.add(b);
    };

    for (let i = 0; i <= bays; i++) {
      const vx = -len / 2 + i * bayW;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, vitrineH, 0.07), mirrorGoldMat);
      post.position.set(vx, baseH + vitrineH / 2, depth / 2 - 0.01);
      cab.add(post);

      if (i < bays) {
        const cx = vx + bayW / 2;
        // Upper header divider gold seam
        const hSeam = new THREE.Mesh(new THREE.BoxGeometry(0.04, headerH, 0.05), mirrorGoldMat);
        hSeam.position.set(vx, baseH + vitrineH + headerH / 2, depth / 2 + 0.02);
        cab.add(hSeam);

        // Warm perimeter LED strips inside each bay
        const ledTop = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.14, 0.03, 0.04), warmLedMat);
        ledTop.position.set(cx, baseH + vitrineH - 0.03, depth / 2 - 0.12);
        cab.add(ledTop);
        const ledLeft = new THREE.Mesh(new THREE.BoxGeometry(0.028, vitrineH - 0.08, 0.028), warmLedMat);
        ledLeft.position.set(vx + 0.08, baseH + vitrineH / 2, -depth / 2 + 0.09);
        cab.add(ledLeft);
        const ledRight = ledLeft.clone();
        ledRight.position.x = vx + bayW - 0.08;
        cab.add(ledRight);

        // Shelves with mirror-gold front edge trim
        shelfYs.forEach((sy) => {
          const sh = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.06, 0.045, depth - 0.08), cabinetWhiteMat);
          sh.position.set(cx, sy, 0);
          sh.receiveShadow = true;
          cab.add(sh);
          const shTrim = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.04, 0.052, 0.035), mirrorGoldMat);
          shTrim.position.set(cx, sy, depth / 2 - 0.04);
          cab.add(shTrim);
        });

        // Sliding glass doors & tiny dark lock clips
        const door = new THREE.Mesh(new THREE.PlaneGeometry(bayW - 0.08, vitrineH - 0.06), showcaseGlassMat);
        door.position.set(cx, baseH + vitrineH / 2, depth / 2 - 0.01);
        cab.add(door);
        const clip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.03), darkMetalMat);
        clip.position.set(cx - 0.25, baseH + 0.06, depth / 2 + 0.005);
        cab.add(clip);

        // Authentic stocked merchandise matching real Bahir Dar shop photos!
        if (stockVariant === 'right') {
          if (i === 0) {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06);
            addBox(cx, shelfYs[0] + 0.022, -0.04, 1.15, 0.56, 0.34, hpBrownTex);
            addBox(cx - 0.28, baseH + 0.045, -0.04, 0.72, 0.38, 0.42, tonerTex);
            // White compact printer box on lower shelf
            const prt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.38), cabinetWhiteMat);
            prt.position.set(cx + 0.48, baseH + 0.22, -0.04);
            cab.add(prt);
          } else if (i === 1) {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06);
            addTower(cx - 0.38, shelfYs[0] + 0.022, -0.02);
            addBox(cx + 0.34, shelfYs[0] + 0.022, -0.02, 0.62, 0.4, 0.3, hikTex);
            addBox(cx - 0.35, baseH + 0.045, 0, 0.78, 0.36, 0.26, tplinkTex);
            addBox(cx + 0.46, baseH + 0.045, 0, 0.56, 0.42, 0.28, toolsTex);
          } else {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06);
            addMonitor(cx, shelfYs[0] + 0.022, -0.06);
            addMonitor(cx + 0.16, baseH + 0.045, -0.06);
            addBox(cx - 0.55, baseH + 0.045, 0.02, 0.42, 0.36, 0.24, tplinkTex);
          }
        } else {
          // Left wall cabinet (matching photo-5 & photo-9: monitors, towers, Hikvision NVR, TP-Link, socket tools, 80A toner)
          if (i === 0) {
            addMonitor(cx, shelfYs[1] + 0.022, -0.06);
            addTower(cx, shelfYs[0] + 0.022, -0.04);
            addTower(cx, baseH + 0.045, -0.04);
          } else if (i === 1) {
            addBox(cx, shelfYs[1] + 0.022, -0.04, 1.18, 0.48, 0.32, hikTex);
            addBox(cx - 0.22, shelfYs[0] + 0.022, -0.02, 0.72, 0.48, 0.28, tplinkTex);
            addBox(cx + 0.42, shelfYs[0] + 0.022, 0, 0.44, 0.42, 0.24, hikTex);
            addBox(cx, baseH + 0.045, -0.04, 0.85, 0.42, 0.3, dellBrownTex);
          } else {
            addBox(cx - 0.2, shelfYs[1] + 0.022, -0.04, 0.92, 0.56, 0.3, toolsTex);
            addBox(cx + 0.48, shelfYs[1] + 0.022, -0.02, 0.36, 0.5, 0.26, tonerTex);
            addMonitor(cx, shelfYs[0] + 0.022, -0.06);
            addBox(cx, baseH + 0.045, -0.02, 0.92, 0.46, 0.3, tplinkTex);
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

  // --- WEST WALL (Illuminated Display Cabinet + Open Bahir Dar Palm Boulevard Window) ---
  const westRearWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.3, 11.4), wallMat);
  westRearWall.position.set(-12.2, 3.65, -4.5);
  westRearWall.receiveShadow = true;
  group.add(westRearWall);
  buildDisplayCabinet(-11.55, -3.5, 8.8, Math.PI / 2, 3, 'left');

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

  // Bahir Dar palm-tree boulevard visible outside the storefront windows
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 12),
    new THREE.MeshBasicMaterial({ map: streetTex, side: THREE.DoubleSide })
  );
  skyPanel.rotation.y = Math.PI / 2;
  skyPanel.position.set(-16.2, 3.6, 4.0);
  group.add(skyPanel);

  // --- TALL NARROW GOLD-TRIMMED CORNER STOCK RACKS (photo-1, photo-5, photo-7) ---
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
  };
  buildCornerBoxRack(-11.4, 2.3, Math.PI / 2);
  buildCornerBoxRack(11.4, 6.2, -Math.PI / 2);

  // --- FRAMELESS GLASS STOREFRONT ENTRANCE DOORS (stainless pull handles at front corners) ---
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

  // --- CLEAN WHITE CEILING WITH RECESSED CIRCULAR LED DOWNLIGHTS (photo-1..photo-4) ---
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 24),
    new THREE.MeshStandardMaterial({ color: '#f5f4f0', roughness: 0.92, side: THREE.FrontSide })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 7.15, -0.5);
  group.add(ceiling);

  const downlightCoords = [
    [-7.6, -4.5], [-7.6, 1.0], [-7.6, 6.2],
    [0, -7.2], [0, -1.6], [0, 4.2],
    [7.6, -4.5], [7.6, 1.0], [7.6, 6.2],
  ];
  downlightCoords.forEach(([lx, lz]) => {
    const rim = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.27, 28), cabinetWhiteMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(lx, 7.13, lz);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.19, 28), ceilingLedMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(lx, 7.12, lz);
    group.add(rim, bulb);
  });

  // Subtle circular gold halo pendant framing the center Hero Rotunda
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.055, 16, 64), mirrorGoldMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 5.1, 0.2);
  group.add(halo);
  const haloGlow = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.036, 12, 64), warmLedMat);
  haloGlow.rotation.x = Math.PI / 2;
  haloGlow.position.set(0, 5.04, 0.2);
  group.add(haloGlow);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.05, 8), darkMetalMat);
    wire.position.set(Math.cos(a) * 2.15, 6.1, 0.2 + Math.sin(a) * 2.15);
    group.add(wire);
  }

  // --- HELPER: SIGNATURE FLUTED SAGE-TEAL & MIRROR-GOLD COUNTER (matches real shop photo-1..photo-5) ---
  const makeFlutedCounter = (x, z, w, d, h = 0.94, { flutesFront = true, flutesBack = false, flutesSides = false } = {}) => {
    const t = new THREE.Group();

    // Toe-kick mirror-gold base band
    const kick = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.14, d - 0.02), mirrorGoldMat);
    kick.position.y = 0.07;
    t.add(kick);

    // Core sage-teal body
    const bodyH = h - 0.34;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, bodyH, d - 0.08), flutedMat);
    body.position.y = 0.14 + bodyH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    t.add(body);

    // Vertical half-round fluted ribs along front/back/side faces
    const ribGeo = new THREE.CylinderGeometry(0.042, 0.042, bodyH, 10);
    const addRibsAlongX = (rz) => {
      const span = w - 0.18;
      const step = 0.135;
      const count = Math.max(2, Math.floor(span / step));
      for (let i = 0; i <= count; i++) {
        const rx = -span / 2 + (i / count) * span;
        const rib = new THREE.Mesh(ribGeo, counterTopMat);
        rib.position.set(rx, 0.14 + bodyH / 2, rz);
        t.add(rib);
      }
    };
    const addRibsAlongZ = (rx) => {
      const span = d - 0.18;
      const step = 0.135;
      const count = Math.max(2, Math.floor(span / step));
      for (let i = 0; i <= count; i++) {
        const rz = -span / 2 + (i / count) * span;
        const rib = new THREE.Mesh(ribGeo, counterTopMat);
        rib.position.set(rx, 0.14 + bodyH / 2, rz);
        t.add(rib);
      }
    };
    if (flutesFront) addRibsAlongX(d / 2 - 0.04);
    if (flutesBack) addRibsAlongX(-d / 2 + 0.04);
    if (flutesSides) {
      addRibsAlongZ(w / 2 - 0.04);
      addRibsAlongZ(-w / 2 + 0.04);
    }

    // Iconic wide mirror-gold fascia collar band right under the countertop!
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, 0.13, d - 0.03), mirrorGoldMat);
    goldBand.position.y = h - 0.145;
    t.add(goldBand);

    // Glossy sage-slate countertop slab (exact surface height = h)
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), counterTopMat);
    top.position.y = h - 0.04;
    top.castShadow = true;
    top.receiveShadow = true;
    t.add(top);

    // Subtle cable grommet puck on tabletop
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.008, 20), darkMetalMat);
    puck.position.set(0, h + 0.004, 0);
    t.add(puck);

    t.position.set(x, 0, z);
    group.add(t);
    return t;
  };

  // --- 1. CENTER HERO ROTUNDA PLINTH (styled as fluted sage-teal & mirror-gold cylinder, top = 1.24) ---
  const rotBase = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.66, 0.14, 48), mirrorGoldMat);
  rotBase.position.set(0, 0.07, 0.2);
  rotBase.receiveShadow = true;
  group.add(rotBase);

  const rotCore = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.44, 0.88, 48), flutedMat);
  rotCore.position.set(0, 0.58, 0.2);
  rotCore.castShadow = true;
  rotCore.receiveShadow = true;
  group.add(rotCore);

  // Vertical fluted ribs wrapping the hero centerpiece cylinder
  const rotRibGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.88, 10);
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const rib = new THREE.Mesh(rotRibGeo, counterTopMat);
    rib.position.set(Math.cos(a) * 1.43, 0.58, 0.2 + Math.sin(a) * 1.43);
    group.add(rib);
  }

  const rotGoldCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.48, 0.13, 48), mirrorGoldMat);
  rotGoldCollar.position.set(0, 1.09, 0.2);
  group.add(rotGoldCollar);

  const rotundaTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.54, 1.54, 0.08, 48),
    counterTopMat
  );
  rotundaTop.position.set(0, 1.2, 0.2);
  rotundaTop.receiveShadow = true;
  group.add(rotundaTop);

  // --- 2. LAPTOPS WING COUNTERS (West — exact heights/footprints synced with placement.js & products/hp!) ---
  makeFlutedCounter(-7.9, 0.8, 4.6, 1.55, 0.94, { flutesFront: true, flutesBack: true, flutesSides: true });
  makeFlutedCounter(-7.9, -2.5, 4.6, 1.55, 0.94, { flutesFront: true, flutesBack: true, flutesSides: true });

  // --- 3. DESKTOPS STUDIO COUNTER (North-West) ---
  makeFlutedCounter(-3.8, -7.8, 6.2, 1.65, 0.92, { flutesFront: true, flutesSides: true });

  // --- 4. NETWORKING COUNTER (North-East) + Tinted Glass Server Rack ---
  makeFlutedCounter(5.1, -7.8, 6.8, 1.5, 0.94, { flutesFront: true, flutesSides: true });

  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.55, 0.85), new THREE.MeshStandardMaterial({ color: '#181c22', roughness: 0.4, metalness: 0.58 }));
  rackFrame.position.set(9.2, 1.275, -8.4);
  rackFrame.castShadow = true;
  group.add(rackFrame);
  const rackGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 2.34),
    new THREE.MeshPhysicalMaterial({ color: '#a8d4f0', transparent: true, opacity: 0.18, roughness: 0.06, metalness: 0.25 })
  );
  rackGlass.position.set(9.2, 1.28, -7.95);
  group.add(rackGlass);
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 0.04), darkMetalMat);
    blade.position.set(9.2, 0.72 + i * 0.3, -7.99);
    group.add(blade);
    const u = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.03, 0.02), new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? '#38bdf8' : '#22c55e',
      emissive: i % 2 === 0 ? '#0284c7' : '#16a34a',
      emissiveIntensity: 1.55,
    }));
    u.position.set(9.2, 0.75 + i * 0.3, -7.965);
    group.add(u);
  }

  // --- 5. ACCESSORIES BAR & MINI ISLAND (East, right in front of illuminated glass showcase) ---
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

  // --- 7. REAL CENTER CASHIER / RECEPTION DESK (directly beneath neon PITORY COMPUTER wall!) ---
  // Nestled cleanly in the 2.4m gap between Desktops (-6.9..-0.7) and Networking (1.7..8.5)
  makeFlutedCounter(0.5, -7.7, 2.05, 0.92, 0.86, { flutesFront: true, flutesSides: true });

  // Black Dell-style POS monitor & keyboard facing customer
  const posMon = new THREE.Group();
  posMon.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.18), darkMetalMat));
  const posNeck = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.045), darkMetalMat);
  posNeck.position.set(0, 0.12, -0.04);
  const posPanel = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.035), darkMetalMat);
  posPanel.position.set(0, 0.36, 0);
  posMon.add(posNeck, posPanel);
  posMon.position.set(0.78, 0.87, -7.52);
  posMon.rotation.y = -0.22;
  group.add(posMon);

  // Small black thermal receipt printer on left side of cashier desk
  const posPrinter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), darkMetalMat);
  posPrinter.position.set(-0.22, 0.93, -7.65);
  group.add(posPrinter);

  // Black ergonomic mesh office chair behind cashier desk (photo-1..photo-4)
  const chair = new THREE.Group();
  const meshMat = new THREE.MeshStandardMaterial({ color: '#1b2026', roughness: 0.72, metalness: 0.12 });
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.07, 0.5), meshMat);
  cSeat.position.y = 0.48;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.06), meshMat);
  cBack.position.set(0, 0.86, -0.23);
  cBack.rotation.x = -0.08;
  const cHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.05), meshMat);
  cHead.position.set(0, 1.3, -0.28);
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.38, 12), chromeMat);
  cStem.position.y = 0.28;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.045), darkMetalMat);
    arm.position.set(Math.cos(a) * 0.16, 0.07, Math.sin(a) * 0.16);
    arm.rotation.y = -a;
    chair.add(arm);
  }
  chair.add(cSeat, cBack, cHead, cStem);
  chair.position.set(0.18, 0, -8.68);
  chair.rotation.y = 0.18;
  group.add(chair);

  // Iconic light-cyan plastic step stool beside the cashier desk (photo-1..photo-4)
  const stoolMat = new THREE.MeshStandardMaterial({ color: '#58c7da', roughness: 0.38 });
  const stepStool = new THREE.Group();
  const stTop = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.24), stoolMat);
  stTop.position.y = 0.38;
  stepStool.add(stTop);
  for (const sx of [-0.12, 0.12]) {
    for (const sz of [-0.09, 0.09]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.38, 0.045), stoolMat);
      leg.position.set(sx, 0.19, sz);
      stepStool.add(leg);
    }
  }
  stepStool.position.set(1.22, 0, -8.65);
  group.add(stepStool);

  // Subtle Ethiopian coffee hospitality tray & plant accent near storefront entrance
  const makePlant = (x, z, scale = 1) => {
    const p = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.32, 0.74, 28),
      new THREE.MeshStandardMaterial({ color: '#e6e4df', roughness: 0.65 })
    );
    pot.position.y = 0.37;
    pot.castShadow = true;
    pot.receiveShadow = true;
    p.add(pot);

    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.022, 12, 32), mirrorGoldMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.74;
    p.add(potRim);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: '#3b2d22', roughness: 0.95 })
    );
    soil.position.y = 0.72;
    p.add(soil);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.058, 1.25, 10), new THREE.MeshStandardMaterial({ color: '#5c4330', roughness: 0.88 }));
    trunk.position.y = 1.3;
    p.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: '#346344', roughness: 0.44, metalness: 0.04 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: '#467a52', roughness: 0.48 });
    const offsets = [
      [0, 2.02, 0, 0.42], [0.28, 1.78, 0.18, 0.32], [-0.26, 1.84, 0.15, 0.3],
      [0.12, 1.68, -0.26, 0.31], [-0.2, 2.12, -0.14, 0.28], [0.22, 2.16, -0.05, 0.25],
      [0.06, 2.28, 0.14, 0.24], [-0.14, 1.64, 0.22, 0.24],
    ];
    offsets.forEach(([ox, oy, oz, r], i) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), i % 2 === 0 ? leafMat : leafMat2);
      puff.position.set(ox, oy, oz);
      puff.scale.set(1.12, 0.78, 1.06);
      puff.castShadow = true;
      p.add(puff);
    });
    p.position.set(x, 0, z);
    p.scale.setScalar(scale);
    group.add(p);
  };
  makePlant(-10.6, -8.8, 1.05);
  makePlant(-10.7, 7.6, 1.0);
  makePlant(10.6, -8.4, 0.92);

  // Subtle floating dust / light motes
  const moteCount = 90;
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
    new THREE.PointsMaterial({ color: '#eef4f8', size: 0.045, transparent: true, opacity: 0.32 })
  );
  group.add(motes);

  // --- LIGHTING PRESETS (tuned for crisp white marble, gold trim & glowing neon sign) ---
  const hemi = new THREE.HemisphereLight('#f8fbff', '#cfd5d8', 1.05);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight('#fff8ec', 1.55);
  sunKey.position.set(-14, 12, 10);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.camera.left = -16;
  sunKey.shadow.camera.right = 16;
  sunKey.shadow.camera.top = 14;
  sunKey.shadow.camera.bottom = -14;
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 42;
  sunKey.shadow.bias = -0.0005;
  scene.add(sunKey);

  const fillLight = new THREE.DirectionalLight('#e3eeff', 0.85);
  fillLight.position.set(14, 9, 8);
  scene.add(fillLight);

  const heroSpot = new THREE.SpotLight('#fffaf0', 26, 16, Math.PI / 4, 0.55, 1.4);
  heroSpot.position.set(0, 5.4, 1.2);
  heroSpot.target.position.set(0, 1.1, 0.2);
  heroSpot.castShadow = true;
  scene.add(heroSpot, heroSpot.target);

  const deskSpot = new THREE.PointLight('#fff4df', 7.5, 12, 1.6);
  deskSpot.position.set(-3.8, 3.8, -6.2);
  scene.add(deskSpot);

  const netSpot = new THREE.PointLight('#e2f2ff', 7.5, 12, 1.6);
  netSpot.position.set(5.2, 3.8, -6.2);
  scene.add(netSpot);

  const accSpot = new THREE.PointLight('#fff5e2', 8, 13, 1.5);
  accSpot.position.set(8.6, 3.5, -0.5);
  scene.add(accSpot);

  const prtSpot = new THREE.PointLight('#fff6e8', 7, 12, 1.5);
  prtSpot.position.set(6.7, 3.4, 5.8);
  scene.add(prtSpot);

  scene.add(group);

  const applyLightingPreset = (preset) => {
    if (preset === 'evening') {
      scene.background = new THREE.Color('#141a22');
      scene.fog = new THREE.Fog('#141a22', 22, 46);
      hemi.intensity = 0.26;
      sunKey.intensity = 0.3;
      sunKey.color.set('#a8c2e8');
      fillLight.intensity = 0.2;
      heroSpot.intensity = 48;
      deskSpot.intensity = 14;
      netSpot.intensity = 15;
      accSpot.intensity = 16;
      prtSpot.intensity = 13;
      neonRedGlow.intensity = 12;
      neonCyanGlow.intensity = 7.5;
      warmLedMat.emissiveIntensity = 2.8;
      ceilingLedMat.emissiveIntensity = 1.4;
      motes.material.opacity = 0.55;
    } else if (preset === 'studio') {
      scene.background = new THREE.Color('#eef1f4');
      scene.fog = new THREE.Fog('#eef1f4', 26, 54);
      hemi.intensity = 1.3;
      sunKey.intensity = 1.45;
      sunKey.color.set('#ffffff');
      fillLight.intensity = 1.15;
      heroSpot.intensity = 22;
      deskSpot.intensity = 6;
      netSpot.intensity = 6;
      accSpot.intensity = 6.5;
      prtSpot.intensity = 6;
      neonRedGlow.intensity = 4.2;
      neonCyanGlow.intensity = 2.6;
      warmLedMat.emissiveIntensity = 1.2;
      ceilingLedMat.emissiveIntensity = 2.2;
      motes.material.opacity = 0.14;
    } else {
      // Daylight (crisp bright Bahir Dar shop lighting matching photos)
      scene.background = new THREE.Color('#e8ebee');
      scene.fog = new THREE.Fog('#e8ebee', 26, 54);
      hemi.intensity = 1.05;
      sunKey.intensity = 1.55;
      sunKey.color.set('#fff8ec');
      fillLight.intensity = 0.85;
      heroSpot.intensity = 26;
      deskSpot.intensity = 7.5;
      netSpot.intensity = 7.5;
      accSpot.intensity = 8;
      prtSpot.intensity = 7;
      neonRedGlow.intensity = 5.2;
      neonCyanGlow.intensity = 3.4;
      warmLedMat.emissiveIntensity = 1.8;
      ceilingLedMat.emissiveIntensity = 2.1;
      motes.material.opacity = 0.32;
    }
  };

  applyLightingPreset('daylight');

  return { group, motes, applyLightingPreset };
}
