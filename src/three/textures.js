// Procedural PBR Canvas Textures for Pitory Computer 3D Showroom
import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function finalizeTexture(canvas, { repeat = [1, 1], srgb = true, anisotropy = 8 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createTerrazzoTextures() {
  const size = 512;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);

  // Warm limestone / travertine base
  ctx.fillStyle = '#e7e1d6';
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#4a4a4a';
  rCtx.fillRect(0, 0, size, size);

  // Subtle tile joints (2x2)
  ctx.strokeStyle = 'rgba(130, 120, 106, 0.28)';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, size / 2, size / 2);
  ctx.strokeRect(size / 2, 0, size / 2, size / 2);
  ctx.strokeRect(0, size / 2, size / 2, size / 2);
  ctx.strokeRect(size / 2, size / 2, size / 2, size / 2);

  rCtx.strokeStyle = '#9e9e9e';
  rCtx.lineWidth = 4;
  rCtx.strokeRect(0, 0, size / 2, size / 2);
  rCtx.strokeRect(size / 2, 0, size / 2, size / 2);
  rCtx.strokeRect(0, size / 2, size / 2, size / 2);
  rCtx.strokeRect(size / 2, size / 2, size / 2, size / 2);

  // Deterministic pseudo-random specks
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const chips = ['#cfc5b4', '#f2eee6', '#a89a87', '#7b7369', '#bfa67e', '#8fa399'];
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 5.2;
    ctx.fillStyle = chips[Math.floor(rand() * chips.length)];
    ctx.globalAlpha = 0.28 + rand() * 0.45;
    ctx.beginPath();
    const sides = 3 + Math.floor(rand() * 3);
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + rand() * 0.6;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Soft cloudy tonal variation
  for (let i = 0; i < 20; i++) {
    const g = ctx.createRadialGradient(
      rand() * size, rand() * size, 10,
      rand() * size, rand() * size, 120
    );
    g.addColorStop(0, 'rgba(255,250,242,0.08)');
    g.addColorStop(1, 'rgba(180,165,145,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  return {
    map: finalizeTexture(cCol, { repeat: [7, 5.5], srgb: true }),
    roughnessMap: finalizeTexture(cRough, { repeat: [7, 5.5], srgb: false }),
    bumpMap: finalizeTexture(cRough, { repeat: [7, 5.5], srgb: false }),
  };
}

export function createWoodBumpTexture(repeat = [2, 1]) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  let seed = 7713;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < 512; y += 2) {
    const shade = Math.round(112 + Math.sin(y * 0.06) * 18 + (rand() - 0.5) * 28);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 512, 2);
  }
  return finalizeTexture(canvas, { repeat, srgb: false });
}

export function createBrushedMetalTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 5109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < 256; y++) {
    const v = Math.round(118 + (rand() - 0.5) * 30);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  return finalizeTexture(canvas, { repeat: [2, 2], srgb: false });
}

export function createWoodTexture(base = '#7b5538', grain = '#593a24', repeat = [2, 1]) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  let seed = 9821;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.04) * 0.5 + 0.5;
    ctx.fillStyle = grain;
    ctx.globalAlpha = 0.08 + wave * 0.14 + rand() * 0.08;
    ctx.fillRect(0, y, 512, 1 + rand() * 2.5);
  }
  // Organic streaks
  for (let i = 0; i < 45; i++) {
    ctx.strokeStyle = grain;
    ctx.globalAlpha = 0.12 + rand() * 0.16;
    ctx.lineWidth = 1 + rand() * 3;
    ctx.beginPath();
    const y0 = rand() * 512;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(170, y0 + (rand() - 0.5) * 18, 340, y0 + (rand() - 0.5) * 18, 512, y0);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, { repeat, srgb: true });
}

export function createPlasterTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#f2ede4';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 3133;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#dfd6c7';
    ctx.globalAlpha = 0.09;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, { repeat: [4, 2], srgb: true });
}

