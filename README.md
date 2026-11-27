# Deal Radar — Black Friday 2026

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/laithzz21/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/laithzz21/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday / Cyber Monday deal finder with 18 real deals the
author found and checked on 27 November 2026 at Amazon, Best Buy, Target
and Walmart. Every deal shows the product, the store, a link to it at that
store, the sale price, the usual price, the discount, when the price was
checked and where it was read — plus an honest verdict on whether it is
really a deal.

## What it does

- Search deals by product, store or category
- Filter by category, store and minimum discount
- Sort by biggest discount, lowest price, or best verdict
- A "really a deal?" verdict on every deal: a genuine new low, a strong
  price, a decent but small cut, a routine discount, or a was-price to
  double-check — each with the evidence behind it
- A detail page per deal with the full price history note, source and
  store link
- Works from plain static files in `app/` — no build step, no network
  requests, on desktop and on a phone

## Run it

Serve `app/` with any static server and open `index.html`, for example:

```sh
python3 -m http.server 8080 --directory app
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `app/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-frontend.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Deals

All prices were checked on 27 November 2026 (Black Friday) against the
stores' own listings and same-day deals reporting from Tom's Guide,
Benzinga/TradingView, TechRadar and Topsave. Prices can change — the
"checked" time on each deal says exactly when its price was read.
