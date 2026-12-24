# Homebrew suite plan

This is the end-goal reference for the homebrew apps. Each app, package and feature should be
checkable against it: *which app owns this fact, what does it link to, what does it show from
other apps, and does it keep the principles below?* Each app's repo links here; app-specific
plans stay in the app repos (see [Related](#related)).

Revised 13 Dec 2026: relays are no longer the place data lives. The October 2026 relay-centric
plan (one personal relay as the single source of truth, area keys, vault) is in git history
(commit `7140c51`).

## End goal

Your life's records (money, bitcoin, home, health, meals, memories) are kept in purpose-built
apps that **know about each other**. A home project's budget lives in FiatLife, its planning in
CypherLog, its story in TimeStamp, and each app shows the others' pieces as live links. Each
person gets their own view in each app, with links wherever the data is related, because the
data *is* related and software should interoperate.

- **One identity:** your Nostr key signs you in to every app. No central login server; the key
  never leaves your signer.
- **Your own server:** each app keeps its data on your Start9 box, in its own database and files.
  Nothing depends on relays or other infrastructure you don't control.
- **Agents are the connective tissue:** an AI agent works across every app through each app's
  MCP tools, so the suite itself becomes the agent's context. Agents draft; you approve.
- **Any piece can be swapped or left out.** Every app works on its own; links and agents make
  them better together.

## What changed and why

The relay architecture caused more trouble than it solved:

- **Relays aren't storage.** History depends on relays keeping it, which meant backfill,
  rate-limit and private-relay work in every app.
- **Privacy took a pile of machinery.** Data stored where the operator can't be trusted to read
  it needed area keys wrapped to the master key, grant proposals (NIP-144, NIP-DA), hashed
  d-tags, and Blossom files encrypted before upload. Even then, event kinds, tags and timestamps
  leaked what was logged and when.
- **Deleting is only a request** (kind 5), and every query runs on the device after downloading
  and decrypting everything.
- **Households are hard:** data encrypted to one key can't easily be shared with a spouse.
- **The signing chain is fragile:** a large share of recent commits across the apps are
  Android signer and file-picker fixes.
- **Running the relay** (Haven, its Start9 wrapper, Blossom limits, whitelists) became a
  project of its own.

What stays from Nostr is what it's good at: **identity** (sign-in, signatures on approvals),
**DMs** (notifications), and **publishing** things you choose to make public.

## The stack

| Layer | What | Notes |
|-------|------|-------|
| **Apps** | FiatLife (finance), NoMoXcel (bitcoin), CypherLog (home), ERV (health), TimeStamp (timeline and diary) | Each owns its own records and its own server; see [Where each app fits](#where-each-app-fits) |
| **Apps you don't control** | Mealie (recipes and meal plans), Immich (photos), YesChef (cooking, Android) | Connected through adapters that speak the interop contract on their behalf |
| **Identity** | Your npub; signing in with NIP-07 (browser), NIP-46 (bunker), NIP-55 (Amber on Android) | Each app checks your signature itself. The key stays in the signer |
| **Data** | Each app's server on the box: SQLite + attachment files on disk | TimeStamp: plain folders are canonical, SQLite is the index. Everyone else: the database is canonical |
| **Interop contract** | Shared IDs, links, record cards, change feeds, common MCP tools, drafts | A spec in this repo, not a shared library; any language can meet it |
| **Agents** | Any MCP client (Hermes, OpenClaw, Maple Agent, a desktop assistant) | Reads through each app's scoped MCP tokens; writes only as drafts |
| **Inference** | Maple Proxy (private cloud, TEE) or local (vLLM / llama.cpp) | Both OpenAI-compatible; health and money stay on private or local inference |
| **Relays** | Public relays (or your own) for Nostr DMs and opt-in public posts only | Nothing has to survive on a relay |
| **Remote access** | StartTunnel (WireGuard) on Start9; Tailscale / WireGuard elsewhere | Never expose app servers directly |

```mermaid
flowchart LR
  You((You)) -- "sign in / approve (Amber, bunker)" --> Apps
  subgraph Box[Your Start9 box]
    FL[FiatLife] <-- "cards / links" --> CL[CypherLog]
    CL <-- "cards / links" --> TS[TimeStamp]
    NX[NoMoXcel] -- "BTC totals" --> FL
    ERV[ERV] <-- "cards / links" --> CL
    MA[Mealie adapter] -- "meals" --> ERV
  end
  Apps[Each app: own DB + files + API + MCP]
  Agent[Agent] -- "MCP tools, scoped tokens" --> Box
  Agent -- "inference" --> LLM[Maple Proxy or local]
  Box -- "DM notifications" --> Relays[(Relays: DMs, public posts)]
```

## Where each app fits

Each fact has exactly one home (its **owner**). Other apps hold a link to it, never their own
copy. TimeStamp is the one deliberate exception: it copies what should be kept permanently and
sealed.

| App | Owns | Links to | Shows from other apps | Stack today |
|-----|------|----------|-----------------------|-------------|
| **FiatLife** | Income, bills, debts, budgets (including home-project budgets), net worth, goals | NoMoXcel wallets; CypherLog projects a budget belongs to | NoMoXcel BTC totals and cost basis; CypherLog project cards | Android (Kotlin) + web app with a Rust server; data on relays, attachments on Blossom |
| **NoMoXcel** | Bitcoin buys, UTXOs, cost basis (BTC-only accounting) | — | — (provides totals to FiatLife) | Android (Kotlin) + web app with a Rust server; data in its own SQLite database |
| **CypherLog** | Property, rooms, appliances, vehicles, equipment (including gym gear), maintenance schedules, warranties, service providers, projects and tasks, pets | FiatLife budgets; TimeStamp events; ERV (equipment use) | Budget cards; a project's timeline from TimeStamp | React web app + Android (Capacitor), Nostr only, no server |
| **ERV** | Health logs, workouts, sensor data, health metrics | CypherLog equipment; Mealie meals | Equipment cards; meal and nutrition cards | Android (Kotlin, local first) + web app with a Rust server; optional relay sync |
| **TimeStamp** | Dated history: diary entries, recordings, photos and documents, sealed and kept for good | Anything (as context for an entry) | Cards of the records an entry links to | Planned: Go + SQLite + plain folders (`SCHEMA.md` in its own repo) |
| **Mealie** (not ours) | Recipes, meal plans, nutrition estimates | — | — | Self-hosted; an adapter exposes cards and changes for ERV |

Examples of links that should work:

- A CypherLog project links its FiatLife budget (a live "spent $12,400 of $15,000" card) and its
  TimeStamp shared event (the project's timeline of photos and notes).
- FiatLife's net worth pulls NoMoXcel's BTC totals instead of manual BTC wallets.
- An ERV workout links the CypherLog squat rack it used; the rack's card shows its warranty.
- ERV shows the week's Mealie meal plan with per-serving nutrition next to training load.
- A TimeStamp entry about finishing the kitchen links the CypherLog project and FiatLife budget,
  and keeps sealed copies of the final photos and invoice.

## Principles

- **One home per fact.** If two apps could own something, decide which one does (see
  [Open decisions](#open-decisions)).
- **Link, don't copy.** Except TimeStamp, which copies on purpose to keep things permanently.
- **Your box holds your data.** No app depends on relays, Blossom or other services you don't
  run to keep its records.
- **Nostr is who you are and what you sign,** not where data lives.
- **Agents draft, you approve.** No agent changes a record directly.
- **Each app stands alone.** Every app is useful without the others, without links, and without
  an agent.
- **The contract is the shared part.** Apps meet one interop spec over plain HTTP; they can be
  written in different languages and rebuilt one at a time.
- **Standard parts.** Standard signers, MCP, OpenAI-compatible inference, SQLite, plain files.

## Interop contract (v0)

A few pages in this repo, plus a conformance test any app can run against itself. TimeStamp is
the reference implementation; its `SCHEMA.md` already follows most of
this.

1. **IDs and references.** Every record has a stable ID (UUIDv7). Anything outside the app
   refers to it as `<app>:<type>:<id>`, e.g. `fiatlife:budget:0195a8b2-…`,
   `cypherlog:project:0195…`. Records imported from elsewhere keep where they came from in
   `external_id` (`"<system>:<id>"`, e.g. `nostr:<event id>`, `mealie:recipe:<slug>`), and
   re-sending the same `external_id` is a no-op.
2. **Record cards.** `GET /api/v1/cards/{ref}` (and `POST /api/v1/cards` with a list of refs)
   returns a small, schema-free summary any app can render as a chip:

   ```json
   {
     "ref": "fiatlife:budget:0195a8b2-…",
     "title": "Kitchen remodel",
     "summary": "$12,400 of $15,000 spent",
     "icon": "budget",
     "figures": [{ "label": "Spent", "value": "$12,400" }, { "label": "Left", "value": "$2,600" }],
     "url": "https://fiatlife.box.local/budgets/0195a8b2-…",
     "updated_utc": "2026-12-13T14:00:00Z"
   }
   ```

   A card the caller may not see answers exactly like one that doesn't exist (`404`), so a link
   never leaks another app's private data.
3. **Links.** Each app stores its outgoing links (`from_ref`, `to_ref`, `relation`,
   `created_by`). `GET /api/v1/links?ref=…` lists them. Optional **backlink notices**
   (`POST /api/v1/backlinks`) let the target app show "linked from" too, the way Webmention
   works on the web.
4. **Change feeds.** `GET /api/v1/changes?cursor=…` returns refs changed and removed since a
   cursor, in the same shape as TimeStamp's sync feed. Apps that need another app's data live
   (FiatLife following NoMoXcel totals) follow its feed; it's pull-based, so there's no message
   broker and an app that was down just catches up.
5. **Sign-in and tokens.**
   - People sign in by signing a challenge with their npub (NIP-07, NIP-46 or NIP-55); Nostr-native
     clients can sign API requests directly (NIP-98). A password stays available for household
     members who don't use Nostr.
   - Devices, agents and other apps get **scoped tokens** from each app (which records, read or
     draft, expiry). App-to-app reads use a token you grant once in the target app ("let
     CypherLog read FiatLife budget cards"); the target app always decides what you may see.
6. **Common MCP tools.** Every app's MCP offers the same core tools under the same names:
   `search`, `get`, `get_card`, `list_links`, `recent_changes`, `create_draft`, plus its own.
   Agents learn the suite once.
7. **Provenance.** Every record says who wrote it: a person, an importer, or an agent (and which
   token).
8. **Drafts and approval.** Agents (and importers, where it matters) create drafts. Drafts
   appear in the app for you to approve or discard; nothing an agent writes takes effect until
   you do. Approved findings that connect apps are saved as links, so the next agent (or plain
   app screens) inherit them instead of re-guessing.
9. **Dates.** ISO 8601 everywhere. Vague dates ("summer 1987", "before 1902") use TimeStamp's
   fields: `date_sort`, `date_start`, `date_end`, `precision`, `display_label`.
10. **Extensions.** Shared shapes carry a namespaced `extensions` object (e.g.
    `extensions["org.cypherlog.project"]`) for app-specific extras.
11. **Discovery.** Each app learns where its peers are from Start9 dependencies (with an
    environment-variable override for Docker), not from a registry service.
12. **Apps you don't control.** A small adapter speaks the contract for them: cards, changes
    and links backed by the other app's own API (Mealie, Immich). The adapter owns nothing; the
    other app stays the owner.

## Backend rework: the basic structure

Every app ends up the same shape, whatever language it's in:

| Module | Does |
|--------|------|
| **Server** | One binary on the box that serves the app's API, MCP and web UI |
| **Store** | SQLite (WAL) as the source of truth, versioned migrations, a nightly database copy. Attachments are files on disk named by their SHA-256 |
| **Accounts** | npub sign-in by signed challenge, optional password, household members and roles, scoped tokens |
| **Sync** | Change feed plus edits that name the version they started from (`409 Conflict` on a clash), so Android apps can stay offline-first against their own server |
| **Interop** | Cards, links, backlinks and the change feed from the contract |
| **MCP** | The common tools plus the app's own, behind scoped tokens |
| **Drafts** | Pending changes from agents and importers, waiting for approval |
| **Jobs** | A small leased job queue in SQLite (imports, notifications, backups) |
| **Notifications** | Email, Shoutrrr, Nostr DM (NIP-17), webhook; the same channel design as TimeStamp |
| **Backups** | The data folder plus the nightly database copy; optional offline backups encrypted to the person's own `age` key, with a printed recovery kit |
| **Importer** | One-time move off relays (below) |

How that lands per app:

- **FiatLife, ERV, NoMoXcel:** their Rust web servers become the store. The Android apps (and
  NoMoXcel's Linux app) sync with their own server instead of relays. Keep Rust; no rewrite for
  uniformity's sake.
- **CypherLog:** gets a server for the first time, and keeps as much of its React UI as
  possible: swap the Nostr hooks for API calls. Its `NIP.md` kinds become the import spec.
- **TimeStamp:** built to the contract from the start (Go).
- **Shared code is optional.** Per-language helper libraries can appear once two apps in the
  same language need the same thing; the contract and its conformance test are what must be
  shared.

**Where privacy comes from now.** The server can read its own data, which is what makes search,
households and backups ordinary. The trust boundary is your box: full-disk encryption, the
private network (never exposed directly), encrypted offline backups, and per-record opt-in
encryption where something really needs it. Your nsec never touches an app; that also fixes
today's "the web server holds the unlocked key".

### Moving off relays

One importer per app, run once per person:

1. Sign in to the new server with your npub.
2. The app (browser or Android, where your signer is) fetches your events from your relays and
   decrypts them with your signer.
3. It posts them to the server's import endpoint. Each record keeps `external_id =
   "nostr:<event id>"`, so re-running the import is safe.
4. Blossom files are downloaded and checked against their SHA-256 (Blossom already names files by
   hash).
5. The importer reports counts per kind; you compare them with what the old app showed.
6. Relay data stays where it is, untouched, until you're confident; then the app stops syncing to
   relays.

## Agents: the connective tissue

When these apps were started, agents weren't a thing. Now they can do the cross-app joining at
question time ("is the kitchen remodel on budget, and when was the furnace last serviced?"), so
the apps don't each need integrations with every other app. Each app just has to be good
context.

- **Links are the skeleton; agents are the nervous system.** A connection that exists only in
  an agent's conversation disappears with it, and models change every few months. Connections
  worth keeping are saved as links once you approve them.
- **What makes an app good context:** stable refs, the common MCP tools, provenance, one date
  format, and cards before full records so an agent can look over a lot cheaply.
- **Scope stays boring:** one token per app, read-only by default, private and health data out
  unless granted, local or private inference for health and money.
- **Writes are drafts, for a concrete reason:** text inside your data (an emailed invoice, an
  imported letter) can carry instructions that try to steer an agent into acting in another app.
  Linking apps makes that risk bigger. Drafts you approve are the defence that holds. For
  high-stakes approvals, the approval can be a signature from Amber or the bunker.
- **No vault to start.** Each app enforces its own scope through MCP. A cross-app search cache
  can come later if per-app tools prove too slow; it would be a convenience, never the only copy.

### First thin slice

Prove each piece once, end to end, before widening:

1. TimeStamp's core server with cards, links, the change feed and MCP.
2. CypherLog on its own server, with one project linked to a TimeStamp shared event and a
   FiatLife budget card (FiatLife's Rust server adds the card endpoint only).
3. An agent answers "how's the kitchen remodel going?" from CypherLog, TimeStamp and the FiatLife
   card through MCP, and drafts a TimeStamp entry that you approve.

One project, three apps, one question, one approved draft. Adding the other apps afterwards is
repetition.

## Sharing scopes

Sharing is the same idea at different scopes: **share copies, not records.** Sharing builds a new
record from the private one with only what you chose; it never exposes the original.

| Share with | How |
|------------|-----|
| Only you | Your account on the app |
| Your household | Household accounts and roles in each app |
| Your agent | A scoped token per app |
| Another app | A token you grant in the target app; the target decides what each card shows |
| A private community | Later: copies sent to a group (relay-based groups are fine here, since they're copies) |
| Everyone | A copy published to public relays (e.g. ERV's share-a-workout) |

## Packaging

- **Start9 (primary).** One package per app. Optional dependencies wire peers together (the
  pattern FiatLife already uses for Mempool) and tell each app where the others are. No relay,
  Haven or Blossom dependency is required; a relay is only needed for Nostr DMs and public posts.
- **Docker / NAS (secondary).** The Rust servers already build plain Docker images. Needs:
  multi-arch images on a registry, one compose file for the whole suite with peer URLs as env
  vars, HTTPS (bundled Caddy or documented opt-out), and a VPN-first remote access guide. Until
  relay sync is removed, fix the image default `FL_INSECURE_RELAY_TLS=1`, which skips relay
  certificate checks.

## Agent-led install

An install guide written for an agent to follow, so setting up the suite is mostly "point your
agent at this".

1. **Check the machine:** Start9 or generic Docker host, CPU architecture, GPU (for local
   inference), disk, free ports, existing reverse proxy / VPN.
2. **Ask a few questions:** which apps, Maple vs local inference, which agent, domain or
   local-only, remote access method, notification channels.
3. **Generate config:** install the right Start9 packages, or a compose file for just the chosen
   apps. Secrets generated on the machine, never pasted into chat.
4. **Install and verify:** health checks pass; each app reachable over HTTPS on the private
   network only; sign-in with the user's npub works; peers can fetch each other's cards; each
   app passes the interop conformance test.
5. **Hand over:** app URLs, connecting the Android apps and signer, granting app-to-app tokens,
   creating the agent's scoped tokens, backups, updates.

Hard rules for the installing agent: never ask for or handle the user's private key; never open
ports to the internet without explicit approval; stop and ask when anything is unexpected. The
same guide covers updates and repairs (read the current setup, compare with the release, change
only what's needed).

## Existing work

**Signers (use, don't build): still needed for sign-in and approvals**
- Amber (Android, NIP-55 / NIP-46): already used by FiatLife, ERV and CypherLog.
- [nsecBunker for StartOS](https://github.com/hzrd149/nsecbunker-startos),
  [Bunker46 for StartOS](https://github.com/Start9-Community/bunker46-startos),
  [Signet for StartOS](https://github.com/Letdown2491/signet-startos): NIP-46 signers on Start9.
- [Keep](https://github.com/privkeyio/keep): NIP-46 key vault with threshold signing and
  constrained agent signing sessions. Worth a look if agent approvals ever need signing limits.

**Standards to build on**
- Sign-in: NIP-07, NIP-46, NIP-55 (signers), NIP-98 (signed HTTP requests).
- Notifications: NIP-17 DMs; Shoutrrr; plain SMTP.
- Interop: Webmention (backlink notices), oEmbed / Open Graph (the idea behind record cards),
  RFC 8628 (device sign-in for TVs), MCP.

**Self-hosted apps to connect rather than build**
- [Mealie](https://mealie.io): recipes, meal plans and nutrition; already the app of record
  for meal planning. YesChef (Android) cooks from it.
- [Immich](https://immich.app): photos; TimeStamp attaches from it.
- Maple Proxy, Mempool: existing Start9 packages.

**Parked relay-era research** (kept for reference; not on the plan)
- Scoped key grants: [NIP-144](https://github.com/nostr-protocol/nips/pull/2231),
  [NIP-DA](https://github.com/nostr-protocol/nips/pull/2411) / [Nscope](https://nscope.nave.pub/).
- Agent memory on relays: [Nomen](https://github.com/k0sti/nomen); Nostr MCP servers
  ([nostr-ops-mcp](https://github.com/llmops-pro/nostr-ops-mcp),
  [nostr-mcp-server](https://github.com/jorgenclaw/nostr-mcp-server)).
- Haven and its Start9 wrappers, and the planned wrapper fork.

**What doesn't exist (the actual new work)**
- The interop contract and its conformance test.
- Apps that link to each other's records and show live cards across apps.
- Agents working across a suite of real personal apps through scoped MCP, writing only drafts.

## Order of work

0. **Stop the bleeding, independent of the rest:** no new relay-based features. While FiatLife
   attachments still live on Blossom (public-read), encrypt them before upload or move them off
   first.
1. **Interop contract v0** in this repo, with a conformance test.
2. **TimeStamp core** (its ROADMAP Phase 1) as the first app built to the contract.
3. **CypherLog rebuild:** its own server, the relay importer, cards and links.
4. **First thin slice** (above): the kitchen-remodel question across CypherLog, TimeStamp and a
   FiatLife card.
5. **Move the Rust apps off relays**, smallest first: NoMoXcel, then FiatLife (including
   NoMoXcel BTC totals in net worth), then ERV (Android sync to its server, CypherLog equipment
   links).
6. **Mealie adapter** and ERV's meal and nutrition cards.
7. **Agent-led install guide**, then Docker/NAS packaging.

Each app's own roadmap runs alongside; new features should follow the contract once it exists,
so they don't need migrating later.

## Open decisions

| Decision | Options | Leaning |
|----------|---------|---------|
| Who owns subscriptions | CypherLog (home services) or FiatLife (they're bills) | FiatLife owns the bill; CypherLog links it to the appliance or service |
| CypherLog's server language | Go (like TimeStamp) or Rust (like the other three) | Owner's call |
| Shared code | Contract and conformance test only, or per-language helper libraries | Contract first; libraries only when two apps need the same code |
| Peer discovery | Start9 dependencies, env vars, a `suite.json` on the box | Start9 dependencies with an env-var override |
| App-to-app auth | Tokens granted by the user, or apps signing requests with their own Nostr keys (NIP-98) | User-granted tokens for v0 |

## Related

- TimeStamp `BRIEF.md`, `SCHEMA.md`, `ROADMAP.md`: the reference implementation of the storage,
  sync, notification and MCP patterns above.
- FiatLife `docs/TRANSACTIONS_AND_SPENDING_PLAN.md`: Maple proxy pattern, provider-agnostic AI
  client, financial planner (aggregate-only context).
- FiatLife `docs/LOCAL_LLM_INGESTION_PLAN.md`: document ingestion (paystubs, statements, bills):
  layout templates first, model fallback.
- ERV `docs/architecture/AI_COACH_MAPLE_INTEGRATION.md`: Maple proxy pattern.
- CypherLog `NIP.md`: today's event kinds, which become its import spec.
