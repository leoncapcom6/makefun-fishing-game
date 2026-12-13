// scene.js — the lake itself: sky, water, dock, angler, line, fish.
// The interface stays out of the water (criterion 4): this file paints
// only the world; panels.js owns every number and label.

import { lightOf } from './lake-state.js';
import { SPOTS } from './spots.js';
import { drawFish } from './fish-art.js';

export const W = 1280, H = 720, HORIZON = 308;

const SKIES = {
  dawn:  { top: '#2e4470', mid: '#c96f4a', low: '#f2b06e', water: '#274b5e', glow: '#ffd9a0', sun: 0.16 },
  day:   { top: '#3f7fb8', mid: '#8fc3dd', low: '#dcefe9', water: '#2c6373', glow: '#fff3cf', sun: 0.62 },
  dusk:  { top: '#232a52', mid: '#8a4460', low: '#e8834f', water: '#1f3d55', glow: '#ffb36b', sun: 0.1 },
  night: { top: '#0a1026', mid: '#16224a', low: '#2a3a63', water: '#12283e', glow: '#dfe9ff', sun: 0.78 },
};

function sky(ctx, light, t) {
  const s = SKIES[light];
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON);
  g.addColorStop(0, s.top); g.addColorStop(0.62, s.mid); g.addColorStop(1, s.low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON);
  if (light === 'night') {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W, y = (i * 97) % 240;
      ctx.globalAlpha = 0.35 + ((i * 31) % 60) / 100;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon, low and large — the mood carrier.
  const sx = W * 0.72, sy = HORIZON - 40 - s.sun * 150;
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 190);
  halo.addColorStop(0, s.glow); halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = 0.55; ctx.fillStyle = halo;
  ctx.fillRect(sx - 200, sy - 200, 400, 400); ctx.globalAlpha = 1;
  ctx.fillStyle = light === 'night' ? '#e8eefc' : '#ffe3ae';
  ctx.beginPath(); ctx.arc(sx, sy, light === 'night' ? 30 : 42, 0, 7); ctx.fill();
  if (light === 'night') {
    ctx.fillStyle = s.top;
    ctx.beginPath(); ctx.arc(sx + 14, sy - 8, 26, 0, 7); ctx.fill();
  }
  return s;
}

// Layered backdrop: two mountain ridges and lit cloud banks behind the
// treeline, birds heading home — depth the flat sky never had.
function backdrop(ctx, light, t) {
  const ridge = (base, amp, seed, color) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, HORIZON);
    for (let x = 0; x <= W; x += 64) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp
        - ((x * 29 + seed * 7) % 37);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, HORIZON); ctx.closePath(); ctx.fill();
  };
  if (light !== 'night') {
    ridge(HORIZON - 96, 74, 3, 'rgba(74,64,104,.55)');
    ridge(HORIZON - 52, 52, 11, 'rgba(52,58,88,.72)');
  } else {
    ridge(HORIZON - 96, 74, 3, 'rgba(24,34,62,.8)');
    ridge(HORIZON - 52, 52, 11, 'rgba(16,26,48,.9)');
  }
  // Cloud banks catching the low light, undersides in shadow.
  const cloud = (cx, cy, s, lit) => {
    ctx.fillStyle = lit;
    for (const [dx, dy, r] of [[-70, 6, 34], [-30, -8, 44], [22, -12, 50], [70, 2, 36], [0, 8, 46]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, r * 1.7 * s, r * 0.52 * s, 0, 0, 7);
      ctx.fill();
    }
  };
  const drift = Math.sin(t * 0.05) * 12;
  if (light === 'dusk' || light === 'dawn') {
    cloud(300 + drift, 118, 1, 'rgba(122,66,88,.75)');
    cloud(310 + drift, 106, 0.92, 'rgba(240,150,105,.5)');
    cloud(1010 - drift, 84, 0.8, 'rgba(110,62,92,.7)');
    cloud(1018 - drift, 74, 0.72, 'rgba(245,170,115,.45)');
    cloud(660 + drift * 0.5, 58, 0.62, 'rgba(96,58,96,.6)');
  } else if (light === 'day') {
    cloud(300 + drift, 110, 1, 'rgba(255,255,255,.85)');
    cloud(1000 - drift, 80, 0.8, 'rgba(255,255,255,.75)');
  }
  // Birds: two-stroke wings crossing the light.
  if (light !== 'night') {
    ctx.strokeStyle = 'rgba(26,30,48,.8)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const bx = 470 + i * 58 + Math.sin(t * 0.4 + i) * 6;
      const by = 128 - (i % 3) * 26 + Math.cos(t * 1.6 + i * 2) * 4;
      const flap = Math.sin(t * 7 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by - flap);
      ctx.quadraticCurveTo(bx - 4, by + 3, bx, by);
      ctx.quadraticCurveTo(bx + 4, by + 3, bx + 13, by - flap);
      ctx.stroke();
    }
  }
}

