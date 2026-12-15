// Level 2 scene: a harbor at golden hour, lighthouse on the rocks.
// `alt` paints the changed right-hand picture (8 differences).
import { skyGradient, circle, ellipse, roundRect, poly, line, cloud, glow, seeded } from './draw-common.js';

export function drawHarbor(ctx, alt) {
  skyGradient(ctx, [[0, '#7ec8e3'], [0.42, '#bfe6ef'], [0.68, '#ffe3b3'], [1, '#ffd9a0']]);

  // Sun and clouds. Difference 1: a small cloud beside the sun vanishes.
  glow(ctx, 104, 84, 92, 'rgba(255,214,120,0.55)');
  circle(ctx, 104, 84, 36, '#ffdf8a');
  circle(ctx, 104, 84, 30, '#ffeeb8');
  cloud(ctx, 268, 66, 0.9, 'rgba(255,255,255,0.92)');
  cloud(ctx, 452, 52, 0.7, 'rgba(255,255,255,0.85)');
  cloud(ctx, 540, 118, 0.62, 'rgba(255,246,230,0.9)');
  if (!alt) cloud(ctx, 178, 118, 0.55, 'rgba(255,255,255,0.95)');

  // Seagulls. Difference 5: the middle gull is missing on the right.
  drawGull(ctx, 306, 128, 15);
  if (!alt) drawGull(ctx, 352, 104, 12);
  drawGull(ctx, 392, 140, 13);
  drawGull(ctx, 150, 176, 11);

  // Distant headland.
  poly(ctx, [[0, 302], [120, 252], [248, 288], [330, 302]], '#6fa8a0');
  poly(ctx, [[0, 302], [86, 268], [190, 302]], '#5d968e');

  // Sea with sun glitter.
  const sea = ctx.createLinearGradient(0, 300, 0, 500);
  sea.addColorStop(0, '#3d9db8');
  sea.addColorStop(1, '#1f6f8f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, 600, 200);
  const rnd = seeded(23);
  for (let i = 0; i < 110; i++) {
    const y = 308 + rnd() * 182;
    const w = 8 + rnd() * 26;
    const x = rnd() * 580;
    line(ctx, x, y, x + w, y, `rgba(255,240,200,${0.12 + rnd() * 0.25})`, 2.2);
  }
  // Sun path on the water.
  for (let i = 0; i < 26; i++) {
    const y = 312 + i * 7.2;
    const w = 16 + (i % 5) * 9;
    line(ctx, 104 - w / 2 + (i % 3 - 1) * 7, y, 104 + w / 2 + (i % 3 - 1) * 7, y, 'rgba(255,214,120,0.5)', 3);
  }

  drawHarborHouses(ctx, alt);
  drawLighthouse(ctx, alt);
  drawSailboat(ctx, 222, 372, 1, alt, true);
  drawSailboat(ctx, 356, 330, 0.62, alt, false);
  drawRowboat(ctx, 128, 452);

  // Difference 6: the striped buoy turns solid orange on the right.
  drawBuoy(ctx, 398, 442, alt);
  drawBuoy(ctx, 64, 392, null);

  // Wooden pier along the bottom with posts, rope and crates.
  ctx.fillStyle = '#8a6242';
  ctx.fillRect(0, 470, 600, 30);
  ctx.fillStyle = '#a07450';
  ctx.fillRect(0, 470, 600, 7);
  for (let x = 8; x < 600; x += 46) line(ctx, x, 478, x, 500, 'rgba(70,45,22,0.55)', 2.4);
  for (const px of [40, 180, 330, 520]) {
    ctx.fillStyle = '#6e4c2e';
    ctx.fillRect(px, 442, 11, 34);
    roundRect(ctx, px - 2, 438, 15, 9, 3, '#845c38');
  }
  // Difference 8: a starfish on the pier boards, gone on the right.
  if (!alt) drawStarfish(ctx, 408, 484, 12, '#ff8a5c');
  drawStarfish(ctx, 248, 486, 10, '#e86a8a');
  // Coiled rope and a bucket.
  ctx.strokeStyle = '#d9b77c';
  ctx.lineWidth = 4;
  for (const r of [15, 10, 5.5]) {
    ctx.beginPath(); ctx.arc(560, 486, r, 0, Math.PI * 2); ctx.stroke();
  }
  poly(ctx, [[292, 470], [318, 470], [313, 494], [297, 494]], '#d94f3d');
  ellipse(ctx, 305, 470, 13, 4, '#a82e20');
}

function drawGull(ctx, x, y, s) {
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - s * 0.55, y, s * 0.58, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.55, y, s * 0.58, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
}

function drawHarborHouses(ctx, alt) {
  const houses = [
    [6, 246, 74, '#f2e3c8', '#c4503e'],
    [76, 262, 62, '#f7d9b0', '#7a5aa8'],
    [134, 252, 68, '#e8f0e2', '#3d8a7a'],
  ];
  houses.forEach(([hx, top, hw, wall, roof], idx) => {
    ctx.fillStyle = wall;
    ctx.fillRect(hx, top, hw, 306 - top);
    poly(ctx, [[hx - 5, top], [hx + hw + 5, top], [hx + hw / 2, top - 30]], roof);
    ctx.fillStyle = '#8a6242';
    ctx.fillRect(hx + hw * 0.66, top - 26, 10, 20);
    for (const wy of [top + 16, top + 40]) {
      if (wy > 292) continue;
      roundRect(ctx, hx + 10, wy, 15, 18, 2, '#ffe1a0');
      roundRect(ctx, hx + hw - 25, wy, 15, 18, 2, '#bfe0ea');
    }
    // Difference 7: middle house door is teal (left) vs red (right).
    const door = idx === 1 ? (alt ? '#d94f3d' : '#1f8a7a') : '#7a4f2c';
    roundRect(ctx, hx + hw / 2 - 10, 278, 20, 28, 8, door);
    circle(ctx, hx + hw / 2 + 5, 293, 2.2, '#ffd98a');
  });
  // Fish-market awning on the first house.
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[2 + i * 14, 262], [16 + i * 14, 262], [13 + i * 14, 246], [5 + i * 14, 246]],
      i % 2 ? '#fff6e3' : '#3d9db8');
  }
}

