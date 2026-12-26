# 🏠 ANVAYA — Home is still listening

### Anvaya Family AI · Sarvam Year-End Hackathon · Resolution 06: Call Family More

> Distance isn't kilometres. It's missed calls.
> Busy workdays. Waiting parents. “I'll call tomorrow.”
> **ANVAYA turns that tomorrow into today** — a cinematic family voice
> companion that helps you call Amma & Nanna more, in their own language,
> with consent first and approval before anything sends.

**Live:** https://rohithyalla718-pixel.github.io/sarvam-telugu-voice/
**GitHub:** https://github.com/rohithyalla718-pixel/sarvam-telugu-voice
**Team Anvaya:** Rohith Yalla · Yanamala Vishal · Palla Vamsi Krishna

![Anvaya technical architecture](assets/architecture.png)
![Anvaya blueprint](assets/blueprint.png)

## What it does

- **🏠 Home voice assistant** — tap the home logo, speak or type:
  “Call Amma”, “Today's question”, “Send a voice to Nanna”,
  “Open elder mode”, “What is today at home?” Call/WhatsApp buttons
  appear for *your* tap — Anvaya never calls or sends by itself.
- **Send your voice home** — type the way you think; Mayura translates
  and Bulbul lets you hear how it will sound before you approve.
- **Today's question** — one gentle Sarvam 105B question a day for the
  family, answerable by voice or text.
- **Memories & gallery** — Saaras transcribes recorded stories,
  Sarvam 105B extracts title/people/places/feeling and a follow-up
  question; Document AI scans a family letter or photo into text.
- **Elder Mode** — one big button, big clear text, hear today's line,
  reply with your voice. No app for parents to learn.
- **10 Indian languages + English** — Telugu, Hindi, Tamil, Kannada,
  Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia.
- **Consent-first, always** — recording and memory-keeping need an
  explicit permission tick; demo content is clearly labelled demo.

## Sarvam products genuinely used (7)

| # | Product | Where it works in Anvaya | Endpoint |
|---|---------|--------------------------|----------|
| 1 | **Sarvam 105B** | Today's question, memory extraction, gentle wording, assistant answers | `POST /v2/chat/completions` (`sarvam-105b-conversations`) |
| 2 | **Saaras** | Record-their-voice + assistant tap-to-talk transcription | `POST /speech-to-text` (`saaras:v4`) |
| 3 | **Bulbul** | Hear how it will sound, elder read-aloud, assistant replies | `POST /text-to-speech` (`bulbul:v3`) |
| 4 | **Mayura Translate** | Voice-message + generations translation between family languages | `POST /translate` (`mayura:v1`) |
| 5 | **Dictate** | Cleans assistant speech into ready-to-use text | `POST /v2/dictate` (`dictate-v1`) |
| 6 | **Document AI** | Scan a family letter/photo into memory text | `POST /doc-ai/v1/job/parse` (`sarvam-vision-v1`) |
| 7 | **Voice Agents** | Optional reminder call — explicit confirm + own org/workspace/agent only | `POST apps.sarvam.ai/api/outbounds/v1/orgs/{org}/workspaces/{ws}/outbounds` |

Every live failure falls back to the clearly labelled demo — Anvaya
never fakes a live result.

## Setup

### Option A — GitHub Pages (live link above)

1. Open the live link.
2. Tap the **🏠 home logo** (bottom right) → **Settings · Sarvam API key**.
3. Paste your own Sarvam API key and save. It is kept only in your
   browser's localStorage, sent only to `api.sarvam.ai`, and is never
   committed to GitHub. Without a key the site runs in labelled demo mode.
4. Optionally save a family phone number (same device only) so
   “Call Amma” shows Call / WhatsApp buttons.

### Option B — Local FastAPI backend (no key in browser)

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export SARVAM_API_KEY="your-key-here"   # environment only, never commit
uvicorn main:app --host 127.0.0.1 --port 8000
```

Then serve the page locally (e.g. `python3 -m http.server 5500` from the
repo root) and open `http://127.0.0.1:5500/`. The UI probes
`http://127.0.0.1:8000/health` automatically on local pages
(override with `?api=http://127.0.0.1:8000`, loopback only).

Backend endpoints: `GET /health` (reports `sarvam_configured`),
`GET /questions/next`, `GET|POST /stories` (consent enforced),
`POST /stories/extract`, `POST /stories/transcribe`,
`POST /stories/read-aloud`.

## Privacy promises

- Nothing sends, calls, or records without consent + your tap.
- AI voices are helper voices — never presented as a real person's voice.
- API keys live only in your browser or your backend environment.

*Bringing families closer, one voice at a time.* ❤️
