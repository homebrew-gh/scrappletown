---
title: My home lab
tagline: One 18U cabinet for the machines that build, run and store what I work on. It's still coming together, and this is the plan I'm building to.
---

<h2 id="machines">What each machine is for</h2>

- **Start9 Server Pure** already runs the apps I build: [ERV](/projects/erv/),
  [FiatLife](/projects/fiatlife/), [NoMoXcel](/projects/nomoxcel/),
  [Cypher Log](/projects/cypherlog/), [Plop](/projects/plop/),
  [TailWatcher](https://tailwatcher.org), and the [Mealie](/projects/mealie-startos/) server behind
  [YesChef](/projects/yeschef/). Its system is StartOS. If you're new to it, I wrote a
  [guide to connecting your phone](/start9/).
- **Framework Desktop** is the main workstation, and the machine for running AI models at home. It
  has 128 GB of memory, which is what large models need most.
- **Mac mini** builds and tests code for Apple devices. It stays in the cabinet and works without
  anyone sitting at it.
- **Home Assistant Green** looks after the sensors around the house.
- **Network storage** holds files, backups and the library of AI models: four 8 TB drives, set up so
  that one can fail without losing anything. That leaves about 22 TB to use.

The Framework and the Mac share one desk. The right-hand monitor is wired to both, and one keyboard
and mouse move between them.

<h2 id="choices">Why it's laid out this way</h2>

- **Heavy things go low.** The storage sits at the bottom and the light network gear at the top.
- **Big files take the short road.** The workstation, the Mac and the storage meet at one fast
  switch, so a large copy never has to squeeze through the router.
- **Gadgets get their own network.** Smart devices don't need to see my computers, so they can't.
- **It has to work offline.** If a smart device needs a cloud account to do its job, I don't buy it.
- **A power cut should be boring.** A battery backup beside the cabinet carries the rack and tells the machines to shut
  down cleanly before it runs out.
- **Every cable gets a label, at both ends.** Each one has a number that matches the plan.
- **One change at a time.** Each stage gets finished and tested before the next one starts, so when
  something breaks there's only one new thing to blame.

<h2 id="parts">The parts I picked</h2>

If you're planning something similar, these are the models:

| Part | Model |
|---|---|
| Cabinet, 18U with four posts | StarTech RK1833BKM |
| Two adjustable shelves | StarTech ADJSHELF |
| Main switch, 10 gigabit | QNAP QSW-M3216R-8S8T |
| Second switch | TP-Link SG1218MPE |
| Network storage | Synology DS923+ with four 8 TB Seagate IronWolf Pro drives |
| Power strip, 12 outlets | Eaton Tripp Lite RS-1215 |
| Battery backup | APC Back-UPS Pro BR1500MS2 |
