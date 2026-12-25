// Detailed Procedural 3D Hardware Models for Pitory Computer
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  createScreenTexture,
  createKeyboardTexture,
  createSwitchPanelTexture,
  createMouseShellTextures,
  createKnurledWheelTexture,
  createGlowHaloTexture,
} from './textures.js';

const gltfLoader = new GLTFLoader();
const imageLoader = new THREE.TextureLoader();
imageLoader.setCrossOrigin('anonymous');

function makeChassisMat(hex, metalness = 0.68, roughness = 0.25) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    metalness,
    roughness,
    clearcoat: metalness > 0.45 ? 0.38 : 0.18,
    clearcoatRoughness: 0.26,
  });
}

function makeScreenMat(theme) {
  const tex = createScreenTexture(theme);
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: '#ffffff',
    emissiveIntensity: 0.72,
    roughness: 0.14,
    metalness: 0.08,
  });
}

function buildLaptop(product) {
  const g = new THREE.Group();
  const isGaming = product.modelType === 'laptop-gaming';
  const isThinkpad = product.modelType === 'laptop-thinkpad';
  const isSlim = product.modelType === 'laptop-slim';
  const isPro = product.modelType === 'laptop-pro';

  const w = isSlim || isPro || isGaming ? 1.18 : 1.04;
  const d = isSlim || isPro || isGaming ? 0.78 : 0.72;
  const baseH = isGaming ? 0.068 : isSlim ? 0.036 : 0.048;

  const baseColor = product.colors?.[0]?.hex || '#4b5159';
  const chassisMat = makeChassisMat(baseColor, isThinkpad ? 0.28 : 0.76, isThinkpad ? 0.52 : 0.26);
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1a1d22', roughness: 0.45, metalness: 0.35 });

  // Lower body chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, baseH, d), chassisMat);
  base.position.y = baseH / 2 + 0.008;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Rubber feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 12), darkMat);
      foot.position.set(sx * (w / 2 - 0.1), 0.005, sz * (d / 2 - 0.08));
      g.add(foot);
    }
  }

  // Keyboard recessed deck
  const kbTex = createKeyboardTexture(isGaming);
  const kbMat = new THREE.MeshStandardMaterial({
    map: kbTex,
    emissiveMap: isGaming ? kbTex : null,
    emissive: isGaming ? '#ffffff' : '#000000',
    emissiveIntensity: isGaming ? 0.55 : 0,
    roughness: 0.55,
  });
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, d * 0.48), kbMat);
  kb.rotation.x = -Math.PI / 2;
  kb.position.set(0, baseH + 0.0095, -d * 0.1);
  g.add(kb);

  // ThinkPad signature red TrackPoint
  if (isThinkpad) {
    const tp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 })
    );
    tp.position.set(0, baseH + 0.013, -d * 0.07);
    g.add(tp);
  }

  // Glass trackpad
  const padMat = new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.22, metalness: 0.4, transparent: true, opacity: 0.35 });
  const trackpad = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.34, d * 0.24), padMat);
  trackpad.rotation.x = -Math.PI / 2;
  trackpad.position.set(0, baseH + 0.0095, d * 0.31);
  g.add(trackpad);

  // Side USB-C / port accents
  for (let i = 0; i < 2; i++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.042), darkMat);
    port.position.set(-w / 2 - 0.002, baseH / 2 + 0.008, -0.18 + i * 0.09);
    g.add(port);
  }

  // Hinge barrel
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, w * 0.72, 16), darkMat);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, baseH + 0.01, -d / 2 + 0.015);
  g.add(hinge);

  // Articulated Lid Pivot
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, baseH + 0.01, -d / 2 + 0.015);
  const lidH = d * 0.96;
  const lidThick = isSlim ? 0.018 : 0.024;

  const lidShell = new THREE.Mesh(new THREE.BoxGeometry(w, lidH, lidThick), chassisMat);
  lidShell.position.set(0, lidH / 2, 0);
  lidShell.castShadow = true;
  lidPivot.add(lidShell);

  // Black glass bezel
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.97, lidH * 0.96), darkMat);
  bezel.position.set(0, lidH / 2, lidThick / 2 + 0.001);
  lidPivot.add(bezel);

  // Screen display
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.91, lidH * 0.85),
    makeScreenMat(product.screenTheme || 'creator')
  );
  screen.position.set(0, lidH / 2 + 0.012, lidThick / 2 + 0.0025);
  lidPivot.add(screen);

  // Subtle metallic logo bar on back of lid
  const logoMat = new THREE.MeshStandardMaterial({
    color: isGaming ? '#ef4444' : '#e5c174',
    emissive: isGaming ? '#ef4444' : '#000000',
    emissiveIntensity: isGaming ? 1.2 : 0,
    metalness: 0.9,
    roughness: 0.2,
  });
  const logoBar = new THREE.Mesh(new THREE.BoxGeometry(isGaming ? 0.22 : 0.14, 0.055, 0.005), logoMat);
  logoBar.position.set(0, lidH * 0.52, -lidThick / 2 - 0.003);
  lidPivot.add(logoBar);

  // Gaming rear RGB light strip
  if (isGaming) {
    const rgbStrip = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.9, 0.012, 0.01),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.8 })
    );
    rgbStrip.position.set(0, 0.015, d / 2 + 0.003);
    g.add(rgbStrip);
  }

  // Natural showcase open angle
  lidPivot.rotation.x = -0.32;
  g.add(lidPivot);

  return {
    group: g,
    tintMaterials: [chassisMat],
    features: { lidPivot, lidOpen: true, targetLidAngle: -0.32 },
    availableActions: ['openLid'],
  };
}

