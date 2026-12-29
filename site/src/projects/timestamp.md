---
title: TimeStamp
tagline: A dated, permanent history of your life, sealed and kept for good.
highlights:
  - "Everything is kept as plain folders you can open without the app"
  - "Vague dates are fine: “Summer 1987” sits next to yesterday's photos"
  - "Sealed copies of the photos and papers that matter"
  - "Entries link to your home projects and payments in the other apps"
group: memories
order: 1
featured: true
status: Planning
platforms: [StartOS, Docker]
stack: [Go, SQLite, plain folders]
---

TimeStamp is the timeline and diary of the [homebrew suite](/suite/): diary entries, recordings,
photos and documents, each with a date, kept permanently.

- **Plain folders are the record.** Everything is stored as ordinary files you can open without
  the app; SQLite is only the index, and can be rebuilt from the folders.
- **Vague dates are fine.** "Summer 1987" or "before 1902" are first-class dates, so family
  history fits next to yesterday's photos.
- **Sealed copies.** Unlike the other apps, TimeStamp copies on purpose: when an entry links a
  finished home project, it keeps sealed copies of the final photos and invoice.
- **Linked to everything.** An entry can link the [Cypher Log](/projects/cypherlog/) project and
  [FiatLife](/projects/fiatlife/) payments it's about, and shows them as live cards.

It's the first app being built to the suite's interop contract, so it doubles as the reference
for how the other apps share cards, links and change feeds.
