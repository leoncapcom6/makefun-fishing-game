// spots.js — the 12 named spots of Stillwater Lake and its memory.
// THE HOOK: the lake remembers every cast. Each spot carries PRESSURE:
// casting and catching raise it, resting lowers it. A pressured spot goes
// quiet — fish have learned your lure. A rested spot is "forgotten" and
// pays out in rare fish. Rotating spots is the whole strategy.

import { clamp } from './rng.js';

// x/y place the spot on the top-down lake map (0..1 across the water).
export const SPOTS = [
  { id: 0,  name: 'Reedgate',      habitat: 'reed',   depth: '2 m',  x: 0.16, y: 0.34 },
  { id: 1,  name: 'Lantern Dock',  habitat: 'dock',   depth: '3 m',  x: 0.35, y: 0.68 },
  { id: 2,  name: 'Mudmother',     habitat: 'marsh',  depth: '1 m',  x: 0.10, y: 0.62 },
  { id: 3,  name: 'The Deep Ledger', habitat: 'deep', depth: '21 m', x: 0.55, y: 0.46 },
  { id: 4,  name: 'Stonefather Shelf', habitat: 'rock', depth: '6 m', x: 0.78, y: 0.30 },
  { id: 5,  name: 'Sister Falls',  habitat: 'falls',  depth: '4 m',  x: 0.90, y: 0.50 },
  { id: 6,  name: 'Springmother Pool', habitat: 'spring', depth: '5 m', x: 0.63, y: 0.76 },
  { id: 7,  name: 'Open Water',    habitat: 'open',   depth: '9 m',  x: 0.44, y: 0.24 },
  { id: 8,  name: 'Widow’s Posts', habitat: 'dock',   depth: '4 m',  x: 0.19, y: 0.82 },
  { id: 9,  name: 'Ember Reeds',   habitat: 'reed',   depth: '2 m',  x: 0.81, y: 0.85 },
  { id: 10, name: 'Cold Spring Run', habitat: 'spring', depth: '3 m', x: 0.58, y: 0.12 },
  { id: 11, name: 'Gar Hollow',    habitat: 'marsh',  depth: '2 m',  x: 0.36, y: 0.52 },
];

export const HABITAT_LABEL = {
  reed: 'REEDS', dock: 'DOCK', marsh: 'MARSH', deep: 'DEEP', rock: 'ROCK',
  falls: 'FALLS', spring: 'SPRING', open: 'OPEN',
};

// Fresh memory: every spot starts half-remembered, none fully quiet.
export function freshMemory() {
  return SPOTS.map((_, i) => 0.3 + ((i * 37) % 10) / 25);
}

export function pressureLabel(p) {
  if (p < 0.15) return 'FORGOTTEN';
  if (p < 0.4) return 'RESTED';
  if (p < 0.65) return 'FISHED';
  if (p < 0.85) return 'WARY';
  return 'BURNED';
}

// Heat colour for the memory map: cool teal (forgotten) → ember (burned).
export function pressureColor(p) {
  const stops = [[64, 224, 208], [94, 200, 120], [240, 200, 80], [240, 120, 60], [220, 60, 50]];
  const t = clamp(p, 0, 0.999) * (stops.length - 1);
  const i = Math.floor(t), f = t - i;
  const a = stops[i], b = stops[i + 1];
  const mix = (k) => Math.round(a[k] + (b[k] - a[k]) * f);
  return `rgb(${mix(0)},${mix(1)},${mix(2)})`;
}

// The memory update rules, in one place so the ledger can quote them.
export const MEMORY_RULES = {
  onCast: 0.03,      // even a splash is remembered
  onCatch: 0.16,     // a landed fish teaches the whole spot
  onSpook: 0.08,     // striking at a nibble educates them faster
  perHourRest: 0.035, // quiet hours fade the memory
  overnight: 0.3,    // the lake dreams, and forgets a little
};

export function remember(memory, spotId, amount) {
  memory[spotId] = clamp(memory[spotId] + amount, 0, 1);
}

export function restLake(memory, hours) {
  for (let i = 0; i < memory.length; i++) {
    memory[i] = clamp(memory[i] - MEMORY_RULES.perHourRest * hours, 0, 1);
  }
}

// What pressure does to your odds: bites slow down, rarity dries up,
// and a forgotten spot (< 0.15) opens its rare drawer.
export function pressureOdds(p) {
  return {
    biteSpeed: 1.25 - p * 0.95,                    // wait multiplier, lower = sooner
    rarityBonus: p < 0.15 ? 2.6 : 1.5 - p * 1.15,  // rare/legend weight multiplier
    legendGate: p < 0.45,                          // legends never show at burned spots
  };
}