function buildDesktop(product) {
  const g = new THREE.Group();
  const isTitan = product.modelType === 'desktop-tower';
  const baseColor = product.colors?.[0]?.hex || '#23262c';
  const chassisMat = makeChassisMat(baseColor, 0.52, 0.34);
  const darkMat = new THREE.MeshStandardMaterial({ color: '#171a20', roughness: 0.45, metalness: 0.35 });
  const fans = [];

  // Felt desk mat
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.012, 0.95),
    new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.94 })
  );
  mat.position.set(0, 0.006, 0.05);
  mat.receiveShadow = true;
  g.add(mat);

  // PC Tower (right side of setup)
  const tw = isTitan ? 0.5 : 0.32;
  const th = isTitan ? 1.05 : 0.68;
  const td = isTitan ? 0.95 : 0.66;
  const tower = new THREE.Group();
  tower.position.set(isTitan ? 0.85 : 0.72, th / 2 + 0.01, -0.05);

  const body = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), chassisMat);
  body.castShadow = true;
  body.receiveShadow = true;
  tower.add(body);

  if (isTitan) {
    // Glass interior showcase cavity on left face
    const interior = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, th * 0.82, td * 0.82),
      new THREE.MeshStandardMaterial({ color: '#10141a', roughness: 0.7 })
    );
    interior.position.set(-tw / 2 - 0.002, 0, 0);
    tower.add(interior);

    // GPU slab + RGB edge
    const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.52), new THREE.MeshStandardMaterial({ color: '#282d35', metalness: 0.6, roughness: 0.3 }));
    gpu.position.set(-tw / 2 - 0.03, -0.08, -0.02);
    tower.add(gpu);
    const gpuGlow = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.025, 0.44), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 2.0 }));
    gpuGlow.position.set(-tw / 2 - 0.095, -0.08, -0.02);
    tower.add(gpuGlow);

    // RAM sticks glowing
    for (let r = 0; r < 4; r++) {
      const stick = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.22, 0.022),
        new THREE.MeshStandardMaterial({ color: '#f5b94c', emissive: '#e59d2c', emissiveIntensity: 1.5 })
      );
      stick.position.set(-tw / 2 - 0.02, 0.16, -0.08 + r * 0.045);
      tower.add(stick);
    }

    // Tempered glass pane
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(td * 0.86, th * 0.86),
      new THREE.MeshPhysicalMaterial({ color: '#c8e4f5', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2 })
    );
    glass.rotation.y = -Math.PI / 2;
    glass.position.set(-tw / 2 - 0.095, 0, 0);
    tower.add(glass);

    // 3 spinning ARGB front intake fans
    for (let i = 0; i < 3; i++) {
      const fRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.115, 0.015, 10, 28),
        new THREE.MeshStandardMaterial({
          color: i === 1 ? '#f5b94c' : '#38bdf8',
          emissive: i === 1 ? '#d98a1c' : '#0284c7',
          emissiveIntensity: 1.8,
        })
      );
      fRing.position.set(0, -0.27 + i * 0.27, td / 2 + 0.01);
      tower.add(fRing);

      const fan = new THREE.Group();
      fan.position.set(0, -0.27 + i * 0.27, td / 2 + 0.008);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.095, 0.008), darkMat);
        blade.rotation.z = (b / 5) * Math.PI * 2;
        blade.position.set(Math.sin((b / 5) * Math.PI * 2) * 0.045, Math.cos((b / 5) * Math.PI * 2) * 0.045, 0);
        fan.add(blade);
      }
      tower.add(fan);
      fans.push(fan);
    }
  } else {
    // Office tower minimalist front grille + green power LED
    const grille = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.78, th * 0.56, 0.02), darkMat);
    grille.position.set(0, -0.06, td / 2 + 0.006);
    tower.add(grille);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.015, 0.01), new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.6 }));
    led.position.set(-tw * 0.25, th * 0.34, td / 2 + 0.01);
    tower.add(led);
  }
  g.add(tower);

  // Monitor (left-center)
  const monW = isTitan ? 1.52 : 1.05;
  const monH = isTitan ? 0.66 : 0.62;
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.3), darkMat);
  standBase.position.set(-0.26, 0.024, -0.22);
  g.add(standBase);
  const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.06), darkMat);
  standNeck.position.set(-0.26, 0.24, -0.26);
  g.add(standNeck);
  const monBack = new THREE.Mesh(new THREE.BoxGeometry(monW, monH, 0.045), darkMat);
  monBack.position.set(-0.26, 0.66, -0.2);
  monBack.castShadow = true;
  g.add(monBack);
  const monScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(monW - 0.05, monH - 0.055),
    makeScreenMat(product.screenTheme || 'cad')
  );
  monScreen.position.set(-0.26, 0.66, -0.174);
  g.add(monScreen);

  // Compact Keyboard & Mouse
  const kbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.032, 0.26),
    new THREE.MeshStandardMaterial({ map: createKeyboardTexture(isTitan), roughness: 0.5 })
  );
  kbMesh.position.set(-0.34, 0.03, 0.25);
  kbMesh.castShadow = true;
  g.add(kbMesh);

  const mouseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), darkMat);
  mouseMesh.scale.set(0.85, 0.52, 1.35);
  mouseMesh.position.set(0.22, 0.032, 0.25);
  g.add(mouseMesh);

  return {
    group: g,
    tintMaterials: [chassisMat],
    features: { fans, fanBoost: false },
    availableActions: isTitan ? ['spinFans'] : [],
  };
}

function buildMonitor(product) {
  const g = new THREE.Group();
  const chassisMat = makeChassisMat(product.colors?.[0]?.hex || '#242930', 0.62, 0.28);
  const darkMat = new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.42, metalness: 0.35 });
  const silverMat = new THREE.MeshStandardMaterial({ color: '#c8ced6', metalness: 0.9, roughness: 0.22 });

  // Brushed weighted rectangular base + rubber anti-slip pad
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.38), chassisMat);
  base.position.set(0, 0.011, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  const baseAccent = new THREE.Mesh(new THREE.BoxGeometry(0.565, 0.008, 0.385), silverMat);
  baseAccent.position.set(0, 0.004, 0);
  g.add(baseAccent);

  // Angled ergonomic stand neck with cable pass-through grommet ring
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.68, 0.055), chassisMat);
  neck.position.set(0, 0.35, -0.095);
  neck.rotation.x = 0.06;
  neck.castShadow = true;
  g.add(neck);
  const holeRing = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 10, 20), darkMat);
  holeRing.position.set(0, 0.22, -0.064);
  g.add(holeRing);

  // Rear VESA mount hub & USB-C port bar
  const vesa = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.045), darkMat);
  vesa.position.set(0, 0.72, -0.065);
  g.add(vesa);
  for (let i = 0; i < 4; i++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.014, 0.02), silverMat);
    port.position.set(-0.075 + i * 0.05, 0.45, -0.055);
    g.add(port);
  }

  // Ultra-thin aluminum monitor housing + micro-bezel frame + chin bar
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.8, 0.04), chassisMat);
  panel.position.set(0, 0.76, -0.03);
  panel.castShadow = true;
  g.add(panel);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.76), darkMat);
  bezel.position.set(0, 0.76, -0.008);
  g.add(bezel);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.29, 0.705),
    makeScreenMat(product.screenTheme || 'creator')
  );
  screen.position.set(0, 0.768, -0.005);
  g.add(screen);
  // Subtle white power status LED dot on chin
  const led = new THREE.Mesh(
    new THREE.CircleGeometry(0.008, 10),
    new THREE.MeshBasicMaterial({ color: '#e2e8f0' })
  );
  led.position.set(0.58, 0.388, -0.006);
  g.add(led);

  return { group: g, tintMaterials: [chassisMat], features: {}, availableActions: [] };
}

