"""Anvaya Family AI backend — FastAPI + Sarvam AI (7 genuine products).

Key comes from the SARVAM_API_KEY environment variable only.
Never commit a real key. Without a key, labelled demo responses are
returned where safe, and live-only endpoints return 503.
"""
import base64
import json
import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path

import httpx
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

API = "https://api.sarvam.ai"
KEY = os.environ.get("SARVAM_API_KEY", "").strip()
STORE = Path(__file__).with_name("stories.json")

app = FastAPI(title="Anvaya Family AI", version="2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500",
                   "http://127.0.0.1:8000", "http://localhost:8000"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

QUESTIONS = [
    "What is a childhood memory from home that still makes you smile?",
    "Which corner of our home holds the most stories?",
    "What song was always playing at home when you were young?",
    "Who taught you the recipe you still miss the most?",
    "What is one small thing at home today that I would have loved to see?",
]


def headers(json_body=True):
    h = {"api-subscription-key": KEY}
    if json_body:
        h["Content-Type"] = "application/json"
    return h


def load_stories():
    if STORE.exists():
        try:
            return json.loads(STORE.read_text(encoding="utf-8"))
        except Exception:
            return []
    return []


def save_stories(stories):
    STORE.write_text(json.dumps(stories, ensure_ascii=False, indent=2),
                     encoding="utf-8")


async def sarvam_chat(system, user):
    async with httpx.AsyncClient(timeout=60) as client:
        r = await client.post(
            f"{API}/v2/chat/completions", headers=headers(),
            json={"model": "sarvam-105b-conversations",
                  "messages": [{"role": "system", "content": system},
                               {"role": "user", "content": user}]})
        r.raise_for_status()
        return r.json()["choices"][0]["message"]["content"].strip()


@app.get("/health")
def health():
    return {"status": "ok", "sarvam_configured": bool(KEY),
            "products": ["Sarvam 105B", "Saaras", "Bulbul",
                         "Mayura Translate", "Dictate", "Document AI",
                         "Voice Agents"]}


@app.get("/questions/next")
async def next_question(language_code: str = "en-IN", index: int = 0):
    base = QUESTIONS[index % len(QUESTIONS)]
    if not KEY or language_code == "en-IN":
        return {"question": base, "language_code": language_code,
                "demo": not bool(KEY)}
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            r = await client.post(
                f"{API}/translate", headers=headers(),
                json={"input": base, "source_language_code": "en-IN",
                      "target_language_code": language_code,
                      "model": "mayura:v1", "mode": "modern-colloquial"})
            r.raise_for_status()
            return {"question": r.json()["translated_text"],
                    "language_code": language_code, "demo": False}
    except Exception:
        return {"question": base, "language_code": language_code,
                "demo": True}


class ExtractIn(BaseModel):
    transcript: str
    language_code: str = "te-IN"
    family_member: str = "the family"
    consent_confirmed: bool = False


@app.post("/stories/extract")
async def extract(body: ExtractIn):
    if not body.consent_confirmed:
        raise HTTPException(400, "consent_confirmed is required")
    if not KEY:
        return {"memories": [body.transcript[:60]],
                "emotion": "kept with love", "people": [], "places": [],
                "follow_up_question":
                    "What is one small thing at home today that I would "
                    "have loved to see?",
                "demo": True}
    raw = await sarvam_chat(
        "Extract a family memory as strict JSON only: "
        '{"memories":["title"],"emotion":"","people":[],"places":[],'
        '"follow_up_question":""}. No markdown.',
        body.transcript)
    try:
        data = json.loads(re.sub(r"^```json?|```$", "", raw.strip()))
    except Exception:
        data = {"memories": [raw[:80]], "emotion": "kept with love",
                "people": [], "places": [], "follow_up_question": ""}
    data["demo"] = False
    return data


class StoryIn(BaseModel):
    family_member: str
    language_code: str = "te-IN"
    question: str = ""
    transcript: str
    consent_confirmed: bool = False
    people: list = []
    places: list = []
    memories: list = []
    emotion: str | None = None
    follow_up_question: str | None = None


@app.get("/stories")
def list_stories():
    return {"stories": load_stories()}


@app.post("/stories")
def create_story(body: StoryIn):
    if not body.consent_confirmed:
        raise HTTPException(400, "consent_confirmed is required")
    story = body.model_dump()
    story["id"] = uuid.uuid4().hex
    story["created_at"] = datetime.now(timezone.utc).isoformat()
    stories = load_stories()
    stories.append(story)
    save_stories(stories)
    return story


@app.post("/stories/transcribe")
async def transcribe(audio: UploadFile = File(...),
                     language_code: str = Form("te-IN"),
                     consent_confirmed: str = Form("false")):
    if consent_confirmed.lower() != "true":
        raise HTTPException(400, "consent_confirmed is required")
    if not KEY:
        raise HTTPException(503, "Live transcription is not switched on")
    data = await audio.read()
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.post(
            f"{API}/speech-to-text",
            headers=headers(json_body=False),
            files={"file": (audio.filename or "story.webm", data,
                            audio.content_type or "audio/webm")},
            data={"model": "saaras:v4", "mode": "codemix",
                  "language_code": language_code})
        r.raise_for_status()
        return {"transcript": r.json().get("transcript", "")}


class ReadAloudIn(BaseModel):
    text: str
    language_code: str = "te-IN"


@app.post("/stories/read-aloud")
async def read_aloud(body: ReadAloudIn):
    if not KEY:
        raise HTTPException(503, "Live read-aloud is not switched on")
    async with httpx.AsyncClient(timeout=60) as client:
        r = await client.post(
            f"{API}/text-to-speech", headers=headers(),
            json={"text": body.text[:2400],
                  "language_code": body.language_code,
                  "target_language_code": body.language_code,
                  "model": "bulbul:v3",
                  "speaker": "neha" if body.language_code == "te-IN"
                  else "priya",
                  "output_audio_codec": "mp3"})
        r.raise_for_status()
        audio = base64.b64decode(r.json()["audios"][0])
    return Response(content=audio, media_type="audio/mpeg")
