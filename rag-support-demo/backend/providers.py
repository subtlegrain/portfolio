"""Thin wrappers around Gemini (default) and OpenAI for embeddings and JSON chat."""

import json
import time
from functools import lru_cache
from typing import Literal

from pydantic import BaseModel

import config

Task = Literal["document", "query"]


class ProviderError(RuntimeError):
    """Raised when the LLM provider is missing a key or the API call fails."""


@lru_cache(maxsize=1)
def _gemini():
    from google import genai

    return genai.Client(api_key=config.GEMINI_API_KEY)


@lru_cache(maxsize=1)
def _openai():
    from openai import OpenAI

    return OpenAI(api_key=config.OPENAI_API_KEY)


_TRANSIENT = ("503", "429", "UNAVAILABLE", "RESOURCE_EXHAUSTED", "overloaded", "high demand")


def _with_retry(fn, attempts: int = 3):
    """Retry transient provider errors (503 overload, 429 rate limit) with short backoff."""
    for i in range(attempts):
        try:
            return fn()
        except Exception as exc:
            if i == attempts - 1 or not any(t in str(exc) for t in _TRANSIENT):
                raise
            time.sleep(0.8 * (2**i))


def _friendly(kind: str, exc: Exception) -> ProviderError:
    msg = str(exc)
    if "429" in msg or "RESOURCE_EXHAUSTED" in msg:
        return ProviderError("Rate limit reached for the AI provider. Try again in a minute.")
    if "503" in msg or "UNAVAILABLE" in msg:
        return ProviderError("The AI model is overloaded right now. Try again shortly.")
    return ProviderError(f"{kind} call failed ({config.chat_model() if kind == 'Chat' else config.embed_model()}): {exc}")


def require_key() -> None:
    if not config.has_api_key():
        name = "OPENAI_API_KEY" if config.LLM_PROVIDER == "openai" else "GEMINI_API_KEY"
        raise ProviderError(f"{name} is not set. Add it to backend/.env and restart the server.")


def embed(texts: list[str], task: Task) -> list[list[float]]:
    require_key()
    out: list[list[float]] = []
    batch = 100
    try:
        for i in range(0, len(texts), batch):
            part = texts[i : i + batch]
            if config.LLM_PROVIDER == "openai":
                res = _with_retry(lambda: _openai().embeddings.create(model=config.OPENAI_EMBED_MODEL, input=part))
                out.extend(d.embedding for d in res.data)
            else:
                from google.genai import types

                cfg = types.EmbedContentConfig(
                    task_type="RETRIEVAL_DOCUMENT" if task == "document" else "RETRIEVAL_QUERY"
                )
                res = _with_retry(
                    lambda: _gemini().models.embed_content(model=config.GEMINI_EMBED_MODEL, contents=part, config=cfg)
                )
                out.extend(list(e.values) for e in res.embeddings)
    except ProviderError:
        raise
    except Exception as exc:  # surface SDK errors as one clean type
        raise _friendly("Embedding", exc) from exc
    return out


def generate_json(system: str, prompt: str, schema: type[BaseModel]) -> BaseModel:
    require_key()
    try:
        if config.LLM_PROVIDER == "openai":
            res = _with_retry(lambda: _openai().chat.completions.create(
                model=config.OPENAI_CHAT_MODEL,
                temperature=0,
                response_format={"type": "json_object"},
                messages=[
                    {
                        "role": "system",
                        "content": system
                        + "\n\nReply with a JSON object matching this schema:\n"
                        + json.dumps(schema.model_json_schema()),
                    },
                    {"role": "user", "content": prompt},
                ],
            ))
            raw = res.choices[0].message.content or "{}"
        else:
            from google.genai import types

            cfg = types.GenerateContentConfig(
                system_instruction=system,
                temperature=0,
                response_mime_type="application/json",
                response_schema=schema,
            )
            if config.GEMINI_CHAT_MODEL.startswith("gemini-2.5-flash"):
                # Thinking adds latency and isn't needed for grounded lookup answers.
                cfg.thinking_config = types.ThinkingConfig(thinking_budget=0)
            res = _with_retry(
                lambda: _gemini().models.generate_content(model=config.GEMINI_CHAT_MODEL, contents=prompt, config=cfg)
            )
            raw = res.text or "{}"
        return schema.model_validate_json(raw)
    except ProviderError:
        raise
    except Exception as exc:
        raise _friendly("Chat", exc) from exc
