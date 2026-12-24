---
status: proposed
---

# Show Claims, hide truth, explain afterwards

The player sees what an official would see: budget, Political Capital, Standing, documents and Claims. True performance, Need, Contractor honesty, Tension and Strain stay hidden, and are hinted at through Visitors, tests and newspapers. When a decision comes due, the After-Action Report reveals the relevant truth and names the decisions that caused it. Consequences in this game arrive years late, so without that explanation they would look like bad luck.

The first playtest showed that hiding too much destroys the game: if no number can be trusted, no decision matters. So the *mechanism* is always visible. An honest staff forecast shows how each change to the Requirement affects the result, as ranges that contain the truth. What stays hidden is where in the range it falls, and whether there is a Flaw.

## Considered Options

- **Show everything.** Turns the game into an optimization puzzle and removes the reason for a Fly-off.
- **Hide everything, as Reigns mostly does.** Atmospheric, but the player can't learn to play better.

## Consequences

- The simulation must record causes as it runs. Explanations cannot be reconstructed later from final numbers.
- UI code must read a filtered view of the state, so that hidden values can't leak out by accident.
