// Pitory Computer — Seated 3D Boss of the Shop (behind the center cashier desk)
// Uses the owner's real portrait photo bundled via Vite for the front facial contour,
// combined with a full 3D seated body wearing his exact plaid sherpa-lined jacket,
// brown botanical shirt, and two-tone silver/gold wristwatch from photo-2.jpg.
import * as THREE from 'three';
import bossPortraitUrl from '../assets/boss-portrait.jpg';
import {
  createPlaidFlannelTexture,
  createSherpaFleeceTexture,
  createBotanicalShirtTexture,
  createCurlyHairTexture,
} from './textures.js';

function createFeatheredFaceTexture(onReady) {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');

  // Warm base skin fallback while image decodes
  ctx.fillStyle = '#9c6844';
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    // Tight face crop inside photo-2.jpg — strictly forehead, eyes, nose, cheeks & full beard (ZERO wall background!)
    const sx = iw * 0.448;
    const sy = ih * 0.068;
    const sw = iw * 0.258;
    const sh = ih * 0.315;

    // Warm matching skin fill underneath
    ctx.clearRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(S * 0.5, S * 0.5, S * 0.44, S * 0.47, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, S * 0.04, S * 0.02, S * 0.92, S * 0.96);
    ctx.restore();

    // Generous soft radial feather so portrait melts seamlessly into the 3D head skin tone
    const vig = ctx.createRadialGradient(S * 0.5, S * 0.5, S * 0.28, S * 0.5, S * 0.5, S * 0.48);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.68, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, S, S);
    ctx.restore();

    tex.needsUpdate = true;
    onReady?.();
  };
  img.src = bossPortraitUrl;

  return tex;
}

