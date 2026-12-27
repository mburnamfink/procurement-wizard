# Plan: reorganize the spiral prototype

**Status:** step 1 is done. The rest is a proposal.

**Goal:** to change one thing in the game, open one file.

## What the scan found

| File | Size | What's in it | Trouble |
|---|---|---|---|
| `model.ts` | 70 KB, 700 lines | Types, prices, budgets, fights, forecasts, every move, the end of a year, and the news | Eight jobs. Many lines are over 300 characters, so a search returns a wall of text |
| `main.ts` | 67 KB, 490 lines | Every page, the page's state, clicks, undo and formatting | One change to a page means finding it among 50 functions |
| `whatif.ts` | 19 KB | The inquiry | Fine. It repeats some rules about which moves clash |
| `developments.ts` | 22 KB | Breakthroughs, engines, equipment, corners | Done |
| `style.css`, `pixel.css` | 25 KB | The old look, then the pixel look on top of it | The same thing is styled twice |
| `art-top.ts`, `art-side.ts`, `art-ink.ts` | 13 KB | The two old ways to draw a plane | Every new item needs drawing three times, or it's missing. The four newest are missing |
| `src/`, and its tests and tools | | The game before the spiral prototype | It's still built and tested on every check, and takes most of the time. Its bots are easy to mistake for the current ones |

Other things that were wrong:

- The build never type-checked `main.ts`, `whatif.ts` or the art. It does now.
- What an item did was named in about 20 lines of the rules, and in lists in the page, the inquiry and two tools.

## Where it would end up

```
prototype/spiral/
  content/   what the designer edits. No logic
    developments.ts   breakthroughs, engines, equipment, corners   (done, moves here)
    services.ts       Special Forces, and the others to come
    wars.ts           the five kinds of war, crisis and war sizes, the Rival's planes
    economy.ts        budget, slices, odds, order sizes, price limits
    words.ts          news stories, endings and fates
  rules/     pure and deterministic, as now
    types.ts          State, Design, Act and the rest
    plane.ts          stats, price, hangar time, fitting things
    money.ts          budget, upkeep, saving, research
    fight.ts          who gets there, what each is worth, splitting the fleet
    forecast.ts       what the page shows before a decision
    moves.ts          refuse and act
    year.ts           the end of a year, and its news
    model.ts          re-exports all of it, so nothing else has to change
  page/
    app.ts            state, clicks, undo
    parts.ts          buttons, percentages, money, folding
    desk/             one file for each tab
    ending.ts, start.ts, art.ts, style.css
  inquiry.ts
```

## Steps

Each is one commit that changes no rules, and leaves the game playable.

| Step | What | Why in this order | Risk |
|---|---|---|---|
| 1 | **Done.** `developments.ts`, and type-check the prototype | Asked for, and new equipment needed it | |
| 2 | Keep the comparison script as `npm run same`. It plays random campaigns on two versions of the rules and compares every state and forecast | It makes every later step safe. It took 32,000 moves to check step 1 | None |
| 3 | Move services, wars, the economy's numbers and the words into `content/` | Four more services are planned, and each touches these | Low |
| 4 | Split `model.ts` into `rules/`, and break up its longest lines | Easier once the content is out | Low, with step 2 |
| 5 | Split `main.ts` by tab, and join the two style sheets | The browser run checks every tab. Styles need a look by eye | Medium |
| 6 | Delete the two old plane drawings, or keep them only in git | Each new item stops needing three pictures | **Owner decides** |
| 7 | Retire the game in `src/`: move it to a branch or tag, and move the prototype to `src/` | Checks get much faster, and there's one game to understand | **Owner decides.** It changes what `npm run check` and the published site build |

Steps 2 to 4 are worth doing before the next service is added. Step 5 can wait until a page next needs a big change.

## What stays as it is

- Logs still replay, because no step changes a rule.
- An item's words stay beside its numbers. Splitting them would bring back the searching.
- Equipment stays as TypeScript, not JSON. The compiler catches a misspelled effect, and entries can have comments.
