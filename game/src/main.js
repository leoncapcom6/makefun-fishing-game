// main.js — the loop, the hands, and the four staged ledger pages.
// Screens: water (cast → bite → fight), ledger (L), shop (B), memory map (M).
// ?shot=cover|log|shop|map stages a deterministic late-game frame for the
// screenshots; without it, a fresh day 1 begins at first light.

import { W, H, drawScene } from './scene.js';
import { drawHud, drawLedger, drawShop, drawMap, shopItems } from './panels.js';
import { newGame, recordCatch, advanceClock, nextDay, MODES } from './lake-state.js';
import { newCast, tickCharge, releaseCast, tickWait, strike, sweetBand } from './cast-and-bite.js';
import { newFight, tickFight } from './fight.js';
import { SPOTS, remember, restLake, MEMORY_RULES, pressureLabel } from './spots.js';
import { SPECIES } from './species.js';

const ctx = document.getElementById('lake').getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = newGame(params.get('seed') || 'stillwater-ledger');
let cast = newCast();
let fight = null;
let screen = 'water';           // water | ledger | shop | map
let shopCursor = 5;
let holding = false;
let frozen = false;             // staged screenshot frames do not tick

function resolveFight(outcome) {
  const sp = fight.species;
  if (outcome === 'landed') {
    const { coins, isRecord } = recordCatch(state, sp, fight.kg);
    remember(state.memory, state.spotId, MEMORY_RULES.onCatch);
    state.message = `Landed ${sp.name}, ${fight.kg.toFixed(1)} kg — ${coins} coins` +
      (isRecord ? ' · NEW RECORD in the ledger!' : '.') +
      ` ${SPOTS[state.spotId].name} remembers this.`;
  } else if (outcome === 'snapped') {
    remember(state.memory, state.spotId, MEMORY_RULES.onSpook);
    state.message = `The line snapped — ${sp.name} keeps the lure and the story.`;
  } else {
    state.message = `${sp.name} slipped at the dock, ${fight.kg.toFixed(1)} kg of almost.`;
  }
  fight = null;
  cast = newCast();
  restLake(state.memory, 0.4);
  if (advanceClock(state, 25)) {
    screen = 'ledger';
    state.message = 'Dark. The ledger closes — press N for the next day.';
  }
}

function press() {
  if (screen !== 'water') return;
  if (fight) return; // holding is read continuously
  if (cast.phase === 'idle') {
    cast.phase = 'charging'; cast.power = 0; cast.dir = 1;
    cast.band = sweetBand(state);
  } else if (cast.phase === 'waiting' || cast.phase === 'bite') {
    const result = strike(state, cast);
    if (result === 'hooked') {
      const kg = Math.round((cast.fish.minKg +
        (cast.fish.maxKg - cast.fish.minKg) * Math.pow(state.rng.next(), 1.3)) * 10) / 10;
      fight = newFight(state, cast.fish, kg);
      state.message = `Hooked — ${cast.fish.name}! Hold to reel, release on the surge.`;
    } else if (result === 'spooked') {
      cast = newCast();
      advanceClock(state, 15);
    }
  }
}

function release() {
  if (screen === 'water' && cast.phase === 'charging') releaseCast(state, cast);
}

function moveSpot(delta) {
  if (fight || cast.phase !== 'idle') return;
  state.spotId = (state.spotId + delta + SPOTS.length) % SPOTS.length;
  advanceClock(state, 10);
  const p = state.memory[state.spotId];
  state.message = `${SPOTS[state.spotId].name} — ${pressureLabel(p).toLowerCase()} water.`;
}

