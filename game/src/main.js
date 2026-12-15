// Twin Pictures — boot, input, HUD wiring and the animation loop.
// Rules live in game-state.js, painting in render.js and the draw-*.js
// scene painters; this file only connects them to the page.
import {
  createGame, startLevel, clickPicture, useHint, tickClock,
  togglePause, remaining, starRating, formatClock,
} from './game-state.js';
import { renderStage, panelAt, PANELS } from './render.js';
import { PICTURE_W, PICTURE_H } from './draw-common.js';
import { LEVELS } from './scenes.js';
import * as sound from './sound.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);
const hud = {
  levelName: el('level-name'),
  remaining: el('remaining'),
  remainingStat: el('remaining-stat'),
  found: el('found'),
  score: el('score'),
  timer: el('timer'),
  timerFill: el('timer-fill'),
  pips: el('pips'),
  hintsLeft: el('hints-left'),
  hintBtn: el('hint-btn'),
  pauseBtn: el('pause-btn'),
  soundBtn: el('sound-btn'),
  toast: el('toast'),
  overlay: el('overlay'),
  overlayKicker: el('overlay-kicker'),
  overlayTitle: el('overlay-title'),
  overlayText: el('overlay-text'),
  stars: el('stars'),
  overlayPrimary: el('overlay-primary'),
  overlaySecondary: el('overlay-secondary'),
};
const levelButtons = [...document.querySelectorAll('.level-btn')];

const game = startLevel(createGame(), 0, performance.now());
const view = {
  now: performance.now(),
  wonAt: null,
  cursor: { x: PICTURE_W / 2, y: PICTURE_H / 2, side: 0, visible: false },
};
let toastTimer = 0;
let lastWholeSecond = Math.ceil(game.timeLeft);
let overlayTimer = 0;

function toast(message, bad = false) {
  hud.toast.textContent = message;
  hud.toast.className = bad ? 'show bad' : 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { hud.toast.className = ''; }, 2100);
}

function refreshHud(popRemaining = false) {
  const total = game.level.differences.length;
  hud.levelName.textContent = `Level ${game.levelIndex + 1} · ${game.level.name}`;
  hud.remaining.textContent = String(remaining(game));
  hud.found.textContent = `${game.found.size} / ${total}`;
  hud.score.textContent = String(game.score);
  hud.timer.textContent = formatClock(game.timeLeft);
  const fraction = Math.max(0, game.timeLeft / game.level.seconds);
  hud.timerFill.style.width = `${fraction * 100}%`;
  const low = game.timeLeft <= 30 && game.status === 'playing';
  hud.timer.classList.toggle('low', low);
  hud.timerFill.classList.toggle('low', low);
  hud.hintsLeft.textContent = `×${game.hintsLeft}`;
  hud.hintBtn.disabled = game.hintsLeft <= 0 || game.status !== 'playing';
  hud.pauseBtn.innerHTML = game.status === 'paused'
    ? '▶ Resume <kbd>P</kbd>' : '⏸ Pause <kbd>P</kbd>';
  hud.pips.innerHTML = game.level.differences
    .map((d, i) => `<span class="pip${game.found.has(d.id) ? ' found' : ''}">${game.found.has(d.id) ? '✓' : i + 1}</span>`)
    .join('');
  levelButtons.forEach((btn, i) => {
    btn.classList.toggle('active', i === game.levelIndex);
    btn.classList.toggle('done', game.cleared.has(i));
  });
  if (popRemaining) {
    hud.remainingStat.classList.remove('pop');
    void hud.remainingStat.offsetWidth; // restart the pop animation
    hud.remainingStat.classList.add('pop');
  }
}

function beginLevel(index) {
  clearTimeout(overlayTimer);
  hud.overlay.hidden = true;
  view.wonAt = null;
  view.cursor.visible = false;
  startLevel(game, index, performance.now());
  lastWholeSecond = Math.ceil(game.timeLeft);
  refreshHud();
  toast(`${game.level.name}: find ${game.level.differences.length} differences!`);
}

function showEndOverlay() {
  const won = game.status === 'won';
  const stars = starRating(game);
  hud.overlayKicker.textContent = won
    ? `Level ${game.levelIndex + 1} complete`
    : `Level ${game.levelIndex + 1} · time up`;
  hud.overlayTitle.textContent = won
    ? (game.levelIndex === LEVELS.length - 1 ? 'You cleared every picture!' : 'Every difference found!')
    : `${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} still hiding…`;
  hud.stars.innerHTML = [1, 2, 3]
    .map((i) => `<span class="${i <= stars ? '' : 'dim'}">★</span>`).join('');
  hud.overlayText.textContent = won
    ? `Score ${game.score} (including a ${Math.ceil(game.timeLeft) * 10}-point time bonus) · ` +
      `${game.mistakes} wrong click${game.mistakes === 1 ? '' : 's'} · ${formatClock(game.timeLeft)} to spare.` +
      (game.levelIndex === LEVELS.length - 1 ? ` Total across cleared levels: ${game.totalScore}.` : '')
    : `You found ${game.found.size} of ${game.level.differences.length}. ` +
      'Wrong clicks cost 5 seconds — hunt slowly, compare corner by corner.';
  const hasNext = won && game.levelIndex < LEVELS.length - 1;
  hud.overlayPrimary.textContent = hasNext ? 'Next level →' : 'Play again';
  hud.overlaySecondary.textContent = hasNext ? 'Replay this level' : 'Back to level 1';
  hud.overlay.hidden = false;
  hud.overlayPrimary.focus();
}

