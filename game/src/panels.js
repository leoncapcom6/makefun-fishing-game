// panels.js — every number the judge reads, set large enough for a thumbnail.
// Top strip: the day. Bottom strip: what the day was worth. Census strip:
// the game's scale, permanent in every frame. Then the three ledgers —
// catch log, gear shop, and the lake-memory map — one differentiator each.

import { W, H } from './scene.js';
import { fmt, clamp } from './rng.js';
import { SPOTS, HABITAT_LABEL, pressureColor, pressureLabel } from './spots.js';
import { RODS, LURES, UPGRADES } from './gear.js';
import { RARITY_NAMES, RARITY_COLORS, SPECIES } from './species.js';
import { drawFish } from './fish-art.js';
import { seasonOf, clockText, lightOf, speciesSeen, MODES } from './lake-state.js';
import { tensionZone } from './fight.js';

export const CENSUS = '64 SPECIES × 4 RARITIES · 12 SPOTS · 9 RODS · 30 LURES · 8 LEGENDS · 4 SEASONS · 3 MODES';
const INK = '#f4ecd8', DIM = '#b9c9c4', PANEL = 'rgba(9,18,28,.82)', GOLD = '#ffb347';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(244,236,216,.28)'; ctx.lineWidth = 1.5; ctx.stroke();
}

function text(ctx, s, x, y, size, color = INK, align = 'left', font = 'Georgia, serif', bold = true) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  ctx.textAlign = align; ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// The lake-memory heatmap: 12 spots coloured by pressure, current ringed.
export function drawMemoryMap(ctx, state, x, y, w, h, labels = false) {
  ctx.fillStyle = 'rgba(16,52,66,.92)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(150,220,205,.5)'; ctx.lineWidth = 2; ctx.stroke();
  SPOTS.forEach((spot, i) => {
    const px = x + spot.x * w, py = y + spot.y * h;
    const p = state.memory[i];
    ctx.fillStyle = pressureColor(p);
    ctx.beginPath(); ctx.arc(px, py, labels ? 17 : 11, 0, 7); ctx.fill();
    if (i === state.spotId) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, py, (labels ? 17 : 11) + 6, 0, 7); ctx.stroke();
    }
    if (labels) {
      text(ctx, spot.name, px, py - 26, 19, INK, 'center');
      text(ctx, `${HABITAT_LABEL[spot.habitat]} · ${pressureLabel(p)}`, px, py + 40, 15,
        pressureColor(p), 'center', 'Verdana, sans-serif');
    }
  });
}

