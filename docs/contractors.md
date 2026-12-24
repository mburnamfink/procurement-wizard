# Contractors

Contractors are businesses with their own money, talents and habits. A Bid is as good as what its company put into it. Terms are in [CONTEXT.md](../CONTEXT.md), and the aircraft model is in [attributes.md](attributes.md). Numbers are starting values.

## What a Contractor has

| Property | Meaning | What the player sees |
|---|---|---|
| **Strengths** | Skill in each Attribute, from 1 to 6. Three or so stand out | Reputation, and roughly right |
| **Cash** | What it can spend on Bids and survive on | Annual report: Healthy, Stretched or Desperate |
| **Efficiency** | Engineering produced per dollar, from 0.6 to 1.4 | Hidden. Past Programs give it away |
| **Appetite** | Share of cash it will risk on a Bid | Hinted at by Visitors |
| **Salesmanship** | How much of its Bid money goes to brochures, and how far its Claims stretch | Hidden. Tests expose it |

## How a Bid gets made

1. **Decide whether to bid.** The four Contractors with the best mix of fit and cash enter. Fit is how well their Strengths match the Requirement.
2. **Decide what to invest.** Investment is appetite × cash × fit, and never more than half their cash. Larger orders should attract more.
3. **Split the money.** Salesmanship diverts up to half of it from engineering.
4. **Turn money into engineering.** Efficiency multiplies what is left.
5. **Design the aircraft.** Engineering sets the capacity `K` used in the Bid formulas.

| Quantity | Formula |
|---|---|
| Engineering `E` | `investment × (1 − 0.5 × salesmanship) × efficiency` |
| Capacity `K` | `2 + 2.8 × √E` |
| Chance of a Flaw | `0.9 − 0.06 K`, limited to 15–50% |
| Unit cost | multiplied by `1.15 − 0.15 × efficiency` |

So a rich, wasteful company and a poor, brilliant one can arrive with similar aircraft for different reasons. A desperate company bids thin, hides Flaws and promises the most.

## Money in and out, each Program

| | Amount |
|---|---|
| Overhead | −3 |
| Civilian and export work | +2.25 |
| Investment in a Bid | lost, win or lose |
| Winning | +20, plus or minus the margin on the contract |

A Contractor whose cash runs out goes bankrupt. The richest survivor usually buys what is left.

### Consolidation breeds bloat

Each merger makes the buyer bigger and worse:

- **Efficiency** falls by about a third.
- **Strengths** become the average of the two companies, because the good engineers leave.
- **Overhead** is added together, so the giant needs constant contracts.
- **Salesmanship** rises. It now has an office across the street from yours.

Fewer bidders also means fewer honest ones to compare against. By the 1980s the player may face two giants who both know it.

### Buying in

A company can win with a price below its own cost and recover the money later. Who pays depends on the contract, which the player chooses:

- **Fixed price:** the Contractor eats the overrun, and may come back begging for a bailout or go bankrupt with your aircraft half built.
- **Cost-plus:** the country eats the overrun. Contractors love it and stop trying to save money.

## What the player can do

- **Award contracts.** The strongest tool. Winners grow and losers starve.
- **Company Funding.** Adds to one Contractor's cash. The company decides what to do with it, so money given to an inefficient one mostly disappears.
- **Order Size.** Bigger orders attract bigger investments.
- **Write to someone's Strengths.** Keeps a company alive without appearing to.
- **Allow a merger or a bailout.** Saves the factories and creates a giant you can't say no to.

## The starting six

Names are placeholders.

| Contractor | Strengths | Money | Character |
|---|---|---|---|
| **Halvorsen Aircraft** | Max G, Climb Rate, Handling | Poor, efficient | Honest to a fault. Loses Bids by admitting problems |
| **Meridian Heavy** | Range, Payload, transports and bombers | Rich, wasteful | Too big to fail, and says so |
| **Stratton-Voss** | Top Speed, Ceiling, Stealth | Middling, efficient | Brilliant. Bets the company every time |
| **Tidewater** | Short Field, Survivability, anything naval | Steady, average | Builds bricks that come home |
| **Pell Electric** | Radar, Navigation, Countermeasures | Growing, average | Thinks the airframe is packaging |
| **Amalgamated Dynamics** | None in particular | Rich, wasteful | The best brochures in the business |

## What the simulation shows

I ran 4,000 careers of 22 Programs for each buying habit, with six randomly generated Contractors. Buyers always wrote a good three-line Requirement.

| The player always picks | Late-career strength | Typical companies left | Honest firm survives | Biggest liar survives |
|---|---|---|---|---|
| The cheapest Bid | 3.4 | 2 to 4 | 27% | 81% |
| The best after testing | 3.8 | 2 to 4 | 57% | 50% |
| The poorest company | 2.4 | all 6 | 100% | 100% |

- **Investment works.** What a company puts in strongly predicts how good its aircraft is (correlation about 0.7).
- **You can't have everything.** Keeping every company alive costs about 36% of late-career strength against buying the best.
- **The Award shapes the industry.** Within one Program, perfect knowledge beats buying the cheapest by only 6 to 13%. Over a career, the same habit decides whether honest companies survive.
- **The economy is delicate.** Raising outside income from 2.25 to 2.75 keeps nearly everyone alive, while lowering it to 1.5 usually leaves one or two. Overhead should probably grow with company size to steady this.

### With eleven Programs and mergers

A second run used one Program per Cycle, with the richest company buying each failure. It averaged 3.5 mergers, usually leaving two or three companies.

- **Efficiency losses alone barely hurt.** When the buyer kept the best Strengths of both, late-career aircraft got better unless efficiency fell by 35% per merger, and even then quality only held steady.
- That is why Strengths are averaged in the rules above. This version still needs simulating in M2.

Not simulated: bailouts, Company Funding, contract types and the effect of Order Size. The run assumed the country pays 70% of overruns.
