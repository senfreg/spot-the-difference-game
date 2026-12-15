// Canvas renderer: the two pictures, found markers, hint ring, miss marks,
// keyboard magnifier and the big "remaining" badge between the panels.
import { PICTURE_W, PICTURE_H, circle, seeded } from './draw-common.js';
import { remaining } from './game-state.js';

export const STAGE_W = 1240;
export const STAGE_H = 548;
export const PANELS = [
  { x: 8, y: 38 },
  { x: 632, y: 38 },
];

export function panelAt(stageX, stageY) {
  for (let side = 0; side < 2; side++) {
    const p = PANELS[side];
    if (stageX >= p.x && stageX < p.x + PICTURE_W && stageY >= p.y && stageY < p.y + PICTURE_H) {
      return { side, x: stageX - p.x, y: stageY - p.y };
    }
  }
  return null;
}

export function renderStage(ctx, game, view) {
  const { now } = view;
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  const bg = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  bg.addColorStop(0, '#2b2547');
  bg.addColorStop(1, '#1d1936');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  drawPanelLabel(ctx, PANELS[0], 'PICTURE A · ORIGINAL', '#ffb84d');
  drawPanelLabel(ctx, PANELS[1], 'PICTURE B · SPOT THE CHANGES', '#4dd8c2');

  for (let side = 0; side < 2; side++) {
    const p = PANELS[side];
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, PICTURE_W, PICTURE_H, 12);
    ctx.clip();
    ctx.translate(p.x, p.y);
    game.level.paint(ctx, side === 1);
    drawMarkers(ctx, game, now);
    drawHintRing(ctx, game, now);
    drawMisses(ctx, game, side, now);
    if (view.cursor?.visible) drawMagnifier(ctx, view.cursor, side === view.cursor.side);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, PICTURE_W, PICTURE_H, 12);
    ctx.strokeStyle = side === 0 ? 'rgba(255,184,77,0.75)' : 'rgba(77,216,194,0.75)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  drawRemainingBadge(ctx, game, now);
  if (game.status === 'won') drawConfetti(ctx, now - (view.wonAt ?? now));
  if (game.status === 'paused') drawPausedVeil(ctx);
}

function drawPanelLabel(ctx, panel, text, color) {
  ctx.font = '800 15px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, panel.x + 4, 19);
}

function drawRemainingBadge(ctx, game, now) {
  const cx = STAGE_W / 2;
  const cy = 38 + PICTURE_H / 2;
  const left = remaining(game);
  const pulse = 1 + Math.sin(now / 420) * 0.035;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  circle(ctx, 0, 0, 34, '#1d1936');
  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  ctx.fillStyle = left === 0 ? '#2ec4b6' : '#ffb84d';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff3d6';
  ctx.stroke();
  ctx.fillStyle = '#40260a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 30px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(left), 0, -6);
  ctx.font = '800 10px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(left === 1 ? 'LEFT' : 'LEFT', 0, 15);
  ctx.restore();
}

// A found difference gets a bold ring on BOTH pictures plus a check badge,
// so progress reads at a glance even in a shrunk screenshot.
function drawMarkers(ctx, game, now) {
  for (const diff of game.level.differences) {
    if (!game.found.has(diff.id)) continue;
    const age = now - (game.foundAt.get(diff.id) ?? now);
    const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.45 : 1;
    const r = Math.max(21, Math.min(diff.r, 34)) * pop;
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,16,38,0.85)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#2ee6c8';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Check badge at the ring's top right.
    const bx = diff.x + r * 0.72;
    const by = diff.y - r * 0.72;
    circle(ctx, bx, by, 11, '#2ee6c8');
    ctx.strokeStyle = '#0b3d34';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 5, by + 0.5);
    ctx.lineTo(bx - 1.5, by + 4.5);
    ctx.lineTo(bx + 5.5, by - 4);
    ctx.stroke();
    if (age < 850) drawSparkles(ctx, diff.x, diff.y, age);
  }
}

function drawSparkles(ctx, x, y, age) {
  const t = age / 850;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + t * 1.6;
    const dist = 16 + t * 46;
    const px = x + Math.cos(a) * dist;
    const py = y + Math.sin(a) * dist - t * 12;
    circle(ctx, px, py, 3.2 * (1 - t) + 0.6, i % 2 ? '#ffd23d' : '#2ee6c8');
  }
}

function drawHintRing(ctx, game, now) {
  if (!game.hintTarget || now > game.hintTarget.until) return;
  const diff = game.level.differences.find((d) => d.id === game.hintTarget.id);
  if (!diff || game.found.has(diff.id)) return;
  const fade = Math.min(1, (game.hintTarget.until - now) / 600);
  const r = 52 + Math.sin(now / 160) * 7;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd23d';
  ctx.lineWidth = 4;
  ctx.setLineDash([11, 8]);
  ctx.lineDashOffset = -now / 28;
  ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, diff.x, diff.y - r, 12, '#ffd23d');
  ctx.fillStyle = '#5a3d05';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', diff.x, diff.y - r + 1);
  ctx.restore();
}

function drawMisses(ctx, game, side, now) {
  for (const miss of game.misses) {
    if (miss.side !== side) continue;
    const age = now - miss.at;
    if (age > 750) continue;
    const t = age / 750;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = '#ff5a4d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const s = 13 + t * 5;
    ctx.beginPath();
    ctx.moveTo(miss.x - s, miss.y - s);
    ctx.lineTo(miss.x + s, miss.y + s);
    ctx.moveTo(miss.x + s, miss.y - s);
    ctx.lineTo(miss.x - s, miss.y + s);
    ctx.stroke();
    ctx.restore();
  }
}

// Keyboard magnifier: a crosshair ring moved with the arrow keys. It shows
// solid on the active picture and faint on its twin, teaching the mirror.
function drawMagnifier(ctx, cursor, active) {
  ctx.save();
  ctx.globalAlpha = active ? 0.95 : 0.35;
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 26, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 26, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,16,38,0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  for (const [dx, dy] of [[0, -34], [0, 34], [-34, 0], [34, 0]]) {
    ctx.beginPath();
    ctx.moveTo(cursor.x + dx * 0.72, cursor.y + dy * 0.72);
    ctx.lineTo(cursor.x + dx, cursor.y + dy);
    ctx.stroke();
  }
  circle(ctx, cursor.x, cursor.y, 2.6, '#ffffff');
  ctx.restore();
}

function drawConfetti(ctx, ageMs) {
  if (ageMs > 4200) return;
  const rnd = seeded(2026);
  const colors = ['#ffb84d', '#4dd8c2', '#ff7a9e', '#ffd23d', '#8ab6ff'];
  for (let i = 0; i < 130; i++) {
    const x0 = rnd() * STAGE_W;
    const speed = 0.09 + rnd() * 0.16;
    const y = ((rnd() * STAGE_H + ageMs * speed) % (STAGE_H + 40)) - 20;
    const sway = Math.sin(ageMs / 320 + i) * 14;
    ctx.save();
    ctx.translate(x0 + sway, y);
    ctx.rotate(ageMs / 240 + i * 1.7);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-4.5, -2.6, 9, 5.2);
    ctx.restore();
  }
}

function drawPausedVeil(ctx) {
  ctx.fillStyle = 'rgba(16,13,34,0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '900 54px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⏸ PAUSED', STAGE_W / 2, STAGE_H / 2 - 16);
  ctx.font = '600 19px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Press P or the Pause button to keep hunting', STAGE_W / 2, STAGE_H / 2 + 30);
}
