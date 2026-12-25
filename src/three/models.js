// Detailed Procedural 3D Hardware Models for Pitory Computer
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  createScreenTexture,
  createKeyboardTexture,
  createSwitchPanelTexture,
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
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#373b42', 0.24, 0.42);
  const gripMat = new THREE.MeshStandardMaterial({ color: '#1e2126', roughness: 0.82 });
  const metalMat = new THREE.MeshStandardMaterial({ color: '#cfd5dc', metalness: 0.94, roughness: 0.16 });

  // Matte lower skate base
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.115, 0.012, 24), gripMat);
  basePlate.scale.set(0.84, 1, 1.38);
  basePlate.position.y = 0.006;
  g.add(basePlate);

  // Sculpted ergonomic main arch shell
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.142, 28, 20), bodyMat);
  shell.scale.set(0.76, 0.54, 1.28);
  shell.position.y = 0.06;
  shell.castShadow = true;
  g.add(shell);

  // Split click divider seam
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.022, 0.14), gripMat);
  seam.position.set(0, 0.118, -0.09);
  seam.rotation.x = 0.35;
  g.add(seam);

  // Contoured thumb rest wing with rubberized ridge texture
  const wing = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.088, 0.024, 18), gripMat);
  wing.scale.set(0.78, 1, 1.6);
  wing.position.set(-0.088, 0.016, 0.025);
  g.add(wing);

  // Machined MagSpeed top steel scroll wheel + mode button
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.022, 22), metalMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(0, 0.122, -0.075);
  g.add(wheel);
  const dpiBtn = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.01, 0.028), metalMat);
  dpiBtn.position.set(0, 0.132, -0.032);
  g.add(dpiBtn);

  // Horizontal side thumb wheel + back/forward buttons
  const sideWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.044, 18), metalMat);
  sideWheel.rotation.x = Math.PI / 2;
  sideWheel.position.set(-0.082, 0.074, -0.01);
  g.add(sideWheel);
  for (let i = 0; i < 2; i++) {
    const sb = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.028), gripMat);
    sb.position.set(-0.086, 0.072, 0.035 + i * 0.034);
    g.add(sb);
  }

  // Tiny green power/battery indicator dot
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: '#22c55e' }));
  led.rotation.x = -Math.PI / 2;
  led.position.set(-0.055, 0.095, 0.01);
  g.add(led);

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

// ============ NEW REALISTIC 3D ACCESSORY MODELS ============

function buildWebcam(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#1f2329', 0.35, 0.38);
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d5dbe2', metalness: 0.92, roughness: 0.16 });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({ color: '#0d2538', roughness: 0.04, metalness: 0.25, clearcoat: 1.0 });

  // Mini weighted desk tripod base & articulated monitor clip mount
  const footBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 28), bodyMat);
  footBase.position.y = 0.0125;
  footBase.castShadow = true;
  g.add(footBase);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.28, 16), chromeMat);
  pole.position.y = 0.16;
  g.add(pole);

  // Rear folded monitor clip lip
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.18), bodyMat);
  clip.position.set(0, 0.29, -0.04);
  clip.rotation.x = 0.18;
  g.add(clip);

  // Sleek 4K camera pill body
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.15), bodyMat);
  head.position.set(0, 0.36, 0);
  head.castShadow = true;
  g.add(head);

  // Recessed multi-element glass lens barrel + blue AR coating ring
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.06, 0.04, 28), chromeMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.36, 0.072);
  g.add(barrel);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.044, 24), lensGlassMat);
  lens.position.set(0, 0.36, 0.094);
  g.add(lens);

  // Active white recording LED + stereo mic pinholes
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.009, 12), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
  led.position.set(0.095, 0.39, 0.077);
  g.add(led);
  for (const mx of [-0.155, 0.155]) {
    const mic = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.01), chromeMat);
    mic.position.set(mx, 0.36, 0.076);
    g.add(mic);
  }
  return { group: g, tintMaterials: [bodyMat], features: {}, availableActions: [] };
}

