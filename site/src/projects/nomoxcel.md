---
title: NoMoXcel
tagline: What you paid for your bitcoin, coin by coin, on a server you own. No more spreadsheets.
highlights:
  - "Match every purchase to the coins it became, and follow them through each move"
  - "Gains worked out purchase by purchase, ready for Form 8949"
  - "Records only: it never asks for your keys and can't spend anything"
group: finance
order: 2
featured: true
status: Released
platforms: [Android, Web, StartOS]
stack: [Rust, SQLite, React, TypeScript, Kotlin, Jetpack Compose]
license: MIT
repo: https://github.com/homebrew-gh/nomoxcel
releases: https://github.com/homebrew-gh/nomoxcel/releases/latest
image: /assets/img/nomoxcel/home.webp
imageAlt: NoMoXcel's home screen, with what the bitcoin is worth today, what it cost, the average price paid and the yearly return
screenshotsNote: The purchases, coins and wallets in these pictures are made up. Only the bitcoin prices are real.
screenshots:
  - image: /assets/img/nomoxcel/compare.webp
    alt: A table with a row for each year from 2022 to 2026, showing cost, average price, sats held, value and gain
    caption: How each year's buys have done. Wallets and funds compare the same way
  - image: /assets/img/nomoxcel/coins.webp
    alt: A list of coins with their sats, wallet, fund, cost basis and the date each was received
    caption: Every coin, with its own cost basis
  - image: /assets/img/nomoxcel/provenance.webp
    alt: A chart that follows purchases into two coins, through a move to another wallet, and into one coin
    caption: Where a coin came from, back to each purchase
  - image: /assets/img/nomoxcel/history.webp
    alt: A chart of the value of the coins held from January 2022 to December 2026
    caption: What your coins were worth over time
  - image: /assets/img/nomoxcel/tax.webp
    alt: A year's sales split into short-term and long-term gains, with buttons to download tax files and a row for each purchase sold
    caption: A year's sales, ready for Form 8949
  - image: /assets/img/nomoxcel/phone-home.webp
    alt: The Android app's summary, with sats held, value, cost, average price and yearly return
    caption: Summary on Android
    phone: true
  - image: /assets/img/nomoxcel/phone-coins.webp
    alt: Coins grouped by wallet in the Android app, each marked long term or short term
    caption: Coins by wallet
    phone: true
  - image: /assets/img/nomoxcel/phone-purchases.webp
    alt: Recent purchases in the Android app, with a button to add one
    caption: Purchases
    phone: true
phoneSetup: true
getStarted: true
---

NoMoXcel replaces the spreadsheet many bitcoiners keep. It records what you bought, which coins
(UTXOs) those purchases became, where the coins moved and what you sold, so your cost basis follows
your bitcoin. It runs on your own StartOS server, with a web app for the computer and an Android
app for your pocket.

It holds records only. It never asks for your bitcoin keys or seed words, and it can't spend anything.

- **Purchases and coins:** enter your buys or import a CSV, then match them to the coins they
  became. Sort coins into wallets, and into funds for what you're saving for.
- **Moves and sales:** moving or combining coins carries each purchase's cost along. A sale works
  out its gain purchase by purchase.
- **Home:** what you hold, what it cost and how it has done, by wallet, fund or year bought. It
  also shows how much you've held for over a year, and how close you are to your savings goals.
- **Taxes:** files for US Form 8949, TurboTax and Schedule D from the sales you recorded, plus an
  estimate of the tax before you sell.
- **Planning:** what you'd need to sell for a given amount of cash, what a loan against your coins
  could cost, and where your stack might go from here.
- **Your own Mempool:** if you run Mempool on your server, NoMoXcel can find missing transaction
  ids, help you record moves you missed, and tell you when a watched coin moves. Your addresses and
  transactions are never looked up on a public site.

The Android app keeps an encrypted copy to read offline, and saves simple edits until it can reach
the server. Sign in with a username and password, or with a Nostr key that stays in your signer.

NoMoXcel used to keep its records on a Nostr relay. Now they live in a database on your server, and
an export from the old version can be imported. The
[latest release](https://github.com/homebrew-gh/nomoxcel/releases/latest) has the StartOS package,
for x86 and arm servers, and the Android app.
