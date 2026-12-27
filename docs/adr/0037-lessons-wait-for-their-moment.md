---
status: accepted
---

# The tutorial is a list of lessons that wait for their moment

Mr. Lyle, the contractor's salesman, shows new players around a real campaign. He's always right about what to press, and wrong about why. The owner wanted a tutorial that doesn't need rewriting whenever the game changes.

- **A lesson has four parts:** when it's due, what Lyle says, what's true, and what to point at. The first one that's due and not yet taught is shown. It's done when its button is used, its moment passes, or the player says so.
- **It points at actions.** Buttons already carry the action they do, so a lesson says "order" and not where the button is. If it's on another tab, he points at the tab. Things that aren't buttons are marked with `data-see`.
- **Its facts read numbers from the rules.**
- **Nothing depends on it.** The rules don't know he exists, logs are the same with or without him, and he never stops anybody pressing anything.

(Decided by the owner, 2026-12-27.)

## Considered options

- A scripted first campaign with a fixed seed. Every change to the rules would break the script.
- Miss Pruitt as the guide. Clearer, but she'd be right about everything.

## Consequences

- A new kind of action doesn't compile until `COVERS` in `lessons.ts` says which lesson explains it, or that none has to.
- The tests play campaigns to check that every lesson comes up and that what it asks for is allowed. `e2e/lyle.mjs` checks that everything he points at is there.
- The order of the lessons varies, so each has to make sense alone.