function buildSpeaker(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#1f2937', 0.12, 0.78);
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.85 });
  const accentMat = new THREE.MeshStandardMaterial({ color: '#ea580c', metalness: 0.45, roughness: 0.32 });

  // Horizontal angled rubberized base stand strip
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.16), rubberMat);
  foot.position.y = 0.0125;
  g.add(foot);

  // Woven-mesh cylindrical JBL-style body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.68, 36), bodyMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.17;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Molded end-bumpers & glossy dual passive bass radiators with orange accent ring
  for (const sx of [-1, 1]) {
    const bumper = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.018, 12, 32), rubberMat);
    bumper.rotation.y = Math.PI / 2;
    bumper.position.set(sx * 0.338, 0.17, 0);
    g.add(bumper);

    const radRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 10, 28), accentMat);
    radRing.rotation.y = Math.PI / 2;
    radRing.position.set(sx * 0.352, 0.17, 0);
    g.add(radRing);

    const radiator = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), rubberMat);
    radiator.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    radiator.position.set(sx * 0.348, 0.17, 0);
    g.add(radiator);
  }

  // Front orange logo badge & glowing white battery LED bar
  const logoBadge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.068, 0.012), accentMat);
  logoBadge.position.set(0, 0.17, 0.158);
  g.add(logoBadge);
  const battLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.01, 0.008),
    new THREE.MeshBasicMaterial({ color: '#f8fafc' })
  );
  battLed.position.set(0, 0.06, 0.12);
  g.add(battLed);

  // Tactile top control buttons (-, +, Play, BT)
  for (let i = -1.5; i <= 1.5; i += 1) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.03), rubberMat);
    btn.position.set(i * 0.085, 0.328, 0.01);
    g.add(btn);
  }

  return { group: g, tintMaterials: [bodyMat], features: {}, availableActions: [] };
}

function buildLaptopStand(product) {
  const g = new THREE.Group();
  const aluMat = makeChassisMat(product.colors?.[0]?.hex || '#cbd2da', 0.9, 0.22);
  const padMat = new THREE.MeshStandardMaterial({ color: '#262b33', roughness: 0.88 });

  // Heavy CNC aluminum base plate + anti-slip feet
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.02, 0.48), aluMat);
  base.position.y = 0.01;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Z-frame dual angled riser arms
  for (const sx of [-0.19, 0.19]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.46, 0.028), aluMat);
    arm.position.set(sx, 0.2, 0.01);
    arm.rotation.x = 0.72;
    arm.castShadow = true;
    g.add(arm);

    const hingeB = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.052, 16), aluMat);
    hingeB.rotation.z = Math.PI / 2;
    hingeB.position.set(sx, 0.04, 0.16);
    g.add(hingeB);

    const hingeT = hingeB.clone();
    hingeT.position.set(sx, 0.37, -0.14);
    g.add(hingeT);
  }

  // Angled ventilated top cradle plate + silicone strips + front stopper hooks
  const cradle = new THREE.Group();
  cradle.position.set(0, 0.37, 0);
  cradle.rotation.x = 0.36;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.018, 0.5), aluMat);
  deck.castShadow = true;
  cradle.add(deck);

  // Ventilation cutout bars (simulated dark inset slots)
  for (let i = -1; i <= 1; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.24), padMat);
    vent.position.set(i * 0.14, 0, -0.02);
    cradle.add(vent);
  }

  // Anti-slip dark silicone pads & curved front laptop lip hooks
  for (const sx of [-0.26, 0.26]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.022, 0.4), padMat);
    strip.position.set(sx, 0.004, 0);
    cradle.add(strip);

    const hook = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.052, 0.018), aluMat);
    hook.position.set(sx, 0.026, 0.248);
    cradle.add(hook);
    const hookPad = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.042, 0.01), padMat);
    hookPad.position.set(sx, 0.026, 0.236);
    cradle.add(hookPad);
  }
  g.add(cradle);

  return { group: g, tintMaterials: [aluMat], features: {}, availableActions: [] };
}

function buildPowerBank(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#2c323b', 0.72, 0.3);
  const accentMat = new THREE.MeshStandardMaterial({ color: '#d4a64e', metalness: 0.9, roughness: 0.2 });

  // Upright vertical display stand lip
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.2), new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.5 }));
  stand.position.y = 0.011;
  g.add(stand);

  // Sleek anodized 140W GaN Power Bank body
  const brick = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.54, 0.16), bodyMat);
  brick.position.y = 0.29;
  brick.castShadow = true;
  g.add(brick);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.226, 0.02, 0.166), accentMat);
  trim.position.y = 0.54;
  g.add(trim);

  // Smart glowing OLED wattage/battery display panel
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 240;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090d12';
  ctx.fillRect(0, 0, 160, 240);
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 44px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('98%', 80, 74);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('140W', 80, 128);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = '18px monospace';
  ctx.fillText('OUT · PD3.1', 80, 164);
  ctx.fillStyle = '#34d399';
  ctx.fillRect(30, 190, 96, 18);
  const screenTex = new THREE.CanvasTexture(c);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const oled = new THREE.Mesh(
    new THREE.PlaneGeometry(0.15, 0.22),
    new THREE.MeshStandardMaterial({ map: screenTex, emissiveMap: screenTex, emissive: '#ffffff', emissiveIntensity: 0.9 })
  );
  oled.position.set(0, 0.36, 0.082);
  g.add(oled);

  // Top dual USB-C & USB-A port bay
  for (let i = -1; i <= 1; i++) {
    const port = new THREE.Mesh(
      new THREE.BoxGeometry(i === 1 ? 0.042 : 0.028, 0.012, 0.018),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
    );
    port.position.set(i * 0.055, 0.562, 0);
    g.add(port);
  }

  return { group: g, tintMaterials: [bodyMat], features: {}, availableActions: [] };
}