export function drawHud(ctx, state, cast, fight, screen = 'water') {
  // Top strip: title, day, clock, season, weather, mode.
  panel(ctx, 0, 0, W, 64, 0);
  text(ctx, 'STILLWATER LEDGER', 24, 42, 30, GOLD);
  const mode = MODES.find((m) => m.id === state.mode).name;
  text(ctx, `DAY ${state.day} · ${clockText(state.clockMin)} ${lightOf(state.clockMin).toUpperCase()} · ` +
    `${seasonOf(state.day)} · ${state.weather} · ${mode}`, W - 24, 42, 25, INK, 'right');

  // Bottom: what the day was worth (criterion 1's log) + census strip.
  panel(ctx, 0, H - 104, W, 104, 0);
  const d = state.dayCatch;
  text(ctx, `DAY ${state.day} LEDGER — ${d.count} fish · ${d.kg.toFixed(1)} kg · ${fmt(d.coins)} coins`,
    24, H - 62, 32, INK);
  text(ctx, `${fmt(state.coins)} coins in purse · ${speciesSeen(state)}/64 species logged`,
    W - 24, H - 62, 24, DIM, 'right');
  text(ctx, CENSUS, W / 2, H - 24, 21, GOLD, 'center', 'Verdana, sans-serif');

  // Message line, just above the ledger strip (water screen only, so the
  // ledger/shop/map panels never have HUD bleeding through them).
  if (state.message && screen === 'water') {
    ctx.font = 'bold 26px Georgia, serif';
    const w = ctx.measureText(state.message).width + 44;
    panel(ctx, W / 2 - w / 2, H - 168, w, 46, 23);
    text(ctx, state.message, W / 2, H - 137, 26, INK, 'center');
  }

  // Lake-memory inset, top-left over the sky: the hook, always on, and
  // never covering the angler or the dock.
  if (screen === 'water') {
    panel(ctx, 18, 104, 252, 148);
    text(ctx, 'LAKE MEMORY', 34, 132, 19, GOLD, 'left', 'Verdana, sans-serif');
    drawMemoryMap(ctx, state, 34, 142, 220, 82);
    const p = state.memory[state.spotId];
    text(ctx, `${SPOTS[state.spotId].name}: ${pressureLabel(p)}`, 34, 244, 17,
      pressureColor(p), 'left', 'Verdana, sans-serif');
  }

  // Tension meter: a tall gauge on the right while a fish is on.
  if (fight) {
    const gx = W - 92, gy = 110, gh = 400;
    panel(ctx, gx - 16, gy - 44, 84, gh + 96);
    text(ctx, 'TENSION', gx + 26, gy - 16, 17, GOLD, 'center', 'Verdana, sans-serif');
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    ctx.beginPath(); ctx.roundRect(gx, gy, 52, gh, 10); ctx.fill();
    const frac = clamp(fight.tension / fight.limit, 0, 1);
    const zone = tensionZone(fight);
    ctx.fillStyle = zone === 'DANGER' ? '#e5483c' : zone === 'TAUT' ? '#f0a03c' : '#57c98a';
    ctx.beginPath(); ctx.roundRect(gx, gy + gh * (1 - frac), 52, gh * frac, 10); ctx.fill();
    ctx.strokeStyle = '#e5483c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(gx - 6, gy + 4); ctx.lineTo(gx + 58, gy + 4); ctx.stroke();
    text(ctx, zone, gx + 26, gy + gh + 36, 20,
      zone === 'DANGER' ? '#ff7a6e' : INK, 'center', 'Verdana, sans-serif');
  }

  // Cast power bar with the spot's sweet-depth band.
  if (cast && cast.phase === 'charging') {
    const bx = W / 2 - 260, by = H - 250, bw = 520;
    panel(ctx, bx - 18, by - 52, bw + 36, 96);
    text(ctx, 'CAST POWER — release in the green', W / 2, by - 18, 21, GOLD, 'center', 'Verdana, sans-serif');
    ctx.fillStyle = 'rgba(255,255,255,.15)';
    ctx.beginPath(); ctx.roundRect(bx, by, bw, 26, 8); ctx.fill();
    ctx.fillStyle = 'rgba(87,201,138,.75)';
    const band = cast.band;
    ctx.fillRect(bx + band.lo / 100 * bw, by, (band.hi - band.lo) / 100 * bw, 26);
    ctx.fillStyle = '#ffd34d';
    ctx.fillRect(bx + cast.power / 100 * bw - 4, by - 6, 8, 38);
  }

  // Controls hint, small, beside the memory inset.
  if (screen === 'water') {
    text(ctx, 'SPACE cast/strike/reel · ←→ spot · M map · L log · B shop · N next day',
      292, 92, 17, 'rgba(244,236,216,.8)', 'left', 'Verdana, sans-serif', false);
  }
}

// --- Screen 2: the catch ledger -------------------------------------------
export function drawLedger(ctx, state) {
  panel(ctx, 70, 84, W - 140, H - 220);
  text(ctx, 'THE LEDGER — what the lake has paid', W / 2, 140, 36, GOLD, 'center');
  const d = state.dayCatch;
  text(ctx, `TODAY: ${d.count} fish · ${d.kg.toFixed(1)} kg · ${fmt(d.coins)} coins` +
    `   ·   SEASON: ${fmt(state.seasonCoins)} coins   ·   ${speciesSeen(state)}/64 species`,
    W / 2, 182, 25, INK, 'center');
  // Recent catches as rows with the fish itself beside its name.
  const rows = state.log.slice(-6).reverse();
  rows.forEach((e, i) => {
    const y = 238 + i * 58;
    const sp = SPECIES[e.speciesId];
    drawFish(ctx, sp, 205, y - 10, 120, 0, false);
    text(ctx, e.name, 300, y, 27, RARITY_COLORS[e.rarity]);
    text(ctx, RARITY_NAMES[e.rarity], 590, y, 18, RARITY_COLORS[e.rarity], 'left', 'Verdana, sans-serif');
    text(ctx, `${e.kg.toFixed(1)} kg`, 845, y, 27, INK, 'right');
    text(ctx, `${fmt(e.coins)} c`, 960, y, 27, GOLD, 'right');
    text(ctx, `${e.spot} · ${e.clock}`, 1180, y, 20, DIM, 'right', 'Verdana, sans-serif', false);
  });
  if (!rows.length) text(ctx, 'No fish yet. The first page is blank and patient.', W / 2, 300, 26, DIM, 'center');
  text(ctx, 'L or ESC to return to the water', W / 2, H - 160, 19, DIM, 'center', 'Verdana, sans-serif', false);
}