function buildKeyboard(product) {
  const g = new THREE.Group();
  const chassisMat = makeChassisMat(product.colors?.[0]?.hex || '#383d46', 0.78, 0.26);
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a64e', metalness: 0.92, roughness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.5 });

  // Chamfered CNC aluminum case + brass bottom weight strip
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.056, 0.32), chassisMat);
  base.position.y = 0.034;
  base.rotation.x = 0.1;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.786, 0.014, 0.06), brassMat);
  brassTrim.position.set(0, 0.052, -0.135);
  brassTrim.rotation.x = 0.1;
  g.add(brassTrim);

  // Rotary CNC aluminum media knob on top-right
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.036, 20), brassMat);
  knob.position.set(0.325, 0.078, -0.105);
  knob.rotation.x = 0.1;
  g.add(knob);

  // Coiled aviator USB-C cable extending from rear-left
  const cableMat = new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.65 });
  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.016, 0.045), brassMat);
  plug.position.set(-0.24, 0.052, -0.175);
  g.add(plug);
  for (let i = 0; i < 8; i++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0045, 8, 16), cableMat);
    coil.rotation.y = Math.PI / 2;
    coil.position.set(-0.22 + i * 0.016, 0.022, -0.24);
    g.add(coil);
  }
  const avConnector = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.065, 14), brassMat);
  avConnector.rotation.z = Math.PI / 2;
  avConnector.position.set(-0.06, 0.022, -0.24);
  g.add(avConnector);

  // Rubber feet under front & rear
  for (const sx of [-0.32, 0.32]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.024), darkMat);
    foot.position.set(sx, 0.005, 0.1);
    g.add(foot);
  }

  // Sculpted 3D PBT keycap rows
  const keyLight = new THREE.MeshStandardMaterial({ color: '#ebe7e0', roughness: 0.5 });
  const keyDark = new THREE.MeshStandardMaterial({ color: '#373c45', roughness: 0.5 });
  const keyAccent = new THREE.MeshStandardMaterial({ color: '#cf6f32', roughness: 0.42 });

  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      if (r === 0 && c === 13) continue; // Space for rotary knob
      let kw = 0.04;
      let ox = -0.325 + c * 0.05;
      if (r === 4 && c === 4) {
        kw = 0.22;
        ox += 0.09;
        c += 4;
      }
      const isAccent = (r === 0 && c === 0) || (r === 2 && c === 13);
      const isDark = c === 0 || c >= 12 || r === 4;
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(kw, 0.024, 0.042),
        isAccent ? keyAccent : isDark ? keyDark : keyLight
      );
      cap.position.set(ox, 0.072 + (2 - r) * 0.0045, -0.105 + r * 0.052);
      cap.rotation.x = 0.1;
      cap.castShadow = true;
      g.add(cap);
    }
  }
  return { group: g, tintMaterials: [chassisMat], features: {}, availableActions: [] };
}

