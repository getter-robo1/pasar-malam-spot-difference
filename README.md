# pasar-malam-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/getter-robo1/pasar-malam-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/getter-robo1/pasar-malam-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# PASAR MALAM — 24 Levels · 180 Differences · 4 Modes

A spot-the-difference game across 12 hand-painted Indonesian scenes:
pasar malam (night market), sawah terasering (rice terraces), pelabuhan
(harbor), pantai (beach), warung kopi (coffee stall), candi & gunung
(temple and volcano), pasar terapung (floating market), festival
layangan (kite festival), bengkel batik (batik workshop), hutan hujan
(rainforest), kota tua (old town) and kebun teh (tea garden). Every
scene is visited twice — the second time at a different hour — for
24 campaign levels and exactly 180 planted differences.

## How to play

Two near-identical pictures sit side by side. Click a spot that
changed, on either picture. Differences hide as recolours, missing or
extra objects, shifts, resizes, flips, changed counts and swapped
patterns. Wrong clicks cost points; hints pulse a ring around one
remaining difference.

- **Campaign** — 24 levels, 5→10 differences, earn up to 3 stars each.
- **Timed 90s** — clear scenes to earn +12 seconds; mistakes cost 3.
- **Endless** — rising difference counts, three lives.
- **Daily** — one seeded scene per day, the same for everyone.

Keyboard: arrows + Enter move and pick with a visible cursor,
H hint, P pause, R restart, M mute, 1–4 switch modes.

## Running it

Open `game/index.html` in a desktop browser. Static files only:
no build step, no network, no external assets or fonts. All artwork
is painted procedurally on canvas and all sound is synthesized with
WebAudio. Progress (stars, best scores) is kept in localStorage.

`main.ts` copies `game/` and `screenshots/` into the output
directory (`MAKEFUN_OUTPUT_DIR`, default `/output`) and writes
`dossier.json`.

## License

MIT — see `LICENSE`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=thf4xkts&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
