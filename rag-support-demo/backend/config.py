"""Settings loaded from environment variables (and `backend/.env` if present)."""

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def _env(name: str, default: str = "") -> str:
    return (os.getenv(name) or default).strip()


GEMINI_API_KEY = _env("GEMINI_API_KEY") or _env("GOOGLE_API_KEY")
OPENAI_API_KEY = _env("OPENAI_API_KEY")

# "gemini" (default) or "openai". If the chosen provider has no key but the other does,
# the app falls back to the one that is configured.
_requested = _env("LLM_PROVIDER", "gemini").lower()
if _requested == "openai" and not OPENAI_API_KEY and GEMINI_API_KEY:
    LLM_PROVIDER = "gemini"
elif _requested != "openai" and not GEMINI_API_KEY and OPENAI_API_KEY:
    LLM_PROVIDER = "openai"
else:
    LLM_PROVIDER = "openai" if _requested == "openai" else "gemini"

GEMINI_CHAT_MODEL = _env("GEMINI_CHAT_MODEL", "gemini-3.5-flash-lite")
GEMINI_EMBED_MODEL = _env("GEMINI_EMBED_MODEL", "gemini-embedding-001")
OPENAI_CHAT_MODEL = _env("OPENAI_CHAT_MODEL", "gpt-4o-mini")
OPENAI_EMBED_MODEL = _env("OPENAI_EMBED_MODEL", "text-embedding-3-small")

CHROMA_DIR = Path(_env("CHROMA_DIR", str(BASE_DIR / "chroma_db")))
SAMPLE_DOCS_DIR = BASE_DIR / "sample_docs"

FRONTEND_URL = _env("FRONTEND_URL")

CHUNK_SIZE = 500
CHUNK_OVERLAP = 80
TOP_K = 4
MAX_UPLOAD_MB = int(_env("MAX_UPLOAD_MB", "10"))


def has_api_key() -> bool:
    return bool(OPENAI_API_KEY if LLM_PROVIDER == "openai" else GEMINI_API_KEY)


def chat_model() -> str:
    return OPENAI_CHAT_MODEL if LLM_PROVIDER == "openai" else GEMINI_CHAT_MODEL


def embed_model() -> str:
    return OPENAI_EMBED_MODEL if LLM_PROVIDER == "openai" else GEMINI_EMBED_MODEL
