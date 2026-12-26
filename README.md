# Anvaya Family AI ☎️❤️

**Bringing families closer, one voice at a time.**

Built by **Rohith Yalla · Team Anvaya** for the **Sarvam Year-End Hackathon — Call Family More**.

Distance isn't kilometres. It's missed calls. Anvaya remembers who you meant to
call, nudges you gently when someone is due, and helps you start the
conversation in their language — elder-first and consent-first, always.

**Live demo:** https://rohithyalla718-pixel.github.io/sarvam-telugu-voice/

![Anvaya main screen blueprint](assets/blueprint.png)

## Core features

- 👨‍👩‍👧 Family cards — add / edit / delete, saved in `localStorage`
- ⏰ Call-every-N-days, last-called tracking, due/overdue sorting + banner
- 🏠 **This week at home** (Day 2) — call/WhatsApp/voice-note history logged
  locally, weekly summary, streak, who is still due, one-tap copy to share
- 📞 One-tap **Call** (`tel:`) and **WhatsApp** with a pre-filled starter
- 🔎 Search, demo seed data (fake `+91 900000000x` numbers, badged demo)
- 🌐 10 Indian languages + English: Telugu, Hindi, Tamil, Kannada, Malayalam,
  Marathi, Bengali, Gujarati, Punjabi, Odia
- 🧪 Demo fallbacks clearly labelled — everything works with no API key.
  **Credits are used only when you save a key and click a tool.**

## Sarvam products used (7)

| Product | Used for | Endpoint |
|---|---|---|
| **Sarvam 105B** | Personalised conversation starter | `POST /v2/chat/completions` (`sarvam-105b-conversations`) |
| **Saaras** | Voice note → text | `POST /speech-to-text` (`saaras:v4`, codemix) |
| **Bulbul** | Hear a message aloud | `POST /text-to-speech` (`bulbul:v3`) |
| **Mayura / Sarvam Translate** | Translate between family languages | `POST /translate` (`mayura:v1`) |
| **Dictate** | Spoken message → clean ready-to-send text | `POST /v2/dictate` (`dictate-v1`) |
| **Document AI** | Scan a family letter/note → text | `POST /doc-ai/v1/job/parse` (`sarvam-vision-v1`) → status → results |
| **Voice Agents** | Reminder/check-in call when you cannot call | `POST apps.sarvam.ai/api/outbounds/v1/orgs/{org}/workspaces/{ws}/outbounds` (`X-API-Key`) |

Honest notes:

- **Voice Agents** calls need your dashboard org/workspace/app/connection IDs,
  the family member's permission, and an explicit confirm tick. No call is
  ever faked, and no live result is ever faked — fallbacks are labelled
  **"Demo fallback"**, live results **"Sarvam AI · live"**.

Auth: `api-subscription-key` header (Voice Agents: `X-API-Key`). The key is entered in **Settings**, stored only in
that browser's `localStorage`, never hardcoded or committed, and sent only to
Sarvam APIs.

## Architecture

![Anvaya technical architecture](assets/architecture.png)

Clients (sender app + elder receiver screen: one Play, one Reply) and the
frontend talk to a FastAPI core; Sarvam AI products handle speech, translation,
voice and memory extraction; Supabase stores family data; the memory engine
turns voice notes into memory cards, a storybook and a weekly
"This week at home" digest. Foundation: consent, privacy, sender approval,
elder-first.

```
index.html  Page: hero, family grid, history, AI tools, architecture, modals
styles.css  Warm, responsive, accessible styling
logic.js    Pure logic: due/streak, weekly summary, starters, payloads (tested)
sarvam.js   Clients for the 7 Sarvam products + demo-fallback contract
app.js      UI wiring, localStorage state, call history
assets/     Architecture + main-screen blueprint images
tests/      node:test unit tests for logic.js
```

The GitHub Pages deployment is a single self-contained `index.html`
(CSS/JS inlined) plus this README and `assets/`, so it runs anywhere with no
build step.

## Run locally

No build step, no install:

```bash
python3 -m http.server 8080
# → http://localhost:8080
npm test   # logic unit tests
```

Microphone recording needs `http://localhost` or HTTPS (e.g. GitHub Pages).

## API key setup

1. Get a key from Sarvam Indus: https://indus.sarvam.ai/key-management
2. Open the app → **⚙ Settings** → paste key → **Save key**.
3. Header pill switches to *Sarvam key saved*; live results are tagged
   **"Sarvam AI · live"**, fallbacks **"Demo fallback"**.

## Demo script (2 minutes)

1. **Home** — due banner: Ammamma never called, Amma overdue. Streak/weekly stats.
2. **Starter** — Amma → Telugu → Generate (105B), Listen (Bulbul), WhatsApp.
3. **Voice note** — record Telugu, Transcribe (Saaras), Clean message (Dictate).
4. **Translate** — English check-in → Telugu (Mayura), listen aloud.
5. **This week at home** — history + summary update as you call/message.
6. **Letter scan / reminder agent** — Document AI panel; reminder-call
   blueprint export for Voice Agents.

## Privacy & safety

- Family data, call history and API key never leave the device except the
  text/audio/files you explicitly send to Sarvam APIs. No backend, no analytics.
- Demo members use fake numbers and are badged "demo".
- Call/WhatsApp buttons open your dialer/WhatsApp; the app itself places no
  calls except a Voice Agent reminder you explicitly confirm with consent.

## License

MIT
