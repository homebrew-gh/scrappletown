# scrappletown.com plan

The public face of everything in this repo's [`PLAN.md`](../PLAN.md) and the apps around it:
one place to show the open-source projects, write about building them, and keep a resume.

## Who it's for

- **People who might use the apps:** "what is this, does it run on my box, where do I get it?"
- **People who might hire or work with me:** what I've built, what I know, how to reach me.
- **Other builders** (self-hosters, Nostr and StartOS folks): the blog and the reasoning behind
  the suite.

## Principles

- **Static and boring.** Plain HTML and CSS from Markdown, no client-side framework, no tracking,
  no cookies, no third-party fonts or scripts. Fast on a phone, readable without JavaScript.
- **Owned, not rented.** The source is in git; the domain is mine; GitHub Pages is only the
  host. Moving to a box at home or another static host means copying `_site/`.
- **One file per thing.** A project or a post is one Markdown file; the site's name and links,
  the groups and the resume are small data files.
- **Light and dark** follow the system; the resume prints cleanly to PDF.

## What's built (v1)

| Page | What it shows |
|---|---|
| `/` | Intro, featured projects, what ties them together, latest posts |
| `/projects/` | Every project, grouped: the homebrew suite, self-hosting and StartOS, RogerUp Labs |
| `/projects/<slug>/` | Status, platforms, stack, license, links to source / release / website, a screenshot, a short write-up |
| `/blog/`, `/blog/<slug>/` | Posts from Markdown, newest first; drafts preview locally only |
| `/feed.xml` | Atom feed of the blog |
| `/resume/` | Summary, open-source work (from the project files), skills; experience and education appear once filled in |
| `/404.html`, `/sitemap.xml`, `/robots.txt` | The basics; Open Graph tags and a share image on every page |

Projects included: the homebrew suite overview, FiatLife, ERV, Cypher Log, YesChef, Mealie for
StartOS, TailWatcher and GatherFlights. Left out for now: NoMoXcel and the suite repo (private),
shrincs.review (a fork; add it if it should count as mine).

## Needs from me before launch

- [ ] Decide where the site's repo lives so GitHub Pages can serve it (see `README.md`,
      Publishing step 1), then do the Pages and DNS setup there.
- [ ] Resume: real name (or keep "Sam"), location, experience, education, contact email in
      `src/_data/site.js` and `src/_data/resume.js`. Check the skills list.
- [ ] Nostr: add my npub link to `site.js`.
- [ ] Read the two posts; publish or rewrite the draft on moving off relays.
- [ ] Screenshots for FiatLife, ERV, Cypher Log and TailWatcher (`image:` in each project file).

## Next (v2)

- **NIP-05 identity:** serve `/.well-known/nostr.json` so my npub verifies as
  `sam@scrappletown.com` (or `_@scrappletown.com`). Needs the hex pubkey; GitHub Pages serves
  `.well-known` once it's in `src/static/` (and `.nojekyll` is already there).
- **Live project facts at build time:** latest release version and date for each repo from the
  GitHub API in a `_data` file, cached, so cards never go stale. Falls back to the front matter
  when the API isn't reachable.
- **Release notes as posts:** a short post per notable release, linked from the project page.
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
