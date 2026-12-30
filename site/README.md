# scrappletown.com

Source for <https://scrappletown.com>: what I'm working on, by category, with a feed of posts and updates. Built with
[Eleventy](https://www.11ty.dev) into plain static files and served by GitHub Pages.
See [`PLAN.md`](PLAN.md) for what the site is for and what's next.

## Publish from the browser

Go to **<https://scrappletown.com/admin/>** (works on a phone too). It's
[Sveltia CMS](https://sveltiacms.app): a form for updates, posts, projects and site settings.
**Save** commits the Markdown file to `main` on GitHub, and the Site workflow puts it live in
about a minute. Nothing runs on a server; the editor talks straight to GitHub from your browser.

Sign in once per browser with **Sign In Using Access Token**:

1. Click the link on the sign-in screen, or open GitHub → Settings → Developer settings →
   Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Repository access: **Only select repositories** → the site's repo.
   Permissions: **Contents: Read and write** (the link pre-fills this).
3. Pick an expiry, generate, and paste the token into the editor. It's stored only in that
   browser.

The **Sign In with GitHub** button needs a small OAuth helper
([sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth), a free Cloudflare Worker) and
`base_url` in `src/admin/config.yml`. Not set up; the token is enough for one person.

Editor settings (fields, folders, which repo it writes to) are in `src/admin/config.yml`.
If the repo is renamed or the site moves, update `repo` there (and the paths, if `site/` moves).

## Run it locally

```sh
cd site
npm install
npm start          # http://localhost:8080, rebuilds as you edit, shows drafts
npm run check      # production build + broken-link check (what CI runs)
```

## Where things live

| To change | Edit |
|---|---|
| Name, tagline, GitHub / Nostr / email links | `src/_data/site.json` (or Site settings in the editor) |
| A project | `src/projects/<slug>.md` (front matter for the card, body for its page) |
| Categories (Health, Finance, …), their order and blurbs; each gets a page and a nav link | `src/_data/groups.jsonon` |
| About page (intro, skills, optional experience and education) | `src/_data/about.json` |
| Get started page (`getStarted: true` on a project links to it) | `src/get-started.md` |
| Start9 phone setup guide (`phoneSetup: true` on a project links to it) | `src/start9.md` |
| Home lab page; its rack drawing and notes | `src/home-lab.md`; `src/_includes/rack.svg` and `home-lab.njk` |
| Home page | `src/index.njk` |
| Look and feel | `src/assets/site.css` |
| Files copied as-is to the site root (`CNAME`, `robots.txt`) | `src/static/` |
| The editor at `/admin/` | `src/admin/config.yml` |

Everything below can also be done in the editor at `/admin/`; it writes the same files.

### Add a project

Copy any file in `src/projects/` and change the front matter:

```yaml
title: YesChef
tagline: One line for the card.
group: health           # a category id from src/_data/groups.json
order: 10               # lower comes first
featured: true          # also show it on the home page
status: Released
platforms: [Android]
stack: [Kotlin, Jetpack Compose]
license: MIT
repo: https://github.com/…
releases: https://github.com/…/releases/latest   # optional
website: https://…                                # optional, with websiteLabel
image: /assets/img/….png                          # optional screenshot, with imageAlt
screenshots:                                      # optional gallery below the write-up
  - { image: /assets/img/….webp, alt: …, caption: …, phone: true }   # phone: three to a row
```

Leave out `repo` for projects whose source isn't public yet.

### Post a short update

Updates show in full on the home page feed. Add `src/updates/YYYY-MM-DD-slug.md`:

```markdown
---
title: YesChef 1.4 is out
projects: [yeschef]     # optional: also show it under News on these project pages
---

A sentence or two, Markdown allowed.
```

### Write a post

Add `src/blog/YYYY-MM-DD-slug.md`:

```markdown
---
title: The post title
summary: One line for the blog list.
---

Markdown here.
```

The date comes from the file name, and the address is `/blog/slug/`. Posts show as a title and
summary in the feed. `projects: [slug, …]` works here too. Add `draft: true` to keep
a post off the published site; `npm start` still shows it so you can preview.

## Publishing

`.github/workflows/site.yml` builds `site/` on every push to `main` that touches it and deploys
to GitHub Pages. Pull requests get the build and link check only.

One-time setup:

The repo must stay public for GitHub Pages on the free plan.

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Settings → Pages → Custom domain:** `scrappletown.com`, then tick **Enforce HTTPS** once
   the certificate is issued (can take up to an hour).
3. **DNS at your registrar:**

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | AAAA | `@` | `2606:50c0:8000::153` |
   | AAAA | `@` | `2606:50c0:8001::153` |
   | AAAA | `@` | `2606:50c0:8002::153` |
   | AAAA | `@` | `2606:50c0:8003::153` |
   | CNAME | `www` | `homebrew-gh.github.io` |

4. **Recommended:** verify the domain for your account (GitHub → Settings → Pages → Add a
   domain) so nobody else can claim it for their own Pages site.
