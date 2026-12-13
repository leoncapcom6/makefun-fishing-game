// fish-art.js — every species drawn as its own silhouette.
// Archetypes carry the body plan (a pike is a spear, a sunfish is a coin,
// a catfish wears whiskers, an eel is a ribbon); rarity tints the finish,
// and legends carry an ember rim so you know what is on your line.

const BODY = {
  // depth: body height/length · snout: 0 blunt → 1 spear · pattern for flank
  pike:     { depth: 0.20, snout: 1.0, tail: 0.9, pattern: 'spots',  body: '#5d7d4f', belly: '#d8e2c4', fin: '#425c38' },
  muskie:   { depth: 0.22, snout: 0.95, tail: 0.95, pattern: 'bars', body: '#6b7a52', belly: '#e3e6c8', fin: '#4a5638' },
  gar:      { depth: 0.16, snout: 1.0, tail: 0.7, pattern: 'spots',  body: '#707a5e', belly: '#d9dcc2', fin: '#525a44' },
  perch:    { depth: 0.34, snout: 0.4, tail: 0.8, pattern: 'bars',   body: '#c9a83c', belly: '#f2e3ae', fin: '#d96f32' },
  bass:     { depth: 0.36, snout: 0.45, tail: 0.9, pattern: 'stripe', body: '#5f7f4a', belly: '#e6ecc9', fin: '#47603a' },
  sunfish:  { depth: 0.52, snout: 0.15, tail: 0.7, pattern: 'bars',   body: '#4f86a8', belly: '#f4c95d', fin: '#38617e' },
  trout:    { depth: 0.28, snout: 0.6, tail: 0.85, pattern: 'spots', body: '#8a9a7b', belly: '#f0e6d2', fin: '#c46a4a' },
  char:     { depth: 0.30, snout: 0.55, tail: 0.85, pattern: 'spots', body: '#7d8fa3', belly: '#f2b183', fin: '#d96f32' },
  grayling: { depth: 0.30, snout: 0.5, tail: 0.9, pattern: 'stripe', body: '#7f93b8', belly: '#e8ecf4', fin: '#9a6fc0' },
  catfish:  { depth: 0.30, snout: 0.1, tail: 0.8, pattern: 'plain',  body: '#5b6470', belly: '#c9cfd4', fin: '#434b54', whiskers: true },
  burbot:   { depth: 0.26, snout: 0.2, tail: 0.6, pattern: 'spots',  body: '#6e5f43', belly: '#d8c9a3', fin: '#54482f', whiskers: true },
  carp:     { depth: 0.38, snout: 0.2, tail: 0.9, pattern: 'scales', body: '#a8863f', belly: '#ecd9a8', fin: '#8a6c2e' },
  koi:      { depth: 0.36, snout: 0.2, tail: 1.0, pattern: 'patches', body: '#f2ede2', belly: '#ffffff', fin: '#e8e0cc' },
  sturgeon: { depth: 0.24, snout: 0.85, tail: 1.1, pattern: 'plates', body: '#7c8288', belly: '#d5d9dc', fin: '#5d646a' },
  eel:      { depth: 0.13, snout: 0.5, tail: 0.35, pattern: 'plain', body: '#4c5a52', belly: '#b9c4b2', fin: '#39463f' },
  walleye:  { depth: 0.30, snout: 0.6, tail: 0.9, pattern: 'bars',   body: '#8f8548', belly: '#ece5bd', fin: '#6f6636' },
  dace:     { depth: 0.26, snout: 0.45, tail: 0.85, pattern: 'stripe', body: '#b9c4c9', belly: '#f4f7f8', fin: '#93a5ad' },
};

export function archetypeOf(species) {
  return BODY[species.arch] || BODY.bass;
}

