// Everything on /resume/. Empty lists are hidden, so the page only shows what's filled in.
// The open-source section is built from the projects in src/projects/ automatically.
export default {
  headline: "Builder of self-hosted, privacy-first software",
  summary:
    "I build open-source apps that keep personal data on hardware you own: Android apps in Kotlin, servers in Rust and Python, web apps in React, and StartOS packages that make them a one-click install. Nostr for identity, plain files and SQLite for storage, and AI agents as the glue between apps.",
  location: "", // e.g. "Somewhere, USA · remote"

  skills: [
    { area: "Languages", items: ["Kotlin", "Rust", "TypeScript", "Python", "SQL"] },
    { area: "Android", items: ["Jetpack Compose", "Material 3", "offline-first sync", "Bluetooth LE sensors", "Zapstore releases"] },
    { area: "Web", items: ["React", "Vite", "Tailwind CSS", "Capacitor", "static sites"] },
    { area: "Self-hosting", items: ["StartOS packaging (s9pk)", "Docker", "SQLite", "WireGuard / StartTunnel"] },
    { area: "Protocols", items: ["Nostr (NIP-07, -42, -44, -46, -55)", "MCP and OAuth 2.1", "ADS-B", "ntfy"] },
    { area: "AI", items: ["Agent workflows over MCP", "OpenAI-compatible private and local inference"] },
  ],

  // { role, org, url, start, end, points: [] }  (end: "" for current)
  experience: [],

  // { title, org, year }
  education: [],
};
