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

  const roughTex = finalizeTexture(cRough, { repeat: [7, 5.5], srgb: false });
  return {
    map: finalizeTexture(cCol, { repeat: [7, 5.5], srgb: true }),
    roughnessMap: roughTex,
    bumpMap: roughTex,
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
      ['#bb9af7', 'const', '#c0caf5', ' store = ', '#7dcfff', 'initBahirDarStore()'],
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
    ctx.fillText('Bahir Dar 100%', 402, 13);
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
    ctx.fillText('Q1        Q2        Q3        Q4        BahirDar  Online    Growth', 46, 290);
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

// High-resolution glossy Calacatta marble porcelain tile floor (matches real Pitory Computer Bahir Dar shop)
export function createMarbleTileTextures() {
  const size = 1024;
  const { canvas: cCol, ctx } = makeCanvas(size, size);
  const { canvas: cRough, ctx: rCtx } = makeCanvas(size, size);
  const { canvas: cBump, ctx: bCtx } = makeCanvas(size, size);

  let seed = 8841;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Subtle tile-to-tile tonal variation across 2x2 large-format porcelain tiles
  const tileTones = ['#e9ebee', '#e4e7eb', '#e6e8ec', '#ecedef'];
  const half = size / 2;
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      ctx.fillStyle = tileTones[ty * 2 + tx];
      ctx.fillRect(tx * half, ty * half, half, half);
    }
  }
  rCtx.fillStyle = '#242424';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#d0d0d0';
  bCtx.fillRect(0, 0, size, size);

  // Soft cloudy mineral depth
  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 70 + rand() * 190;
    const g = ctx.createRadialGradient(x, y, 8, x, y, rad);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(182, 192, 204, 0.25)' : 'rgba(252, 253, 255, 0.42)');
    g.addColorStop(1, 'rgba(220, 225, 232, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Primary expressive grey-slate Calacatta veins + delicate warm-taupe wisps
  for (let v = 0; v < 46; v++) {
    const isWarm = v % 5 === 0;
    ctx.strokeStyle = isWarm ? 'rgba(168, 152, 132, 0.28)' : 'rgba(116, 128, 144, 0.38)';
    ctx.lineWidth = isWarm ? 0.7 + rand() * 1.4 : 0.9 + rand() * 3.4;
    ctx.globalAlpha = 0.16 + rand() * 0.32;
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    const segs = 5 + Math.floor(rand() * 4);
    for (let s = 0; s < segs; s++) {
      const nx = x + 46 + rand() * 88;
      const ny = y + (rand() - 0.5) * 90;
      ctx.quadraticCurveTo(x + 28, y + (rand() - 0.5) * 58, nx, ny);
      x = nx;
      y = ny;
    }
    ctx.stroke();

    // Subtle roughness variation inside veins
    rCtx.strokeStyle = 'rgba(72, 72, 72, 0.35)';
    rCtx.lineWidth = ctx.lineWidth + 1;
    rCtx.stroke();
  }
  ctx.globalAlpha = 1;

  // Crisp recessed tile grout seams (2x2)
  const drawGrid = (c, color, lw) => {
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.strokeRect(0, 0, half, half);
    c.strokeRect(half, 0, half, half);
    c.strokeRect(0, half, half, half);
    c.strokeRect(half, half, half, half);
  };
  drawGrid(ctx, 'rgba(128, 136, 148, 0.52)', 4);
  drawGrid(rCtx, '#9e9e9e', 6);
  drawGrid(bCtx, '#525252', 7);

  return {
    map: finalizeTexture(cCol, { repeat: [6.5, 5], srgb: true }),
    roughnessMap: finalizeTexture(cRough, { repeat: [6.5, 5], srgb: false }),
    bumpMap: finalizeTexture(cBump, { repeat: [6.5, 5], srgb: false }),
  };
}

