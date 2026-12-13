// species.js — the 64 fish of Stillwater Lake, in 4 rarities.
// Row: [name, archetype, rarity, minKg, maxKg, baseCoins, habitat, bestTime]
// Rarity 0 common · 1 uncommon · 2 rare · 3 legend (the 8 named bosses).
// Habitat and bestTime are what make spots and hours matter: a fish only
// bites where it lives, and bites hardest in its own light.

export const RARITY_NAMES = ['COMMON', 'UNCOMMON', 'RARE', 'LEGEND'];
export const RARITY_COLORS = ['#b8c7c2', '#7fd4a8', '#6db3f2', '#ffb347'];

const ROWS = [
  // --- common: the lake's everyday handwriting (28) ---
  ['Silver Dace', 'dace', 0, 0.1, 0.6, 8, 'reed', 'day'],
  ['Mud Minnow', 'dace', 0, 0.05, 0.3, 5, 'marsh', 'any'],
  ['Bluegill', 'sunfish', 0, 0.2, 0.9, 12, 'dock', 'day'],
  ['Pumpkinseed', 'sunfish', 0, 0.2, 0.8, 14, 'reed', 'day'],
  ['Yellow Perch', 'perch', 0, 0.3, 1.4, 22, 'open', 'dawn'],
  ['White Perch', 'perch', 0, 0.3, 1.2, 20, 'open', 'day'],
  ['Creek Chub', 'dace', 0, 0.2, 0.7, 9, 'falls', 'day'],
  ['Golden Shiner', 'dace', 0, 0.1, 0.5, 11, 'reed', 'dusk'],
  ['Brown Bullhead', 'catfish', 0, 0.4, 1.8, 26, 'marsh', 'night'],
  ['Channel Cat', 'catfish', 0, 0.8, 4.5, 48, 'deep', 'night'],
  ['Common Carp', 'carp', 0, 1.0, 6.0, 55, 'marsh', 'dawn'],
  ['Mirror Carp', 'carp', 0, 1.2, 5.5, 60, 'open', 'day'],
  ['Rainbow Trout', 'trout', 0, 0.4, 2.2, 65, 'falls', 'dawn'],
  ['Brook Trout', 'trout', 0, 0.3, 1.6, 58, 'spring', 'dawn'],
  ['Largemouth Bass', 'bass', 0, 0.6, 3.8, 72, 'reed', 'dusk'],
  ['Smallmouth Bass', 'bass', 0, 0.5, 3.0, 68, 'rock', 'day'],
  ['Rock Bass', 'bass', 0, 0.3, 1.1, 30, 'rock', 'dusk'],
  ['Northern Pike', 'pike', 0, 1.0, 7.5, 95, 'reed', 'dawn'],
  ['Chain Pickerel', 'pike', 0, 0.6, 3.2, 62, 'marsh', 'day'],
  ['Walleye', 'walleye', 0, 0.7, 4.2, 88, 'deep', 'dusk'],
  ['Sauger', 'walleye', 0, 0.5, 2.6, 64, 'deep', 'night'],
  ['Black Crappie', 'sunfish', 0, 0.3, 1.5, 38, 'dock', 'dusk'],
  ['White Crappie', 'sunfish', 0, 0.3, 1.4, 36, 'dock', 'night'],
  ['Freshwater Drum', 'carp', 0, 0.8, 5.0, 52, 'open', 'day'],
  ['Longnose Gar', 'gar', 0, 1.5, 6.5, 80, 'marsh', 'day'],
  ['Bowfin', 'gar', 0, 1.0, 4.8, 70, 'marsh', 'dusk'],
  ['American Eel', 'eel', 0, 0.5, 3.4, 74, 'deep', 'night'],
  ['Lake Whitefish', 'trout', 0, 0.6, 3.6, 66, 'deep', 'dawn'],
  // --- uncommon: worth writing home about (20) ---
  ['Golden Trout', 'trout', 1, 0.5, 2.8, 180, 'spring', 'dawn'],
  ['Cutthroat Trout', 'trout', 1, 0.5, 3.0, 165, 'falls', 'dusk'],
  ['Arctic Char', 'char', 1, 0.8, 4.4, 210, 'spring', 'night'],
  ['Dolly Varden', 'char', 1, 0.7, 3.8, 190, 'falls', 'dawn'],
  ['Striped Bass', 'bass', 1, 1.5, 9.0, 230, 'open', 'dusk'],
  ['Spotted Bass', 'bass', 1, 0.8, 4.0, 150, 'rock', 'day'],
  ['Muskellunge', 'muskie', 1, 2.5, 12.0, 320, 'reed', 'dusk'],
  ['Tiger Muskie', 'muskie', 1, 2.0, 10.5, 340, 'open', 'dawn'],
  ['Blue Catfish', 'catfish', 1, 2.0, 14.0, 260, 'deep', 'night'],
  ['Flathead Catfish', 'catfish', 1, 2.2, 15.0, 275, 'rock', 'night'],
  ['Koi, Kohaku', 'koi', 1, 1.0, 5.0, 300, 'dock', 'day'],
  ['Koi, Sanke', 'koi', 1, 1.0, 5.2, 310, 'dock', 'dusk'],
  ['Grass Carp', 'carp', 1, 2.0, 11.0, 175, 'reed', 'day'],
  ['Buffalo Carp', 'carp', 1, 2.4, 12.5, 185, 'open', 'dawn'],
  ['Burbot', 'burbot', 1, 0.9, 5.5, 195, 'deep', 'night'],
  ['Lake Sturgeon', 'sturgeon', 1, 3.0, 18.0, 380, 'deep', 'night'],
  ['Paddlefish', 'sturgeon', 1, 2.5, 16.0, 360, 'open', 'dusk'],
  ['Grayling', 'grayling', 1, 0.4, 1.9, 205, 'spring', 'day'],
  ['Mooneye', 'dace', 1, 0.3, 1.3, 140, 'open', 'night'],
  ['Alligator Gar', 'gar', 1, 3.0, 20.0, 390, 'marsh', 'dusk'],
  // --- rare: the lake shows these to patient ledgers (8) ---
  ['Ghost Koi', 'koi', 2, 1.4, 6.4, 900, 'spring', 'night'],
  ['Aurora Char', 'char', 2, 1.2, 6.0, 860, 'spring', 'dawn'],
  ['Copper Muskie', 'muskie', 2, 3.5, 15.0, 980, 'reed', 'night'],
  ['White Sturgeon', 'sturgeon', 2, 5.0, 26.0, 1150, 'deep', 'dusk'],
  ['Silver Eel', 'eel', 2, 0.9, 5.2, 820, 'marsh', 'night'],
  ['Lantern Grayling', 'grayling', 2, 0.6, 2.6, 780, 'falls', 'dusk'],
  ['Opal Walleye', 'walleye', 2, 1.1, 6.2, 840, 'deep', 'night'],
  ['Ember Perch', 'perch', 2, 0.5, 2.4, 760, 'rock', 'dusk'],
  // --- legends: 8 named bosses, one per habitat, each with a temper (8) ---
  ['Emberjaw Pike', 'pike', 3, 6.0, 14.5, 3200, 'reed', 'dusk'],
  ['Old Ledgerback', 'sturgeon', 3, 12.0, 34.0, 4500, 'deep', 'night'],
  ['The Dock Widow', 'catfish', 3, 8.0, 22.0, 3800, 'dock', 'night'],
  ['Sister of Falls', 'trout', 3, 2.5, 7.8, 3400, 'falls', 'dawn'],
  ['Marsh King', 'gar', 3, 9.0, 28.0, 4100, 'marsh', 'dusk'],
  ['Stonefather Bass', 'bass', 3, 4.0, 9.6, 3300, 'rock', 'day'],
  ['Springmother Koi', 'koi', 3, 3.0, 11.0, 4200, 'spring', 'dawn'],
  ['The Open-Water Ghost', 'muskie', 3, 7.0, 19.0, 4600, 'open', 'night'],
];

