---
title: YesChef
tagline: Recipes, meal plan, shopping lists and a hands-on cook mode for Android, on your own Mealie server.
highlights:
  - "Add a recipe from a link or a photo of a cookbook page"
  - "One shopping list, sorted by aisle and tagged by recipe"
  - "Cook mode with large text and timers built into the steps"
group: health
order: 10
featured: true
status: Released
platforms: [Android]
stack: [Kotlin, Jetpack Compose]
license: MIT
repo: https://github.com/homebrew-gh/yeschef
releases: https://github.com/homebrew-gh/yeschef/releases/latest
image: /assets/img/yeschef/tablet-cook-mode.webp
imageAlt: Cook mode on a tablet, with the lasagna's ingredients on the left, large-text steps on the right, and three labelled timers along the bottom
screenshotsNote: The recipes and lists in these pictures are samples. Your own recipe photos show where the chef's hats are.
screenshots:
  - image: /assets/img/yeschef/phone-cookbook.webp
    alt: The cookbook, with chapter tabs, filter chips such as Chicken and Vegetarian, and recipe cards showing the time and when each was last cooked
    caption: A cookbook with chapters
    phone: true
  - image: /assets/img/yeschef/phone-recipe.webp
    alt: A lasagna recipe with prep, cook and total times, a servings control, ingredients, and buttons to add it to a grocery list or cook it with sides
    caption: A recipe, scaled to any number of servings
    phone: true
  - image: /assets/img/yeschef/phone-cook-mode.webp
    alt: Cook mode in the dark theme, with large text, a "You'll need" box under each step and tappable timer buttons
    caption: Cook mode, in the dark theme
    phone: true
  - image: /assets/img/yeschef/phone-shopping.webp
    alt: A grocery list grouped into produce, dairy, bakery and meat, with each item tagged with the recipe it is for
    caption: Groceries by aisle, tagged by recipe
    phone: true
  - image: /assets/img/yeschef/phone-shopping-day.webp
    alt: Shopping Day, with the weekly groceries and household lists combined and each item labelled with its list
    caption: Shopping Day combines several lists
    phone: true
  - image: /assets/img/yeschef/phone-timers.webp
    alt: Three cooking timers below the shopping list, one of them finished, each named after its recipe step
    caption: Timers follow you around the app
    phone: true
  - image: /assets/img/yeschef/phone-meal-plan.webp
    alt: The meal plan for today and tomorrow, with a main and its sides on one card and buttons to cook the meal or log it as eaten
    caption: The meal plan, with sides
    phone: true
  - image: /assets/img/yeschef/phone-ate-this.webp
    alt: A sheet for logging dinner, with one and a half servings of lasagna and no green beans
    caption: Logging what you ate
    phone: true
  - image: /assets/img/yeschef/phone-add-recipe.webp
    alt: The Add a recipe sheet, with a box for a web link and buttons to take or choose photos
    caption: New recipes from a link or a photo
    phone: true
  - image: /assets/img/yeschef/phone-converter.webp
    alt: The unit converter showing two cups of flour in every other volume and weight unit
    caption: Unit converter
    phone: true
  - image: /assets/img/yeschef/phone-reference.webp
    alt: The kitchen reference open at safe meat temperatures and steak doneness
    caption: Kitchen reference
    phone: true
  - image: /assets/img/yeschef/phone-dice.webp
    alt: A card saying the dice picked banana bread, with buttons to roll again or start cooking
    caption: Can't decide? Roll the dice
    phone: true
  - image: /assets/img/yeschef/tablet-whole-meal.webp
    alt: A pulled pork dinner on a tablet, set to be ready at 6:30 PM, with the steps of all three dishes in one color-coded timeline
    caption: A whole dinner on one timeline, counted back from when you want to eat
  - image: /assets/img/yeschef/tablet-recipe.webp
    alt: A recipe on a tablet, with the photo and ingredients on the left and the method on the right
    caption: On a tablet, a recipe opens like a cookbook spread
phoneSetup: true
---

YesChef takes a meal from "what's for dinner?" to the table: pick recipes, plan the week, shop for
it, and cook it with your phone or tablet on the counter. Your recipes live on your own
[Mealie](https://mealie.io) server, a free, self-hosted recipe manager. YesChef keeps a copy on
your device, so it still works in the store or kitchen with no signal, and sends your changes back
when it can reach the server again.

## Collect recipes

- **Add from a link or a photo.** Paste a recipe's web address or share the page from your
  browser. If Mealie has an AI provider that can read images, snap a cookbook page or recipe card
  and it writes the recipe up for you.
- **Browse it like a cookbook.** Recipes sit in chapters such as Mains, Sides and Baking, with
  filters for things like chicken, vegetarian or quick. Sort by rating, by time or by what you
  haven't made in a while, or let the dice choose.
- **Make it yours.** Edit ingredients and steps, add photos, scale the servings, and see calories
  and macros when the recipe has them. Share any recipe as text or a PDF, or print it.

## Plan the week

- **Three weeks ahead.** Put a main and its sides on the same meal. Planned recipes download ahead
  of time, so they open offline.
- **Plans change.** Move a meal, swap two days, or tap "Make it today" when you cook out of order.
- **I ate this.** Log how many servings you had of each dish.

## Shop

- **Sorted by aisle.** Items are grouped by store section, in the order you set in Mealie, and each
  one shows which recipe it's for.
- **Straight from the recipe.** Add a recipe to any list, choose the servings, and untick what you
  already have. If the list wants three peppers and you have two, set it to buy one.
- **Shopping Day.** Shop from several lists at once, such as groceries and household. Checking an
  item off updates the list it came from.

## Cook

- **Cook mode.** Large text, a screen that stays awake, and the ingredients each step needs right
  under that step.
- **Timers built into the steps.** Tap "25 min" in a step to start a timer named after it. Run
  several at once; they ring even when the app is closed.
- **Whole meals.** Say when you want to eat, and YesChef puts the steps for the main and sides on
  one timeline and reminds you when each is due.
- **Voice notes.** Tap the mic and say what you'd change next time. Notes are saved with the recipe
  in Mealie.
- **Kitchen tools.** A unit converter that knows a cup of flour weighs less than a cup of sugar,
  plus meat temperatures, substitutions, pan sizes and food storage times, all offline.

## What you need

An Android phone or tablet (Android 10 or newer) and a Mealie server it can reach, at home or over
a VPN such as WireGuard. Any Mealie 3 install works. If you run a Start9 server,
[Mealie for StartOS](/projects/mealie-startos/) installs it for you. It also has an optional
connector that lets an AI assistant such as Claude add recipes, plan meals, build shopping lists,
and read your cooking notes and the meals you logged.

YesChef is free and open source, with no accounts, ads, tracking or subscription. It talks only to
your own Mealie server.
