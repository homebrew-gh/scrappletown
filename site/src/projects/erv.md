---
title: ERV
fullName: Energy Radiance Vitality
tagline: Local-first health and training log with live workouts and Bluetooth sensors.
group: health
order: 2
featured: true
status: Usable today
platforms: [Android, Web, StartOS]
stack: [Kotlin, Jetpack Compose, Rust, Nostr]
license: MIT
repo: https://github.com/homebrew-gh/EnergyRadianceVitality
releases: https://github.com/homebrew-gh/EnergyRadianceVitality/releases/latest
phoneSetup: true
---

ERV (Energy Radiance Vitality) captures daily health data on your phone and keeps it there by
default. Optional sync encrypts each record (NIP-44) before it leaves the device.

- Logs for stretching, weight training, cardio, sauna, cold plunge, light therapy, supplements and sleep.
- Live workout sessions and timers that survive the app going to the background.
- Bluetooth heart-rate and cycling speed/cadence sensors.
- Programs planned by day and launched from the dashboard.
- Export, backup and restore, per-category delete and a full reset. Android cloud backup is off
  on purpose, so the only copies are the ones you make.

Sign in with a Nostr key or a remote signer such as Amber.
