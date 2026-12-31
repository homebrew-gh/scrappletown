# Connect Hermes Agent to Scrappletown (Start9) — AI Agent Setup Playbook

This document is written for an AI coding agent (Antigravity, Claude Code, Codex, Hermes, etc.)
helping a human wire up **Hermes Agent** on an always-on desktop/workstation to their self-hosted
Start9 apps (**Plop**, **FiatLife**, **CypherLog**, **ERV**, and **Mealie**), plus **Hermes Mobile**
over Tailscale and optional **local GPU + Maple AI** model routing.

## Rules for the agent running this playbook

1. **Inspect the user's machine first.** Before suggesting models or commands, check OS, CPU/GPU,
   RAM/VRAM, local model runner (`omarchy-local-ai`, Ollama, LM Studio, llama.cpp), `hermes`
   installation, `~/.hermes/config.yaml`, and `tailscale status`.
2. **Never ask the user to paste secrets into chat.** Tell them to add API keys, bearer tokens, and
   webhook secrets directly to `~/.hermes/.env` (mode `0600`). Verify presence/length without ever
   printing secret values.
3. **Verify every step live before moving on:**
   - Local runner status (`omarchy models status` or equivalent)
   - `maple-proxy`: `GET http://127.0.0.1:8080/health` and `GET /v1/models`
   - Gateway: `hermes gateway status` (`active (running)` + systemd linger)
   - Tailscale: `tailscale status` and `tailscale serve status`
   - Each MCP: `hermes mcp test <name>`
   - Webhook: signed HMAC V2 `ping` returning `200 {"status":"ignored","event":"ping"}`
4. **Keep Start9 credentials strictly separated.** Plop never holds FiatLife, CypherLog, ERV, or
   Mealie keys. Each app gets its own independent scoped MCP token in `~/.hermes/.env`.

---

## Stage 1 — Local Models & Optional Maple AI Private Fallback

Skip or adapt this stage based on the user's hardware and preferred inference setup.

### Local models
- On **Omarchy Linux** (`omarchy-local-ai`), check `/usr/share/omarchy-local-ai/best.toml` and
  `omarchy models status`.
- Watch concurrent RAM/VRAM budgets: on a 128 GB unified-memory machine (e.g., AMD Strix Halo),
  `qwen3.8-flash-next-gufo` (~92–100 GiB) and `inkling-2-mini-gufo` (~34 GiB) cannot run at the
  same time. Install both and swap when needed (`omarchy models stop && omarchy models start <id>`).
- **Hermes Desktop picker tip:** Hermes Desktop's model picker reads from `providers:` (not
  `model_aliases:`). Add static `providers:` entries with `model:` pinned so stopped local models
  still appear in the picker alongside `model_aliases:` for `/model <alias>` in chat:

```yaml
providers:
  local-qwen:
    base_url: "http://127.0.0.1:11435/v1"
    key_env: "HERMES_MODEL_API_KEY"
    model: "qwen3.8-flash-next-gufo"
  local-inkling:
    base_url: "http://127.0.0.1:11436/v1"
    key_env: "HERMES_MODEL_API_KEY"
    model: "inkling-2-mini-gufo"
```

### Optional: Maple AI private TEE cloud fallback (`maple-proxy`)
- **Important image warning:** Always use `ghcr.io/mapleprivacylabs/maple-proxy:latest` (NOT the
  archived `ghcr.io/opensecretcloud/maple-proxy`, which fails enclave PCR0 attestation with HTTP 502).
- On Linux with rootless Podman, create `~/.config/containers/systemd/maple-proxy.container`:

```ini
[Unit]
Description=Maple AI OpenAI-compatible TEE Proxy
PartOf=graphical-session.target

[Container]
Image=ghcr.io/mapleprivacylabs/maple-proxy:latest
Pull=missing
ContainerName=maple-proxy
PublishPort=127.0.0.1:8080:8080
Environment=MAPLE_HOST=0.0.0.0
Environment=MAPLE_PORT=8080
Environment=MAPLE_BACKEND_URL=https://enclave.trymaple.ai
Environment=MAPLE_PCR0_ENVIRONMENT=production
Environment=MAPLE_REQUEST_TIMEOUT_SECS=300
Environment=MAPLE_STREAM_IDLE_TIMEOUT_SECS=300
Environment=RUST_LOG=info
ReadOnly=true
DropCapability=ALL
NoNewPrivileges=true

[Service]
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
```

*(Note: avoid `Wants=network-online.target` in `--user` systemd units, as user sessions often lack a
user wait-online unit and stall 90 seconds on start.)*

