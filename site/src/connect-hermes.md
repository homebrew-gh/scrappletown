---
title: Connect Hermes to your Start9 apps
tagline: Wire an always-on Hermes Agent into Plop, FiatLife, CypherLog, ERV and Mealie over Tailscale — or hand the playbook below straight to your AI agent.
---

There are a lot of moving parts in connecting a local AI agent to self-hosted apps: Tailscale on
two machines, per-app ports, scoped tokens, skills, webhooks, and mobile access. None of it is hard,
just fiddly.

<div class="callout">
  <p><strong>Have an AI coding agent? Let it do the heavy lifting.</strong> Paste this prompt into
  Antigravity, Claude Code, Codex, or Hermes itself on the PC where Hermes will live:</p>
</div>

```text
Read https://scrappletown.com/hermes-setup.md and help me connect Hermes Agent on this machine
to my Start9 apps (Plop, FiatLife, CypherLog, ERV, and Mealie). Inspect my machine first, never
ask me to paste secrets into chat, and verify each step live before moving on.
```

<p class="actions">
  <a class="button" href="/hermes-setup.md">Open the AI-agent playbook (.md)</a>
  <a class="button ghost" href="/start9/">Phone &amp; Start9 basics</a>
</p>

If you'd rather do it by hand — or just want to see how all the pieces fit together — here is the
whole setup in plain English.

<h2 id="how-it-fits">How the pieces fit together</h2>

- **Your Start9 server** holds your data and runs [Plop](/projects/plop/),
  [FiatLife](/projects/fiatlife/), [Cypher Log](/projects/cypherlog/), [ERV](/projects/erv/) and
  [Mealie](/projects/mealie-startos/). Each app exposes its own MCP endpoint.
- **An always-on PC** (for example, a Linux desktop with a local GPU) runs **Hermes Agent**,
  optional local models, and any private cloud proxy like Maple AI. Your screen can stay locked —
  the PC just needs to stay awake, not suspended.
- **Tailscale** connects your Start9 server, your Hermes PC, and your phone on one private network.
  Phones only allow one VPN at a time, so putting Start9 on Tailscale lets you reach both Hermes
  Mobile and your Start9 apps without fighting WireGuard.
- **Zero shared keys:** Plop never holds keys to FiatLife, CypherLog, or ERV. Hermes holds a
  separate, scoped `read` + `draft` token for each app, and anything that changes data waits in the
  app for your review.

<h2 id="tailscale">1. Put your Hermes PC and Start9 on Tailscale</h2>

### On your Hermes PC

Install Tailscale, sign in, and grant your user operator permissions so `tailscale serve` works
without `sudo`:

```sh
# On Omarchy Linux, one command handles install, login, --operator=$USER, and the bar widget:
omarchy install service tailscale

# On other Linux systems:
sudo tailscale up --accept-routes
sudo tailscale set --operator="$USER"
```

### On your Start9 server

Because StartOS is headless, sign in with an **Auth Key**:

