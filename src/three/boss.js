// Pitory Computer — Photorealistic 4-View Seated Shop Boss (impostor billboard inside 3D chair)
// Uses 4 chroma-keyed, despilled, height-aligned studio WebP views derived directly from the
// owner's real photo (photo-2.jpg): front (+Z), left side (cam +X), right side (cam -X), and back (-Z).
// Smoothly cross-fades between views based on camera azimuth, keeping natural depth occlusion
// against the 3D ergonomic chair backrest, armrests, and cashier desk.
import * as THREE from 'three';
import bossFrontUrl from '../assets/boss-front.webp';
import bossSideLeftUrl from '../assets/boss-side-left.webp';
import bossSideRightUrl from '../assets/boss-side-right.webp';
import bossBackUrl from '../assets/boss-back.webp';
import { createGlowHaloTexture } from './textures.js';

const loader = new THREE.TextureLoader();

function loadBossTex(url, onReady) {
  const tex = loader.load(url, () => {
    tex.needsUpdate = true;
    onReady?.();
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

const VIEW_ORDER = [
  { key: 'backNeg', angle: -Math.PI, view: 'back' },
  { key: 'right', angle: -Math.PI / 2, view: 'sideRight' }, // camera at -X sees Boss facing right (+Z)
  { key: 'front', angle: 0, view: 'front' },
  { key: 'left', angle: Math.PI / 2, view: 'sideLeft' },     // camera at +X sees Boss facing left (+Z)
  { key: 'backPos', angle: Math.PI, view: 'back' },
];

export function buildShopBoss({ onTextureReady } = {}) {
  const root = new THREE.Group();
  root.name = 'shop-boss';

  const textures = {
    front: loadBossTex(bossFrontUrl, onTextureReady),
    sideLeft: loadBossTex(bossSideLeftUrl, onTextureReady),
    sideRight: loadBossTex(bossSideRightUrl, onTextureReady),
    back: loadBossTex(bossBackUrl, onTextureReady),
  };

  // Grounded lower legs & shoes tucked naturally beneath the desk (visible when orbiting low/sideways)
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#22262d', roughness: 0.88, metalness: 0.02 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#17191e', roughness: 0.5, metalness: 0.1 });
  for (const sx of [-0.11, 0.11]) {
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.36, 6, 12), pantsMat);
    shin.position.set(sx, 0.28, 0.26);
    shin.rotation.x = 0.08;
    shin.castShadow = true;
    root.add(shin);
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.11, 6, 12), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.08, 1, 0.72);
    shoe.position.set(sx, 0.032, 0.31);
    shoe.castShadow = true;
    root.add(shoe);
  }

  // Soft contact shadow sitting directly on top of the chair cushion underneath him
  const seatAO = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.44),
    new THREE.MeshBasicMaterial({
      map: createGlowHaloTexture('rgba(5,8,12,0.52)', 'rgba(5,8,12,0.16)'),
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    })
  );
  seatAO.rotation.x = -Math.PI / 2;
  seatAO.position.set(0, 0.532, 0.02);
  root.add(seatAO);

  // Cylindrical billboard pivot seated centered inside the ergonomic office chair
  const pivot = new THREE.Group();
  pivot.position.set(0, 0.50, 0.03);
  root.add(pivot);

  // True adult seated proportions matching chair cushion (y=0.52) -> head crown (y≈1.42)
  const planeW = 0.74;
  const planeH = 0.98;
  const geo = new THREE.PlaneGeometry(planeW, planeH);

  const primaryMat = new THREE.MeshBasicMaterial({
    map: textures.front,
    color: '#f5f2ed',
    transparent: true,
    alphaTest: 0.12,
    depthWrite: true,
    side: THREE.FrontSide,
  });
  const secondaryMat = new THREE.MeshBasicMaterial({
    map: textures.sideLeft,
    color: '#f5f2ed',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const primaryMesh = new THREE.Mesh(geo, primaryMat);
  primaryMesh.position.y = planeH / 2 - 0.015;
  primaryMesh.renderOrder = 2;

  const secondaryMesh = new THREE.Mesh(geo, secondaryMat);
  secondaryMesh.position.set(0, planeH / 2 - 0.015, 0.004);
  secondaryMesh.visible = false;
  secondaryMesh.renderOrder = 3;

  pivot.add(primaryMesh, secondaryMesh);

  // Reusable scratch vectors (zero per-frame GC allocation)
  const _camLocal = new THREE.Vector3();
  const _invMat = new THREE.Matrix4();

  // Smoothly orient & cross-fade between the 4 real studio photos around the chair
  const update = (camera, elapsedTime = 0) => {
    if (!camera || !root.parent) return;

    // Gentle lifelike breathing scale
    const breath = 1 + Math.sin(elapsedTime * 1.45) * 0.006;
    pivot.scale.set(1, breath, 1);

    // Camera position in chair local coordinates
    _invMat.copy(root.parent.matrixWorld).invert();
    _camLocal.copy(camera.position).applyMatrix4(_invMat);

    const az = Math.atan2(_camLocal.x - pivot.position.x, _camLocal.z - pivot.position.z);
    pivot.rotation.y = az;

    // Find the two bracketing studio views
    let lo = VIEW_ORDER[0];
    let hi = VIEW_ORDER[VIEW_ORDER.length - 1];
    for (let i = 0; i < VIEW_ORDER.length - 1; i++) {
      if (az >= VIEW_ORDER[i].angle && az <= VIEW_ORDER[i + 1].angle) {
        lo = VIEW_ORDER[i];
        hi = VIEW_ORDER[i + 1];
        break;
      }
    }

    const span = hi.angle - lo.angle || Math.PI / 2;
    const rawT = THREE.MathUtils.clamp((az - lo.angle) / span, 0, 1);

    // Sharp plateau on each real photo (middle ~58% crisp single photo, smooth cross-fade at corners)
    const edgeStart = 0.28;
    const edgeEnd = 0.72;
    const blend = rawT <= edgeStart ? 0 : rawT >= edgeEnd ? 1 : (rawT - edgeStart) / (edgeEnd - edgeStart);
    const smoothBlend = blend * blend * (3 - 2 * blend);

    // Dominant view uses primary depth-writing mesh; fading view gently blends on top
    if (smoothBlend < 0.5) {
      primaryMat.map = textures[lo.view];
      primaryMat.opacity = 1;
      if (smoothBlend > 0.02) {
        secondaryMat.map = textures[hi.view];
        secondaryMat.opacity = smoothBlend;
        secondaryMesh.visible = true;
      } else {
        secondaryMesh.visible = false;
      }
    } else {
      primaryMat.map = textures[hi.view];
      primaryMat.opacity = 1;
      if (smoothBlend < 0.98) {
        secondaryMat.map = textures[lo.view];
        secondaryMat.opacity = 1 - smoothBlend;
        secondaryMesh.visible = true;
      } else {
        secondaryMesh.visible = false;
      }
    }

    // Slide Boss slightly back into the seat pocket so his back rests flush against the backrest
    const sideWeight = Math.abs(Math.sin(az));
    const backWeight = Math.max(0, -Math.cos(az));
    pivot.position.z = THREE.MathUtils.lerp(0.01, -0.03, sideWeight) - backWeight * 0.04;
  };

  // Match showroom lighting presets so the real DSLR Boss blends naturally into Day / Studio / Evening
  const applyLighting = (preset) => {
    const tint =
      preset === 'evening' ? '#9e928b' :
      preset === 'studio' ? '#ffffff' :
      '#f6f2ec';
    primaryMat.color.set(tint);
    secondaryMat.color.set(tint);
  };

  return { group: root, pivot, update, applyLighting };
}
