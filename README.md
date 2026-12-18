# scrappletown

Source for [scrappletown.com](https://scrappletown.com) (in [`site/`](site/)), plus the suite-level plan and (eventually) the shared interop contract for the homebrew apps:
self-hosted apps that share one Nostr identity, keep their data on your own server, and link to
each other's records, with AI agents as the connective tissue.

- [FiatLife](https://github.com/homebrew-gh/fiatlife): finance
- NoMoXcel: bitcoin buys and UTXOs
- [CypherLog](https://github.com/homebrew-gh/CypherLog): home
- [ERV](https://github.com/homebrew-gh/EnergyRadianceVitality): health
- TimeStamp: timeline and diary (planning)

| File | What |
|------|------|
| [`PLAN.md`](PLAN.md) | End goal, architecture, where each app fits, the interop contract, backend rework, order of work |
| [`site/`](site/) | Source for [scrappletown.com](https://scrappletown.com): what I'm working on, plus posts and updates ([plan](site/PLAN.md)) |

App-specific plans stay in each app's repo; this repo holds what spans them.