function handleResult(result) {
  if (result.kind === 'found') {
    sound.playFound(result.combo);
    toast(result.won
      ? `🎉 ${result.diff.label} That was the last one!`
      : `✓ ${result.diff.label} +${result.points}${result.combo > 1 ? ` · combo ×${result.combo}` : ''} · ${remaining(game)} to go`);
    if (result.won) {
      view.wonAt = performance.now();
      sound.playWin();
      overlayTimer = setTimeout(showEndOverlay, 1500);
    }
  } else if (result.kind === 'wrong') {
    sound.playWrong();
    toast(result.lost ? '⏰ Out of time!' : '✗ Not there — 5 seconds gone!', true);
    if (result.lost) {
      sound.playLose();
      overlayTimer = setTimeout(showEndOverlay, 900);
    }
  } else if (result.kind === 'already') {
    toast('Already found that one ✓');
  }
  refreshHud(result.kind === 'found');
}

function markAt(x, y, side) {
  handleResult(clickPicture(game, x, y, side, performance.now()));
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const stageX = (event.clientX - rect.left) * (canvas.width / rect.width);
  const stageY = (event.clientY - rect.top) * (canvas.height / rect.height);
  const hit = panelAt(stageX, stageY);
  if (!hit) return;
  view.cursor = { x: hit.x, y: hit.y, side: hit.side, visible: false };
  markAt(hit.x, hit.y, hit.side);
});

function doHint() {
  const target = useHint(game, performance.now());
  if (target) {
    sound.playHint();
    toast(`💡 ${target.hint}`);
  } else if (game.status === 'playing') {
    toast('No hints left — trust your eyes!', true);
  }
  refreshHud();
}

function doPause() {
  if (game.status !== 'playing' && game.status !== 'paused') return;
  togglePause(game);
  toast(game.status === 'paused' ? '⏸ Paused' : '▶ Back to the hunt!');
  refreshHud();
}

hud.hintBtn.addEventListener('click', doHint);
hud.pauseBtn.addEventListener('click', doPause);
el('restart-btn').addEventListener('click', () => beginLevel(game.levelIndex));
hud.soundBtn.addEventListener('click', () => {
  sound.setMuted(!sound.isMuted());
  hud.soundBtn.innerHTML = sound.isMuted() ? '🔇 Muted <kbd>M</kbd>' : '🔊 Sound <kbd>M</kbd>';
});
levelButtons.forEach((btn) => {
  btn.addEventListener('click', () => beginLevel(Number(btn.dataset.level)));
});
hud.overlayPrimary.addEventListener('click', () => {
  if (game.status === 'won' && game.levelIndex < LEVELS.length - 1) beginLevel(game.levelIndex + 1);
  else beginLevel(game.levelIndex);
});
hud.overlaySecondary.addEventListener('click', () => {
  if (game.status === 'won' && game.levelIndex < LEVELS.length - 1) beginLevel(game.levelIndex);
  else beginLevel(0);
});

const CURSOR_STEP = 14;
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const cursor = view.cursor;
  const move = (dx, dy) => {
    cursor.visible = true;
    cursor.x = Math.min(PICTURE_W - 4, Math.max(4, cursor.x + dx));
    cursor.y = Math.min(PICTURE_H - 4, Math.max(4, cursor.y + dy));
    event.preventDefault();
  };
  if (key === 'arrowleft' || key === 'a') move(-CURSOR_STEP, 0);
  else if (key === 'arrowright' || key === 'd') move(CURSOR_STEP, 0);
  else if (key === 'arrowup' || key === 'w') move(0, -CURSOR_STEP);
  else if (key === 'arrowdown' || key === 's') move(0, CURSOR_STEP);
  else if (key === 'enter' || key === ' ') {
    if (cursor.visible && hud.overlay.hidden) {
      markAt(cursor.x, cursor.y, cursor.side);
      event.preventDefault();
    }
  } else if (key === 'q') {
    cursor.side = 1 - cursor.side;
    cursor.visible = true;
    toast(cursor.side === 0 ? 'Magnifier on Picture A' : 'Magnifier on Picture B');
  } else if (key === 'h') doHint();
  else if (key === 'p') doPause();
  else if (key === 'r') beginLevel(game.levelIndex);
  else if (key === 'm') hud.soundBtn.click();
  else if (['1', '2', '3'].includes(key)) beginLevel(Number(key) - 1);
});

// Main loop: advance the clock, warn in the last ten seconds, repaint.
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  view.now = now;
  if (tickClock(game, dt)) {
    sound.playLose();
    toast('⏰ Out of time!', true);
    overlayTimer = setTimeout(showEndOverlay, 700);
    refreshHud();
  } else if (game.status === 'playing') {
    const whole = Math.ceil(game.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) sound.playTick();
      refreshHud();
    }
  }
  renderStage(ctx, game, view);
  requestAnimationFrame(frame);
}

refreshHud();
toast('Find 7 differences between the two pictures!');
requestAnimationFrame(frame);

// Panel geometry re-exported for anyone embedding the stage.
export { PANELS };
