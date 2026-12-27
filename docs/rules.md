# Rules and assumptions of the first game

**This game has been retired.** Act One, 1947 to 1960, was replaced by the one in `src/`. To play or read it, run `git checkout first-game`.

How Act One works, with the real numbers, and what we assumed to get there. It matches rules version 2 (`RULES` in `src/core/rules.ts`). If this page and the code disagree, the code is right and this page needs fixing.

**It contains spoilers.** Section 9 lists what the game hides from the player.

## 1. The game in one minute

- You have **seven budgets**, 1947 to 1959, each covering two years. The war comes in 1961.
- It will be in **one of three places**, named at the start. Each tests two of the six Missions.
- The Rival attacks the place where it **believes** you're weakest. That may not be where you are weakest.
- Each budget needs **three votes of five**.
- You lose early if Trust reaches 0, Tension reaches 100, or a Hearing convicts you.

Each budget runs in this order: newspaper, sometimes an event, then the desk. At the desk you can talk, spend and submit in any order.

## 2. Strength

Everything is measured in **Generations**. 0 is the last war, 1 is an early jet, 2 is supersonic.

- One Squadron's power is `4 ^ quality`. So **four times the aircraft is worth one Generation.**
- A Mission's strength is the total power of its Squadrons, as a logarithm to base 4.
- The **gap** is your strength minus the Rival's.

| Gap | Called | If the war comes |
|---|---|---|
| 1 or more | Well ahead | Victory |
| 0.4 to 1 | Ahead | Victory |
| −0.2 to 0.4 | About even | The line holds |
| −0.5 to −0.2 | Slightly behind | The line holds |
| −1.6 to −0.5 | A generation behind | A costly peace |
| Below −1.6 | Hopelessly behind | Defeat |

The war tests two Missions together: 40% of their average, plus 60% of the weaker one.

| Also changes strength | Effect |
|---|---|
| Teething | New aircraft work at 75%, then 90%, then fully |
| Proven in a foreign war | +0.15 |
| Refit | +0.35, or +0.5 for fighters, interceptors and naval jets once guided rockets exist |
| Readiness | Starts at 90%. Rises 8 points per Cycle to 100% |
| Thin Operations | Saves 30% now. Costs 3 points of readiness at once, then 15, then 25 |

## 3. Money

- **Budget:** $1.25B, plus $20M for each point of Tension. Tension starts at 30, so the first budget is $1.85B. Unspent money is lost.
- **Operations:** $10M per Squadron ($20M for bombers), plus $30M for each type of aircraft you keep. The last part is why a zoo is expensive.
- **Refit:** $20M, plus a quarter of the price of the Squadrons being refitted.
- **Basic Research:** $80M. Raises all later designs a little, with a 40% chance to bring the next Breakthrough two years closer.

| Mission | Development cost | Basic price per Squadron |
|---|---|---|
| Air Superiority | ×1 | $30M |
| Air Defense | ×1 | $30M |
| Bombing | ×1.6 | $80M |
| Close Support | ×0.6 | $20M |
| Naval Aviation | ×1.1 | $30M |
| Airlift | ×0.8 | $40M |

Early jets cost about 10% more than the basic price and supersonic aircraft 50% more. The company, your decisions and any cost overrun change it again.

## 4. Building an aircraft

| Stage | Basic cost | Time | You learn |
|---|---|---|---|
| Study | $50M | One Cycle | A wide estimate |
| Prototype | $130M | One Cycle | A narrower one |
| Development | $300M, times the overrun | One Cycle, or two if late | The exact bill, then the aircraft |

- **Overrun:** development costs between 0.9 and 1.9 times the first estimate, usually near the low end. New technology adds 0.3. Skipping the study adds 0.2.
- **Technology:** supersonic costs 25% more, an ICBM 15%.
- **Half speed** costs 60% per Cycle for two Cycles, so 120% in all. **Keeping warm** costs $20M and stops the clock.
- **Skipping the study** saves two years. The prototype costs 20% more, and the aircraft is likelier to be dear, worse and late.
- A new aircraft arrives with **two Squadrons**, plus any you ordered early.

