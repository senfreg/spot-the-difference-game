// Level 1 scene: a lantern market at dusk. `alt` paints the changed
// right-hand picture; each `if (alt)` below is one of the 7 differences.
import { skyGradient, circle, ellipse, roundRect, poly, line, starField, glow, lantern, seeded } from './draw-common.js';

export function drawMarket(ctx, alt) {
  skyGradient(ctx, [[0, '#2b2350'], [0.45, '#6b3a6e'], [0.78, '#c65d4e'], [1, '#e88a52']]);
  starField(ctx, 41, 70, 190);

  // Difference 1: crescent moon (left) vs full moon (right).
  glow(ctx, 502, 66, 74, 'rgba(255,230,170,0.35)');
  circle(ctx, 502, 66, 31, '#ffe9b8');
  if (!alt) circle(ctx, 518, 56, 27, '#3a2a5c');
  circle(ctx, 490, 58, 5, 'rgba(220,190,140,0.7)');
  circle(ctx, 510, 80, 4, 'rgba(220,190,140,0.6)');

  // Rooftop skyline with lit windows.
  const buildings = [
    [0, 196, 118, '#3c2b57'], [108, 162, 104, '#46335f'], [202, 206, 96, '#372850'],
    [288, 172, 112, '#41305e'], [392, 200, 92, '#372850'], [474, 158, 126, '#46335f'],
  ];
  const rnd = seeded(7);
  for (const [bx, top, bw, color] of buildings) {
    ctx.fillStyle = color;
    ctx.fillRect(bx, top, bw, 404 - top);
    poly(ctx, [[bx - 4, top], [bx + bw + 4, top], [bx + bw / 2, top - 30]], '#2c1f45');
    ctx.fillStyle = '#2c1f45';
    ctx.fillRect(bx + bw * 0.68, top - 34, 13, 30); // chimney
    for (let wy = top + 24; wy < 372; wy += 42) {
      for (let wx = bx + 14; wx < bx + bw - 18; wx += 32) {
        const lit = rnd() > 0.42;
        // Difference 3: this window is lit on the left, dark on the right.
        const isDiffWindow = bx === 108 && wy === top + 24 && wx === bx + 14;
        const on = isDiffWindow ? !alt : lit;
        roundRect(ctx, wx, wy, 17, 24, 3, on ? '#ffd98a' : '#241a3d');
        if (on) line(ctx, wx + 8.5, wy, wx + 8.5, wy + 24, 'rgba(150,100,40,0.55)', 1.6);
      }
    }
  }

  // Street with cobble sheen.
  ctx.fillStyle = '#4a3358';
  ctx.fillRect(0, 404, 600, 96);
  ctx.fillStyle = '#5a4066';
  ctx.fillRect(0, 404, 600, 8);
  const cobble = seeded(99);
  for (let i = 0; i < 90; i++) {
    ellipse(ctx, cobble() * 600, 418 + cobble() * 74, 9 + cobble() * 12, 3.4, 'rgba(255,205,160,0.10)');
  }

  // Two swags of string lanterns.
  lanternString(ctx, -10, 96, 300, 168, 610, 92, alt);
  lanternString(ctx, -10, 196, 300, 252, 610, 190, null);

  // Hanging shop sign. Difference 4: star (left) vs heart (right).
  line(ctx, 330, 236, 330, 252, '#1e1533', 3);
  roundRect(ctx, 296, 252, 68, 54, 9, '#7a3b2e');
  roundRect(ctx, 301, 257, 58, 44, 6, '#96604a');
  if (alt) drawHeart(ctx, 330, 280, 15, '#ffd98a');
  else drawStar(ctx, 330, 279, 16, '#ffd98a');

  drawStall(ctx, 34, alt, true);
  drawStall(ctx, 386, alt, false);

  // Crates between the stalls, with the market cat on top.
  drawCrate(ctx, 238, 442, '#8a5a34');
  drawCrate(ctx, 302, 452, '#75502e');
  drawCat(ctx, 272, 442, alt);

  // Potted plants and a leaning bicycle wheel for street clutter.
  for (const px of [214, 368]) {
    poly(ctx, [[px - 13, 486], [px + 13, 486], [px + 9, 462], [px - 9, 462]], '#a8503c');
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.42;
      line(ctx, px, 464, px + Math.cos(a) * 26, 464 + Math.sin(a) * 26, '#3f7d4e', 4);
      circle(ctx, px + Math.cos(a) * 28, 464 + Math.sin(a) * 28, 5, '#4c945e');
    }
  }
  ctx.strokeStyle = '#221838';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(356, 468, 21, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 356, 468, 338, 436, '#221838', 4);
  line(ctx, 338, 436, 366, 440, '#221838', 4);
}

function lanternString(ctx, x1, y1, cx, cy, x2, y2, altOrNull) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = 'rgba(24,16,44,0.85)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const palette = [
    ['#e84f3d', '#a82e20'], ['#ffb84d', '#c47a1e'], ['#ff7a9e', '#c44a6e'],
    ['#4dd8c2', '#238a76'], ['#e84f3d', '#a82e20'], ['#ffb84d', '#c47a1e'], ['#ff7a9e', '#c44a6e'],
  ];
  for (let i = 0; i < 7; i++) {
    const t = 0.08 + i * 0.14;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    let [body, rib] = palette[i];
    // Difference 2: the second lantern on the top string changes colour.
    if (altOrNull !== null && i === 1 && altOrNull) [body, rib] = ['#3d9be8', '#1e5f96'];
    line(ctx, x, y, x, y + 9, '#1e1533', 2);
    lantern(ctx, x, y + 27, 17, body, rib);
  }
}

