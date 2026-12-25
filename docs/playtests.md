# Playtests

Newest first. Read before changing rules or numbers.

## Getting a player's log

The browser saves every decision, so a whole campaign can be replayed.

1. On the ending screen, press **Copy the log of this campaign**.
2. Paste it into a file in `docs/playtests/`.
3. Run `npm run replay -- docs/playtests/<file>.json`. It prints each budget, answer and deal, with the true gaps and the Rival's beliefs beside them.

- For an unfinished campaign, open the browser console on the game page and run `copy(localStorage['procurement-wizard-act-one'])`. The last 20 finished ones are in `procurement-wizard-past`.
- The log is `{ rules, seed, log }`, where `log` is the list of `Decision`s given to `decide`.
- It replays only on the rules it was played with. Raise `RULES` in `src/core/rules.ts` when a change breaks old logs, and note the commit here.
- `2-owner-act-one.json` is from rules 1. Replay it from commit `c7268c0`, using the script from the commit after it.

## 2. The owner, first build of Act One

Log: `2-owner-act-one.json`. Ended in The Line Holds, which felt like a win. Would play again.

**What worked**

- Predicting the war. The plan was to be strong at sea and in Airlift, so the Rival would attack the Outer Islands. It did.
- Whitlock, and three lines: the one-word escape instructions, Lyle's "*Excellent* uniforms", and the Admiral on where the Air Force may park.
- Attachment: Monarch was overfunded because the owner likes the XB-70.

**What didn't**

| They said | What the log or code shows |
|---|---|
| Decisions repeat | 11 of 20 answers were to repeated questions. Two came from a bug: answer, then keep the Program warm, and it asks again |
| Free talk gives no information | True. Every fact is behind the Closed Door |
| No idea where we stand before dealing | The corridor comes above the money, votes and Missions |
| The strength bar was opaque | It was the only thing showing what money bought |
| $0.04B doesn't feel real | Buying was 9% of spending, development 56% |
| Bought one Squadron at a time to keep the factory alive | No such rule. The text about closed lines implies one |
| Every plane takes the same time | True: one Cycle per stage. Costs vary, time never does |
| Contracts switch too freely | True: free to change every Cycle |
| A boast is risky for little reward | The one boast failed, and the game never said so |
| Bored from about 1957 | A study begun after 1955 can't be in service by the war |
| Can't tell if one plane beats another | True. There is no comparison |
| Cutting a Mission should bring blowback | A crisis did hit the bomber bases after the bombers were retired, but nothing linked the two |
| The binder line and the Senator fell flat | The binder line was on nine cards and came from no choice. The Senator is a stereotype |

**What changed.** All of it is built in rules version 2. See [rules.md](rules.md).

1. **See clearly.** A briefing before the corridor. Free talk gives one useful, slanted fact. Label the strength bar in words and say what each purchase does. Millions for aircraft, billions for totals. Cost graphs. "Needs a decision" jumps there.
2. **Decide once.** Answers become doctrine for later aircraft. Contracts are fixed when development starts, and switching angers the company.
3. **Compare.** Bring back the Fly-off, and show a new plane beside the one it replaces.
4. **Time matters.** Delays, "one more Cycle" offers, and lines that close without orders.
5. **The Rival acts.** It boasts, people demand an answer, and it exploits a Mission you abandon.
6. **Writing.** No choice, no card line. The Senator tells stories. More Whitlock.

**Lesson:** the player had a good strategy and couldn't see whether it was working. Fix what they can see before changing the numbers.

## Bots, first build of Act One

- A plane in its first months had no strength defined, so the Rival's belief became `NaN`. The war then went to an arbitrary place, and a crisis in those months was always a disaster. A test now checks that every number stays finite.
- With that fixed, the war really does find the weakest Mission, and careful play almost never won. The Rival now builds more slowly.

**Lesson:** distrust balance numbers until something unusual in them has been traced to a rule.

## 1. The owner, first build of M1

**What they said**

- Brutal. Always a generation behind. Not sure it was winnable.
- Every number was obviously a lie as soon as testing began, so none was worth reading.
- The Major and the flight engineer were always the right choice, and the Senator was a trap.
- Most important: no idea how the Requirement affected what was produced. It felt like rolling dice.

**What measurement showed**

- The brochure was inflated on 82% of blank lines and 65% of demanded ones. About half the aircraft hid a Flaw.
- A good result was possible 99% of the time, but only with hindsight.
- The Major was worth about half a generation. Every combination with the Senator was worse than the best clean ones.

**What changed**

- A live staff forecast shows what each edit does before the Requirement is issued. The truth is always inside its ranges, except for hidden Flaws, whose odds are shown.
- The report says what each change was worth.
- Brochures cover only what was demanded, and are shown beside the staff estimate.
- The Major's briefing is free. Five other Visitors compete for two visits.
- A test now reveals everything about one aircraft, instead of one line for all of them.
- The Senator backs a plausible company, and the forecast shows whether it can deliver.
- The Rival is slightly weaker and more predictable, and Flaws are rarer and milder.

**Lesson:** uncertainty is only interesting when the player can see its edges. Hide the outcome, never the mechanism.
