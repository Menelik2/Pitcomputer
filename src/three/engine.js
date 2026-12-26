// Pitory Computer — Core Three.js Engine
// Handles renderer, OrbitControls + WASD Walk Mode, raycasting, smooth camera flights,
// floating 3D-to-2D product labels, live material color changes, and 3D feature toggles.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PRODUCTS, ZONES } from '../data/products.js';
import { buildShowroom } from './showroom.js';
import { createProductModel, disposeObject3D } from './models.js';

export class PitoryEngine {
  constructor(canvas, { onSelectProduct, onHoverProduct, onLabelsUpdate, onZoneChange }) {
    this.canvas = canvas;
    this.onSelectProduct = onSelectProduct;
    this.onHoverProduct = onHoverProduct;
    this.onLabelsUpdate = onLabelsUpdate;
    this.onZoneChange = onZoneChange;
    this._rafId = null;
    this._disposed = false;

    const getViewportSize = () => ({
      w: Math.max(window.visualViewport?.width || window.innerWidth, 1),
      h: Math.max(window.visualViewport?.height || window.innerHeight, 1),
    });
    const isCoarsePointer = () => window.matchMedia?.('(pointer: coarse)')?.matches || window.innerWidth <= 860;
    const { w: initW, h: initH } = getViewportSize();

    const getResponsiveFov = () => {
      const aspect = initW / initH;
      return aspect < 0.75 ? 64 : aspect < 1.1 ? 56 : 50;
    };

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(getResponsiveFov(), initW / initH, 0.12, 100);
    this.camera.position.set(...ZONES[0].camPos);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(initW, initH);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCoarsePointer() ? 1.5 : 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Smooth OrbitControls strictly constrained inside showroom interior
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.enablePan = false;
    this.controls.screenSpacePanning = false;
    this.controls.rotateSpeed = isCoarsePointer() ? 0.72 : 1.0;
    this.controls.zoomSpeed = isCoarsePointer() ? 0.85 : 1.0;
    this.controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    this.controls.maxPolarAngle = Math.PI * 0.475;
    this.controls.minPolarAngle = 0.55;
    this.controls.minDistance = 1.45;
    this.controls.maxDistance = 15.2;
    this.controls.target.set(...ZONES[0].target);

    // Showroom
    this.showroom = buildShowroom(this.scene);
    this.cabinetEntries = this.showroom.cabinetEntries || new Map();
    this.scene.updateMatrixWorld(true);
    this.cabinetEntries.forEach((cab) => {
      const box = new THREE.Box3().setFromObject(cab.group);
      cab.worldCenter = box.getCenter(new THREE.Vector3());
      cab.worldSize = box.getSize(new THREE.Vector3());
    });
    this.cabinetHighlight = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: '#e6b83f', transparent: true, opacity: 0.92 })
    );
    this.cabinetHighlight.visible = false;
    this.scene.add(this.cabinetHighlight);

    // Fast, driver-safe studio reflections via RoomEnvironment (smooth 60fps on iPhone Safari)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.68;
    pmrem.dispose();

    // Products map
    this.entries = new Map();
    PRODUCTS.forEach((product) => {
      const built = createProductModel(product, {
        onAsyncReady: () => this._rebuildInteractiveMeshes(),
      });
      const p = product.placement || {};
      const position = Array.isArray(p.position) && p.position.length === 3 && p.position.every(Number.isFinite) ? p.position : [0, 0.94, 4.2];
      const rotation = Array.isArray(p.rotation) && p.rotation.length === 3 && p.rotation.every(Number.isFinite) ? p.rotation : [0, 0, 0];
      const scale = Number.isFinite(Number(p.scale)) && Number(p.scale) > 0 ? Number(p.scale) : 1.05;
      built.group.position.set(position[0], position[1], position[2]);
      built.group.rotation.set(rotation[0], rotation[1], rotation[2]);
      built.group.scale.setScalar(scale);
      built.baseY = position[1];
      built.baseRotY = rotation[1];
      built.baseScale = scale;
      built.visualKey = this._getVisualKey(product);
      this.scene.add(built.group);
      this.entries.set(product.id, built);
    });
    this._rebuildInteractiveMeshes();

    // State
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hoveredId = null;
    this.selectedId = null;
    this.turntable = false;
    this.walkMode = false;
    this.keys = new Set();
    this.virtualMove = { forward: 0, right: 0 };
    this._resizeTimer = null;
    this.clock = new THREE.Clock();
    this.activePointers = new Map();
    this.multiTouchGesture = false;

    // Smooth camera animation
    this.camGoal = null;
    this.targetGoal = null;

    this._bindEvents();
    this._animate();
  }

  _bindEvents() {
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onOrientationChange);
    window.visualViewport?.addEventListener('resize', this._onResize);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('pointercancel', this._onPointerCancel);
    this.controls.addEventListener('start', () => {
      // Cancel scripted fly-to when user manually drags
      this.camGoal = null;
      this.targetGoal = null;
    });
  }

  _onOrientationChange = () => {
    clearTimeout(this._resizeTimer);
    this._resizeTimer = setTimeout(this._onResize, 120);
  };

  _onResize = () => {
    const w = Math.max(window.visualViewport?.width || window.innerWidth, 1);
    const h = Math.max(window.visualViewport?.height || window.innerHeight, 1);
    const aspect = w / h;
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches || w <= 860;
    this.camera.fov = aspect < 0.75 ? 64 : aspect < 1.1 ? 56 : 50;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.controls.rotateSpeed = coarse ? 0.72 : 1.0;
    this.controls.zoomSpeed = coarse ? 0.85 : 1.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75));
    this.renderer.setSize(w, h);
  };

  _onKeyDown = (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    this.keys.add(e.code);
  };

  _onKeyUp = (e) => {
    this.keys.delete(e.code);
  };

  _updatePointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _hitTest() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    if (hits.length > 0) return hits[0].object.userData.productId || null;
    return null;
  }

  _onPointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    this._updatePointer(e);
    const id = this._hitTest();
    if (id !== this.hoveredId) {
      this.hoveredId = id;
      this.canvas.style.cursor = id ? 'pointer' : 'grab';
      this.onHoverProduct?.(id);
    }
  };

  _onPointerDown = (e) => {
    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.activePointers.size > 1) {
      this.multiTouchGesture = true;
      this.camGoal = null;
      this.targetGoal = null;
    }
    if (!this.hoveredId) this.canvas.style.cursor = 'grabbing';
  };

  _onPointerCancel = (e) => {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size === 0) this.multiTouchGesture = false;
  };

  _onPointerUp = (e) => {
    const start = this.activePointers.get(e.pointerId);
    this.activePointers.delete(e.pointerId);
    const wasMulti = this.multiTouchGesture;
    if (this.activePointers.size === 0) this.multiTouchGesture = false;

    if (!wasMulti && start) {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const tapThreshold = e.pointerType === 'touch' ? 12 : 6;
      if (Math.hypot(dx, dy) < tapThreshold) {
        this._updatePointer(e);
        const id = this._hitTest();
        if (id) {
          this.focusProduct(id);
          this.onSelectProduct?.(id);
        }
      }
    }
    if (e.pointerType === 'touch' && this.hoveredId) {
      this.hoveredId = null;
      this.onHoverProduct?.(null);
    }
    this.canvas.style.cursor = this.hoveredId ? 'pointer' : 'grab';
  };

  goToZone(zoneId) {
    const zone = ZONES.find((z) => z.id === zoneId) || ZONES[0];
    this.selectedId = null;
    this.turntable = false;
    this.camGoal = new THREE.Vector3(...zone.camPos);
    this.targetGoal = new THREE.Vector3(...zone.target);
    this.onZoneChange?.(zone.id);
  }

  focusProduct(productId) {
    const cab = this.cabinetEntries.get(productId);
    if (cab) {
      this.turntable = false;
      this.selectedId = productId;
      const vw = window.visualViewport?.width || window.innerWidth;
      const vh = Math.max(window.visualViewport?.height || window.innerHeight, 1);
      const isMobileSheet = vw <= 640 && vh > vw * 0.85;
      const center = cab.worldCenter.clone();
      const outX = cab.wall === 'left' ? 1 : -1;
      const dist = isMobileSheet ? 3.55 : 2.75;
      // On mobile portrait, shift target down so the shelf device sits clearly above the bottom sheet
      this.targetGoal = center.clone().add(new THREE.Vector3(0, isMobileSheet ? -0.45 : 0, 0));
      this.camGoal = center.clone().add(new THREE.Vector3(outX * dist, isMobileSheet ? 0.15 : 0.12, 0.35 * outX));
      this.camGoal.x = THREE.MathUtils.clamp(this.camGoal.x, -11.0, 11.0);
      this.camGoal.y = THREE.MathUtils.clamp(this.camGoal.y, 1.15, 5.8);
      this.camGoal.z = THREE.MathUtils.clamp(this.camGoal.z, -9.0, 11.0);
      return;
    }

    const entry = this.entries.get(productId);
    if (!entry) return;
    if (this.selectedId !== productId) this.turntable = false;
    this.selectedId = productId;
    const p = entry.product;
    const worldPos = entry.group.position.clone();
    const rotY = entry.group.rotation.y;
    const vw = window.visualViewport?.width || window.innerWidth;
    const vh = Math.max(window.visualViewport?.height || window.innerHeight, 1);
    const isMobileSheet = vw <= 640 && vh > vw * 0.85;
    const offset = new THREE.Vector3(...(p.inspectOffset || [1.8, 1.25, 2.2]));
    const minDist = isMobileSheet ? 2.15 : 1.65;
    if (offset.length() < minDist) offset.normalize().multiplyScalar(minDist);
    if (isMobileSheet) offset.multiplyScalar(1.18);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    // On mobile portrait, shift look target downward so the 3D device sits cleanly above the bottom Inspector sheet
    this.targetGoal = worldPos.clone().add(new THREE.Vector3(0, isMobileSheet ? -0.35 : 0.34, 0));
    this.camGoal = worldPos.clone().add(offset);
    this.camGoal.x = THREE.MathUtils.clamp(this.camGoal.x, -11.0, 11.0);
    this.camGoal.y = THREE.MathUtils.clamp(this.camGoal.y, 1.15, 5.8);
    this.camGoal.z = THREE.MathUtils.clamp(this.camGoal.z, -9.0, 11.0);
  }

  clearSelection() {
    this.selectedId = null;
    this.turntable = false;
    if (this.cabinetHighlight) this.cabinetHighlight.visible = false;
  }

  setLighting(preset) {
    this.showroom.applyLightingPreset(preset);
    this.scene.environmentIntensity = preset === 'evening' ? 0.28 : preset === 'studio' ? 0.82 : 0.72;
  }

  setWalkMode(enabled) {
    this.walkMode = enabled;
    if (!enabled) {
      this.virtualMove.forward = 0;
      this.virtualMove.right = 0;
    } else {
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      this.camera.position.y = Math.min(Math.max(this.camera.position.y, 1.75), 2.1);
      this.controls.target.copy(this.camera.position).add(forward.multiplyScalar(3.5));
      this.controls.target.y = 1.65;
    }
  }

  setVirtualMove(forward = 0, right = 0) {
    this.virtualMove.forward = THREE.MathUtils.clamp(Number(forward) || 0, -1, 1);
    this.virtualMove.right = THREE.MathUtils.clamp(Number(right) || 0, -1, 1);
  }

  setTurntable(enabled) {
    this.turntable = enabled;
  }

  setProductColor(productId, hex) {
    const entry = this.entries.get(productId);
    if (!entry) return;
    entry.tintMaterials.forEach((mat) => {
      mat.color.set(hex);
    });
  }

  _getVisualKey(product) {
    return `${product.modelType || ''}|${product.modelUrl || ''}|${product.imageUrl || ''}|${product.name || ''}`;
  }

  _rebuildInteractiveMeshes() {
    this.interactiveMeshes = [];
    this.entries.forEach((entry) => {
      entry.group.traverse((obj) => {
        if (obj.isMesh) this.interactiveMeshes.push(obj);
      });
    });
    this.cabinetEntries?.forEach((cab) => {
      cab.group.traverse((obj) => {
        if (obj.isMesh) this.interactiveMeshes.push(obj);
      });
    });
  }

  syncProducts(nextList) {
    if (!Array.isArray(nextList)) return;
    const floorList = nextList.filter((p) => p && p.modelType !== 'cabinet-display');
    const nextIds = new Set(floorList.map((p) => p.id));

    // Remove deleted products from Three.js scene and dispose GPU memory
    for (const [id, entry] of this.entries.entries()) {
      if (!nextIds.has(id)) {
        this.scene.remove(entry.group);
        disposeObject3D(entry.group);
        this.entries.delete(id);
        if (this.selectedId === id) this.selectedId = null;
      }
    }

    // Update existing products or spawn/rebuild 3D models live
    floorList.forEach((product) => {
      const existing = this.entries.get(product.id);
      const nextKey = this._getVisualKey(product);
      const placement = product.placement || {
        position: [0, 0.94, 4.2],
        rotation: [0, 0, 0],
        scale: 1.05,
      };
      const pos = Array.isArray(placement.position) && placement.position.length === 3 && placement.position.every(Number.isFinite)
        ? placement.position
        : [0, 0.94, 4.2];
      const rot = Array.isArray(placement.rotation) && placement.rotation.length === 3 && placement.rotation.every(Number.isFinite)
        ? placement.rotation
        : [0, 0, 0];
      const scl = Number.isFinite(Number(placement.scale)) && Number(placement.scale) > 0 ? Number(placement.scale) : 1.05;

      if (existing && existing.visualKey === nextKey) {
        existing.product = product;
        const primaryHex = product.colors?.[0]?.hex;
        // Preserve active finish preview if this product is currently selected
        if (product.id !== this.selectedId && primaryHex && /^#[0-9a-fA-F]{6}$/.test(primaryHex) && existing.tintMaterials.length > 0) {
          existing.tintMaterials.forEach((m) => m.color.set(primaryHex));
        }
        // Apply updated placement, rotation & scale live
        const posChanged =
          Math.abs(existing.group.position.x - pos[0]) > 0.001 ||
          Math.abs(existing.group.position.y - pos[1]) > 0.001 ||
          Math.abs(existing.group.position.z - pos[2]) > 0.001;
        const rotChanged =
          Math.abs((existing.baseRotY || 0) - (rot[1] || 0)) > 0.001 ||
          Math.abs(existing.group.rotation.x - (rot[0] || 0)) > 0.001 ||
          Math.abs(existing.group.rotation.z - (rot[2] || 0)) > 0.001;
        if (posChanged) {
          existing.group.position.set(pos[0], pos[1], pos[2]);
          existing.baseY = pos[1];
        }
        if (rotChanged) {
          existing.group.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
          existing.baseRotY = rot[1] || 0;
        }
        if (Math.abs(existing.baseScale - scl) > 0.001) {
          existing.baseScale = scl;
          existing.group.scale.setScalar(scl);
        }
      } else {
        if (existing) {
          this.scene.remove(existing.group);
          disposeObject3D(existing.group);
        }

        const built = createProductModel(product, {
          onAsyncReady: () => this._rebuildInteractiveMeshes(),
        });
        built.group.position.set(pos[0], pos[1], pos[2]);
        built.group.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
        built.group.scale.setScalar(scl);
        built.baseY = pos[1];
        built.baseRotY = rot[1] || 0;
        built.baseScale = scl;
        built.visualKey = nextKey;
        this.scene.add(built.group);
        this.entries.set(product.id, built);
      }
    });

    this._rebuildInteractiveMeshes();
  }

  triggerProductAction(productId, action) {
    const entry = this.entries.get(productId);
    if (!entry) return false;
    const f = entry.features;
    if (action === 'openLid' && f.lidPivot) {
      f.lidOpen = !f.lidOpen;
      f.targetLidAngle = f.lidOpen ? -0.32 : Math.PI * 0.49;
      return f.lidOpen;
    }
    if (action === 'scanLid' && f.scannerLidPivot) {
      f.scannerOpen = !f.scannerOpen;
      f.targetScanAngle = f.scannerOpen ? -0.95 : 0;
      return f.scannerOpen;
    }
    if (action === 'spinFans') {
      f.fanBoost = !f.fanBoost;
      return f.fanBoost;
    }
    if (action === 'wifiPulse') {
      f.wifiActive = !f.wifiActive;
      return f.wifiActive;
    }
    return false;
  }

  _animate = () => {
    if (this._disposed) return;
    this._rafId = requestAnimationFrame(this._animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.getElapsedTime();

    // Smooth camera fly-to
    if (this.camGoal && this.targetGoal) {
      const k = 1 - Math.exp(-5.2 * dt);
      this.camera.position.lerp(this.camGoal, k);
      this.controls.target.lerp(this.targetGoal, k);
      if (this.camera.position.distanceTo(this.camGoal) < 0.04 && this.controls.target.distanceTo(this.targetGoal) < 0.04) {
        this.camGoal = null;
        this.targetGoal = null;
      }
    }

    // WASD walk mode navigation
    if (this.walkMode) {
      const speed = 5.4 * dt;
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();
      const move = new THREE.Vector3();
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.add(right);
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.sub(right);
      if (this.virtualMove.forward !== 0) move.addScaledVector(forward, this.virtualMove.forward);
      if (this.virtualMove.right !== 0) move.addScaledVector(right, this.virtualMove.right);
      if (move.lengthSq() > 0) {
        this.camGoal = null;
        this.targetGoal = null;
        move.normalize().multiplyScalar(speed);
        const nx = THREE.MathUtils.clamp(this.camera.position.x + move.x, -10.8, 10.8);
        const nz = THREE.MathUtils.clamp(this.camera.position.z + move.z, -8.5, 11.2);
        const dx = nx - this.camera.position.x;
        const dz = nz - this.camera.position.z;
        this.camera.position.x += dx;
        this.camera.position.z += dz;
        this.controls.target.x += dx;
        this.controls.target.z += dz;
      }
    }

    this.controls.update();

    // Strict interior safety clamp so zooming/orbiting can never clip through ceiling, floor, or walls
    this.controls.target.x = THREE.MathUtils.clamp(this.controls.target.x, -10.2, 10.2);
    this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, 0.7, 3.2);
    this.controls.target.z = THREE.MathUtils.clamp(this.controls.target.z, -8.5, 8.8);
    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -11.3, 11.3);
    this.camera.position.y = THREE.MathUtils.clamp(this.camera.position.y, 0.95, 6.2);
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -9.2, 11.4);

    // Keep minimum safe clearance from the rotunda pedestal so zooming never enters the hero plinth
    const dxR = this.camera.position.x;
    const dzR = this.camera.position.z - 0.2;
    const rDist = Math.hypot(dxR, dzR);
    if (this.camera.position.y < 1.55 && rDist < 1.85 && rDist > 0.001) {
      const push = 1.85 / rDist;
      this.camera.position.x = dxR * push;
      this.camera.position.z = 0.2 + dzR * push;
    }

    // Gently float sunlit motes
    this.showroom.motes.rotation.y = t * 0.015;

    // Subtle lifelike breathing & gentle friendly head movement for the Boss in the chair
    if (this.showroom.boss) {
      this.showroom.boss.upper.position.y = 0.64 + Math.sin(t * 1.45) * 0.004;
      this.showroom.boss.headGrp.rotation.y = 0.04 + Math.sin(t * 0.55) * 0.11;
      this.showroom.boss.headGrp.rotation.x = 0.03 + Math.sin(t * 0.85) * 0.025;
    }

    // Animate products
    const labels = [];
    const halfW = (this.canvas.clientWidth || window.visualViewport?.width || window.innerWidth) / 2;
    const halfH = (this.canvas.clientHeight || window.visualViewport?.height || window.innerHeight) / 2;
    const proj = new THREE.Vector3();

    this.entries.forEach((entry, id) => {
      const p = entry.product;
      const isHover = id === this.hoveredId;
      const isSel = id === this.selectedId;

      // Subtle hover lift & scale
      const targetScale = entry.baseScale * (isHover ? 1.055 : 1.0);
      const curScale = entry.group.scale.x;
      entry.group.scale.setScalar(THREE.MathUtils.lerp(curScale, targetScale, dt * 8));

      // Gentle hero turntable rotation OR user-enabled 360° spin on selected item
      if (p.featured && !isSel && !isHover) {
        entry.group.rotation.y += dt * 0.28;
      } else if (isSel && this.turntable) {
        entry.group.rotation.y += dt * 0.85;
      } else if (isSel && !this.turntable) {
        // Keep current angle so user can inspect freely
      }

      // Feature animations
      const f = entry.features;
      if (f.lidPivot) {
        f.lidPivot.rotation.x = THREE.MathUtils.lerp(f.lidPivot.rotation.x, f.targetLidAngle, dt * 6);
      }
      if (f.scannerLidPivot) {
        f.scannerLidPivot.rotation.x = THREE.MathUtils.lerp(f.scannerLidPivot.rotation.x, f.targetScanAngle, dt * 6);
      }
      if (f.fans) {
        const spinSpeed = f.fanBoost ? 18 : 5.5;
        f.fans.forEach((fan) => { fan.rotation.z -= dt * spinSpeed; });
      }
      if (f.wifiRings) {
        f.wifiRings.forEach((ring) => {
          ring.visible = f.wifiActive !== false;
          if (ring.visible) {
            const phase = ((t * 0.85 + ring.userData.phase) % 1);
            ring.scale.setScalar(0.65 + phase * 1.9);
            ring.material.opacity = (1 - phase) * 0.52;
          }
        });
      }
      if (f.blinkers) {
        f.blinkers.forEach((b) => {
          const on = Math.sin(t * 7 + b.seed) > -0.15;
          b.mat.color.set(on ? (b.seed % 3 < 1 ? '#22c55e' : '#38bdf8') : '#1c242e');
        });
      }

      // Project label anchor
      proj.copy(entry.group.position);
      proj.y += p.featured ? 1.48 : p.category === 'desktops' ? 1.38 : 0.92;
      const dist = proj.distanceTo(this.camera.position);
      proj.project(this.camera);

      const visible = proj.z < 1 && dist < 21 && Math.abs(proj.x) < 1.05 && Math.abs(proj.y) < 1.05;
      if (visible && (isHover || isSel || p.featured || dist < 11.5)) {
        labels.push({
          id,
          x: proj.x * halfW + halfW,
          y: -proj.y * halfH + halfH,
          dist,
          active: isHover || isSel,
          featured: !!p.featured,
        });
      }
    });

    // Subtle gold wireframe highlight + active label for clickable wall-cabinet devices
    const activeCabId = (this.selectedId && this.cabinetEntries.has(this.selectedId))
      ? this.selectedId
      : (this.hoveredId && this.cabinetEntries.has(this.hoveredId))
        ? this.hoveredId
        : null;
    if (activeCabId) {
      const cab = this.cabinetEntries.get(activeCabId);
      const pad = activeCabId === this.selectedId ? 0.065 : 0.045;
      this.cabinetHighlight.visible = true;
      this.cabinetHighlight.position.copy(cab.worldCenter);
      this.cabinetHighlight.scale.set(
        cab.worldSize.x + pad,
        cab.worldSize.y + pad,
        cab.worldSize.z + pad
      );
      this.cabinetHighlight.material.opacity = activeCabId === this.selectedId
        ? 0.72 + Math.sin(t * 4) * 0.22
        : 0.85;
      proj.copy(cab.worldCenter);
      proj.y += cab.worldSize.y * 0.5 + 0.14;
      const dist = proj.distanceTo(this.camera.position);
      proj.project(this.camera);
      if (proj.z < 1 && Math.abs(proj.x) < 1.05 && Math.abs(proj.y) < 1.05) {
        labels.push({
          id: activeCabId,
          x: proj.x * halfW + halfW,
          y: -proj.y * halfH + halfH,
          dist,
          active: true,
          featured: false,
        });
      }
    } else if (this.cabinetHighlight) {
      this.cabinetHighlight.visible = false;
    }

    this.onLabelsUpdate?.(labels);
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this._disposed = true;
    if (this._rafId != null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    clearTimeout(this._resizeTimer);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onOrientationChange);
    window.visualViewport?.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointercancel', this._onPointerCancel);
    this.controls.dispose();
    this.entries.forEach((entry) => disposeObject3D(entry.group));
    this.entries.clear();
    disposeObject3D(this.scene);
    this.scene.environment?.dispose?.();
    this.renderer.dispose();
  }
}
