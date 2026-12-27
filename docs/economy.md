# The economy, as formulas

What planes cost, what Congress pays and what has to be matched, for planning a campaign and for balancing. The tables come from the rules: `npm run economy` prints them again, and `npm run economy -- --csv` gives one row a year for plotting. If this page and the code in `src/` disagree, the code is right.

This page has spoilers.

## In short

- **Prices outrun budgets.** From 1949 to 1957 a plain light plane gets about 28% dearer each year, and Congress's budget grows about 18%. So each year's money buys fewer planes: 290 in 1949, about 165 in 1955 and 140 in 1957.
- **After 1957 it levels out.** With no more breakthroughs, prices rise about 6% a year and budgets about 7%.
- **The war keeps growing anyway,** by 50 planes a year. Late wars have to be won with better planes and the ones you already have, not with more new ones.
- **Every plane you keep costs a tenth of its price each year.** Ten years of flying one costs as much as buying it.

## Formulas

`t` is years since 1949, `B` is breakthroughs so far, and `S` is slices of the budget held, from 0 to 10. Money is in millions unless it says otherwise.

| What | Formula |
|---|---|
| Technology | `T = 0.35 t + 1.73 B` |
| Congress's budget | `40 (1 + 0.25 t)(1 + 0.2 B) + 3 (1 + 0.1 t) S` |
| What one slice is worth | `3 (1 + 0.1 t)` a year |
| Upkeep | a tenth of the price of each plane, each year. Half that in the Guard. After five years in service, 20% more for each year |
| Overhaul | a third of what the plane cost, `× (1 + 0.25 t)` |
| Price of a plane | `weight × P(T) + 11 × thrust + 24,000 + equipment`, in dollars, then `+ design bill ÷ planes on order` |
| Plain light plane | `thrust = E(T)`, `weight = 6,700 + 0.62 × thrust` |
| Plain heavy plane | `thrust = 1.2 E(T)`, and 15% more weight |
| Proper tooling | multiplies everything but the design bill by 0.84, plus 0.05 for each later change |
| Equipment bought later than it was new | `× (P(T now) ÷ P(T when new))^0.75` |
| Congress's limit | `1.35 ×` the price of a plain plane with that year's best gun and a gunsight. After each cut: 1.75, 2.3, then 3.2 |
| Planes on order | 800, then 600, 400, 250 and 120 after each cut |
| Buying unfinished | 1.25 times the price |
| Clean sheet | $8M a year for two years, and 2 slices |
| Research | a third of Congress's budget for one year |
| Gadgets' weight, price and time in the hangar | `× 0.96^(t + 2 × years of gadget research)`, for the year the plane was begun |
| First crisis | `150 + 40 t` planes |
| Second crisis | `260 + 60 (t − 1)` planes |
| War | `820 + 50 (year − 1953)` planes, and never fewer than 820. Half go to each kind of war |
| Helping another service | −1 slice for good. If its fight was half of the war, the war is 75% of its size, all of it in the other half |
| Undercutting another service | +1 slice, and 20% of Congress's budget a year. Its fight adds 25% of the usual size to a crisis, or 12.5% of the whole war |
| Chance each year | 10, 25, 45, 70 and 100%, starting again after each fight |

Engine thrust `E`, dollars a pound `P` and wing speed in mph, at each whole level of technology, with straight lines in between:

| T | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Thrust, lb | 5,200 | 7,500 | 13,000 | 15,500 | 16,000 | 17,000 | 19,500 | 23,000 | 24,500 | 26,500 | 28,500 |
| $ a pound | 10 | 12 | 16 | 21 | 26 | 32 | 38 | 44 | 50 | 57 | 64 |
| Wing | 730 | 765 | 805 | 850 | 950 | 1,080 | 1,200 | 1,300 | 1,380 | 1,440 | 1,490 |

## The average campaign

Breakthroughs in 1951, 1954 and 1957, and 6 slices unless it says otherwise. Each breakthrough can be up to a year earlier or later. "Equipped" means the year's best gun, a gunsight, tooling, easy maintenance and the all-moving tail, designed in from the start.

### Prices of a plane begun that year

| Year | Technology | Plain light | Plain heavy | Equipped light | Congress’s limit for it | Plain light, mph | Rival, mph |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1949 | 0.0 | $191k | $224k | $200k | $257k | 680 | 670 |
| 1950 | 0.3 | $211k | $251k | $266k | $312k | 710 | 670 |
| 1951 | 2.4 | $469k | $578k | $561k | $732k | 890 | 670 |
| 1952 | 2.8 | $516k | $639k | $613k | $802k | 913 | 675 |
| 1953 | 3.1 | $559k | $695k | $661k | $868k | 942 | 680 |
| 1954 | 5.2 | $812k | $1,021k | $948k | $1,256k | 1222 | 685 |
| 1955 | 5.6 | $877k | $1,107k | $1,015k | $1,349k | 1274 | 757 |
| 1956 | 5.9 | $946k | $1,196k | $1,148k | $1,547k | 1327 | 828 |
| 1957 | 8.0 | $1,397k | $1,789k | $1,599k | $2,199k | 1572 | 900 |
| 1958 | 8.3 | $1,480k | $1,898k | $1,687k | $2,325k | 1600 | 900 |
| 1959 | 8.7 | $1,567k | $2,012k | $1,775k | $2,453k | 1628 | 1050 |
| 1960 | 9.0 | $1,655k | $2,129k | $1,864k | $2,584k | 1655 | 1200 |
| 1961 | 9.4 | $1,746k | $2,249k | $1,957k | $2,719k | 1678 | 1350 |

### Budgets, and what has to be matched

| Year | 3 slices | 6 slices | 9 slices | Equipped light planes a year, with 6 | First crisis | Second crisis | War |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1949 | $49M | $58M | $67M | 290 | 150 | – | – |
| 1950 | $60M | $70M | $80M | 263 | 190 | 260 | – |
| 1951 | $83M | $94M | $104M | 167 | 230 | 320 | 820 |
| 1952 | $96M | $107M | $119M | 174 | 270 | 380 | 820 |
| 1953 | $109M | $121M | $134M | 183 | 310 | 440 | 820 |
| 1954 | $140M | $153M | $167M | 161 | 350 | 500 | 870 |
| 1955 | $154M | $169M | $183M | 166 | 390 | 560 | 920 |
| 1956 | $169M | $185M | $200M | 161 | 430 | 620 | 970 |
| 1957 | $208M | $224M | $241M | 140 | 470 | 680 | 1020 |
| 1958 | $225M | $242M | $259M | 143 | 510 | 740 | 1070 |
| 1959 | $242M | $260M | $278M | 146 | 550 | 800 | 1120 |
| 1960 | $259M | $278M | $297M | 149 | 590 | 860 | 1170 |
| 1961 | $276M | $296M | $315M | 151 | 630 | 920 | 1220 |

## What this says about the balance

- **The Rival's speed falls behind.** From 1951 a new plain plane is faster than anything it flies. Its Thresher and Harvester are based on real planes, and the player's later planes are not. This matters most in a dogfight, and is one reason late planes feel strong.
- **Breakthrough years are cliffs.** A plane begun in the year of one costs 45 to 120% more than one begun the year before. The budget jumps by a fifth to a third.
- **A slice matters less later.** Going from 3 to 9 adds 37% to the 1949 budget and 14% to the 1961 one.
