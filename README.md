# BettingBoard

A nightly betting-picks page with a friends pick-em league and a personal tracker.
Information only, not advice. 21+. Problem gambling help: 1-800-GAMBLER.

- `docs/` is the website (GitHub Pages serves this folder).
- `docs/bb-config.js` holds the site's Firebase settings and the host email.
- `firestore.rules` are the database security rules, pasted into the Firebase console.
- `build/` rebuilds `docs/bb-firebase.js` (`npm install`, then `./build.sh`).
- `SETUP.md` is the one-time setup guide.