export const SPECIES = ROWS.map(([name, arch, rarity, minKg, maxKg, coins, habitat, bestTime], id) =>
  ({ id, name, arch, rarity, minKg, maxKg, coins, habitat, bestTime }));

export const LEGENDS = SPECIES.filter((s) => s.rarity === 3);

// The named boss that owns a habitat — one legend per kind of water.
export const legendOf = (habitat) => LEGENDS.find((s) => s.habitat === habitat);

// How strongly a species wants this habitat and this light.
// 0 = never here; the bite table multiplies habitat × time × rarity odds.
export function habitatFit(species, habitat) {
  if (species.habitat === habitat) return 1;
  const neighbours = {
    reed: ['marsh', 'dock'], marsh: ['reed', 'open'], dock: ['reed', 'open'],
    open: ['deep', 'dock'], deep: ['open', 'rock'], rock: ['deep', 'falls'],
    falls: ['rock', 'spring'], spring: ['falls', 'reed'],
  };
  return (neighbours[species.habitat] || []).includes(habitat) ? 0.22 : 0;
}

export function timeFit(species, light) {
  if (species.bestTime === 'any') return 0.75;
  if (species.bestTime === light) return 1;
  const near = { dawn: ['day'], day: ['dawn', 'dusk'], dusk: ['day', 'night'], night: ['dusk'] };
  return (near[species.bestTime] || []).includes(light) ? 0.35 : 0.06;
}
