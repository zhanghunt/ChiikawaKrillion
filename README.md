# Kusa Daily

A daily Chiikawa trivia game. Each day has 7 open-ended questions with 25 seconds each. Every accepted answer is a weed that Purin pulls up, and rarer answers have deeper roots.

## Play

Open `index.html` in a browser, or serve the folder:

```
npm start
```

then visit http://localhost:8765.

## Scoring

Each tier is worth a fixed number of points, matching Krillion's levels:

| Tier | Points | Krillion level |
| --- | --- | --- |
| Just dirt | 10 | Plankton |
| Sprout | 15 | Too Clever |
| Clover | 30 | Schooler |
| Dandelion | 60 | Rare |
| Daikon | 85 | Deep Cut |
| Golden root | 100 | One in a Krillion |

Running out of time scores 0. A perfect day is 700.

## Controls

The game fits on one screen and works fully from the keyboard: `Enter` to start, pull and continue (a near-miss spelling shows "did you mean ...?" and a second `Enter` takes the fix), `Space` to skip ahead, `←`/`→` on the results to flip through every root, `S` to copy the result, and `H`, `M` and `C` for help, sound and the CRT layer.

## Your patch

As the day's score grows, items that nod to the story drop into the meadow (`KD.UNLOCKS` in `js/core.js`, drawings in `js/sprites.js`). They are generic objects only, never characters.

## Daily rotation

Day 1 is 1 December 2026, in the player's local time. The 30 days of questions in `js/questions.js` repeat after a month. Progress is saved in `localStorage`, so each day can be played once.

## Files

- `js/questions.js` holds 210 questions (30 days of 7), written as `Q(question, dirt, sprout, clover, dandelion, daikon, golden)`. Answers in a tier are separated by `;`, spellings by `|`, and character nicknames (Hachi, Kuri, Kani-chan...) are added automatically. Each question has exactly one golden answer.
- `js/core.js` handles tiers, answer matching, daily rotation, root generation and share text.
- `js/pull.js` draws the pull animation on a canvas.
- `js/sprites.js` holds the pixel art.
- `js/app.js` runs the screens, timer, saving and sound.

## Tests

```
npm test
```

The tests check the question set (counts, one golden root each, no clashing aliases), answer matching (did-you-mean corrections, junk rejection), root depth by tier, effect strength by tier, the daily rotation and the share text. `tests/fan-guesses.json` holds about 3,800 answers fans would type; every one must keep being accepted.

`tests/art.test.js` draws every sprite and every scene piece into a pixel grid over 40 animation frames. Each piece has to be one connected shape that stands on the ground (or hangs from something that does), water has to sit in the ground, nothing may poke into the soil, and no two things may stand in the same spot. Any new sprite fails the test until it passes these checks; the few allowed loose bits, such as the golden root's sparkles, are listed in the test with a reason.

Fan-made. Not affiliated with Chiikawa, Nagano or Krillion. Purin and all art are original.