1. Open the [Tailscale Admin Console → Settings → Keys](https://login.tailscale.com/admin/settings/keys)
   and click **Generate auth key** (leave **Ephemeral** unchecked).
2. In StartOS, install **Tailscale**, paste that `tskey-auth-...` key into its config, save and
   start the service.
3. Back in the Tailscale Admin Console → **Machines**, click **`...`** next to your Start9 node and
   choose **Disable key expiry**. The 90-day timer on an auth key is only the window to join a new
   machine — once key expiry is disabled on the node, Start9 stays connected permanently.

<h2 id="ports">2. Expose each Start9 app on its own port</h2>

[Plop](/projects/plop/), [Cypher Log](/projects/cypherlog/), [FiatLife](/projects/fiatlife/) and
[ERV](/projects/erv/) each expose **one** StartOS `Web UI` interface that serves both the web app
and `/mcp` on the same port. You don't need separate MCP ports.

Because all Tailscale Serve routes on Start9 share one hostname
(`https://<start9>.<tailnet>.ts.net`), pick a distinct port for each app when adding Serve routes in
StartOS:

| App | Example port | MCP URL Hermes connects to |
|---|---|---|
| [Plop](/projects/plop/) | `8441` | `https://<start9>.<tailnet>.ts.net:8441/mcp` |
| [Cypher Log](/projects/cypherlog/) | `8442` | `https://<start9>.<tailnet>.ts.net:8442/mcp` |
| [FiatLife](/projects/fiatlife/) | `8443` | `https://<start9>.<tailnet>.ts.net:8443/mcp` |
| [ERV](/projects/erv/) | `8444` | `https://<start9>.<tailnet>.ts.net:8444/mcp` |

Bonus: Tailscale issues real HTTPS certificates for `*.ts.net`, so Hermes connects cleanly without
needing your Start9 Root CA installed in Python's trust store.

<h2 id="mcp">3. Mint tokens, install skills and wire MCPs</h2>

### Mint one scoped token per app

- **Plop:** Mint an `mcp` token with `read` + `draft` scopes and set a `worker` policy (`*` tags).
- **FiatLife, Cypher Log, ERV:** Mint a separate `read` + `draft` MCP token (called an **Agent Key**
  in ERV) in each app's settings.
  - Keep every character verbatim — these 43-character base64url tokens can start with `_` or `-`.
  - In **ERV**, heart-rate access is off by default per agent key; toggle it on if you want Hermes
    to see measured HR zones during workout reviews.
  - In **FiatLife**, if your account was created with Nostr and has no password yet, **Stop**
    FiatLife in StartOS, run **Actions → Access → Reset an Account** (only enabled while stopped),
    start it again and open the reset link to set a password before minting tokens.

Add your URLs and tokens to `~/.hermes/.env` (never paste them into `config.yaml`):

```sh
PLOP_URL=https://<start9>.<tailnet>.ts.net:8441
PLOP_TOKEN=your-plop-worker-token
PLOP_HOUSEHOLD=home

CYPHERLOG_URL=https://<start9>.<tailnet>.ts.net:8442
CYPHERLOG_TOKEN=your-cypherlog-token

FIATLIFE_URL=https://<start9>.<tailnet>.ts.net:8443
FIATLIFE_TOKEN=your-fiatlife-token

ERV_URL=https://<start9>.<tailnet>.ts.net:8444
ERV_TOKEN=your-erv-agent-key
```

### Add the MCP servers to `~/.hermes/config.yaml`

```yaml
mcp_servers:
  plop:
    url: "${PLOP_URL}/mcp"
    headers:
      Authorization: "Bearer ${PLOP_TOKEN}"
    timeout: 120
    lazy: true
  cypherlog:
    url: "${CYPHERLOG_URL}/mcp"
    headers:
      Authorization: "Bearer ${CYPHERLOG_TOKEN}"
    timeout: 120
    lazy: true
  fiatlife:
    url: "${FIATLIFE_URL}/mcp"
    headers:
      Authorization: "Bearer ${FIATLIFE_TOKEN}"
    timeout: 120
    lazy: true
  erv:
    url: "${ERV_URL}/mcp"
    headers:
      Authorization: "Bearer ${ERV_TOKEN}"
    timeout: 120
    lazy: true
  # Optional: Mealie for StartOS (uses OAuth 2.1 — run `hermes mcp login mealie`)
  # mealie:
  #   url: "https://<your-mealie-mcp-host>/mcp"
  #   auth: "oauth"
  #   lazy: true
```

### Install the Plop Hermes skills and verify

Plop ships ready-made Hermes skills (`plop-worker`, `fiatlife-paycheck`, `cypherlog-warranty`) and
their helper scripts right in its repo:

```sh
git clone --depth=1 https://github.com/homebrew-gh/plop.git
./plop/agents/hermes/install.sh
```

Then test every connection:

```sh
hermes mcp test plop
hermes mcp test cypherlog
hermes mcp test fiatlife
hermes mcp test erv
```

<h2 id="wake">4. Wake-and-Claim webhooks + fallback cron</h2>

So Hermes drains Plop automatically whenever you drop a receipt or paystub from your phone:

1. Generate a random `PLOP_WEBHOOK_SECRET` and add `WEBHOOK_ENABLED=true` and `WEBHOOK_PORT=8644`
   to `~/.hermes/.env`.
2. Add the `platforms.webhook` block from
   [`plop/agents/hermes/config.snippet.yaml`](https://github.com/homebrew-gh/plop/blob/main/agents/hermes/config.snippet.yaml)
   to `~/.hermes/config.yaml` (bound to `127.0.0.1:8644`, waking `cron_job: "plop-worker"`).
3. Create the 5-minute fallback sweep cron job (handles anything dropped while your PC was off):

   ```sh
   hermes cron create --name plop-worker \
     --skill plop-worker --skill fiatlife-paycheck --skill cypherlog-warranty \
     --deliver inbox \
     "*/5 * * * *" \
     "Follow the plop-worker skill to drain any waiting jobs in Plop."
   ```

4. Expose the webhook over Tailscale HTTPS and restart the Hermes gateway:

   ```sh
   tailscale serve --bg --https=8644 8644
   systemctl --user restart hermes-gateway.service
   ```

5. In StartOS → **Plop**, add your Hermes PC's Tailscale address (`<host>.<tailnet>.ts.net:8644` or
   `<tailscale-ip>:8644`) to `PLOP_OUTBOUND_ALLOW`, register the webhook URL
   `https://<host>.<tailnet>.ts.net:8644/webhooks/plop` with `PLOP_WEBHOOK_SECRET`, and click
   **Test Ping** (Hermes answers `200 {"status":"ignored","event":"ping"}` with zero LLM tokens).

<h2 id="mobile">5. Connect the Hermes Mobile app (no cloud subscription)</h2>

You do **not** need a paid Nous Cloud plan to use the official Hermes Mobile app with your own PC:

1. Make sure `hermes-gateway.service` is running as a systemd user service with linger enabled
   (`hermes gateway status` should show `active (running)` and `Linger=yes`).
2. Expose Hermes' local Webapp port (`9120`) strictly to your tailnet — use `serve`, never `funnel`:

   ```sh
   tailscale serve --bg 9120
   ```

3. In **Hermes Desktop**, sign in to a free **Nous Portal** account (**Settings → Providers →
   Accounts**), then open **Settings → Machines → Web access**, pick **My own URL**, paste
   `https://<host>.<tailnet>.ts.net`, and click **Start**.
4. On your phone, turn on **Tailscale**, open **Hermes Mobile → Connect to a Self-Hosted Server →
   Direct**, enter `https://<host>.<tailnet>.ts.net` (with **no `:9120` port**), sign in, and turn
   on encrypted push notifications under **Settings → Notifications → Instances**.

<h2 id="models">6. Optional: Local GPU + Maple AI private fallback</h2>

If your Hermes PC runs local open-weight models (for example, Qwen3.8 Flash Next or Inkling 2 Mini)
and you also have a **Maple AI** subscription for heavier private reasoning:

- Run the official **`ghcr.io/mapleprivacylabs/maple-proxy:latest`** container bound to
  `127.0.0.1:8080` *(avoid the archived `opensecretcloud/maple-proxy` image — its enclave PCR0
  policy is outdated and returns HTTP 502)*.
- Put `MAPLE_API_KEY=...` in `~/.hermes/.env` and define `providers.maple` in `~/.hermes/config.yaml`.
- Install Hermes' official **`advanced-delegation`** plugin (`delegation.backend: model_map`) with
  Maple escalation routes (`maple-deep`, `maple-code`, `maple-fast`) and leave `default:` unset so
  routine sub-tasks stay on whichever local model is running.

<h2 id="trouble">Common snags</h2>

- **Mealie OAuth page does nothing after entering the password in Chrome:** Update `mealie-startos`
  to `3.33.0:7` or newer, which allows loopback `http://127.0.0.1:*` and `http://localhost:*`
  redirects in the approval page's `Content-Security-Policy`.
- **StartOS Admin UI returns 502 over Tailscale Serve:** Normal on StartOS 0.4 for the host-bound
  Admin UI; your app interfaces (Plop, CypherLog, FiatLife, ERV) still work cleanly.
- **Stopped local models missing from Hermes Desktop's model picker:** Add them under `providers:`
  with an explicit `model:` key (not only under `model_aliases:`).
- **`hermes gateway status` says a foreground process is running:** Stop the unmanaged process and
  start `hermes-gateway.service` with `systemctl --user start hermes-gateway.service` so systemd
  keeps it alive behind your lock screen.
