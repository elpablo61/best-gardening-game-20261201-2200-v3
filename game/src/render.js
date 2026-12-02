// Mossbell Garden — the renderer. Everything the player sees is drawn
// on one canvas: the top bar, the season calendar, the seed pouch, the
// four beds, the harvest basket and the bottom bar. render() also builds
// the clickable rects input.js hit-tests against, so layout lives here
// alone. No network, no images: all art is drawn shapes.

import { CROP_ORDER, CROPS, SEASONS, TOTAL_DAYS, seasonForDay, sellPrice, isBonusSeason } from './config.js';
import { calendarCells, nextSeasonName } from './calendar.js';
import { growthStage, isReady } from './garden.js';
import { basketValue, gardenScore } from './market.js';
import { drawPlant, drawSparkle, drawDrop } from './plants.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const INK = '#2c2a1e';
const CREAM = '#f6efdc';
const PANEL = '#fbf6e6';
const GREEN = '#4d9b3a';
const GOLD = '#f2c230';
const TERRA = '#c96f3f';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color || INK;
  ctx.font = (weight || 'normal') + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#d8cba6';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function sectionTitle(ctx, str, x, y) {
  text(ctx, str, x, y, 13, '#7a6a3f', 'bold');
}

// ---- layout: every rect the game draws, so input can hit-test them ----
export function buildLayout() {
  const L = {
    topBar: { x: 0, y: 0, w: 1280, h: 54 },
    calendar: { x: 8, y: 60, w: 1264, h: 44 },
    left: { x: 8, y: 110, w: 220, h: 526 },
    garden: { x: 236, y: 110, w: 768, h: 526 },
    right: { x: 1012, y: 110, w: 260, h: 526 },
    bottom: { x: 0, y: 642, w: 1280, h: 78 },
  };
  L.seedRows = {};
  for (let i = 0; i < 4; i++) L.seedRows[CROP_ORDER[i]] = { x: 16, y: 138 + i * 60, w: 204, h: 54 };
  L.seedBuy = {};
  for (let i = 0; i < 4; i++) L.seedBuy[CROP_ORDER[i]] = { x: 188, y: 150 + i * 60, w: 26, h: 30 };
  L.toolButtons = {
    water: { x: 16, y: 396, w: 204, h: 44 },
    harvest: { x: 16, y: 446, w: 204, h: 44 },
    compost: { x: 16, y: 496, w: 204, h: 44 },
  };
  L.wellButton = { x: 16, y: 546, w: 204, h: 36 };
  L.beds = [];
  const bedW = 372;
  const bedH = 252;
  for (let b = 0; b < 4; b++) {
    const bx = 242 + (b % 2) * (bedW + 12);
    const by = 112 + Math.floor(b / 2) * (bedH + 10);
    const plots = [];
    for (let p = 0; p < 6; p++) {
      const px = bx + 12 + (p % 3) * 118;
      const py = by + 30 + Math.floor(p / 3) * 116;
      plots.push({ x: px, y: py, w: 110, h: 108 });
    }
    L.beds.push({ x: bx, y: by, w: bedW, h: bedH, plots });
  }
  L.basketRows = {};
  for (let i = 0; i < 4; i++) L.basketRows[CROP_ORDER[i]] = { x: 1020, y: 138 + i * 52, w: 244, h: 46 };
  L.sellButton = { x: 1020, y: 356, w: 244, h: 44 };
  L.endDayButton = { x: 1020, y: 560, w: 244, h: 56 };
  L.startButton = { x: 490, y: 520, w: 300, h: 56 };
  L.againButton = { x: 490, y: 520, w: 300, h: 56 };
  return L;
}

