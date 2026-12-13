// cast-and-bite.js — the cast is timing, the bite is reading.
// Hold to charge the cast, release to throw: power decides how far the
// bobber lands, and deep spots refuse a short cast. Then watch the
// bobber: small dips are nibbles (strike and you spook the spot), one
// true bite rings the water and shows its mark — strike then, not before.

import { clamp } from './rng.js';
import { SPOTS, pressureOdds, remember, MEMORY_RULES } from './spots.js';
import { loadout } from './gear.js';
import { rollBite } from './lake-state.js';

export function newCast() {
  return { phase: 'idle', power: 0, dir: 1, distance: 0, wait: 0, nibbleAt: 0,
           biteAt: 0, biteWindow: 0, fish: null, bobberDip: 0, ring: 0 };
}

// Charge while held: the needle sweeps 0→100→0; the green band is the
// spot's sweet depth. Releasing inside it doubles the bite speed.
export function tickCharge(cast, dt) {
  cast.power += cast.dir * dt * 95;
  if (cast.power > 100) { cast.power = 100; cast.dir = -1; }
  if (cast.power < 0) { cast.power = 0; cast.dir = 1; }
}

export function sweetBand(state) {
  const depth = parseInt(SPOTS[state.spotId].depth, 10);
  const centre = clamp(30 + depth * 3.2, 38, 92);
  return { lo: centre - 11, hi: centre + 11, centre };
}

export function releaseCast(state, cast) {
  const gear = loadout(state);
  const band = sweetBand(state);
  const inBand = cast.power >= band.lo && cast.power <= band.hi;
  cast.distance = 0.25 + (cast.power / 100) * 0.7 * (0.6 + gear.power / 14);
  cast.phase = 'waiting';
  cast.fish = rollBite(state);
  const odds = pressureOdds(state.memory[state.spotId]);
  const boatBonus = gear.hasBoat && ['deep', 'open'].includes(SPOTS[state.spotId].habitat) ? 0.75 : 1;
  cast.wait = state.rng.range(2.2, 5.5) * odds.biteSpeed * boatBonus * (inBand ? 0.55 : 1);
  cast.nibbleAt = cast.wait * state.rng.range(0.3, 0.65);
  cast.biteAt = cast.wait;
  cast.biteWindow = 0.85 * gear.biteWindow;
  cast.elapsed = 0;
  cast.sweet = inBand;
  remember(state.memory, state.spotId,
    MEMORY_RULES.onCast * (gear.quietCasts ? 0.5 : 1));
  state.message = inBand ? 'Sweet depth. Now read the bobber…' : 'Cast out. Watch for the true bite.';
  return cast;
}

// Returns 'nibble' | 'bite' | 'missed' | null as the wait unfolds.
export function tickWait(state, cast, dt) {
  cast.elapsed += dt;
  cast.bobberDip = Math.max(0, cast.bobberDip - dt * 3);
  if (cast.phase === 'waiting') {
    if (cast.elapsed >= cast.nibbleAt && !cast.nibbled) {
      cast.nibbled = true; cast.bobberDip = 0.45;
      state.message = 'A nibble… not yet. Reading, not mashing.';
      return 'nibble';
    }
    if (cast.elapsed >= cast.biteAt) {
      cast.phase = 'bite'; cast.bobberDip = 1; cast.ring = 0;
      state.message = 'TRUE BITE — strike now!';
      return 'bite';
    }
  }
  if (cast.phase === 'bite') {
    cast.ring += dt;
    if (cast.ring > cast.biteWindow) {
      cast.phase = 'idle';
      state.message = 'Too slow — it felt the hook and left.';
      remember(state.memory, state.spotId, MEMORY_RULES.onSpook);
      return 'missed';
    }
  }
  return null;
}

// What the bobber is telling you right now, in one line for the HUD.
export function castHint(cast) {
  if (cast.phase === 'charging') return 'Release in the green band.';
  if (cast.phase === 'waiting') return cast.nibbled ? 'That was a nibble. Wait for the ring.' : 'Watch the bobber…';
  if (cast.phase === 'bite') return 'TRUE BITE — strike!';
  return '';
}

// Strike pressed: 'hooked' on the true bite, 'spooked' on a nibble.
export function strike(state, cast) {
  if (cast.phase === 'bite') { cast.phase = 'fight'; return 'hooked'; }
  if (cast.phase === 'waiting') {
    cast.phase = 'idle';
    remember(state.memory, state.spotId, MEMORY_RULES.onSpook);
    state.message = 'You struck at a nibble. The spot learned that.';
    return 'spooked';
  }
  return null;
}
