export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export type DocumentInfo = {
  source_file: string;
  chunks: number;
  pages: number;
  is_sample: boolean;
};

export type DocumentsResponse = { documents: DocumentInfo[]; total_chunks: number };
export type UploadResponse = DocumentsResponse & { uploaded: string; chunks_added: number };

export type Citation = {
  id: number;
  source_file: string;
  page_number: number;
  quote: string;
  score: number;
};

export type ToolCall = {
  name: string;
  args: Record<string, unknown>;
  result: Record<string, unknown> | null;
  error: string | null;
  duration_ms: number;
};

export type ChatResponse = {
  answer: string;
  citations: Citation[];
  needs_handoff: boolean;
  intent: string;
  tool_calls: ToolCall[];
  ticket_id: string | null;
  blocked_reason: string | null;
  retrieved: { source_file: string; page_number: number; score: number }[];
  total_ms?: number;
};

export type Health = {
  ok: boolean;
  provider: string;
  chat_model: string;
  embed_model: string;
  error: string | null;
};

export type ChatTurn = { role: "user" | "assistant"; content: string };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new Error("Can't reach the backend.");
  }
  if (!res.ok) {
    let detail = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") detail = body.detail;
      else if (Array.isArray(body.detail)) detail = body.detail.map((d: { msg: string }) => d.msg).join("; ");
    } catch {}
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export const getHealth = () => request<Health>("/api/health");
export const getDocuments = () => request<DocumentsResponse>("/api/documents");

export const sendChat = (message: string, history: ChatTurn[]) =>
  request<ChatResponse>("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });

export type RetrievedChunk = {
  source_file: string;
  page_number: number;
  score: number;
  preview: string;
};

export type TraceEvent = {
  type: "trace";
  node: "router" | "rag_retrieve" | "tool_executor" | "verifier";
  status: "running" | "done";
  detail: string;
  duration_ms?: number;
  data?: unknown;
};

export type StreamEvent =
  | TraceEvent
  | { type: "final"; payload: ChatResponse }
  | { type: "error"; detail: string };

/** POST /api/chat/stream (Server-Sent Events) and call onEvent for each `data:` event as it arrives. */
export async function streamChat(message: string, history: ChatTurn[], onEvent: (e: StreamEvent) => void) {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: JSON.stringify({ message, history }),
    });
  } catch {
    throw new Error("Can't reach the backend.");
  }
  if (!res.ok || !res.body) {
    let detail = `Request failed (${res.status}).`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") detail = body.detail;
    } catch {}
    throw new Error(detail);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const flush = (block: string) => {
    const data = block
      .split("\n")
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trimStart())
      .join("\n");
    if (data) onEvent(JSON.parse(data) as StreamEvent);
  };
  for (;;) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, "\n");
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    blocks.forEach(flush);
    if (done) break;
  }
  if (buffer.trim()) flush(buffer);
}

export type Ticket = { ticket_id: string; status: string; created_at: string };

export const createTicket = (guest_name: string, contact: string, summary: string) =>
  request<Ticket>("/api/tickets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guest_name, contact, summary }),
  });

/** First sentence of an error, without raw provider payloads. */
export function shortError(message: string) {
  const clean = message.split(/\s\{'error'|\s\{"error"/)[0];
  const first = clean.match(/^.*?[.!?](\s|$)/)?.[0] ?? clean;
  return first.trim().slice(0, 160);
}

export const uploadDocument = (file: File) => {
  const form = new FormData();
  form.append("file", file);
  return request<UploadResponse>("/api/upload", { method: "POST", body: form });
};

/** Start a timer; the returned function gives seconds elapsed. */
export function elapsedSince() {
  const t0 = performance.now();
  return () => (performance.now() - t0) / 1000;
}
