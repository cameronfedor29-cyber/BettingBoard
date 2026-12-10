# BettingBoard

A nightly betting-picks page with a friends pick-em league and a personal tracker.
Information only, not advice. 21+. Problem gambling help: 1-800-GAMBLER.

- `docs/` is the website (GitHub Pages serves this folder).
- `docs/bb-config.js` holds the site's Firebase settings and the host email.
- `firestore.rules` are the database security rules, pasted into the Firebase console.
- `build/` rebuilds `docs/bb-firebase.js` (`npm install`, then `./build.sh`).
- `SETUP.md` is the one-time setup guide.
- `tools/` rebuilds `docs/index.html` from the artifact page (`tools/build_page.sh <artifact.html>`). Change the site by editing the patch scripts there, not `docs/index.html`.
- Betting lines come live from ESPN (DraftKings) in each visitor's browser. To turn them off, add `lines:false` to `docs/bb-config.js`.
- Player props (NBA and NFL) come live from ESPN (DraftKings) in each visitor's browser, with the code in `tools/props_module.js`. NFL props have no prices from ESPN, so the page shows a line with an estimated price. To turn the tab off, add `props:false` to `docs/bb-config.js`.
- On All games, the pick builder has an Add to parlay button. Staged legs sit in a parlay bar, and the parlay goes to My slip as one pick (up to 4 legs, one bet per game). The code is in `tools/gparlay_module.js`, patched in by `tools/patch_gparlay.py`. Parlays of game bets are graded from the final scores the next morning.
- On All games, each game with feed lines shows as a sportsbook-style card: teams stacked, with Spread / Money / Total boxes. Tapping a box opens the pick builder on that bet. Games with no lines, started games and soccer keep the plain row. The code is in `tools/agrid_module.js`, patched in by `tools/patch_agrid.py`.
