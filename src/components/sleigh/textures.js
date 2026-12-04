import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  return tex;
}

function fillNoiseImageData(ctx, w, h, minVal, maxVal) {
  const img = ctx.createImageData(w, h);
  const data = img.data;
  const span = maxVal - minVal;
  for (let i = 0; i < data.length; i += 4) {
    const v = minVal + ((Math.random() * span) | 0);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

export function createWoodTextures(baseHex = '#8c1515', grainHex = '#4a0808', repeatX = 2, repeatY = 2) {
  const size = 256;
  const { canvas: colC, ctx: col } = makeCanvas(size, size);
  const { canvas: bmpC, ctx: bmp } = makeCanvas(size, size);

  col.fillStyle = baseHex;
  col.fillRect(0, 0, size, size);
  bmp.fillStyle = '#808080';
  bmp.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i++) {
    const y = Math.random() * size;
    const h = 1 + Math.random() * 2.5;
    col.fillStyle = grainHex;
    col.globalAlpha = 0.08 + Math.random() * 0.22;
    col.fillRect(0, y, size, h);

    const gVal = Math.floor(90 + Math.random() * 75);
    bmp.fillStyle = `rgb(${gVal},${gVal},${gVal})`;
    bmp.globalAlpha = 0.35;
    bmp.fillRect(0, y, size, h);
  }
  col.globalAlpha = 1;
  bmp.globalAlpha = 1;

  col.strokeStyle = grainHex;
  bmp.strokeStyle = '#606060';
  for (let i = 0; i < 32; i++) {
    const y0 = (i / 32) * size;
    col.globalAlpha = 0.14;
    bmp.globalAlpha = 0.22;
    col.beginPath();
    bmp.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const dy = Math.sin(x * 0.04 + i * 0.6) * 3;
      if (x === 0) {
        col.moveTo(x, y0 + dy);
        bmp.moveTo(x, y0 + dy);
      } else {
        col.lineTo(x, y0 + dy);
        bmp.lineTo(x, y0 + dy);
      }
    }
    col.stroke();
    bmp.stroke();
  }

  return {
    map: finalizeTexture(colC, repeatX, repeatY, true),
    bumpMap: finalizeTexture(bmpC, repeatX, repeatY, false),
  };
}

export function createTuftedVelvetTextures() {
  const size = 256;
  const { canvas: colC, ctx: col } = makeCanvas(size, size);
  const { canvas: bmpC, ctx: bmp } = makeCanvas(size, size);

  // Base velvet color with subtle per-pixel pile variation via ImageData
  const img = col.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const delta = ((Math.random() - 0.5) * 14) | 0;
    data[i] = Math.min(255, Math.max(0, 127 + delta));
    data[i + 1] = Math.min(255, Math.max(0, 17 + (delta >> 1)));
    data[i + 2] = Math.min(255, Math.max(0, 22 + (delta >> 1)));
    data[i + 3] = 255;
  }
  col.putImageData(img, 0, 0);

  bmp.fillStyle = '#c8c8c8';
  bmp.fillRect(0, 0, size, size);

  const step = 32;
  col.strokeStyle = 'rgba(35, 4, 8, 0.55)';
  col.lineWidth = 2;
  bmp.strokeStyle = '#303030';
  bmp.lineWidth = 3;

  for (let i = -size; i <= size * 2; i += step) {
    col.beginPath();
    col.moveTo(i, 0);
    col.lineTo(i + size, size);
    col.stroke();

    col.beginPath();
    col.moveTo(i, 0);
    col.lineTo(i - size, size);
    col.stroke();

    bmp.beginPath();
    bmp.moveTo(i, 0);
    bmp.lineTo(i + size, size);
    bmp.stroke();

    bmp.beginPath();
    bmp.moveTo(i, 0);
    bmp.lineTo(i - size, size);
    bmp.stroke();
  }

  for (let y = 0; y <= size; y += step / 2) {
    for (let x = 0; x <= size; x += step / 2) {
      if ((Math.round(x / (step / 2)) + Math.round(y / (step / 2))) % 2 === 0) {
        const grad = bmp.createRadialGradient(x, y, 0.5, x, y, 5);
        grad.addColorStop(0, '#101010');
        grad.addColorStop(1, 'rgba(200,200,200,0)');
        bmp.fillStyle = grad;
        bmp.beginPath();
        bmp.arc(x, y, 5, 0, Math.PI * 2);
        bmp.fill();

        col.fillStyle = '#450a0a';
        col.beginPath();
        col.arc(x, y, 2.4, 0, Math.PI * 2);
        col.fill();
      }
    }
  }

  return {
    map: finalizeTexture(colC, 2, 1, true),
    bumpMap: finalizeTexture(bmpC, 2, 1, false),
  };
}

