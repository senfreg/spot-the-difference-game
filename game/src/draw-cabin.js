// Level 3 scene: a snowy cabin under the aurora (hardest, 10 differences).
// `alt` paints the changed right-hand picture.
import { skyGradient, circle, ellipse, roundRect, poly, line, starField, glow, pineTree, seeded } from './draw-common.js';

export function drawCabin(ctx, alt) {
  skyGradient(ctx, [[0, '#101c3d'], [0.5, '#1d3358'], [0.8, '#2c4a6e'], [1, '#3a5a7d']]);
  starField(ctx, 123, 130, 300);

  // Aurora ribbons. Difference 1: green-violet (left) vs pink-teal (right).
  drawAurora(ctx, alt ? ['rgba(255,122,190,0.34)', 'rgba(77,216,194,0.26)']
                     : ['rgba(94,234,170,0.36)', 'rgba(150,110,255,0.26)']);
  // Moon.
  glow(ctx, 84, 74, 66, 'rgba(220,235,255,0.35)');
  circle(ctx, 84, 74, 27, '#eef4ff');
  circle(ctx, 76, 66, 5.5, 'rgba(180,200,225,0.8)');
  circle(ctx, 94, 84, 4, 'rgba(180,200,225,0.7)');

  // Mountain range with snow caps.
  poly(ctx, [[-10, 330], [110, 190], [210, 330]], '#33496e');
  poly(ctx, [[130, 330], [300, 160], [450, 330]], '#2b4066');
  poly(ctx, [[380, 330], [500, 205], [610, 330]], '#33496e');
  poly(ctx, [[82, 224], [110, 190], [140, 226], [122, 216], [108, 230], [96, 214]], '#e8f1fc');
  poly(ctx, [[262, 202], [300, 160], [340, 204], [318, 192], [300, 208], [282, 190]], '#e8f1fc');
  poly(ctx, [[472, 234], [500, 205], [530, 236], [512, 226], [498, 238]], '#e8f1fc');

  // Snow field.
  const snow = ctx.createLinearGradient(0, 322, 0, 500);
  snow.addColorStop(0, '#dfeaf8');
  snow.addColorStop(1, '#b9cfe8');
  ctx.fillStyle = snow;
  ctx.beginPath();
  ctx.moveTo(0, 338);
  ctx.quadraticCurveTo(160, 316, 320, 334);
  ctx.quadraticCurveTo(470, 350, 600, 332);
  ctx.lineTo(600, 500);
  ctx.lineTo(0, 500);
  ctx.closePath();
  ctx.fill();
  const sparkle = seeded(55);
  for (let i = 0; i < 70; i++) {
    circle(ctx, sparkle() * 600, 344 + sparkle() * 148, 1.3, 'rgba(255,255,255,0.75)');
  }

  // Frozen pond with skate marks, bottom left.
  ellipse(ctx, 112, 458, 96, 30, '#a8cdea');
  ellipse(ctx, 112, 454, 88, 25, '#c2dff5');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(96, 456, 46, 12, 0.12, 0.3, Math.PI * 1.35); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(132, 462, 34, 9, -0.1, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  // (The rabbit by the pond is drawn last, in front of the snow.)

  // Pine forest edges. Difference 6: baubles on the tall left pine.
  pineTree(ctx, 36, 392, 168, '#1e4638', '#27604a', true);
  pineTree(ctx, 84, 402, 122, '#1e4638', '#2b6a50', true);
  pineTree(ctx, 556, 396, 176, '#1e4638', '#27604a', true);
  pineTree(ctx, 512, 404, 118, '#1e4638', '#2b6a50', true);
  if (!alt) {
    const baubles = [[36, 286, '#e84f6e'], [22, 316, '#ffd23d'], [52, 322, '#4dd8c2'], [34, 348, '#ff8a3d'], [54, 282, '#ffd23d']];
    for (const [bx, by, c] of baubles) {
      circle(ctx, bx, by, 5.5, c);
      circle(ctx, bx - 1.8, by - 1.8, 1.7, 'rgba(255,255,255,0.8)');
    }
    drawTreeStar(ctx, 36, 222, 11, '#ffd23d');
  }

  drawCabinHouse(ctx, alt);
  drawSnowman(ctx, 452, 448, alt);
  drawSled(ctx, 330, 466, alt);
  drawLampPost(ctx, 132, 430, alt);

  // Difference 9: a white rabbit by the pond, gone on the right.
  if (!alt) drawRabbit(ctx, 166, 448);

  // Footprints wandering from the cabin door toward the pond.
  const prints = [[286, 448], [268, 458], [248, 452], [230, 464], [212, 458]];
  for (const [fx, fy] of prints) ellipse(ctx, fx, fy, 6, 3.4, 'rgba(140,170,205,0.65)', 0.5);
}

function drawAurora(ctx, [c1, c2]) {
  for (const [offset, color, width] of [[0, c1, 44], [52, c2, 34]]) {
    ctx.beginPath();
    ctx.moveTo(-20, 118 + offset);
    ctx.bezierCurveTo(150, 40 + offset, 300, 150 + offset, 470, 66 + offset);
    ctx.bezierCurveTo(540, 34 + offset, 590, 60 + offset, 625, 44 + offset);
    ctx.lineTo(625, 44 + offset + width);
    ctx.bezierCurveTo(470, 66 + offset + width, 300, 150 + offset + width, 150, 40 + offset + width);
    ctx.bezierCurveTo(80, 66 + offset + width, 20, 110 + offset + width, -20, 118 + offset + width);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function drawCabinHouse(ctx, alt) {
  const x = 196, w = 196, top = 300, base = 448;
  // Chimney and smoke. Difference 2: three smoke puffs vs two.
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(x + 138, top - 74, 30, 62);
  ctx.fillStyle = '#96604a';
  ctx.fillRect(x + 134, top - 80, 38, 12);
  const puffs = alt ? [[366, 196, 15], [382, 168, 20]] : [[366, 196, 15], [382, 168, 20], [404, 134, 26]];
  for (const [px, py, pr] of puffs) {
    circle(ctx, px, py, pr, 'rgba(235,242,250,0.82)');
    circle(ctx, px - pr * 0.55, py + 4, pr * 0.66, 'rgba(235,242,250,0.7)');
  }

  // Log walls.
  roundRect(ctx, x, top, w, base - top, 6, '#8a5f3d');
  for (let y = top + 16; y < base - 6; y += 17) {
    line(ctx, x + 4, y, x + w - 4, y, 'rgba(84,52,26,0.55)', 2.4);
  }
  for (const cx of [x + 6, x + w - 6]) {
    for (let y = top + 9; y < base - 4; y += 17) circle(ctx, cx, y, 6.5, '#a07450');
  }
  // Stone foundation.
  ctx.fillStyle = '#6b7a8a';
  ctx.fillRect(x - 4, base - 16, w + 8, 18);
  for (let sx = x + 12; sx < x + w; sx += 30) ellipse(ctx, sx, base - 7, 13, 7, '#7d8fa3');

  // Roof with thick snow. Difference 4: icicles along the eave.
  poly(ctx, [[x - 26, top + 8], [x + w + 26, top + 8], [x + w / 2, top - 78]], '#5d3d2a');
  poly(ctx, [[x - 26, top + 8], [x + w + 26, top + 8], [x + w / 2, top - 78], [x + w / 2 - 16, top - 60],
             [x + 30, top - 2], [x - 6, top + 2]], 'rgba(240,248,255,0.92)');
  ellipse(ctx, x + w / 2, top - 72, 34, 11, '#f4faff');
  const icicles = alt ? 4 : 7;
  for (let i = 0; i < icicles; i++) {
    const ix = x - 8 + i * ((w + 16) / 6);
    poly(ctx, [[ix - 4, top + 8], [ix + 4, top + 8], [ix, top + 26 + (i % 3) * 6]], 'rgba(205,232,250,0.95)');
  }

  // Door with wreath. Difference 10: wreath bow is red vs gold.
  roundRect(ctx, x + 78, top + 62, 44, 86, 8, '#4f6e4a');
  line(ctx, x + 100, top + 66, x + 100, top + 144, 'rgba(30,50,28,0.6)', 2.4);
  circle(ctx, x + 114, top + 108, 3.4, '#ffd98a');
  ctx.beginPath();
  ctx.arc(x + 100, top + 88, 15, 0, Math.PI * 2);
  ctx.strokeStyle = '#2b6a3e';
  ctx.lineWidth = 8;
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    circle(ctx, x + 100 + Math.cos(a) * 15, top + 88 + Math.sin(a) * 15, 2.6, '#e84f6e');
  }
  const bow = alt ? '#ffd23d' : '#e84f3d';
  poly(ctx, [[x + 100, top + 103], [x + 86, top + 96], [x + 88, top + 112]], bow);
  poly(ctx, [[x + 100, top + 103], [x + 114, top + 96], [x + 112, top + 112]], bow);
  circle(ctx, x + 100, top + 103, 4, bow);

  // Windows. Difference 3: left window has a cat silhouette on the right.
  drawWindow(ctx, x + 22, top + 48, false);
  drawWindow(ctx, x + 140, top + 48, alt);
  // Attic round window.
  circle(ctx, x + w / 2, top - 34, 17, '#6e4c2e');
  circle(ctx, x + w / 2, top - 34, 13.5, '#ffe1a0');
  line(ctx, x + w / 2 - 13, top - 34, x + w / 2 + 13, top - 34, '#6e4c2e', 2.6);
  line(ctx, x + w / 2, top - 47, x + w / 2, top - 21, '#6e4c2e', 2.6);
  glow(ctx, x + 44, top + 72, 52, 'rgba(255,205,110,0.28)');
  glow(ctx, x + 162, top + 72, 52, 'rgba(255,205,110,0.28)');
}

function drawWindow(ctx, x, y, withCat) {
  roundRect(ctx, x - 4, y - 4, 52, 60, 5, '#6e4c2e');
  roundRect(ctx, x, y, 44, 52, 3, '#ffd98a');
  // Curtains.
  poly(ctx, [[x, y], [x + 15, y], [x + 9, y + 30], [x, y + 38]], '#c4506e');
  poly(ctx, [[x + 44, y], [x + 29, y], [x + 35, y + 30], [x + 44, y + 38]], '#c4506e');
  line(ctx, x + 22, y, x + 22, y + 52, '#6e4c2e', 3);
  line(ctx, x, y + 26, x + 44, y + 26, '#6e4c2e', 3);
  if (withCat) {
    ellipse(ctx, x + 22, y + 43, 10, 9, '#3a2c22');
    circle(ctx, x + 22, y + 31, 7.5, '#3a2c22');
    poly(ctx, [[x + 16, y + 27], [x + 20, y + 26], [x + 16.5, y + 20]], '#3a2c22');
    poly(ctx, [[x + 28, y + 27], [x + 24, y + 26], [x + 27.5, y + 20]], '#3a2c22');
  }
  // Snow on the sill.
  roundRect(ctx, x - 6, y + 54, 56, 8, 4, '#f4faff');
}

function drawSnowman(ctx, x, baseY, alt) {
  ellipse(ctx, x, baseY + 4, 44, 9, 'rgba(140,170,205,0.5)');
  circle(ctx, x, baseY - 30, 34, '#f4faff');
  circle(ctx, x, baseY - 82, 24, '#f8fcff');
  circle(ctx, x, baseY - 120, 17.5, '#ffffff');
  // Twig arms.
  line(ctx, x - 20, baseY - 88, x - 52, baseY - 112, '#6e4c2e', 4);
  line(ctx, x - 44, baseY - 105, x - 56, baseY - 96, '#6e4c2e', 3);
  line(ctx, x + 20, baseY - 88, x + 50, baseY - 104, '#6e4c2e', 4);
  line(ctx, x + 42, baseY - 100, x + 52, baseY - 114, '#6e4c2e', 3);
  // Face: coal eyes, carrot nose, smile.
  circle(ctx, x - 6, baseY - 125, 2.6, '#22304a');
  circle(ctx, x + 6, baseY - 125, 2.6, '#22304a');
  poly(ctx, [[x, baseY - 121], [x + 24, baseY - 116], [x, baseY - 114]], '#f07f2e');
  for (let i = 0; i < 4; i++) {
    const a = 0.35 + i * 0.42;
    circle(ctx, x + Math.cos(a) * 10 - 2, baseY - 116 + Math.sin(a) * 7, 1.7, '#22304a');
  }
  ellipse(ctx, x - 11, baseY - 114, 4.5, 3, 'rgba(255,150,170,0.75)');
  // Difference 5: scarf is red (left) vs purple (right).
  const scarf = alt ? '#8a5fd0' : '#e84f3d';
  roundRect(ctx, x - 17, baseY - 106, 34, 11, 5.5, scarf);
  roundRect(ctx, x + 7, baseY - 98, 11, 30, 5, scarf);
  line(ctx, x + 9, baseY - 72, x + 16, baseY - 72, 'rgba(255,255,255,0.65)', 2.4);
  // Three coal buttons down his front.
  for (let i = 0; i < 3; i++) circle(ctx, x - 4, baseY - 88 + i * 17, 3.4, '#22304a');
  // Bucket hat.
  poly(ctx, [[x - 15, baseY - 134], [x + 15, baseY - 134], [x + 12, baseY - 156], [x - 12, baseY - 156]], '#3d6e8a');
  ellipse(ctx, x, baseY - 133, 19, 4.5, '#2f5a72');
}

function drawSled(ctx, x, y, alt) {
  // Difference 7: sled seat is red (left) vs teal (right).
  const seat = alt ? '#1f9e8f' : '#d94f3d';
  ctx.strokeStyle = '#8a6242';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 16);
  ctx.lineTo(x + 34, y + 16);
  ctx.quadraticCurveTo(x + 52, y + 14, x + 50, y - 2);
  ctx.stroke();
  line(ctx, x - 30, y + 16, x - 26, y - 2, '#8a6242', 4);
  line(ctx, x + 22, y + 16, x + 26, y - 2, '#8a6242', 4);
  for (let i = 0; i < 4; i++) roundRect(ctx, x - 40 + i * 4, y - 8 - i * 1, 84, 6.5, 3, i % 2 ? seat : shadeSeat(seat));
  // Wrapped gift riding on the sled.
  roundRect(ctx, x - 14, y - 38, 34, 28, 3, '#7a5aa8');
  ctx.fillStyle = '#ffd23d';
  ctx.fillRect(x + 0, y - 38, 7, 28);
  ctx.fillRect(x - 14, y - 27, 34, 6);
  ellipse(ctx, x - 3, y - 42, 8, 4.5, '#ffd23d', -0.5);
  ellipse(ctx, x + 10, y - 42, 8, 4.5, '#ffd23d', 0.5);
  line(ctx, x + 44, y + 2, x + 76, y - 12, '#c4506e', 3);
}

function shadeSeat(seat) {
  return seat === '#d94f3d' ? '#b83a2c' : '#17806f';
}

function drawLampPost(ctx, x, baseY, alt) {
  ctx.fillStyle = '#2c3a52';
  ctx.fillRect(x - 3.5, baseY - 92, 7, 92);
  roundRect(ctx, x - 11, baseY - 6, 22, 8, 3, '#2c3a52');
  // Difference 8: lamp glows warm (left) vs cool blue (right).
  glow(ctx, x, baseY - 108, 54, alt ? 'rgba(110,190,255,0.4)' : 'rgba(255,205,110,0.45)');
  roundRect(ctx, x - 13, baseY - 124, 26, 34, 6, '#2c3a52');
  roundRect(ctx, x - 9, baseY - 120, 18, 26, 4, alt ? '#bfe6ff' : '#ffe1a0');
  poly(ctx, [[x - 17, baseY - 122], [x + 17, baseY - 122], [x, baseY - 140]], '#2c3a52');
  ellipse(ctx, x, baseY - 138, 13, 5, '#f4faff');
}

function drawRabbit(ctx, x, y) {
  ellipse(ctx, x, y + 12, 20, 5, 'rgba(140,170,205,0.55)');
  ellipse(ctx, x, y, 17, 13, '#f2f6fc');
  circle(ctx, x + 15, y - 9, 9.5, '#f8fbff');
  ellipse(ctx, x + 11, y - 27, 4, 13, '#f2f6fc', -0.16);
  ellipse(ctx, x + 19, y - 27, 4, 13, '#f2f6fc', 0.14);
  ellipse(ctx, x + 11, y - 27, 1.9, 9, '#ffb5c8', -0.16);
  ellipse(ctx, x + 19, y - 27, 1.9, 9, '#ffb5c8', 0.14);
  circle(ctx, x + 18.5, y - 11, 1.9, '#22304a');
  circle(ctx, x + 24, y - 7, 1.7, '#ff8fab');
  circle(ctx, x - 17, y - 3, 6, '#ffffff');
  ellipse(ctx, x + 8, y + 11, 10, 4, '#e6eef8');
}

function drawTreeStar(ctx, x, y, r, fill) {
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
