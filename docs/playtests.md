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

## 15. The owner, v0.2 again

No log.

**What they said**

- Prices don't seem to rise at the right rate. Congress gets angry about overruns at once on the third and fourth planes.
- The look is a default. It should be cute pixel art, like a Japanese role-playing game.
- They'd like formulas for prices and budgets in every year, and a roadmap to the end of the Cold War.

**What the measurements showed**

- Congress's limit was based on a plane with no gun. A light one with normal equipment was at 94 to 102% of it from 1951 on, and a simple bot had 55 to 64% of its later planes cut within a year.

**What changed:** the limit and a warning (rules 24), pixel art, [economy.md](economy.md) and [roadmap.md](roadmap.md).

**Lesson:** a limit has to be set against what players really build.

## 14. The owner, v0.2

[Log](playtests/14-owner-spiral.json), rules 22. **A victory** in 1958: 1,157 against 820, and Secretary of Defense. The third win in a row. Replay it on `v0.2`.

**What they said**

- "The game is now too easy. I've won 3 in a row without thinking much. Admittedly, I'm the designer."
- The new interface looks good.

**What the log showed**

- They had 361 against 170 in the first crisis, and 866 against 300 in the second. A crisis was the same size whenever it came, while the fleet kept growing.
- From 1955 on, they'd have won that year's war without buying anything.
- They bought nearly every plane they could in all ten years, and refused one visitor. Support never fell below 8.
- They built only light planes.

**What changed:** crises grow every year, the war is bigger, and the kinds of war are closer in difficulty. The same decisions still win under rules 23, 1,219 to 1,070, but a war in 1956 would have been lost.

**Lesson:** if the player grows every year, so must every test.

## 13. A playtester and the owner, v0.1

No log.

**What they said**

- The playtester found "Somebody is still standing in your doorway" unintelligible.
- The playtester said there's too much scrolling. The owner agrees that the interface isn't good.
- The owner found light fighters always better than heavy ones: better performance, and cheaper.

**What the measurements showed**

- The desk was 2 to 3 screens long on a computer, and 4 to 5 on a phone.
- Heavy clean sheets were worth less per dollar in every war but the Long Way. A bot that always built light won 83% of campaigns, and one that always built heavy won 52%.

**What changed:** see [the changelog](../CHANGELOG.md).

**Lesson:** a message that stops the player has to say what to do, in plain words. Jokes go somewhere else.

## 5. The owner, first spiral prototype

[Log](playtests/5-owner-spiral.json). A costly peace in 1955: a force worth 37 of their 70, after holding both crises.

**What they said**

- More fun.
- Some requests were too absurd ("Why would I want a PA system?"), and a lot of add-ons seemed dumb.
- Performance and weight felt a little arbitrary. Costs should seem reasonable, for add-ons and whole planes.
- How much were the features "needed for the next war" really needed?

**What the log showed**

- They refused five visitors and ignored two, and never said yes. The spiral never started: the second plane ended lighter than it began.
- Ignoring a visitor was free, while refusing cost support.
- Needed features were useful, never essential. Without radar, the second crisis would still have been held (48 against 45). Without mud wheels, the war force falls from 37 to 27.
- Never starting again would have cost far more: 12, a defeat.

**What changed**

- The reason for a request can be absurd, but the equipment can't. Every request is now something real fighters carried, with a real use.
- Real units, based on published figures for real aircraft.
- Crisis reports say what share of each batch reached the fight, and why the rest didn't.
- Guns improve over time, and the Generals hold a contest for range against climb.
- A visitor has to be answered.

**Lesson:** if a request has no merit, refusing it isn't a decision.

## 6. The owner, second spiral prototype

[Log](playtests/6-owner-spiral.json), rules 2. A costly peace in 1960: 128 of their 320, with three generations of plane.

**What they said**

- "No idea how I could have won. I just couldn't get enough Partisans out to affect the war."
- "I didn't get Support was Money."
- They want an undo button on every decision, and a way to go back to the start of the year.

**What the log showed**

- Two clean sheets cost 6 support and six refusals cost 6 more. They finished on 2 of 10, with $84M to spend in 1960.
- The same campaign, saying yes to visitors from 1952, had $280M that year and won with 354.
- Starting the Partisan a year earlier would have helped less (158, against 130 for a replay of their own choices).

**What changed**

- Support is always shown with its worth in money.
- Yes and no are closer in value. Always saying yes now loses most campaigns.
- Clean sheets say how many a year's budget would buy, and how many it would take.
- The ending shows which decisions would have changed it.
- Undo on every decision, and "Start the year again".

**Lesson:** a cost in points isn't a cost until the player knows what a point buys.

