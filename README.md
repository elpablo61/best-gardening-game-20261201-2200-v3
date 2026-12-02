# Mossbell Garden

[![Best Gardening Game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200-v3/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Entries](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200-v3/entries.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200-v3/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete 30-day gardening game that runs offline in a desktop browser from its own files. Plant, water, harvest and sell across three seasons — Spring, Summer and Autumn — and grow the richest garden you can before the season ends.

## How to play

- **Plant:** pick a seed in your seed pouch, then click an empty plot. Four crops grow on different schedules: Sunpetal (2 days, quick coins), Cloudcarrot (3 days, steady in every season), Moonmelon (4 days, big payout) and Emberberry (5 days, the richest harvest).
- **Water:** the watering can holds 8 pours. A soaked bed stays moist into tomorrow, so water carries between days — soak ahead and a crop keeps growing. Rain soaks every bed for free.
- **Harvest:** ripe crops sparkle with a READY tag. Harvesting fills your basket and spends the soil; compost restores spent soil for 4 coins.
- **Sell:** the basket is yours to time. Each crop pays double in its bonus season — Sunpetal in Spring, Moonmelon in Summer, Emberberry in Autumn — so a harvest held for the right season is worth twice as much.
- **Days:** you get 16 actions a day. End the day to grow watered crops, roll tomorrow's weather and move the calendar on. 30 days, then the final score.

## Controls

Mouse: click seeds, tools, plots and buttons. Keyboard: `1–4` pick a seed, `W` water, `H` harvest, `C` compost, `F` refill the can at the well, `Space` end the day. Sounds are small WebAudio blips; there are no external files.

## Run it

Serve `game/` with any static server and open `index.html`, for example:

```sh
python3 -m http.server --directory game 8321
```

Then open http://127.0.0.1:8321/ in desktop Chrome. The game plays with no network requests. Add `?demo=1..4` to the URL to load a ready-made garden (Spring, Summer, Autumn, and a rainy harvest day).

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html`, `game/style.css` — the page shell.
- `game/src/config.js` — crops, seasons and tuning.
- `game/src/calendar.js` — the season calendar and weather.
- `game/src/garden.js` — planting, watering, growing, harvesting, composting.
- `game/src/market.js` — buying seeds, selling the harvest, the garden score.
- `game/src/state.js` — the game state.
- `game/src/shots.js` — the four demo gardens used for the screenshots.
- `game/src/plants.js` — the drawn crop art at every growth stage.
- `game/src/render.js` — the canvas renderer and layout.
- `game/src/input.js` — mouse and keyboard input.
- `game/src/sound.js` — WebAudio sounds.
- `game/src/main.js` — the game loop and wiring.
- `screenshots/` — four real renders of this game's own code in a browser.

## License

MIT — see [LICENSE](LICENSE).