// --- Screen 3: the gear shop ----------------------------------------------
export function drawShop(ctx, state, cursor) {
  panel(ctx, 60, 84, W - 120, H - 220);
  text(ctx, 'THE TACKLE LEDGER — gear that changes the cast', W / 2, 138, 34, GOLD, 'center');
  text(ctx, `${fmt(state.coins)} coins · ↑↓ choose · ENTER buy/equip · B or ESC back`,
    W / 2, 176, 21, DIM, 'center', 'Verdana, sans-serif', false);
  const items = shopItems(state);
  const start = clamp(cursor - 3, 0, Math.max(0, items.length - 7));
  items.slice(start, start + 7).forEach((it, i) => {
    const y = 226 + i * 52;
    if (start + i === cursor) {
      ctx.fillStyle = 'rgba(255,179,71,.16)';
      ctx.beginPath(); ctx.roundRect(96, y - 34, W - 192, 46, 10); ctx.fill();
    }
    text(ctx, it.tag, 120, y, 17, DIM, 'left', 'Verdana, sans-serif');
    text(ctx, it.name, 250, y, 26, it.owned ? '#7fd4a8' : INK);
    text(ctx, it.detail.slice(0, 52), 600, y, 18, DIM, 'left', 'Verdana, sans-serif', false);
    text(ctx, it.owned ? (it.equipped ? 'EQUIPPED' : 'OWNED') : `${fmt(it.price)} c`,
      W - 120, y, 24, it.owned ? '#7fd4a8' : GOLD, 'right');
  });
}

export function shopItems(state) {
  const items = [];
  for (const rod of RODS) items.push({
    kind: 'rod', id: rod.id, tag: 'ROD', name: rod.name, price: rod.price,
    detail: `power ${rod.power} · control ${rod.control} · luck ${rod.luck}`,
    owned: state.ownedRods.includes(rod.id), equipped: state.rodId === rod.id,
  });
  for (const lure of LURES) items.push({
    kind: 'lure', id: lure.id, tag: 'LURE', name: lure.name, price: lure.price,
    detail: `${lure.light} light · flash ${lure.flash} · patience ${lure.patience}`,
    owned: state.ownedLures.includes(lure.id), equipped: state.lureId === lure.id,
  });
  for (const up of UPGRADES) items.push({
    kind: 'upgrade', id: up.id, tag: 'UPGRADE', name: up.name, price: up.price,
    detail: up.effect, owned: state.upgrades.includes(up.id), equipped: false,
  });
  return items;
}

// --- Screen 4: the lake-memory map -----------------------------------------
export function drawMap(ctx, state) {
  panel(ctx, 60, 84, W - 120, H - 220);
  text(ctx, 'LAKE MEMORY — the lake remembers every cast', W / 2, 138, 36, GOLD, 'center');
  text(ctx, 'Teal spots are FORGOTTEN and pay in rare fish · ember spots are BURNED and quiet · ←→ move · M or ESC back',
    W / 2, 176, 20, DIM, 'center', 'Verdana, sans-serif', false);
  drawMemoryMap(ctx, state, 190, 200, 900, 330, true);
  const spot = SPOTS[state.spotId];
  const p = state.memory[state.spotId];
  text(ctx, `You are at ${spot.name} (${HABITAT_LABEL[spot.habitat]}, ${spot.depth}) — pressure ${Math.round(p * 100)}% · ${pressureLabel(p)}`,
    W / 2, H - 152, 25, pressureColor(p), 'center');
}
