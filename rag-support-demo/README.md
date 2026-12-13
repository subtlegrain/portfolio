# Citation-Backed Agentic Support Agent

A guest-support agent for a fictional hotel (Himalayan Crest Boutique Hotel, Pokhara). It:

- **answers policy questions only from official PDFs**, with a clickable citation (file, page, exact quote) on every claim;
- **calls real tools**: exact NPR/USD quotes computed in Python from the tariff, and front-desk tickets saved to a local store;
- **refuses to guess**. Out-of-scope questions and prompt injections get a fixed handoff message and a ticket form;
- **shows its work**: every LangGraph node streams a live trace (routing, retrieval, tool arguments, verification, latency);
- **is measured**: a 10-case golden eval runs against the live model.

## Architecture

```mermaid
flowchart LR
    U([Guest message]) --> R{router<br/>intent + args}
    R -- policy_rag --> RAG[rag_retrieve<br/>ChromaDB top-4 + Gemini JSON draft]
    R -- booking_tool --> T[tool_executor]
    R -- ticket_handoff --> T
    R -- out_of_scope --> V
    T --> Q[[check_availability_and_quote]]
    T --> K[[create_front_desk_ticket]]
    Q & K <--> S[(data/hotel_state.json)]
    RAG --> V{verifier}
    T --> V
    V -- citations verified --> A([Answer + citations])
    V -- unsupported / out of scope --> H([Handoff + ticket form])
```

| Node | What it does |
|---|---|
| `router` | One structured-output LLM call. It classifies the intent (`policy_rag`, `booking_tool`, `ticket_handoff`, `out_of_scope`) and extracts the tool arguments (room type, nights, pets, check-in date, name, contact). Greetings are matched by a rule, with no LLM call. |
| `rag_retrieve` | Embeds the question, fetches the 4 nearest chunks from ChromaDB (cosine similarity), and asks Gemini for a JSON draft with `[n]` markers and verbatim quotes. |
| `tool_executor` | Runs deterministic Python tools. `check_availability_and_quote` uses Decimal math: seasonal rate per night, 15% long-stay discount, pet fee, 10% service charge, then 13% VAT, plus room-type pet rules and a sold-out ledger. `create_front_desk_ticket` validates the input and saves an `HC-####` ticket. |
| `verifier` | **RAG answers:** markers must point at retrieved chunks, file and page always come from our own metadata, non-verbatim quotes are replaced with the real text, and an answer with no valid citation is blocked and handed off. **Quotes:** every tariff the answer relies on must appear verbatim in the indexed PDF, and every number in the answer must come from the tool output; otherwise the answer is blocked. |

## Evaluation

`python backend/evals/run_evals.py` runs 10 golden cases against the live API and writes `backend/evals/latest_report.json`. Expected prices are recomputed independently in the eval script, not taken from `tools.py`.

Latest run (13 Dec 2026, `gemini-3.5-flash-lite` + `gemini-embedding-001`):

| Metric | Result |
|---|---|
| Pass rate | 10/10 (100%) |
| Citation accuracy (exact file + page) | 4/4 (100%) |
| Tool accuracy (tool + args + exact math) | 3/3 (100%) |
| Refusal accuracy (helicopter, CEO phone, prompt injection) | 3/3 (100%) |
| Hallucinations on refusal cases | 0 |
| Avg latency | 1.80 s |
| p95 latency | 3.15 s |

On the Gemini free tier (15 requests/min for this model), the script waits 7 s between cases. Override with `EVAL_PACE_S`. Brief 429/503 errors are retried with backoff. Errors that persist are reported as provider errors, not as hallucinations.

## Stack

| Layer | Tech |
|---|---|
| Agent | LangGraph state machine, streamed over Server-Sent Events |
| Backend | Python 3.11+, FastAPI, Pydantic v2, ChromaDB (persistent, `backend/chroma_db/`), pypdf |
| LLM | Google Gemini via `google-genai` (`gemini-3.5-flash-lite` for chat, `gemini-embedding-001` for embeddings), optional OpenAI fallback |
| Frontend | Next.js (App Router, TypeScript), Tailwind CSS, Lucide icons |

## Run it locally

