# Lighthouse Town · 灯塔小镇找不同

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/leoyu-lili1/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/leoyu-lili1/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**灯塔小镇找不同 (Lighthouse Town)** is an original spot-the-difference game:
two near-identical pictures side by side, drawn entirely in code on canvas.
Find every difference before the clock runs out, across three hand-drawn
scenes of one little lighthouse town.

## How it plays

- **Three scenes, rising difficulty:** 白天小镇街景 (7 differences, 180s),
  夜市灯笼街 (8 differences, 150s), 海边灯塔黄昏 (9 differences, 120s).
- **Click a difference on either panel** to mark it: a gold ring and star
  appear on both panels, a chime plays, and the score goes up by 100.
- **Wrong clicks cost 5 seconds** and flash a red X; the screen shakes a little.
- **Hints (H):** 3 per level — one unfound difference pulses for 2 seconds.
- **Timer pressure:** each level has its own countdown; running out means
  retrying the level. Clearing a level banks the remaining seconds as a bonus.
- **Controls:** click to mark, H hint, P / Esc pause, M mute, R replay,
  Space / Enter start. All sounds are synthesized with WebAudio — no files.

## Files

- `game/index.html` — the page; `game/src/` holds one job per file:
  `scenes.js` (the three painted scenes and their differences),
  `state.js` (state machine, timer, scoring, hints),
  `render.js` (HUD, panels, markers, overlays),
  `audio.js` (synthesized chimes), `main.js` (loop and input),
  `shots.js` (URL staging for screenshots only).
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
