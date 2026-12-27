# A decade on paper: 1965–1975

**Status: proposal, for the owner to judge.** Nothing here is built. It would replace the one-Program Cycle in ADR 0009. The numbers come from a throwaway model, since deleted: `git show 9529a79:prototype/decade/decade.py`.

**The question:** with several programs running, and news arriving as you spend, are the decisions interesting?

## Units (added after the 1969 demo)

The owner asked for **Squadrons** and **billions of dollars**. The tables below still use the first draft's points. To convert: **1 point = $0.02B, and 1 "wing" = 1 Squadron of 24 aircraft.**

| Thing | Points | In the game |
|---|---|---|
| Two-year budget, 1969 | 112 | $2.24B |
| Developing Kestrel, promised / actual | 60 / 130 | $1.2B / $2.6B |
| One Kestrel Squadron | 8 | $0.16B, or $6.7M a plane |
| One Lancer Squadron upgraded | 4 | $0.08B |
| Running one Lancer Squadron for two years | 3 | $0.06B |

The ten Squadrons are the front-line force on the player's desk, not the whole air force.

**Inflation.** Prices are in the money of the day. $1B in 1950 is about $13B in 2025. Prices rose about 60% from 1950 to 1970, then more than doubled from 1970 to 1980. To make it a choice and not arithmetic:

- Each contract is **fixed price** (the Contractor carries inflation, and may go broke) or **cost-plus** (you carry it).
- Slow programs meet more inflation.
- Museum cards also give the price in today's money.

## The rules

A turn is two years. Each turn you get a budget, pay to run the fleet, and split what is left between research, buying and upgrades.

### Planes are airframes carrying parts

Each plane has an airframe, an engine, electronics and weapons, plus **room to grow**, which upgrades use up.

### Technology is slow learning, broken by jumps

- **Learning.** Every kind of part gets a little better each year, by being built and flown. At 1% a year that is about 35% over thirty years. At 3% it is about 140%.
- **Jumps.** Now and then a new kind arrives: turbofans after turbojets, integrated circuits after vacuum tubes. It has a much higher ceiling, but **starts out worse than the mature thing it replaces**: unreliable, expensive and barely understood.
- **So the question is when to jump.** Too early and you pay to teach everyone else. Too late and you own the world's best vacuum tube.
- **Learning comes from use.** Buying some now is also how you get better at it. This gives "buy now" a stake in the future.
- **Planes don't improve by themselves.** Better parts reach the old fleet only when you pay for an upgrade.

### Money

- Budgets follow Tension. You don't set them.
- The CIA can raise Tension for you. That brings money, and makes a crisis likelier.
- The Senator can get you more. In return, a production line in the Senator's state stays open.
- Each plane adds to the running cost. Underfund it and the fleet stops flying, and the Rival may notice.

## The decade

| | 1965 | 1967 | 1969 | 1971 | 1973 | 1975 |
|---|---|---|---|---|---|---|
| Budget | 90 | 100 | 112 | 86 | 72 | 72 |
| Chance of a crisis | 20% | 30% | 50% | 35% | 20% | 30% |
| Strength needed, if the Rival's fighter is real | 10 | 11 | 13 | 16 | 20 | 24 |
| Strength needed, if it is a bluff | 10 | 11 | 12.5 | 13.5 | 14.5 | 15.5 |

You start with ten wings of **Lancers**, strength 1 each. They cost 30 a turn to run, and the old bombers cost 20.

### What is on your desk

| Program | Cost | What you get | Who wants it |
|---|---|---|---|
| **Lancer upgrade** | 12, then 4 a wing | Strength 1.45. Room to grow is then used up | The Analysts |
| **Kestrel**, a new fighter | "60", then 8 a wing | Strength 3 with the new turbofan, 2 with the old engine | The fighter generals |
| **Monarch**, a new bomber | 120 | Replaces the old bombers as the deterrent | The bomber generals |
| **Longbow**, an ICBM: a nuclear missile in a silo | 50 | The same job, for less, if it works | Nobody. It has no pilot |

### 1965: the first stake

All four are cheap to start. That is the trap: 40 or so starts everything, and nobody mentions 1969.

- The Analysts say the upgrade is the best value. They're right, for now.
- The generals say Kestrel will cost 60. It has a 35% chance of being true.
- The CIA has a blurry photograph of a new Rival fighter.

### 1967: a little more