## 7. The owner, third spiral prototype

[Log](playtests/7-owner-spiral.json), rules 3. A costly peace in 1957: 145 of their 320.

**What they said**

- "Still lost. I'm not sure why."
- They like moving the engine improvements from campaign to campaign.
- The first plane should be a choice between a light and a heavy Lancer.
- The add-ons don't seem equal.

**What the log showed**

- They had 339 Halberds, each worth about 0.43 of a Thresher. They'd have needed about 750.
- Climb did most damage (about 11,000 feet a minute against 35,000), then speed (777 mph against 900).
- The Halberd was over its price limit the day it arrived, and Congress cut it three times, to 250.
- Starting it a year later, with tooling, would have won with 370. The ending said so, but not why.
- The add-ons weren't equal. Tooling and the gunsight were always right, the Bomb racks lost a third of a plane's value, and the tail did nothing.

**What changed**

- The ending explains the loss before it suggests changes.
- Every option shows what it does to a plane's worth in the fights that may be coming, next to what it does to the price.
- Breakthroughs arrive in different years each campaign, with a rumor beforehand ([ADR 0026](adr/0026-breakthroughs-move.md)).
- The first decision is a light or a heavy Lancer.
- Tooling now makes later changes dearer. The tail matters above 800 mph. Armor wins fights and saves more planes. General Oakes pays more and borrows less. Guns, sight and missiles cost more.

**Lesson:** "what would have won" doesn't answer "why did I lose".

## 8. The owner, fourth spiral prototype

[Log](playtests/8-owner-spiral.json), rules 4. **A victory** in 1955: 1,330 against 320, with two generations of plane. The first win on this design.

**What they said**

- "I think that one worked!"
- Show how many of the enemy were shot down, and what was lost, in each crisis.
- Keep the key numbers for the next crisis, and Congress's limit, in sight without scrolling.

**What the log showed**

- They started the Halberd in 1950, the year of the first breakthrough, and it arrived in 1953.
- They answered every visitor and said yes to most, finishing on 8 support.
- The Rival was unlucky: its Thresher was due in 1956, a year after the war, so 600 Halberds met Scythes. Each was worth more than two.

**What changed**

- Crisis reports and the ending count what each side lost.
- A pinned strip shows what the next fight needs, how near the plane is, its price against Congress's limit, and the money left.
- A batch can't lose more than 6 in 10 of the planes that reached the fight, or 1 in 4 in a win. It could lose more than got there before.

### After playtest 8

The owner found retiring old planes too easy. In that campaign, 407 Lancers went in three clicks: $10M saved, 7% of the force lost, no support lost, and no crews to feel bad about. They turned down giving old planes to the Army, and asked for promises about the next model, the Guard, and good planes protecting old ones. See [ADR 0027](adr/0027-old-planes-have-friends.md).

## 9. The owner, seventh spiral prototype

[Log](playtests/9-owner-spiral.json), rules 7. **A victory** in 1957: 465 against 320, with three generations. They were beaten in the second crisis on the way (32 of 190).

**What they said**

- "We're getting closer."
- The box for retiring planes was hard to read, because it was covered up.
- "I could promise people the MOON by 1958, and it wouldn't matter since I knew war would come by then."

**What the log showed**

- They went into the war holding three promises due in 1959 and 1960. In the last year they scrapped three versions of Lancer on promises alone.
- A no costs money at once, because support sets this year's budget. A promise cost nothing until it was broken, so near the war it was always right.

**What changed**

- Every open promise needs a study, paid each year from now until it's kept. Each costs more than the last, and only the first is cheaper that year than saying no. In this campaign's last year, promising everything went from the best choice (465, against 441 for refusing) to the worst (402 against 424).
- The budget panel no longer follows the page down and covers the planes in service.

**Lesson:** a cost that arrives after the game ends isn't a cost.

## 10. The owner, eighth spiral prototype

No log.

**What they said**

- Too punishing. "If the war comes before Plane 3, you're doomed. Budgets don't grow with plane costs."
- Retiring planes from the Guard didn't matter: about $5M saved, and about $5M of support lost.
- "I think promises should expire at some point. They're happy you put it on *this* plane, the next plane can be different."
- The feature boxes should line up: name and who it's promised to, then the numbers, then the description.

**What the bots showed**

- A new plane's price rises about sevenfold from 1949 to 1957. The budget rose less than threefold.
- The best bot won 23% of wars fought with two planes, and 35% with three. The war was 320 planes whenever it came.

**What changed**

- Congress pays 20% more after each breakthrough.
- The war is 215 planes in 1953, and 25 more each year after.
- A yes lasts for one plane. Only open promises carry over to a clean sheet.
- Planes in the Guard can't be scrapped. Sending a newer type replaces the older one.