function buildMouse(product) {
  const g = new THREE.Group();
  const baseHex = product.colors?.[0]?.hex || '#3b3e44';

  const { map: shellMap, bumpMap: shellBump, roughnessMap: shellRough } = createMouseShellTextures();
  const knurlTex = createKnurledWheelTexture();
  const shadowTex = createGlowHaloTexture('rgba(10,14,20,0.44)', 'rgba(10,14,20,0.14)');

  // Unified matte soft-touch shell with organic feathered rubber grip ridges & seams baked in PBR
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: baseHex,
    map: shellMap,
    bumpMap: shellBump,
    bumpScale: 0.0042,
    roughnessMap: shellRough,
    roughness: 1.0, // Driven by roughnessMap (0.48 soft-touch shell / 0.88 ribbed thumb rubber)
    metalness: 0.06,
    clearcoat: 0.14,
    clearcoatRoughness: 0.56,
  });
  const chassisDarkMat = new THREE.MeshStandardMaterial({ color: '#1b1e23', roughness: 0.54, metalness: 0.18 });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: '#e6ebf0',
    map: knurlTex,
    bumpMap: knurlTex,
    bumpScale: 0.0038,
    metalness: 0.94,
    roughness: 0.2,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d8dee6', metalness: 0.96, roughness: 0.14 });
  const ptfeMat = new THREE.MeshStandardMaterial({ color: '#d8dce2', roughness: 0.22, metalness: 0.05 });

  // True Logitech MX Master 3S proportions (124.9 x 84.3 x 51.0 mm -> W:H:L = 0.675 : 0.408 : 1.0)
  const L = 0.36;
  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  const gauss = (x, mu, sig) => {
    const d = (x - mu) / sig;
    return Math.exp(-d * d);
  };

  // Broad rounded superellipse footprint (NOT a pointy teardrop!)
  const getBounds = (v) => {
    const env = Math.sin(Math.PI * Math.max(0.001, Math.min(0.999, v)));
    // Broad confident front click paddles & broad rounded palm rear
    const baseHalfW = 0.098 * Math.pow(env, 0.34);
    const rearFullness = 0.012 * gauss(v, 0.68, 0.22);
    const thumbWing = 0.036 * gauss(v, 0.50, 0.23);
    const pinkyContour = -0.006 * gauss(v, 0.36, 0.18) + 0.01 * gauss(v, 0.60, 0.22);
    return {
      xMin: -(baseHalfW + rearFullness + thumbWing),
      xMax: baseHalfW + rearFullness + pinkyContour,
    };
  };

  const getShellPos = (u, v) => {
    const z = (v - 0.5) * L;
    const { xMin, xMax } = getBounds(v);
    const x = xMin + ((u + 1) * 0.5) * (xMax - xMin);

    // Sleek low-slung broad front sloping smoothly up to palm hump around v=0.53 (height ≈ 0.136)
    const rise = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.88))), 0.62);
    const noseLip = 0.024 * (1 - smoothstep(0.0, 0.16, v));
    const rearFull = 0.014 * gauss(v, 0.72, 0.18);
    const baseArch = Math.max(0.014, 0.118 * rise + noseLip + rearFull);

    // Subtle right-hand ergonomic tilt (higher on index/thumb ridge, softer slope down to pinky)
    const tilt = 1.0 - 0.20 * u * smoothstep(0.05, 0.25, v) * (1 - smoothstep(0.84, 1.0, v));

    // Broad wide-shouldered cross-section dome (NOT pointy tent!)
    const uSq = u * u;
    const dome = Math.pow(Math.max(0, 1 - uSq * 0.96), 0.36);

    let y = 0.018 + baseArch * tilt * dome;

    // Smoothly contoured horizontal thumb scoop ledge along left (-X) wing
    const tV = smoothstep(0.20, 0.38, v) * (1 - smoothstep(0.68, 0.88, v));
    const tU = 1 - smoothstep(-0.98, -0.46, u);
    const scoop = 0.036 * tU * tV * Math.sin(Math.PI * Math.max(0, Math.min(1, (-u - 0.44) / 0.56)));
    y = Math.max(0.022, y - scoop);

    // Slight concave ergonomic fingertip cradles on LMB and RMB blades
    const fingerV = smoothstep(0.03, 0.12, v) * (1 - smoothstep(0.32, 0.43, v));
    const lmbDip = gauss(u, -0.35, 0.20) * fingerV * 0.005;
    const rmbDip = gauss(u, 0.35, 0.20) * fingerV * 0.005;
    y -= (lmbDip + rmbDip);

    // Clean recessed center scroll-wheel groove
    const wellV = smoothstep(0.11, 0.15, v) * (1 - smoothstep(0.34, 0.39, v));
    const wellU = 1 - smoothstep(0.04, 0.14, Math.abs(u));
    y -= 0.026 * wellV * wellU;

    return [x, y, z];
  };

  // Compute outward unit surface normal at (u, v) by finite differences
  const getShellNormal = (u, v) => {
    const du = 0.01;
    const dv = 0.01;
    const p = getShellPos(u, v);
    const pu = getShellPos(Math.min(1, u + du), v);
    const pv = getShellPos(u, Math.min(1, v + dv));
    const vu = new THREE.Vector3(pu[0] - p[0], pu[1] - p[1], pu[2] - p[2]);
    const vv = new THREE.Vector3(pv[0] - p[0], pv[1] - p[1], pv[2] - p[2]);
    // vv x vu points upward (+Y)
    return new THREE.Vector3().crossVectors(vv, vu).normalize();
  };

  // Build watertight high-res sculpted shell WITH curved tucked undercut skirt
  const segU = 48;
  const segV = 44;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const [x, y, z] = getShellPos(u, v);
      positions.push(x, y, z);
      uvs.push(iu / segU, 1 - v);
    }
  }
  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  // Smooth rounded tucked-in undercut (3 curved rings from perimeter down to matte bottom plate!)
  const addUndercutEdge = (u0, v0, u1, v1, flip = false) => {
    const p0 = getShellPos(u0, v0);
    const p1 = getShellPos(u1, v1);
    const uv0x = (u0 + 1) * 0.5;
    const uv1x = (u1 + 1) * 0.5;
    const uv0y = 1 - v0;
    const uv1y = 1 - v1;
    const rings = [
      { inset: 0.995, yMix: 0.85 },
      { inset: 0.955, yMix: 0.42 },
      { inset: 0.895, yMix: 0.0 },
    ];
    let prev = [p0, p1];
    let prevUv = [[uv0x, uv0y], [uv1x, uv1y]];
    rings.forEach((r) => {
      const q0 = [p0[0] * r.inset, 0.008 + (p0[1] - 0.008) * r.yMix, p0[2] * (0.98 + 0.02 * r.yMix)];
      const q1 = [p1[0] * r.inset, 0.008 + (p1[1] - 0.008) * r.yMix, p1[2] * (0.98 + 0.02 * r.yMix)];
      const idx = positions.length / 3;
      positions.push(
        prev[0][0], prev[0][1], prev[0][2],
        prev[1][0], prev[1][1], prev[1][2],
        q0[0], q0[1], q0[2],
        q1[0], q1[1], q1[2]
      );
      uvs.push(prevUv[0][0], prevUv[0][1], prevUv[1][0], prevUv[1][1], uv0x, uv0y, uv1x, uv1y);
      if (!flip) {
        indices.push(idx, idx + 2, idx + 1, idx + 1, idx + 2, idx + 3);
      } else {
        indices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
      }
      prev = [q0, q1];
    });
  };
  for (let iv = 0; iv < segV; iv++) {
    addUndercutEdge(-1, iv / segV, -1, (iv + 1) / segV, false);
    addUndercutEdge(1, iv / segV, 1, (iv + 1) / segV, true);
  }
  for (let iu = 0; iu < segU; iu++) {
    addUndercutEdge((iu / segU) * 2 - 1, 0, ((iu + 1) / segU) * 2 - 1, 0, true);
    addUndercutEdge((iu / segU) * 2 - 1, 1, ((iu + 1) / segU) * 2 - 1, 1, false);
  }

  const shellGeo = new THREE.BufferGeometry();
  shellGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shellGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  shellGeo.setIndex(indices);
  shellGeo.computeVertexNormals();

  const shellMesh = new THREE.Mesh(shellGeo, bodyMat);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  g.add(shellMesh);

  // Tucked matte dark bottom chassis plate (y = 0.002 to 0.010)
  const baseShape = new THREE.Shape();
  for (let iv = 0; iv <= 28; iv++) {
    const v = iv / 28;
    const { xMin } = getBounds(v);
    const z = (v - 0.5) * L * 0.98;
    if (iv === 0) baseShape.moveTo(xMin * 0.895, -z);
    else baseShape.lineTo(xMin * 0.895, -z);
  }
  for (let iv = 28; iv >= 0; iv--) {
    const v = iv / 28;
    const { xMax } = getBounds(v);
    const z = (v - 0.5) * L * 0.98;
    baseShape.lineTo(xMax * 0.895, -z);
  }
  baseShape.closePath();
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, { depth: 0.008, bevelEnabled: false });
  baseGeo.rotateX(-Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, chassisDarkMat);
  baseMesh.position.y = 0.002;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Soft grounded oval contact shadow beneath mouse (zero boxy edges!)
  const aoMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const mouseAO = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.54), aoMat);
  mouseAO.rotation.x = -Math.PI / 2;
  mouseAO.position.set(-0.012, 0.0006, 0.004);
  g.add(mouseAO);

  // 4 rounded PTFE Teflon glide feet flush at y = 0.001
  [
    [-0.042, -0.118, 0.056, 0.02],
    [0.036, -0.114, 0.048, 0.02],
    [-0.086, 0.006, 0.02, 0.078],
    [0.0, 0.118, 0.09, 0.02],
  ].forEach(([sx, sz, sw, sd]) => {
    const skate = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.0025, sd), ptfeMat);
    skate.position.set(sx, 0.00125, sz);
    g.add(skate);
  });

  // Darkfield 8K optical sensor glass ring underneath
  const sensorRing = new THREE.Mesh(new THREE.RingGeometry(0.01, 0.018, 22), chromeMat);
  sensorRing.rotation.x = Math.PI / 2;
  sensorRing.position.set(0.0, 0.001, -0.01);
  g.add(sensorRing);
  const sensorGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.01, 18),
    new THREE.MeshPhysicalMaterial({ color: '#0a2239', roughness: 0.05, metalness: 0.4, clearcoat: 1 })
  );
  sensorGlass.rotation.x = Math.PI / 2;
  sensorGlass.position.set(0.0, 0.0012, -0.01);
  g.add(sensorGlass);

  // Gleaming machined MagSpeed steel scroll wheel tucked ~58% inside the carved dark groove
  const wheelPos = getShellPos(0, 0.25);
  const wheelGrp = new THREE.Group();
  const magWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.0175, 40), wheelMat);
  magWheel.rotation.z = Math.PI / 2;
  const fGeo = new THREE.CylinderGeometry(0.0246, 0.0246, 0.0022, 40);
  const fL = new THREE.Mesh(fGeo, chromeMat);
  fL.rotation.z = Math.PI / 2;
  fL.position.x = -0.0092;
  const fR = fL.clone();
  fR.position.x = 0.0092;
  wheelGrp.add(magWheel, fL, fR);
  // Subtle dark lower cradle well lining (strictly UNDERNEATH the wheel, never arching above!)
  const wellBottom = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 0.068), chassisDarkMat);
  wellBottom.position.set(0, -0.015, 0);
  wellBottom.rotation.x = -0.22;
  wheelGrp.add(wellBottom);
  wheelGrp.position.set(0, wheelPos[1] + 0.012, wheelPos[2]);
  g.add(wheelGrp);

  // Tangent-aligned rounded capsule Mode-Shift pill button nestled dead-center behind scroll wheel
  const modeP = getShellPos(0, 0.405);
  const modeN = getShellNormal(0, 0.405);
  const modeGrp = new THREE.Group();
  const modeBezel = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, 0.017, 6, 16), chassisDarkMat);
  modeBezel.rotation.x = Math.PI / 2;
  modeBezel.scale.set(1.05, 1, 0.42);
  const modeCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.0044, 0.013, 6, 16), chromeMat);
  modeCap.rotation.x = Math.PI / 2;
  modeCap.scale.set(1.0, 1, 0.48);
  modeCap.position.y = 0.0018;
  modeGrp.add(modeBezel, modeCap);
  modeGrp.position.set(modeP[0], modeP[1] + 0.0005, modeP[2]);
  modeGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), modeN);
  g.add(modeGrp);

  // Helper to place a sleek tangent-aligned hardware piece cleanly onto the left curved wall
  const placeOnSurface = (u, v, obj, sink = 0) => {
    const p = getShellPos(u, v);
    const n = getShellNormal(u, v);
    obj.position.set(p[0] + n.x * sink, p[1] + n.y * sink, p[2] + n.z * sink);
    obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    g.add(obj);
  };

  // Sculpted matte-black horizontal eyebrow bezel + half-recessed knurled thumb wheel
  const thumbWheelGrp = new THREE.Group();
  const twBezel = new THREE.Mesh(new THREE.CapsuleGeometry(0.0115, 0.032, 6, 18), chassisDarkMat);
  twBezel.rotation.x = Math.PI / 2;
  twBezel.scale.set(0.95, 1, 0.72);
  const twDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.0102, 0.0102, 0.038, 28), wheelMat);
  twDrum.rotation.x = Math.PI / 2;
  twDrum.position.set(-0.0025, 0.0048, 0);
  thumbWheelGrp.add(twBezel, twDrum);
  placeOnSurface(-0.72, 0.415, thumbWheelGrp, -0.002);

  // Two sleek rounded capsule Back & Forward buttons aligned seamlessly to the curved wall
  [0.545, 0.635].forEach((bv) => {
    const bGrp = new THREE.Group();
    const bCap = new THREE.Mesh(new THREE.CapsuleGeometry(0.0056, 0.018, 6, 14), chassisDarkMat);
    bCap.rotation.x = Math.PI / 2;
    bCap.scale.set(1.0, 1, 0.52);
    bGrp.add(bCap);
    placeOnSurface(-0.72, bv, bGrp, 0.001);
  });

  // Subtle green power/battery LED dot flush above thumb ridge
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.0036, 12), new THREE.MeshBasicMaterial({ color: '#22c55e' }));
  led.rotation.x = -Math.PI / 2;
  placeOnSurface(-0.56, 0.48, led, 0.0018);

  // Rounded pill USB-C charging port tucked flush into the broad curved front nose lip
  const portGrp = new THREE.Group();
  const portOuter = new THREE.Mesh(new THREE.CapsuleGeometry(0.0058, 0.018, 6, 14), chromeMat);
  portOuter.rotation.z = Math.PI / 2;
  portOuter.scale.set(1, 1, 0.55);
  const portInner = new THREE.Mesh(new THREE.CapsuleGeometry(0.0036, 0.014, 6, 14), new THREE.MeshBasicMaterial({ color: '#090b0f' }));
  portInner.rotation.z = Math.PI / 2;
  portInner.position.z = -0.0018;
  portGrp.add(portOuter, portInner);
  portGrp.position.set(0, 0.025, -L / 2 + 0.001);
  g.add(portGrp);

  // Companion Logi Bolt nano USB wireless receiver with subtle shadow decal
  const rxGrp = new THREE.Group();
  const rxAO = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.09), aoMat);
  rxAO.rotation.x = -Math.PI / 2;
  rxAO.position.set(0, 0.0006, -0.01);
  const rxShell = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.015, 0.024), chassisDarkMat);
  rxShell.position.y = 0.0075;
  rxShell.castShadow = true;
  const rxMetal = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.0105, 0.027), chromeMat);
  rxMetal.position.set(0, 0.0068, -0.023);
  const rxPort = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.004, 0.004), new THREE.MeshBasicMaterial({ color: '#1b1f24' }));
  rxPort.position.set(0, 0.0068, -0.036);
  rxGrp.add(rxAO, rxShell, rxMetal, rxPort);
  rxGrp.position.set(0.165, 0, 0.075);
  rxGrp.rotation.y = -0.35;
  g.add(rxGrp);

  return { group: g, tintMaterials: [bodyMat], features: {}, availableActions: [] };
}

