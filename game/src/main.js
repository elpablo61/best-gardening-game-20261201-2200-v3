// Mossbell Garden — the game loop and wiring. Clicks and keys dispatch
// to the garden rules; every action answers at once with a sound, a
// floating label and a message. ?demo=1..4 loads a ready-made garden
// for screenshots; otherwise the game opens on the start screen.

import { CROP_ORDER, TOTAL_DAYS } from './config.js';
import { weatherLine } from './calendar.js';
import {
  plantSeed,
  waterPlot,
  harvestPlot,
  compostPlot,
  refillCan,
  endDay,
  countReady,
} from './garden.js';
import { sellBasket, buySeed } from './market.js';
import { newGameState, isGameOver } from './state.js';
import { buildDemoShot } from './shots.js';
import { buildLayout, render, VIEW_W, VIEW_H } from './render.js';
import { canvasPoint, hitClickable, keyAction } from './input.js';
import {
  unlockSound,
  playPlantSound,
  playWaterSound,
  playHarvestSound,
  playCoinSound,
  playErrorSound,
  playEndDaySound,
} from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = newGameState();
const demoNumber = Number(new URLSearchParams(window.location.search).get('demo') || 0);
if (demoNumber >= 1 && demoNumber <= 4) {
  state = buildDemoShot(demoNumber);
}

const ui = {
  layout: buildLayout(),
  mouse: { x: -1, y: -1 },
  hover: null,
  floaters: [],
  time: 0,
  clickables: [],
};

window.__mossbell = { state, ui };

function addFloater(x, y, text, color) {
  ui.floaters.push({ x, y, text, color: color || '#fff3c4', life: 70 });
}

function plotCenter(bed, plotIndex) {
  const r = ui.layout.beds[bed].plots[plotIndex];
  return { x: r.x + r.w / 2, y: r.y + 30 };
}

function applyToolToPlot(bed, plotIndex) {
  const center = plotCenter(bed, plotIndex);
  if (state.tool === 'plant') {
    const result = plantSeed(state, bed, plotIndex, state.selectedSeed);
    if (result.ok) {
      playPlantSound();
      addFloater(center.x, center.y, 'Planted!', '#d8f0c8');
    } else {
      playErrorSound();
    }
    state.message = result.ok ? result.what + ' — water it so it grows.' : result.why;
    return;
  }
  if (state.tool === 'water') {
    const result = waterPlot(state, bed, plotIndex);
    if (result.ok) {
      playWaterSound();
      addFloater(center.x, center.y, 'Soaked!', '#bfe3ff');
    } else {
      playErrorSound();
    }
    state.message = result.ok ? result.what + ' — moisture carries to tomorrow.' : result.why;
    return;
  }
  if (state.tool === 'harvest') {
    const result = harvestPlot(state, bed, plotIndex);
    if (result.ok) {
      playHarvestSound();
      addFloater(center.x, center.y, 'Harvested!', '#ffd94d');
    } else {
      playErrorSound();
    }
    state.message = result.ok ? result.what + ' is in your basket — sell it when the price is right.' : result.why;
    return;
  }
  if (state.tool === 'compost') {
    const result = compostPlot(state, bed, plotIndex);
    if (result.ok) {
      playPlantSound();
      addFloater(center.x, center.y, 'Rich soil!', '#d8f0c8');
    } else {
      playErrorSound();
    }
    state.message = result.ok ? result.what + ' — ready to plant again.' : result.why;
  }
}

function endDayFlow() {
  if (!state.started || state.over) return;
  const readyBefore = countReady(state);
  const result = endDay(state);
  playEndDaySound();
  const grown = result.grown.length;
  if (isGameOver(state)) {
    state.over = true;
    state.message = 'The 30-day season is over — see your final score!';
    return;
  }
  const weatherText = weatherLine(result.weather);
  state.message =
    'Day ' + state.day + ' — ' + grown + ' crop' + (grown === 1 ? '' : 's') + ' grew' +
    (readyBefore > 0 ? ', ' + readyBefore + ' ripe and waiting' : '') + '. ' + weatherText;
}