function drawStall(ctx, x, alt, isLeft) {
  const w = 180;
  // Posts and counter.
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(x + 8, 330, 9, 132);
  ctx.fillRect(x + w - 17, 330, 9, 132);
  roundRect(ctx, x, 414, w, 52, 5, '#7a4f2c');
  roundRect(ctx, x, 414, w, 13, 5, '#96683e');
  for (let i = 1; i < 5; i++) line(ctx, x + i * 36, 430, x + i * 36, 462, 'rgba(60,36,16,0.5)', 2);

  // Striped awning. Difference 5: left stall awning is coral (left picture)
  // and violet (right picture).
  const stripeA = isLeft && alt ? '#7a4fd0' : '#e85d4d';
  const stripeB = '#fff1d6';
  for (let i = 0; i < 8; i++) {
    const sx = x - 8 + i * ((w + 16) / 8);
    poly(ctx, [[sx, 336], [sx + (w + 16) / 8, 336], [sx + (w + 16) / 8 - 7, 292], [sx + 7, 292]],
      i % 2 ? stripeB : stripeA);
    ellipse(ctx, sx + (w + 16) / 16, 338, (w + 16) / 16, 7, i % 2 ? stripeB : stripeA);
  }
  line(ctx, x - 8, 292, x + w + 8, 292, '#4a2f1a', 5);

  // Goods: jars, bread and fruit piles under the awning.
  const jarColors = ['#d94f6e', '#f2a541', '#5da85f', '#7a6fd0'];
  jarColors.forEach((c, i) => {
    const jx = x + 22 + i * 30;
    roundRect(ctx, jx, 382, 21, 32, 6, c);
    roundRect(ctx, jx + 3, 375, 15, 9, 3, '#5d3d24');
    ellipse(ctx, jx + 7, 394, 4, 9, 'rgba(255,255,255,0.35)');
  });
  for (let i = 0; i < 3; i++) ellipse(ctx, x + 146, 404 - i * 11, 24, 9, '#e0a458', -0.15);
  // Fruit pile on the counter.
  const fruit = isLeft ? '#ff8a3d' : '#d94f6e';
  for (const [fx, fy] of [[0, 0], [17, 0], [34, 0], [8, -14], [25, -14], [17, -27]]) {
    circle(ctx, x + 24 + fx, 406 + fy, 10, fruit);
    circle(ctx, x + 20 + fx, 402 + fy, 3, 'rgba(255,255,255,0.45)');
  }

  if (!isLeft) {
    // Difference 7: three pumpkins beside the right stall, two on the right.
    drawPumpkin(ctx, x + 128, 458, 21);
    drawPumpkin(ctx, x + 166, 464, 17);
    if (!alt) drawPumpkin(ctx, x + 146, 432, 15);
  } else {
    drawCrate(ctx, x + 118, 452, '#8a5a34');
    for (const [fx, fy] of [[0, 0], [18, -3], [9, -15]]) circle(ctx, x + 134 + fx, 448 + fy, 9, '#a8d94f');
  }
}

function drawCrate(ctx, x, y, color) {
  roundRect(ctx, x, y, 58, 42, 3, color);
  line(ctx, x, y + 14, x + 58, y + 14, 'rgba(50,30,12,0.55)', 2.5);
  line(ctx, x, y + 28, x + 58, y + 28, 'rgba(50,30,12,0.55)', 2.5);
  line(ctx, x + 4, y + 3, x + 54, y + 39, 'rgba(50,30,12,0.35)', 2.5);
}

function drawPumpkin(ctx, x, y, r) {
  ellipse(ctx, x, y, r, r * 0.82, '#e8762d');
  ctx.strokeStyle = 'rgba(150,70,15,0.6)';
  ctx.lineWidth = 2;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 2, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  roundRect(ctx, x - 3, y - r * 0.98, 7, 10, 3, '#4c7d3a');
}

function drawCat(ctx, x, baseY, alt) {
  // Sitting cat silhouette; difference 6 is its scarf colour.
  ellipse(ctx, x, baseY - 17, 19, 21, '#2e2440');
  circle(ctx, x, baseY - 46, 14.5, '#2e2440');
  poly(ctx, [[x - 13, baseY - 54], [x - 4, baseY - 56], [x - 11, baseY - 68]], '#2e2440');
  poly(ctx, [[x + 13, baseY - 54], [x + 4, baseY - 56], [x + 11, baseY - 68]], '#2e2440');
  poly(ctx, [[x - 10.5, baseY - 56], [x - 6, baseY - 57], [x - 9.5, baseY - 63]], '#ff9eb5');
  poly(ctx, [[x + 10.5, baseY - 56], [x + 6, baseY - 57], [x + 9.5, baseY - 63]], '#ff9eb5');
  circle(ctx, x - 5.5, baseY - 47, 2.3, '#ffd98a');
  circle(ctx, x + 5.5, baseY - 47, 2.3, '#ffd98a');
  // Tail curled around the crate.
  ctx.beginPath();
  ctx.arc(x + 20, baseY - 8, 13, -0.4, Math.PI * 0.95);
  ctx.strokeStyle = '#2e2440';
  ctx.lineWidth = 7;
  ctx.stroke();
  // Scarf: teal on the left picture, yellow on the right.
  const scarf = alt ? '#ffd23d' : '#2ec4b6';
  roundRect(ctx, x - 14, baseY - 36, 28, 9, 4.5, scarf);
  roundRect(ctx, x + 6, baseY - 30, 9, 20, 4, scarf);
  line(ctx, x + 8, baseY - 13, x + 13, baseY - 13, 'rgba(0,0,0,0.25)', 2);
}

function drawStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawHeart(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.95);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.25, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.25, x + r * 1.5, y - r * 0.1, x, y + r * 0.95);
  ctx.fillStyle = fill;
  ctx.fill();
}
