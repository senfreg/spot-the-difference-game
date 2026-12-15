// Pure game rules for Twin Pictures: finding, scoring, hints and the clock.
// Rendering and DOM live elsewhere; this module only tracks state, so the
// rules stay easy to test and to read in the dossier outline.
import { LEVELS } from './scenes.js';

export const WRONG_CLICK_SECONDS = 5;
export const HINTS_PER_LEVEL = 3;

export function createGame() {
  return {
    levelIndex: 0,
    level: LEVELS[0],
    found: new Set(),
    foundAt: new Map(), // id -> timestamp, drives the marker pop animation
    score: 0,
    combo: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintTarget: null, // { id, until } while a hint ring pulses
    misses: [], // { x, y, side, at } wrong-click X marks, picture coords
    timeLeft: LEVELS[0].seconds,
    status: 'playing', // playing | paused | won | lost
    startedAt: null,
    cleared: new Set(),
    totalScore: 0,
  };
}

export function startLevel(game, levelIndex, now) {
  game.levelIndex = levelIndex;
  game.level = LEVELS[levelIndex];
  game.found = new Set();
  game.foundAt = new Map();
  game.score = 0;
  game.combo = 0;
  game.mistakes = 0;
  game.hintsLeft = HINTS_PER_LEVEL;
  game.hintTarget = null;
  game.misses = [];
  game.timeLeft = game.level.seconds;
  game.status = 'playing';
  game.startedAt = now;
  return game;
}

export function remaining(game) {
  return game.level.differences.length - game.found.size;
}

// A click in picture coordinates (either panel). Returns what happened so
// the caller can toast, chime and animate accordingly.
export function clickPicture(game, x, y, side, now) {
  if (game.status !== 'playing') return { kind: 'ignored' };
  let best = null;
  let bestDist = Infinity;
  for (const diff of game.level.differences) {
    if (game.found.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  if (best) {
    game.found.add(best.id);
    game.foundAt.set(best.id, now);
    game.combo += 1;
    const points = 100 + (game.combo - 1) * 25;
    game.score += points;
    if (game.hintTarget?.id === best.id) game.hintTarget = null;
    if (remaining(game) === 0) {
      game.status = 'won';
      game.score += Math.ceil(game.timeLeft) * 10; // time bonus
      game.cleared.add(game.levelIndex);
      game.totalScore += game.score;
    }
    return { kind: 'found', diff: best, points, combo: game.combo, won: game.status === 'won' };
  }
  // Already-found difference clicked again: gentle no-op, no penalty.
  for (const diff of game.level.differences) {
    if (game.found.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r) {
      return { kind: 'already', diff };
    }
  }
  game.combo = 0;
  game.mistakes += 1;
  game.score = Math.max(0, game.score - 30);
  game.timeLeft = Math.max(0, game.timeLeft - WRONG_CLICK_SECONDS);
  game.misses.push({ x, y, side, at: now });
  if (game.timeLeft <= 0) game.status = 'lost';
  return { kind: 'wrong', lost: game.status === 'lost' };
}

// Spend a hint: pulse a ring around one unfound difference for a few
// seconds and return its clue text. Costs score, never time.
export function useHint(game, now) {
  if (game.status !== 'playing' || game.hintsLeft <= 0) return null;
  const unfound = game.level.differences.filter((d) => !game.found.has(d.id));
  if (!unfound.length) return null;
  // Hint the difference the player is least likely to stumble on: the one
  // with the smallest click radius among those not already hinted.
  const target = unfound.reduce((a, b) => (b.r < a.r ? b : a));
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.combo = 0;
  game.hintTarget = { id: target.id, until: now + 3600 };
  return target;
}

export function tickClock(game, dtSeconds) {
  if (game.status !== 'playing') return false;
  game.timeLeft = Math.max(0, game.timeLeft - dtSeconds);
  if (game.timeLeft <= 0) {
    game.status = 'lost';
    return true;
  }
  return false;
}

export function togglePause(game) {
  if (game.status === 'playing') game.status = 'paused';
  else if (game.status === 'paused') game.status = 'playing';
  return game.status;
}

// 1-3 stars: finishing at all earns one; speed and accuracy earn the rest.
export function starRating(game) {
  if (game.status !== 'won') return 0;
  let stars = 1;
  if (game.mistakes <= 3) stars += 1;
  if (game.timeLeft >= game.level.seconds * 0.3) stars += 1;
  return stars;
}

export function formatClock(seconds) {
  const s = Math.ceil(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