### Companies

| Company | Overrun | Quality | Price each | Room to grow | Chance of delay |
|---|---|---|---|---|---|
| Meridian Heavy | – | – | +10% | +1 refit | – |
| Stratton-Voss | +0.15 | +0.15 | – | – | +12 points |
| Halvorsen Aircraft | −0.1 | −0.12 | −10% | – | −10 points |

### Decisions are made once

- A Program asks **at most one new question per stage**. Your answer becomes **Doctrine**, even if the budget fails.
- No question is asked twice in a campaign. Later aircraft follow Doctrine at **half the effect**, for better and worse.
- Reversing one costs 1 Trust and affects only aircraft that haven't reached that stage.
- **Contracts** are signed when development starts. Cost-plus is cheaper, but if prices rise you pay 20% more, out of the next budget. Fixed price costs 10% more and passes that risk to the company. If the company is losing money, it's likelier to run late, and may ask for a bailout.
- Changing a signed contract costs 15% of the bill and 0.1 of quality.

### Fly-offs

A Fly-off adds 60% to the prototype. A second company builds one too. You then see tested quality, the exact bill, the price, room to grow and the risk of delay for both, and pick one.

### Delay, and one more Cycle

- The basic chance that development runs late is **15%**. New technology adds 12 points, skipping the study 15, and a losing fixed-price contract 20. A Fly-off removes 5. It stays between 5% and 60%, and the game shows it.
- A late aircraft costs another quarter of its bill. It can be late only once.
- 45% of new aircraft come with an **offer**: for a quarter of the development bill, and no orders this Cycle, every one improves by 0.3.

### Buying

- You can order up to **6** Squadrons of a type, or **10** in each of the last two budgets.
- **Production lines close** if you order none in a Cycle. Improving an aircraft also keeps its line open. Reopening costs $30M plus the price of two Squadrons.
- The last war's aircraft can't be ordered after 1949.
- **Ordering early** means buying before development ends. It costs 20% extra, up to 6 at a time. If the aircraft is late, so are they.

## 5. People

- **Talk is free.** Each visitor tells you one true, useful thing, chosen to suit them.
- You have **two Closed Doors** per Cycle. Behind one you hear a secret, whether or not you take the deal.
- **Going back later** doubles the price (at least $80M), adds to the Paper Trail if the deal was dirty, and costs you one of next Cycle's doors.
- Each Bloc makes one demand per Cycle. A vote you've bought is yours for that Cycle.
- Four or five votes give +1 Trust. **A failed budget** costs 1 Trust, buys nothing, and stops every Program for two years.
- **Breaking a promise** costs 1 Trust and that vote for two Cycles.
- At **5 Paper Trail** there's a Hearing, once. If you deny everything, the chance of conviction is 9% per point of Paper Trail, minus 2% per point of Trust. It's always between 5% and 90%.

## 6. The Rival

- It has 7 Squadrons in each Mission, and 9 in the three it cares about most.
- Its aircraft improve every Cycle: by about 0.28 in the Missions it favors, up to 1.75, and 0.21 in the others, up to 1.35. In Close Support and Airlift it's about 0.18, up to 1.1.
- Each Cycle, what it believes moves **halfway** to the truth.
- **Your Boast,** if believed, adds 1.1 to what it believes. If not, it thinks you're 0.3 weaker than you are. The chance is 80% if you have something new to show and 45% if not, minus 12 points for each earlier Boast. Tension rises by 6 either way.
- **Its Parades:** up to three per campaign. 45% are real and make it 0.35 stronger. One Bloc will vote only for an answer: money, a Boast, or proof that it's a fake. No answer costs 1 Trust, even if you were right to ignore it. Whitlock is always in the corridor, and knows.
- **An empty Mission** costs 1 Trust and 4 Tension every Cycle until something fills it.
- **A Crisis** can strike where it thinks you're weakest. The chance is 14%, plus about 0.3 points per point of Tension, plus 15 if Operations are thin. There are at most three.
- **The reserve:** in 1959 you send it to one place. If the war comes there, you gain 0.3 on the final result. Half the time the Rival notices, and may go elsewhere.