**To watch:** the best bot now wins 57%, up from 32%. This may have gone too far.

## 11. The owner, ninth spiral prototype

[Log](playtests/11-owner-spiral.json), rules 9. **A defeat** in 1957: 26 against 315, a year before the third plane was ready. Both earlier crises were won.

**What they said**

- "I felt pretty good about this one, until I got jumped at the end with the War before my third plane was ready. Feels unfair that I couldn't do anything about this."
- "There are dead years when the last version is out of production and I can't yet build the new one."

**What the log showed**

- In 1957 they had $188M and nothing to buy. 1952 and 1953 were empty too.
- 583 Halberds could fly, but only 77 got there. The war was far away and at night, and the Halberd had no range and no second crewman.
- The war came at 10% odds, the year after the second crisis.
- Winning both crises made the Harvester arrive a year sooner. The Rival's whole force changed that year, and a Halberd went from 0.94 of an enemy plane to 0.34.
- Rushing the Partisan in 1955 was possible, and wouldn't have been enough.

**What changed** ([ADR 0028](adr/0028-no-dead-years.md))

- The depot can refit planes in service when the engineers are busy or the line has closed.
- The next plane can be bought unfinished, a year early.
- The Rival's new planes arrive a third at a time.
- The war is 300 planes in 1953, and 30 more each year after.

**Lesson:** the player can lose to bad luck, but not with a full budget and no buttons.

## 12. The owner, tenth spiral prototype

[Log](playtests/12-owner-spiral.json), rules 10. **The line held** in 1957: 282 against 420, and Chief of Staff. Both earlier crises were won.

**What they said**

- "The only 'no-duh' choice was upgrades." We took this to mean refits.

**What the log showed**

- They refitted in both years they could. In 1956, drop tanks for every Halberd cost $5M and added 43%. In 1953, wheels cost $13M and could more than double the fleet's worth.
- They bought unfinished planes twice: 79, then 11.

**What changed**

- Planes being refitted are at the depot for the year, and can't fight.
- The player chooses one version to send, or all of them.

**Lesson:** if a choice is automatic, don't raise its price. Make it cost something the player is already worried about.

## 4. The owner, triangle prototype

No log. Played several times.

**What they said**

- Compelling enough to repeat, and about the right level of complexity, but not what they wanted.
- Building for the war and ignoring promises was clearly best. They couldn't tell whether breaking a promise cost anything.
- No sense of trade-offs: there simply weren't enough points for everything.
- The triangle was more confusing than expected.
- The engine surprise was "ah, this bullshit again" after the first time.
- Two-year turns are confusing for no reason.

**What the rules really did**

- Each promised point paid $18M every budget, kept or not. Only two inspections ever checked, on one quality each.
- The war added up missing points, so until a quality had enough, it made no difference where a point went.
- Bots that built only for the war won 73% of campaigns. This was known before the owner played.

**What changed:** the triangle was replaced by weight, price and clean sheets ([ADR 0024](adr/0024-every-fix-adds-weight.md)), and crises stopped being announced ([ADR 0025](adr/0025-crises-are-not-announced.md)).

**Lesson:** if bots find one style that wins most of the time, fix it before asking anyone to play. A surprise that always happens isn't one.

## 3. The owner, second build of Act One

Log: `3-owner-act-one.json`, rules 2, commit `92f7149`. Victory at the Straits, "pretty easily".

**What they said**

- The plan: naval aviation would matter, so let the Rival think ours was poor, then make it strong.
- It's too easy to ignore the planes that won't be used.
- Go back to the core: "find the fun" and "a series of interesting decisions".

**What the log shows**

- Naval Aviation was in two of the three possible wars, and all three were named in 1947.
- The trick cost nothing. No lie was told about Naval Aviation. The Rival's belief moves halfway to the truth each Cycle, so a late build-up is always a surprise. Larger orders in the last two budgets, added in rules 2, made that easier.
- Air Defense and Bombing ended a full Generation behind. The price was one lost crisis and 1 Trust, and Trust still ended at 10.
- Changing one decision at a time and replaying the rest: of 53 changes that could be tested, 1 changed the ending (no Drayman order in 1955) and 1 moved the war, which was still won. Another 32 couldn't be replayed, mostly because the budget no longer balanced.

**What the owner said the fun is**

Not the bait itself, but "how much of a janky program can I get in the air and still win with?" The direction that followed is in [plan.md](plan.md) and ADRs 0019 to 0023.

**Lesson:** rules 2 made choices easier to read and added more of them, but few mattered. Count the decisions that change the outcome, not the decisions.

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
