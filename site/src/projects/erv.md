---
title: ERV
fullName: Energy Radiance Vitality
tagline: Your workouts, cardio, recovery and health logs, on a server you own.
highlights:
  - "Build workouts on the web, then run them live on your phone with rest timers"
  - "Logs for sauna, cold plunge, fasting, sleep, supplements and stretching"
  - "A radar chart shows how far you are from the next fitness tier"
group: health
order: 2
featured: true
status: Released
platforms: [Android, Web, StartOS]
stack: [Kotlin, Jetpack Compose, React, TypeScript, Rust, SQLite]
license: MIT
repo: https://github.com/homebrew-gh/EnergyRadianceVitality
releases: https://github.com/homebrew-gh/EnergyRadianceVitality/releases/latest
image: /assets/img/erv/builder.webp
imageAlt: ERV's web workout builder showing Upper Strength A with warm-up mobility, barbell bench press and bent-over row with warm-up sets, plate breakdowns per side, inline coach targets, and a pending agent proposal banner
screenshotsNote: The web screenshots show sample training data.
screenshots:
  - image: /assets/img/erv/planner.webp
    alt: Weekly planner showing a week-at-a-glance strip, selected program dropdown, pending weekly plan proposal banner, Monday through Thursday day cards, and the workout library sidebar
    caption: Weekly planner with multi-program support and day-by-day scheduling
  - image: /assets/img/erv/progress.webp
    alt: Progress dashboard showing period filters, active days, working sets, cardio minutes, sessions per week, baseline readiness, strength focus, and the top of the Fitness Standards radar chart
    caption: Training progress overview synced from your phone
  - image: /assets/img/erv/standards.webp
    alt: ERV General Fitness Standard radar chart across squat, bench press, deadlift, pull-ups, plank, mile run, and 12-mile ruck, with tier badges and exact gaps to the next tier
    caption: Fitness Standards radar chart and exact gaps to the next tier
  - image: /assets/img/erv/approvals.webp
    alt: Approvals screen showing an open agent request and a proposed 5-day weekly program that pairs with a pending rower conditioning workout draft, with Approve Plan + 1 Workout and Request Changes buttons
    caption: Agent approvals queue with weekly plan review and combined Approve Plan + 1 Workout
  - image: /assets/img/erv/equipment.webp
    alt: Equipment inventory showing gym membership toggle, optional Iron Neck and Freak Athlete exercise packs, quick-add category chips, and configured home gym gear
    caption: Home gym equipment inventory and specialty exercise packs
  - image: /assets/img/erv/phone-activity.webp
    alt: Android daily activity log showing an outdoor ruck, a live weight training session with sets, reps, load, and RPE, and a pre-workout stretching session
    caption: Daily activity log on Android
    phone: true
  - image: /assets/img/erv/phone-live-lift.webp
    alt: Android Live Lift screen with a running rest timer, session timer, exercise reordering controls, and set rows for reps, pounds, and RPE
    caption: Live lifting with rest timers
    phone: true
  - image: /assets/img/erv/phone-hot-cold.webp
    alt: Android Hot + Cold screen configured for a 15-minute sauna session at 155 degrees Fahrenheit with a Start button and unit toggle
    caption: Sauna and cold plunge timer
    phone: true
phoneSetup: true
getStarted: true
---

ERV (Energy Radiance Vitality) tracks the full picture of training and recovery — strength
workouts, cardio and rucking, sauna and cold plunge, light therapy, stretching, supplements,
fasting, sleep and body tracking — without handing your health history to a cloud service. It runs
on your own StartOS server, with a web app for building workouts and reviewing progress on a
computer and an Android app for live sessions on your phone. Both work from the same records, and
those records stay in SQLite on your server.

- **Workout builder & warm-up sets:** compose multi-segment workouts with straight sets, supersets,
  circuits, flow blocks, cardio, intervals and mobility holds. Tag warm-up sets ahead of big lifts
  so they guide your ramp-up while staying out of working-set volume and PR stats. Built-in plate
  math shows what to load per side, and phone-compatibility and coach checks catch missing gear or
  lengthy sessions as you edit.
- **Live Android workouts & Bluetooth sensors:** run planned workouts or ad-hoc sessions with
  background-safe rest and session timers, inline previous-session load hints, post-workout
  summaries across workout types, GPS routes for outdoor runs/hikes/rucks, and Bluetooth heart-rate
  and cycling speed/cadence sensors.
- **Weekly planner:** build multiple 7-day training plans on the web, pick which plan is active, and
  schedule saved workouts by weekday. Syncs directly to the phone so your week is ready to launch.
- **Recovery & daily health logs:** dedicated timers and logs for sauna and cold plunge (with
  contrast sessions), red/NIR light therapy devices and routines, guided stretching with per-side
  holds, supplements and intake stacks, intermittent or extended fasting, sleep, goals, and a body
  tracker whose private photos stay off AI requests.
- **Progress & Fitness Standards:** review training rhythm, working sets, cardio minutes, lift
  trends, estimated 1RMs and muscle-group volume. Track yourself against built-in benchmarks
  (*ERV General*, *Seven-Event Performance*, *Army AFT*, *12-Mile Ruck*) or custom standards you
  build yourself, with a one-click draft test workout for any standard.
- **Home gym & training profile:** inventory your owned barbells, dumbbells, plates, racks, bands,
  cardio machines and optional specialty exercise packs (such as Iron Neck or Freak Athlete Hyper
  Pro), alongside your goals, session length, training days per week, style presets and movements
  to avoid.
- **AI coach & MCP agent connector:** optionally connect Maple Proxy on StartOS for private
  inference or pair an external AI assistant through built-in MCP tools. Get structured training
  reviews whose lift targets appear right inside the workout builder with one-click Apply, ask for
  workout edits or full weekly plans via a coaching request queue, inspect side-by-side cherry-pick
  diffs, request revisions, and approve paired weekly plans + new workout drafts in one click.
  Nothing enters your library until you approve it.

Households can share records while keeping individual items private. The Android app keeps its data
offline-first (with Android cloud backup intentionally disabled so the only copies are the ones you
make), supports full zip export and restore, and installs via Obtainium from GitHub Releases. Sign
in with a username and password or a Nostr key through a remote signer such as Amber.