function drawLighthouse(ctx, alt) {
  // Rocks.
  poly(ctx, [[408, 500], [436, 408], [486, 382], [544, 404], [584, 500]], '#5d6b7a');
  poly(ctx, [[436, 408], [486, 382], [520, 430], [470, 500], [420, 500]], '#4c5a68');
  ellipse(ctx, 452, 452, 30, 12, 'rgba(255,255,255,0.20)', -0.3);
  ellipse(ctx, 540, 470, 34, 12, 'rgba(255,255,255,0.16)', 0.25);
  // Foam where waves meet rock.
  for (const [fx, fy, fw] of [[424, 486, 46], [516, 492, 58], [470, 470, 34]]) {
    ellipse(ctx, fx, fy, fw / 2, 6, 'rgba(255,255,255,0.55)');
  }

  const cx = 492;
  // Tapered tower. Difference 2: bands are red (left) vs blue (right).
  const band = alt ? '#2f6fd0' : '#d94f3d';
  const bands = [[404, 372], [372, 338], [338, 304], [304, 272], [272, 240]];
  bands.forEach(([yBot, yTop], i) => {
    const wBot = 33 - (404 - yBot) * 0.055;
    const wTop = 33 - (404 - yTop) * 0.055;
    poly(ctx, [[cx - wBot, yBot], [cx + wBot, yBot], [cx + wTop, yTop], [cx - wTop, yTop]],
      i % 2 ? '#fff6e8' : band);
  });
  // Door and two windows up the tower.
  roundRect(ctx, cx - 10, 372, 20, 32, 9, '#33566b');
  roundRect(ctx, cx - 7, 318, 14, 18, 6, '#33566b');
  roundRect(ctx, cx - 7, 262, 14, 18, 6, '#ffe1a0');
  // Gallery, lamp room and roof.
  roundRect(ctx, cx - 30, 228, 60, 10, 3, '#33566b');
  for (let i = 0; i < 7; i++) line(ctx, cx - 26 + i * 8.6, 228, cx - 26 + i * 8.6, 214, '#33566b', 2.4);
  roundRect(ctx, cx - 19, 196, 38, 34, 4, '#ffe9a8');
  glow(ctx, cx, 213, 46, 'rgba(255,220,130,0.5)');
  circle(ctx, cx, 213, 10, '#fff3c4');
  line(ctx, cx - 19, 213, cx + 19, 213, '#c47a1e', 2.4);
  poly(ctx, [[cx - 27, 198], [cx + 27, 198], [cx, 164]], '#33566b');
  // Difference 3: pennant on the roof is orange (left) vs green (right).
  line(ctx, cx, 164, cx, 138, '#33566b', 3);
  poly(ctx, [[cx, 138], [cx + 30, 146], [cx, 154]], alt ? '#3fae5a' : '#ff8a3d');
  circle(ctx, cx, 136, 4, '#ffd98a');
}

