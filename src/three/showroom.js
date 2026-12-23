// Architectural Flagship Showroom for Pitory Computer (Addis Ababa)
import * as THREE from 'three';
import {
  createTerrazzoTextures,
  createWoodTexture,
  createWoodBumpTexture,
  createBrushedMetalTexture,
  createPlasterTexture,
  createTibebArtTexture,
  createSignTexture,
  createAddisSkylineTexture,
} from './textures.js';

export function buildShowroom(scene) {
  const group = new THREE.Group();
  group.name = 'showroom';

  const terrazzo = createTerrazzoTextures();
  const oakTex = createWoodTexture('#8a6242', '#64422a', [2, 1]);
  const walnutTex = createWoodTexture('#4c3525', '#342216', [3, 1]);
  const woodBump = createWoodBumpTexture([2, 1]);
  const brushedMetalBump = createBrushedMetalTexture();
  const plasterTex = createPlasterTexture();
  const tibebTex = createTibebArtTexture();
  const skylineTex = createAddisSkylineTexture();

  const floorMat = new THREE.MeshPhysicalMaterial({
    map: terrazzo.map,
    roughnessMap: terrazzo.roughnessMap,
    bumpMap: terrazzo.bumpMap,
    bumpScale: 0.009,
    roughness: 0.3,
    metalness: 0.04,
    clearcoat: 0.38,
    clearcoatRoughness: 0.24,
  });

  const plasterMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    roughness: 0.92,
    metalness: 0.0,
  });

  const oakMat = new THREE.MeshStandardMaterial({
    map: oakTex,
    bumpMap: woodBump,
    bumpScale: 0.012,
    roughness: 0.42,
    metalness: 0.04,
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    bumpMap: woodBump,
    bumpScale: 0.015,
    roughness: 0.38,
    metalness: 0.05,
  });

  const darkSlateMat = new THREE.MeshStandardMaterial({
    color: '#20242b',
    bumpMap: brushedMetalBump,
    bumpScale: 0.006,
    roughness: 0.44,
    metalness: 0.42,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d4a64e',
    bumpMap: brushedMetalBump,
    bumpScale: 0.004,
    roughness: 0.24,
    metalness: 0.9,
  });

  const warmStripMat = new THREE.MeshStandardMaterial({
    color: '#fff4d8',
    emissive: '#ffd584',
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });

  // --- FLOOR ---
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 24), floorMat);
  floor.position.set(0, -0.1, -0.5);
  floor.receiveShadow = true;
  group.add(floor);

  // Architectural recessed shadow-gap baseboards grounding walls solidly
  const northBaseboard = new THREE.Mesh(new THREE.BoxGeometry(24.6, 0.14, 0.12), darkSlateMat);
  northBaseboard.position.set(0, 0.07, -9.96);
  group.add(northBaseboard);
  const eastBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 21.8), darkSlateMat);
  eastBaseboard.position.set(11.96, 0.07, 0.4);
  group.add(eastBaseboard);
  const westBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 21.8), darkSlateMat);
  westBaseboard.position.set(-11.96, 0.07, 0.4);
  group.add(westBaseboard);

  // Subtle decorative brass floor inlay framing the center rotunda
  const ringInlay = new THREE.Mesh(new THREE.RingGeometry(2.85, 2.93, 64), brassMat);
  ringInlay.rotation.x = -Math.PI / 2;
  ringInlay.position.set(0, 0.005, 0.2);
  ringInlay.receiveShadow = true;
  group.add(ringInlay);

  const outerInlay = new THREE.Mesh(new THREE.RingGeometry(4.1, 4.16, 64), brassMat);
  outerInlay.rotation.x = -Math.PI / 2;
  outerInlay.position.set(0, 0.005, 0.2);
  group.add(outerInlay);

  // --- BACK NORTH WALL ---
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(30, 7.3, 0.4), plasterMat);
  northWall.position.set(0, 3.65, -10.2);
  northWall.receiveShadow = true;
  group.add(northWall);

  // North walnut acoustic wood slat feature panels
  for (let x = -7.6; x <= -0.6; x += 0.28) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 5.2, 0.14), walnutMat);
    slat.position.set(x, 2.6, -9.93);
    slat.castShadow = true;
    slat.receiveShadow = true;
    group.add(slat);
  }
  // North-East technical dark slate panel for Networking Wall
  const netWallPanel = new THREE.Mesh(new THREE.BoxGeometry(8.2, 5.2, 0.18), darkSlateMat);
  netWallPanel.position.set(5.4, 2.6, -9.92);
  netWallPanel.receiveShadow = true;
  group.add(netWallPanel);

  // Brass edge framing networking wall
  const netTrimTop = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.06, 0.22), brassMat);
  netTrimTop.position.set(5.4, 5.22, -9.9);
  group.add(netTrimTop);

  // --- EAST WALL (Accessories Showcase) ---
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.3, 22), plasterMat);
  eastWall.position.set(12.2, 3.65, 0.4);
  eastWall.receiveShadow = true;
  group.add(eastWall);

  // East wall walnut inset & illuminated floating shelves
  const eastBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.8, 12.2), walnutMat);
  eastBack.position.set(11.92, 2.5, -0.5);
  eastBack.receiveShadow = true;
  group.add(eastBack);

  for (const sy of [1.85, 2.95, 4.05]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 9.2), oakMat);
    shelf.position.set(11.65, sy, -0.5);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    group.add(shelf);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 9.0), warmStripMat);
    led.position.set(11.82, sy - 0.05, -0.5);
    group.add(led);
  }

  // Stylized accessory boxes on upper wall shelves (gives rich retail density)
  const boxColors = ['#262a31', '#e8e4dc', '#184c3d', '#3b4a5e', '#c69a4a', '#b64334'];
  for (let i = 0; i < 12; i++) {
    const bx = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.42 + (i % 3) * 0.08, 0.45 + (i % 2) * 0.14),
      new THREE.MeshStandardMaterial({ color: boxColors[i % boxColors.length], roughness: 0.55 })
    );
    bx.position.set(11.62, 2.1 + (i % 2) * 1.1, -4.3 + i * 0.72);
    bx.castShadow = true;
    group.add(bx);
  }

  // --- WEST WALL (Panoramic Addis Ababa Window & Tibeb Gallery) ---
  const westLower = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.75, 22), plasterMat);
  westLower.position.set(-12.2, 0.375, 0.4);
  group.add(westLower);

  const westUpper = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.2, 22), plasterMat);
  westUpper.position.set(-12.2, 6.2, 0.4);
  group.add(westUpper);

  // Window mullions
  for (let z = -9.5; z <= 9.5; z += 3.8) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.4, 0.16), darkSlateMat);
    mullion.position.set(-12.15, 2.95, z);
    mullion.castShadow = true;
    group.add(mullion);
  }
  // Subtle tinted glass pane
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#d8ecf8',
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    metalness: 0.1,
    transmission: 0.0,
  });
  const westGlass = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.4), glassMat);
  westGlass.rotation.y = Math.PI / 2;
  westGlass.position.set(-12.18, 2.95, 0);
  group.add(westGlass);

  // Addis Ababa skyline backdrop outside the west panoramic window
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 11.5),
    new THREE.MeshBasicMaterial({ map: skylineTex, side: THREE.DoubleSide })
  );
  skyPanel.rotation.y = Math.PI / 2;
  skyPanel.position.set(-16.2, 3.8, 0.5);
  group.add(skyPanel);

  // --- ETHIOPIAN TIBEB WOVEN ART PANELS (Authentic gallery focal accents) ---
  const tibebFrame1 = new THREE.Group();
  const frameMat = brassMat;
  const artMat = new THREE.MeshStandardMaterial({ map: tibebTex, roughness: 0.82 });
  const artMesh1 = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.3), artMat);
  const backing1 = new THREE.Mesh(new THREE.BoxGeometry(1.88, 3.48, 0.08), frameMat);
  artMesh1.position.z = 0.05;
  tibebFrame1.add(backing1, artMesh1);
  tibebFrame1.position.set(-9.4, 2.85, -9.9);
  group.add(tibebFrame1);

  const tibebFrame2 = tibebFrame1.clone();
  tibebFrame2.position.set(10.65, 2.85, -9.9);
  group.add(tibebFrame2);

  // --- BACKLIT PITORY COMPUTER SIGNAGE (North Wall Center) ---
  const mainSignTex = createSignTexture('PITORY COMPUTER', 'ፒቶሪ ኮምፒውተር · ADDIS ABABA', {
    bg: '#14181e', fg: '#fbf6ec', accent: '#e5be6d', w: 1280, h: 300, fontSize: 80, showEmblem: true,
  });
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.56, 0.16), darkSlateMat);
  signBack.position.set(0.0, 4.15, -9.85);
  group.add(signBack);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 1.44),
    new THREE.MeshStandardMaterial({
      map: mainSignTex,
      emissiveMap: mainSignTex,
      emissive: '#ffffff',
      emissiveIntensity: 0.62,
      roughness: 0.25,
    })
  );
  signFace.position.set(0.0, 4.15, -9.76);
  group.add(signFace);

  // Zone signage helper
  const makeZoneSign = (text, sub, pos, rotY = 0, w = 2.8) => {
    const tex = createSignTexture(text, sub, {
      bg: '#1f252c', fg: '#f8f2e6', accent: '#d8a94f', w: 768, h: 192, fontSize: 64,
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.64, 0.08), brassMat);
    frame.position.set(pos[0], pos[1], pos[2]);
    frame.rotation.y = rotY;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(w, 0.54),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: '#fff4da',
        emissiveIntensity: 0.48,
      })
    );
    face.position.z = 0.045;
    frame.add(face);
    group.add(frame);
  };

  makeZoneSign('LAPTOPS', 'ላፕቶፖች', [-7.9, 3.05, -4.6], 0.35, 2.55);
  makeZoneSign('DESKTOPS', 'ዴስክቶፖች', [-3.9, 2.95, -9.78], 0, 2.75);
  makeZoneSign('NETWORKING', 'ኔትወርክ', [5.4, 2.95, -9.78], 0, 2.85);
  makeZoneSign('ACCESSORIES', 'አክሰሰሪዎች', [11.78, 4.55, -0.5], -Math.PI / 2, 3.0);
  makeZoneSign('PRINTERS', 'ፕሪንተሮች', [7.2, 2.85, 5.4], -Math.PI / 2, 2.3);

  // --- CEILING SLATS & ARCHITECTURAL TRACK LIGHTS (Single-sided facing downward) ---
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 24),
    new THREE.MeshStandardMaterial({ color: '#ece6dc', roughness: 0.95, side: THREE.FrontSide })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 7.15, -0.5);
  group.add(ceiling);

  for (let x = -10.5; x <= 10.5; x += 3.5) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 20), oakMat);
    beam.position.set(x, 6.95, -0.5);
    group.add(beam);
  }

  // Pendant Halo Ring above the Hero Rotunda
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.06, 16, 64), brassMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 4.95, 0.2);
  group.add(halo);

  const haloGlow = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.04, 12, 64), warmStripMat);
  haloGlow.rotation.x = Math.PI / 2;
  haloGlow.position.set(0, 4.89, 0.2);
  group.add(haloGlow);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.05, 8), darkSlateMat);
    wire.position.set(Math.cos(a) * 2.25, 5.95, 0.2 + Math.sin(a) * 2.25);
    group.add(wire);
  }

  // --- DISPLAY FIXTURES & TABLES ---
  // 1. Center Hero Rotating Rotunda Plinth
  const rotundaBase = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.28, 0.22, 48), darkSlateMat);
  rotundaBase.position.set(0, 0.11, 0.2);
  rotundaBase.receiveShadow = true;
  group.add(rotundaBase);

  const rotundaGlow = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.52, 0.05, 48), warmStripMat);
  rotundaGlow.position.set(0, 0.24, 0.2);
  group.add(rotundaGlow);

  const rotundaPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.96, 48), oakMat);
  rotundaPedestal.position.set(0, 0.72, 0.2);
  rotundaPedestal.castShadow = true;
  rotundaPedestal.receiveShadow = true;
  group.add(rotundaPedestal);

  const rotundaTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.52, 1.5, 0.08, 48),
    new THREE.MeshStandardMaterial({ color: '#f3efe8', roughness: 0.25, metalness: 0.06 })
  );
  rotundaTop.position.set(0, 1.2, 0.2);
  rotundaTop.receiveShadow = true;
  group.add(rotundaTop);

  // Subtle brass collar
  const rotundaRing = new THREE.Mesh(new THREE.TorusGeometry(1.51, 0.025, 12, 64), brassMat);
  rotundaRing.rotation.x = Math.PI / 2;
  rotundaRing.position.set(0, 1.2, 0.2);
  group.add(rotundaRing);

  // Helper: architectural oak display table with brass collar, power puck, underglow & steel leveling feet
  const makeDisplayTable = (x, z, w, d, h = 0.92, mat = oakMat) => {
    const t = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), mat);
    top.position.y = h - 0.045;
    top.castShadow = true;
    top.receiveShadow = true;
    t.add(top);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, 0.025, d + 0.03), brassMat);
    trim.position.y = h - 0.09;
    t.add(trim);

    // Subtle warm under-table cove LED strip
    const underLed = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.015, d * 0.78), warmStripMat);
    underLed.position.y = h - 0.105;
    t.add(underLed);

    // Brushed aluminum power/cable grommet puck on tabletop
    const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.008, 20), darkSlateMat);
    puck.position.set(0, h + 0.004, 0);
    t.add(puck);

    const legW = 0.13;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const lx = sx * (w / 2 - 0.28);
        const lz = sz * (d / 2 - 0.24);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(legW, h - 0.12, legW), darkSlateMat);
        leg.position.set(lx, (h - 0.12) / 2 + 0.03, lz);
        leg.castShadow = true;
        leg.receiveShadow = true;
        t.add(leg);
        // Brass leveling foot shoe
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(legW + 0.02, 0.035, legW + 0.02), brassMat);
        shoe.position.set(lx, 0.0175, lz);
        t.add(shoe);
      }
    }
    t.position.set(x, 0, z);
    group.add(t);
    return t;
  };

  // Recessed ceiling track lighting rails & gimbal spotlight cans
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff8e7', emissive: '#ffdf9e', emissiveIntensity: 2.0 });
  const trackRails = [
    { x: -7.8, z: -0.8, len: 9.0, rotY: 0 },
    { x: 0.6, z: -7.4, len: 14.5, rotY: Math.PI / 2 },
    { x: 8.8, z: 0.5, len: 11.5, rotY: 0 },
  ];
  trackRails.forEach((tr) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, tr.len), darkSlateMat);
    rail.position.set(tr.x, 6.72, tr.z);
    rail.rotation.y = tr.rotY;
    group.add(rail);
    for (let i = -2; i <= 2; i++) {
      const can = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.22, 16), darkSlateMat);
      body.rotation.x = 0.28;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.065, 16), bulbMat);
      lens.position.set(0, -0.105, -0.028);
      lens.rotation.x = Math.PI / 2 + 0.28;
      can.add(body, lens);
      const offset = i * (tr.len / 5.2);
      can.position.set(
        tr.x + Math.sin(tr.rotY) * offset,
        6.56,
        tr.z + Math.cos(tr.rotY) * offset
      );
      group.add(can);
    }
  });

  // 2. Laptops Wing Tables (West)
  makeDisplayTable(-7.9, 0.8, 4.6, 1.55, 0.94, oakMat);
  makeDisplayTable(-7.9, -2.5, 4.6, 1.55, 0.94, oakMat);

  // 3. Desktops Studio Counter (North-West)
  makeDisplayTable(-3.8, -7.8, 6.2, 1.65, 0.92, walnutMat);

  // 4. Networking & Telecom Counter (North-East) + Tempered-Glass Server Rack Frame
  makeDisplayTable(5.1, -7.8, 6.8, 1.5, 0.94, darkSlateMat);
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.55, 0.85), new THREE.MeshStandardMaterial({ color: '#181c22', roughness: 0.4, metalness: 0.58 }));
  rackFrame.position.set(9.1, 1.275, -8.4);
  rackFrame.castShadow = true;
  group.add(rackFrame);
  // Tinted glass rack door
  const rackGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 2.34),
    new THREE.MeshPhysicalMaterial({ color: '#a8d4f0', transparent: true, opacity: 0.18, roughness: 0.06, metalness: 0.25 })
  );
  rackGlass.position.set(9.1, 1.28, -7.95);
  group.add(rackGlass);
  // Glowing rack status bars & server blade fronts
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.18, 0.04), darkSlateMat);
    blade.position.set(9.1, 0.72 + i * 0.3, -7.99);
    group.add(blade);
    const u = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.03, 0.02), new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? '#38bdf8' : '#22c55e',
      emissive: i % 2 === 0 ? '#0284c7' : '#16a34a',
      emissiveIntensity: 1.55,
    }));
    u.position.set(9.1, 0.75 + i * 0.3, -7.965);
    group.add(u);
  }

  // 5. Accessories Bar Island (East)
  makeDisplayTable(9.0, -0.5, 1.5, 8.2, 0.94, oakMat);
  makeDisplayTable(7.1, 1.2, 1.2, 1.2, 0.94, oakMat);

  // 6. Printers & Office Studio Bench (South-East)
  makeDisplayTable(6.7, 6.0, 4.9, 2.75, 0.92, walnutMat);

  // Subtle decorative paper reams next to printers
  for (let i = 0; i < 3; i++) {
    const ream = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.09, 0.3),
      new THREE.MeshStandardMaterial({ color: i === 2 ? '#e3e8ef' : '#f7f8fa', roughness: 0.85 })
    );
    ream.position.set(4.85, 0.965 + i * 0.092, 6.6);
    ream.rotation.y = (i - 1) * 0.08;
    group.add(ream);
  }

  // --- FLUTED RECEPTION / CHECKOUT DESK + ETHIOPIAN HOSPITALITY TOUCH ---
  const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.02, 0.95), walnutMat);
  desk.position.set(-7.6, 0.51, 6.9);
  desk.castShadow = true;
  desk.receiveShadow = true;
  group.add(desk);
  // Architectural fluted slats on front face
  for (let sx = -1.48; sx <= 1.48; sx += 0.14) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.86, 0.04), oakMat);
    slat.position.set(-7.6 + sx, 0.5, 7.38);
    group.add(slat);
  }
  const deskCounter = new THREE.Mesh(
    new THREE.BoxGeometry(3.38, 0.08, 1.1),
    new THREE.MeshPhysicalMaterial({ color: '#f3eee5', roughness: 0.2, clearcoat: 0.45 })
  );
  deskCounter.position.set(-7.6, 1.06, 6.9);
  group.add(deskCounter);
  const deskBrass = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.04, 0.05), brassMat);
  deskBrass.position.set(-7.6, 0.98, 7.4);
  group.add(deskBrass);

  // Subtle brass desk lamp
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 20), brassMat);
  lampBase.position.set(-8.85, 1.115, 6.8);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 12), brassMat);
  lampStem.position.set(-8.85, 1.32, 6.8);
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 24, 1, true), darkSlateMat);
  lampShade.position.set(-8.85, 1.54, 6.8);
  group.add(lampBase, lampStem, lampShade);

  // Subtle Ethiopian coffee hospitality tray (ceramic jebena + 2 mini cini cups)
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.26), brassMat);
  tray.position.set(-6.5, 1.11, 6.88);
  const jebena = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 18, 14),
    new THREE.MeshStandardMaterial({ color: '#2b241f', roughness: 0.48 })
  );
  jebena.position.set(-6.58, 1.19, 6.88);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.14, 14), new THREE.MeshStandardMaterial({ color: '#2b241f', roughness: 0.48 }));
  neck.position.set(-6.58, 1.29, 6.88);
  const cupMat = new THREE.MeshStandardMaterial({ color: '#f8f5ee', roughness: 0.25 });
  const cini1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.055, 16), cupMat);
  cini1.position.set(-6.42, 1.148, 6.83);
  const cini2 = cini1.clone();
  cini2.position.set(-6.4, 1.148, 6.95);
  group.add(tray, jebena, neck, cini1, cini2);

  // Modern tan-leather consultation stools near reception desk
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#9c6644', roughness: 0.52, metalness: 0.04 });
  [-8.3, -6.9].forEach((sx) => {
    const stool = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.08, 24), leatherMat);
    seat.position.y = 0.72;
    seat.castShadow = true;
    stool.add(seat);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.7, 10), darkSlateMat);
      leg.position.set(Math.cos(a) * 0.14, 0.35, Math.sin(a) * 0.14);
      leg.rotation.z = Math.cos(a) * 0.08;
      leg.rotation.x = -Math.sin(a) * 0.08;
      stool.add(leg);
    }
    const footrest = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.01, 10, 24), brassMat);
    footrest.rotation.x = Math.PI / 2;
    footrest.position.y = 0.26;
    stool.add(footrest);
    stool.position.set(sx, 0, 5.95);
    group.add(stool);
  });

  // --- ARCHITECTURAL INDOOR PLANTS (Ribbed ceramic planters & multi-stem glossy leaves) ---
  const makePlant = (x, z, scale = 1) => {
    const p = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.32, 0.74, 28),
      new THREE.MeshStandardMaterial({ color: '#ddd6ca', roughness: 0.78 })
    );
    pot.position.y = 0.37;
    pot.castShadow = true;
    pot.receiveShadow = true;
    p.add(pot);

    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.022, 12, 32), brassMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.74;
    p.add(potRim);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: '#3b2d22', roughness: 0.95 })
    );
    soil.position.y = 0.72;
    p.add(soil);

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5c4330', roughness: 0.88 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.058, 1.25, 10), trunkMat);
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

  makePlant(-10.8, -8.3, 1.18);
  makePlant(10.8, 7.2, 1.1);
  makePlant(-10.8, 7.2, 1.0);
  makePlant(1.0, -8.5, 0.95);

  // Subtle floating dust / sunlight motes
  const moteCount = 140;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 24;
    motePos[i * 3 + 1] = 0.6 + Math.random() * 5.0;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 18;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: '#f7dca4', size: 0.055, transparent: true, opacity: 0.52 })
  );
  group.add(motes);

  // --- LIGHTING PRESETS ---
  const hemi = new THREE.HemisphereLight('#fffaf0', '#b8a995', 0.95);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight('#fff2da', 1.85);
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

  const fillLight = new THREE.DirectionalLight('#d8e8f8', 0.65);
  fillLight.position.set(14, 9, 8);
  scene.add(fillLight);

  const heroSpot = new THREE.SpotLight('#fff0cf', 28, 16, Math.PI / 4, 0.55, 1.4);
  heroSpot.position.set(0, 5.2, 1.2);
  heroSpot.target.position.set(0, 1.1, 0.2);
  heroSpot.castShadow = true;
  scene.add(heroSpot, heroSpot.target);

  const deskSpot = new THREE.PointLight('#ffe5b8', 8, 12, 1.6);
  deskSpot.position.set(-3.8, 3.6, -6.4);
  scene.add(deskSpot);

  const netSpot = new THREE.PointLight('#cde8ff', 7.5, 12, 1.6);
  netSpot.position.set(5.2, 3.6, -6.2);
  scene.add(netSpot);

  const accSpot = new THREE.PointLight('#fff0d2', 7, 12, 1.5);
  accSpot.position.set(8.6, 3.5, -0.5);
  scene.add(accSpot);

  const prtSpot = new THREE.PointLight('#fff3df', 7.5, 12, 1.5);
  prtSpot.position.set(6.7, 3.4, 5.8);
  scene.add(prtSpot);

  scene.add(group);

  const applyLightingPreset = (preset) => {
    if (preset === 'evening') {
      scene.background = new THREE.Color('#191f28');
      scene.fog = new THREE.Fog('#191f28', 22, 46);
      hemi.intensity = 0.28;
      sunKey.intensity = 0.35;
      sunKey.color.set('#a8c2e8');
      fillLight.intensity = 0.22;
      heroSpot.intensity = 52;
      deskSpot.intensity = 15;
      netSpot.intensity = 16;
      accSpot.intensity = 14;
      prtSpot.intensity = 14;
      warmStripMat.emissiveIntensity = 2.6;
      motes.material.opacity = 0.72;
    } else if (preset === 'studio') {
      scene.background = new THREE.Color('#eceef2');
      scene.fog = new THREE.Fog('#eceef2', 26, 52);
      hemi.intensity = 1.25;
      sunKey.intensity = 1.5;
      sunKey.color.set('#ffffff');
      fillLight.intensity = 1.1;
      heroSpot.intensity = 22;
      deskSpot.intensity = 6;
      netSpot.intensity = 6;
      accSpot.intensity = 6;
      prtSpot.intensity = 6;
      warmStripMat.emissiveIntensity = 0.9;
      motes.material.opacity = 0.15;
    } else {
      // Daylight (warm Addis morning)
      scene.background = new THREE.Color('#dfd7c8');
      scene.fog = new THREE.Fog('#dfd7c8', 26, 54);
      hemi.intensity = 0.95;
      sunKey.intensity = 1.85;
      sunKey.color.set('#fff2da');
      fillLight.intensity = 0.65;
      heroSpot.intensity = 28;
      deskSpot.intensity = 8;
      netSpot.intensity = 7.5;
      accSpot.intensity = 7;
      prtSpot.intensity = 7.5;
      warmStripMat.emissiveIntensity = 1.4;
      motes.material.opacity = 0.52;
    }
  };

  applyLightingPreset('daylight');

  return { group, motes, applyLightingPreset };
}