- Have the user add `MAPLE_API_KEY=<key>` to `~/.hermes/.env`, start `maple-proxy.service`, verify
  `GET http://127.0.0.1:8080/health`, and query `GET http://127.0.0.1:8080/v1/models` with
  `Authorization: Bearer $MAPLE_API_KEY` to discover the exact model IDs on their plan.
- Add `providers.maple` (`base_url: "http://127.0.0.1:8080/v1"`, `key_env: "MAPLE_API_KEY"`).
- Enable Hermes' official `advanced-delegation` plugin (`hermes plugins install --enable advanced-delegation`)
  and configure `delegation.backend: model_map` with Maple escalation routes (`maple-deep`,
  `maple-code`, `maple-fast`). Leave `default:` unset so routine delegated tasks stay on whichever
  local model is running.

---

## Stage 2 — Always-On Gateway, Tailscale & Hermes Mobile

### Always-on background gateway (screen can stay locked)
- Locking the desktop screen does NOT stop GPU access, Podman containers, or `hermes-gateway.service`.
  Only suspend/sleep pauses them.
- Verify `hermes gateway status` shows the systemd user service `active (running)` and
  `Linger=yes` (`loginctl enable-linger $USER`). If an unmanaged foreground gateway process is
  running instead of the systemd service, stop it and run `systemctl --user start hermes-gateway.service`.

### Tailscale on both the Hermes PC and Start9
Phones only allow one active VPN profile at a time, so putting both the Hermes PC and Start9 on
Tailscale lets one connection reach everything (and gives valid HTTPS certs with no Root CA setup).

1. **On the Hermes PC:**
   - On Omarchy Linux: `omarchy install service tailscale` (installs `tailscale`, enables
     `tailscaled.service`, signs in, sets `--operator=$USER`).
   - On other Linux/macOS: install Tailscale, run `sudo tailscale up --accept-routes`, and run
     `sudo tailscale set --operator=$USER`.
2. **On Start9 (StartOS 0.4):**
   - Install the StartOS **Tailscale** package.
   - Generate a one-off **Auth Key** (`tskey-auth-...`, leave **Ephemeral** unchecked) at
     `https://login.tailscale.com/admin/settings/keys` and paste it into StartOS's Tailscale config.
   - Once Start9 joins your tailnet, go to `https://login.tailscale.com/admin/machines`, click
     `...` on the Start9 node, and click **Disable key expiry**. (The 90-day timer on the auth key
     only limits how long you have to register the node — disabling key expiry keeps the node online
     permanently.)

### Hermes Mobile (free, self-hosted — no Nous Cloud subscription needed)
1. Expose Hermes' loopback Webapp strictly to your tailnet (NEVER use `tailscale funnel`):
   ```bash
   tailscale serve --bg 9120
   tailscale serve status
   ```
   Note the printed `https://<host>.<tailnet>.ts.net` URL.
2. In **Hermes Desktop** (or via `hermes auth add nous` + `hermes webapp register --public-url ...`):
   - Sign in to a free **Nous Portal** account (**Settings → Providers → Accounts**).
   - Enable **Settings → Machines → Web access → My own URL**, paste
     `https://<host>.<tailnet>.ts.net`, and click **Start**.
   - Verify `hermes webapp --status` reports `Serving at http://127.0.0.1:9120`.
3. On the phone: connect Tailscale → open **Hermes Mobile** → **Connect to a Self-Hosted Server** →
   **Direct** → enter `https://<host>.<tailnet>.ts.net` (no `:9120` port) → sign in with Nous →
   enable encrypted push notifications under **Settings → Notifications → Instances**.

---

## Stage 3 — Expose Start9 Apps Over Tailscale Serve (1 Port Per App)

**Plop**, **CypherLog**, **FiatLife**, and **ERV** are all built on `homebrew-server` and each
expose **one** StartOS `Web UI` interface that serves both the web UI and `/mcp` on the same port.
Because all Serve routes on Start9 share one hostname (`https://<start9>.<tailnet>.ts.net`), pick
distinct non-overlapping ports in StartOS's **Add Serve** UI — for example:

| App | Suggested Serve Port | MCP URL |
|---|---|---|
| Plop | `8441` | `https://<start9>.<tailnet>.ts.net:8441/mcp` |
| CypherLog | `8442` | `https://<start9>.<tailnet>.ts.net:8442/mcp` |
| FiatLife | `8443` | `https://<start9>.<tailnet>.ts.net:8443/mcp` |
| ERV | `8444` | `https://<start9>.<tailnet>.ts.net:8444/mcp` |

*(Note: on StartOS 0.4, third-party app interfaces work cleanly over Tailscale Serve, while the
host-bound StartOS Admin UI can return 502/hang due to bridge-to-loopback routing.)*

---

## Stage 4 — Mint Scoped Tokens, Install Skills & Connect MCPs

