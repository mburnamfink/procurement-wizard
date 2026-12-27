# Roadmap to the end of the Cold War

**Status: proposal.** Nothing here is settled. It extends the spiral prototype, and replaces the three acts in [campaign.md](campaign.md) if the owner agrees. History marked * is from memory and needs checking.

## Where we are

The prototype runs from 1949 to a war that has come by about 1963 at the latest. It covers [generation 1 and most of generation 2](generations.md): from an F-86 to something like an F-104.

## The idea

**Three eras, each ending in a war, each playable on its own.** Each takes about as long as today's campaign. What carries over is what you did: planes still in service, promises, people who like or hate you, and Congress's memory of your prices.

Each era keeps the same yearly question, "one more fix, ship it, or start again?", and changes **why it's hard**.

| Era | Years | Planes | Why it's hard | The joke |
|---|---|---|---|---|
| **1. The Spiral** (built) | 1949–61 | Gen 1 and 2: F-86 to F-104 | Every fix adds weight, and the next plane is always better | Everybody has had an idea |
| **2. The Compromise** | 1962–75 | Gen 3: F-4, F-111 | One plane has to suit everybody, and small wars teach the wrong lessons | The missile makes the gun obsolete. The gun comes back |
| **3. The Unaffordable** | 1976–91 | Gen 4 and stealth: F-15, F-16, F-117 | Each plane costs so much that losing one is a scandal | In the end you can afford one plane, and it's perfect |

## What each era adds

Only one or two new rules each, so that a player who knows the last era can start at once.

**Era 2**
- **Joint planes.** The Navy or the Marines will share the bill, and each partner adds demands for as long as they stay. It's the visitor system with more at stake.
- **Ground missiles.** A new threat in every kind of war. The answers are flying low, jamming, or bombing them first, and each costs weight.
- **A small war that doesn't end.** It uses up planes every year, and shows what really works. What it teaches is wrong for the war that ends the era.

**Era 3**
- **Electronics age faster than airframes.** Refits become the main game, and a clean sheet takes four or five years, not two.
- **Stealth.** It's secret, so it takes money you can't explain to Congress.
- **High and low.** A few superb planes with many cheap ones, or neither. This is light against heavy, grown up.
- **The Rival may go broke first.** Outspending it can win without a war, if your own economy lasts.

## How the numbers scale

From [economy.md](economy.md): era 1 prices rise about 28% a year to 1957, and budgets about 18%. That can't go on for 42 years, and it didn't.

- Norman Augustine, who ran a defense company, noticed that fighters cost about four times as much every ten years*. That's **15% a year**. He worked out that by 2054 the whole defense budget would buy one plane.
- **Proposed:** after 1961, plane prices rise 15% a year and budgets 7%. Starting from $2.0M in 1961, an equipped light plane costs about **$14M in 1975 and $130M in 1991**.
- A year's budget would then buy about 55 planes in 1975 and 17 in 1991, where 1961 buys about 150. The Rival's force has to shrink to match: about 1,200 planes in the first war, 450 in the second and 150 in the third.
- Fights then have fewer planes and each loss matters more, which is what era 3 is about.

## The order to build it

| Version | What | Done when |
|---|---|---|
| **v0.3** | Harder, fairer prices, pixel art | Somebody other than the owner loses, and wants another go |
| **v0.4** | Make era 1 last: visitors harder to please, light against heavy a real choice, a first-game guide | Three new players can say why they won or lost |
| **v0.5** | Carry-over: finish era 1 and keep your planes, promises and enemies | A bad 1961 makes an interesting 1962 |
| **v0.6** | Era 2, with joint planes and ground missiles | It's as good as era 1 for somebody who starts there |
| **v0.7** | Era 2's long small war | Players argue about whether they needed a gun |
| **v0.8** | Era 3, with electronics and stealth | One lost plane feels like a disaster |
| **v0.9** | The endings, and the museum of every plane you've built | |
| **v1.0** | Balance, sound, saved games | |

**Don't start era 2 until v0.4 is done.** Everything later is built on era 1's yearly choice, so any weakness in it would be there three times.

## Decisions for the owner

1. **Three eras, or one long campaign?** I suggest eras. One campaign from 1949 to 1991 is 42 turns, about four times today's length.
2. **Still only fighters?** I suggest fighters throughout, with bombers, transports and missiles as rivals for the money. Six missions made Act One hard to read.
3. **Does nuclear war stay as an ending?** Era 3 could use it as the price of being too strong ([ADR 0005](adr/0005-overmatch-is-as-dangerous-as-weakness.md)). The prototype has nothing like it yet.
4. **What happens to Act One in `src/`?** I suggest it stays as it is, and nobody extends it.
