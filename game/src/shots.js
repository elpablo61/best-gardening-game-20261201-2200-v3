// Mossbell Garden — demo gardens for screenshots. Each one is a real
// game state (the same shape newGameState makes) with beds at several
// growth stages, a stocked seed pouch, a harvest basket and the season
// calendar on screen. The screenshots are renders of these states
// through the same renderer the player sees. ?demo=1..4 in the URL.

import { CAN_CAPACITY } from './config.js';
import { newGameState } from './state.js';

function placePlot(state, bed, index, spec) {
  const plot = state.beds[bed][index];
  if (spec === null) return;
  const parts = spec.split(':');
  plot.crop = parts[0];
  plot.growth = Number(parts[1]);
  plot.moisture = Number(parts[2]);
  plot.fertility = parts[3] === undefined ? 3 : Number(parts[3]);
}

function layOut(state, beds) {
  for (let b = 0; b < beds.length; b++) {
    for (let p = 0; p < beds[b].length; p++) placePlot(state, b, p, beds[b][p]);
  }
}

function demoSpring() {
  const s = newGameState();
  s.day = 3;
  s.coins = 34;
  s.actionsLeft = 12;
  s.canWater = 5;
  s.weather = 'sun';
  s.started = true;
  s.selectedSeed = 'cloudcarrot';
  s.tool = 'water';
  s.seeds = { sunpetal: 4, cloudcarrot: 3, moonmelon: 2, emberberry: 1 };
  s.basket = { sunpetal: 2, cloudcarrot: 0, moonmelon: 0, emberberry: 0 };
  s.totalHarvests = 2;
  s.totalEarned = 12;
  s.message = 'Day 3 — your first Sunpetal is ripe! Harvest it with the basket tool.';
  layOut(s, [
    ['sunpetal:2:1', 'sunpetal:1:2', 'cloudcarrot:1:1', null, 'sunpetal:0:1', 'cloudcarrot:0:2'],
    ['cloudcarrot:2:1', 'moonmelon:1:1', null, 'sunpetal:1:1', null, 'emberberry:0:1'],
    [null, null, 'moonmelon:0:2', 'cloudcarrot:3:1', 'sunpetal:1:1', null],
    ['sunpetal:1:1', null, 'cloudcarrot:1:2', null, null, 'moonmelon:1:1'],
  ]);
  return s;
}

function demoSummer() {
  const s = newGameState();
  s.day = 14;
  s.coins = 128;
  s.actionsLeft = 9;
  s.canWater = 6;
  s.weather = 'cloud';
  s.started = true;
  s.selectedSeed = 'moonmelon';
  s.tool = 'water';
  s.seeds = { sunpetal: 3, cloudcarrot: 2, moonmelon: 4, emberberry: 1 };
  s.basket = { sunpetal: 5, cloudcarrot: 4, moonmelon: 3, emberberry: 1 };
  s.totalHarvests = 18;
  s.totalEarned = 96;
  s.message = 'Summer! Moonmelons pay double today — harvest the ripe ones.';
  layOut(s, [
    ['moonmelon:4:1', 'moonmelon:3:2', 'sunpetal:2:1', 'cloudcarrot:3:1', 'moonmelon:1:1', 'sunpetal:0:2'],
    ['cloudcarrot:2:2', 'emberberry:3:1', 'moonmelon:4:2', 'sunpetal:2:1', 'cloudcarrot:1:1', 'moonmelon:2:1'],
    ['emberberry:2:1', 'sunpetal:1:2', 'cloudcarrot:3:2', 'moonmelon:4:1', null, 'sunpetal:2:1'],
    ['moonmelon:2:2', 'cloudcarrot:0:1', 'sunpetal:2:1', 'emberberry:4:1', 'moonmelon:3:1', 'cloudcarrot:2:2'],
  ]);
  return s;
}

function demoAutumn() {
  const s = newGameState();
  s.day = 24;
  s.coins = 312;
  s.actionsLeft = 14;
  s.canWater = CAN_CAPACITY;
  s.weather = 'sun';
  s.started = true;
  s.selectedSeed = 'emberberry';
  s.tool = 'harvest';
  s.seeds = { sunpetal: 2, cloudcarrot: 1, moonmelon: 1, emberberry: 3 };
  s.basket = { sunpetal: 8, cloudcarrot: 6, moonmelon: 5, emberberry: 4 };
  s.totalHarvests = 41;
  s.totalEarned = 240;
  s.message = 'Autumn — Emberberries pay double. Sell the basket before winter!';
  layOut(s, [
    ['emberberry:5:1', 'emberberry:4:2', 'moonmelon:4:1', 'cloudcarrot:3:1', 'emberberry:3:1', 'sunpetal:2:2'],
    ['moonmelon:3:1', 'emberberry:5:2', 'sunpetal:2:1', 'cloudcarrot:2:2', 'emberberry:2:1', 'moonmelon:4:1'],
    ['cloudcarrot:3:1', 'emberberry:4:1', 'moonmelon:2:2', 'sunpetal:1:1', 'emberberry:5:1', 'cloudcarrot:1:1'],
    ['emberberry:3:2', 'sunpetal:2:1', 'moonmelon:4:2', 'cloudcarrot:3:1', 'emberberry:4:1', 'sunpetal:0:1'],
  ]);
  return s;
}

function demoHarvestRain() {
  const s = newGameState();
  s.day = 18;
  s.coins = 86;
  s.actionsLeft = 7;
  s.canWater = 3;
  s.weather = 'rain';
  s.started = true;
  s.selectedSeed = 'moonmelon';
  s.tool = 'harvest';
  s.seeds = { sunpetal: 5, cloudcarrot: 3, moonmelon: 2, emberberry: 2 };
  s.basket = { sunpetal: 3, cloudcarrot: 3, moonmelon: 4, emberberry: 0 };
  s.totalHarvests = 22;
  s.totalEarned = 121;
  s.message = 'Rain soaked every bed for free — harvest day! The ripe crops sparkle.';
  layOut(s, [
    ['moonmelon:4:2', 'cloudcarrot:3:2', 'sunpetal:2:2', 'moonmelon:4:2', 'cloudcarrot:1:2', 'sunpetal:2:2'],
    ['sunpetal:2:2', 'moonmelon:3:2', 'emberberry:3:2', 'cloudcarrot:3:2', 'moonmelon:4:2', 'sunpetal:0:2'],
    ['cloudcarrot:2:2', 'moonmelon:4:2', 'sunpetal:2:2', 'emberberry:2:2', 'cloudcarrot:3:2', 'moonmelon:1:2'],
    ['moonmelon:4:2', 'sunpetal:1:2', 'cloudcarrot:3:2', 'emberberry:4:2', 'sunpetal:2:2', 'moonmelon:2:2'],
  ]);
  return s;
}

export function buildDemoShot(number) {
  if (number === 1) return demoSpring();
  if (number === 2) return demoSummer();
  if (number === 3) return demoAutumn();
  if (number === 4) return demoHarvestRain();
  return null;
}
