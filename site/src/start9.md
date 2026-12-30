---
title: Connect your phone to your Start9 server
tagline: Two one-time jobs, and then the phone apps can talk to your server at home and away.
---

<h2 id="what">What is Start9?</h2>

[Start9](https://start9.com) makes StartOS, a free, open-source operating system that turns a small
computer at home into your own private server. You pick apps from its marketplace and run
everything from a web browser. Your data sits on a machine you own instead of in a company's cloud.

You can [buy a server](https://start9.com/server-one) with StartOS already on it, or
[install it yourself](https://start9.com/software/startos) on a spare PC, laptop or Raspberry Pi 4.

<h2 id="start">What your phone needs</h2>

The apps here keep their data on your Start9 server, so your phone has to be able to do two things
before an app can sign in:

1. **[Trust your server's certificate](#root-ca).** Your server signs its own `https://` addresses.
   Until the phone trusts it, the apps refuse to connect.
2. **[Reach your server from anywhere](#starttunnel).** StartTunnel is a private network between
   your phone and your server, so the apps keep syncing when you leave the house.

Do them in that order, starting on your home Wi-Fi. The steps are for StartOS 0.4. Start9's own
docs are linked in each section, and they win if a menu has moved since this was written.

Haven't installed an app on the server yet? Begin with [Get started](/get-started/).

<h2 id="root-ca">1. Trust your server's root certificate</h2>

Do this once on every phone or tablet that will use the apps.
Start9's guide: [Trusting Your Root CA](https://docs.start9.com/start-os/trust-ca.html), which also
covers computers.

### Download the certificate

On the phone, connected to your home Wi-Fi, open `http://your-server-name.local` with your server's
own name in it. Type **http**, not https. Your server's LAN IP address works too. On an iPhone, use
Safari, because other browsers can't install the certificate.

You can also get the file from the StartOS dashboard under **System → About this Server**. It's named
after your server, like `your-server-name.crt`.

### Android

These are the menu names on Android 13 and newer. They vary a little by phone; searching Settings
for "CA certificate" usually finds the right screen.

1. Open **Settings → Security → More security settings → Encryption & credentials**. Some phones
   call the first one **Security & privacy**.
2. Tap **Install a certificate → CA certificate → Install anyway**.
3. Pick the `.crt` file you downloaded.

Android warns that whoever owns this certificate could watch your traffic. The owner here is your own
server. Only ever install one that you downloaded from it yourself.

### iPhone and iPad

The Android apps don't run here, but the web apps do.

1. In Safari, tap **Download**, then **Allow**, then **Close**.
2. Open **Settings → General → VPN & Device Management** and tap **StartOS Root CA** under
   Downloaded Profile.
3. Tap **Install** and confirm. iOS says the profile is unsigned, which is expected.
4. Open **Settings → General → About → Certificate Trust Settings** and turn on full trust for the
   certificate. It doesn't work until you do this.

### Check that it worked

Still on your home Wi-Fi, open your server's `https://` address in Chrome on Android or Safari on
iPhone. It should load with no certificate warning. Firefox on Android needs extra steps, which are
in Start9's guide.

<h2 id="starttunnel">2. Set up StartTunnel</h2>

StartTunnel is Start9's private router. It runs on a small server you rent (a VPS), and your Start9
server and your phone both connect to it. You don't need to open ports on your home router, and it
works even when your internet provider doesn't give you a public address of your own.

If your home router already has a VPN server you like, that can do the same job. See Start9's
[Inbound VPN](https://docs.start9.com/start-os/inbound-vpn.html) page.

Start9's guides: [Installing StartTunnel](https://docs.start9.com/start-tunnel/installing.html) and
[Adding devices](https://docs.start9.com/start-tunnel/devices.html).

### Install it on a VPS

1. Rent a VPS with **Debian 13** and its own public IPv4 address. The smallest size is fine. Use it
   for nothing else, because StartTunnel takes over its firewall.
2. If the provider has its own firewall in its control panel, open **UDP port 51820** there.
3. Connect with `ssh root@your-vps-ip` and run Start9's installer:

   ```sh
   curl -sSL https://start9.com/start-tunnel/install.sh | sh
   ```

   If it says `curl` isn't found, run `apt-get update && apt-get install -y curl iputils-ping` and
   try again.

4. Run `start-tunnel web init`, and save the address and password it gives you. That's where you
   manage the tunnel.

### Connect your Start9 server

1. In StartTunnel, open **Devices** and click **Add** in the **Servers** table. Name it, keep the
   defaults and save.
2. Download its config file, `start-tunnel.conf`.
3. In StartOS, open **System → Gateways**, click **Add**, name it "StartTunnel", upload the file and
   save.

### Connect your phone

1. Install the [WireGuard](https://www.wireguard.com/install/) app on the phone.
2. In StartTunnel, open **Devices** and click **Add** in the **Clients** table. Name it and save.
   Give each phone its own entry.
3. In the WireGuard app, add a tunnel and scan the QR code that StartTunnel shows.
4. Turn the tunnel on, and allow the VPN connection if the phone asks. Only traffic for your server
   goes through it, so you can leave it on.

<h2 id="address">3. Put the address in the app</h2>

1. In StartOS, open the service, go to **Interfaces** and expand its web interface. Addresses are
   grouped by gateway.
2. Under your **StartTunnel** gateway, find the `https://` address marked **Private**, make sure it's
   turned on, and copy it. Leave the Public ones off: they open the service to the whole internet.
3. Paste it into the app as the server address and sign in. If the app has a **Scan the code** button,
   click **QR** next to the address and scan that instead.

The StartTunnel address works at home and away for as long as the tunnel is on. A `.local` address is
best kept for home Wi-Fi, because many phones can't look those names up over a VPN.

| App | Service on your server | What to know |
|---|---|---|
| [FiatLife](/projects/fiatlife/) | FiatLife | Needs an `https://` address. |
| [NoMoXcel](/projects/nomoxcel/) | NoMoXcel | Needs an `https://` address. |
| [Cypher Log](/projects/cypherlog/) | CypherLog | Needs an `https://` address. |
| [YesChef](/projects/yeschef/) | [Mealie](/projects/mealie-startos/) | Use the address of Mealie's web interface. |
| [ERV](/projects/erv/) | Your Nostr relay | Sync is optional. ERV doesn't use the installed certificate: turn on **Self-signed LAN certificate** in its relay settings instead. |

<h2 id="trouble">If it won't connect</h2>

- **"Not trusted" or a certificate error:** the root certificate isn't installed on this phone. On an
  iPhone, check the full trust switch in the last step.
- **Works at home, not away:** check that WireGuard is on and that the app has the StartTunnel
  address, not the `.local` one.
- **Doesn't work anywhere:** check that the service is running in StartOS, and that the address in the
  app matches the one listed there, including the number after the colon.
- **The tunnel is on but nothing loads:** check that UDP port 51820 is open in your VPS provider's
  firewall.
