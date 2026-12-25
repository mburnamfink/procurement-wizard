# Build plan

**The pitch:** you buy the aircraft for a war that hasn't happened, with money that depends on people you shouldn't owe. The Rival attacks wherever it *believes* you're weakest. Afterwards there is a museum, and every line on every card is something you did.

The rules, numbers and assumptions are in [rules.md](rules.md). Terms are in [CONTEXT.md](../CONTEXT.md). The whole campaign is in [campaign.md](campaign.md) and the reasons are in [adr/](adr/). The first game, about one Requirement and four Bids, was replaced; it's in git history before the `act-one` branch. [design.md](design.md), [attributes.md](attributes.md), [contractors.md](contractors.md) and [generations.md](generations.md) describe that version.

## Act One: 1947 to 1960 (second version, needs playtesting)

**Question: can players see what their choices do, and are the last budgets as interesting as the first?**

Playtest 2 found a good game that was hard to read. The second version:

1. **See clearly:** a briefing first, useful free talk, a labelled strength scale, planes compared side by side, and what each order would do.
2. **Decide once:** answers become Doctrine, and contracts are signed once.
3. **Compare:** Fly-offs between two companies.
4. **Time matters:** delays, "one more Cycle" offers, production lines that close, and early orders.
5. **The Rival acts:** Parades, punishment for empty Missions, and a reserve to place before the war.

**Endings that exist:** victory, the line holds, a costly peace, defeat, fired, convicted, nuclear war. Each also gives the player a fate.

**Done when** three people have played it, want a second try, can say why they won or lost, and weren't bored in 1957.

Bot results and their limits are in [rules.md](rules.md#10-how-well-its-balanced).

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

The core exposes `newCampaign(seed)`, `decide(state, decision)`, `viewOf(state)` and `assess(state, plan)` for the live ledger. The interface and bots use the same four, plus `warnings`, `afterDeal` and `forecast`, which say what a draft would do.

## Decisions for the owner

ADRs 0001, 0004, 0007 and 0015 to 0018 are still proposed. Act One is built as if they were accepted.
