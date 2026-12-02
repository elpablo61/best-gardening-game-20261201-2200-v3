// Mossbell Garden — the season calendar and the weather.
// The calendar is the strip across the top of the screen: ten day cells
// for the current season, today ringed, past days ticked, and the next
// season waiting at the end. Weather is rolled one day ahead so the
// player can plan around rain.

import { SEASONS, SEASON_LENGTH, TOTAL_DAYS, WEATHER, seasonForDay, dayInSeason } from './config.js';

export function rollWeather(randomValue) {
  let edge = 0;
  for (const key of ['sun', 'cloud', 'rain']) {
    edge += WEATHER[key].chance;
    if (randomValue < edge) return key;
  }
  return 'sun';
}

// The ten cells the calendar strip draws for a given day.
export function calendarCells(day) {
  const seasonIndex = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_LENGTH));
  const seasonStart = seasonIndex * SEASON_LENGTH + 1;
  const cells = [];
  for (let i = 0; i < SEASON_LENGTH; i++) {
    const cellDay = seasonStart + i;
    cells.push({
      day: cellDay,
      isToday: cellDay === day,
      isPast: cellDay < day,
      isFuture: cellDay > day,
    });
  }
  return cells;
}

export function nextSeasonName(day) {
  const seasonIndex = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_LENGTH));
  if (seasonIndex + 1 >= SEASONS.length) return null;
  return SEASONS[seasonIndex + 1].name;
}

export function daysLeft(day) {
  return Math.max(0, TOTAL_DAYS - day);
}

export function seasonProgress(day) {
  return { season: seasonForDay(day), dayInSeason: dayInSeason(day), daysLeft: daysLeft(day) };
}

// A short weather forecast line for the message bar.
export function weatherLine(weather) {
  if (weather === 'rain') return 'Rain is coming — every bed gets a free soak.';
  if (weather === 'cloud') return 'Cloudy skies. A quiet day for growing.';
  return 'Sunny skies. Keep those beds watered.';
}
