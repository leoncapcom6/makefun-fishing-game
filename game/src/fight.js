// fight.js — tension is a conversation, not a button-mash.
// Hold to reel: the fish comes closer, tension climbs. The fish telegraphs
// a SURGE (line shakes, body flashes, the ledger shouts RELEASE) — keep
// holding through it and tension spikes toward a snapped line. Legends
// surge longer, fake once, and jump. Land it at distance zero.

import { clamp } from './rng.js';
import { loadout } from './gear.js';

export function newFight(state, species, kg) {
  const gear = loadout(state);
  return {
    species, kg,
    distance: 0.85,                    // 1 = far water, 0 = at the dock
    tension: 18,
    limit: gear.tensionLimit,
    stamina: 40 + kg * 9 + species.rarity * 26,
    surgeIn: state.rng.range(1.6, 3.2), // seconds until the next surge
    surgeFor: 0,                       // seconds of surge remaining
    fakeUsed: false,
    leap: 0,                           // 0..1 airborne arc for the render
    shake: 0,
    done: null,                        // 'landed' | 'snapped' | 'slipped'
  };
}

const surgeLength = (species) => 0.7 + species.rarity * 0.35;

// Tick the fight. `holding` is the reel button. Returns the outcome
// string on the tick it ends, else null.
export function tickFight(state, fight, holding, dt) {
  const gear = loadout(state);
  const sp = fight.species;
  fight.shake = Math.max(0, fight.shake - dt * 2.2);
  fight.leap = Math.max(0, fight.leap - dt * 1.1);

  // Surge scheduling: telegraphed, never random punishment.
  if (fight.surgeFor > 0) {
    fight.surgeFor -= dt;
    fight.shake = 1;
    if (fight.surgeFor <= 0) fight.surgeIn = state.rng.range(1.8, 3.6) - sp.rarity * 0.25;
  } else {
    fight.surgeIn -= dt;
    if (fight.surgeIn <= 0) {
      // A legend fakes its first surge: the shake comes, the pull doesn't.
      if (sp.rarity === 3 && !fight.fakeUsed) {
        fight.fakeUsed = true; fight.shake = 0.8; fight.surgeIn = 0.9;
        state.message = `${sp.name} faked a surge — keep reeling!`;
      } else {
        fight.surgeFor = surgeLength(sp);
        fight.leap = sp.rarity >= 2 ? 1 : 0.55;
        state.message = 'SURGE — RELEASE THE REEL!';
      }
    }
  }
  const surging = fight.surgeFor > 0;

  if (holding) {
    const gain = (surging ? 46 : 15) * (1 + fight.kg / 14) / (1 + gear.control * 0.07);
    fight.tension += gain * dt;
    if (!surging) {
      fight.distance -= dt * 0.085 * gear.reelSpeed * (1 + gear.power * 0.05);
      fight.stamina -= dt * (7 + gear.power * 1.6);
    }
  } else {
    fight.tension -= dt * (surging ? 30 : 20);
    fight.distance += dt * (surging ? 0.05 : 0.012); // it takes line back
    fight.stamina -= dt * 1.2;
  }
  fight.tension = clamp(fight.tension, 0, fight.limit + 30);
  fight.distance = clamp(fight.distance, 0, 1);

  if (fight.tension >= fight.limit) { fight.done = 'snapped'; return fight.done; }
  if (fight.distance <= 0.02 || fight.stamina <= 0) {
    // A small fish can still slip at the dock without a net.
    if (fight.kg < 2 && !gear.hasNet && state.rng.chance(0.12)) fight.done = 'slipped';
    else fight.done = 'landed';
    return fight.done;
  }
  return null;
}

export const isSurging = (fight) => fight.surgeFor > 0;

export function tensionZone(fight) {
  const t = fight.tension / fight.limit;
  if (t < 0.55) return 'SAFE';
  if (t < 0.8) return 'TAUT';
  return 'DANGER';
}