function treeline(ctx, light) {
  ctx.fillStyle = light === 'day' ? '#2f5d4c' : '#16283a';
  ctx.beginPath(); ctx.moveTo(0, HORIZON);
  for (let x = 0; x <= W; x += 32) {
    const hgt = 26 + ((x * 37) % 44);
    ctx.lineTo(x + 10, HORIZON - hgt);
    ctx.lineTo(x + 20, HORIZON - hgt * 0.45);
    ctx.lineTo(x + 32, HORIZON - 8 - ((x * 13) % 18));
  }
  ctx.lineTo(W, HORIZON); ctx.closePath(); ctx.fill();
  // Far shore reeds.
  ctx.strokeStyle = 'rgba(20,40,38,.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const x = (i * 89) % W;
    ctx.beginPath(); ctx.moveTo(x, HORIZON + 6);
    ctx.quadraticCurveTo(x + 4, HORIZON - 16, x + 9, HORIZON - 26 - (i % 5) * 4);
    ctx.stroke();
  }
}

function water(ctx, s, light, t) {
  const g = ctx.createLinearGradient(0, HORIZON, 0, H);
  g.addColorStop(0, s.low); g.addColorStop(0.12, s.water); g.addColorStop(1, '#0d2233');
  ctx.fillStyle = g; ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // Sun path: broken light streaks under the sun/moon.
  ctx.fillStyle = s.glow;
  for (let i = 0; i < 60; i++) {
    const y = HORIZON + 8 + i * 6.4;
    const spread = 26 + i * 3.4;
    const x = W * 0.72 + Math.sin(i * 2.7 + t * 0.7) * spread * 0.5;
    ctx.globalAlpha = Math.max(0, 0.62 - i * 0.009);
    ctx.fillRect(x - spread / 2, y, spread, 3.2);
  }
  ctx.globalAlpha = 1;
  // Ambient ripple lines.
  ctx.strokeStyle = 'rgba(220,240,245,.16)'; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = HORIZON + 26 + ((i * 61) % 360);
    const x = (i * 211 + Math.sin(t * 0.5 + i) * 14) % W;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 44 + (i % 4) * 16, y); ctx.stroke();
  }
  if (light === 'night') { // lantern glow on the dock side
    const g2 = ctx.createRadialGradient(180, 470, 6, 180, 470, 240);
    g2.addColorStop(0, 'rgba(255,190,90,.5)'); g2.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 230, 440, 480);
  }
}

