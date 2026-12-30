# scrappletown.com plan

The public face of everything in this repo's [`PLAN.md`](../PLAN.md) and the apps around it:
one place to point people to when they want to see what I'm working on. It works like a CV
without looking like one: the projects by category, and a running feed of posts and updates.

## Who it's for

- **People who might use the apps:** "what is this, does it run on my box, where do I get it?"
- **People who might hire or work with me:** what I've built, what I know, how to reach me.
- **Other builders** (self-hosters, Nostr and StartOS folks): the blog and the reasoning behind
  the suite.

## Principles

- **Static and boring.** Plain HTML and CSS from Markdown, no client-side framework, no tracking,
  no cookies, no third-party fonts or scripts on public pages. Fast on a phone, readable without JavaScript.
- **Owned, not rented.** The source is in git; the domain is mine; GitHub Pages is only the
  host. Moving to a box at home or another static host means copying `_site/`.
- **One file per thing.** A project or a post is one Markdown file; the site's name and links,
  the categories and the About page are small data files.
- **Light and dark** follow the system.

## What's built (v1)

| Page | What it shows |
|---|---|
| `/` | Short intro; **Latest**, a feed of updates (shown in full) and posts (title and summary); **Working on**, every project by category with its status |
| `/health/`, `/finance/`, `/aviation/`, `/home/`, `/memories/` | One page per category, in the main nav: its projects and recent news about them |
| `/projects/` | All categories on one page |
| `/projects/<slug>/` | Status, platforms, stack, license, links to source / release / website, a screenshot, a short write-up, and news tagged with it |
| `/suite/` | How the homebrew apps fit together |
| `/get-started/` | Setting up an app from nothing: server, install, first account, backup, phone; linked from the pages of the apps it covers and from the apps themselves |
| `/start9/` | Phone setup for the apps: trusting the server's root CA, StartTunnel, and which address to use; linked from the menu and the phone apps' pages |
| `/blog/`, `/blog/<slug>/`, `/updates/<slug>/` | Every post and update; drafts preview locally only |
| `/about/` | Who I am, how to reach me, what I work with; experience and education appear only if filled in |
| `/feed.xml` | Atom feed of posts and updates |
| `/admin/` | Browser editor (Sveltia CMS) for updates, posts, projects and settings; saves commit to GitHub and the site republishes itself |
| `/404.html`, `/sitemap.xml`, `/robots.txt` | The basics; Open Graph tags and a share image on every page |

Categories:

- **Health:** ERV, YesChef, Mealie for StartOS
- **Finance:** FiatLife, NoMoXcel
- **Aviation:** TailWatcher, GatherFlights (RogerUp Labs)
- **Home:** Cypher Log
- **Memories:** TimeStamp (planning)

Left out for now: shrincs.review (a fork; add it if it should count as mine).

## Needs from me before launch

- [x] Repo is public (renamed to `scrappletown`), so GitHub Pages can serve it.
- [ ] Pages source, custom domain and DNS (see `README.md`, Publishing).
- [ ] About: real name (or keep "Sam"), contact email and location in `src/_data/site.json` and
      `src/_data/about.json`. Check the skills list.
- [ ] Nostr: add my npub link to `site.json`.
- [ ] Read the two posts; publish or rewrite the draft on moving off relays.
- [ ] Screenshots for ERV, Cypher Log and TailWatcher (`image:` in each project file).

## Next (v2)

- **Publish from Nostr too:** pull my NIP-23 long-form notes (kind 30023) into the blog at build
  time on a schedule, so writing in any Nostr client also posts here.

- **NIP-05 identity:** serve `/.well-known/nostr.json` so my npub verifies as
  `sam@scrappletown.com` (or `_@scrappletown.com`). Needs the hex pubkey; GitHub Pages serves
  `.well-known` once it's in `src/static/` (and `.nojekyll` is already there).
- **Live project facts at build time:** latest release version and date for each repo from the
  GitHub API in a `_data` file, cached, so cards never go stale. Falls back to the front matter
  when the API isn't reachable.
- **Release updates from GitHub:** turn each new release into an update tagged with its project.
- **Cross-post to Nostr:** publish each blog post as a NIP-23 long-form note (kind 30023) signed
  from my signer, linking back to the canonical URL. Fits the suite's "Nostr for publishing what
  you choose to make public."
- **Contact without a form:** email and Nostr DMs only; no form backend to run.
- **Privacy-respecting stats (maybe):** only if wanted, and self-hosted (e.g. GoatCounter or
  Plausible on the Start9 box), never a third-party tracker.
- **Docs per project** stay on each project's own site (like tailwatcher.org) or README; this
  site links to them rather than duplicating them.

## Content ideas for the blog

- Why the homebrew apps are moving data off relays (draft exists).
- Packaging a third-party app for StartOS: lessons from Mealie.
- Giving an AI agent MCP access to your recipes, with OAuth and drafts you approve.
- Building an offline-first Android client for a self-hosted server (YesChef).
- Flight alerts from free ADS-B data (TailWatcher).
