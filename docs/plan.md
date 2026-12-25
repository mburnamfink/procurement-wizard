# Build plan

> **Under review.** The owner has accepted ADRs 0011 to 0014, a redesign. This plan still describes the old game, as built, and must be rewritten. ADRs 0015 to 0018 are proposed.

This turns [design.md](design.md) into something buildable. Terms are defined in [CONTEXT.md](../CONTEXT.md), the aircraft model is in [attributes.md](attributes.md), the companies are in [contractors.md](contractors.md), the historical baseline is in [generations.md](generations.md), and the reasons for the main choices are in [adr/](adr/). Each ADR is marked proposed or accepted.

**The pitch:** the generals want an aircraft that does everything. You know it will be a disaster. Fixing the paperwork takes political capital, and the only people offering any are the ones you shouldn't owe.

## One Cycle

A campaign has 11 Cycles, from 1947 to 1991. Each has six steps.

1. **Newspaper.** Results of earlier decisions, plus hints about Tension, Strain and the next war.
2. **Open a Program.** Choose which of the twelve Classes to work on. The rest get Routine Procurement.
3. **Visitors and money.** Six are waiting and you can see four. They bring warnings, requests and offers. Split development money between Basic Research and Company Funding.
4. **Requirement.** Spend Political Capital to change the Wish List, then issue it. The Service may come back later with new demands.
5. **Fly-off and Award.** Compare the Bids with your staff's estimates, flight-test one aircraft, and pick a winner and an order size.
6. **Consequences.** Patrons react, Contractors gain or lose money, and a Conflict may break out.

### Worked example

The Air Service wants an Air Superiority Fighter with Top Speed 8, Climb Rate 7, Range 7, Max G 6, Payload 7 and Radar 8. A visiting pilot describes friends shot down far from home by aircraft they never saw, so you want Range, Max G and Radar. You have 4 Political Capital, enough to delete Top Speed, Climb Rate and Payload. The staff forecast improves with each cut. That leaves you 1 to resist with if the Service changes its mind.

A senator offers 2 more if the contract goes to a plant in their district. That plant belongs to the Contractor with the best brochures. You can take the deal and lose your free choice at the Award, or refuse it and spend everything you have. You can also issue the Wish List unchanged, which pleases the generals and buys a bad aircraft.

## Rules, first version

All numbers are starting values, to be changed on evidence. Attributes and Reliability run from 0 to 10.

### Requirement

- The Wish List sets six Attributes between 6 and 8.
- Deleting, lowering or raising one line costs 1 Political Capital. So does adding a Cost Cap, which excludes any Bid quoted above it.
- A deleted line becomes a Blank Line: its true value is half the Contractor's Strength plus a random 0.5 to 2.5, reduced by trade-offs and raised by the State of the Art.
- Requirement Creep: after issue, the Service may demand one Blank Line be filled at 6 to 8. Refusing costs 1 Political Capital.
- You start with 4 Political Capital and gain 1 each Cycle. Favors give 1 or 2 each. Each point is owed by a named person and vanishes if they lose power.
- Reliability never appears on the form. You have to learn to care about it.

### Bids

Each Contractor has a Strength per Attribute (1 to 6) and a Salesmanship from 0 to 1. Its engineering capacity `K` comes from what it invests, as described in [contractors.md](contractors.md).

| Quantity | Formula |
|---|---|
| Gap per Attribute | `max(0, threshold − Strength)` |
| Demand `D` | sum of the gaps, plus conflicts and minus helpful pairs (see [attributes.md](attributes.md)) |
| Overreach `O` | `max(0, D − K)` |
| True performance | `max(Strength, threshold)`, minus a share of `O` in proportion to that gap |
| Reliability | random from 6 to 7.5, minus `0.5 O`, minus 3.5 if it has a Flaw; limited to 1–9 |
| True unit cost | `10 × (1 + 0.025 D + 0.08 O)`, adjusted for Efficiency |
| Claim | true performance plus `Salesmanship ×` the shortfall |
| Quoted price | `true cost × 1.12 × (1 − 0.3 × Salesmanship)` |

A Bid is eligible if every Claim is within 2 of its threshold. A stricter rule left fewer than two eligible Bids on average. If none is eligible, all are admitted under a waiver. A flight test reveals everything about one aircraft, including any Flaw.

### Staff forecast

While the player edits, the staff estimate what every company would build: ranges for each Attribute and Stage, workload, Flaw odds and the likely gap to the Rival. The truth is always inside the ranges, unless there is a Flaw. An audit makes them much narrower.

### Research and funding

- Basic Research raises every Contractor's Strengths, one or more Cycles after it is paid for. Wish Lists rise with it.
- Company Funding adds to one Contractor's cash. The company decides how to spend it.
- A small rise in the State of the Art happens anyway.

### Arsenal and Conflict

- Effectiveness comes from three Stages (Reach, Fight, Survive) and Reliability, as described in [attributes.md](attributes.md).
- Need is the Conflict that is coming and its Twist, which together decide the Attributes each Stage uses.
- Strength in a Class is effectiveness times `√(units delivered / units planned)`. Overruns reduce the units delivered.
- When a new generation arrives, everything in service drops 3 levels. One generation behind is bad, and two is a disaster ([generations.md](generations.md)).
- A Conflict compares strength with the Rival's in several Classes. The larger the lead, the likelier the win.

