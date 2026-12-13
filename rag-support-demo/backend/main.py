"""FastAPI app for the citation-backed RAG support agent.

Run:  uvicorn main:app --reload --port 8000
"""

import json
import logging
from contextlib import asynccontextmanager
from typing import Literal, Optional

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

import agent
import config
import rag
import tools
from providers import ProviderError

logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(name)s  %(message)s")
log = logging.getLogger("api")

state: dict = {"startup_error": None}


@asynccontextmanager
async def lifespan(_: FastAPI):
    log.info("Provider: %s | chat: %s | embeddings: %s", config.LLM_PROVIDER, config.chat_model(), config.embed_model())
    if not config.has_api_key():
        state["startup_error"] = "No API key configured. Set GEMINI_API_KEY (or OPENAI_API_KEY) in backend/.env."
        log.warning(state["startup_error"])
    else:
        try:
            rag.ensure_seeded()
        except Exception as exc:  # keep the server up so /api/health can explain the problem
            state["startup_error"] = f"Could not index sample documents: {exc}"
            log.error(state["startup_error"])
    yield


app = FastAPI(title="Himalayan Crest RAG Support Agent", version="1.0.0", lifespan=lifespan)

origins = {"http://localhost:3000", "http://127.0.0.1:3000"}
if config.FRONTEND_URL:
    origins.update(u.strip().rstrip("/") for u in config.FRONTEND_URL.split(",") if u.strip())
app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(origins),
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# --------------------------------------------------------------------------- schemas


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    history: list[ChatTurn] = Field(default_factory=list, max_length=20)


class Citation(BaseModel):
    id: int
    source_file: str
    page_number: int
    quote: str
    score: float


class Retrieved(BaseModel):
    source_file: str
    page_number: int
    score: float


class ToolCall(BaseModel):
    name: str
    args: dict
    result: Optional[dict] = None
    error: Optional[str] = None
    duration_ms: float


class ChatResponse(BaseModel):
    answer: str
    citations: list[Citation]
    needs_handoff: bool
    intent: str
    tool_calls: list[ToolCall] = []
    ticket_id: Optional[str] = None
    blocked_reason: Optional[str] = None
    retrieved: list[Retrieved] = []
    trace: list[dict] = []


class DocumentInfo(BaseModel):
    source_file: str
    chunks: int
    pages: int
    is_sample: bool


class DocumentsResponse(BaseModel):
    documents: list[DocumentInfo]
    total_chunks: int


class UploadResponse(DocumentsResponse):
    uploaded: str
    chunks_added: int


# --------------------------------------------------------------------------- routes


def _retry_seed() -> None:
    """If startup indexing failed (e.g. network blip), try again on the next request."""
    if state["startup_error"] and config.has_api_key():
        try:
            rag.ensure_seeded()
            state["startup_error"] = None
        except Exception as exc:
            state["startup_error"] = f"Could not index sample documents: {exc}"


def _provider_error(exc: Exception) -> HTTPException:
    log.error("%s", exc)
    return HTTPException(status_code=503, detail=str(exc))


@app.get("/api/health")
def health():
    return {
        "ok": state["startup_error"] is None,
        "provider": config.LLM_PROVIDER,
        "chat_model": config.chat_model(),
        "embed_model": config.embed_model(),
        "error": state["startup_error"],
    }


@app.get("/api/documents", response_model=DocumentsResponse)
def list_documents():
    _retry_seed()
    return rag.document_stats()


@app.post("/api/upload", response_model=UploadResponse)
def upload(file: UploadFile = File(...)):
    name = rag.safe_filename(file.filename or "")
    if not name.endswith((".pdf", ".txt")):
        raise HTTPException(status_code=415, detail="Only .pdf and .txt files are supported.")
    data = file.file.read(config.MAX_UPLOAD_MB * 1024 * 1024 + 1)
    if len(data) > config.MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File is larger than {config.MAX_UPLOAD_MB} MB.")
    if not data:
        raise HTTPException(status_code=400, detail="The file is empty.")
    try:
        added = rag.index_document(name, data)
    except ProviderError as exc:
        raise _provider_error(exc)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception as exc:
        log.exception("Upload failed")
        raise HTTPException(status_code=422, detail=f"Could not read this file: {exc}")
    return {**rag.document_stats(), "uploaded": name, "chunks_added": added}


def _chat_error(exc: Exception) -> str:
    if isinstance(exc, rag.EmptyKnowledgeBase):
        return f"{exc} {state['startup_error']}" if state["startup_error"] else f"{exc} Upload a document first."
    return str(exc)


@app.post("/api/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    """Run the agent and return the final answer (no streaming)."""
    _retry_seed()
    try:
        return agent.run_agent(req.message.strip(), [t.model_dump() for t in req.history])
    except (rag.EmptyKnowledgeBase, ProviderError) as exc:
        log.error("%s", exc)
        raise HTTPException(status_code=503, detail=_chat_error(exc))


@app.post("/api/chat/stream")
def chat_stream(req: ChatRequest):
    """Server-Sent Events: one `data: {...}` per event.
    {"type":"trace","node","status":"running"|"done","detail","duration_ms","data"} for each LangGraph node,
    then {"type":"final","payload":{answer, citations, tool_calls, ticket_id, needs_handoff, ...}}
    or {"type":"error","detail"}."""
    _retry_seed()

    def sse(event: dict) -> str:
        return f"data: {json.dumps(event, default=str)}\n\n"

    def events():
        try:
            for event in agent.stream_agent(req.message.strip(), [t.model_dump() for t in req.history]):
                yield sse(event)
        except (rag.EmptyKnowledgeBase, ProviderError) as exc:
            log.error("%s", exc)
            yield sse({"type": "error", "detail": _chat_error(exc)})
        except Exception:
            log.exception("Agent run failed")
            yield sse({"type": "error", "detail": "Something went wrong. Please try again."})

    return StreamingResponse(
        events(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
    )


class TicketRequest(BaseModel):
    guest_name: str = Field(min_length=1, max_length=80)
    contact: str = Field(min_length=3, max_length=120)
    summary: str = Field(min_length=1, max_length=500)


@app.post("/api/tickets")
def create_ticket(req: TicketRequest):
    """Called by the inline handoff form; runs the same create_front_desk_ticket tool as the agent."""
    try:
        return tools.create_front_desk_ticket(req.guest_name, req.contact, req.summary)
    except tools.ToolError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