function handleClickId(id) {
  if (id === null) return;
  if (id === 'start') {
    state.started = true;
    unlockSound();
    playPlantSound();
    state.message = 'Plant a seed: pick one in your pouch, then click a plot.';
    return;
  }
  if (id === 'again') {
    state = newGameState();
    window.__mossbell.state = state;
    state.started = true;
    state.message = 'A fresh garden! Plant a seed to begin.';
    return;
  }
  if (!state.started || state.over) return;
  if (id.startsWith('seed:')) {
    state.selectedSeed = id.slice(5);
    state.tool = 'plant';
    state.message = 'Planting ' + state.selectedSeed + ' — click an empty plot.';
    return;
  }
  if (id.startsWith('buy:')) {
    const result = buySeed(state, id.slice(4));
    if (result.ok) playCoinSound();
    else playErrorSound();
    state.message = result.ok ? result.what + '.' : result.why;
    return;
  }
  if (id.startsWith('tool:')) {
    state.tool = id.slice(5);
    state.message =
      state.tool === 'water'
        ? 'Watering can in hand — click a plot to soak it.'
        : state.tool === 'harvest'
          ? 'Harvest basket in hand — click a ripe, sparkling crop.'
          : 'Compost bag in hand — click a spent plot to restore it.';
    return;
  }
  if (id === 'well') {
    const result = refillCan(state);
    if (result.ok) playWaterSound();
    else playErrorSound();
    state.message = result.ok ? result.what + ' — 8 water, ready to pour.' : result.why;
    return;
  }
  if (id === 'sell') {
    const result = sellBasket(state);
    if (result.ok) {
      playCoinSound();
      addFloater(1140, 380, '+' + result.total + ' coins', '#ffd94d');
    } else {
      playErrorSound();
    }
    state.message = result.ok ? result.what + '.' : result.why;
    return;
  }
  if (id === 'endday') {
    endDayFlow();
    return;
  }
  if (id.startsWith('plot:')) {
    const parts = id.split(':');
    applyToolToPlot(Number(parts[1]), Number(parts[2]));
  }
}

canvas.addEventListener('click', (event) => {
  unlockSound();
  const point = canvasPoint(canvas, event);
  handleClickId(hitClickable(ui.clickables, point));
});

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(canvas, event);
  ui.mouse = point;
  const id = hitClickable(ui.clickables, point);
  if (id !== null && id.startsWith('plot:')) {
    const parts = id.split(':');
    ui.hover = { type: 'plot', bed: Number(parts[1]), plot: Number(parts[2]) };
  } else {
    ui.hover = null;
  }
});

canvas.addEventListener('mouseleave', () => {
  ui.mouse = { x: -1, y: -1 };
  ui.hover = null;
});

window.addEventListener('keydown', (event) => {
  const action = keyAction(event);
  if (action === null) return;
  if (action.kind === 'endday') event.preventDefault();
  unlockSound();
  if (!state.started) {
    if (action.kind === 'endday') handleClickId('start');
    return;
  }
  if (state.over) {
    if (action.kind === 'endday') handleClickId('again');
    return;
  }
  if (action.kind === 'seed') handleClickId('seed:' + action.crop);
  else if (action.kind === 'tool') handleClickId('tool:' + action.tool);
  else if (action.kind === 'well') handleClickId('well');
  else if (action.kind === 'endday') endDayFlow();
});

function frame(timestamp) {
  ui.time = timestamp;
  for (const f of ui.floaters) {
    f.life -= 1;
    f.y -= 0.4;
  }
  ui.floaters = ui.floaters.filter((f) => f.life > 0);
  render(ctx, state, ui);
  requestAnimationFrame(frame);
}

canvas.width = VIEW_W;
canvas.height = VIEW_H;
requestAnimationFrame(frame);