### Mint separate tokens
- **Plop:** Mint an `mcp` token with `["read", "draft"]` scopes + an `agent_policies` row with
  `mode: "worker"` and `allowed_tag_ids: ["*"]`.
- **FiatLife / CypherLog / ERV:** Mint an independent `read` + `draft` MCP / Agent Key in each app.
  - **Token formatting gotcha:** `homebrew-server` tokens are 43-character base64url strings and may
    start with `_` or `-` — keep every character verbatim.
  - **ERV heart rate:** Off by default on each agent key; toggle it on in ERV's Agents settings if
    you want Hermes to analyze measured heart-rate recordings/zones.
  - **FiatLife Nostr-only account gotcha:** If an account has no password yet, **Stop** FiatLife in
    StartOS, run **Actions → Access → Reset an Account** (only enabled while stopped), start
    FiatLife, open the 24-hour reset link to set a password, then mint the MCP token.

### Add credentials to `~/.hermes/.env`
```bash
PLOP_URL=https://<start9>.<tailnet>.ts.net:8441
PLOP_TOKEN=<plop-worker-token>
PLOP_HOUSEHOLD=home

CYPHERLOG_URL=https://<start9>.<tailnet>.ts.net:8442
CYPHERLOG_TOKEN=<cypherlog-token>

FIATLIFE_URL=https://<start9>.<tailnet>.ts.net:8443
FIATLIFE_TOKEN=<fiatlife-token>

ERV_URL=https://<start9>.<tailnet>.ts.net:8444
ERV_TOKEN=<erv-agent-key>
```

### Add `mcp_servers:` to `~/.hermes/config.yaml`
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
  # Optional: Mealie for StartOS (uses OAuth 2.1 with DCR; run `hermes mcp login mealie`)
  # mealie:
  #   url: "https://<your-mealie-mcp-host>/mcp"
  #   auth: "oauth"
  #   lazy: true
```

*(Note on `mealie-startos` OAuth: ensure `mealie-startos` is version `3.33.0:7` or newer so the
approval page CSP allows `http://127.0.0.1:*` / `http://localhost:*` callbacks in Chromium.)*

### Install skills & test every MCP
1. Clone `https://github.com/homebrew-gh/plop` and run `./agents/hermes/install.sh` to install
   `plop-worker`, `fiatlife-paycheck`, and `cypherlog-warranty` (plus their helper scripts) into
   `~/.hermes/skills/`.
2. Optionally create `~/.hermes/skills/erv-coach/SKILL.md` (and `mealie-meal-prep` if using Mealie).
3. Test every server live:
   ```bash
   hermes mcp test plop
   hermes mcp test cypherlog
   hermes mcp test fiatlife
   hermes mcp test erv
   ```

---

## Stage 5 — Plop Wake-and-Claim Webhook + 5-Minute Fallback Cron

1. Generate a random secret and add webhook vars to `~/.hermes/.env`:
   ```bash
   PLOP_WEBHOOK_SECRET=<64-char-random-hex>
   WEBHOOK_ENABLED=true
   WEBHOOK_PORT=8644
   ```
2. Add `platforms.webhook` to `~/.hermes/config.yaml`:
   ```yaml
   platforms:
     webhook:
       enabled: true
       extra:
         host: "127.0.0.1"
         port: 8644
         routes:
           plop:
             events: ["job.waiting"]
             secret: "${PLOP_WEBHOOK_SECRET}"
             signature: generic
             cron_job: "plop-worker"
             prompt: |
               Plop wake event received: job_id={job_id} tag_slug={tag_slug} household={household_slug}.
               Follow the plop-worker skill to drain waiting jobs in FIFO order.
   ```
3. Create the fallback sweep cron job (note: Hermes CLI uses repeatable `--skill`, not comma-separated `--skills`):
   ```bash
   hermes cron create --name plop-worker \
     --skill plop-worker --skill fiatlife-paycheck --skill cypherlog-warranty \
     --deliver inbox \
     "*/5 * * * *" \
     "Follow the plop-worker skill to drain any waiting jobs in Plop."
   ```
4. Expose port `8644` strictly over Tailscale HTTPS and restart the gateway:
   ```bash
   tailscale serve --bg --https=8644 8644
   systemctl --user restart hermes-gateway.service
   ```
5. In Start9 → **Plop**, add the Hermes PC's Tailscale hostname/IP (`<host>.<tailnet>.ts.net:8644`
   or `<tailscale-ip>:8644`) to `PLOP_OUTBOUND_ALLOW`, register the wake webhook URL
   `https://<host>.<tailnet>.ts.net:8644/webhooks/plop` with `PLOP_WEBHOOK_SECRET`, and run
   **Test Ping** — Hermes should return `200 {"status":"ignored","event":"ping"}`.
