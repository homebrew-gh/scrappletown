---
title: The homebrew suite
tagline: Personal apps that know about each other, on a server you own.
layout: project.njk
permalink: /suite/
status: Planning
platforms: [StartOS, Docker]
stack: [Nostr, MCP, SQLite, HTTP]
---

The suite is the idea that ties [FiatLife](/projects/fiatlife/), [NoMoXcel](/projects/nomoxcel/),
[ERV](/projects/erv/), [Cypher Log](/projects/cypherlog/), [TimeStamp](/projects/timestamp/) and
[Plop](/projects/plop/) together. Each app keeps its own records on your own box, and each shows
live links to the others' records where they're related.

- **One identity.** Your Nostr key signs you in to every app. It never leaves your signer.
- **Your own server.** Each app keeps its data in its own SQLite database and files on your StartOS box.
- **Link, don't copy.** Every fact has one home. A home project's plan and budget live in
  Cypher Log, what was paid for it in FiatLife and its story in TimeStamp, and each app shows the
  others' pieces as cards.
- **Agents draft, you approve.** An AI agent works across every app through each app's MCP tools,
  but nothing it writes takes effect until you approve it. [Plop](/projects/plop/) sits in front
  as the two-way dropbox and dispatch tray — handing files and reusable tag instructions to your
  agent and catching finished documents without ever holding keys to the other apps.
- **Any piece can be left out.** Every app works on its own.

The shared part is a small interop contract (stable IDs, record cards, links, change feeds and a
common set of MCP tools) rather than a shared library, so each app can be written in whatever
language suits it.