function buildHeadset(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#24272d', 0.24, 0.42);
  const leatherMat = new THREE.MeshStandardMaterial({ color: '#1b1d21', roughness: 0.72 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#5c3e27', roughness: 0.48 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d6a94f', metalness: 0.9, roughness: 0.2 });

  // Solid walnut stand base with brass inlay ring + curved cradle
  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.032, 32), walnutMat);
  standBase.position.y = 0.016;
  standBase.castShadow = true;
  g.add(standBase);
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.188, 0.007, 10, 40), brassMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.032;
  g.add(baseRing);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.56, 16), brassMat);
  pole.position.y = 0.3;
  g.add(pole);
  const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.022, 0.09), leatherMat);
  cradle.position.y = 0.58;
  g.add(cradle);

  // Padded headband arch
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.029, 16, 44, Math.PI), bodyMat);
  band.position.y = 0.4;
  band.castShadow = true;
  g.add(band);

  // Adjustable metal yokes & oval memory-foam earcups with outer gold acoustic rings
  for (const sx of [-1, 1]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.145, 12), brassMat);
    stem.position.set(sx * 0.18, 0.345, 0);
    g.add(stem);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.102, 0.068, 32), bodyMat);
    cup.rotation.z = Math.PI / 2;
    cup.scale.set(1.18, 1, 0.92);
    cup.position.set(sx * 0.168, 0.25, 0);
    cup.castShadow = true;
    g.add(cup);

    const accentRing = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.005, 10, 32), brassMat);
    accentRing.rotation.y = Math.PI / 2;
    accentRing.scale.set(0.92, 1.18, 1);
    accentRing.position.set(sx * 0.203, 0.25, 0);
    g.add(accentRing);

    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.025, 14, 32), leatherMat);
    cushion.rotation.y = Math.PI / 2;
    cushion.scale.set(0.92, 1.16, 1);
    cushion.position.set(sx * 0.132, 0.25, 0);
    g.add(cushion);
  }
  return { group: g, tintMaterials: [bodyMat], features: {}, availableActions: [] };
}