export function createBurlapTextures() {
  const size = 256;
  const { canvas: colC, ctx: col } = makeCanvas(size, size);
  const { canvas: bmpC, ctx: bmp } = makeCanvas(size, size);

  col.fillStyle = '#8b5a2b';
  col.fillRect(0, 0, size, size);
  bmp.fillStyle = '#808080';
  bmp.fillRect(0, 0, size, size);

  const spacing = 4;
  for (let y = 0; y < size; y += spacing) {
    const shade = 125 + Math.floor(Math.random() * 25);
    col.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.66)}, ${Math.floor(shade * 0.34)})`;
    col.fillRect(0, y, size, 2);
    bmp.fillStyle = '#b5b5b5';
    bmp.fillRect(0, y, size, 2);
  }

  for (let x = 0; x < size; x += spacing) {
    const shade = 110 + Math.floor(Math.random() * 30);
    col.fillStyle = `rgba(${shade}, ${Math.floor(shade * 0.62)}, ${Math.floor(shade * 0.3)}, 0.72)`;
    col.fillRect(x, 0, 2, size);
    bmp.fillStyle = 'rgba(220,220,220,0.6)';
    bmp.fillRect(x, 0, 2, size);
  }

  for (let i = 0; i < 18; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 10 + Math.random() * 24;
    const g = col.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(65, 35, 12, 0.14)');
    g.addColorStop(1, 'rgba(65, 35, 12, 0)');
    col.fillStyle = g;
    col.beginPath();
    col.arc(x, y, r, 0, Math.PI * 2);
    col.fill();
  }

  return {
    map: finalizeTexture(colC, 3, 3, true),
    bumpMap: finalizeTexture(bmpC, 3, 3, false),
  };
}

export function createFabricBumpTexture(repeat = 4) {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size, size);
  fillNoiseImageData(ctx, size, size, 90, 175);
  return finalizeTexture(canvas, repeat, repeat, false);
}

export function createWrappingPaperTexture(bgHex, accentHex, pattern = 'stripes') {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size, size);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = accentHex;
  ctx.strokeStyle = accentHex;

  if (pattern === 'stripes') {
    ctx.lineWidth = 5;
    for (let i = -size; i < size * 2; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  } else if (pattern === 'plaid') {
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < size; i += 16) {
      ctx.fillRect(i, 0, 5, size);
      ctx.fillRect(0, i, size, 5);
    }
    ctx.globalAlpha = 1;
  } else {
    for (let y = 8; y < size; y += 16) {
      for (let x = 8; x < size; x += 16) {
        const ox = (Math.floor(y / 16) % 2) * 8;
        ctx.beginPath();
        ctx.arc((x + ox) % size, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return finalizeTexture(canvas, 1, 1, true);
}

export function createSkinTextures(baseHex = '#eec1a3', blushHex = '#d97b6c') {
  const size = 128;
  const { canvas: colC, ctx: col } = makeCanvas(size, size);
  const { canvas: bmpC, ctx: bmp } = makeCanvas(size, size);

  col.fillStyle = baseHex;
  col.fillRect(0, 0, size, size);
  fillNoiseImageData(bmp, size, size, 112, 144);

  for (let i = 0; i < 32; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 4 + Math.random() * 12;
    const g = col.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(215, 120, 105, 0.06)' : 'rgba(255, 235, 215, 0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    col.fillStyle = g;
    col.beginPath();
    col.arc(x, y, r, 0, Math.PI * 2);
    col.fill();
  }

  const g = col.createRadialGradient(32, 68, 1, 32, 68, 14);
  g.addColorStop(0, blushHex);
  g.addColorStop(1, 'rgba(217,123,108,0)');
  col.globalAlpha = 0.22;
  col.fillStyle = g;
  col.beginPath();
  col.arc(32, 68, 14, 0, Math.PI * 2);
  col.fill();
  col.globalAlpha = 1;

  return {
    map: finalizeTexture(colC, 1, 1, true),
    bumpMap: finalizeTexture(bmpC, 2, 2, false),
  };
}

export function createHairStrandTextures(baseHex = '#f1f5f9', shadowHex = '#cbd5e1') {
  const size = 256;
  const { canvas: colC, ctx: col } = makeCanvas(size, size);
  const { canvas: bmpC, ctx: bmp } = makeCanvas(size, size);

  col.fillStyle = baseHex;
  col.fillRect(0, 0, size, size);
  bmp.fillStyle = '#808080';
  bmp.fillRect(0, 0, size, size);

  for (let i = 0; i < 220; i++) {
    const x = Math.random() * size;
    const w = 1 + Math.random() * 1.6;
    col.strokeStyle = i % 2 === 0 ? shadowHex : baseHex;
    col.globalAlpha = 0.25 + Math.random() * 0.4;
    col.lineWidth = w;
    col.beginPath();
    col.moveTo(x, 0);
    for (let y = 0; y <= size; y += 32) {
      col.lineTo(x + Math.sin(y * 0.06 + i) * 2.2, y);
    }
    col.stroke();

    const gVal = 70 + Math.floor(Math.random() * 140);
    bmp.strokeStyle = `rgb(${gVal},${gVal},${gVal})`;
    bmp.globalAlpha = 0.55;
    bmp.lineWidth = w;
    bmp.beginPath();
    bmp.moveTo(x, 0);
    for (let y = 0; y <= size; y += 32) {
      bmp.lineTo(x + Math.sin(y * 0.06 + i) * 2.2, y);
    }
    bmp.stroke();
  }
  col.globalAlpha = 1;
  bmp.globalAlpha = 1;

  return {
    map: finalizeTexture(colC, 2, 2, true),
    bumpMap: finalizeTexture(bmpC, 2, 2, false),
  };
}

export function createSnowflakeTexture() {
  const size = 64;
  const { canvas, ctx } = makeCanvas(size, size);
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.38, 'rgba(255, 255, 255, 0.92)');
  grad.addColorStop(0.68, 'rgba(255, 255, 255, 0.35)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBackSignTexture(text = 'JOBURI LA SAC!') {
  const logicalW = 1024;
  const logicalH = 440;
  const { canvas, ctx } = makeCanvas(512, 220);

  ctx.scale(0.5, 0.5);
  ctx.clearRect(0, 0, logicalW, logicalH);

  const pad = 28;
  const r = 42;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(logicalW - pad - r, pad);
  ctx.quadraticCurveTo(logicalW - pad, pad, logicalW - pad, pad + r);
  ctx.lineTo(logicalW - pad, logicalH - pad - r);
  ctx.quadraticCurveTo(logicalW - pad, logicalH - pad, logicalW - pad - r, logicalH - pad);
  ctx.lineTo(pad + r, logicalH - pad);
  ctx.quadraticCurveTo(pad, logicalH - pad, pad, logicalH - pad - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  ctx.fillStyle = 'rgba(72, 8, 14, 0.72)';
  ctx.fill();

  const goldGrad = ctx.createLinearGradient(0, 0, logicalW, logicalH);
  goldGrad.addColorStop(0, '#fde68a');
  goldGrad.addColorStop(0.5, '#f59e0b');
  goldGrad.addColorStop(1, '#fef08a');
  ctx.lineWidth = 10;
  ctx.strokeStyle = goldGrad;
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
  ctx.strokeRect(pad + 18, pad + 18, logicalW - (pad + 18) * 2, logicalH - (pad + 18) * 2);
  ctx.restore();

  const drawStar = (cx, cy, rad) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? rad : rad * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawStar(86, 86, 18);
  drawStar(logicalW - 86, 86, 18);
  drawStar(86, logicalH - 86, 18);
  drawStar(logicalW - 86, logicalH - 86, 18);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 94px "Segoe UI", Arial, sans-serif';

  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;

  ctx.lineWidth = 8;
  ctx.strokeStyle = '#5c120b';
  ctx.strokeText(text, logicalW / 2, logicalH / 2 + 4, logicalW - 160);

  const textGrad = ctx.createLinearGradient(0, logicalH * 0.3, 0, logicalH * 0.72);
  textGrad.addColorStop(0, '#fffbeb');
  textGrad.addColorStop(0.55, '#fde68a');
  textGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = textGrad;
  ctx.fillText(text, logicalW / 2, logicalH / 2 + 4, logicalW - 160);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  return tex;
}
