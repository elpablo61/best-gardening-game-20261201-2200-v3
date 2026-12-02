// Mossbell Garden — plant art. Every crop is drawn from shapes, so it
// stays recognisable when the screenshot shrinks: a yellow bloom, an
// orange root tip, a teal melon, red berry clusters. Stage 0 is seed,
// 1 sprout, 2 young, 3 growing, 4 ripe and ready.

import { CROPS } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, angle, length, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(length / 2, 0, length / 2, length / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, yBase, height, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  ctx.quadraticCurveTo(x + 3, yBase - height * 0.6, x, yBase - height);
  ctx.stroke();
}

function seedDots(ctx, cx, cy) {
  ctx.fillStyle = '#6b4a2b';
  for (const [dx, dy] of [[-8, 2], [6, -2], [0, 5]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sprout(ctx, cx, cy, crop) {
  stem(ctx, cx, cy + 4, 12, crop.stem);
  leaf(ctx, cx, cy - 4, -0.6, 14, crop.leaf);
  leaf(ctx, cx, cy - 4, Math.PI + 0.6, 14, crop.leaf);
}

function youngPlant(ctx, cx, cy, crop) {
  stem(ctx, cx, cy + 4, 22, crop.stem);
  leaf(ctx, cx, cy - 8, -0.7, 18, crop.leaf);
  leaf(ctx, cx, cy - 8, Math.PI + 0.7, 18, crop.leaf);
  leaf(ctx, cx, cy - 14, -0.2, 14, crop.leaf);
}

function growingPlant(ctx, cx, cy, crop) {
  stem(ctx, cx, cy + 4, 30, crop.stem);
  leaf(ctx, cx, cy - 10, -0.8, 22, crop.leaf);
  leaf(ctx, cx, cy - 10, Math.PI + 0.8, 22, crop.leaf);
  leaf(ctx, cx, cy - 20, -0.3, 18, crop.leaf);
  leaf(ctx, cx, cy - 20, Math.PI + 0.3, 18, crop.leaf);
  ellipse(ctx, cx, cy - 30, 6, 6, crop.petal);
}

function sunpetalBloom(ctx, cx, cy, crop) {
  stem(ctx, cx, cy + 4, 34, crop.stem);
  leaf(ctx, cx, cy - 8, -0.8, 20, crop.leaf);
  leaf(ctx, cx, cy - 8, Math.PI + 0.8, 20, crop.leaf);
  const fx = cx;
  const fy = cy - 36;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(ctx, fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 7, 7, crop.petal);
  }
  ellipse(ctx, fx, fy, 8, 8, '#a8640a');
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(fx - 2, fy - 2, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function cloudcarrotRoot(ctx, cx, cy, crop) {
  stem(ctx, cx, cy + 4, 16, crop.stem);
  leaf(ctx, cx, cy - 6, -0.9, 22, crop.leaf);
  leaf(ctx, cx, cy - 6, Math.PI + 0.9, 22, crop.leaf);
  leaf(ctx, cx, cy - 12, -0.2, 20, crop.leaf);
  leaf(ctx, cx, cy - 12, Math.PI + 0.2, 20, crop.leaf);
  ctx.fillStyle = crop.petal;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 2);
  ctx.quadraticCurveTo(cx - 12, cy + 18, cx, cy + 26);
  ctx.quadraticCurveTo(cx + 12, cy + 18, cx + 10, cy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b95f0e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy + 10);
  ctx.lineTo(cx + 6, cy + 10);
  ctx.moveTo(cx - 4, cy + 16);
  ctx.lineTo(cx + 4, cy + 16);
  ctx.stroke();
}

function moonmelonFruit(ctx, cx, cy, crop) {
  stem(ctx, cx, cy + 4, 20, crop.stem);
  leaf(ctx, cx, cy - 6, -0.9, 22, crop.leaf);
  leaf(ctx, cx, cy - 6, Math.PI + 0.9, 22, crop.leaf);
  ellipse(ctx, cx, cy - 16, 20, 17, crop.petal);
  ctx.strokeStyle = '#2a7d6b';
  ctx.lineWidth = 2;
  for (const dx of [-9, 0, 9]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 30);
    ctx.quadraticCurveTo(cx + dx + 3, cy - 16, cx + dx, cy - 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#d8fff4';
  ctx.beginPath();
  ctx.arc(cx - 7, cy - 23, 3, 0, Math.PI * 2);
  ctx.fill();
}

function emberberryBush(ctx, cx, cy, crop) {
  stem(ctx, cx, cy + 4, 18, crop.stem);
  ellipse(ctx, cx - 10, cy - 12, 14, 11, crop.leaf);
  ellipse(ctx, cx + 10, cy - 12, 14, 11, crop.leaf);
  ellipse(ctx, cx, cy - 22, 15, 12, crop.leaf);
  const berries = [[-12, -14], [10, -18], [0, -26], [13, -8], [-3, -10]];
  for (const [dx, dy] of berries) {
    ellipse(ctx, cx + dx, cy + dy, 5.5, 5.5, crop.petal);
    ctx.fillStyle = '#ffb3ab';
    ctx.beginPath();
    ctx.arc(cx + dx - 1.5, cy + dy - 1.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

const MATURE_DRAW = {
  sunpetal: sunpetalBloom,
  cloudcarrot: cloudcarrotRoot,
  moonmelon: moonmelonFruit,
  emberberry: emberberryBush,
};

// Draw one plant at plot centre (cx, cy is the soil line) at the given
// stage. Size scales with the plot; the art is centred on (cx, cy).
export function drawPlant(ctx, cropId, stage, cx, cy) {
  const crop = CROPS[cropId];
  if (stage === 0) {
    seedDots(ctx, cx, cy);
    return;
  }
  if (stage === 1) {
    sprout(ctx, cx, cy, crop);
    return;
  }
  if (stage === 2) {
    youngPlant(ctx, cx, cy, crop);
    return;
  }
  if (stage === 3) {
    growingPlant(ctx, cx, cy, crop);
    return;
  }
  MATURE_DRAW[cropId](ctx, cx, cy, crop);
}

// A small sparkle for ripe crops, drawn over the plot.
export function drawSparkle(ctx, x, y, time) {
  const s = 5 + Math.sin(time / 180 + x) * 1.5;
  ctx.strokeStyle = '#fff7ae';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s);
  ctx.lineTo(x, y + s);
  ctx.stroke();
}

// A water drop, used on the can icon and the moisture dots.
export function drawDrop(ctx, x, y, size, color) {
  ctx.fillStyle = color || '#4db2e8';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.8, y + size * 0.2, x, y + size * 0.8);
  ctx.quadraticCurveTo(x - size * 0.8, y + size * 0.2, x, y - size);
  ctx.fill();
}
