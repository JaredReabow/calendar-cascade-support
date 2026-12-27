# Website checks

Serve the repository root with `python3 -m http.server 58783 --bind 127.0.0.1`. In this folder, run `npm ci`, `npx playwright install chromium webkit` and `npm test` with Node 18 or later.

To test production, run `SITE_URL=https://jaredreabow.github.io/calendar-cascade-support/ npm test`. The script reads the public pages and plays the video. External purchase and email links stay closed.

The test dependencies are for local verification. The published pages only load local static assets. DM Sans and Instrument Serif are distributed under the licences in `assets/fonts`. The Mac App Store badge comes from [Apple’s marketing tools](https://toolbox.marketingtools.apple.com/).
