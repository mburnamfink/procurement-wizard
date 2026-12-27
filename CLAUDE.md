# Procurement Wizard

Browser game about writing aircraft requirements and picking bids. The current version is the spiral prototype, in `prototype/spiral/`. `docs/plan.md` says what to build next.

- Use the terms in `CONTEXT.md` in code, UI and docs.
- ADRs marked `proposed` belong to the owner. Don't treat them as settled.
- Numbers in docs are starting values. The code is the truth for anything already built.

## Commands

- `npm run check` before committing, then `npm run e2e` for any UI change, and look at `captures/`.
- `npm run sim` before and after changing any number in `src/core/` or `src/content/`.
- For the spiral prototype, use `npm run sim:spiral` and `npm run e2e:spiral`, and add what players will notice to `CHANGELOG.md`.
- Commit after every change, with a message that says what changed and why. Don't push unless asked: the repo is public, and pushing `main` updates the online game.
- No Claude session links or private email addresses in commits or files.

## Architecture rules

- `src/core/` is pure and deterministic: no DOM, clock or `Math.random`. Use `stream(seed, label)`.
- The UI and bots read `viewOf(state)` and act through `decide`. Neither touches hidden values.
- The staff forecast must contain the truth unless there is a Flaw. Tests enforce this.
- Read `docs/playtests.md` before changing rules or numbers.
- Every bad outcome must name a decision that caused it.

## Tone

The joke is on the system and the player. Pilots and civilians are never the punchline.
