# Procurement Wizard

A dark satire about Cold War defense procurement. You buy the aircraft, bargain for the votes, and find out in 1960 whether you predicted the shape of the next war. Then you visit the museum.

Act One, 1947 to 1960, is playable.

```
npm install
npm run dev      # play in the browser
npm run build    # also writes dist/procurement-wizard.html, a single file you can open or share
npm run check    # tests and build
npm run e2e      # plays the built game in Chrome, screenshots go to captures/
npm run replay -- log.json   # retells a saved campaign
npm run sim      # bots play about a thousand campaigns
```

Add `?seed=4` to the address to play a particular campaign.

[docs/rules.md](docs/rules.md) explains the rules and assumptions, with spoilers. [docs/plan.md](docs/plan.md) says what to build next. Terms are in [CONTEXT.md](CONTEXT.md).