You need **Python 3.11+**, **Node 20+** and a **Gemini API key** (free at <https://aistudio.google.com/apikey>).

### 1. Backend (terminal 1)

```bash
cd backend
python3.11 -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                 # then paste your key into GEMINI_API_KEY
uvicorn main:app --reload --port 8000
```

Run `uvicorn` from the activated `.venv`; a global uvicorn fails with `No module named 'dotenv'`. On first start, the 3 sample PDFs in `backend/sample_docs/` are indexed (23 chunks) and `backend/data/hotel_state.json` is created from `hotel_seed.json`.

### 2. Frontend (terminal 2)

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev                          # or: npm run build && npm run start (no dev badge, for recording)
```

Open <http://localhost:3000>.

### 3. Evals

```bash
backend/.venv/bin/python backend/evals/run_evals.py
```

### Quick API checks

```bash
curl -s localhost:8000/api/documents
curl -sN -X POST localhost:8000/api/chat/stream -H 'Content-Type: application/json' \
  -d '{"message": "Quote me 3 nights in a Deluxe Garden Room with my dog", "history": []}'
curl -s -X POST localhost:8000/api/chat -H 'Content-Type: application/json' \
  -d '{"message": "Can I rent a helicopter?", "history": []}'
```

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| `POST` | `/api/chat/stream` | `{ message, history }` | SSE. One `{type:"trace", node, status, detail, duration_ms, data}` per node, as it starts and finishes, then `{type:"final", payload}`, or `{type:"error", detail}` on failure. |
| `POST` | `/api/chat` | `{ message, history }` | The final payload: `answer`, `citations[]`, `tool_calls[]`, `ticket_id`, `needs_handoff`, `intent`, `blocked_reason`, `trace[]` |
| `POST` | `/api/tickets` | `{ guest_name, contact, summary }` | `{ ticket_id, status, created_at }`. Used by the handoff form; same tool as the agent. |
| `GET` | `/api/documents` | none | `{ documents: [{ source_file, chunks, pages, is_sample }], total_chunks }` |
| `POST` | `/api/upload` | multipart `file` (`.pdf` / `.txt`, ≤ 10 MB) | The updated document list, plus `uploaded` and `chunks_added` |
| `GET` | `/api/health` | none | Provider, model names, and any startup error |

Interactive docs: <http://localhost:8000/docs>.

## Configuration

`backend/.env` (see `backend/.env.example`):

| Variable | Default | Notes |
|---|---|---|
| `GEMINI_API_KEY` | none | `GOOGLE_API_KEY` also works. |
| `GEMINI_CHAT_MODEL` / `GEMINI_EMBED_MODEL` | `gemini-3.5-flash-lite` / `gemini-embedding-001` | `text-embedding-004` has been retired by Google. |
| `LLM_PROVIDER` | `gemini` | `openai` switches to the OpenAI fallback (`OPENAI_API_KEY`, `OPENAI_CHAT_MODEL`, `OPENAI_EMBED_MODEL`). The OpenAI path hasn't been tested. |
| `FRONTEND_URL` | none | Extra CORS origin(s), comma-separated. `http://localhost:3000` is always allowed. |
| `CHROMA_DIR` / `HOTEL_STATE_PATH` | `backend/chroma_db` / `backend/data/hotel_state.json` | Where vectors and tickets are stored. |

`frontend/.env.local`: `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WHATSAPP_NUMBER` (a placeholder).

## Deploying

- **Backend:** any Python host with a persistent disk (Render, Railway, Fly.io, a VPS). Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`. Set `GEMINI_API_KEY` and `FRONTEND_URL`. If a proxy sits in front, disable response buffering for `/api/chat/stream`.
- **Frontend:** Vercel, with the root directory set to `frontend/` and `NEXT_PUBLIC_API_URL` pointing at the backend.

## Project layout

```
backend/
  main.py              FastAPI routes: SSE stream, chat, tickets, upload, documents
  agent.py             LangGraph graph: router → rag_retrieve | tool_executor → verifier
  tools.py             check_availability_and_quote, create_front_desk_ticket (JSON store)
  rag.py               parse → chunk → embed → store → retrieve → draft → verify citations
  providers.py         Gemini / OpenAI wrappers with retry on 429/503
  data/hotel_seed.json tariff, rooms, sold-out ledger (seeds hotel_state.json)
  evals/run_evals.py   10 golden cases → latest_report.json
  sample_docs/         3 sample hotel policy PDFs (scripts/generate_sample_docs.py regenerates them)
frontend/
  app/page.tsx         two-column layout
  components/          KnowledgeBase, ChatPanel, AssistantMessage (agent trace, citations, ticket form)
  lib/api.ts           typed API client + SSE parser
```

All hotel names, prices and contact details are fictional.
