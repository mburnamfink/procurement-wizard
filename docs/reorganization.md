# How the code is organized

**Goal:** to change one thing in the game, open one file. This began as a plan, and all of it was done on 2026-12-27.

## To change something

| To change | Open |
|---|---|
| Equipment, engines, breakthroughs, cut corners | `src/content/developments.ts` |
| Special Forces, or a new service that wants a fight | `src/content/services.ts` |
| The kinds of war, how big each fight is, the Rival's planes | `src/content/wars.ts` |
| Budgets, slices, price limits, the cost of a clean sheet | `src/content/economy.ts` |
| News stories, endings and fates | `src/content/words.ts` |
| How a plane or a person is drawn | `src/page/art.ts` |
| A line in a plane's history | `npm run jokes`, then edit `jokes.xlsx`, then `npm run jokes -- save`. Or edit `src/content/jokes.ts` |
| What the tutorial says | `src/page/lessons.ts` |
| A tab on the desk | its file in `src/page/desk/` |

## The files

```
src/
  content/   what's in the game. Mostly numbers and words
  rules/     pure and deterministic
    types.ts      what a campaign is made of, and RULES
    plane.ts      what a design weighs, does and costs
    money.ts      each year's budget
    war.ts        what's coming, and how big
    fight.ts      who gets there, and what each is worth
    forecast.ts   what the page shows before a decision
    moves.ts      refuse and act: everything a player can do
    year.ts       the start, the end of each year, and the ending
    model.ts      all of the above and content/, in one import
  page/
    state.ts      what the page remembers
    app.ts        puts the pages together, and listens for clicks
    parts.ts      buttons, percentages and numbers that several pages use
    start.ts, news.ts, ending.ts
    lessons.ts    what Mr. Lyle teaches, when, and what he points at
    guide.ts      how he's shown, and how he finds a button
    desk/         one file for each tab, plus buying, the forecast, the depot and the comparison of two planes
    art.ts, style.css
  inquiry.ts   replays the campaign to see what would have changed it
tools/   sim, same, economy, build
```

The experiments that came before this game (the triangle, the style tests, the decade) were deleted on 2026-12-27. `git show 9529a79:prototype/NOTES.md` has the first one's notes, and the rest are in the same folder of that commit.

## Moving code safely

`npm run same` plays 600 random campaigns on the working copy and on the last commit, and compares every state, forecast, refusal, news story and inquiry. `npm run same -- v0.2` won't work, because the rules have changed since; it's only for changes that shouldn't change anything.

## What the reorganization found

- One rules file did eight jobs, and one page file held every page. Many lines were over 300 characters.
- What an item did was named in about 20 lines of the rules, and in lists in the page, the inquiry and two tools.
- The build never type-checked the page, the inquiry or the art.
- Two ways of drawing planes and a second whole game were kept working for nobody. The first game is under the git tag `first-game`.

No rule changed. Each step was checked with `npm run same`. The page was also compared with the version before: 1,944 pages of the same random clicks, 217 screenshots at three sizes, and the sliders.
