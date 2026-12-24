# Procurement Wizard

A dark satire about Cold War defense procurement. The generals want an aircraft that does everything. You write the Requirement, judge the Bids and live with the result.

The first milestone is playable: one Air Superiority Fighter in 1951.

```
npm install
npm run dev      # play in the browser
npm run build    # also writes dist/procurement-wizard.html, a single file you can open or share
npm run check    # tests and build
npm run e2e      # plays the built game in Chrome, screenshots go to captures/
npm run sim      # bots play thousands of Programs
```

Add `?seed=4` to the address to replay a particular Program.

Start with [docs/plan.md](docs/plan.md). Terms are in [CONTEXT.md](CONTEXT.md).
