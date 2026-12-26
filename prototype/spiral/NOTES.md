# Prototype: the death spiral

Throwaway. Run `npm run prototype`. Rules are in `model.ts`, the page is in `main.ts`, and sources are in `FIGURES.md`.

**Question:** is "one more fix, ship it, or start again?" a hard choice every year?

**Left out on purpose:** a second plane, the Army and Missiles, attacking the Navy, inspections, and saving between visits.

**First version:** played by the owner ([playtest 5](../../docs/playtests.md)). More fun, but silly requests were easy to refuse and the numbers felt arbitrary.

**Third version (rules 3):** support is shown as money and moves the budget less. Gadgets cost more on later planes. Clean sheets show how many you could afford and how many you’d need. The ending replays the campaign with one decision changed (`whatif.ts`). Every decision this year can be undone.

**Second version (rules 2):** real units and equipment. Each plane's worth is speed, climb and guns against the Rival's, multiplied, times the share that can reach the fight.

**Bots, second version** (100 campaigns each, so give or take 10): keeping the first plane never wins, and neither does refusing everyone. A clean sheet with no equipment wins 5%. Restarting in one fixed year wins up to 34%. The best styles win about 40%.

**Bots, third version:** always yes wins 10%, always no 0 to 1%, choosing 22 to 34%. One fixed restart year (1953) still wins 31%, which is a worry.

**Verdict on the second version:** played by the owner ([playtest 6](../../docs/playtests.md)). It hid that support is money.

**Verdict on the third version:** not played yet.
