---
title: Mealie for StartOS
tagline: Mealie packaged for StartOS, with an optional AI connector over MCP.
highlights:
  - "The stock Mealie recipe manager, not a fork, for x86 and ARM servers"
  - "An optional connector lets an AI assistant search recipes, plan meals and build shopping lists"
  - "Cleaner ingredient parsing, so “peanut butter” is never matched to “butter”"
group: health
order: 11
featured: false
status: Released
platforms: [StartOS]
stack: [TypeScript, StartOS SDK, MCP, OAuth 2.1]
license: AGPL-3.0
repo: https://github.com/homebrew-gh/mealie-startos
releases: https://github.com/homebrew-gh/mealie-startos/releases/latest
---

A community package of the stock [Mealie](https://mealie.io) recipe manager for StartOS 0.4, for
x86_64 and ARM. It doesn't fork or patch Mealie.

It adds an optional **AI connector**: an MCP server with its own OAuth 2.1 sign-in, so assistants
such as Claude can search recipes, import them from a URL, plan meals and build shopping lists
sorted by aisle. It cleans up ingredient parsing too, so "peanut butter" is never matched to
"butter".
