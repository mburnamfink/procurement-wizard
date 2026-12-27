# Procurement Wizard

Browser game about buying fighters for the Air Force from 1949, while everybody asks for something to be added. `docs/plan.md` says what to build next. An earlier game is under the git tag `first-game`.

- Use the terms in `CONTEXT.md` in code, UI and docs.
- ADRs marked `proposed` belong to the owner. Don't treat them as settled.
- Numbers in docs are starting values. The code is the truth for anything already built.

## Commands

- `npm run check` before committing, then `npm run e2e` for any UI change, and look at `captures/`.
- `npm run sim` before and after changing any number, and put the results in `docs/versions.md`.
- `npm run same` after moving or tidying code. It checks that the rules didn't change.
- Add what players will notice to `CHANGELOG.md`.
- Commit after every change, with a message that says what changed and why. Don't push unless asked: the repo is public, and pushing `main` updates the online game.
- No Claude session links or private email addresses in commits or files.

## Where things are

- To add or change equipment, engines, breakthroughs or cut corners, edit `src/developments.ts`. Each entry says everything it does, and only its picture is elsewhere, in `art-pixel.ts`. `docs/reorganization.md` has the plan for the rest.

## Architecture rules

- The rules are pure and deterministic: no DOM, clock or `Math.random`. Everything hidden is fixed by the seed in `newGame`.
- The page, the inquiry and the bots change a campaign only through `act`, and ask `refuse` first. The page never shows a hidden value.
- Read `docs/playtests.md` before changing rules or numbers.
- Every bad outcome must name a decision that caused it.

## Tone

The joke is on the system and the player. Pilots and civilians are never the punchline.
