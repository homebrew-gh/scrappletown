---
title: Nostr for who you are, your own server for what you keep
summary: Why the homebrew apps are moving their data off Nostr relays and onto your own box.
draft: true
---

<!-- Draft: built by `npm start` for preview, left out of the published site until you remove
`draft: true` above. Rename the file to the day you publish it. Adapted from the suite plan. -->

My apps started out storing everything as encrypted Nostr events on a personal relay. It worked,
but it caused more trouble than it solved:

- **Relays aren't storage.** History depends on relays keeping it, which meant backfill,
  rate-limit and private-relay work in every app.
- **Privacy took a pile of machinery.** Keys wrapped to other keys, hashed tags, files encrypted
  before upload, and even then event kinds and timestamps leaked what was logged and when.
- **Deleting is only a request,** and every query runs on the phone after downloading and
  decrypting everything.
- **Households are hard.** Data encrypted to one key can't easily be shared with a partner.

So each app is getting its own server on your box, with SQLite and plain files, and Nostr keeps
the jobs it's good at: **identity** (signing in with your key, signing approvals), **DMs** for
notifications, and **publishing** the things you choose to make public.

## Apps that know about each other

The bigger change is that the apps will link to each other. A home project's plan and
budget live in Cypher Log, what was paid for it in FiatLife and its story in TimeStamp, and each app shows the others' pieces
as live cards. Every fact has exactly one home; the other apps hold a link, never a copy.

## Agents as the glue

When I started these apps, AI agents weren't a thing. Now an agent can answer "is the kitchen
remodel on budget, and when was the furnace last serviced?" by asking each app through its MCP
tools. The rule that keeps that safe: **agents draft, you approve.** Nothing an agent writes takes
effect until you do.

More on the [homebrew suite](/suite/).
