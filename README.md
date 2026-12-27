# Procurement Wizard

A dark satire about Cold War defense procurement. You buy the planes, say yes to too many people, and find out whether you predicted the shape of the next war.

## Play it

**[Play the current version in your browser](https://mburnamfink.github.io/procurement-wizard/)**

It's 1949, you have a sensible plane, and everybody has had an idea.

```
npm install
npm run dev       # play it on your own computer
npm run build     # writes dist/procurement-wizard.html, a single file you can open or share
npm run check     # tests and build
npm run e2e       # builds it and plays it in Chrome, screenshots go to captures/
npm run sim       # bots play it with light and heavy planes
npm run same      # checks that a change to the code didn't change the rules
npm run economy   # prices and budgets for every year, as in docs/economy.md
```

Add `?seed=4` to the address to play a particular campaign.

- [CHANGELOG.md](CHANGELOG.md) says what players will notice in each version, and [docs/versions.md](docs/versions.md) has the balance numbers behind it.
- [docs/figures.md](docs/figures.md) says which numbers are real.
- [docs/playtests.md](docs/playtests.md) records how each version played, and [docs/adr/](docs/adr/) why things were decided.
- [docs/plan.md](docs/plan.md) says what to build next. Terms are in [CONTEXT.md](CONTEXT.md).

An earlier game, Act One, was retired. `git checkout first-game` has it.

## License

[MIT](LICENSE). The font is [DotGothic16](https://github.com/fontworks-fonts/DotGothic16), under the SIL Open Font License.