// Draw one fish centred at (x, y), `len` px nose-to-tail, rotated by
// `angle`, facing right unless flip. flash 0..1 whitens it (surge telegraph).
export function drawFish(ctx, species, x, y, len, angle = 0, flip = false, flash = 0) {
  const b = archetypeOf(species);
  const h = len * b.depth;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  if (species.rarity === 3) { ctx.shadowColor = 'rgba(255,150,50,.9)'; ctx.shadowBlur = len * 0.08; }

  // Tail: a forked fan behind the peduncle.
  ctx.fillStyle = b.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, 0);
  ctx.lineTo(-len * (0.38 + 0.22 * b.tail), -h * 0.95);
  ctx.quadraticCurveTo(-len * 0.46, 0, -len * (0.38 + 0.22 * b.tail), h * 0.95);
  ctx.closePath(); ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * (species.arch === 'grayling' ? 1.25 : 0.85), len * 0.16, -h * 0.4);
  ctx.closePath(); ctx.fill();

  // Body: nose sharpness follows the archetype's snout.
  const noseX = len * (0.34 + b.snout * 0.16);
  ctx.beginPath();
  ctx.moveTo(noseX, 0);
  ctx.quadraticCurveTo(len * 0.12, -h * 0.62, -len * 0.38, -h * 0.16);
  ctx.quadraticCurveTo(-len * 0.44, 0, -len * 0.38, h * 0.16);
  ctx.quadraticCurveTo(len * 0.1, h * 0.62, noseX, 0);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, b.body); grad.addColorStop(0.72, b.body); grad.addColorStop(1, b.belly);
  ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0;

  // Flank pattern, clipped to the body.
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(20,30,25,.35)';
  if (b.pattern === 'bars') {
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.3 + i * len * 0.14, -h / 2, len * 0.05, h);
  } else if (b.pattern === 'stripe') {
    ctx.fillRect(-len * 0.4, -h * 0.08, len * 0.85, h * 0.16);
  } else if (b.pattern === 'spots' || b.pattern === 'plates') {
    for (let i = 0; i < 14; i++) {
      const px = -len * 0.34 + ((i * 53) % 70) / 100 * len;
      const py = -h * 0.32 + ((i * 29) % 60) / 100 * h;
      ctx.beginPath(); ctx.arc(px, py, len * 0.022, 0, 7); ctx.fill();
    }
  } else if (b.pattern === 'patches') {
    ctx.fillStyle = 'rgba(214,84,44,.85)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(-len * 0.25 + i * len * 0.19, (i % 2 ? -1 : 1) * h * 0.16, len * 0.1, h * 0.3, 0.4, 0, 7);
      ctx.fill();
    }
  } else if (b.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(60,45,15,.35)'; ctx.lineWidth = Math.max(1, len * 0.006);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.3 + i * len * 0.1, -h * 0.25 + r * h * 0.25, len * 0.05, 0.2, 2.9);
      ctx.stroke();
    }
  }
  if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.75})`; ctx.fillRect(-len / 2, -h, len, h * 2); }
  ctx.restore();

  // Pectoral fin + gill curve.
  ctx.fillStyle = b.fin;
  ctx.beginPath();
  ctx.ellipse(len * 0.14, h * 0.22, len * 0.09, h * 0.2, 0.7, 0, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,25,.4)'; ctx.lineWidth = Math.max(1, len * 0.008);
  ctx.beginPath(); ctx.arc(len * 0.2, 0, h * 0.42, -1.1, 1.1); ctx.stroke();

  // Eye.
  ctx.fillStyle = '#10181d';
  ctx.beginPath(); ctx.arc(noseX - len * 0.11, -h * 0.14, Math.max(1.6, len * 0.02), 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath(); ctx.arc(noseX - len * 0.115, -h * 0.17, Math.max(0.7, len * 0.008), 0, 7); ctx.fill();

  // Whiskers for the bottom-dwellers.
  if (b.whiskers) {
    ctx.strokeStyle = b.fin; ctx.lineWidth = Math.max(1.2, len * 0.01);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(noseX - len * 0.03, s * h * 0.1);
      ctx.quadraticCurveTo(noseX + len * 0.12, s * h * 0.34, noseX + len * 0.2, s * h * 0.2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