// ---- small icons ----
export function drawCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(10, -6);
  ctx.lineTo(14, 10);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a7ba6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(24, -10);
  ctx.lineTo(28, -6);
  ctx.lineTo(12, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-24, 2, -14, 8);
  ctx.stroke();
  ctx.fillStyle = '#4a7ba6';
  ctx.beginPath();
  ctx.arc(28, -7, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBasketIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b07a3e';
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.lineTo(14, -2);
  ctx.lineTo(10, 12);
  ctx.lineTo(-10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a5a26';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.quadraticCurveTo(0, -14, 14, -2);
  ctx.stroke();
  ctx.restore();
}

function drawCompostIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8a6a42';
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(12, -10);
  ctx.lineTo(9, 12);
  ctx.lineTo(-9, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d8a44';
  ctx.beginPath();
  ctx.arc(-4, -12, 5, 0, Math.PI * 2);
  ctx.arc(5, -12, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c89a12';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'c', x, y + 1, Math.round(r * 1.1), '#8a6a00', 'bold', 'center');
}

function drawGardener(ctx, x, y, scale, holdingCan) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -34, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c84a';
  ctx.beginPath();
  ctx.ellipse(0, -42, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c84a';
  ctx.beginPath();
  ctx.arc(0, -44, 8, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#5d8a44';
  roundRect(ctx, -13, -24, 26, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f6efdc';
  roundRect(ctx, -13, -24, 26, 10, 5);
  ctx.fill();
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(11, -16);
  ctx.lineTo(24, -6);
  ctx.stroke();
  if (holdingCan) drawCan(ctx, 28, -4, 0.8, -0.3);
  ctx.restore();
}

// ---- sections ----
function drawTopBar(ctx, state, L) {
  ctx.fillStyle = '#2e4a26';
  ctx.fillRect(0, 0, 1280, 54);
  text(ctx, 'Mossbell Garden', 16, 28, 24, '#f6efdc', 'bold');
  text(ctx, 'a 30-day garden', 218, 30, 13, '#b9d6a0');
  const season = seasonForDay(state.day);
  ctx.fillStyle = season.tint;
  ctx.beginPath();
  ctx.arc(360, 28, 9, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, season.name, 374, 28, 16, '#f6efdc', 'bold');
  drawCoin(ctx, 560, 28, 13);
  text(ctx, String(state.coins), 580, 28, 22, '#ffd94d', 'bold');
  text(ctx, 'Score ' + gardenScore(state), 660, 28, 16, '#f6efdc');
  text(ctx, 'Day ' + state.day + ' / ' + TOTAL_DAYS, 900, 28, 18, '#f6efdc', 'bold');
  const wlabel = state.weather === 'rain' ? 'Rainy' : state.weather === 'cloud' ? 'Cloudy' : 'Sunny';
  text(ctx, wlabel, 1040, 28, 16, '#b9d6a0');
  if (state.weather === 'rain') {
    drawDrop(ctx, 1012, 22, 6);
    drawDrop(ctx, 1022, 30, 4);
  } else if (state.weather === 'cloud') {
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.ellipse(1016, 28, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(1016, 28, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'Actions ' + state.actionsLeft + '/16', 1150, 28, 15, state.actionsLeft <= 3 ? '#ff9d7a' : '#f6efdc', 'bold');
}

function drawCalendar(ctx, state, L) {
  ctx.fillStyle = '#3d5c33';
  roundRect(ctx, 8, 60, 1264, 44, 8);
  ctx.fill();
  const season = seasonForDay(state.day);
  text(ctx, season.name.toUpperCase(), 24, 82, 15, '#f6efdc', 'bold');
  text(ctx, season.blurb, 110, 82, 13, '#ffd94d');
  const cells = calendarCells(state.day);
  const cw = 34;
  const gap = 4;
  const startX = 430;
  for (let i = 0; i < cells.length; i++) {
    const cx = startX + i * (cw + gap);
    const cell = cells[i];
    ctx.fillStyle = cell.isToday ? GOLD : cell.isPast ? '#6f9a55' : '#2e4a26';
    roundRect(ctx, cx, 68, cw, 28, 6);
    ctx.fill();
    if (cell.isToday) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, String(cell.day), cx + cw / 2, 82, 14, cell.isToday ? INK : '#f6efdc', 'bold', 'center');
    if (cell.isPast) {
      ctx.strokeStyle = '#f6efdc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 12, 82);
      ctx.lineTo(cx + 16, 86);
      ctx.lineTo(cx + 23, 76);
      ctx.stroke();
    }
  }
  const next = nextSeasonName(state.day);
  text(ctx, next ? 'Next: ' + next : 'Final season', 900, 82, 14, '#b9d6a0');
  text(ctx, 'Sell in the bonus season for 2×', 1010, 82, 12, '#b9d6a0');
}

function drawSeedPanel(ctx, state, L, ui) {
  panel(ctx, L.left.x, L.left.y, L.left.w, L.left.h);
  sectionTitle(ctx, 'SEED POUCH — click to plant', 16, 128);
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const r = L.seedRows[cropId];
    const selected = state.tool === 'plant' && state.selectedSeed === cropId;
    ctx.fillStyle = selected ? '#fff3c4' : '#efe7cd';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(r.x + 26, r.y + 30);
    ctx.scale(0.5, 0.5);
    drawPlant(ctx, cropId, 4, 0, 0);
    ctx.restore();
    text(ctx, crop.name, r.x + 52, r.y + 15, 14, INK, 'bold');
    text(ctx, (isBonusSeason(cropId, state.day) ? '★ 2× · ' : '') + crop.growDays + 'd', r.x + 176, r.y + 15, 12, isBonusSeason(cropId, state.day) ? '#c96f3f' : INK, 'bold', 'right');
    text(ctx, crop.note, r.x + 52, r.y + 31, 11, '#7a6a3f');
    text(ctx, '×' + state.seeds[cropId] + ' seeds · ' + crop.seedCost + 'c', r.x + 52, r.y + 46, 12, '#7a6a3f', 'bold');
    const b = L.seedBuy[cropId];
    ctx.fillStyle = state.coins >= crop.seedCost ? GREEN : '#b9b09a';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, '+', b.x + 13, b.y + 16, 18, '#fff', 'bold', 'center');
    ui.clickables.push({ id: 'seed:' + cropId, rect: r });
    ui.clickables.push({ id: 'buy:' + cropId, rect: b });
  }
  sectionTitle(ctx, 'TOOLS', 16, 388);
  const tools = [
    { id: 'water', label: 'Watering Can', sub: state.canWater + ' / 8 water', icon: 'can' },
    { id: 'harvest', label: 'Harvest Basket', sub: 'pick ripe crops', icon: 'basket' },
    { id: 'compost', label: 'Compost Bag', sub: COMPOST_LABEL, icon: 'compost' },
  ];
  for (const t of tools) {
    const r = L.toolButtons[t.id];
    const selected = state.tool === t.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#efe7cd';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    if (t.icon === 'can') drawCan(ctx, r.x + 24, r.y + 22, 0.9, -0.2);
    if (t.icon === 'basket') drawBasketIcon(ctx, r.x + 24, r.y + 22, 0.9);
    if (t.icon === 'compost') drawCompostIcon(ctx, r.x + 24, r.y + 22, 0.9);
    text(ctx, t.label, r.x + 48, r.y + 16, 15, INK, 'bold');
    text(ctx, t.sub, r.x + 48, r.y + 32, 11, '#7a6a3f');
    if (selected) text(ctx, 'IN HAND', r.x + r.w - 10, r.y + 32, 11, '#c96f3f', 'bold', 'right');
    ui.clickables.push({ id: 'tool:' + t.id, rect: r });
  }
  const w = L.wellButton;
  ctx.fillStyle = '#dceefb';
  roundRect(ctx, w.x, w.y, w.w, w.h, 8);
  ctx.fill();
  drawDrop(ctx, w.x + 20, w.y + 18, 8);
  text(ctx, 'Refill can at the well — free', w.x + 36, w.y + 19, 13, '#2c5a7a', 'bold');
  ui.clickables.push({ id: 'well', rect: w });
  drawGardener(ctx, 50, 616, 0.9, state.tool === 'water');
  text(ctx, 'Moss, your gardener', 98, 608, 12, '#7a6a3f');
  if (state.tool === 'water') text(ctx, 'can in hand', 98, 624, 11, '#c96f3f', 'bold');
}

const COMPOST_LABEL = '4c — restores soil';

function drawGarden(ctx, state, L, ui) {
  const season = seasonForDay(state.day);
  const names = ['Bed A', 'Bed B', 'Bed C', 'Bed D'];
  for (let b = 0; b < 4; b++) {
    const bed = L.beds[b];
    ctx.fillStyle = '#6b4423';
    roundRect(ctx, bed.x, bed.y, bed.w, bed.h, 12);
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, bed.x + 4, bed.y + 24, bed.w - 8, bed.h - 28, 8);
    ctx.fill();
    text(ctx, names[b], bed.x + 12, bed.y + 13, 13, '#f6efdc', 'bold');
    for (let p = 0; p < 6; p++) {
      const plot = state.beds[b][p];
      const r = bed.plots[p];
      const hovered = ui.hover && ui.hover.type === 'plot' && ui.hover.bed === b && ui.hover.plot === p;
      ctx.fillStyle = plot.moisture >= 2 ? '#5d3a1e' : plot.moisture === 1 ? '#6e4a28' : '#7d5636';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = hovered ? GOLD : '#5d3a1e';
      ctx.lineWidth = hovered ? 3 : 1.5;
      ctx.stroke();
      if (plot.moisture > 0) {
        for (let d = 0; d < plot.moisture; d++) drawDrop(ctx, r.x + r.w - 12 - d * 11, r.y + 14, 4);
      }
      if (plot.fertility === 0) {
        text(ctx, 'SPENT', r.x + r.w / 2, r.y + 16, 11, '#ffb08a', 'bold', 'center');
      }
      for (let f = 0; f < 3; f++) {
        ctx.fillStyle = f < plot.fertility ? '#c9a86a' : '#5d3a1e';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 14 - f * 9, r.y + r.h - 10, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (plot.crop !== null) {
        const stage = growthStage(plot);
        drawPlant(ctx, plot.crop, stage, r.x + r.w / 2, r.y + 78);
        if (isReady(plot)) {
          ctx.fillStyle = '#f2c230';
          roundRect(ctx, r.x + r.w / 2 - 24, r.y + 8, 48, 18, 9);
          ctx.fill();
          text(ctx, 'READY', r.x + r.w / 2, r.y + 17, 11, INK, 'bold', 'center');
          drawSparkle(ctx, r.x + 18, r.y + 30, ui.time + b * 97 + p * 31);
          drawSparkle(ctx, r.x + r.w - 18, r.y + 44, ui.time + b * 53 + p * 71);
        } else {
          const crop = CROPS[plot.crop];
          const dots = crop.growDays;
          for (let i = 0; i < dots; i++) {
            ctx.fillStyle = i < plot.growth ? GREEN : '#a08a5a';
            ctx.beginPath();
            ctx.arc(r.x + r.w / 2 - (dots - 1) * 6 + i * 12, r.y + 100, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ui.clickables.push({ id: 'plot:' + b + ':' + p, rect: r });
    }
  }
}

function drawBasketPanel(ctx, state, L, ui) {
  panel(ctx, L.right.x, L.right.y, L.right.w, L.right.h);
  sectionTitle(ctx, 'HARVEST BASKET', 1020, 128);
  const { total, lines } = basketValue(state);
  const byCrop = {};
  for (const line of lines) byCrop[line.crop] = line;
  for (const cropId of CROP_ORDER) {
    const crop = CROPS[cropId];
    const r = L.basketRows[cropId];
    const line = byCrop[cropId];
    ctx.fillStyle = '#efe7cd';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.save();
    ctx.translate(r.x + 24, r.y + 24);
    ctx.scale(0.5, 0.5);
    drawPlant(ctx, cropId, 4, 0, 0);
    ctx.restore();
    text(ctx, crop.name, r.x + 48, r.y + 14, 13, INK, 'bold');
    text(ctx, '×' + (state.basket[cropId] || 0), r.x + 48, r.y + 32, 13, '#7a6a3f', 'bold');
    if (line) {
      text(ctx, line.price + 'c' + (line.bonus ? ' ★2×' : ' each'), r.x + 152, r.y + 14, 12, line.bonus ? '#c96f3f' : INK, line.bonus ? 'bold' : null);
      text(ctx, line.count * line.price + 'c', r.x + r.w - 10, r.y + 32, 14, INK, 'bold', 'right');
    } else {
      text(ctx, sellPrice(cropId, state.day) + 'c each', r.x + 152, r.y + 14, 12, '#a08a5a');
    }
  }
  const s = L.sellButton;
  ctx.fillStyle = total > 0 ? GOLD : '#b9b09a';
  roundRect(ctx, s.x, s.y, s.w, s.h, 10);
  ctx.fill();
  text(ctx, total > 0 ? 'SELL HARVEST — ' + total + 'c' : 'SELL HARVEST', s.x + s.w / 2, s.y + 23, 17, INK, 'bold', 'center');
  ui.clickables.push({ id: 'sell', rect: s });
  sectionTitle(ctx, 'GOAL', 1020, 428);
  text(ctx, 'Richest garden in 30 days.', 1020, 450, 13, INK);
  text(ctx, 'Sell in a crop’s bonus season', 1020, 470, 12, '#7a6a3f');
  text(ctx, 'for double coins.', 1020, 488, 12, '#7a6a3f');
  text(ctx, 'Score ' + gardenScore(state), 1020, 516, 15, INK, 'bold');
  text(ctx, 'coins ' + state.coins + '  ·  harvests ' + state.totalHarvests, 1020, 538, 12, '#7a6a3f');
  const e = L.endDayButton;
  ctx.fillStyle = GREEN;
  roundRect(ctx, e.x, e.y, e.w, e.h, 10);
  ctx.fill();
  text(ctx, 'END DAY  ▸', e.x + e.w / 2, e.y + 22, 20, '#fff', 'bold', 'center');
  text(ctx, state.day >= TOTAL_DAYS ? 'finish the season' : 'Day ' + state.day + ' → ' + (state.day + 1), e.x + e.w / 2, e.y + 42, 12, '#d8f0c8', null, 'center');
  ui.clickables.push({ id: 'endday', rect: e });
}

function drawBottomBar(ctx, state, L) {
  ctx.fillStyle = '#2e4a26';
  ctx.fillRect(0, 642, 1280, 78);
  text(ctx, state.message, 16, 668, 15, '#f6efdc');
  text(ctx, 'Keys: 1–4 seeds · W water · H harvest · C compost · F refill · Space end day', 16, 696, 12, '#b9d6a0');
  text(ctx, 'Click a plot to use the tool in hand. Water carries to tomorrow.', 700, 696, 12, '#b9d6a0');
}

function drawFloaters(ctx, floaters) {
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life / 60);
    text(ctx, f.text, f.x, f.y, 16, f.color, 'bold', 'center');
    ctx.globalAlpha = 1;
  }
}

function drawStartOverlay(ctx, state, L, ui) {
  ctx.fillStyle = 'rgba(20, 32, 16, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PANEL;
  roundRect(ctx, 290, 90, 700, 480, 16);
  ctx.fill();
  text(ctx, 'Mossbell Garden', 640, 140, 40, INK, 'bold', 'center');
  text(ctx, 'Grow the richest garden in 30 days.', 640, 176, 17, '#7a6a3f', null, 'center');
  const lines = [
    '1.  Click a seed in your pouch, then click a plot to plant it.',
    '2.  Water with the can — moisture carries to tomorrow, so soak ahead.',
    '3.  Harvest ripe crops into your basket. Sell in a crop’s bonus',
    '     season for double coins. Compost spent soil to plant again.',
    '4.  Rain soaks every bed for free. End the day when you are done.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 226 + i * 30, 16, INK, null, 'center'));
  text(ctx, 'Sunpetal loves Spring · Moonmelon loves Summer · Emberberry loves Autumn', 640, 396, 14, '#c96f3f', 'bold', 'center');
  text(ctx, 'Cloudcarrot pays steady in every season.', 640, 420, 14, '#7a6a3f', null, 'center');
  const b = L.startButton;
  ctx.fillStyle = GREEN;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, 'START GARDENING', b.x + b.w / 2, b.y + 29, 20, '#fff', 'bold', 'center');
  ui.clickables.push({ id: 'start', rect: b });
}

function drawGameOverOverlay(ctx, state, L, ui) {
  ctx.fillStyle = 'rgba(20, 32, 16, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PANEL;
  roundRect(ctx, 290, 90, 700, 480, 16);
  ctx.fill();
  text(ctx, 'The season is over!', 640, 150, 36, INK, 'bold', 'center');
  text(ctx, 'Thirty days of sun, rain and ripe harvests.', 640, 186, 16, '#7a6a3f', null, 'center');
  text(ctx, 'Final score: ' + gardenScore(state), 640, 250, 28, '#c96f3f', 'bold', 'center');
  text(ctx, 'Coins on hand: ' + state.coins, 640, 300, 17, INK, null, 'center');
  text(ctx, 'Total harvests: ' + state.totalHarvests, 640, 330, 17, INK, null, 'center');
  text(ctx, 'Coins earned selling: ' + state.totalEarned, 640, 360, 17, INK, null, 'center');
  text(ctx, 'Harvest bonus (5 per harvest): ' + state.totalHarvests * 5, 640, 390, 17, INK, null, 'center');
  const b = L.againButton;
  ctx.fillStyle = GREEN;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, 'PLANT A NEW GARDEN', b.x + b.w / 2, b.y + 29, 20, '#fff', 'bold', 'center');
  ui.clickables.push({ id: 'again', rect: b });
}

function drawCursor(ctx, state, ui) {
  const m = ui.mouse;
  if (!m || m.x < 0 || state.over) return;
  if (!state.started) return;
  ctx.save();
  ctx.globalAlpha = 0.95;
  if (state.tool === 'water') drawCan(ctx, m.x + 10, m.y + 6, 0.9, -0.25);
  else if (state.tool === 'harvest') drawBasketIcon(ctx, m.x + 8, m.y + 6, 0.9);
  else if (state.tool === 'compost') drawCompostIcon(ctx, m.x + 8, m.y + 6, 0.9);
  else {
    ctx.fillStyle = '#6b4a2b';
    ctx.beginPath();
    ctx.arc(m.x + 8, m.y + 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function render(ctx, state, ui) {
  ui.clickables.length = 0;
  const L = ui.layout;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#55763f';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTopBar(ctx, state, L);
  drawCalendar(ctx, state, L);
  drawSeedPanel(ctx, state, L, ui);
  drawGarden(ctx, state, L, ui);
  drawBasketPanel(ctx, state, L, ui);
  drawBottomBar(ctx, state, L);
  drawFloaters(ctx, ui.floaters);
  if (!state.started) drawStartOverlay(ctx, state, L, ui);
  else if (state.over) drawGameOverOverlay(ctx, state, L, ui);
  drawCursor(ctx, state, ui);
}
