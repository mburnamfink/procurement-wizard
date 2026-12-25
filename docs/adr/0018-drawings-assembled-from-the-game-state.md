---
status: proposed
---

# Portraits and planes are simple drawings made from the game state

People and planes get basic graphics, drawn as flat SVG in the browser. A plane is **assembled from its parts**, so the drawing shows the player's compromises: the gun pod, the hook, the bulge where the new radar didn't fit. People get a portrait with a few expressions, and the room changes when the door closes.

This keeps ADR 0007: plain HTML, no rendering engine.

## Considered Options

- **Painted or generated images.** More atmosphere, but every combination of parts would need its own picture, and a consistent style is hard to keep.
- **No graphics.** Cheapest, but players remember a face and a silly silhouette better than a name.

## Consequences

- Style: aircraft recognition charts for planes, and ID-badge photographs for people. Both suit simple shapes and few colors.
- Parts need fixed attachment points, so airframe shapes are limited to a small set.
- Drawings never carry information alone. Everything they show is also in text.
- An ugly plane should look ugly. That is a reward.
