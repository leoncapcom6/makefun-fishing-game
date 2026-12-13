// lake-state.js — one angler, one ledger, one remembering lake.
// Holds the day, the clock, the season, the weather, the catch log and
// the coins; decides which fish is even willing to bite right now.

import { makeRng, seedFrom, clamp } from './rng.js';
import { SPECIES, habitatFit, timeFit } from './species.js';
import { SPOTS, freshMemory, pressureOdds } from './spots.js';
import { loadout } from './gear.js';

export const SEASONS = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
export const WEATHERS = ['CALM', 'RAIN', 'WIND', 'FOG'];
export const MODES = [
  { id: 'calm', name: 'CALM DAY', blurb: 'Fish the ledger at your pace.' },
  { id: 'daily', name: 'DAILY CHALLENGE', blurb: 'Seeded quota: 12 fish before dark.' },
  { id: 'tourney', name: 'TOURNAMENT', blurb: 'Weigh-in at 19:00. Heaviest creel wins.' },
];

export function newGame(seedText = 'stillwater') {
  const state = {
    seedText,
    rng: makeRng(seedFrom(seedText)),
    day: 1,
    clockMin: 5 * 60 + 30,          // first light, 05:30
    spotId: 0,
    memory: freshMemory(),          // the lake's pressure per spot
    rodId: 0, lureId: 0, upgrades: [],
    ownedRods: [0], ownedLures: [0],
    coins: 350,
    mode: 'calm',
    log: [],                        // every catch, in order
    records: {},                    // speciesId -> heaviest kg
    dayCatch: { count: 0, kg: 0, coins: 0 },
    seasonCoins: 0,
    message: 'The lake is listening. Hold SPACE to cast.',
  };
  state.weather = WEATHERS[state.rng.int(0, 3)];
  return state;
}

export const seasonOf = (day) => SEASONS[Math.floor((day - 1) / 7) % 4];

export function lightOf(clockMin) {
  const h = clockMin / 60;
  if (h < 7.5) return 'dawn';
  if (h < 17) return 'day';
  if (h < 19.5) return 'dusk';
  return 'night';
}

export function clockText(clockMin) {
  const h = Math.floor(clockMin / 60) % 24;
  const m = Math.floor(clockMin % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// Weather bends the bite table: rain wakes the marsh, fog hides you
// (less pressure), wind scatters the flash of a spoon.
export function weatherOdds(weather, habitat) {
  if (weather === 'RAIN' && (habitat === 'marsh' || habitat === 'reed')) return 1.5;
  if (weather === 'FOG') return 1.2;
  if (weather === 'WIND' && habitat === 'open') return 0.7;
  return 1;
}

const RARITY_BASE = [100, 34, 7, 1.6];

// Which fish is on the other end of the next bite — or null for a nibble
// from something too small to name. Reads habitat, light, pressure,
// gear luck and weather in one weighted table.
export function rollBite(state) {
  const spot = SPOTS[state.spotId];
  const light = lightOf(state.clockMin);
  const odds = pressureOdds(state.memory[state.spotId]);
  const gear = loadout(state);
  const pairs = [];
  for (const sp of SPECIES) {
    const fit = habitatFit(sp, spot.habitat) * timeFit(sp, light);
    if (fit <= 0) continue;
    if (sp.rarity === 3 && !odds.legendGate) continue;
    let w = RARITY_BASE[sp.rarity] * fit;
    if (sp.rarity >= 2) w *= odds.rarityBonus;
    w *= 1 + gear.luck * 0.14 * (sp.rarity + 1) / 2;
    if (gear.lure.light === light || gear.lure.light === 'any') w *= 1.35;
    w *= weatherOdds(state.weather, spot.habitat);
    pairs.push([sp, w]);
  }
  return state.rng.weighted(pairs);
}

// Weight rolls toward the middle; legends roll toward the story.
export function rollWeight(state, species) {
  const t = (state.rng.next() + state.rng.next() + state.rng.next()) / 3;
  const kg = species.minKg + (species.maxKg - species.minKg) * Math.pow(t, 1.4);
  return Math.round(kg * 10) / 10;
}

export function priceOf(state, species, kg) {
  const gear = loadout(state);
  const sizeBonus = 1 + (kg / species.maxKg) * 1.6;
  return Math.round(species.coins * sizeBonus * gear.sellBonus);
}

// Land a fish in the ledger: log, records, day totals, coins.
export function recordCatch(state, species, kg) {
  const coins = priceOf(state, species, kg);
  const entry = {
    day: state.day, clock: clockText(state.clockMin), spot: SPOTS[state.spotId].name,
    speciesId: species.id, name: species.name, rarity: species.rarity, kg, coins,
  };
  state.log.push(entry);
  state.dayCatch.count += 1;
  state.dayCatch.kg = Math.round((state.dayCatch.kg + kg) * 10) / 10;
  state.dayCatch.coins += coins;
  state.coins += coins;
  state.seasonCoins += coins;
  const isRecord = kg > (state.records[species.id] || 0);
  if (isRecord) state.records[species.id] = kg;
  return { entry, coins, isRecord };
}

// Mode goals the ledger can grade the day against.
export function modeGoal(state) {
  if (state.mode === 'daily') return { label: 'quota 12 fish', done: state.dayCatch.count >= 12 };
  if (state.mode === 'tourney') return { label: 'weigh-in 19:00', done: state.clockMin >= 19 * 60 };
  return { label: 'no quota', done: false };
}

export function speciesSeen(state) {
  return new Set(state.log.map((e) => e.speciesId)).size;
}

export function advanceClock(state, minutes) {
  state.clockMin += minutes;
  return state.clockMin >= 21 * 60; // true when the day is spent
}

export function nextDay(state) {
  state.day += 1;
  state.clockMin = 5 * 60 + 30;
  state.dayCatch = { count: 0, kg: 0, coins: 0 };
  state.weather = WEATHERS[state.rng.int(0, 3)];
  for (let i = 0; i < state.memory.length; i++) {
    state.memory[i] = clamp(state.memory[i] - 0.3, 0, 1); // the lake dreams
  }
}
