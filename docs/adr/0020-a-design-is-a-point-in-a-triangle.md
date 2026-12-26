---
status: superseded by ADR-0024
---

# A design is a point in a triangle, and demands are walls

Six Missions with many attributes were too much to follow, and a single quality number was too little. Each class of aircraft now trades three qualities against each other. A design has a number of points to divide between them, and money makes the triangle bigger. A multirole aircraft that does everything exists, and it costs the moon.

A demand or promise is a wall: "at least this fast". Visitors mostly come to push walls inward. When the walls leave no space, the player has promised a plane that can't exist, which is what vaporware is.

| Class | The trade |
|---|---|
| Fighter | Speed, agility, range |
| Bomber | Range, load, getting through |
| Transport | Load, range, rough runways |
| Close Support | Toughness, firepower, time overhead |
| Air Defense | Climb, radar, range |

## Considered Options

- **A road with forks and exits.** Easy to read, but we would write the route and the player would follow it.
- **The plane as a board of parts that don't fit.** Funny and visible, but it could become a packing puzzle. The drawing should still show the damage.
- **A dot chasing a star on a two-axis map.** Replaced by the triangle, which has room for three qualities and gives visitors something to push.

## Consequences

- Each extra point costs more than the last. Basic Research gives later designs more points for the same money.
- Cutting a corner gives a point now and a named fault, which hurts only in certain conditions. Jank is chosen.
- Changing direction costs money, because the distance already covered is wasted.
- The war is also a set of walls, and not the same ones. A plane can break every promise and still be the one that was needed.
- How this fits with airframes and parts (ADR 0014) is open.
