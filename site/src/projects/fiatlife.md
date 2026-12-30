---
title: FiatLife
tagline: Your household's bills, pay, budget, debt and net worth, on a server you own.
highlights:
  - "Bills and paydays on one calendar, with what's left after them"
  - "A household budget, with bank imports if you want them"
  - "See when you'd be debt free, and what paying extra saves"
group: finance
order: 1
featured: true
status: Released
platforms: [Android, Web, StartOS]
stack: [Kotlin, Jetpack Compose, React, TypeScript, Rust, SQLite]
license: MIT
repo: https://github.com/homebrew-gh/fiatlife
releases: https://github.com/homebrew-gh/fiatlife/releases/latest
image: /assets/img/fiatlife/home.webp
imageAlt: FiatLife's home screen, with a six-week checking forecast, the next 14 days of bills and paydays, net worth and this month's spending
screenshotsNote: Every name and number in these pictures is made up.
screenshots:
  - image: /assets/img/fiatlife/spending.webp
    alt: A list of bank transactions with their categories, beside a December budget with a bar for each category
    caption: Transactions sorted into one household budget
  - image: /assets/img/fiatlife/bills.webp
    alt: A December calendar of bills and paydays, with one bill's payment history beside it
    caption: Bills and paydays on a calendar
  - image: /assets/img/fiatlife/accounts.webp
    alt: A year of net worth as a line chart, above tables of what the household owns and owes
    caption: Everything you own and owe
  - image: /assets/img/fiatlife/debt.webp
    alt: A chart comparing a payoff plan with an extra $150 a month against paying nothing extra
    caption: What an extra $150 a month does to your debt
  - image: /assets/img/fiatlife/paycheck.webp
    alt: One paycheck split into take-home pay, taxes and deductions, with sliders to try a different salary or 401(k)
    caption: Where a paycheck goes, and what a raise would change
  - image: /assets/img/fiatlife/phone-home.webp
    alt: The Android app's home screen, with what needs a look, money left after bills and December spending
    caption: Home on Android
    phone: true
  - image: /assets/img/fiatlife/phone-spending.webp
    alt: Recent transactions in the Android app, some waiting for a category
    caption: Sorting purchases
    phone: true
  - image: /assets/img/fiatlife/phone-accounts.webp
    alt: Net worth and a debt summary in the Android app
    caption: Accounts and debt
    phone: true
phoneSetup: true
getStarted: true
---

FiatLife answers the everyday money questions: what's due, what's left after bills, where the
money went, and whether you're getting ahead. It runs on your own StartOS server, with a web app
for the computer and an Android app for your pocket. Both work from the same records, and those
records stay on your server.

- **Bills:** what's due and when, on a calendar or a list, with payment history and statements.
  If someone else pays part of a bill, only your share counts.
- **Paycheck:** take-home pay from a salary or hourly rate, after federal, state and local tax,
  FICA and deductions. Log real paychecks and try out a raise or a bigger 401(k) contribution.
- **Spending and budget:** connect your banks through [SimpleFIN](https://www.simplefin.org) if
  you want purchases to come in by themselves. Sort them by hand, with rules, or with an AI agent
  you give a key.
- **Accounts and debt:** bank accounts, cash, bitcoin, cards and loans in one net worth, plus a
  planner that shows when you'd be debt free and what paying extra saves.
- **Goals:** what you're saving for, how far along you are, and what to set aside each month.
- **Made for two:** see the household combined or one person at a time. Bills are shared, and
  each person can keep other records private.

The Android app keeps a copy to read offline, saves your edits until it can reach the server, and
reminds you about bills. Sign in with a username and password, or link a Nostr key.