function drawSailboat(ctx, x, waterY, s, alt, isMain) {
  // Hull.
  poly(ctx, [[x - 52 * s, waterY], [x + 54 * s, waterY], [x + 38 * s, waterY + 24 * s], [x - 36 * s, waterY + 24 * s]],
    isMain ? '#a8402f' : '#2f6f8f');
  ctx.fillStyle = '#fff1d6';
  ctx.fillRect(x - 52 * s, waterY - 5 * s, 106 * s, 6 * s);
  ellipse(ctx, x, waterY + 30 * s, 58 * s, 6 * s, 'rgba(255,255,255,0.35)');
  // Mast and rigging.
  line(ctx, x, waterY - 4 * s, x, waterY - 118 * s, '#5d3d24', 4 * s);
  line(ctx, x, waterY - 116 * s, x + 50 * s, waterY - 2 * s, 'rgba(60,50,40,0.6)', 1.6);
  line(ctx, x, waterY - 116 * s, x - 48 * s, waterY - 2 * s, 'rgba(60,50,40,0.6)', 1.6);
  // Difference 4: main sail is plain cream (left) vs coral-striped (right).
  poly(ctx, [[x + 4 * s, waterY - 112 * s], [x + 4 * s, waterY - 10 * s], [x + 46 * s, waterY - 10 * s]], '#fff6e3');
  if (isMain && alt) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 4 * s, waterY - 112 * s);
    ctx.lineTo(x + 4 * s, waterY - 10 * s);
    ctx.lineTo(x + 46 * s, waterY - 10 * s);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#ff7a5c';
    for (let i = 0; i < 4; i++) ctx.fillRect(x, waterY - 104 * s + i * 26 * s, 52 * s, 12 * s);
    ctx.restore();
  }
  // Jib sail.
  poly(ctx, [[x - 4 * s, waterY - 104 * s], [x - 4 * s, waterY - 10 * s], [x - 42 * s, waterY - 10 * s]],
    isMain ? '#ffd9a0' : '#fff6e3');
  // Sailor silhouette on the main boat.
  if (isMain) {
    circle(ctx, x - 22 * s, waterY - 22 * s, 8 * s, '#33566b');
    poly(ctx, [[x - 31 * s, waterY - 14 * s], [x - 13 * s, waterY - 14 * s], [x - 16 * s, waterY - 2 * s], [x - 28 * s, waterY - 2 * s]], '#e8b13d');
    ellipse(ctx, x - 22 * s, waterY - 29 * s, 11 * s, 3.6 * s, '#d94f3d');
  }
}

function drawRowboat(ctx, x, y) {
  poly(ctx, [[x - 44, y], [x + 46, y], [x + 32, y + 20], [x - 30, y + 20]], '#3d8a7a');
  ctx.fillStyle = '#fff1d6';
  ctx.fillRect(x - 44, y - 5, 90, 6);
  ellipse(ctx, x, y + 26, 50, 5, 'rgba(255,255,255,0.35)');
  line(ctx, x + 8, y - 4, x + 52, y - 26, '#8a6242', 4);
  ellipse(ctx, x + 56, y - 28, 10, 4.5, '#a07450', -0.5);
  roundRect(ctx, x - 26, y - 16, 30, 13, 3, '#c47a3d');
  for (let i = 0; i < 3; i++) circle(ctx, x - 18 + i * 11, y - 18, 5.5, '#f2a541');
}

function drawBuoy(ctx, x, y, altOrNull) {
  ellipse(ctx, x, y + 16, 26, 5, 'rgba(255,255,255,0.4)');
  if (altOrNull) {
    poly(ctx, [[x - 15, y + 14], [x + 15, y + 14], [x + 8, y - 18], [x - 8, y - 18]], '#ff8a3d');
  } else {
    poly(ctx, [[x - 15, y + 14], [x, y + 14], [x, y - 18], [x - 8, y - 18]], '#d94f3d');
    poly(ctx, [[x, y + 14], [x + 15, y + 14], [x + 8, y - 18], [x, y - 18]], '#fff6e3');
  }
  circle(ctx, x, y - 24, 6, '#ffd23d');
  line(ctx, x, y - 18, x, y - 19, '#33566b', 3);
}

function drawStarfish(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.48 : r;
    const a = -Math.PI / 2 + i * Math.PI / 5 + 0.3;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  circle(ctx, x, y, r * 0.22, 'rgba(255,255,255,0.55)');
}
