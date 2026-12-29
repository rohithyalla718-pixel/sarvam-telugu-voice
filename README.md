# Anvaya — Home is still listening

<p align="center">
  <img src="assets/team-anvaya-day1.png" alt="Team Anvaya" width="100%" />
</p>

Anvaya is a living connection to home for families separated by distance:
speak in your language, hear it in theirs, and keep every story safe for
the next generation. Built by **Team Anvaya** for the Sarvam AI Year-End
Hackathon, **Call Family More** track.

It is a family presence, not a chatbot or a dashboard: a family wall,
one little moment from home, a floating family companion who introduces
the page and guides you to anything, voice messages with preview and
approval before sending, a Family Time Machine of memories, traditions,
missions, important days, and an Elder Mode that keeps everything big,
clear and calm. The whole app speaks 10 languages: Telugu, Hindi,
English, Kannada, Tamil, Malayalam, Bengali, Gujarati, Odia and Urdu.


## 🎬 Watch Anvaya in 80 seconds

[![Anvaya demo video](assets/anvaya-door.gif)](assets/anvaya-demo-80s.mp4)

**[▶ Play the full demo video](assets/anvaya-demo-80s.mp4)** · **[🏠 Open the live home](https://rohithyalla718-pixel.github.io/sarvam-telugu-voice/frontend/)**

| Enter your Family Door | Voice, in Amma's language |
|---|---|
| ![Family Door](assets/anvaya-door.gif) | ![Voice messages](assets/anvaya-voice.gif) |
| Landing → Door → Family World. One home, three pages. | Text to voice (Bulbul), voice to text (Saaras), translate (Mayura) — inside the message itself. |

| Family Gallery | Meet Anvi, the little light |
|---|---|
| ![Family Gallery](assets/anvaya-gallery.gif) | ![Anvi](assets/anvaya-anvi.gif) |
| Albums that fan out, open, and tell their stories. | A family-member guide who speaks back in your language. |

## Try it

### GitHub Pages (live link)

Live: https://rohithyalla718-pixel.github.io/sarvam-telugu-voice/frontend/

Open the live link and Anvaya runs in clearly labelled **Demo / Free
Preview** mode: sample family, browser voice for Speak/Hear where the
browser supports it, prepared translation previews, and the full story
journey. No key is needed and nothing is faked as live AI.

### Live AI with your own key (local backend)

Live voice, translation and companion replies need the small backend in
this repo, because a key must never sit in a public web page.

```powershell
# Terminal 1 — backend (Windows)
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
python -m uvicorn app.main:app --app-dir backend --port 8000

# Terminal 2 — frontend
cd frontend
python -m http.server 8080
```

Open <http://127.0.0.1:8080>, tap the floating Anvaya companion,
open **Settings → Unlock AI**, paste your own Sarvam API key and tap
**Connect & Verify**. The key is held only in the local backend's
session memory — never in browser storage, files or logs — and
**Remove Key** revokes it immediately and returns to Free Preview.
Never paste a key in chat, source code or a screenshot, and never
commit a `.env` file.

On macOS/Linux, activate the venv with `source .venv/bin/activate`
and use the same commands otherwise.

## How it works

Every button is wired to the capability that fits it, behind family
language in the UI (no model names on the page):

| In Anvaya | Behind it (docs only) |
|---|---|
| Speak / Record — your voice becomes words | Saaras v4 speech-to-text |
| In their language — message translation | Mayura translation (Urdu via Sarvam-Translate) |
| Hear how it will sound / Listen / Play | Bulbul v4 Flash text-to-speech (Urdu: labelled browser-voice fallback) |
| Companion conversation and follow-ups | Sarvam 105B with conversation context |
| Memory story record + summary | Saaras v4 + Sarvam 105B |

Document/photo understanding, long-story dictation, guided voice
sessions and own-voice cloning are labelled upcoming/preview in the
app and are not faked.

## Privacy promises

- Recording and saving are consent-first; originals are kept beside
  transcripts and translations, never overwritten.
- Messages are previewed and approved before sending — never auto-sent.
- Private drafts and conversations stay private unless explicitly shared.
- AI-generated voice is labelled and never presented as a family
  member's real voice; no voice is cloned without explicit consent.
- Sample family and demo memories are labelled as illustrated samples.

## Repository structure

```text
.
├── index.html          # GitHub Pages entry (demo / Free Preview)
├── images/             # Family wall images for the Pages site
├── frontend/           # Same app for local runs (+ i18n/feature sources)
├── backend/            # FastAPI service; key stays server-side
├── data/               # Family question bank
├── docs/               # Blueprint, architecture, roadmap, demo script
├── assets/             # Team visual
├── .env.example        # Placeholder only — copy to .env locally
└── README.md
```

## Tests

```bash
python -m pytest backend/tests -q
```

Backend tests are mocked; live calls need your own key through the
Unlock AI flow above.

## Team Anvaya

- **Sai Gowtham (rocky)**
- **Rohith Yalla**
- **Yanamala Vishal**
- **Palla Vamsi Krishna**

---

*Anvaya does not replace family communication. It makes it easier to
communicate, understand one another, and preserve what matters.*


## Sarvam products genuinely wired (7)

Sarvam 105B, Saaras, Bulbul, Mayura / Sarvam Translate, Dictate, Document AI and Voice Agents. Each person's API key stays in their own browser/device only and is sent only to api.sarvam.ai.

Live: https://rohithyalla718-pixel.github.io/sarvam-telugu-voice/
Repo: https://github.com/rohithyalla718-pixel/sarvam-telugu-voice

## Day 5 — final

Voice, text and translate are integrated inside family messages in 10 Indian languages: Saaras voice-to-text, Mayura translate, Bulbul send-as-voice (male/female), with the original voice always preserved. Anvi, the little light, guides you home.
