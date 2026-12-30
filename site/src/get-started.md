---
title: Get started
tagline: From a new server to signed in on your phone. The first app takes the longest, because some steps are only needed once.
---

These steps are for [FiatLife](/projects/fiatlife/), [NoMoXcel](/projects/nomoxcel/),
[Cypher Log](/projects/cypherlog/), [ERV](/projects/erv/) and [Plop](/projects/plop/). Each one
keeps your records on a server you own, so that comes first. The menu names are from StartOS 0.4.

You need a computer and a password manager. No password manager? Write each username
and password down and keep them somewhere safe.

<h2 id="server">1. Have a StartOS server</h2>

[Buy one from Start9](https://start9.com/server-one) or
[install StartOS](https://start9.com/software/startos) on a spare computer.
[What is Start9?](/start9/#what)

<h2 id="certificate">2. Trust its certificate on your computer</h2>

Your server signs its own `https://` addresses. Until a computer or phone trusts it, browsers show
warnings and the phone apps refuse to connect. Do this once on each device, starting with your
computer: [Trusting Your Root CA](https://docs.start9.com/start-os/trust-ca.html).

<h2 id="install">3. Install the app on your server</h2>

1. On the app's page here, open **Latest release** and download the `.s9pk` file for your server:
   **x86_64** for most computers, **aarch64** for a Raspberry Pi or another arm server.
2. In StartOS, click **Sideload** and drop the file in.
3. Click **Install** and keep the page open until it finishes.

<h2 id="account">4. Create your account</h2>

Do this before you start the app.

1. On the app's page in StartOS, run **Create First Account** and choose a username. If it asks how
   you want to sign in, pick the password.
2. StartOS makes the password. Save it with your username in your password manager, in an entry
   named after the app. **The password is shown only once.**

Leave the npub empty unless you already use Nostr. You can add a Nostr key later in the app's settings.

<h2 id="sign-in">5. Start it and sign in</h2>

1. Click **Start**.
2. Open the app's web interface at an address that begins with `https://`.
3. Sign in with the username and password you saved, and add your first record.

<h2 id="backup">6. Make a backup</h2>

1. Plug a drive into the server, or set up a shared folder on your network.
2. In StartOS, open **System → Backup Targets** and add it.
3. Open **System → Backups** and choose **Create**.

Before StartOS 0.4.3, both are in one place: **System → Create Backup**. The backup holds all of the
app's records, so make a new one regularly. Start9's guide:
[Creating Backups](https://docs.start9.com/start-os/backup-create.html).

<h2 id="phone">7. Get your phone ready</h2>

Do this once per phone, for all the apps:

1. [Trust your server's certificate](/start9/#root-ca) on the phone.
2. To use the apps away from home, [set up StartTunnel](/start9/#starttunnel) and scan its code in
   the WireGuard app.

<h2 id="connect">8. Connect the phone app</h2>

1. Install the Android app from the same **Latest release** page.
2. In StartOS, open the app's page and choose **Interfaces**.
3. Find the `https://` address marked **Private** under your StartTunnel gateway. If you only use the
   app at home, use the `.local` one.
4. Click **QR** next to it. In the phone app, tap **Scan the code**. If your version doesn't have that
   button, copy the address into the app instead.
5. Sign in with the username and password you saved.

There are two different codes, so check which one you're scanning:

| Code | Where it's shown | Scan it with |
|---|---|---|
| WireGuard code | StartTunnel | The WireGuard app, once per phone |
| App address code | StartOS, on the app's Interfaces tab | The app itself, once per app |

If it won't connect, see [the checklist](/start9/#trouble).

<h2 id="another">Adding another app</h2>

Repeat steps 3 to 6, then step 8. Each app has its own account, password and code.

<h2 id="locked-out">Locked out?</h2>

In StartOS, stop the app, run **Reset an Account**, start it again and open the link it gives you
within 24 hours. Your records stay as they are.