function buildDockSSD(product) {
  const g = new THREE.Group();
  const ssdMat = makeChassisMat(product.colors?.[0]?.hex || '#4b515b', 0.24, 0.62);
  const aluMat = makeChassisMat('#c2c8d0', 0.88, 0.24);
  const darkMat = new THREE.MeshStandardMaterial({ color: '#181c22', roughness: 0.42 });

  // Rugged ribbed NVMe T7 Shield SSD
  const ssd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.056, 0.4), ssdMat);
  ssd.position.set(-0.2, 0.028, 0.06);
  ssd.rotation.y = 0.28;
  ssd.castShadow = true;
  g.add(ssd);
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.024), darkMat);
    rib.position.set(-0.2 + Math.sin(0.28) * i * 0.068, 0.058, 0.06 + Math.cos(0.28) * i * 0.068);
    rib.rotation.y = 0.28;
    g.add(rib);
  }
  // Activity LED dot on SSD edge
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.008, 10), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
  led.rotation.x = -Math.PI / 2;
  led.position.set(-0.18, 0.058, 0.24);
  g.add(led);

  // Curved USB-C cable connecting SSD to aluminum hub
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.028, -0.13),
    new THREE.Vector3(-0.02, 0.022, -0.22),
    new THREE.Vector3(0.12, 0.024, -0.16),
    new THREE.Vector3(0.16, 0.025, -0.09),
  ]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.008, 8, false), darkMat);
  g.add(cable);

  // Brushed Aluminum 7-in-1 Hub with recessed HDMI/USB/SD ports
  const hub = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.052, 0.155), aluMat);
  hub.position.set(0.22, 0.026, -0.02);
  hub.rotation.y = -0.24;
  hub.castShadow = true;
  g.add(hub);
  for (let i = 0; i < 5; i++) {
    const pw = i === 0 ? 0.058 : i === 4 ? 0.044 : 0.038;
    const port = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.022, 0.016), darkMat);
    const ox = -0.15 + i * 0.076;
    port.position.set(0.22 + ox * Math.cos(-0.24), 0.026, -0.02 - ox * Math.sin(-0.24) + 0.076);
    port.rotation.y = -0.24;
    g.add(port);
  }

  return { group: g, tintMaterials: [ssdMat], features: {}, availableActions: [] };
}

function buildPrinter(product) {
  const g = new THREE.Group();
  const isInk = product.modelType === 'printer-inktank';
  const isPOS = product.modelType === 'printer-pos';
  const baseColor = product.colors?.[0]?.hex || (isInk ? '#282c32' : '#eceef1');
  const chassisMat = makeChassisMat(baseColor, 0.12, 0.36);
  const darkMat = new THREE.MeshStandardMaterial({ color: '#242930', roughness: 0.45, metalness: 0.25 });
  const paperMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 });

  if (isPOS) {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.44), chassisMat);
    body.position.y = 0.17;
    body.castShadow = true;
    g.add(body);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.04), darkMat);
    slot.position.set(0, 0.31, 0.14);
    g.add(slot);
    // Printed receipt emerging
    const receipt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.006), paperMat);
    receipt.position.set(0, 0.38, 0.14);
    receipt.rotation.x = -0.18;
    g.add(receipt);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.018, 0.015), new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#22c55e', emissiveIntensity: 1.8 }));
    led.position.set(0.11, 0.22, 0.222);
    g.add(led);
    return { group: g, tintMaterials: [chassisMat], features: {}, availableActions: [] };
  }

  // Multifunction Laser or InkTank
  const w = isInk ? 0.94 : 1.05;
  const h = isInk ? 0.46 : 0.72;
  const d = isInk ? 0.78 : 0.82;

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), chassisMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Dark output tray recess
  const tray = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.08, 0.24), darkMat);
  tray.position.set(0, h * 0.56, d / 2 - 0.08);
  g.add(tray);

  // Printed paper sheet sticking out
  const outPaper = new THREE.Mesh(new THREE.BoxGeometry(w * 0.48, 0.012, 0.32), paperMat);
  outPaper.position.set(0, h * 0.56, d / 2 + 0.08);
  g.add(outPaper);

  // Lower paper cassette (LaserJet) or CMYK front ink tank windows (EcoTank)
  if (isInk) {
    const tankColors = ['#18181b', '#06b6d4', '#ec4899', '#eab308'];
    tankColors.forEach((col, i) => {
      const tank = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.16, 0.025),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.22, metalness: 0.1, emissive: col, emissiveIntensity: 0.18 })
      );
      tank.position.set(0.18 + i * 0.068, 0.16, d / 2 + 0.008);
      g.add(tank);
    });
    // Rear vertical paper stack
    const rearPaper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.04), paperMat);
    rearPaper.position.set(0, h + 0.15, -d / 2 + 0.08);
    rearPaper.rotation.x = -0.22;
    g.add(rearPaper);
  } else {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.16, 0.03), darkMat);
    drawer.position.set(0, 0.14, d / 2 + 0.005);
    g.add(drawer);
  }

  // Tilted LCD Control Panel
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.06), darkMat);
  panel.position.set(-w * 0.24, h * 0.86, d / 2 + 0.035);
  panel.rotation.x = -0.45;
  g.add(panel);
  const lcd = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.085),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9 })
  );
  lcd.position.set(-w * 0.24, h * 0.86, d / 2 + 0.068);
  lcd.rotation.x = -0.45;
  g.add(lcd);

  // Articulated Scanner Lid Pivot
  const scannerLidPivot = new THREE.Group();
  scannerLidPivot.position.set(0, h, -d / 2 + 0.04);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.09, d * 0.94), chassisMat);
  lid.position.set(0, 0.045, d * 0.45);
  lid.castShadow = true;
  scannerLidPivot.add(lid);

  const adf = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.08, d * 0.42), darkMat);
  adf.position.set(-0.08, 0.11, d * 0.45);
  scannerLidPivot.add(adf);

  // Flatbed scan glass visible when opened
  const glassDeck = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.84, d * 0.72),
    new THREE.MeshStandardMaterial({ color: '#9ed6f5', roughness: 0.1, metalness: 0.4 })
  );
  glassDeck.rotation.x = -Math.PI / 2;
  glassDeck.position.set(0, h + 0.004, 0);
  g.add(glassDeck);

  g.add(scannerLidPivot);

  return {
    group: g,
    tintMaterials: [chassisMat],
    features: { scannerLidPivot, scannerOpen: false, targetScanAngle: 0 },
    availableActions: ['scanLid'],
  };
}

function buildRouter(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#232830', 0.42, 0.38);
  const accentMat = new THREE.MeshStandardMaterial({ color: '#d8a94f', metalness: 0.8, roughness: 0.25 });

  // Faceted futuristic chassis
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 8), bodyMat);
  base.position.y = 0.06;
  base.scale.set(1.25, 1, 0.92);
  base.castShadow = true;
  g.add(base);

  const topTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.05, 8), accentMat);
  topTrim.position.y = 0.135;
  topTrim.scale.set(1.22, 1, 0.88);
  g.add(topTrim);

  // Status LED strip
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.015, 0.02),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 2.0 })
  );
  ledStrip.position.set(0, 0.08, 0.415);
  g.add(ledStrip);

  // 8 high-gain antennas around back & sides
  const antAngles = [-1.9, -1.45, -1.0, -0.5, 0.5, 1.0, 1.45, 1.9];
  antAngles.forEach((a) => {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.56, 8), bodyMat);
    ant.position.set(Math.sin(a) * 0.46, 0.32, -Math.cos(a) * 0.34);
    ant.rotation.z = -Math.sin(a) * 0.2;
    ant.rotation.x = -Math.cos(a) * 0.18;
    ant.castShadow = true;
    g.add(ant);
  });

  // Animated pulsing 3D Wi-Fi wave rings
  const wifiRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.01, 10, 40),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.32 + i * 0.05;
    ring.userData.phase = i * (Math.PI * 2) / 3;
    g.add(ring);
    wifiRings.push(ring);
  }

  return {
    group: g,
    tintMaterials: [bodyMat],
    features: { wifiRings, wifiActive: true },
    availableActions: ['wifiPulse'],
  };
}

