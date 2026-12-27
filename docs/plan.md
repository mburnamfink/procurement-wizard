# Build plan

**The pitch:** you're a Pentagon civilian who buys planes for the Air Force, with a brochure, a drawing and somebody else's money. Keep your promises in the air long enough for some of them to become a real air force, before the war finds out which ones didn't. The Russians are the adversary. The Navy is the enemy.

## The new direction (being prototyped)

After playtest 3 the owner named the fun: **"how much of a janky program can I get in the air and still win with?"** It should feel like spinning plates and vaporware until there's a real air force, or it all crashes down.

| Decided | Where |
|---|---|
| The player is Air Force. The Navy, Army and Missiles are rivals | [ADR 0019](adr/0019-the-player-is-an-air-force-officer.md) |
| Every fix adds weight, and starting again is always possible | [ADR 0024](adr/0024-every-fix-adds-weight.md) |
| No dice after a decision | [ADR 0021](adr/0021-no-dice-after-a-decision.md) |
| Crises aren't announced. Their odds rise each year, and the third is the war | [ADR 0025](adr/0025-crises-are-not-announced.md) |
| One year per turn | ADR 0024 |
| Programs and rivals arrive one at a time | Below |

**Suggested, not decided:** one friend passes a budget ([ADR 0023](adr/0023-one-friend-passes-the-budget.md)), unfinished Programs bring in the money and finishing one ends it, a collapse shakes the others, and this order of arrival:

| Year | Rival | Your new plane | What it teaches |
|---|---|---|---|
| 1947 | None | Fighter | Steering one plane |
| 1949 | Navy | Bomber | Sabotage, both ways |
| 1951 | Army | Close Support or transport | Needing a friend |
| 1955 | Missiles | None, they want one of yours | Giving something up |

**The game in `src/`** (`npm run dev`), which began as the spiral prototype, is one fighter and its replacements, from 1949 to a war on an unknown date. It asks whether "one more fix, ship it, or start again?" is a hard choice every year. The Navy only takes money when nothing is bought. The earlier triangle prototype was played and rejected ([playtest 4](playtests.md)).

Everything below, down to "Next", describes the first game, Act One. It's retired, and is kept under the git tag `first-game`.

The rules, numbers and assumptions are in [rules.md](rules.md). Terms are in [CONTEXT.md](../CONTEXT.md). The whole campaign is in [campaign.md](campaign.md) and the reasons are in [adr/](adr/). The first game, about one Requirement and four Bids, was replaced; it's in git history before the `act-one` branch. [design.md](design.md), [attributes.md](attributes.md), [contractors.md](contractors.md) and [generations.md](generations.md) describe that version.

## Act One: 1947 to 1960 (second version, played by the owner)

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
- Sound, and choosing between several saved games.

## Next

[roadmap.md](roadmap.md) has the way from here to 1995, starting with a pause to play Era 1.

1. Play it and record it in [playtests.md](playtests.md).

## Code layout

[reorganization.md](reorganization.md) has it.

## The next era

The 1960s will be added as one big step, not a gadget at a time. Precision is there for its guided weapons to improve: laser designators, FLIR and moving-map navigation (the owner's list, 2026-12-27).

## Decisions for the owner

ADRs 0001, 0004, 0007, 0015 to 0018 and 0023 are still proposed. Act One was built as if they were accepted.
