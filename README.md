# Twin Pictures — Spot the Difference

A complete, original spot-the-difference game that runs offline in a desktop
browser from plain static files. Two near-identical illustrated pictures sit
side by side; click a difference in either picture to mark it on both.

## Bounty

This game is an entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/senfreg/spot-the-difference-game/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/senfreg/spot-the-difference-game/reward.svg)

## How to play

- **Three levels, rising difficulty:** Lantern Market (7 differences, 2:30),
  Harbor Light (8 differences, 3:00) and Snowy Cabin (10 differences, 4:00).
- Click a difference in **either** picture. Found differences get a ring and
  a check badge on both pictures, and the big counter between the panels —
  plus the HUD — always shows how many remain.
- Wrong clicks cost 5 seconds and break your combo. Consecutive finds build
  a combo worth bonus points; finishing early earns a time bonus.
- **Hint** (3 per level) pulses a ring around one hiding difference and
  shows a clue, for 50 points.
- Keyboard: `←↑↓→` / `WASD` move the magnifier, `Enter` marks, `Q` switches
  picture, `H` hint, `P` pause, `R` restart, `M` mute, `1`–`3` pick a level.
- Win a level to earn 1–3 stars for speed and accuracy; cleared levels are
  ticked in the level picker.

Every scene is drawn in code on a canvas — no image, font or sound files.
Chimes are synthesized with WebAudio. The game makes no network requests.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

or serve `game/` with any static file server and open `game/index.html`.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the kit's
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — page frame and HUD
- `game/src/main.js` — boot, input, HUD wiring, animation loop
- `game/src/game-state.js` — pure rules: finding, scoring, hints, clock
- `game/src/render.js` — panels, markers, hint ring, remaining badge
- `game/src/scenes.js` — level definitions and difference lists
- `game/src/draw-market.js`, `draw-harbor.js`, `draw-cabin.js` — the three
  illustrated scenes, each painted twice (original / changed)
- `game/src/draw-common.js` — shared canvas helpers
- `game/src/sound.js` — synthesized WebAudio chimes
- `screenshots/` — real screenshots of the game being played

## License

MIT — see `LICENSE`.
