---
title: Plop
tagline: A self-hosted two-way airlock and dispatch tray between you and your AI agents.
highlights:
  - "Share a file or a quick note from any Android app, even offline"
  - "Tags carry the instructions, so agents know what to do with each job"
  - "Agents never get keys to your other apps, and money waits for your review"
group: agents
order: 1
featured: true
status: Released
platforms: [Android, Web, StartOS]
stack: [Kotlin, Jetpack Compose, whisper.cpp, React, TypeScript, Rust, SQLite]
license: MIT
repo: https://github.com/homebrew-gh/plop
releases: https://github.com/homebrew-gh/plop/releases/latest
image: /assets/img/plop/queue.webp
imageAlt: Plop Queue workspace showing the Quick Plop Bar, a paycheck job in Needs Review alongside waiting and completed jobs, and the job inspector with a Review in FiatLife button, summary, and attached PDF
screenshotsNote: Every name, paycheck and receipt in these pictures is made up.
screenshots:
  - image: /assets/img/plop/drops.webp
    alt: From Agents shelf listing outputs from Hermes Desktop and an isolated drop-only Gemini Research agent, with an inline Markdown paycheck breakdown preview
    caption: From Agents shelf with safe inline previews for Markdown, CSVs, images, and PDFs
  - image: /assets/img/plop/tags.webp
    alt: Tags and playbooks view displaying reusable Paycheck, Warranty, and Summarize tags with saved agent instructions separated from personal human-only notes
    caption: Quick Tags keep reusable agent instructions separate from private personal notes
  - image: /assets/img/plop/safety.webp
    alt: Agents and Safety view featuring the zero-key airlock banner, connected worker and drop-only agent keys, wake webhook controls, and Option A review app URLs
    caption: Zero-key controls, scoped worker vs drop-only agents, and per-app review links
phoneSetup: true
getStarted: true
---

Plop is a self-hosted dropbox and dispatch tray for working with AI agents without handing them
your email or cloud drive. Toss a file or quick note in from your phone or browser, pick a tag,
and let your agent pick it up when it's online — or leave finished reports waiting for you on the
**From Agents** shelf.

- **Queue & Android Share Sheet:** Share PDFs, receipts, photos, or quick notes from any Android
  app into a translucent overlay. Jobs queue offline and upload atomically once you're back on
  your network. Online agents wake up immediately via signed content-free webhooks; sleeping
  machines catch up in order when they reconnect.
- **Quick Tags & on-device voice notes:** Each tag stores reusable instructions that are frozen
  onto every job, plus personal human-only notes that are never sent to agents. The Android app
  bundles on-device `whisper.cpp` voice dictation that keeps audio strictly in RAM.
- **From Agents shelf:** Your main worker (like Hermes) or isolated `drop_only` cloud agents (like
  Gemini) can leave Markdown memos, CSVs, images, and PDFs without touching your queue, tags, or
  cloud storage. Preview safely in the app, then **Save As…** to any local folder or cloud
  provider, or share straight to another app.
- **Zero external app keys:** Plop never holds credentials for [FiatLife](/projects/fiatlife/),
  [Cypher Log](/projects/cypherlog/), email, or cloud drives. Agents hold their own limited keys
  for each app, and anything involving money or changes waits for your review in the target app.

Plop works on its own or alongside the rest of [the homebrew suite](/suite/), using plain
per-app base URLs to turn agent-returned paths into one-tap **Review in App** links. Ready to wire
it up? Follow [Connect Hermes](/connect-hermes/) (or hand its
[AI-agent playbook](/hermes-setup.md) straight to your coding agent).
