// gear.js — 9 rods, 30 lures, 8 upgrades. Gear changes the cast:
// power lands the bobber farther (deep spots need it), control widens the
// bite window and softens tension spikes, luck bends the rarity table,
// and every lure family speaks to different fish in different light.

// [name, power, control, luck, price, blurb]
const ROD_ROWS = [
  ['Dockside Twig', 2, 3, 0, 0, 'Bent, honest, free.'],
  ['Reed Runner', 3, 4, 1, 240, 'Forgives a late strike.'],
  ['Marsh Whip', 4, 4, 1, 520, 'Casts over the cattails.'],
  ['Ledgerwood', 5, 6, 2, 980, 'The bookkeeper’s rod.'],
  ['Falls Climber', 6, 6, 2, 1650, 'Holds in white water.'],
  ['Deepwater Pole', 8, 5, 3, 2600, 'Reaches the Deep Ledger.'],
  ['Widowmaker', 7, 8, 3, 3900, 'Soft hands, hard fish.'],
  ['Springmother Glass', 8, 8, 4, 5800, 'You feel the nibble think.'],
  ['The Last Cast', 10, 10, 5, 9500, 'Legends lean closer.'],
];

export const RODS = ROD_ROWS.map(([name, power, control, luck, price, blurb], id) =>
  ({ id, name, power, control, luck, price, blurb }));

// 6 lure families × 5 finishes = 30 lures. Each family has a favourite
// light and a temper: flash draws predators, patience draws the shy.
const LURE_FAMILIES = [
  { family: 'Spoon',    light: 'day',   flash: 3, patience: 0, note: 'flash for pike & bass' },
  { family: 'Jig',      light: 'dawn',  flash: 1, patience: 2, note: 'hops the rock shelf' },
  { family: 'Fly',      light: 'dusk',  flash: 0, patience: 3, note: 'trout rise to it' },
  { family: 'Crankbait', light: 'day',  flash: 2, patience: 1, note: 'loud in open water' },
  { family: 'Glow Worm', light: 'night', flash: 1, patience: 3, note: 'catfish & eels approve' },
  { family: 'Ledger Lure', light: 'any', flash: 2, patience: 2, note: 'the lake reads it twice' },
];
const LURE_FINISHES = ['Copper', 'Silver', 'Ember', 'Bone', 'Midnight'];

export const LURES = [];
for (const fam of LURE_FAMILIES) {
  LURE_FINISHES.forEach((finish, tier) => {
    LURES.push({
      id: LURES.length,
      name: `${finish} ${fam.family}`,
      family: fam.family, light: fam.light, note: fam.note,
      flash: fam.flash + (tier === 2 ? 1 : 0),
      patience: fam.patience + (tier === 4 ? 1 : 0),
      luck: tier, // finer finishes bend rarity a little more
      price: 60 + tier * 140 + fam.flash * 35,
    });
  });
}

// 8 standing upgrades; each is a rule the ledger can point at.
export const UPGRADES = [
  { id: 'line',    name: 'Braided Line',   price: 700,  effect: 'Tension limit +25 — big fish forgive more.' },
  { id: 'reel',    name: 'Ledger Reel',    price: 1100, effect: 'Reel 30% faster while tension is safe.' },
  { id: 'lantern', name: 'Dock Lantern',   price: 850,  effect: 'Night bites read clearly; window +40%.' },
  { id: 'creel',   name: 'Deep Creel',     price: 600,  effect: 'Day’s catch sells for +15%.' },
  { id: 'boat',    name: 'Rowboat “Margin”', price: 2400, effect: 'Deep & open spots bite 25% sooner.' },
  { id: 'boots',   name: 'Quiet Boots',    price: 950,  effect: 'Casts add half the pressure. Sneaky.' },
  { id: 'net',     name: 'Landing Net',    price: 1300, effect: 'Fish under 2 kg never slip at the dock.' },
  { id: 'journal', name: 'Waterproof Journal', price: 500, effect: 'Log shows each spot’s best hour.' },
];

export const GEAR_COUNT = RODS.length + LURES.length + UPGRADES.length; // 47

// The full loadout the fight and bite tables read, folded from owned gear.
export function loadout(state) {
  const rod = RODS[state.rodId];
  const lure = LURES[state.lureId];
  const has = (id) => state.upgrades.includes(id);
  return {
    rod, lure,
    power: rod.power,
    control: rod.control,
    luck: rod.luck + lure.luck,
    tensionLimit: 100 + (has('line') ? 25 : 0),
    reelSpeed: has('reel') ? 1.3 : 1,
    biteWindow: 1 + rod.control * 0.06 + (has('lantern') ? 0.4 : 0),
    sellBonus: has('creel') ? 1.15 : 1,
    quietCasts: has('boots'),
    hasBoat: has('boat'),
    hasNet: has('net'),
  };
}
