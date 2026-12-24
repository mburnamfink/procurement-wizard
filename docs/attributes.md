# Aircraft classes and attributes

What the player can buy, what they can ask for, and how it decides a war. Numbers are starting values. Terms are in [CONTEXT.md](../CONTEXT.md), Bid formulas in [plan.md](plan.md), and companies in [contractors.md](contractors.md).

## Classes

The Arsenal has twelve slots. Every sortie has three Stages: **Reach** the fight, **Fight**, and **Survive**. Each Class needs different Attributes for each. The **Twist** is the change a particular war can bring, and is what hints are for.

| Class | From | Reach | Fight | Survive | Twist |
|---|---|---|---|---|---|
| **Air Superiority Fighter** | 1947 | Range | Max G, Radar | Max G, Top Speed | Night ambushes: Radar decides everything |
| **Interceptor** | 1947 | Climb Rate, Top Speed | Radar, Ceiling | Top Speed | Raiders come in low: Range and Radar |
| **Ground Attack** | 1947 | Short Field | Payload, Navigation | Survivability | No front line: Range |
| **Light High-Altitude Bomber** | 1947 | Range, Top Speed | Payload, Navigation | Ceiling, Top Speed | Missiles: Ceiling is worthless |
| **Heavy High-Altitude Bomber** | 1947 | Range | Payload, Navigation | Ceiling, Countermeasures | A long conventional campaign: Payload, Maintainability |
| **Penetration Bomber** | 1959 | Range | Navigation, Payload | Countermeasures, Top Speed | Dense radar: Stealth |
| **Transport** | 1947 | Range, Short Field | Payload | Survivability | Airlift under siege: Short Field |
| **Air-to-Air Refueling** | 1951 | Range | Payload | Top Speed | Bases lost: Range |
| **AWACS** | 1955 | Range, Ceiling | Radar | Countermeasures | Jamming: Countermeasures |
| **Naval Fighter** | 1947 | Short Field, Range | Radar, Max G | Max G, Top Speed | Missile raids on the fleet: Radar, Climb Rate |
| **Naval Strike** | 1947 | Short Field, Range | Payload, Navigation | Survivability, Top Speed | Night and storms: Navigation |
| **Naval Patrol** | 1947 | Range | Radar, Navigation | Survivability | Quiet submarines: Radar |

### The unglamorous four

Transports, tankers, AWACS and patrol aircraft don't win Conflicts themselves. They multiply everyone else:

- **Refueling** adds to every other Class's Range.
- **AWACS** adds to every fighter's Radar.
- **Transports** decide how long a distant war can last.
- **Patrol** protects the fleet, without which naval Classes can't show up.

No general ever visits to ask for one.

### Twelve slots, too few Programs

A campaign has eleven Programs for twelve Classes. The ones you ignore get Routine Procurement: a mediocre aircraft, usually a generation behind. That is bad but not fatal. There are two ways to cheat:

- **Press another Class into service.** An empty or obsolete slot is filled by the nearest relative at half strength.
- **Run a Joint Program.** One aircraft for two Classes, for the price of one. It must satisfy both Wish Lists, and both Services get to change their minds. This is how you build an F-111.

## Attributes

These are lines on the Requirement, from 0 to 10. A Service's Wish List picks six, usually including two of the three that matter. Levels are relative to the times, as explained in [generations.md](generations.md), so these examples suit a late Cold War fighter.

| Attribute | At 3 | At 6 | At 9 | What it does |
|---|---|---|---|---|
| **Top Speed** | Mach 0.9 | Mach 1.6 | Mach 2.8 | Catches and escapes |
| **Climb Rate** | 6,000 ft/min | 25,000 | 55,000 | Gets up there before the bombs fall |
| **Ceiling** | 40,000 ft | 55,000 ft | 75,000 ft | Above the guns, until missiles arrive |
| **Range** | 250 nm radius | 500 nm | 900 nm | Decides which wars you can attend |
| **Max G** | 4 g | 6.5 g | 9 g | Wins dogfights, dodges missiles |
| **Payload** | 4,000 lb | 10,000 lb | 20,000 lb | Bombs, cargo or fuel |
| **Short Field** | 8,000 ft of concrete | 4,500 ft | Carrier deck or road | Bases close to the war |
| **Survivability** | One bullet | Backup systems | Flies home in pieces | Survives being hit |
| **Radar** (from 1951) | Range to target | Finds aircraft in clear sky | Finds low flyers in clutter | Sees first |
| **Navigation** | Map and stopwatch | Radio beacons | Hits a bridge at night in rain | Finds the target at all |
| **Countermeasures** (from 1959) | Tinfoil | Jams known radars | Jams radars you haven't met yet | Confuses defenses |

Radar, Navigation and Countermeasures replace the old Avionics line. Before a line arrives, its weight passes to the others in its Stage, or to Top Speed if there are none.

## Options

Yes or no, each costing 1 Political Capital to add or remove against the Service's wishes.