### World and endings

Tension and Strain run from 0 to 100. Both rise with the player's lead, and Tension rises faster when the lead is in Bombers. Strain also rises with the player's spending.

| Ending | Trigger |
|---|---|
| Fired | Standing with any Patron reaches 0 |
| Prison | A Hearing goes badly with a long Paper Trail |
| Defeat | Three Disasters. Costly wars hurt, but don't count |
| Thermonuclear war | Tension reaches 100 |
| The Rival collapses | Strain reaches 100 first |
| Retirement | You reach 1991. A Contractor's board seat awaits, if you were helpful |

## What simulation has shown so far

Results for the current aircraft model are in [attributes.md](attributes.md#what-the-simulation-shows). In short, a coherent three-line Requirement clearly wins. Judging Bids is worth only 6 to 13% within one Program, but over a career it decides which companies survive ([contractors.md](contractors.md#what-the-simulation-shows)).

Two results come from an earlier five-Attribute model and need rechecking:

- **Requirement Creep hurts.** One added line cut the value of a good Requirement by 26%.
- **Research outclassed Company Funding,** adding 18% against 3%. The two weren't priced against each other, and Wish Lists didn't rise.

Political Capital, Cost Caps and Conflicts have not been simulated.

## Milestones

Each one ends with something to play or measure. Don't start the next until its question is answered.

### M1: One Program (second version, needs playtesting)

**Question: is it fun to edit a Requirement and judge the Bids?**

- Project scaffold, seeded random numbers, and the Requirement, Bid, Fly-off and Award rules.
- One plain HTML screen: Wish List, Political Capital, live staff forecast, four Bids, a flight test, Award, and a report showing what each change was worth.
- A free briefing on the coming war, and five Visitors, of whom you can see two.
- One 1951 Air Superiority Fighter with a six-line Wish List, four Contractors with cash and Efficiency, Blank Lines, trade-offs, Reliability Flaws, the Cost Cap and one Requirement Creep event.
- Bots: rubber-stamper, blind cutter, blank form, cheapest and careful.

**Done when** the careful bot clearly beats the others, players find the choice of winner hard, and three people have played it. Stop and redesign if they don't want a second try.

**Bot results,** 300 Programs each. The gap is in generations against the Rival. See [playtests.md](playtests.md) for what changed and why.

| Player | Gap | Triumph | Even | Costly | Disaster |
|---|---|---|---|---|---|
| Issues the Wish List, buys the cheapest | −1.10 | 0% | 3% | 95% | 2% |
| Newcomer: strikes three junk lines | −0.02 | 24% | 54% | 22% | 0% |
| Careful, sees nobody | +0.33 | 48% | 42% | 10% | 0% |
| Careful, plus any one Visitor | +0.34 to +0.47 | 46–54% | 38–46% | 5–9% | 0% |

**Known gaps:** the Paper Trail and Standing are tracked but have no consequences until M2, and a refused or ignored Visitor doesn't come back.

### M2: A career

**Question: does owing people create real dilemmas?**

- Five linked Cycles with four or five Classes, with Standing, Political Capital that can be lost, Obligations, Paper Trail and Hearings.
- Basic Research, Company Funding, and Contractor finances, including bankruptcy, bailouts, and mergers that make companies bloated.
- About 20 Visitors, written as data.

**Done when** clean and corrupt bots can both finish, neither dominates, and playtesters disagree about which favors were worth it.

### M3: The world answers

**Question: do players understand why they won or lost?**

- All twelve Classes, Twists, Joint Programs and Options.
- The remaining Attributes and Unasked Qualities.
- Aging Arsenal, Conflicts, After-Action Reports, newspapers, Tension, Strain and all endings.
- The full 11 Cycles.

**Done when** bots reach every ending, no single strategy wins most campaigns, and playtesters can explain their own ending.

### M4: Disruption

- Speculative technologies, some of which never work.
- Missiles making a Class obsolete, the superior foreign aircraft, and export sales with blowback.
- About 60 Visitors, enough that a second campaign feels different.

### M5: Presentation

- Desk art, stamps, sound, brochures, tutorial, saves and accessibility.

## Code layout

```
src/core/      rules: pure and deterministic
src/content/   Visitors, Contractors, newspaper text as typed data
src/ui/        HTML interface, reads only the filtered view
tools/sim.ts   bot campaigns from the command line
tests/
```

The core exposes three functions: `newCampaign(seed)`, `decide(state, decision)` and `viewOf(state)`. The interface and the bots use the same three, and neither sees hidden values.

## Tone

The joke is always on the system and on the player's part in it. Pilots, civilians and victims of exported weapons are never the punchline. Reports about them should be short, factual and not funny.

## Decisions for the owner

1. **Is M1 fun?** Play it several times. This decides everything else.
2. **Remaining proposed ADRs.** 0001 (setting), 0004 (hidden information), 0006 (no clock) and 0007 (technology).