function buildSwitch(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#cfd4da', 0.8, 0.28);
  const darkMat = new THREE.MeshStandardMaterial({ color: '#242930', roughness: 0.45 });

  // Display cradle ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.36), darkMat);
    ear.position.set(sx * 0.94, 0.08, 0);
    g.add(ear);
  }

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.22, 0.62), bodyMat);
  chassis.position.y = 0.16;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  g.add(chassis);

  // Crisp 24-port RJ45 front panel texture
  const front = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 0.2),
    new THREE.MeshStandardMaterial({ map: createSwitchPanelTexture(), roughness: 0.32, metalness: 0.5 })
  );
  front.position.set(0, 0.16, 0.313);
  g.add(front);

  // Blinking live activity LEDs
  const blinkers = [];
  for (let i = 0; i < 10; i++) {
    const ledMat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? '#22c55e' : '#38bdf8' });
    const dot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.014, 0.008), ledMat);
    dot.position.set(-0.52 + i * 0.1, 0.22, 0.318);
    g.add(dot);
    blinkers.push({ mat: ledMat, seed: i * 1.73 });
  }

  return {
    group: g,
    tintMaterials: [bodyMat],
    features: { blinkers },
    availableActions: [],
  };
}

function buildAccessPoint(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#f1f3f5', 0.15, 0.34);

  // Sleek tilted stand to show the architectural dome face
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 24), new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.5 }));
  stand.position.y = 0.04;
  g.add(stand);

  const domeGroup = new THREE.Group();
  domeGroup.position.y = 0.42;
  domeGroup.rotation.x = 0.65;

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.095, 48), bodyMat);
  disc.castShadow = true;
  domeGroup.add(disc);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.016, 12, 48),
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 2.2 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.052;
  domeGroup.add(ring);

  const wifiRings = [];
  for (let i = 0; i < 2; i++) {
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.01, 10, 44),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.4 })
    );
    wave.rotation.x = Math.PI / 2;
    wave.position.y = 0.08;
    wave.userData.phase = i * Math.PI;
    domeGroup.add(wave);
    wifiRings.push(wave);
  }
  g.add(domeGroup);

  return {
    group: g,
    tintMaterials: [bodyMat],
    features: { wifiRings, wifiActive: true },
    availableActions: ['wifiPulse'],
  };
}

export function disposeObject3D(root) {
  if (!root) return;
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  root.traverse((obj) => {
    if (obj.geometry) geometries.add(obj.geometry);
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        materials.add(m);
        ['map', 'emissiveMap', 'roughnessMap', 'bumpMap', 'normalMap', 'metalnessMap', 'alphaMap'].forEach((k) => {
          if (m[k]) textures.add(m[k]);
        });
      });
    }
  });

  textures.forEach((tex) => tex.dispose?.());
  materials.forEach((m) => m.dispose?.());
  geometries.forEach((geo) => geo.dispose?.());
}

function createStandCardTexture(product, statusText = '') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 600;
  const ctx = c.getContext('2d');

  // Deep obsidian architectural card gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 600);
  grad.addColorStop(0, '#171c22');
  grad.addColorStop(0.55, '#20262f');
  grad.addColorStop(1, '#111519');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 600);

  // Subtle gold inner border
  ctx.strokeStyle = '#c8a15a';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 560);

  // Brand top tag
  ctx.fillStyle = '#c8a15a';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PITORY COMPUTER', 256, 76);

  // Prism-P minimal mark
  ctx.strokeStyle = '#e5c98b';
  ctx.lineWidth = 5;
  ctx.strokeRect(206, 128, 100, 100);
  ctx.fillStyle = '#f5f2eb';
  ctx.font = '700 64px system-ui, sans-serif';
  ctx.fillText('P', 256, 200);
  // Ethiopian tricolor accent strip
  ctx.fillStyle = '#078930';
  ctx.fillRect(216, 214, 26, 6);
  ctx.fillStyle = '#fcdd09';
  ctx.fillRect(243, 214, 26, 6);
  ctx.fillStyle = '#da121a';
  ctx.fillRect(270, 214, 26, 6);

  // Product brand & wrapped title (up to 3 clean lines)
  ctx.fillStyle = '#9aa4b2';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText(String(product.brand || 'PITORY').toUpperCase().slice(0, 24), 256, 304);

  ctx.fillStyle = '#f8f7f3';
  ctx.font = '700 32px system-ui, sans-serif';
  const words = String(product.name || 'New Product').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (test.length > 18 && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length === 2) break;
    } else {
      cur = test;
    }
  }
  if (cur && lines.length < 3) lines.push(cur);
  // Append remaining words onto line 3 (truncated safely) if early break occurred
  if (lines.length === 2 && cur) {
    const used = lines.join(' ').length;
    const rest = String(product.name || '').slice(used).trim();
    if (rest) lines.push(rest);
  }
  lines.slice(0, 3).forEach((ln, idx) => ctx.fillText(ln.slice(0, 22), 256, 356 + idx * 42, 430));

  if (statusText) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(statusText, 256, 514);
  } else {
    ctx.fillStyle = '#c8a15a';
    ctx.font = '600 19px system-ui, sans-serif';
    ctx.fillText('SHOWROOM DISPLAY', 256, 514);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildPhotoStand(product, statusText = '') {
  const g = new THREE.Group();
  const baseColor = product.colors?.[0]?.hex || '#232830';
  const plinthMat = makeChassisMat(baseColor, 0.32, 0.42);
  const brassMat = makeChassisMat('#c8a15a', 0.86, 0.24);
  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: '#eef6ff',
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  // Weighted base plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.055, 0.56), plinthMat);
  plinth.position.y = 0.028;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  g.add(plinth);

  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.975, 0.014, 0.575), brassMat);
  brassTrim.position.y = 0.054;
  g.add(brassTrim);

  // Tilted easel pivot
  const panelPivot = new THREE.Group();
  panelPivot.position.set(0, 0.06, -0.02);
  panelPivot.rotation.x = -0.14;

  const panelW = 0.88;
  const panelH = 1.04;
  const panelCenterY = panelH / 2 + 0.02;

  // Rear protective acrylic block
  const acrylic = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.08, panelH + 0.08, 0.036), acrylicMat);
  acrylic.position.set(0, panelCenterY, -0.016);
  acrylic.castShadow = true;
  panelPivot.add(acrylic);

  // Brass side clamping pins
  for (const sx of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.075, 16), brassMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(sx * (panelW / 2 - 0.02), panelH - 0.04, 0);
    panelPivot.add(pin);
  }

  // Fallback / branded front card
  const fallbackTex = createStandCardTexture(product, statusText);
  const frontMat = new THREE.MeshStandardMaterial({
    map: fallbackTex,
    roughness: 0.28,
    metalness: 0.04,
  });
  const frontPlane = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), frontMat);
  frontPlane.position.set(0, panelCenterY, 0.008);
  panelPivot.add(frontPlane);

  // Back side matching branded card (looks finished on 360° spin)
  const backMat = new THREE.MeshStandardMaterial({
    map: createStandCardTexture(product),
    roughness: 0.35,
    metalness: 0.06,
  });
  const backPlane = new THREE.Mesh(new THREE.PlaneGeometry(panelW, panelH), backMat);
  backPlane.rotation.y = Math.PI;
  backPlane.position.set(0, panelCenterY, -0.036);
  panelPivot.add(backPlane);

  // Warm gold bottom support lip
  const lip = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.06, 0.022, 0.06), brassMat);
  lip.position.set(0, 0.018, 0.004);
  panelPivot.add(lip);

  g.add(panelPivot);

  // Load real product photo if present (URL or compressed base64 data URI)
  const imgSrc = typeof product.imageUrl === 'string' ? product.imageUrl.trim() : '';
  const isSafeRemoteImg = imgSrc.length <= 1000 && /^https:\/\/[^\s/@:]+(\.[^\s/@:]+)+(:[0-9]{1,5})?([/?#]\S*)?$/.test(imgSrc);
  const isSafeDataImg = imgSrc.length <= 350000 && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(imgSrc);
  if (imgSrc && (isSafeRemoteImg || isSafeDataImg)) {
    const applyLoadedTex = (tex) => {
      if (!g.parent) {
        tex.dispose?.();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const img = tex.image;
      if (img && img.width && img.height) {
        const aspect = img.width / img.height;
        const maxW = panelW * 0.94;
        const maxH = panelH * 0.94;
        let fitW = maxW;
        let fitH = maxW / aspect;
        if (fitH > maxH) {
          fitH = maxH;
          fitW = maxH * aspect;
        }
        // Clean gallery backing for transparent/non-matching aspect photos
        const backing = new THREE.Mesh(
          new THREE.PlaneGeometry(panelW, panelH),
          new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 0.35 })
        );
        backing.userData.productId = product.id;
        backing.position.set(0, panelCenterY, 0.006);
        panelPivot.add(backing);

        frontPlane.geometry.dispose();
        frontPlane.geometry = new THREE.PlaneGeometry(fitW, fitH);
        frontPlane.position.set(0, panelCenterY, 0.012);
      }
      const prevMap = frontMat.map;
      frontMat.map = tex;
      frontMat.needsUpdate = true;
      if (prevMap && prevMap !== tex) prevMap.dispose?.();
    };

    if (imgSrc.startsWith('data:image/')) {
      const img = new Image();
      img.onload = () => {
        if (!g.parent) return;
        const tex = new THREE.Texture(img);
        tex.needsUpdate = true;
        applyLoadedTex(tex);
      };
      img.src = imgSrc;
    } else {
      imageLoader.load(imgSrc, applyLoadedTex, undefined, () => {
        // Keep branded fallback card silently if external URL blocks CORS or 404s
      });
    }
  }

  return {
    group: g,
    tintMaterials: [plinthMat],
    features: {},
    availableActions: [],
  };
}

