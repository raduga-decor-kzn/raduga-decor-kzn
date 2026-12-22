import * as THREE from 'three';
import type { TexturePattern } from '../data/catalog';

export interface ProceduralTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const int = parseInt(clean, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

export function createSurfaceTextureSet(
  pattern: TexturePattern,
  primaryHex: string,
  secondaryHex: string,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): ProceduralTextureSet {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;
  const rCtx = roughCanvas.getContext('2d')!;

  const c1 = hexToRgb(primaryHex);
  const c2 = hexToRgb(secondaryHex);
  const rand = createSeededRandom(
    pattern.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 137)
  );

  // Base fill
  cCtx.fillStyle = primaryHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(128,128,128)';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(180,180,180)';
  rCtx.fillRect(0, 0, size, size);

  if (pattern === 'travertine') {
    for (let y = 0; y < size; y += 2) {
      const wave = Math.sin(y * 0.045) * 0.5 + 0.5;
      const t = wave * 0.35 + rand() * 0.25;
      cCtx.fillStyle = mixRgb(c1, c2, t);
      cCtx.fillRect(0, y, size, 2 + Math.floor(rand() * 3));
      const bVal = Math.round(118 + t * 44);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(0, y, size, 2);
    }
    // Mineral pores
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 8 + rand() * 44;
      const h = 1.5 + rand() * 3.5;
      cCtx.fillStyle = mixRgb(c2, [85, 72, 58], 0.35 * rand());
      cCtx.globalAlpha = 0.28 + rand() * 0.22;
      cCtx.fillRect(x, y, w, h);
      bCtx.fillStyle = 'rgb(52,52,52)';
      bCtx.globalAlpha = 0.45;
      bCtx.fillRect(x, y, w, h);
    }
    cCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
  } else if (pattern === 'venetian') {
    for (let i = 0; i < 160; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = 28 + rand() * 85;
      const ry = 18 + rand() * 55;
      const angle = rand() * Math.PI;
      const t = rand();
      cCtx.save();
      cCtx.translate(x, y);
      cCtx.rotate(angle);
      cCtx.globalAlpha = 0.16 + rand() * 0.18;
      cCtx.fillStyle = mixRgb(c1, c2, t);
      cCtx.beginPath();
      cCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      cCtx.fill();
      cCtx.restore();

      const rVal = Math.round(70 + t * 110);
      rCtx.save();
      rCtx.translate(x, y);
      rCtx.rotate(angle);
      rCtx.globalAlpha = 0.22;
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.beginPath();
      rCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      rCtx.fill();
      rCtx.restore();

      const bVal = Math.round(108 + t * 50);
      bCtx.save();
      bCtx.translate(x, y);
      bCtx.rotate(angle);
      bCtx.globalAlpha = 0.2;
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.beginPath();
      bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }
  } else if (pattern === 'microcement' || pattern === 'arch_concrete') {
    // Broad troweled clouds
    for (let i = 0; i < 120; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 35 + rand() * 95;
      const t = rand();
      const grad = cCtx.createRadialGradient(x, y, 4, x, y, rad);
      grad.addColorStop(0, mixRgb(c1, c2, t));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      cCtx.globalAlpha = 0.26;
      cCtx.fillStyle = grad;
      cCtx.beginPath();
      cCtx.arc(x, y, rad, 0, Math.PI * 2);
      cCtx.fill();

      const bGrad = bCtx.createRadialGradient(x, y, 4, x, y, rad);
      const bVal = Math.round(100 + t * 65);
      bGrad.addColorStop(0, `rgb(${bVal},${bVal},${bVal})`);
      bGrad.addColorStop(1, 'rgba(128,128,128,0)');
      bCtx.globalAlpha = 0.22;
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.arc(x, y, rad, 0, Math.PI * 2);
      bCtx.fill();
    }
    cCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
    // Fine mineral grit
    for (let i = 0; i < 1400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const s = 1 + rand() * 2;
      const dark = rand() > 0.5;
      cCtx.fillStyle = dark ? 'rgba(30,30,30,0.08)' : 'rgba(255,255,255,0.08)';
      cCtx.fillRect(x, y, s, s);
      bCtx.fillStyle = dark ? 'rgb(95,95,95)' : 'rgb(162,162,162)';
      bCtx.fillRect(x, y, s, s);
    }
    if (pattern === 'arch_concrete') {
      // Architectural panel seams & tie holes
      cCtx.strokeStyle = 'rgba(40,45,50,0.22)';
      cCtx.lineWidth = 2;
      bCtx.strokeStyle = 'rgb(40,40,40)';
      bCtx.lineWidth = 3;
      for (let gx = 0; gx <= size; gx += size / 2) {
        cCtx.beginPath();
        cCtx.moveTo(gx, 0);
        cCtx.lineTo(gx, size);
        cCtx.stroke();
        bCtx.beginPath();
        bCtx.moveTo(gx, 0);
        bCtx.lineTo(gx, size);
        bCtx.stroke();
      }
      cCtx.beginPath();
      cCtx.moveTo(0, size / 2);
      cCtx.lineTo(size, size / 2);
      cCtx.stroke();
      const holes = [
        [64, 64], [192, 64], [320, 64], [448, 64],
        [64, 448], [192, 448], [320, 448], [448, 448],
      ];
      holes.forEach(([hx, hy]) => {
        cCtx.fillStyle = 'rgba(55,60,66,0.45)';
        cCtx.beginPath();
        cCtx.arc(hx, hy, 4, 0, Math.PI * 2);
        cCtx.fill();
        bCtx.fillStyle = 'rgb(28,28,28)';
        bCtx.beginPath();
        bCtx.arc(hx, hy, 4.5, 0, Math.PI * 2);
        bCtx.fill();
      });
    }
  } else if (pattern === 'silk') {
    for (let i = 0; i < 180; i++) {
      const y = rand() * size;
      const t = rand();
      cCtx.strokeStyle = mixRgb(c1, c2, t * 0.65);
      cCtx.globalAlpha = 0.2;
      cCtx.lineWidth = 4 + rand() * 14;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.bezierCurveTo(
        size * 0.3,
        y + (rand() - 0.5) * 35,
        size * 0.7,
        y + (rand() - 0.5) * 35,
        size,
        y
      );
      cCtx.stroke();

      const rVal = Math.round(90 + t * 80);
      rCtx.strokeStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.globalAlpha = 0.24;
      rCtx.lineWidth = 8;
      rCtx.beginPath();
      rCtx.moveTo(0, y);
      rCtx.bezierCurveTo(
        size * 0.3,
        y + (rand() - 0.5) * 35,
        size * 0.7,
        y + (rand() - 0.5) * 35,
        size,
        y
      );
      rCtx.stroke();
    }
    cCtx.globalAlpha = 1;
    rCtx.globalAlpha = 1;
  } else if (pattern === 'lime' || pattern === 'silicone_plaster') {
    const grainCount = pattern === 'silicone_plaster' ? 4200 : 1200;
    for (let i = 0; i < 90; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 40 + rand() * 110;
      const t = rand();
      const grad = cCtx.createRadialGradient(x, y, 5, x, y, rad);
      grad.addColorStop(0, mixRgb(c1, c2, t * 0.55));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      cCtx.globalAlpha = 0.18;
      cCtx.fillStyle = grad;
      cCtx.beginPath();
      cCtx.arc(x, y, rad, 0, Math.PI * 2);
      cCtx.fill();
    }
    cCtx.globalAlpha = 1;
    for (let i = 0; i < grainCount; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = pattern === 'silicone_plaster' ? 1.5 + rand() * 2.2 : 1 + rand() * 1.4;
      const v = rand();
      cCtx.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(55,50,45,0.09)';
      cCtx.fillRect(x, y, r, r);
      const bVal = Math.round(70 + v * 130);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(x, y, r, r);
    }
  } else if (pattern === 'slate_stone') {
    const rows = 4;
    const cols = 2;
    const cellW = size / cols;
    const cellH = size / rows;
    for (let ry = 0; ry < rows; ry++) {
      const offset = (ry % 2) * (cellW * 0.5);
      for (let rx = -1; rx <= cols; rx++) {
        const x0 = rx * cellW + offset;
        const y0 = ry * cellH;
        const t = rand() * 0.55;
        cCtx.fillStyle = mixRgb(c1, c2, t);
        cCtx.fillRect(x0 + 2, y0 + 2, cellW - 4, cellH - 4);
        // Subtle stone striations
        for (let s = 0; s < 14; s++) {
          cCtx.fillStyle = 'rgba(255,255,255,0.03)';
          cCtx.fillRect(x0 + 4, y0 + rand() * cellH, cellW - 8, 2 + rand() * 6);
          bCtx.fillStyle = `rgb(${Math.round(110 + rand() * 48)},${Math.round(110 + rand() * 48)},${Math.round(110 + rand() * 48)})`;
          bCtx.fillRect(x0 + 4, y0 + rand() * cellH, cellW - 8, 2 + rand() * 5);
        }
        cCtx.strokeStyle = 'rgba(18,22,26,0.68)';
        cCtx.lineWidth = 3;
        cCtx.strokeRect(x0 + 1.5, y0 + 1.5, cellW - 3, cellH - 3);
        bCtx.strokeStyle = 'rgb(20,20,20)';
        bCtx.lineWidth = 4;
        bCtx.strokeRect(x0 + 1.5, y0 + 1.5, cellW - 3, cellH - 3);
      }
    }
  } else if (pattern === 'thermo_ash') {
    const slats = 8;
    const slatH = size / slats;
    for (let i = 0; i < slats; i++) {
      const y0 = i * slatH;
      const tone = rand() * 0.45;
      cCtx.fillStyle = mixRgb(c1, c2, tone);
      cCtx.fillRect(0, y0, size, slatH - 6);
      // Wood grain lines
      for (let g = 0; g < 18; g++) {
        const gy = y0 + rand() * (slatH - 8);
        cCtx.strokeStyle = mixRgb(c2, [45, 28, 16], 0.35 * rand());
        cCtx.globalAlpha = 0.25;
        cCtx.lineWidth = 1 + rand() * 2;
        cCtx.beginPath();
        cCtx.moveTo(0, gy);
        cCtx.bezierCurveTo(
          size * 0.35,
          gy + (rand() - 0.5) * 6,
          size * 0.65,
          gy + (rand() - 0.5) * 6,
          size,
          gy
        );
        cCtx.stroke();
      }
      cCtx.globalAlpha = 1;
      // Dark shadow gap between slats
      cCtx.fillStyle = '#24170e';
      cCtx.fillRect(0, y0 + slatH - 6, size, 6);
      bCtx.fillStyle = 'rgb(18,18,18)';
      bCtx.fillRect(0, y0 + slatH - 6, size, 6);
      bCtx.fillStyle = 'rgb(175,175,175)';
      bCtx.fillRect(0, y0, size, slatH - 6);
    }
  }

  const configureTex = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = Math.min(8, maxAnisotropy);
    tex.needsUpdate = true;
    return tex;
  };

  const map = configureTex(colorCanvas, true);
  const bumpMap = configureTex(bumpCanvas, false);
  const roughnessMap = configureTex(roughCanvas, false);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export function createOakFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = createSeededRandom(901);

  ctx.fillStyle = '#cbb79c';
  ctx.fillRect(0, 0, size, size);

  const plankH = 64;
  for (let row = 0; row < size / plankH; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let x = -128; x < size; x += 256) {
      const shade = Math.round(rand() * 20 - 10);
      ctx.fillStyle = `rgb(${202 + shade},${180 + shade},${150 + shade})`;
      ctx.fillRect(x + offset, y, 254, plankH - 2);
      for (let g = 0; g < 10; g++) {
        ctx.strokeStyle = 'rgba(120, 95, 68, 0.14)';
        ctx.lineWidth = 1;
        const gy = y + rand() * (plankH - 4);
        ctx.beginPath();
        ctx.moveTo(x + offset, gy);
        ctx.lineTo(x + offset + 254, gy + (rand() - 0.5) * 3);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(92, 72, 52, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + offset, y, 254, plankH - 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.1,
    size / 2,
    size / 2,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(20, 22, 26, 0.36)');
  grad.addColorStop(0.55, 'rgba(20, 22, 26, 0.14)');
  grad.addColorStop(1, 'rgba(20, 22, 26, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
