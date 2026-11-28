[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kuzan-creator/black-friday-deal-finder-senja/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kuzan-creator/black-friday-deal-finder-senja/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Senja Deals — Black Friday Deal Finder 2026

A static deal-finder site of real Black Friday and Cyber Monday deals, found and
checked by hand on 28 November 2026. Every deal shows its product, store, store
link, sale price, usual price, discount, and when the price was checked — plus an
honest verdict (REAL DEAL / STRONG DEAL / WEAK DEAL) with the evidence behind it.

Search by text, filter by category, store and minimum discount, and sort by biggest
discount, lowest price, highest price, or name. No network requests: the deals live
in `app/deals.js` and the site runs entirely from static files, on desktop and phone.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Or open `app/index.html` directly in a browser. `main.ts` (Node 22) copies `app/`
and `screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01).