function dockAndAngler(ctx, state, rodTip) {
  // Dock planks jutting from the left bank.
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(0, 486, 330, 16);
  ctx.fillStyle = '#5d4430';
  for (let x = 6; x < 330; x += 42) ctx.fillRect(x, 486, 36, 5);
  ctx.fillStyle = '#38281a';
  ctx.fillRect(52, 486, 14, 130); ctx.fillRect(292, 486, 14, 150);
  ctx.fillStyle = 'rgba(10,25,35,.35)';
  ctx.fillRect(40, 612, 290, 8); // dock shadow on the water
  // Spot sign on the end post.
  ctx.fillStyle = '#2c1f13'; ctx.fillRect(300, 420, 10, 70);
  ctx.fillStyle = '#6e5136'; ctx.fillRect(252, 398, 150, 30);
  ctx.fillStyle = '#f4e6c8'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(SPOTS[state.spotId].name.toUpperCase(), 327, 419);
  // Creel bucket with today's fish tails poking out of the top.
  ctx.fillStyle = '#8fae6d';
  for (const [tx, tilt] of [[116, -0.5], [134, 0.15], [148, 0.6]]) {
    ctx.save(); ctx.translate(tx, 444); ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-9, -24); ctx.quadraticCurveTo(0, -16, 9, -24);
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#7a4a2b';
  ctx.beginPath(); ctx.moveTo(96, 486); ctx.lineTo(106, 440); ctx.lineTo(152, 440); ctx.lineTo(162, 486);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5d3820'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(100, 462); ctx.lineTo(158, 462); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(103, 475); ctx.lineTo(155, 475); ctx.stroke();
  // Hanging lantern on the sign post, lit for the dusk shift.
  const lampGlow = ctx.createRadialGradient(300, 392, 2, 300, 392, 74);
  lampGlow.addColorStop(0, 'rgba(255,196,96,.75)');
  lampGlow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lampGlow; ctx.fillRect(222, 314, 156, 156);
  ctx.strokeStyle = '#2c1f13'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(305, 402); ctx.lineTo(300, 384); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(291, 384, 18, 22);
  ctx.strokeStyle = '#3a2a16'; ctx.lineWidth = 2.4;
  ctx.strokeRect(291, 384, 18, 22);
  ctx.beginPath(); ctx.moveTo(288, 384); ctx.lineTo(300, 374); ctx.lineTo(312, 384); ctx.stroke();

  // The angler: a still silhouette, hat brim, rod raised.
  const ax = 238, ay = 486;
  ctx.fillStyle = '#141d2b';
  ctx.fillRect(ax - 9, ay - 78, 15, 78);            // legs
  ctx.fillRect(ax + 8, ay - 78, 15, 78);
  ctx.beginPath();                                   // coat
  ctx.moveTo(ax - 20, ay - 74); ctx.lineTo(ax - 14, ay - 138);
  ctx.lineTo(ax + 18, ay - 138); ctx.lineTo(ax + 24, ay - 74);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 2, ay - 152, 15, 0, 7); ctx.fill(); // head
  ctx.fillRect(ax - 22, ay - 166, 50, 7);            // hat brim
  ctx.fillRect(ax - 12, ay - 182, 30, 17);           // hat crown
  ctx.strokeStyle = '#141d2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 12, ay - 128); ctx.lineTo(ax + 52, ay - 104); ctx.stroke(); // arm
  // Rod: a bent arc from hands to tip; bend grows with tension.
  const hand = { x: ax + 52, y: ay - 104 };
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(hand.x, hand.y);
  ctx.quadraticCurveTo(hand.x + 150, hand.y - 130, rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath(); ctx.arc(hand.x + 6, hand.y + 8, 9, 0, 7); ctx.fill(); // reel
  return hand;
}

function splash(ctx, x, y, scale, t) {
  ctx.strokeStyle = 'rgba(230,248,255,.85)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const r = (18 + i * 20) * scale * (1 + Math.sin(t * 5 + i) * 0.08);
    ctx.globalAlpha = 0.85 - i * 0.25;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.42, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(240,252,255,.9)';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI - Math.PI;
    const d = (20 + (i % 7) * 11) * scale;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d * 1.35, y + Math.sin(a) * d * 0.8 - 6 * scale,
      (1.1 + (i % 3) * 0.7) * scale, 0, 7);
    ctx.fill();
  }
}

// Where the fish/bobber sits on screen for a cast distance 0..1.
export function waterPoint(distance) {
  return { x: 430 + distance * 640, y: 560 - distance * 150 };
}

