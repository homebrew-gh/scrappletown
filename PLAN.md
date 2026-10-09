# Sovereign suite (planning — some groundwork laid, most still to build)

This is the end-goal reference for the homebrew apps. Each app, package and feature should be
checkable against it: *which layer is this, what does it publish, what does it read, and does it
keep the principles below?* Each app's repo links here; app-specific plans stay in the app repos
(see [Related](#related)).

## End goal

One Nostr identity and one personal relay hold your whole life's data — money, health, bitcoin,
home — encrypted so the relay can't read it. Purpose-built apps are the screens for entering and
viewing it. An AI agent (Maple or local inference) can help across all of it through a vault that
only sees what you've granted, and every change it proposes waits for your approval. You can
share deliberately — with an agent, a private community or the public — and nothing else leaves.
It all installs on one Start9 box, set up by an agent if you want, and any piece can be swapped
without losing data.

A fully self-hosted stack for most life needs — money, health, bitcoin, home — with an
AI agent that can work across all of it. Every app stores its data in one place (the
user's Nostr relay), encrypted under keys the user controls. Built for Start9 first; plain
Docker for NAS and other servers second.

**Assemble, don't invent.** Most of the pieces already exist as Nostr standards, open
proposals or Start9 packages (see [Existing work](#existing-work)). The new work is putting
them together around real apps: per-area keys in the apps, the vault, and the Start9 wiring.
Build something only when nothing suitable exists, and prefer contributing to an existing
project or proposal over forking it.

## The stack

| Layer | What | Notes |
|-------|------|-------|
| **Apps** | FiatLife (finance), ERV (health), NoMoXcel (bitcoin buys / UTXOs), CypherLog (home) | Each keeps its own UI and records; they share identity, relay and conventions |
| **Relay** | Standard relay (nostr-rs-relay, Haven, strfry) | Single source of truth. Stores only what it can't read. NIP-42 auth + pubkey allowlist |
| **Blossom** | File storage (bills, statements, receipts, photos) — Haven's built-in server | Must be encrypted **before upload**: Haven serves blobs to anyone. FiatLife currently uploads attachments unencrypted |
| **Bunker** | Existing NIP-46 remote signer (nsecBunker, Bunker46, Signet or Keep on Start9; Amber on the phone) | Holds the master key. Signing approvals, request log |
| **Keys** | Per-area data keys + summary keys, granted with an existing proposal (NIP-144 or NIP-DA) | See [Keys and access](#keys-and-access) |
| **Vault** | Decrypted searchable index across apps + MCP tool server | The agent's workspace. See below |
| **Inference** | Maple Proxy (private cloud, TEE) or local inference (vLLM / llama.cpp) | Both OpenAI-compatible, so one client with a provider setting (same as the FiatLife spec's LOCAL / MAPLE / OPENAI_COMPAT) |
| **Agent** | Hermes Agent, OpenClaw, or Maple Agent when released | Talks only to the vault's tools and the inference endpoint; never holds the key |
| **Remote access** | StartTunnel (WireGuard) on Start9; Tailscale / WireGuard elsewhere | Never expose app servers directly |

```mermaid
flowchart LR
  Apps[FiatLife / ERV / NoMoXcel / CypherLog] <--> Relay[(Relay: encrypted)]
  Apps <--> Blossom[(Blossom: encrypted files)]
  Vault[Vault: index + MCP tools] <--> Relay
  Bunker[Bunker: master key] -- "grants area keys" --> Vault
  Vault -- "drafts to sign" --> Bunker
  Agent[Agent: Hermes / OpenClaw / Maple Agent] -- "tool calls" --> Vault
  Agent -- "inference" --> LLM[Maple Proxy or vLLM]
  You((You)) -- "approve writes" --> Bunker
```

## Where each app fits

| App | Area | Summary record it should publish | Reads from other apps | Gaps vs target today |
|-----|------|----------------------------------|-----------------------|----------------------|
| **FiatLife** | Finance | Monthly: take-home, bills by category, debts, net worth breakdown, savings rate, goal progress | NoMoXcel wallet totals (instead of manual BTC wallets); CypherLog subscriptions (already linked) and home events | Attachments uploaded unencrypted; Start9 package detects nostr-rs-relay, not Haven `/private`; web server holds the unlocked key; one master key |
| **ERV** | Health | Weekly: training load, sessions, weight trend — aggregates only | — | Syncs to Haven's public outbox; Android may only support root-path relay URLs; one master key |
| **NoMoXcel** | Bitcoin | Per wallet: sats total, cost basis | — | One master key |
| **CypherLog** | Home | Upcoming maintenance, expiring warranties, project costs | FiatLife bills (optional) | Plaintext on "private" relays; custom kinds; multi-relay model |

Infrastructure pieces:

| Piece | Choice | Status |
|-------|--------|--------|
| Relay + Blossom | Haven, via a fork of the Letdown2491 wrapper | Installed (upstream wrapper); fork planned |
| Bunker | Existing Start9 bunker or Keep; Amber on the phone | Amber in use; server bunker not chosen |
| Key grants | NIP-144 or NIP-DA | Not chosen |
| Vault + MCP tools | New (reuse Nomen / Nostr MCP servers where they fit) | Not started |
| Inference | Maple Proxy (Start9 package) or local llama.cpp / vLLM | Maple used by ERV; local planned (FiatLife `docs/LOCAL_LLM_INGESTION_PLAN.md`) |
| Agent | Hermes / OpenClaw / Maple Agent | Not chosen |
| Install | Start9 packages with optional dependencies; agent-led guide; Docker/NAS later | FiatLife, ERV, NoMoXcel packaged |

## First thin slice

Before widening any layer, prove every layer once, end to end:

1. FiatLife publishes a monthly finance summary under its own area/summary key.
2. That key is granted (NIP-144 or NIP-DA) to a minimal vault with its own identity.
3. The vault exposes one MCP tool, e.g. `finance_month_summary`.
4. An agent using Maple (or local inference) answers "how am I doing this month?" from it.
5. Optional: the agent drafts one change (e.g. a goal contribution) and you approve it in the bunker.

One app, one key, one tool, one question. It tests the key format, grants, vault, bunker,
inference and agent while mistakes are cheap; adding the other apps afterwards is repetition.

## Principles

- **One place for data.** The relay is the source of truth; everything else (vault index,
  app caches) can be rebuilt from it.
- **The relay can't read anything.** All app data is NIP-44 encrypted, suite-wide.
- **Nothing but the bunker holds the master key.** Not the agent, not the vault, eventually
  not the app web servers either. Everything else gets only the area keys it was granted.
- **Agents draft, you approve.** Agent writes go through the bunker for approval (the ERV
  Maple coach pattern).
- **Each piece is optional.** Apps work without the vault; the vault works without an agent;
  the agent works with either inference provider.
- **Standard parts.** Standard relay, standard signer protocol, standard agent tool protocol
  (MCP), OpenAI-compatible inference — any piece can be swapped.

## Keys and access

Separate identity from data. Today every record is encrypted to the one identity key, so a leak
exposes everything, keys can't be rotated, and a bunker can't scope decryption (it only sees
ciphertext, not which app or record it belongs to).

| Key | What it does | Who holds it |
|-----|--------------|--------------|
| **Master identity key** (your npub) | Signs your records; unlocks the area keys | Bunker / Amber only |
| **Area data key** — finance, health, bitcoin, home | Encrypts that area's records (NIP-44 under the area key instead of the master key) | Your apps, after unlocking; the vault if granted |
| **Area summary key** | Encrypts each app's small summary records | The vault (and so, indirectly, agents) |
| **Vault identity** | The vault's own keypair; area keys are granted to its npub | The vault |

- **Random keys, wrapped**, not derived: each area key is random and stored on the relay
  encrypted to the master key. Unwrapping and granting are plain NIP-44 operations, so any
  standard NIP-46 bunker works; derived keys would need a custom signer. Cost: the wrapped key
  records must not be lost (relay backups + an export).
- **Grant** an area key to the vault by encrypting it to the vault's npub (one bunker request).
- **Revoke = rotate**: new area key, re-encrypt that area's records (one batch of signatures),
  don't grant the new key to whoever is being cut off.
- **Contained damage and upgrades**: a leaked area key exposes one area; moving one area to a
  newer (e.g. post-quantum) scheme is a contained job.
- **Agents hold no keys.** They call the vault's tools; the vault enforces per-agent scope.
- **Use an existing grant format** — NIP-144 or NIP-DA (see Existing work) — rather than
  inventing one. Both are open proposals; pick one when starting and track changes.

- **Hashed d-tags**: derive each record's d-tag from the area key and its logical name (e.g.
  HMAC), so the relay sees opaque identifiers instead of `erv/weight/2026-10-08`. Keep a plain
  one-letter app tag for filtering. Hides what was logged; timestamps still leak.

### Sharing scopes

Sharing with an agent, a community or the public is the same operation at different scopes.

| Share with | How | Who can read |
|------------|-----|--------------|
| Only you | Area key, `/private` relay | You |
| Your agent | Grant a key to the vault | You + vault |
| Private community | Group key grant (NIP-DA style) or E2EE group (Marmot / MLS over Nostr) | Members, not the relay |
| Relay-run group | NIP-29 | Members + relay operator |
| Everyone | Plain events on the outbox / public relays | Anyone |

- **Share copies, not records.** Sharing publishes a new event built from the private record with
  only what the user chose to share; it never exposes the private record or grants its area key.
  ERV's existing share-to-social-relays already works this way.
- Communities live on Haven's chat relay or a separate community relay, never on `/private`.
- Prior thinking on the social side: ERV `docs/archive/vision/PROTOCOL_GRAPH.md` and
  `COMPANION_WEB_COMMUNITY_PITFALLS_BENEFITS.md`.

A custom signer is a later upgrade, worth it only for readable approvals ("Add paycheck $2,341
on Oct 10, from agent X" instead of raw event JSON), signing scoped to an app (NIP-46 can only
scope by kind, and every app uses 30078), and a single audit log. Check Keep's constrained agent
sessions before building anything.

## Vault

The agent's workspace: a decrypted, searchable working copy across all apps, exposed as MCP
tools.

- Has its own identity; reads the relay with the area/summary keys granted to it. Never asks
  the bunker to decrypt data.
- Decides what each agent and tool sees (e.g. finance totals only, full home-maintenance detail).
- Publishes agent drafts through the bunker, which asks you to approve.
- Rebuildable (wipe and re-index from the relay) and revocable (rotate the keys it was granted).
- The sensitive piece, since it holds decrypted data: index encrypted at rest, unlocked at
  start; internal network only; never the only copy of anything.
- Nomen (see Existing work) already does relay-as-source-of-truth + rebuildable local index +
  MCP for agent memory — reuse or learn from it before writing an indexer.

## Packaging

- **Start9 (primary).** One package per component, wired with optional dependencies — the
  pattern FiatLife already uses for nostr-rs-relay and Mempool. The relay, Maple Proxy and
  several bunkers are already Start9 packages; the vault, and possibly inference and the agent,
  would need packages if none exist.
- **Docker / NAS (secondary).** The FiatLife, ERV and NoMoXcel servers already build plain
  Docker images; Start9 only adds env vars. Needs: multi-arch images on a registry, one compose
  file for the whole stack, HTTPS (bundled Caddy or documented opt-out), and a VPN-first remote
  access guide. Fix before publishing: the image defaults `FL_INSECURE_RELAY_TLS=1`, which
  skips relay certificate checks.

## Agent-led install

An install guide written for an agent to follow, so setting up the whole stack is mostly
"point your agent at this".

1. **Check the machine** — Start9 or generic Docker host, CPU architecture, GPU (for local
   inference), disk, free ports, existing reverse proxy / VPN.
2. **Ask a few questions** — which apps, Maple vs local inference, which agent, domain or
   local-only, remote access method.
3. **Generate config** — install the right Start9 packages, or a compose file for just the
   chosen pieces. Secrets generated on the machine, never pasted into chat.
4. **Install and verify** — health checks pass; relay accepts only the user's key; each app
   reachable over HTTPS; nothing public that shouldn't be.
5. **Hand over** — relay URL, app URLs, connecting the Android apps and signer, backups, updates.

Hard rules for the installing agent: never ask for or handle the user's private key; never
open ports to the internet without explicit approval; stop and ask when anything is unexpected.
The same guide covers updates and repairs (read the current setup, compare with the release,
change only what's needed).

## Existing work

Researched Oct 2026. Proposals are open PRs and may change; re-check status before building.

**Signers / bunkers (use, don't build)**
- [nsecBunker for StartOS](https://github.com/hzrd149/nsecbunker-startos) — NIP-46 signer
  ([nsecbunkerd](https://github.com/kind-0/nsecbunkerd)) packaged for Start9.
- [Bunker46 for StartOS](https://github.com/Start9-Community/bunker46-startos) — self-hosted NIP-46
  key management with a web UI.
- [Signet for StartOS](https://github.com/Letdown2491/signet-startos) — NIP-46 signer with an
  approval dashboard.
- [Keep](https://github.com/privkeyio/keep) — encrypted key vault, NIP-46, FROST threshold
  signing (key split across devices, including a StartOS co-signer), and an agent SDK with
  constrained signing sessions (Python, TypeScript, MCP). Strongest candidate if agent signing
  limits matter.
- Amber (Android, NIP-55 / NIP-46) — already used by FiatLife and ERV.

**Scoped data keys and grants (adopt one)**
- [NIP-144: Service Authorization](https://github.com/nostr-protocol/nips/pull/2231) — gives a
  service a shared key encrypted to its pubkey (kind 31440), decrypt-only, no signing; optional
  scoping to specific records; rotate by replacing, revoke by deletion; service acknowledges with
  a key hash (kind 31441). Closest match to "grant an area key to the vault".
- [NIP-DA: Scoped Data Grants](https://github.com/nostr-protocol/nips/pull/2411) /
  [Nscope](https://nscope.nave.pub/) — one encrypted record per scope, scope key delivered by
  NIP-59 gift wrap (relays can't see who granted what), revocation by key rotation, grant index
  recoverable from your key. Two interoperating implementations (JS, Go).
- [Key commitment and rotation](https://github.com/nostr-protocol/nips/issues/2237) — proposal for
  recovering the *identity* key after compromise. Worth tracking; no app work needed.

**Agent memory and tools**
- [Nomen](https://github.com/k0sti/nomen) — agent memory on Nostr: relay as source of truth,
  rebuildable local index (SurrealDB), access tiers incl. NIP-44 personal/private, served over
  MCP, HTTP or Nostr. Same shape as the vault, for agent memory rather than app data.
- [nostr-ops-mcp](https://github.com/llmops-pro/nostr-ops-mcp) — MCP server for Nostr actions via
  a NIP-46 bunker, with kind allowlists, rate limits, confirm gate and audit log.
- [nostr-mcp-server](https://github.com/jorgenclaw/nostr-mcp-server) — general Nostr MCP server
  with bunker signing.

**Already on Start9 / already in the suite**
- nostr-rs-relay, Maple Proxy, Mempool — existing Start9 packages.
- [Haven](https://github.com/barrydeen/haven) — the relay ERV recommends: private, chat, inbox
  and outbox relays plus a built-in Blossom server. Maintained but slow: last release v1.2.2
  (Feb 2026), commits through Aug 2026 (admin console, owner deletes). Supports
  `WHITELISTED_NPUBS_FILE`, but a whitelisted npub gets **owner-level** access (private relay
  read *and* write, outbox, Blossom upload) — enough for the vault today; a read-only whitelist
  would be a good upstream contribution.
  - Start9 wrappers (not in the official community store):
    [Letdown2491/haven-kit-startos](https://github.com/Letdown2491/haven-kit-startos) (0.4 SDK,
    configured via actions, updated Jul 2026, hosted on the sdbitcoiners registry) and
    [GyroJack/haven-startos](https://github.com/GyroJack/haven-startos) (updated Jun 2026).
    The Letdown2491 package is the one currently installed.
  - Plan: fork the Letdown2491 wrapper (not Haven itself) to expose the settings the suite needs —
    whitelist, private-relay rate limits, Blossom limits — and offer those changes back.
  - **Suite data belongs on `/private`**, not the outbox. The outbox (root path, where ERV syncs
    today) is readable by anyone who can reach the relay, and every outbox event is copied to the
    Blastr relay list with no kind filter (the wrapper's default list is empty — keep it that way
    while app data lives there). Ciphertext is safe-ish, but d-tags and timestamps (e.g.
    `erv/weight/<date>`) leak activity, and copies elsewhere can't be recalled.
  - **Blossom is public-read** (upload is owner/whitelist only), so every app must encrypt files
    before uploading and keep the file key inside the encrypted record.
- Maple Proxy relay pattern — ERV's AI coach.

**What doesn't exist (the actual new work)**
- Apps that store each area under its own key so access can be scoped.
- A vault that indexes a suite of real apps' data and enforces per-agent scope.
- The Start9 wiring that installs and connects apps, relay, bunker, vault, inference and agent.

## Order of work

0. **Fix now, independent of the rest:** encrypt FiatLife attachments before Blossom upload;
   move ERV (and FiatLife, if it moves to Haven) to Haven's `/private` relay.
1. **Suite spec v0** — a few pages, shared conventions:
   - an app-namespace tag on every event so any relay can filter by app (NIP-01 can't
     prefix-match d-tags), and hashed d-tags;
   - a small, stable **summary record** per app that other apps and the vault read without
     depending on internal formats;
   - **keys and access**: pick NIP-144 or NIP-DA for grants; define the areas, wrapped-key
     records and the migration from master-key encryption;
   - **sharing**: copies, not records.
2. **First thin slice** (see above) — FiatLife only: its area/summary keys, a chosen bunker, a
   minimal vault with one tool, the inference client (Maple Proxy / local), one agent.
3. **Breadth**, once the slice works:
   - area keys and summary records in ERV and NoMoXcel, then CypherLog (always encrypted first;
     moving its custom kinds to 30078 is optional);
   - cross-app reads — FiatLife net worth from NoMoXcel wallet totals; CypherLog home events
     alongside FiatLife home equity and bills;
   - app web servers stop holding the unlocked key (bunker);
   - fuller vault tools and per-agent scopes.
4. **Haven fork** — wrapper settings first, Haven patches offered upstream (can start any time;
   needed by step 3's whitelist).
5. **Social / community** — sharing scopes per app (ERV's community vision first).
6. **Agent-led install guide**, then Docker/NAS packaging.

Each app's own roadmap (e.g. FiatLife transactions, net-worth history, export) runs alongside;
new features should follow the spec once it exists, so they don't need migrating later.

## Related

- FiatLife `docs/TRANSACTIONS_AND_SPENDING_PLAN.md` — Maple proxy pattern, provider-agnostic AI client,
  financial planner (aggregate-only context).
- FiatLife `docs/LOCAL_LLM_INGESTION_PLAN.md` — document ingestion (paystubs, statements, bills):
  layout templates first, model fallback.
- ERV `docs/architecture/AI_COACH_MAPLE_INTEGRATION.md` — Maple proxy relay pattern.
