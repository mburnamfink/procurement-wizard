# Every version of the rules

The balance numbers behind each change, newest first. The game began as a prototype called the death spiral. What players will notice is in [CHANGELOG.md](../CHANGELOG.md), and where the numbers come from is in [figures.md](figures.md).

**Question:** is "one more fix, ship it, or start again?" a hard choice every year?

**Left out on purpose:** a second plane, the Army and Missiles, attacking the Navy, inspections, and saving between visits.

**First version:** played by the owner ([playtest 5](playtests.md)). More fun, but silly requests were easy to refuse and the numbers felt arbitrary.

**Art:** two older drawings of the plane were deleted after v0.2, and are in git.

**Thirty-second version (rules 32):** old planes get outrun and wear out ([ADR 0036](adr/0036-old-planes-wear-out.md)). This is also the first time rules 27 to 31 were simulated. Wins over 240 campaigns:

| Bot | Rules 26 | Rules 31 | Outrun only | Worn only | Rules 32 |
|---|---|---|---|---|---|
| Light only | | 59% | 56% | 47% | 44% |
| Heavy only | | 62% | 59% | 49% | 45% |
| Whatever suits | 55% | 70% | 64% | 54% | 51% |
| Suits, but says yes to everybody | | 66% | 61% | 50% | 48% |

The best bot by kind of war, and by the year of the war:

| | Bombers | Dogfight | Long way | Crowded front | Small war | To 1954 | 1955 to 1957 | Later |
|---|---|---|---|---|---|---|---|---|
| Rules 31 | 71% | 53% | 77% | 73% | 76% | 66% | 68% | 73% |
| Rules 32 | 61% | 39% | 60% | 44% | 49% | 66% | 57% | 40% |

It holds 92% of first crises and 82% of second ones. Where another service turned up (215 campaigns), helping wins 58%, leaving alone 51% and undercutting 52%, with 5.2, 6.4 and 6.8 slices at the end.

What else the same bot shows, on the same campaigns:

- **Overhauls are a real choice.** Never doing one wins 47%, doing one when it's worth more than new planes 51%, and doing one whenever possible 46%.
- **Previous generation doesn't pay for the bot.** Told to use it only when every fight ahead was a front or a small war, it won 48%, against 51% without. Told to use it freely, it won 34 to 46%. The bot only draws one plane at a time and can't plan a mix, so this may be the bot.
- **Sending planes to the Guard once they've been worn for two years** wins 46%, so worn planes are still worth keeping.

The simulator now runs in four workers, and gives the same results as in one. At a crowded front, a dollar of a heavy plane is now worth 1.00 to 1.07 of a dollar of a light one, since bombs have to hit, so that test's limit moved from 0.9 to 1.15. Not played yet.

**Thirty-first version (rules 31):** precision, blown flaps and the previous generation ([ADR 0035](adr/0035-precision-and-the-previous-generation.md)). Simulated with rules 32. One calculation set the 250: with $250M, planes begun in 1956 with the best equipment for each fight in 1958 are worth this much.

| | Dogfight | Bombers | Long way | Crowded front | Small war |
|---|---|---|---|---|---|
| New, light | 444 | 761 | 310 | 173 | 76 |
| New, heavy | 228 | 865 | 492 | 188 | 66 |
| Previous generation, light | 318 | 418 | 201 | 236 | 206 |
| Previous generation, heavy | 208 | 520 | 513 | 331 | 226 |

**Thirtieth version (rules 30):** designing in Wings by Earl gives a slice back when the clean sheet starts, so it costs one, not two. It used to give nothing. Waiting for the Senator to ask still gives three. Simulated with rules 32.

**Twenty-ninth version (rules 29):** each crisis settles half of the war, by how it went ([ADR 0034](adr/0034-the-rival-gets-a-vote.md)). Simulated with rules 32.

**Twenty-eighth version (rules 28):** gadgets are a third kind of technology, beside engines and wings. Each year since 1949 takes 4% off a gadget's weight, price and time in the hangar, and a year of gadget research counts as two more. A design keeps the gadgets of the year it was begun. Research also brings the next gadget a year closer. Simulated with rules 32. These are first guesses, and they make equipped planes from the late 1950s about a quarter to a third better off for weight, price and repairs of equipment.

