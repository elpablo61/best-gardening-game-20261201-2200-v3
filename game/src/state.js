// Mossbell Garden — the game state: a fresh game, and the shape every
// screen reads. The demo states for screenshots live in shots.js and
// are built on top of this same shape.

import {
  ACTIONS_PER_DAY,
  CAN_CAPACITY,
  CROP_ORDER,
  STARTING_COINS,
  STARTING_SEEDS,
} from './config.js';
import { newGardenState } from './garden.js';

export function newGameState() {
  const seeds = {};
  const basket = {};
  for (const cropId of CROP_ORDER) {
    seeds[cropId] = STARTING_SEEDS[cropId];
    basket[cropId] = 0;
  }
  return {
    day: 1,
    coins: STARTING_COINS,
    seeds,
    basket,
    beds: newGardenState(),
    actionsLeft: ACTIONS_PER_DAY,
    canWater: CAN_CAPACITY,
    weather: 'sun',
    totalHarvests: 0,
    totalEarned: 0,
    selectedSeed: 'sunpetal',
    tool: 'plant',
    message: 'Welcome to Mossbell Garden! Plant a seed to begin.',
    over: false,
    started: false,
  };
}

export function cloneState(state) {
  return JSON.parse(JSON.stringify(state));
}

export function isGameOver(state) {
  return state.day > 30;
}