// Contemporary Ethiopian Tibeb woven wall art panel
export function createTibebArtTexture() {
  const { canvas, ctx } = makeCanvas(512, 1024);
  // Warm raw cotton ivory
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle woven linen thread lines
  ctx.strokeStyle = 'rgba(180, 165, 140, 0.22)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 1024; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const drawBand = (y, h, primary, accent, gold) => {
    ctx.fillStyle = '#24211d';
    ctx.fillRect(0, y, 512, h);
    ctx.fillStyle = gold;
    ctx.fillRect(0, y + 6, 512, 5);
    ctx.fillRect(0, y + h - 11, 512, 5);

    const step = 64;
    for (let x = -step; x < 512 + step; x += step) {
      const cx = x + step / 2;
      const cy = y + h / 2;
      // Outer diamond
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 0.34);
      ctx.lineTo(cx + step * 0.44, cy);
      ctx.lineTo(cx, cy + h * 0.34);
      ctx.lineTo(cx - step * 0.44, cy);
      ctx.closePath();
      ctx.fill();

      // Inner geometric cross / diamond
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(cx, cy - h * 0.20);
      ctx.lineTo(cx + step * 0.24, cy);
      ctx.lineTo(cx, cy + h * 0.20);
      ctx.lineTo(cx - step * 0.24, cy);
      ctx.closePath();
      ctx.fill();

      // Gold center bead
      ctx.fillStyle = gold;
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
    }
  };

  drawBand(110, 120, '#145a43', '#f4efe6', '#d6a447');
  drawBand(310, 86, '#a53028', '#d6a447', '#f4efe6');
  drawBand(470, 130, '#1f3640', '#145a43', '#e0b45c');
  drawBand(680, 86, '#d6a447', '#a53028', '#1f2924');
  drawBand(840, 110, '#145a43', '#c88c32', '#f4efe6');

  // Fine border trim
  ctx.strokeStyle = '#c9a15a';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 988);

  return finalizeTexture(canvas, { repeat: [1, 1], srgb: true });
}

