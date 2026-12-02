// Mossbell Garden — the market: buying seeds, selling the harvest,
// and the garden score. Selling is a choice, not automatic: a crop
// harvested in the wrong season can wait in the basket until its bonus
// season doubles its price.

import { CROPS, CROP_ORDER, sellPrice, isBonusSeason } from './config.js';

export function basketValue(state) {
  let total = 0;
  const lines = [];
  for (const cropId of CROP_ORDER) {
    const count = state.basket[cropId] || 0;
    if (count <= 0) continue;
    const price = sellPrice(cropId, state.day);
    total += count * price;
    lines.push({ crop: cropId, count, price, bonus: isBonusSeason(cropId, state.day) });
  }
  return { total, lines };
}

export function sellBasket(state) {
  const { total, lines } = basketValue(state);
  if (total <= 0) return { ok: false, why: 'Basket is empty' };
  for (const cropId of CROP_ORDER) state.basket[cropId] = 0;
  state.coins += total;
  state.totalEarned += total;
  return { ok: true, what: 'Sold harvest for ' + total + ' coins', total, lines };
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) return { ok: false, why: 'Need ' + crop.seedCost + ' coins for a ' + crop.name + ' seed' };
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return { ok: true, what: 'Bought a ' + crop.name + ' seed' };
}

// The garden score: coins on hand plus five per harvest, so a rich
// basket and a busy harvest both count at the end of the season.
export function gardenScore(state) {
  return state.coins + state.totalHarvests * 5 + state.totalEarned;
}

export function scoreBreakdown(state) {
  return {
    coins: state.coins,
    harvestBonus: state.totalHarvests * 5,
    earned: state.totalEarned,
    total: gardenScore(state),
  };
}