## 7. Endings

- **The war:** Victory, The Line Holds, A Costly Peace or Defeat.
- **Early:** Fired, Convicted or nuclear war. Each lists the decisions that caused it.
- **Your own fate** depends on Trust, Paper Trail and whom you owe.
- Every line on a museum card comes from something you chose, or its result.

## 8. Assumptions

These are design choices, not facts. Change any of them if play says so.

### About the world

| Assumption | Why | How sure |
|---|---|---|
| Quality matters more than numbers, but numbers count | Four to one per Generation is steep enough to make one Generation bad and two a disaster | A guess, tuned by play |
| First estimates are too low | The most consistent finding in the history of procurement. See [research](research/procurement.md) | The direction is sure, the size is a guess |
| Budgets rise with fear | Tension is the main source of money, so safety is expensive | The direction is sure, the amount is a guess |
| Keeping many types is costly | Each needs its own parts, training and mechanics | The direction is sure |
| Idle factories can't simply be restarted | Skilled people leave | The direction is sure, the two-year limit is harsh |
| Rivals show off things that don't exist | In 1955 the Soviets reportedly flew the same few bombers past several times, and helped cause the "bomber gap" | Well-known story, simplified |
| Fixed prices can break companies | They carry the risk of inflation and of their own optimism | The direction is sure |
| Money is in dollars of the day, and too small | Easy to read, and roughly in proportion. Not a real air force's budget | Deliberately wrong |

### About play

- **The shape of the war can be known, but not its place.** You can always plan, and still be outguessed.
- **Uncertainty shows its edges.** The staff may be vague but never wrong. Tests check that every range contains the truth.
- **Only people lie.** The interface never does. The Rival, the companies and the brochures may.
- **The Rival isn't clever.** It doesn't plan ahead or react to your research. It grows at a set pace and looks for weakness.
- **Losing should be your fault.** Luck changes how bad things get, and every bad ending names a decision.
- **Pilots and civilians are never the joke.**

### Left out

Pilots and training, allies who fight, factory capacity, detailed combat, elections, and the performance figures of individual aircraft. "Quality" stands for speed, range, weapons and reliability together.

## 9. What the game hides

- The true overrun and quality of a Program, until it's audited or built.
- Whether a Parade is real. An unproved Parade widens the estimate by the same amount either way, so the numbers don't give it away.
- The Rival's exact strength and beliefs.
- Whether prices will rise. They do in 55% of campaigns, between 1951 and 1955.
- The atomic-powered bomber **never works**. The physicists say one chance in three.

## 10. How well it's balanced

Bots played 80 campaigns in each style (`npm run sim -- 80`).

| Style | Victory | Holds | Costly | Lost |
|---|---|---|---|---|
| Does nothing new | 0% | 0% | 60% | 40% |
| Buys only for the present | 0% | 34% | 66% | 0% |
| Develops only for the future | 0% | 18% | 75% | 8% |
| Zoo keeper | 0% | 29% | 71% | 0% |
| Careful | 0% | 54% | 46% | 0% |
| Careful, boasts | 18% | 48% | 35% | 0% |
| Careful, corrupt | 1% | 33% | 45% | 22% |
| Warmonger | 0% | 1% | 46% | 53% |

What the bots can't tell us:

- **They're poor players.** They don't try to steer the war to a place they've prepared, which is how the owner won. A thoughtful person should do better.
- **Fly-offs, early orders and answering Parades barely change their results.** Either bots use them badly or they're too weak. Watch how people use them.
- **Boasting is still the best single habit.** It may need to be riskier.
- **None of this measures fun.**