**Twenty-seventh version (rules 27):** the other four Poachers. One turns up in each decade, and never the same one twice, so Special Forces no longer always do. Simulated with rules 32. The size of a claimed fight (a quarter) and the grant (20% of Congress's budget) were set with Special Forces alone.

| Fight | Poacher | Turns up from |
|---|---|---|
| The Long Way | The Navy's supercarrier | 1950 |
| Small War | Special Forces | 1952 |
| Bomber Interception | The Army's missiles | 1953 |
| Crowded Front | The Army's helicopters | 1954 |
| Dogfight | The ICBM | 1955 |

In the 1950s, each comes in that year or one of the next two. In the 1960s, any of the other four comes between 1960 and 1962.

**Twenty-sixth version (rules 26):** four pieces of equipment for the late 1950s. What each does to a plane begun in 1957, against a Gatling gun for the weapons:

| Equipment | Year | Good for | Cost |
|---|---|---|---|
| Atomic rocket | 1957 | Bombers +85% | Dogfight −94%, front −66% |
| Refueling probe | 1957 | The best Long Way plane is worth 42% more per dollar if light, 30% if heavy | A twelfth of Congress's budget |
| Radar missiles | 1958 | Bombers +36% | Dogfight −58%, front −30%. Needs a radar |
| Transistors | 1958 | Everything +15% and small wars +49% on a plane full of equipment, +3% and +9% on a plain one | 3 to 4% on the price |

The probe first went 250 miles and carried 1,500 lb more on light planes too. That made light planes nearly as good as heavy ones on the Long Way, so it was cut. The bots can now choose special weapons for bombers. With that change alone the best one wins 55% of 240 campaigns, and with the new equipment it still wins 55%. Not played yet.

**Twenty-fifth version (rules 25):** slices replace support, and Special Forces turn up between 1952 and 1954 and ask for the small wars ([ADR 0033](adr/0033-slices-and-poachers.md)). The same bot, building whatever suits, in the 232 of 240 campaigns where they appeared before the war:

| Answer | Wins | If a small war was half of the war | If not | Slices at the end | Won with 7 or more |
|---|---|---|---|---|---|
| Help | 55% | 71% | 47% | 5.2 | 19% |
| Leave alone | 53% | 59% | 51% | 5.9 | 27% |
| Undercut | 53% | 55% | 51% | 5.9 | 23% |

In 16% of campaigns, only one of the three answers won: help 6%, leave alone 3%, undercut 7%. The first numbers were very different: undercutting won 16%. A campaign without Special Forces plays exactly as it did under rules 24, checked over 60 seeds. Not played yet.

**Twenty-fourth version (rules 24):** Congress's limit is now 1.35 times a plain plane *with that year's best gun and a gunsight*, and going over it brings a warning first. The order is cut only if the price is still over a year later. With a simple bot that says yes to everybody and fits a bigger engine whenever it can:

| Plane | Cut within a year of arriving, before | Now | Ever cut, before | Now |
|---|---|---|---|---|
| Lancer | 7% | 0% | 69% | 69% |
| Halberd | 64% | 0% | 65% | 39% |
| Partisan | 56% | 0% | 56% | 23% |
| Glaive | 55% | 0% | 57% | 12% |

Technology goes up to level 10 (was 8, reached in 1957). The best bot wins 53% (was 52%). All the numbers for each year are in [economy.md](economy.md). The art is in `art-pixel.ts` and `pixel.css`. Not played yet.

**Twenty-third version (rules 23):** harder. The war is 820 planes in 1953 and 50 more a year (was 620 and 40). The first crisis is 150 planes in 1949 and 40 more a year (was always 170), and the second is 260 in 1950 and 60 more a year (was always 300). `EVEN` was retuned to bring the kinds of war closer together. Over 240 campaigns:

| Bot | Rules 22 | Rules 23 |
|---|---|---|
| Whichever suits | 80% | 52% |
| Always light | 79% | 45% |
| Always heavy | 63% | 39% |
| Whichever suits, and yes to everybody | 76% | 44% |

The best bot wins 40 to 61% of wars that include each kind. It holds 93% of first crises (was 97%) and 82% of second ones (was 91%). Wars from 1958 on are hardest, at 43%. Saying yes to everybody still costs only 8 points, so visitors may be too easy to please. Not played yet.

**Twenty-second version (rules 22, published as v0.2):** heavy planes have a purpose. In rules 21 a plain heavy clean sheet was worth 12 to 56% less per dollar in four of the five wars, and a light one with tanks and racks matched it in the Long Way. Heavy planes now get 20% more thrust than light ones (was 10%), radar worth 1.6 times as much against bombers, 5,000 lb of racks (light ones get 2,500), and half the downtime from gadgets. Load now counts up to twice what's needed (was 1.3 times), so the Long Way is harder to make up for it. Wins over 240 campaigns (`npm run sim:spiral`):

| Bot | Rules 21 | Rules 22 | Heavy planes drawn |
|---|---|---|---|
| Always light | 83% | 79% | 0% |
| Always heavy | 52% | 63% | 100% |
| Whichever suits | 84% | 80% | 14%, now 39% |

In wars that include the Long Way, always heavy now beats always light, 87% to 77%. With bombers it's 79% to 83%, and with a dogfight 27% to 70%. These bots are new, so don't compare them with the figures below. The desk was also split into tabs. Not played yet.

**Twenty-first version (rules 21, published as v0.1):** radar and the range contest were poor choices, and the owner noticed. Averaged over planes of several years and kits:

| Option | Before | Now |
|---|---|---|
| Radar in the Pole | 36% better, 29% dearer | 93% better, 19% dearer |
| Range in the Long Way | 13% better | 35% better, or 80% on a loaded plane |
| Climb in the Long Way | 16% worse | 16% worse, or 27% on a loaded plane |

Without a radar, 35% of planes find a bomber (was half). Range also carries 1,500 lb more and gives the frame 1,500 lb more room; climb takes that room away. The best bot wins 73% (was 71%), and 68 to 77% of each kind of war. It holds a first crisis over the Pole 68% of the time (was 87%). Not played yet.

**Twentieth version (rules 20):** money can be saved for a plane that's being drawn ([ADR 0032](adr/0032-saving-for-the-next-plane.md)), and the campaign ends with the report of an inquiry. The report replays the campaign with one decision changed and gives the facts behind the three that cost most. It also shows what each type cost and was worth, and tries 64 simple plans to say whether the war could have been won. Played: a victory, 1,067 to 740. The owner saved in four of eight years, because the next plane would be much better.

**Nineteenth version (rules 19):** the forecast is now a bar for each kind of fight, in the box where planes are bought, and moves with the slider. The same box says how many more planes it would take, and lists every promise. The clean sheet and research have their own tab. Once the war's two kinds are known, the game says what they mean for buying. The war is 620 planes in 1953 and 40 more a year. Over 240 campaigns the best bot wins 69% with two years of research, 59% with none and 52% if it pays every year. It wins 64 to 75% of each kind of war, and 60 to 94% of each pair. Always yes wins 40%. Played: a costly stalemate, 730 to 740. It felt about fair. The owner bought every plane they could in all eight years, so the slider wasn't yet a decision.

**Eighteenth version (rules 18):** a clean sheet takes two years, was three, and can't be rushed ([ADR 0031](adr/0031-clean-sheets-take-two-years.md)). Saying yes to something already designed in no longer fits it twice. The war is 640 planes in 1953 and 55 more a year. Over 240 campaigns the best bot wins 40% with no research, 52% with two years of it, and 35% if it pays every year. It wins 44 to 59% of each kind of war. Always yes wins 24 to 28%, always no 9 to 11%. Played twice: a humiliating defeat (282 to 695, war in 1954) and a costly stalemate (632 to 970, war in 1959). In the second, none of about 80 other plans won, so the war was too big.

**Seventeenth version (rules 17):** a third of Congress's budget buys a year of research, which brings the next engine or wing breakthrough a year closer ([ADR 0030](adr/0030-research-hurries-breakthroughs.md)). Unfinished planes fight half as well as finished ones. The war is 560 planes in 1953 and 50 more a year. Over 240 campaigns the best bot wins 40% with no research, 48% with two years of it, and 30% if it pays every year. Always yes wins 17 to 18%, always no 5 to 8%. The best bot does slightly better if it never buys unfinished planes. Played: a costly stalemate, 813 to 860. The owner loaded up a plane that was about to be replaced, to win support, and liked it. Three years to design a plane felt too long.

**Sixteenth version (rules 16):** the last war has two halves, one of each kind. Half the Rival's force goes to each, and the player's planes are split for them in the best way. Both halves have to be won. The war is 500 planes in 1953 and 55 more a year. Over 240 campaigns the best bot wins 55%, and between 38% (dogfight) and 74% (small war) of each kind. Always yes wins 39%, always no 16%. The bots almost never end in a Humiliating Defeat. Played: an easy victory, 878 to 720. Years with nothing to buy made unfinished planes an automatic yes.

**Fifteenth version (rules 15):** five kinds of war, each based on a real one, replace range, night, bombers and dirt strips ([ADR 0029](adr/0029-five-kinds-of-war.md)). Planes have Turn, Load and Ready. Over 240 campaigns the best bot wins 46%, holds a stalemate or better in 89%, and wins between 21% (Pole) and 66% (dogfight) of each kind. Always yes wins 30%. Not played yet.

**Twelfth version (rules 12):** the war has three outcomes. Matching the Rival is a Victory, half is a Costly Stalemate, and less is a Humiliating Defeat. That and Congress's support pick one of nine fates. The player is a Pentagon civilian, so the best are Secretary of Defense and Secretary of the Navy (rules 13).

**Eleventh version (rules 11):** planes being refitted are away for the year, and you choose which version goes. The best bot now wins 61% with refits or without. It refits 71% of the time at 10% odds, 21% at 25%, and 5% or less above that. Not played yet.

**Tenth version (rules 10):** no more dead years. When the engineers can't change the plane, the depot can refit the ones in service, one job a year. The next plane can be bought unfinished in its last year of drawing. The Rival's new planes arrive a third at a time, so the war is bigger to make up for it: 300, and 30 more each year after 1953. Over 200 campaigns the best bot wins 68%, about equally in every year after 1954. Always yes wins 43%, always no 10%. Played: the line held ([playtest 12](playtests.md)).

**Ninth version (rules 9):** each breakthrough adds 20% to Congress's base budget. The war starts at 215 and grows by 25 a year after 1953, where it was always 320. A clean sheet owes nothing for what was on the last plane. The Guard swaps old types for newer ones. Every feature has the same layout. Over 400 campaigns the best bot wins 57% (was 32 to 36%), and 37% with only two planes (was 23%). Always yes wins 32%, always no 4%. Played and lost ([playtest 11](playtests.md)).

**Eighth version (rules 8):** promises need a yearly study, because near the war they were free. Played: too punishing ([playtest 10](playtests.md)).

**Seventh version (rules 7):** versions have letters, and old planes have friends, a Guard and a second line ([ADR 0027](adr/0027-old-planes-have-friends.md)). Over 300 campaigns, a bot that keeps old planes wins 29 to 32%, and one that sends them to the Guard wins 29 to 36%. Played and won ([playtest 9](playtests.md)).

**Fourth version (rules 4):** breakthroughs move, the Lancer is light or heavy, add-ons are rebalanced, options show their effect on worth, and the ending says why.

**Third version (rules 3):** support is shown as money and moves the budget less. Gadgets cost more on later planes. Clean sheets show how many you could afford and how many you’d need. The ending replays the campaign with one decision changed (`whatif.ts`). Every decision this year can be undone.

**Second version (rules 2):** real units and equipment. Each plane's worth is speed, climb and guns against the Rival's, multiplied, times the share that can reach the fight.

**Bots, second version** (100 campaigns each, so give or take 10): keeping the first plane never wins, and neither does refusing everyone. A clean sheet with no equipment wins 5%. Restarting in one fixed year wins up to 34%. The best styles win about 40%.

**Bots, third version:** always yes wins 10%, always no 0 to 1%, choosing 22 to 34%. One fixed restart year (1953) still wins 31%, which is a worry.

**Verdict on the second version:** played by the owner ([playtest 6](playtests.md)). It hid that support is money.

**Verdict on the third version:** played ([playtest 7](playtests.md)). The ending said what to change, not why.

**Bots, fourth version:** starting again at each breakthrough wins 38 to 40%, always in 1953 28 to 31%, always yes 12%, always no 0%. Light and heavy come out even.

**Verdict on the fourth version:** "I think that one worked!" ([playtest 8](playtests.md)). Won once, against an early war and a late Thresher, so difficulty isn't settled.