function buildCustomGLB(product, options = {}) {
  const g = new THREE.Group();
  const baseColor = product.colors?.[0]?.hex || '#1e2329';
  const puckMat = makeChassisMat(baseColor, 0.45, 0.35);
  const brassMat = makeChassisMat('#c8a15a', 0.86, 0.24);

  // Sleek display turntable puck under custom 3D model
  const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.6, 0.04, 36), puckMat);
  puck.position.y = 0.02;
  puck.castShadow = true;
  puck.receiveShadow = true;
  g.add(puck);

  const ringTrim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.008, 12, 48), brassMat);
  ringTrim.rotation.x = Math.PI / 2;
  ringTrim.position.y = 0.039;
  g.add(ringTrim);

  // Placeholder card shown immediately while GLB downloads (or if URL missing)
  const url = typeof product.modelUrl === 'string' ? product.modelUrl.trim() : '';
  const hasValidUrl = url.length <= 1000 && /^https:\/\/[^\s/@:]+(\.[^\s/@:]+)+(:[0-9]{1,5})?([/?#]\S*)?$/.test(url);

  let fallbackStand = buildPhotoStand(product, hasValidUrl ? 'LOADING 3D MODEL…' : 'ADD .GLB URL IN ADMIN');
  g.add(fallbackStand.group);

  const notifyReady = () => {
    g.traverse((obj) => {
      if (obj.isMesh) obj.userData.productId = product.id;
    });
    options?.onAsyncReady?.();
  };

  if (hasValidUrl) {
    gltfLoader.load(
      url,
      (gltf) => {
        const model = gltf.scene || gltf.scenes?.[0];
        if (!model) return;
        if (!g.parent) {
          disposeObject3D(model);
          return;
        }

        // Normalize model size to fit neatly on the showroom table
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const targetSize = 1.05;
        const scale = targetSize / maxDim;
        model.scale.setScalar(scale);

        // Recompute bounds after scaling and seat bottom flush on puck top (y=0.042)
        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);
        model.position.x -= scaledCenter.x;
        model.position.z -= scaledCenter.z;
        model.position.y += 0.042 - scaledBox.min.y;

        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (m && 'envMapIntensity' in m) m.envMapIntensity = 1.0;
            });
          }
        });

        // Swap out temporary loading card for the real 3D model
        if (fallbackStand) {
          g.remove(fallbackStand.group);
          disposeObject3D(fallbackStand.group);
          fallbackStand = null;
        }
        g.add(model);
        notifyReady();
      },
      undefined,
      (err) => {
        if (!g.parent) return;
        console.warn('Custom GLB failed to load, showing display stand fallback:', err?.message || err);
        if (fallbackStand) {
          g.remove(fallbackStand.group);
          disposeObject3D(fallbackStand.group);
        }
        fallbackStand = buildPhotoStand(product, product.imageUrl ? '' : '3D URL UNAVAILABLE');
        g.add(fallbackStand.group);
        notifyReady();
      }
    );
  }

  return {
    group: g,
    tintMaterials: [puckMat],
    features: {},
    availableActions: [],
  };
}

export function createProductModel(product, options = {}) {
  let built;
  switch (product.modelType) {
    case 'laptop-pro':
    case 'laptop-slim':
    case 'laptop-gaming':
    case 'laptop-business':
    case 'laptop-thinkpad':
      built = buildLaptop(product);
      break;
    case 'desktop-tower':
    case 'desktop-office':
      built = buildDesktop(product);
      break;
    case 'monitor':
      built = buildMonitor(product);
      break;
    case 'keyboard':
      built = buildKeyboard(product);
      break;
    case 'mouse':
      built = buildMouse(product);
      break;
    case 'headset':
      built = buildHeadset(product);
      break;
    case 'dock-ssd':
      built = buildDockSSD(product);
      break;
    case 'printer-laser':
    case 'printer-inktank':
    case 'printer-pos':
      built = buildPrinter(product);
      break;
    case 'router':
      built = buildRouter(product);
      break;
    case 'switch':
      built = buildSwitch(product);
      break;
    case 'ap-mesh':
      built = buildAccessPoint(product);
      break;
    case 'custom-glb':
      built = buildCustomGLB(product, options);
      break;
    case 'photo-stand':
      built = buildPhotoStand(product);
      break;
    default:
      built = buildLaptop(product);
  }

  // Tag all descendant meshes so raycasting maps straight back to product.id
  built.group.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.productId = product.id;
    }
  });
  built.group.userData.productId = product.id;
  built.product = product;
  return built;
}
