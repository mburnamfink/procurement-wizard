# Fighter generations

The baseline for what an aircraft can do in a given decade, and what falling behind costs.

## What history suggests

"Generations" are a loose convention, and sources disagree about dates and which aircraft belong where. This table is a simplification for the game, not a reference.

| Generation | Roughly | Examples | What was new |
|---|---|---|---|
| 1 | 1945–1953 | P-80, F-86, MiG-15 | Jet engines, guns, subsonic |
| 2 | 1953–1960 | F-104, MiG-21 | Supersonic, first radar and missiles |
| 3 | 1960–1974 | F-4, MiG-23 | Missiles first, heavy loads, better radar |
| 4 | 1974–2005 | F-15, F-16 | Agility again, look-down radar, 9 g |
| 5 | from 2005 | F-22 | Stealth, shared sensors |

Published figures vary, but the jumps are clear. An F-86 climbed at about 9,000 ft/min, while an F-104, an F-4 and an F-16 are all credited with 40,000 or more. Speed stops growing after generation 3, and the later gains are in agility, radar and stealth. The Cold War campaign ends in 1991, before generation 5 enters service.

### What a gap costs

- **Same generation: contested.** Estimates for the F-86 against the MiG-15 run from the official 10:1 down to 1.8:1 or lower. American F-4s in Vietnam are credited with about 3.6:1 overall, and much less early on.
- **One or two generations: one-sided.** In 1982 Israeli F-15s and F-16s shot down dozens of Syrian MiG-21s and MiG-23s for almost no losses.

Training, tactics and numbers mattered in all of these, so the game borrows the pattern and not the exact ratios.

## How the game uses it

**Levels are relative to the times.** Level 3 is what the last generation could do, 6 is the current one and 9 is the next. The interface turns them into period figures. For 1951:

| | Level 3 | Level 6 | Level 9 |
|---|---|---|---|
| Top Speed | 650 mph | 1,000 mph | 1,500 mph |
| Climb Rate | 9,000 ft/min | 25,000 ft/min | 50,000 ft/min |
| Ceiling | 45,000 ft | 55,000 ft | 65,000 ft |
| Range | 250 mi | 450 mi | 800 mi |
| Max G | 5.5 g | 7 g | 9 g |

These replace the example figures in [attributes.md](attributes.md) as each decade is built. When a new generation arrives, every aircraft in service drops 3 levels.

**A gap decides the outcome.** Each generation changes the exchange ratio by a factor of four.

| Generations against the Rival | Outcome | Aircraft lost |
|---|---|---|
| +0.4 or better | Triumph | They lose 1.7 or more for each of ours |
| −0.5 to +0.4 | Holding the line | About even |
| −1.6 to −0.5 | Costly | We lose 2 to 9 for each of theirs |
| Below −1.6 | Disaster | We lose more than 9 for each of theirs |

**Stinkers are survivable.** A Costly result hurts Standing. Only a Disaster counts toward the Defeat ending.

## Sources

- [Jet fighter generations, Wikipedia](https://en.wikipedia.org/wiki/Jet_fighter_generations)
- [Fighter Generations, Air & Space Forces Magazine](https://www.airandspaceforces.com/article/0908issbf/)
- [The Great Kill-Ratio Debate, HistoryNet](https://historynet.com/great-kill-ratio-debate/)
- [Most successful fighter jets by air-to-air record, AeroCorner](https://aerocorner.com/blog/most-successful-fighter-jets/)
- [F-15 combat record, MiGFlug](https://migflug.com/fighter-aircraft-combat-statistics/f-15-eagle/)
- [F-4 and F-16 compared, AeroCorner](https://aerocorner.com/comparison/f-4-vs-f-16/)

I read these through search summaries, not in full, so check a figure before relying on it.
