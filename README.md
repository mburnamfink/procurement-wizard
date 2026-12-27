# Procurement Wizard

A dark satire about Cold War defense procurement. You buy the aircraft, bargain for the votes, and find out in 1960 whether you predicted the shape of the next war. Then you visit the museum.

## Play it

**[Play the current version in your browser](https://mburnamfink.github.io/procurement-wizard/)**

The current version is the **spiral prototype**, in [`prototype/spiral/`](prototype/spiral/). It's 1949, you have a sensible plane, and everybody has had an idea. [Its notes](prototype/spiral/NOTES.md) say what changed in each version, and [FIGURES.md](prototype/spiral/FIGURES.md) says which numbers are real.

```
npm install
npm run prototype      # play the spiral prototype on your own computer
npm run build:spiral   # writes dist/spiral-prototype.html, a single file you can open or share
npm run e2e:spiral     # plays it in Chrome, screenshots go to captures/
npm run sim:spiral     # bots play it with light and heavy planes
npm run economy        # prices and budgets for every year, as in docs/economy.md
```

[CHANGELOG.md](CHANGELOG.md) says what players will notice in each version, starting from v0.1.

## The older game

`src/` holds an earlier design, Act One, 1947 to 1960. It's playable, but the ideas have moved on to the spiral prototype.

```
npm run dev      # play in the browser
npm run build    # also writes dist/procurement-wizard.html, a single file you can open or share
npm run check    # tests and build
npm run e2e      # plays the built game in Chrome, screenshots go to captures/
npm run replay -- log.json   # retells a saved campaign
npm run sim      # bots play about a thousand campaigns
```

Add `?seed=4` to the address to play a particular campaign.

[docs/rules.md](docs/rules.md) explains the older game's rules and assumptions, with spoilers. [docs/playtests.md](docs/playtests.md) records how each version played, and [docs/adr/](docs/adr/) why things were decided. [docs/plan.md](docs/plan.md) says what to build next. Terms are in [CONTEXT.md](CONTEXT.md).

## License

[MIT](LICENSE). The font is [DotGothic16](https://github.com/fontworks-fonts/DotGothic16), under the SIL Open Font License.
