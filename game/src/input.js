// Mossbell Garden — mouse and keyboard input. Clicks are hit-tested
// against the rects render() builds; keys mirror the same actions so
// the whole game plays from the keyboard too.

import { CROP_ORDER } from './config.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function hitClickable(clickables, point) {
  for (let i = clickables.length - 1; i >= 0; i--) {
    const c = clickables[i];
    const r = c.rect;
    if (point.x >= r.x && point.x <= r.x + r.w && point.y >= r.y && point.y <= r.y + r.h) return c.id;
  }
  return null;
}

export function hoverTarget(clickables, point) {
  const id = hitClickable(clickables, point);
  if (id === null) return null;
  if (id.startsWith('plot:')) {
    const parts = id.split(':');
    return { type: 'plot', bed: Number(parts[1]), plot: Number(parts[2]) };
  }
  return { type: id };
}

// Key map: 1-4 pick a seed (and the plant tool), W water, H harvest,
// C compost, F refill, Space/Enter end the day.
export function keyAction(event) {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '4') return { kind: 'seed', crop: CROP_ORDER[Number(key) - 1] };
  if (key === 'w') return { kind: 'tool', tool: 'water' };
  if (key === 'h') return { kind: 'tool', tool: 'harvest' };
  if (key === 'c') return { kind: 'tool', tool: 'compost' };
  if (key === 'f') return { kind: 'well' };
  if (key === ' ' || key === 'enter') return { kind: 'endday' };
  return null;
}