- The first upgraded Lancers fly. They are fine. Nobody holds a ceremony.
- Kestrel's bill rises to 20 this turn.
- A general offers to save you money by closing the pilot school. There is a headquarters he would rather you didn't ask about.

### 1969: the big bet

The budget is at its peak, a crisis is as likely as not, and three pieces of news arrive together:

1. **The turbofan's bench test.** It looks fine 56% of the time. A good engine passes 85% of the time, a dud 10%.
2. **Kestrel's real bill.** One time in four, it is more than double.
3. **The Longbow ICBM's test shot.** It works 65% of the time.

Kestrel now wants 40 or more. You can **press on**, **fit the old engine**, or **kill it** and upgrade every Lancer. Average harm by 1975, where 0 is a perfect decade:

| The news | Chance | Press on | Old engine | Kill it |
|---|---|---|---|---|
| Engine fine, cost bearable, missile works | 27% | **1.1** | 2.1 | 3.6 |
| Engine bad, cost bearable, missile works | 21% | 3.0 | **2.1** | 3.6 |
| Huge overrun, missile works | 16% | 3.8 | 3.8 | **3.6** |
| Engine fine, cost bearable, missile fails | 15% | **7.5** | 8.2 | 9.6 |
| Engine bad, cost bearable, missile fails | 11% | 9.4 | **8.2** | 9.6 |
| Huge overrun, missile fails | 9% | 9.8 | 9.8 | **9.6** |

Every choice is right somewhere. The overrun is close to a coin toss.

### The Senator's offer

The Senator can find you 8 more each turn. That changes the right plan:

- **Without it,** starting both Monarch and Longbow is a mistake. You can't afford to finish either safely.
- **With it,** starting both is the best plan. If Longbow works, you kill Monarch. If Longbow fails, you **kill Kestrel to pay for the bomber**, even when Kestrel is going well.

So corrupt money buys insurance, and one program dies because of another's bad news.

### 1971: the bluff

A defector lands the Rival's new fighter on your runway. It is real 45% of the time. Otherwise it is stainless steel, vacuum tubes and paint.

If it was a bluff, your panic has already been paid for. If you killed Kestrel in 1969 and the threat is real, you feel it now.

### 1973 and 1975: the bill

The budget has fallen by a third, and whatever you bought costs money to run. Four endings, all with the Senator's money:

| What happened | Harm |
|---|---|
| Kestrel came in on cost with a good engine. Ten wings by 1973 | 0.0 |
| Kestrel's bill more than doubled and you pressed on. After the news you spent 116 more, for **half a wing** | 8.5 |
| The same news, but you killed it. Ten wings of upgraded Lancers, and the threat was real | 6.8 |
| The same, but the threat was a bluff | 1.0 |

## What the test showed

- **The first draft failed.** Upgrading and funding everything always won, and reacting to news was worth only 3%. Killing a program freed money with nowhere good to go.
- **This draft is better.** Reacting to news cuts the harm by 16%, or 21% with the Senator's money, compared with the best plan that ignores it.
- **There is no dodge.** Refusing to build Kestrel, or skipping the upgrade, is worse than doing some of each.

## What is still wrong

1. **Cutting operations is never worth it.** It should tempt you in quiet years. It probably needs a delay, so that the saving comes first and the damage two turns later.
2. **The bluff arrives too late.** It rarely changes the 1971 decision. The CIA should give you a doubtful early answer in 1967 or 1969, and let you pay for a better one.
3. **Money piles up after 1973.** New programs need to open in the middle of the decade.
4. **Not in the model yet:** the CIA raising Tension, factions punishing you for a kill, learning from use, and the player bluffing the Rival. Only a new plane's early unreliability is.
5. **The model plays perfectly.** It knows the odds. A person won't, so this shows the choices matter, not that they're fun.

## What the chat demos taught (1969 and 1971)

- The owner enjoyed choosing and reading the museum card **equally**. Every line on a card must come from a real choice.
- The best moment so far was the Senator's scene: a secret, a motive, and an offer with a price.
- **Talking should be free. Getting something should be limited.** (Owner's idea.) Proposed rule: everyone gives their view, their demand and a tell for free. Twice a turn you may close the door, which gets you a secret or a side deal.
- **Never make the player do sums.** Show the money left, the votes and the Paper Trail live, as choices are made.
- A bluff can simply fail. The player should find out from evidence, some turns later.
