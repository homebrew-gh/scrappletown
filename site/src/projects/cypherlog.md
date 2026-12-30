---
title: Cypher Log
tagline: Your home, vehicles, pets, maintenance and projects, on a server you own.
highlights:
  - "Maintenance by date, mileage or engine hours, with receipts attached"
  - "Vehicles, pets and appliances, each with its own records and reminders"
  - "A printable sheet for the house and pet sitter"
group: home
order: 3
featured: true
status: Released
platforms: [Android, Web, StartOS]
stack: [React, TypeScript, Tailwind CSS, Capacitor, Rust, SQLite]
license: MIT
repo: https://github.com/homebrew-gh/CypherLog
releases: https://github.com/homebrew-gh/CypherLog/releases/latest
image: /assets/img/cypherlog/home.webp
imageAlt: Cypher Log's Home Command Center with property details, shutoff locations, Wi-Fi, upcoming schedule and attention list, active projects, and go-to contacts
screenshotsNote: Every name, address, plate and number in these pictures is made up.
screenshots:
  - image: /assets/img/cypherlog/maintenance.webp
    alt: Maintenance workspace listing overdue, due-soon, mileage-based, and log-only tasks beside an inspector panel with schedule specs and completion history
    caption: Recurring schedules, mileage-based tasks, and one-off logs in one place
  - image: /assets/img/cypherlog/vehicles.webp
    alt: Vehicles workspace showing a 2020 Subaru Outback inspector with registration expiry, an open shop recommendation, and an automatic Service Snapshot listing age and miles since each service
    caption: Vehicles with shop recommendations and an at-a-glance service snapshot
  - image: /assets/img/cypherlog/pets.webp
    alt: Pets workspace showing Milo's microchip ID, vet info, allergies, and grouped vaccine, prescription, and general care trackers with due dates
    caption: Pet profiles with vaccine, prescription, and routine care trackers
  - image: /assets/img/cypherlog/appliances.webp
    alt: My Stuff workspace grouping appliances and equipment by room, with serial numbers, overdue maintenance, linked warranties, and service providers
    caption: Appliances and equipment organized by room, with serial numbers and warranties
  - image: /assets/img/cypherlog/projects.webp
    alt: Kitchen Backsplash Tile project detail page showing budget progress, category breakdown, prioritized to-do list, and materials and expenses
    caption: Home projects with budgets, task lists, materials, and notes
  - image: /assets/img/cypherlog/phone-home.webp
    alt: Android app Home screen showing property header, attention items with due dates, quick-complete checkmarks, bottom tab bar, and floating add button
    caption: Home on Android
    phone: true
  - image: /assets/img/cypherlog/phone-vehicles.webp
    alt: Android vehicle detail screen showing the Service Snapshot card with elapsed age and mileage since oil change, tires, brake pads, rotors, battery, and tune-up
    caption: Vehicle service snapshot
    phone: true
  - image: /assets/img/cypherlog/phone-pets.webp
    alt: Android pet detail screen showing Vaccines & Care Trackers grouped into vaccinations, prescriptions and preventatives, and general care
    caption: Pet care trackers
    phone: true
phoneSetup: true
getStarted: true
---

Cypher Log is for the logistics of owning a home — not smart-home automation, but remembering what
you own, when it was last serviced, who worked on it, and what's coming up next. It runs on your
own StartOS server, with a web app for the computer and an Android app for your pocket. Both work
from the same records, and those records stay on your server.

- **Home & quick reference:** property details, shutoff locations, multiple Wi-Fi networks, and a
  printable House & Pet Sitter sheet for when someone is watching the place.
- **Maintenance & logbook:** date-based and mileage/hours-only recurring schedules, one-off service
  logs with photo or PDF receipts, parts used, and open shop recommendations you can turn into a
  logged job, a schedule, or a project.
- **Vehicles:** mileage and engine-hour tracking, registration and warranty expirations, and an
  automatic at-a-glance service snapshot showing the age and miles since your last oil change,
  tires, brake pads, rotors, battery, and tune-up.
- **Pets:** vet visits, microchip and allergy info, plus recurring trackers for vaccines,
  prescriptions and preventatives (with dosage, pharmacy, and Rx number), and routine care that
  sync automatically when you log a vet visit.
- **My Stuff, warranties & contacts:** appliances and equipment by room with model and serial
  numbers, manuals, warranty countdowns, and a directory of plumbers, mechanics, vets, and
  contractors with work logs.
- **Projects & FiatLife:** home project tasks, materials, notes, and budgets — and when
  [FiatLife](/projects/fiatlife/) runs on the same server, linked payments and receipts appear
  right beside each project or company.

Households can share records while keeping individual items private, and API/MCP tokens let
personal AI assistants read or help maintain your records. The Android app keeps an offline copy,
sends native daily reminder notifications, and lets you sign in with a username and password or a
Nostr key.