function buildBackpack(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#2d3748', 0.12, 0.84);
  const trimMat = new THREE.MeshStandardMaterial({ color: '#181c24', roughness: 0.65 });
  const zipMat = new THREE.MeshStandardMaterial({ color: '#d4a64e', metalness: 0.85, roughness: 0.28 });

  // Main rounded ballistic-nylon pack shell
  const main = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.26), bodyMat);
  main.position.y = 0.37;
  main.castShadow = true;
  main.receiveShadow = true;
  g.add(main);

  // Curved top dome shoulder
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.52, 20), bodyMat);
  dome.rotation.z = Math.PI / 2;
  dome.position.set(0, 0.72, 0);
  g.add(dome);

  // Molded front anti-theft armor pocket + gold zipper line
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.08), trimMat);
  pocket.position.set(0, 0.31, 0.14);
  g.add(pocket);
  const zipper = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.014, 0.018), zipMat);
  zipper.position.set(0, 0.57, 0.145);
  g.add(zipper);
  const pull = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.055, 0.018), zipMat);
  pull.position.set(0.18, 0.54, 0.155);
  g.add(pull);

  // Stitched top carry handle
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 10, 20, Math.PI), trimMat);
  handle.position.set(0, 0.83, -0.02);
  g.add(handle);

  // Padded rear shoulder straps hinted behind
  for (const sx of [-0.14, 0.14]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.56, 0.032), trimMat);
    strap.position.set(sx, 0.38, -0.145);
    strap.rotation.x = 0.06;
    g.add(strap);
  }

  return { group: g, tintMaterials: [bodyMat], features: {}, availableActions: [] };
}

function buildCCTVCam(product) {
  const g = new THREE.Group();
  const bodyMat = makeChassisMat(product.colors?.[0]?.hex || '#f0f2f5', 0.25, 0.32);
  const darkMat = new THREE.MeshStandardMaterial({ color: '#171b22', roughness: 0.3 });
  const lensGlassMat = new THREE.MeshPhysicalMaterial({ color: '#091926', roughness: 0.04, metalness: 0.35, clearcoat: 1.0 });

  // White brushed aluminum base flange
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.055, 32), bodyMat);
  flange.position.y = 0.0275;
  flange.castShadow = true;
  g.add(flange);

  // Turret hemisphere housing
  const turret = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.65), bodyMat);
  turret.position.y = 0.04;
  turret.castShadow = true;
  g.add(turret);

  // Angled matte-black optical lens core & IR ring
  const lensGroup = new THREE.Group();
  lensGroup.position.set(0, 0.16, 0.08);
  lensGroup.rotation.x = -0.35;
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.06, 28), darkMat);
  bezel.rotation.x = Math.PI / 2;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.052, 24), lensGlassMat);
  lens.position.z = 0.032;
  const irRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.006, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#ef4444' })
  );
  irRing.position.z = 0.031;
  lensGroup.add(bezel, lens, irRing);
  g.add(lensGroup);

  // Subtle red HIKVISION accent badge on front lip
  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.018, 0.008),
    new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 })
  );
  badge.position.set(0, 0.035, 0.236);
  g.add(badge);

  return { group: g, tintMaterials: [bodyMat], features: {}, availableActions: [] };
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
    case 'webcam':
      built = buildWebcam(product);
      break;
    case 'speaker':
      built = buildSpeaker(product);
      break;
    case 'laptop-stand':
      built = buildLaptopStand(product);
      break;
    case 'powerbank':
      built = buildPowerBank(product);
      break;
    case 'backpack':
      built = buildBackpack(product);
      break;
    case 'cctv-cam':
      built = buildCCTVCam(product);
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