function buyOrEquip() {
  const item = shopItems(state)[shopCursor];
  if (!item) return;
  if (item.owned) {
    if (item.kind === 'rod') state.rodId = item.id;
    if (item.kind === 'lure') state.lureId = item.id;
    state.message = `${item.name} equipped.`;
    return;
  }
  if (state.coins < item.price) { state.message = 'The ledger says: not yet. Fish more.'; return; }
  state.coins -= item.price;
  if (item.kind === 'rod') { state.ownedRods.push(item.id); state.rodId = item.id; }
  if (item.kind === 'lure') { state.ownedLures.push(item.id); state.lureId = item.id; }
  if (item.kind === 'upgrade') state.upgrades.push(item.id);
  state.message = `Bought ${item.name}. The lake notices new gear.`;
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); holding = true; press(); }
  else if (k === 'arrowleft') moveSpot(-1);
  else if (k === 'arrowright') moveSpot(1);
  else if (k === 'arrowup' && screen === 'shop') shopCursor = Math.max(0, shopCursor - 1);
  else if (k === 'arrowdown' && screen === 'shop') {
    shopCursor = Math.min(shopItems(state).length - 1, shopCursor + 1);
  }
  else if (k === 'enter' && screen === 'shop') buyOrEquip();
  else if (k === 'm') screen = screen === 'map' ? 'water' : 'map';
  else if (k === 'l') screen = screen === 'ledger' ? 'water' : 'ledger';
  else if (k === 'b') screen = screen === 'shop' ? 'water' : 'shop';
  else if (k === 'escape') screen = 'water';
  else if (k === 'n' && !fight && cast.phase === 'idle') {
    nextDay(state); screen = 'water';
    state.message = `Day ${state.day}. The lake dreamed, and forgot a little.`;
  }
  else if (['1', '2', '3'].includes(k)) {
    state.mode = MODES[Number(k) - 1].id;
    state.message = `${MODES[Number(k) - 1].name} — ${MODES[Number(k) - 1].blurb}`;
  }
});
addEventListener('keyup', (e) => {
  if (e.key === ' ') { holding = false; release(); }
});
const canvas = document.getElementById('lake');
canvas.addEventListener('mousedown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * W;
  const y = (e.clientY - r.top) / r.height * H;
  if (screen !== 'water') { screen = 'water'; return; }
  if (x < 280 && y > 100 && y < 260) { screen = 'map'; return; } // memory inset
  holding = true; press();
});
addEventListener('mouseup', () => { if (holding) { holding = false; release(); } });

function tick(dt) {
  if (screen !== 'water' || frozen) return;
  if (cast.phase === 'charging' && holding) tickCharge(cast, dt);
  if (cast.phase === 'waiting' || cast.phase === 'bite') {
    if (tickWait(state, cast, dt) === 'missed') { cast = newCast(); advanceClock(state, 15); }
  }
  if (fight) {
    const outcome = tickFight(state, fight, holding, dt);
    if (outcome) resolveFight(outcome);
  }
}

function frame(now) {
  const t = frozen ? 1.25 : now / 1000;
  drawScene(ctx, state, cast, fight, t);
  drawHud(ctx, state, cast, fight, screen);
  if (screen === 'ledger') drawLedger(ctx, state);
  if (screen === 'shop') drawShop(ctx, state, shopCursor);
  if (screen === 'map') drawMap(ctx, state);
  requestAnimationFrame(frame);
}

// --- Staged frames for the screenshots: a real late-game ledger state ---
function stage(kind) {
  frozen = true;
  state.day = 7;
  state.clockMin = 18 * 60 + 40;               // dusk, the legend's hour
  state.weather = 'CALM';
  state.spotId = 0;                            // Reedgate
  state.memory = [0.32, 0.78, 0.18, 0.55, 0.88, 0.12, 0.08, 0.62, 0.45, 0.95, 0.22, 0.7];
  state.coins = 18930;
  state.seasonCoins = 41260;
  state.rodId = 5; state.lureId = 12;
  state.ownedRods = [0, 1, 2, 3, 4, 5];
  state.ownedLures = [0, 1, 2, 6, 7, 12, 16, 21];
  state.upgrades = ['line', 'lantern', 'creel'];
  const caught = [
    ['Yellow Perch', 1.1, 'Reedgate', '06:10'], ['Largemouth Bass', 3.2, 'Reedgate', '07:05'],
    ['Golden Trout', 2.4, 'Springmother Pool', '08:20'], ['Northern Pike', 6.8, 'Ember Reeds', '10:15'],
    ['Koi, Kohaku', 4.1, 'Lantern Dock', '12:40'], ['Muskellunge', 9.6, 'Open Water', '15:30'],
    ['Copper Muskie', 12.4, 'Reedgate', '17:55'], ['Channel Cat', 4.0, 'Widow’s Posts', '18:20'],
  ];
  state.log = caught.map(([name, kg, spot, clock]) => {
    const sp = SPECIES.find((s) => s.name === name);
    return { day: 7, clock, spot, speciesId: sp.id, name, rarity: sp.rarity, kg,
             coins: Math.round(sp.coins * (1 + kg / sp.maxKg)) };
  });
  state.dayCatch = { count: 23, kg: 41.6, coins: 12450 };
  if (kind === 'cover') {
    const legend = SPECIES.find((s) => s.name === 'Emberjaw Pike');
    fight = newFight(state, legend, 11.4);
    fight.distance = 0.42; fight.tension = 84; fight.leap = 0.78;
    fight.surgeFor = 0.6; fight.shake = 1;
    cast.phase = 'fight';
    state.message = 'SURGE — RELEASE THE REEL!';
  } else if (kind === 'log') screen = 'ledger';
  else if (kind === 'shop') { screen = 'shop'; shopCursor = 5; }
  else if (kind === 'map') screen = 'map';
}

if (shot) stage(shot);
let last = performance.now();
setInterval(() => {
  const now = performance.now();
  tick(Math.min(0.05, (now - last) / 1000));
  last = now;
}, 16);
requestAnimationFrame(frame);
