// Shared canvas helpers for the three illustrated scenes.
// Every scene is drawn in a 600x500 "picture" coordinate space; the renderer
// translates the context to each panel, so scene code never knows which side
// of the screen it is painting. `alt` is true for the right-hand picture,
// where each difference swaps in its changed version.

export const PICTURE_W = 600;
export const PICTURE_H = 500;

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PICTURE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PICTURE_W, PICTURE_H);
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Deterministic pseudo-random from a seed, so both pictures (and every
// redraw) place stars, snow and sparkles in exactly the same spots.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function starField(ctx, seed, count, maxY, color = 'rgba(255,244,214,0.9)') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * PICTURE_W;
    const y = rnd() * maxY;
    const r = 0.8 + rnd() * 1.7;
    circle(ctx, x, y, r, color);
    if (r > 2.1) {
      line(ctx, x - r * 2.4, y, x + r * 2.4, y, 'rgba(255,244,214,0.35)', 1);
      line(ctx, x, y - r * 2.4, x, y + r * 2.4, 'rgba(255,244,214,0.35)', 1);
    }
  }
}

export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 42 * scale, 17 * scale, fill);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 28 * scale, 13 * scale, fill);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 30 * scale, 14 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 11 * scale, 27 * scale, 15 * scale, fill);
}

export function pineTree(ctx, x, groundY, h, dark, light, snow = false) {
  const w = h * 0.42;
  ctx.fillStyle = '#5a3d26';
  ctx.fillRect(x - h * 0.035, groundY - h * 0.14, h * 0.07, h * 0.14);
  for (let i = 0; i < 3; i++) {
    const tierY = groundY - h * 0.1 - i * h * 0.27;
    const tierW = w * (1 - i * 0.24);
    poly(ctx, [[x - tierW / 2, tierY], [x + tierW / 2, tierY], [x, tierY - h * 0.38]], i % 2 ? light : dark);
    if (snow) {
      poly(ctx, [[x - tierW * 0.3, tierY - h * 0.13], [x + tierW * 0.3, tierY - h * 0.13], [x, tierY - h * 0.38]], 'rgba(240,248,255,0.85)');
    }
  }
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// A hanging paper lantern with ribs and a tassel.
export function lantern(ctx, x, y, r, body, rib) {
  glow(ctx, x, y, r * 2.6, 'rgba(255,180,80,0.20)');
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 2, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  roundRect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, r * 0.2, 2, '#7a4a1f');
  roundRect(ctx, x - r * 0.34, y + r * 0.78, r * 0.68, r * 0.2, 2, '#7a4a1f');
  line(ctx, x, y + r * 0.98, x, y + r * 1.45, '#d94f3d', 2.4);
  circle(ctx, x, y + r * 1.5, r * 0.13, '#d94f3d');
}