| Option | You get | You pay |
|---|---|---|
| **VTOL** (from 1963) | Short Field 10. Flies from anywhere | Half the Payload, −2 Range, +5 workload, and poor Handling |
| **Gun** | Works when missiles don't | +1 workload. From 1955, experts insist it's obsolete |
| **Stealth** (from 1979) | Counts as 9 in Survive | +6 workload, −2 Payload, poor Maintainability, and it's too secret to explain to Congress |

The Gun is a trap with good manners. Leaving it out pleases everyone, and fighters without one lose 2 from Fight until missiles become reliable around 1975.

## Unasked Qualities

No Wish List mentions these. The player has to learn to care.

| Quality | What it does | How you find out if you didn't test |
|---|---|---|
| **Reliability** | Share of aircraft that work on the day | Half the squadron stays on the ground |
| **Handling** | Aircraft and pilots lost in peacetime | Funerals, every Cycle |
| **Maintainability** | Strength in a long Conflict | The first week goes well |
| **Growth** | How slowly the design ages | It can't carry the new radar |

A Bid may hide a **Flaw** in one of these. Underfunded Bids hide more. Testing that quality exposes it.

## Terms

| Term | Effect | The catch |
|---|---|---|
| **Cost Cap** | Excludes Bids quoted above it | Liars quote low, so it screens out honest firms first |
| **Contract type** | Fixed price or cost-plus | Decides who pays for the lies |
| **Delivery Date** | Ready for the next Conflict | Rushing raises the chance of a Flaw |
| **Order Size** | More aircraft, lower unit price, keener Contractors | Commits next Cycle's budget |

## How attributes fight each other

Pushing a line above a Contractor's Strength hurts other lines.

| Pushing this | Hurts |
|---|---|
| Top Speed | Range, Max G |
| Climb Rate | Range, Payload |
| Ceiling | Max G, Payload |
| Range | Max G, Top Speed |
| Max G | Range, Payload |
| Payload | Top Speed, Max G |
| Short Field | Top Speed, Range |
| Survivability | Top Speed, Range |
| Radar | Max G |
| Navigation | nothing but the price |
| Countermeasures | Payload |

- If the hurt line is **blank**, it drops by 0.2 per point of push.
- If the hurt line is **also demanded**, the workload rises by the same amount. That is how an impossible aircraft happens.

Some pairs share the same engineering. If both are demanded, workload falls by half of the smaller push:

- **Top Speed and Climb Rate:** big engines
- **Climb Rate and Max G:** light and powerful
- **Ceiling and Range:** long wings
- **Range and Payload:** big airframe
- **Radar and Navigation:** shared electronics
- **Short Field and Survivability:** built like a tractor

A good Requirement is a *coherent idea of an aircraft*, usually three lines.

## How a sortie is scored

Each Stage is a weighted average of its Attributes, 60/40 when there are two. The mission score is the cube root of Reach × Fight × Survive, multiplied by `0.4 + 0.06 × Reliability`. One terrible Stage ruins the aircraft, which gives the After-Action Report something specific to say: "They arrived on time and found nothing. You removed Radar from the Requirement in 1955."

## Conflicts

A Conflict calls on several Classes at once, and the weakest link is what the newspapers print.

| Conflict | Calls on |
|---|---|
| **Bomber scare** | Interceptor, AWACS, Air Superiority |
| **Distant limited war** | Air Superiority, Ground Attack, Transport, Refueling |
| **Brushfire war** | Ground Attack, Transport, Light Bomber |
| **Naval standoff** | Naval Fighter, Naval Strike, Naval Patrol |
| **Punitive raid** | Penetration Bomber or Naval Strike, Refueling, Air Superiority |
| **Long bombing campaign** | Heavy Bomber, Refueling, Air Superiority |

### How the world changes

- **Surface-to-air missiles, around 1960:** Ceiling stops helping anyone Survive. Both high-altitude bomber Classes are in trouble.
- **Ballistic missiles, around 1963:** bombers matter less in war, but still frighten the Rival.
- **Reliable air-to-air missiles, around 1975:** the experts are finally right about the Gun, twenty years late.
- **Stealth, from 1979:** the Penetration Bomber gets a second life, at a price.

## What the simulation shows

All twelve Classes, eleven Attributes and random Contractors, over about 88,000 Programs per buying habit. Strength assumes a fixed budget. These figures are for a buyer who picks the best Bid after testing.

| Requirement | Strength |
|---|---|
| Six-line Wish List | 1.2 |
| Three lines picked mostly blindly | 2.2 |
| The right three lines, cheapest Bid | 3.5 |
| The right three lines, two tests | 3.8 |

The Requirement remains the most important decision. The value of picking a winner shows up mostly over a career, as described in [contractors.md](contractors.md#what-the-simulation-shows).

Not simulated: Twists, Options, Joint Programs, Conflicts, the support Classes' bonuses, and Unasked Qualities other than Reliability.

## What to build first

M1 is a single Air Superiority Fighter in 1951, with a six-line Wish List and Reliability as the only Unasked Quality. The other Classes arrive in M3.