// Authentic neon wall sign matching photo-1 & photo-4: cyan laptop medallion + glowing red PITORY COMPUTER text
export function createNeonPitorySignTexture() {
  const { canvas, ctx } = makeCanvas(1280, 420);
  ctx.clearRect(0, 0, 1280, 420);

  const cx = 640;
  const cy = 200;

  // Subtle frosted circular acrylic disc behind center emblem
  const disc = ctx.createRadialGradient(cx, cy, 12, cx, cy, 122);
  disc.addColorStop(0, 'rgba(210, 232, 240, 0.46)');
  disc.addColorStop(0.84, 'rgba(180, 204, 218, 0.34)');
  disc.addColorStop(1, 'rgba(120, 150, 175, 0)');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  // Outer glowing cyan/teal ring around laptop medallion
  ctx.save();
  ctx.shadowColor = '#38e8ff';
  ctx.shadowBlur = 28;
  ctx.strokeStyle = '#6cf4ff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.stroke();

  // Laptop outline icon inside medallion (above wordmark center)
  ctx.strokeStyle = '#9cf8ff';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.roundRect(cx - 46, cy - 82, 92, 54, 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 60, cy - 20);
  ctx.lineTo(cx + 60, cy - 20);
  ctx.lineTo(cx + 48, cy - 10);
  ctx.lineTo(cx - 48, cy - 10);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Red neon glow pass
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 94px "Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.save();
  ctx.shadowColor = '#ff2a1f';
  ctx.shadowBlur = 36;
  ctx.fillStyle = '#ff4336';
  ctx.fillText('PITORY COMPUTER', cx, cy + 28);
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ff6b57';
  ctx.fillText('PITORY COMPUTER', cx, cy + 28);
  // Crisp hot neon core highlight
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd9d1';
  ctx.font = '700 94px "Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.globalAlpha = 0.72;
  ctx.fillText('PITORY COMPUTER', cx, cy + 28);
  ctx.restore();

  // Subtle Amharic subtitle line underneath
  ctx.save();
  ctx.shadowColor = '#38e8ff';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#c8f8ff';
  ctx.font = '600 28px "Noto Sans Ethiopic", system-ui, sans-serif';
  ctx.fillText('ፒቶሪ ኮምፒውተር · ባህር ዳር', cx, cy + 168);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Retail carton/box front artwork for the real shop's glass wall cabinets & corner racks
export function createShopBoxTexture(brand, sub = '', { bg = '#b8966b', fg = '#1e1b18', accent = '#c62828', badge = '' } = {}) {
  const { canvas, ctx } = makeCanvas(512, 320);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  // Subtle cardboard/gloss sheen
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, 'rgba(255,255,255,0.14)');
  g.addColorStop(1, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);

  if (accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 512, 42);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.font = '800 72px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(brand, 256, 150);

  if (sub) {
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.78;
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(sub, 256, 224);
    ctx.globalAlpha = 1;
  }

  if (badge) {
    ctx.fillStyle = accent || '#145a43';
    ctx.fillRect(166, 258, 180, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillText(badge, 256, 275);
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Sunlit Bahir Dar palm-tree boulevard visible outside the frameless storefront glass
export function createBahirDarStreetTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#72b0e6');
  sky.addColorStop(0.55, '#bddcf2');
  sky.addColorStop(1, '#f4e8d2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 340);

  // Warm afternoon sun glow
  const sun = ctx.createRadialGradient(780, 120, 14, 780, 120, 210);
  sun.addColorStop(0, 'rgba(255, 250, 232, 0.95)');
  sun.addColorStop(1, 'rgba(255, 235, 190, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 1024, 340);

  // Modern Bahir Dar street buildings across the avenue
  const bldgs = [
    [20, 190, 110, 160, '#cfc8be'], [140, 155, 130, 195, '#b6bec6'],
    [280, 200, 105, 150, '#d8cfb8'], [400, 140, 150, 210, '#a8b5bf'],
    [570, 175, 115, 175, '#cec3b2'], [700, 160, 140, 190, '#b9c1c4'],
    [860, 190, 145, 160, '#d4c9b8'],
  ];
  bldgs.forEach(([x, y, w, h, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(72, 92, 112, 0.42)';
    for (let wy = y + 14; wy < 328; wy += 22) {
      for (let wx = x + 10; wx < x + w - 14; wx += 18) {
        ctx.fillRect(wx, wy, 10, 12);
      }
    }
  });

  // Green boulevard median & asphalt street
  ctx.fillStyle = '#5c7e47';
  ctx.fillRect(0, 336, 1024, 24);
  ctx.fillStyle = '#626870';
  ctx.fillRect(0, 360, 1024, 152);
  // Crisp sidewalk & road lane line
  ctx.fillStyle = '#dcd7ce';
  ctx.fillRect(0, 444, 1024, 68);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let x = 20; x < 1024; x += 96) {
    ctx.fillRect(x, 400, 48, 5);
  }

  // Signature Bahir Dar palm trees along the avenue!
  const drawPalm = (px, h = 195) => {
    ctx.strokeStyle = '#6b533e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(px, 354);
    ctx.quadraticCurveTo(px + 8, 354 - h * 0.5, px, 354 - h);
    ctx.stroke();

    const topY = 354 - h;
    for (let a = 0; a < 9; a++) {
      const ang = -Math.PI * 0.92 + a * (Math.PI * 0.23);
      ctx.strokeStyle = a % 2 === 0 ? '#3f7339' : '#2d582a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(px, topY);
      ctx.quadraticCurveTo(
        px + Math.cos(ang) * 42,
        topY + Math.sin(ang) * 32 - 14,
        px + Math.cos(ang) * 76,
        topY + Math.sin(ang) * 28 + 26
      );
      ctx.stroke();
    }
  };
  [110, 265, 520, 745, 920].forEach((px, i) => drawPalm(px, 165 + (i % 2) * 34));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft ambient-occlusion contact shadow decal texture (circle or rounded rectangle)
export function createContactShadowTexture(shape = 'rect') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  if (shape === 'circle') {
    const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
    g.addColorStop(0, 'rgba(12, 18, 26, 0.56)');
    g.addColorStop(0.55, 'rgba(16, 22, 30, 0.28)');
    g.addColorStop(1, 'rgba(16, 22, 30, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    // Layered soft rounded rectangles (works on all iOS Safari versions without ctx.filter)
    for (let i = 0; i < 14; i++) {
      const pad = 6 + i * 3.2;
      const rad = Math.max(8, 34 - i * 1.4);
      ctx.fillStyle = `rgba(12, 18, 26, ${(0.065 + (i / 14) * 0.035).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(pad, pad, 256 - pad * 2, 256 - pad * 2, rad);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Real dot-pitch warm LED tape texture visible inside glass display cabinets (photo-5 & photo-9)
export function createLedStripTexture(repeat = [8, 1]) {
  const { canvas, ctx } = makeCanvas(256, 32);
  ctx.fillStyle = '#3a3020';
  ctx.fillRect(0, 0, 256, 32);
  for (let x = 8; x < 256; x += 24) {
    const g = ctx.createRadialGradient(x, 16, 1, x, 16, 13);
    g.addColorStop(0, 'rgba(255, 252, 232, 1)');
    g.addColorStop(0.45, 'rgba(255, 214, 128, 0.92)');
    g.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 13, 0, 26, 32);
  }
  return finalizeTexture(canvas, { repeat, srgb: true });
}

// Live Pitory Computer POS screen shown on the center cashier Dell monitor
export function createPosScreenTexture() {
  const { canvas, ctx } = makeCanvas(512, 320);
  ctx.fillStyle = '#121820';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#145a43';
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = '#f8f5ee';
  ctx.font = 'bold 18px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('PITORY COMPUTER POS · BAHIR DAR', 18, 27);

  const rows = [
    ['HP EliteBook 840 G11', 'ETB 124,500'],
    ['Epson EcoTank L3250', 'ETB 48,900'],
    ['TP-Link AX11000 Router', 'ETB 32,000'],
    ['VAT (15% Incl.)', 'Included'],
  ];
  ctx.font = '14px system-ui, sans-serif';
  rows.forEach(([name, price], i) => {
    const y = 78 + i * 38;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)';
    ctx.fillRect(18, y - 18, 476, 30);
    ctx.fillStyle = '#e5e9f0';
    ctx.fillText(name, 28, y);
    ctx.fillStyle = i === 3 ? '#9ca3af' : '#6ee7b7';
    ctx.fillText(price, 365, y);
  });

  ctx.fillStyle = '#1e2733';
  ctx.fillRect(18, 236, 476, 62);
  ctx.strokeStyle = '#e0bc56';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 236, 476, 62);
  ctx.fillStyle = '#9ca3af';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('TELEBIRR / CBE READY · TOTAL DUE', 32, 260);
  ctx.fillStyle = '#f2cf6f';
  ctx.font = 'bold 26px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('ETB 205,400', 32, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Framed shop notice/warranty poster on the right plaster wall (matches photo-4)
export function createWallNoticeTexture() {
  const { canvas, ctx } = makeCanvas(512, 340);
  ctx.fillStyle = '#fbfaf7';
  ctx.fillRect(0, 0, 512, 340);
  ctx.strokeStyle = '#145a43';
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 480, 308);
  ctx.fillStyle = '#145a43';
  ctx.fillRect(42, 42, 428, 56);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText('PITORY COMPUTER', 256, 78);
  ctx.fillStyle = '#1f2933';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Bahir Dar Official Store', 256, 146);
  ctx.font = '18px "Noto Sans Ethiopic", system-ui, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('ፒቶሪ ኮምፒውተር · ባህር ዳር', 256, 184);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#1f2933';
  ctx.fillText('Official 1-Year Warranty · VAT Receipts', 256, 228);
  ctx.fillStyle = '#b8842d';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Telebirr · CBE Birr · Bank Transfer', 256, 268);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft radial glow halo texture for neon wash & ceiling downlights
export function createGlowHaloTexture(inner = 'rgba(255,60,48,0.55)', mid = 'rgba(255,60,48,0.16)') {
  const { canvas, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 124);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, mid);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Unified seamless PBR textures (albedo, bump, roughness) for the sculpted MX Master 3S shell
// Keeps main shell bright neutral so live color tinting (Graphite / Pale Gray) works accurately.
export function createMouseShellTextures() {
  const S = 1024;
  const alb = makeCanvas(S, S);
  const bmp = makeCanvas(S, S);
  const rgh = makeCanvas(S, S);

  // --- Base soft-touch matte shell ---
  alb.ctx.fillStyle = '#f6f7f9';
  alb.ctx.fillRect(0, 0, S, S);
  bmp.ctx.fillStyle = '#808080';
  bmp.ctx.fillRect(0, 0, S, S);
  // Roughness: matte soft-touch (~0.48 -> 122)
  rgh.ctx.fillStyle = '#7c7c7c';
  rgh.ctx.fillRect(0, 0, S, S);

  // Subtle soft-touch micro-grain across the entire shell
  for (let i = 0; i < 14000; i++) {
    const px = Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1) * S;
    const py = Math.abs(Math.sin(i * 78.233) * 19341.123 % 1) * S;
    const dark = i % 2 === 0;
    alb.ctx.fillStyle = dark ? 'rgba(0,0,0,0.025)' : 'rgba(255,255,255,0.035)';
    alb.ctx.fillRect(px, py, 2, 2);
    bmp.ctx.fillStyle = dark ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)';
    bmp.ctx.fillRect(px, py, 2, 2);
  }

  // Soft organic feathered rubber grip masks (left thumb wing + right pinky flank)
  const drawGripMask = (ctx, drawPathFn) => {
    ctx.save();
    drawPathFn(ctx);
    ctx.clip();
  };

  const thumbPath = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(0, 220);
    ctx.bezierCurveTo(175, 225, 235, 360, 240, 520);
    ctx.bezierCurveTo(245, 675, 195, 795, 115, 845);
    ctx.bezierCurveTo(50, 880, 0, 875, 0, 875);
    ctx.closePath();
  };

  const pinkyPath = (ctx) => {
    ctx.beginPath();
    ctx.moveTo(S, 280);
    ctx.bezierCurveTo(S - 115, 305, S - 148, 430, S - 148, 560);
    ctx.bezierCurveTo(S - 148, 685, S - 105, 790, S, 825);
    ctx.closePath();
  };

  // Paint darker matte-rubber zones smoothly (keeps subtle contrast in both Graphite & Pale Gray!)
  for (const pathFn of [thumbPath, pinkyPath]) {
    // Albedo slight darkening (soft-touch elastomer tone)
    drawGripMask(alb.ctx, pathFn);
    alb.ctx.fillStyle = 'rgba(0,0,0,0.28)';
    alb.ctx.fillRect(0, 0, S, S);
    // Subtle diagonal groove shadow lines matching real MX Master 3S ribs
    alb.ctx.lineWidth = 4;
    for (let i = -S; i < S * 2; i += 22) {
      alb.ctx.strokeStyle = 'rgba(0,0,0,0.24)';
      alb.ctx.beginPath();
      alb.ctx.moveTo(i, 0);
      alb.ctx.lineTo(i + 480, S);
      alb.ctx.stroke();
      alb.ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      alb.ctx.beginPath();
      alb.ctx.moveTo(i + 5, 0);
      alb.ctx.lineTo(i + 485, S);
      alb.ctx.stroke();
    }
    alb.ctx.restore();

    // Seam border groove around rubber insert
    alb.ctx.save();
    pathFn(alb.ctx);
    alb.ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    alb.ctx.lineWidth = 4;
    alb.ctx.stroke();
    alb.ctx.restore();

    // Bump map crisp diagonal ridges
    drawGripMask(bmp.ctx, pathFn);
    bmp.ctx.fillStyle = '#5c5c5c';
    bmp.ctx.fillRect(0, 0, S, S);
    for (let i = -S; i < S * 2; i += 22) {
      bmp.ctx.strokeStyle = '#ececec';
      bmp.ctx.lineWidth = 7;
      bmp.ctx.beginPath();
      bmp.ctx.moveTo(i, 0);
      bmp.ctx.lineTo(i + 480, S);
      bmp.ctx.stroke();
      bmp.ctx.strokeStyle = '#222222';
      bmp.ctx.lineWidth = 4;
      bmp.ctx.beginPath();
      bmp.ctx.moveTo(i + 8, 0);
      bmp.ctx.lineTo(i + 488, S);
      bmp.ctx.stroke();
    }
    bmp.ctx.restore();

    bmp.ctx.save();
    pathFn(bmp.ctx);
    bmp.ctx.strokeStyle = '#181818';
    bmp.ctx.lineWidth = 6;
    bmp.ctx.stroke();
    bmp.ctx.restore();

    // Roughness: high matte rubber (~0.88 -> #e0e0e0)
    drawGripMask(rgh.ctx, pathFn);
    rgh.ctx.fillStyle = '#e0e0e0';
    rgh.ctx.fillRect(0, 0, S, S);
    rgh.ctx.restore();
  }

  // Carved subtle panel gap between Left & Right click blades and scroll-wheel collar
  const drawSeam = (ctx, color, w) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    // Center split line from nose back to scroll well
    ctx.beginPath();
    ctx.moveTo(S * 0.5, 0);
    ctx.lineTo(S * 0.5, 130);
    ctx.stroke();
    // Scroll wheel collar cutout dark shadow
    ctx.beginPath();
    ctx.moveTo(S * 0.5, 365);
    ctx.lineTo(S * 0.5, 430);
    ctx.stroke();
    // Curved rear boundary separating click paddles from palm deck
    ctx.beginPath();
    ctx.moveTo(S * 0.14, 415);
    ctx.quadraticCurveTo(S * 0.5, 452, S * 0.86, 415);
    ctx.stroke();
  };
  drawSeam(alb.ctx, 'rgba(0,0,0,0.62)', 6);
  drawSeam(bmp.ctx, '#0a0a0a', 8);

  // Dark inner scroll-well recessed throat right around v ∈ [0.13, 0.37]
  const wellGrad = alb.ctx.createRadialGradient(S * 0.5, 250, 12, S * 0.5, 250, 120);
  wellGrad.addColorStop(0, 'rgba(0,0,0,0.78)');
  wellGrad.addColorStop(0.55, 'rgba(0,0,0,0.45)');
  wellGrad.addColorStop(1, 'rgba(0,0,0,0)');
  alb.ctx.save();
  alb.ctx.translate(S * 0.5, 250);
  alb.ctx.scale(0.36, 1.0);
  alb.ctx.fillStyle = wellGrad;
  alb.ctx.beginPath();
  alb.ctx.arc(0, 0, 125, 0, Math.PI * 2);
  alb.ctx.fill();
  alb.ctx.restore();

  // Subtle sculpted palm edge shading
  const edgeGrad = alb.ctx.createLinearGradient(0, 0, S, 0);
  edgeGrad.addColorStop(0, 'rgba(0,0,0,0.22)');
  edgeGrad.addColorStop(0.12, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(0.88, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(1, 'rgba(0,0,0,0.20)');
  alb.ctx.fillStyle = edgeGrad;
  alb.ctx.fillRect(0, 0, S, S);

  // Crisp aspect-corrected "logi" palm mark (compensates for shell W:L ≈ 0.67 ratio)
  alb.ctx.save();
  alb.ctx.translate(S * 0.52, S * 0.78);
  alb.ctx.scale(1.0, 0.68);
  alb.ctx.fillStyle = 'rgba(0,0,0,0.36)';
  alb.ctx.font = '700 72px system-ui, -apple-system, sans-serif';
  alb.ctx.textAlign = 'center';
  alb.ctx.textBaseline = 'middle';
  alb.ctx.fillText('logi', 0, 0);
  alb.ctx.restore();

  // Slight deboss for the logo in the bump map
  bmp.ctx.save();
  bmp.ctx.translate(S * 0.52, S * 0.78);
  bmp.ctx.scale(1.0, 0.68);
  bmp.ctx.fillStyle = '#555555';
  bmp.ctx.font = '700 72px system-ui, -apple-system, sans-serif';
  bmp.ctx.textAlign = 'center';
  bmp.ctx.textBaseline = 'middle';
  bmp.ctx.fillText('logi', 0, 0);
  bmp.ctx.restore();

  const map = new THREE.CanvasTexture(alb.canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bmp.canvas);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(rgh.canvas);
  roughnessMap.anisotropy = 4;

  return { map, bumpMap, roughnessMap };
}

// Precision CNC machined MagSpeed stainless-steel scroll wheel grooves
export function createKnurledWheelTexture() {
  const { canvas, ctx } = makeCanvas(256, 64);
  ctx.fillStyle = '#b4bcc6';
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(x, 0, 3, 64);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 3, 0, 2, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

// Boss of Pitory Computer — Burgundy, mustard, navy & cream plaid flannel jacket texture (photo-2.jpg)
export function createPlaidFlannelTexture() {
  const S = 512;
  const { canvas, ctx } = makeCanvas(S, S);
  ctx.fillStyle = '#6e1e2b'; // deep burgundy base
  ctx.fillRect(0, 0, S, S);

  const bands = [
    { pos: 0, w: 46, color: 'rgba(26,34,58,0.68)' },     // navy
    { pos: 72, w: 12, color: 'rgba(218,154,54,0.78)' },  // mustard
    { pos: 118, w: 28, color: 'rgba(235,214,190,0.58)' },// cream
    { pos: 180, w: 56, color: 'rgba(130,28,46,0.65)' },  // burgundy bright
    { pos: 256, w: 42, color: 'rgba(22,30,52,0.72)' },   // navy
    { pos: 320, w: 10, color: 'rgba(222,162,62,0.82)' }, // mustard
    { pos: 356, w: 30, color: 'rgba(236,216,192,0.55)' },// cream
    { pos: 424, w: 44, color: 'rgba(104,24,38,0.68)' },  // wine
  ];
  bands.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.pos, 0, b.w, S);
  });
  bands.forEach((b) => {
    ctx.fillStyle = b.color.replace(/[\d.]+\)$/, (m) => `${Math.max(0.2, parseFloat(m) * 0.72)})`);
    ctx.fillRect(0, b.pos, S, b.w);
  });
  // Crisp woven flannel diagonal grain
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < S; i += 4) ctx.fillRect(i, 0, 1, S);
  for (let i = 0; i < S; i += 4) ctx.fillRect(0, i, S, 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  return tex;
}

// Warm oatmeal/tan shearling sherpa fleece lining texture
export function createSherpaFleeceTexture() {
  const S = 256;
  const { canvas, ctx } = makeCanvas(S, S);
  ctx.fillStyle = '#cf9e76';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1600; i++) {
    const x = Math.abs(Math.sin(i * 19.31) * 43758.5 % 1) * S;
    const y = Math.abs(Math.sin(i * 73.17) * 19341.7 % 1) * S;
    const r = 3 + (i % 5);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(246,220,192,0.52)' : i % 3 === 1 ? 'rgba(165,112,72,0.38)' : 'rgba(218,176,138,0.46)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Boss's inner brown botanical/bamboo-leaf button-up shirt texture
export function createBotanicalShirtTexture() {
  const S = 256;
  const { canvas, ctx } = makeCanvas(S, S);
  ctx.fillStyle = '#5f2d27';
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(232,214,194,0.68)';
  ctx.fillStyle = 'rgba(232,214,194,0.58)';
  for (let i = 0; i < 24; i++) {
    const cx = Math.abs(Math.sin(i * 17.3) * 100 % 1) * S;
    const cy = Math.abs(Math.sin(i * 41.9) * 100 % 1) * S;
    const ang = (i % 6) * 0.9;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.ellipse(k * 9, Math.abs(k) * 4, 14, 3.2, k * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Short curly dark hair texture for back/crown of head
export function createCurlyHairTexture() {
  const S = 256;
  const { canvas, ctx } = makeCanvas(S, S);
  ctx.fillStyle = '#141212';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const x = Math.abs(Math.sin(i * 23.7) * 4375.5 % 1) * S;
    const y = Math.abs(Math.sin(i * 61.3) * 1934.7 % 1) * S;
    const r = 3 + (i % 4);
    ctx.strokeStyle = i % 2 === 0 ? '#2a2422' : '#0b0a0a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 1.5);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}