export function buildShopBoss({ onTextureReady } = {}) {
  const root = new THREE.Group();
  root.name = 'shop-boss';

  const plaidTex = createPlaidFlannelTexture();
  const sherpaTex = createSherpaFleeceTexture();
  const shirtTex = createBotanicalShirtTexture();
  const hairTex = createCurlyHairTexture();
  const faceTex = createFeatheredFaceTexture(onTextureReady);

  // Calibrated warm skin tone matching photo-2.jpg under showroom lighting
  const skinMat = new THREE.MeshStandardMaterial({ color: '#c9936d', roughness: 0.65, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({
    color: '#1b1615',
    map: hairTex,
    bumpMap: hairTex,
    bumpScale: 0.008,
    roughness: 0.92,
  });
  const flannelMat = new THREE.MeshStandardMaterial({ map: plaidTex, roughness: 0.86, metalness: 0.02 });
  const sherpaMat = new THREE.MeshStandardMaterial({
    map: sherpaTex,
    bumpMap: sherpaTex,
    bumpScale: 0.01,
    roughness: 0.96,
    metalness: 0.0,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#212630', roughness: 0.86 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#181a1f', roughness: 0.52, metalness: 0.08 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#d4d8de', metalness: 0.92, roughness: 0.18 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d8aa4c', metalness: 0.92, roughness: 0.2 });

  // --- LOWER BODY (seated cleanly on chair cushion y = 0.5275, knees clear of desk) ---
  const hips = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.18, 6, 16), pantsMat);
  hips.rotation.z = Math.PI / 2;
  hips.scale.set(0.75, 1, 0.9);
  hips.position.set(0, 0.59, -0.04);
  hips.castShadow = true;
  root.add(hips);

  for (const sx of [-0.1, 0.1]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.074, 0.25, 6, 14), pantsMat);
    thigh.rotation.x = Math.PI / 2 - 0.04;
    thigh.position.set(sx, 0.595, 0.14);
    thigh.castShadow = true;
    root.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.34, 6, 14), pantsMat);
    shin.position.set(sx, 0.31, 0.295);
    shin.rotation.x = 0.06;
    shin.castShadow = true;
    root.add(shin);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.12, 6, 12), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.1, 1, 0.78);
    shoe.position.set(sx, 0.036, 0.34);
    shoe.castShadow = true;
    root.add(shoe);
  }

  // --- UPPER BODY (smooth sculpted shoulders & rounded torso — zero Minecraft box corners!) ---
  const upper = new THREE.Group();
  upper.position.set(0, 0.65, -0.06);
  upper.rotation.x = -0.04;
  root.add(upper);

  // Smooth full organic jacket torso (rounded shoulders tapering cleanly to waist)
  const jacketBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.195, 0.26, 10, 28), flannelMat);
  jacketBody.scale.set(1.18, 1.0, 0.66);
  jacketBody.position.set(0, 0.24, -0.01);
  jacketBody.castShadow = true;
  upper.add(jacketBody);

  // Sculpted shoulder slope blending chest smoothly into sleeves
  const shoulderBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.34, 10, 22), flannelMat);
  shoulderBridge.rotation.z = Math.PI / 2;
  shoulderBridge.scale.set(0.95, 1.0, 1.12);
  shoulderBridge.position.set(0, 0.39, -0.01);
  shoulderBridge.castShadow = true;
  upper.add(shoulderBridge);

  // Open front brown botanical shirt panel curving smoothly across chest
  const shirtFront = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.1, 0.39, 20, 1, false, -0.78, 1.56),
    shirtMat
  );
  shirtFront.scale.set(1.05, 1.0, 1.38);
  shirtFront.position.set(0, 0.22, 0.006);
  upper.add(shirtFront);

  // Subtle curved sherpa fleece lapels framing the open botanical shirt
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.33, 8, 16), sherpaMat);
    lapel.position.set(side * 0.088, 0.225, 0.112);
    lapel.rotation.z = side * -0.06;
    lapel.rotation.x = 0.08;
    lapel.scale.set(0.92, 1.0, 0.64);
    upper.add(lapel);
  }

  // Fluffy shearling collar wrapping cleanly behind the neck (open at front chest)
  const jCollar = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.028, 12, 24, Math.PI * 1.15), sherpaMat);
  jCollar.rotation.x = Math.PI / 2 + 0.14;
  jCollar.rotation.z = Math.PI * 0.925;
  jCollar.position.set(0, 0.455, -0.028);
  upper.add(jCollar);

  // --- RELAXED ARMS, SHERPA CUFFS, TWO-TONE WATCH & HANDS ---
  // Right arm (viewer's left) resting naturally along armrest
  const rArm = new THREE.Group();
  rArm.position.set(-0.225, 0.385, 0.01);
  const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.2, 8, 16), flannelMat);
  rUpper.position.set(-0.024, -0.13, 0.035);
  rUpper.rotation.set(0.28, 0, -0.12);
  rUpper.castShadow = true;
  const rFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.19, 8, 16), flannelMat);
  rFore.position.set(-0.036, -0.255, 0.175);
  rFore.rotation.set(Math.PI / 2 - 0.12, 0, -0.06);
  const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.019, 10, 18), sherpaMat);
  rCuff.position.set(-0.036, -0.27, 0.282);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), skinMat);
  rHand.scale.set(0.92, 0.72, 1.25);
  rHand.position.set(-0.034, -0.278, 0.34);
  rArm.add(rUpper, rFore, rCuff, rHand);
  upper.add(rArm);

  // Left arm (viewer's right) slightly angled forward with iconic two-tone wristwatch
  const lArm = new THREE.Group();
  lArm.position.set(0.225, 0.385, 0.01);
  const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.2, 8, 16), flannelMat);
  lUpper.position.set(0.024, -0.13, 0.045);
  lUpper.rotation.set(0.32, 0, 0.12);
  lUpper.castShadow = true;
  const lFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.19, 8, 16), flannelMat);
  lFore.position.set(0.024, -0.25, 0.19);
  lFore.rotation.set(Math.PI / 2 - 0.1, -0.24, 0);
  const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.019, 10, 18), sherpaMat);
  lCuff.position.set(-0.008, -0.264, 0.294);
  lCuff.rotation.y = -0.24;
  // Two-tone silver & gold wristwatch (exact signature detail from photo-2.jpg!)
  const watchBand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.022, 20), steelMat);
  watchBand.rotation.x = Math.PI / 2;
  watchBand.rotation.z = 0.24;
  watchBand.position.set(-0.02, -0.268, 0.328);
  const watchBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.011, 20), goldMat);
  watchBezel.position.set(-0.02, -0.232, 0.33);
  const watchDial = new THREE.Mesh(new THREE.CircleGeometry(0.017, 18), new THREE.MeshStandardMaterial({ color: '#f3f1ec', roughness: 0.2 }));
  watchDial.rotation.x = -Math.PI / 2;
  watchDial.position.set(-0.02, -0.226, 0.33);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), skinMat);
  lHand.scale.set(0.92, 0.72, 1.25);
  lHand.position.set(-0.032, -0.274, 0.372);
  lHand.rotation.y = -0.24;
  lArm.add(lUpper, lFore, lCuff, watchBand, watchBezel, watchDial, lHand);
  upper.add(lArm);

  // --- NECK & REALISTIC 3D HEAD WITH SEAMLESS PORTRAIT CONTOUR ---
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.14, 20), skinMat);
  neck.position.set(0, 0.505, 0.01);
  neck.castShadow = true;
  upper.add(neck);

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 0.645, 0.022);
  headGrp.rotation.set(0.02, 0.02, 0);
  upper.add(headGrp);

  // Solid 3D skin head core (clean from every side & rear angle)
  const headCore = new THREE.Mesh(new THREE.SphereGeometry(0.118, 32, 26), skinMat);
  headCore.scale.set(0.9, 1.12, 0.98);
  headCore.castShadow = true;
  headGrp.add(headCore);

  // Sculpted 3D ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.023, 12, 10), skinMat);
    ear.scale.set(0.52, 1.12, 0.72);
    ear.position.set(side * 0.104, -0.008, -0.016);
    headGrp.add(ear);
  }

  // Short curly dark hair cap wrapping crown, sides, and back (pulled back off the face!)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.122, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.scale.set(0.91, 1.11, 1.0);
  hairCap.rotation.x = -0.58;
  hairCap.position.set(0, 0.016, -0.018);
  hairCap.castShadow = true;
  headGrp.add(hairCap);

  // Real owner's portrait curved cleanly across the front 3D face contour (zero beard blob covering chin!)
  const faceArc = new THREE.SphereGeometry(
    0.1205,
    32,
    24,
    Math.PI * 0.5 - 0.78, // centered on +Z
    1.56,                 // clean ~90° face wrap (eyes -> cheeks -> ears border)
    0.46,                 // hairline down
    1.94                  // down past beard chin
  );
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    transparent: true,
    roughness: 0.68,
    metalness: 0.0,
    depthWrite: false,
  });
  const faceMesh = new THREE.Mesh(faceArc, faceMat);
  faceMesh.scale.set(0.90, 1.12, 0.99);
  headGrp.add(faceMesh);

  return { group: root, headGrp, upper };
}