export function drawScene(ctx, state, cast, fight, t) {
  const light = lightOf(state.clockMin);
  const s = sky(ctx, light, t);
  backdrop(ctx, light, t);
  treeline(ctx, light);
  water(ctx, s, light, t);

  const bend = fight ? fight.tension / fight.limit : 0;
  const rodTip = { x: 560 + bend * 60, y: 196 + bend * 84 };
  dockAndAngler(ctx, state, rodTip);

  // Foreground reeds framing the shot.
  ctx.strokeStyle = 'rgba(16,34,30,.92)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = 8 + i * 13, hgt = 90 + (i % 5) * 26;
    ctx.beginPath(); ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + 8, H - hgt * 0.6, x + 20 + Math.sin(t + i) * 4, H - hgt);
    ctx.stroke();
  }
  for (let i = 0; i < 10; i++) {
    const x = W - 10 - i * 15, hgt = 70 + (i % 4) * 24;
    ctx.beginPath(); ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x - 8, H - hgt * 0.6, x - 18, H - hgt);
    ctx.stroke();
  }

  // Lily pads with two blooms anchoring the foreground corners.
  const pad = (x, y, r, bloom) => {
    ctx.fillStyle = 'rgba(38,84,58,.92)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.5, 5.9);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,200,150,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0.7, 5.6); ctx.stroke();
    if (bloom) {
      ctx.fillStyle = '#f2a7c3';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 9, y - 6 + Math.sin(a) * 4, 9, 5, a, 0, 7);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath(); ctx.arc(x, y - 6, 5, 0, 7); ctx.fill();
    }
  };
  pad(150, 668, 52, true); pad(248, 692, 38, false); pad(84, 700, 34, false);
  pad(1128, 676, 48, true); pad(1036, 698, 34, false); pad(1206, 700, 36, false);

  // The line, the bobber, the fish — criterion 1 lives here.
  let target = null;
  if (fight) {
    const p = waterPoint(0.25 + fight.distance * 0.62);
    const leapArc = Math.sin(Math.min(1, fight.leap) * Math.PI);
    const fx = p.x, fy = p.y - leapArc * 150;
    target = { x: fx - 60, y: fy - 10 }; // hook at the mouth
    // The fish's shadow on the water sells the height of the leap.
    ctx.fillStyle = 'rgba(6,18,28,.4)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 14, 120 + fight.kg * 7, 17, 0, 0, 7);
    ctx.fill();
    splash(ctx, p.x, p.y + 6, 1 + fight.kg / 9, t);
    const size = 150 + Math.min(190, fight.kg * 16);
    const flash = fight.surgeFor > 0 ? 0.2 + Math.sin(t * 26) * 0.12 : 0;
    drawFish(ctx, fight.species, fx, fy, size, -0.5 + leapArc * 0.35, true, flash);
    // Weight tag riding the fish: the catch lands with a weight you can see.
    ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8,16,26,.72)';
    const label = `${fight.species.name} · ${fight.kg.toFixed(1)} kg`;
    const w = ctx.measureText(label).width + 30;
    ctx.beginPath(); ctx.roundRect(fx - w / 2, fy - size * 0.42 - 52, w, 42, 10); ctx.fill();
    ctx.fillStyle = fight.species.rarity === 3 ? '#ffb347' : '#f4ecd8';
    ctx.fillText(label, fx, fy - size * 0.42 - 22);
  } else if (cast && (cast.phase === 'waiting' || cast.phase === 'bite')) {
    const p = waterPoint(cast.distance);
    target = { x: p.x, y: p.y - cast.bobberDip * 10 };
    ctx.strokeStyle = 'rgba(230,248,255,.5)'; ctx.lineWidth = 2;
    const ringR = cast.phase === 'bite' ? 26 + cast.ring * 90 : 16 + Math.sin(t * 3) * 4;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, ringR * 1.5, ringR * 0.42, 0, 0, 7); ctx.stroke();
    if (cast.phase === 'bite') splash(ctx, p.x, p.y, 0.55, t);
    // Bobber: red over white, dipped by the fish.
    ctx.fillStyle = '#d63a2e';
    ctx.beginPath(); ctx.arc(p.x, p.y - cast.bobberDip * 10, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f6f2e6';
    ctx.beginPath(); ctx.arc(p.x, p.y - cast.bobberDip * 10, 11, 0, Math.PI); ctx.fill();
    if (cast.phase === 'bite') {
      ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd34d';
      ctx.strokeStyle = 'rgba(60,30,0,.8)'; ctx.lineWidth = 6;
      ctx.strokeText('!', p.x, p.y - 44); ctx.fillText('!', p.x, p.y - 44);
    }
  }
  if (target) {
    const shakeX = fight && fight.surgeFor > 0 ? Math.sin(t * 60) * 5 : 0;
    ctx.strokeStyle = 'rgba(245,250,255,.92)';
    ctx.lineWidth = fight ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y);
    const sag = fight ? 6 : 46;
    ctx.quadraticCurveTo((rodTip.x + target.x) / 2 + shakeX,
      (rodTip.y + target.y) / 2 + sag, target.x, target.y);
    ctx.stroke();
  }
  return { rodTip, target };
}