export function createSignTexture(title, subtitle = '', { bg = '#1c1f24', fg = '#f8f4ec', accent = '#d8a94f', w = 1024, h = 256, fontSize = 72, showEmblem = false } = {}) {
  const { canvas, ctx } = makeCanvas(w, h);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle metallic architectural sheen
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(216,169,79,0.11)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Top/bottom brass hairline
  ctx.fillStyle = accent;
  ctx.fillRect(36, 18, w - 72, 3);
  ctx.fillRect(36, h - 21, w - 72, 3);

  let textCenterX = w / 2;
  if (showEmblem) {
    // Draw bespoke isometric prism-P emblem on left of main flagship wall sign
    const ex = 92;
    const ey = Math.round((h - 156) / 2);
    const s = 156 / 64;
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(s, s);
    // Outer frame
    ctx.fillStyle = '#11151b';
    ctx.strokeStyle = '#e5be6d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(2, 2, 60, 60, 15);
    ctx.fill();
    ctx.stroke();
    // Ivory folded P
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.moveTo(18, 14); ctx.lineTo(38, 14);
    ctx.quadraticCurveTo(49, 14, 49, 24.4);
    ctx.quadraticCurveTo(49, 34.8, 38, 34.8);
    ctx.lineTo(29.5, 34.8); ctx.lineTo(24.2, 29.1); ctx.lineTo(37.4, 29.1);
    ctx.quadraticCurveTo(42.6, 29.1, 42.6, 24.4);
    ctx.quadraticCurveTo(42.6, 19.7, 37.4, 19.7);
    ctx.lineTo(24.6, 19.7); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, 14); ctx.lineTo(24.6, 19.7); ctx.lineTo(24.6, 49.5); ctx.lineTo(18, 44.2); ctx.closePath(); ctx.fill();
    // Brass bevel accents
    ctx.fillStyle = '#dfb158';
    ctx.beginPath(); ctx.moveTo(24.6, 34.8); ctx.lineTo(31.4, 34.8); ctx.lineTo(24.6, 41.6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(18, 14); ctx.lineTo(24.6, 19.7); ctx.lineTo(38, 19.7); ctx.lineTo(33, 14); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(24.6, 42.8); ctx.lineTo(30.8, 37.2); ctx.lineTo(30.8, 45.4); ctx.lineTo(24.6, 49.5); ctx.closePath(); ctx.fill();
    // Ethiopian heritage thin bar
    ctx.fillStyle = '#14854f'; ctx.fillRect(14, 55, 12, 2.4);
    ctx.fillStyle = '#e0ad3e'; ctx.fillRect(26, 55, 12, 2.4);
    ctx.fillStyle = '#c0392f'; ctx.fillRect(38, 55, 12, 2.4);
    ctx.restore();

    // Vertical brass hairline divider
    ctx.fillStyle = 'rgba(223, 177, 88, 0.5)';
    ctx.fillRect(290, 56, 2, h - 112);
    textCenterX = 780;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = `700 ${fontSize}px "Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(title, textCenterX, subtitle ? h * 0.42 : h * 0.5);

  if (subtitle) {
    ctx.fillStyle = accent;
    ctx.font = `500 ${Math.round(fontSize * 0.44)}px "Noto Sans Ethiopic", system-ui, sans-serif`;
    ctx.fillText(subtitle, textCenterX, h * 0.72);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createAddisSkylineTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#78aad8');
  sky.addColorStop(0.48, '#bcd8ee');
  sky.addColorStop(0.78, '#f4e3cb');
  sky.addColorStop(1, '#e8cfa9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);

  // Soft high-altitude Addis sun glow
  const sun = ctx.createRadialGradient(780, 150, 15, 780, 150, 220);
  sun.addColorStop(0, 'rgba(255, 250, 232, 0.95)');
  sun.addColorStop(1, 'rgba(255, 235, 195, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 1024, 512);

  // Distant Entoto Hills silhouette
  ctx.fillStyle = '#8da59f';
  ctx.beginPath();
  ctx.moveTo(0, 390);
  ctx.quadraticCurveTo(220, 240, 480, 325);
  ctx.quadraticCurveTo(750, 230, 1024, 340);
  ctx.lineTo(1024, 512);
  ctx.lineTo(0, 512);
  ctx.closePath();
  ctx.fill();

  // Mid modern skyline towers (Bole district feel)
  ctx.fillStyle = '#6f8591';
  const buildings = [
    [60, 330, 54, 182], [130, 295, 68, 217], [220, 340, 48, 172],
    [320, 265, 72, 247], [415, 315, 58, 197], [510, 285, 80, 227],
    [620, 330, 62, 182], [710, 250, 68, 262], [800, 300, 56, 212],
    [885, 325, 74, 187],
  ];
  buildings.forEach(([x, y, w, h]) => {
    ctx.fillStyle = '#6e838e';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(245, 238, 222, 0.35)';
    for (let wy = y + 14; wy < 460; wy += 18) {
      for (let wx = x + 8; wx < x + w - 10; wx += 12) {
        ctx.fillRect(wx, wy, 6, 8);
      }
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScreenTexture(theme = 'creator') {
  const { canvas, ctx } = makeCanvas(512, 320);

  if (theme === 'gaming') {
    const g = ctx.createLinearGradient(0, 0, 512, 320);
    g.addColorStop(0, '#0d1822');
    g.addColorStop(0.55, '#193549');
    g.addColorStop(1, '#4b2428');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 320);
    // Horizon geometry
    ctx.fillStyle = '#e56f42';
    ctx.beginPath();
    ctx.arc(360, 145, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#091119';
    ctx.beginPath();
    ctx.moveTo(0, 230); ctx.lineTo(130, 140); ctx.lineTo(250, 215);
    ctx.lineTo(390, 165); ctx.lineTo(512, 235); ctx.lineTo(512, 320); ctx.lineTo(0, 320);
    ctx.fill();
    // HUD overlay
    ctx.fillStyle = '#38d39f';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('FPS 240  ·  RTX 4060  ·  62°C', 20, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui';
    ctx.fillText('ROG G16', 24, 282);
  } else if (theme === 'ide') {
    ctx.fillStyle = '#181c24';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#11141a';
    ctx.fillRect(0, 0, 96, 320);
    ctx.fillStyle = '#242935';
    ctx.fillRect(96, 0, 416, 26);
    const lines = [
      ['#7aa2f7', 'import', '#c0caf5', ' { Showroom } from ', '#9ece6a', '"./pitory3d"'],
      ['#bb9af7', 'const', '#c0caf5', ' store = ', '#7dcfff', 'initAddisStore()'],
      ['#565f89', '// Ethiopian Birr live pricing engine', '', '', '', ''],
      ['#bb9af7', 'export function', '#7aa2f7', ' formatETB(n) {', '', ''],
      ['#c0caf5', '  return `ETB ${n.toLocaleString()}`', '', '', '', ''],
      ['#c0caf5', '}', '', '', '', ''],
      ['#e0af68', 'store.loadZone(', '#9ece6a', '"networking"', '#e0af68', ')'],
    ];
    ctx.font = '13px monospace';
    lines.forEach((l, i) => {
      let x = 116;
      const y = 62 + i * 24;
      for (let j = 0; j < l.length; j += 2) {
        if (!l[j + 1]) continue;
        ctx.fillStyle = l[j];
        ctx.fillText(l[j + 1], x, y);
        x += ctx.measureText(l[j + 1]).width;
      }
    });
    // Terminal bar
    ctx.fillStyle = '#0f1218';
    ctx.fillRect(96, 240, 416, 80);
    ctx.fillStyle = '#9ece6a';
    ctx.fillText('✓ Vite ready in 192ms · Pitory 3D Online', 114, 275);
  } else if (theme === 'cad') {
    ctx.fillStyle = '#141a21';
    ctx.fillRect(0, 0, 512, 320);
    // Subtle viewport grid
    ctx.strokeStyle = 'rgba(130, 170, 200, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke();
    }
    for (let y = 0; y < 320; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    // 3D wireframe architectural cube
    ctx.strokeStyle = '#58c4dd';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(175, 95, 160, 115);
    ctx.strokeStyle = '#e5b057';
    ctx.strokeRect(215, 65, 160, 115);
    ctx.beginPath();
    ctx.moveTo(175, 95); ctx.lineTo(215, 65);
    ctx.moveTo(335, 95); ctx.lineTo(375, 65);
    ctx.moveTo(175, 210); ctx.lineTo(215, 180);
    ctx.moveTo(335, 210); ctx.lineTo(375, 180);
    ctx.stroke();
    ctx.fillStyle = '#dbe4ee';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('PITORY TITAN · 3D RENDER 4K', 20, 28);
    ctx.fillStyle = '#58c4dd';
    ctx.fillText('RTX 4080S · VRAM 16GB', 20, 298);
  } else if (theme === 'macos') {
    const g = ctx.createLinearGradient(0, 0, 512, 320);
    g.addColorStop(0, '#1d4d57');
    g.addColorStop(0.5, '#2b7a78');
    g.addColorStop(1, '#d8a65a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 320);
    // Soft ribbon shapes
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.ellipse(170, 190, 210, 90, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(10,30,36,0.22)';
    ctx.beginPath(); ctx.ellipse(350, 130, 180, 110, 0.3, 0, Math.PI * 2); ctx.fill();
    // Dock
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(146, 286, 220, 24);
    ['#34c759', '#007aff', '#ff9500', '#ff3b30', '#ffd60a', '#5ac8fa'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(160 + i * 33, 291, 18, 14);
    });
    // Top bar
    ctx.fillStyle = 'rgba(20,25,30,0.3)';
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillStyle = '#fff';
    ctx.font = '11px system-ui';
    ctx.fillText('Finder   File   Edit   View', 18, 13);
    ctx.fillText('Addis Ababa 100%', 402, 13);
  } else if (theme === 'business') {
    ctx.fillStyle = '#f5f7fa';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#1b365d';
    ctx.fillRect(0, 0, 512, 42);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px system-ui';
    ctx.fillText('Pitory Enterprise Analytics · ETB', 18, 26);
    // Bars
    const vals = [70, 110, 95, 145, 175, 155, 200];
    vals.forEach((v, i) => {
      ctx.fillStyle = i === 6 ? '#0f766e' : '#35608f';
      ctx.fillRect(46 + i * 62, 265 - v, 38, v);
    });
    ctx.fillStyle = '#475569';
    ctx.font = '12px system-ui';
    ctx.fillText('Q1        Q2        Q3        Q4        Bole      Piassa    Growth', 46, 290);
  } else {
    // creator OLED
    const g = ctx.createLinearGradient(0, 0, 512, 320);
    g.addColorStop(0, '#102421');
    g.addColorStop(0.5, '#1e5045');
    g.addColorStop(1, '#c8923a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 320);
    // Abstract golden arcs
    ctx.strokeStyle = 'rgba(246, 212, 130, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(256, 160, 108, 0, Math.PI * 1.4); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(256, 160, 82, 0.6, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f8f4eb';
    ctx.textAlign = 'center';
    ctx.font = '700 32px system-ui';
    ctx.fillText('PITORY OLED', 256, 158);
    ctx.fillStyle = '#f2ca77';
    ctx.font = '500 14px system-ui';
    ctx.fillText('3.2K 120Hz · 100% DCI-P3', 256, 186);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createKeyboardTexture(rgb = false) {
  const { canvas, ctx } = makeCanvas(512, 220);
  ctx.fillStyle = '#1d2026';
  ctx.fillRect(0, 0, 512, 220);
  const rows = 5;
  const cols = 14;
  const pad = 12;
  const kw = (512 - pad * 2) / cols;
  const kh = (220 - pad * 2) / rows;
  const rgbColors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#38d39f'];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let w = kw - 5;
      let x = pad + c * kw;
      if (r === 4 && c === 4) { w = kw * 5 - 5; c += 4; }
      const y = pad + r * kh;
      if (rgb) {
        ctx.fillStyle = rgbColors[(c + r) % rgbColors.length];
        ctx.fillRect(x - 1, y - 1, w + 2, kh - 3);
      }
      ctx.fillStyle = '#2d313a';
      ctx.fillRect(x + 1, y + 1, w - 2, kh - 7);
      ctx.fillStyle = rgb ? '#ffffff' : 'rgba(225,230,238,0.55)';
      ctx.fillRect(x + 6, y + 8, Math.min(10, w * 0.4), 2.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSwitchPanelTexture() {
  const { canvas, ctx } = makeCanvas(1024, 128);
  ctx.fillStyle = '#c8ced6';
  ctx.fillRect(0, 0, 1024, 128);
  // LCM mini screen on left
  ctx.fillStyle = '#11161d';
  ctx.fillRect(28, 22, 110, 84);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('UniFi', 44, 56);
  ctx.fillStyle = '#34d399';
  ctx.font = '12px monospace';
  ctx.fillText('24P PoE+', 44, 82);

  // 24 RJ45 ports (2 rows x 12)
  for (let col = 0; col < 12; col++) {
    for (let row = 0; row < 2; row++) {
      const px = 190 + col * 52;
      const py = 22 + row * 48;
      ctx.fillStyle = '#1d2229';
      ctx.fillRect(px, py, 38, 34);
      ctx.fillStyle = '#d4a34f';
      ctx.fillRect(px + 6, py + 25, 26, 4);
      // Link LED
      ctx.fillStyle = (col + row) % 3 === 0 ? '#22c55e' : '#38bdf8';
      ctx.fillRect(px + 4, py + 4, 7, 5);
    }
  }
  // 2 SFP uplink cages
  ctx.fillStyle = '#171b22';
  ctx.fillRect(852, 24, 56, 78);
  ctx.fillRect(924, 24, 56, 78);
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 3;
  ctx.strokeRect(858, 32, 44, 28);
  ctx.strokeRect(930, 32, 44, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
