// Mossbell Garden — the garden rules: planting, watering, growing,
// harvesting and composting. Pure logic: no canvas, no DOM, so Node
// tests can drive it directly. Every action spends one of the day's
// actions except refilling the can, which is free but the can only
// holds so much water.

import {
  ACTIONS_PER_DAY,
  CAN_CAPACITY,
  COMPOST_COST,
  CROPS,
  MAX_FERTILITY,
  WATER_PER_POUR,
} from './config.js';
import { rollWeather } from './calendar.js';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, fertility: MAX_FERTILITY, justWatered: 0 };
}

export function newGardenState() {
  const beds = [];
  for (let b = 0; b < 4; b++) {
    const plots = [];
    for (let p = 0; p < 6; p++) plots.push(emptyPlot());
    beds.push(plots);
  }
  return beds;
}

// Growth stage for drawing: 0 seed, 1 sprout, 2 young, 3 growing, 4 ready.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.growth <= 0) return 0;
  if (plot.growth >= crop.growDays) return 4;
  return 1 + Math.floor((plot.growth / crop.growDays) * 3);
}

export function isReady(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].growDays;
}

function spendAction(state) {
  if (state.actionsLeft <= 0) return false;
  state.actionsLeft -= 1;
  return true;
}

export function canPlant(state, bed, plotIndex, cropId) {
  const plot = state.beds[bed][plotIndex];
  if (plot.crop !== null) return { ok: false, why: 'Already planted here' };
  if (plot.fertility <= 0) return { ok: false, why: 'Soil is spent — compost it first' };
  if ((state.seeds[cropId] || 0) <= 0) return { ok: false, why: 'No ' + CROPS[cropId].name + ' seeds left' };
  if (state.actionsLeft <= 0) return { ok: false, why: 'Out of actions — end the day' };
  return { ok: true };
}

export function plantSeed(state, bed, plotIndex, cropId) {
  const check = canPlant(state, bed, plotIndex, cropId);
  if (!check.ok) return check;
  spendAction(state);
  const plot = state.beds[bed][plotIndex];
  plot.crop = cropId;
  plot.growth = 0;
  state.seeds[cropId] -= 1;
  return { ok: true, what: 'Planted ' + CROPS[cropId].name };
}

export function canWater(state, bed, plotIndex) {
  const plot = state.beds[bed][plotIndex];
  if (state.canWater <= 0) return { ok: false, why: 'Can is empty — refill at the well' };
  if (plot.moisture >= WATER_PER_POUR) return { ok: false, why: 'Already soaked' };
  if (state.actionsLeft <= 0) return { ok: false, why: 'Out of actions — end the day' };
  return { ok: true };
}

export function waterPlot(state, bed, plotIndex) {
  const check = canWater(state, bed, plotIndex);
  if (!check.ok) return check;
  spendAction(state);
  state.canWater -= 1;
  const plot = state.beds[bed][plotIndex];
  plot.moisture = Math.min(WATER_PER_POUR, plot.moisture + WATER_PER_POUR);
  plot.justWatered = 1;
  return { ok: true, what: plot.crop ? 'Watered ' + CROPS[plot.crop].name : 'Soaked the soil' };
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) return { ok: false, why: 'Can is already full' };
  state.canWater = CAN_CAPACITY;
  return { ok: true, what: 'Can refilled' };
}

export function canHarvest(state, bed, plotIndex) {
  const plot = state.beds[bed][plotIndex];
  if (!isReady(plot)) return { ok: false, why: 'Not ripe yet' };
  if (state.actionsLeft <= 0) return { ok: false, why: 'Out of actions — end the day' };
  return { ok: true };
}

export function harvestPlot(state, bed, plotIndex) {
  const check = canHarvest(state, bed, plotIndex);
  if (!check.ok) return check;
  spendAction(state);
  const plot = state.beds[bed][plotIndex];
  const cropId = plot.crop;
  state.basket[cropId] = (state.basket[cropId] || 0) + 1;
  state.totalHarvests += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.fertility = Math.max(0, plot.fertility - 1);
  return { ok: true, what: 'Harvested ' + CROPS[cropId].name, crop: cropId };
}

export function canCompost(state, bed, plotIndex) {
  const plot = state.beds[bed][plotIndex];
  if (plot.crop !== null) return { ok: false, why: 'A crop is growing here' };
  if (plot.fertility >= MAX_FERTILITY) return { ok: false, why: 'Soil is already rich' };
  if (state.coins < COMPOST_COST) return { ok: false, why: 'Compost costs ' + COMPOST_COST + ' coins' };
  if (state.actionsLeft <= 0) return { ok: false, why: 'Out of actions — end the day' };
  return { ok: true };
}

export function compostPlot(state, bed, plotIndex) {
  const check = canCompost(state, bed, plotIndex);
  if (!check.ok) return check;
  spendAction(state);
  state.coins -= COMPOST_COST;
  state.beds[bed][plotIndex].fertility = MAX_FERTILITY;
  return { ok: true, what: 'Soil restored' };
}

// One night passes: rain soaks the beds, moist crops grow a step, the
// day ticks over and tomorrow's weather is rolled. Water and moisture
// carry between days — a soaked bed keeps growing tomorrow.
export function endDay(state, randomValue) {
  const grown = [];
  const weather = state.weather;
  for (let b = 0; b < state.beds.length; b++) {
    for (let p = 0; p < state.beds[b].length; p++) {
      const plot = state.beds[b][p];
      plot.justWatered = 0;
      if (weather === 'rain') plot.moisture = Math.min(WATER_PER_POUR, plot.moisture + 1);
      if (plot.crop !== null && plot.moisture > 0 && plot.growth < CROPS[plot.crop].growDays) {
        plot.growth += 1;
        grown.push({ bed: b, plot: p, crop: plot.crop });
      }
      if (plot.moisture > 0) plot.moisture -= 1;
    }
  }
  state.day += 1;
  state.actionsLeft = ACTIONS_PER_DAY;
  state.weather = rollWeather(randomValue === undefined ? Math.random() : randomValue);
  return { grown, weather: state.weather };
}

export function countReady(state) {
  let n = 0;
  for (const bed of state.beds) for (const plot of bed) if (isReady(plot)) n++;
  return n;
}

export function countPlanted(state) {
  let n = 0;
  for (const bed of state.beds) for (const plot of bed) if (plot.crop !== null) n++;
  return n;
}
