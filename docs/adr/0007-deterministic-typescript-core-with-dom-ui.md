---
status: proposed
---

# Deterministic TypeScript core with a DOM interface

The game is a browser app built with TypeScript, Vite and Vitest. All rules live in a pure core with no DOM, clock or `Math.random`: the same seed and decisions always give the same campaign. The interface is plain HTML and CSS, because the game consists of papers on a desk. Hidden information and delayed consequences are hard to balance by hand, so bots must be able to play thousands of campaigns without a screen.

## Considered Options

- **Godot.** Already used for Atomic Aces, but its strengths are in rendering and physics, and this game is mostly text layout.
- **PixiJS or another canvas renderer.** Useful for effects, but we would have to rebuild text, forms and accessibility.

## Consequences

- A saved game is a seed plus a list of decisions. Changing the rules breaks old saves, which is acceptable until release.
- Visitors are typed data with conditions and effects, so writers can add them without touching the rules.
