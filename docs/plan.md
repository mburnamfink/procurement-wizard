# Build plan

**The pitch:** you buy the aircraft for a war that hasn't happened, with money that depends on people you shouldn't owe. The Rival attacks wherever it *believes* you're weakest. Afterwards there is a museum, and every line on every card is something you did.

Terms are in [CONTEXT.md](../CONTEXT.md). The whole campaign is in [campaign.md](campaign.md) and the reasons are in [adr/](adr/). The first game, about one Requirement and four Bids, was replaced; it's in git history before the `act-one` branch. [design.md](design.md), [attributes.md](attributes.md), [contractors.md](contractors.md) and [generations.md](generations.md) describe that version.

## Act One: 1947 to 1960 (built, needs playtesting)

**Question: is it fun to choose, and is it fun to read the museum afterwards?**

Seven Cycles. Each has a newspaper, sometimes an event, then the desk:

| On the desk | The choice |
|---|---|
| The corridor | Four people. Talk is free. Two Closed Doors per Cycle. Going back later costs about double |
| Six Missions | What to study, fund, slow, kill, buy, refit and retire. Most Programs bring one either/or question |
| The budget | Money and votes update live. Three of five Blocs must say yes |
| What the Rival sees | Nothing, a boast, or the truth |

After the 1959 budget the war comes to one of three announced Theatres.

**Endings that exist:** victory, the line holds, a costly peace, defeat, fired, convicted, nuclear war. Each also gives the player a fate.

**Done when** three people have played it, want a second try, and can say why they won or lost.

### What the bots show

`npm run sim` prints the current table. Results over 80 campaigns each, when the numbers were last set:

| Style | Holds or better | Defeat | Other |
|---|---|---|---|
| Does nothing new | 0% | 36% | |
| Only the future | 14% | 3% | |
| Only the present | 33% | 0% | |
| Zoo keeper | 30% | 0% | |
| Careful | 56% | 0% | |
| Careful, boasts | 78% | 0% | |
| Careful, corrupt | 54% | 0% | 9% convicted |
| Warmonger | 0% | 3% | 63% nuclear war |

**Worth watching:** boasting may be too good. Nobody human has tested any of this.

## Not built

- **Two losses:** your own economy breaks, and nobody is left to build.
- **Act Two and Act Three,** to complete the 22 Cycles in [campaign.md](campaign.md).
- Sound, a tutorial, and choosing between several saved games.

## Next

1. Playtest Act One and record it in [playtests.md](playtests.md).
2. Fix what that shows.
3. Carry the fleet, debts and Paper Trail into Act Two.

## Code layout

```
src/core/      rules: pure and deterministic
src/content/   people, demands, questions and places, as typed data
src/ui/        the interface and drawings; reads only the filtered view
tools/sim.ts   bot campaigns from the command line
tests/  e2e/
```

The core exposes `newCampaign(seed)`, `decide(state, decision)`, `viewOf(state)` and `assess(state, plan)` for the live ledger. The interface and bots use the same four.

## Decisions for the owner

ADRs 0001, 0004, 0007 and 0015 to 0018 are still proposed. Act One is built as if they were accepted.
