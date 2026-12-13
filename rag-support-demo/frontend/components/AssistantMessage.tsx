"use client";

import { Fragment, useState } from "react";
import { Check, ChevronRight, Loader2, MessageCircle, X } from "lucide-react";
import {
  createTicket,
  shortError,
  type ChatResponse,
  type RetrievedChunk,
  type ToolCall,
  type TraceEvent,
} from "@/lib/api";

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "9779800000000").replace(/\D/g, "");

export type AssistantTurn = {
  question: string;
  steps: TraceEvent[]; // latest event per node, in the order nodes started
  data: ChatResponse | null;
  error: string | null;
  seconds: number | null;
};

export default function AssistantMessage({ turn }: { turn: AssistantTurn }) {
  return (
    <div className="max-w-[680px]">
      <AgentTrace turn={turn} />
      {turn.error && <p className="rise mt-2 text-sm text-muted">{turn.error}</p>}
      {turn.data && <Answer data={turn.data} question={turn.question} />}
    </div>
  );
}

/* ------------------------------------------------------------------ agent trace */

const NODE_NAMES: Record<TraceEvent["node"], string> = {
  router: "router",
  rag_retrieve: "rag_retrieve",
  tool_executor: "tool_executor",
  verifier: "verifier",
};

function stepLabel(step: TraceEvent, data: ChatResponse | null): string {
  switch (step.node) {
    case "router":
      return step.status === "running" ? "Routing" : "Routed";
    case "rag_retrieve":
      return "Policy RAG";
    case "tool_executor":
      return data?.intent === "ticket_handoff" || step.detail.startsWith("create_front_desk_ticket") ||
        step.detail.startsWith("Needs name")
        ? "Ticket tool"
        : "Quote tool";
    case "verifier":
      if (step.status === "running") return "Verifying";
      if (data?.blocked_reason) return "Blocked → handoff";
      if (data?.needs_handoff) return "Handoff";
      return "Verified";
  }
}

/** Live step: pulsing dot. Finished: a crisp check that settles in. */
function StepStatus({ running }: { running: boolean }) {
  return (
    <span className="grid size-3 shrink-0 place-items-center">
      {running ? (
        <span className="size-1.5 animate-pulse rounded-full bg-ink" />
      ) : (
        <Check className="settle size-3 text-ink" strokeWidth={3} />
      )}
    </span>
  );
}

function AgentTrace({ turn }: { turn: AssistantTurn }) {
  const [open, setOpen] = useState(false);
  const { steps, data } = turn;
  const running = !data && !turn.error;
  // A step is only "live" while the run is still going; after an error it shows as stopped.
  const live = (s: TraceEvent) => running && s.status === "running";
  if (steps.length === 0 && !running) return null;

  return (
    <div className="mb-2.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="group inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-white py-1 pr-3 pl-2 text-xs transition-[border-color,background-color,transform] duration-150 hover:border-neutral-400 hover:bg-neutral-50 active:scale-[0.98]"
      >
        <ChevronRight
          className={`size-3 shrink-0 text-faint transition-transform ${open ? "rotate-90" : ""}`}
          strokeWidth={2.25}
        />
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          {steps.length === 0 && <span className="shimmer">Starting agent</span>}
          {steps.map((s, i) => (
            <Fragment key={s.node}>
              {i > 0 && <span className="text-faint">→</span>}
              <span className={live(s) ? "shimmer" : s.status === "running" ? "text-faint" : "text-ink/75"}>
                {stepLabel(s, data)}
              </span>
            </Fragment>
          ))}
        </span>
        {turn.seconds !== null && (
          <span className="shrink-0 font-mono text-[11px] text-faint tabular-nums">{turn.seconds.toFixed(1)}s</span>
        )}
        {running && <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-ink" />}
      </button>

      <div className="drawer" data-open={open}>
        <div>
          <ol className="mt-2 space-y-3 rounded-xl border border-line bg-soft/60 p-3.5">
            {steps.map((s) => (
              <li key={s.node} className="text-xs">
                <div className="flex items-center gap-2">
                  {live(s) || s.status === "done" ? (
                    <StepStatus running={live(s)} />
                  ) : (
                    <X className="size-3 shrink-0 text-faint" strokeWidth={2.5} />
                  )}
                  <span className="font-mono text-[11px] text-ink">{NODE_NAMES[s.node]}</span>
                  <span className="min-w-0 flex-1 truncate text-muted">{s.detail}</span>
                  {s.duration_ms !== undefined && (
                    <span className="font-mono text-[11px] text-faint tabular-nums">{s.duration_ms} ms</span>
                  )}
                </div>
                <StepData step={s} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function StepData({ step }: { step: TraceEvent }) {
  if (!step.data) return null;
  if (step.node === "rag_retrieve" && Array.isArray(step.data)) {
    return (
      <ul className="mt-1.5 ml-[5px] space-y-1 border-l border-line pl-4">
        {(step.data as RetrievedChunk[]).map((c, i) => (
          <li key={i} className="flex items-baseline gap-2">
            <span className="shrink-0 font-mono text-[11px] text-ink/70">
              {c.source_file} <span className="text-faint">p.{c.page_number}</span>
            </span>
            <span className="min-w-0 truncate text-faint">{c.preview}</span>
            <span className="ml-auto shrink-0 font-mono text-[11px] text-faint tabular-nums">{c.score.toFixed(2)}</span>
          </li>
        ))}
      </ul>
    );
  }
  const json =
    step.node === "tool_executor"
      ? (({ name, args, result, error }: ToolCall) => ({ name, args, result, error }))(step.data as ToolCall)
      : step.data;
  return (
    <pre className="mt-1.5 ml-[5px] max-h-56 overflow-auto border-l border-line pl-4 font-mono text-[11px] leading-[1.6] text-ink/70">
      {JSON.stringify(json, null, 2)}
    </pre>
  );
}

/* ------------------------------------------------------------------ answer + citations */

function Answer({ data, question }: { data: ChatResponse; question: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const byId = new Map(data.citations.map((c) => [c.id, c]));
  const active = open !== null ? byId.get(open) : undefined;
  const toggle = (id: number) => setOpen((cur) => (cur === id ? null : id));

  return (
    <div className="rise">
      <p className="text-[15px] leading-7 whitespace-pre-line">
        {data.answer.split(/(\[\d+\])/g).map((part, i) => {
          const m = part.match(/^\[(\d+)\]$/);
          if (!m) return <span key={i}>{part}</span>;
          const id = Number(m[1]);
          if (!byId.has(id)) return null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(id)}
              aria-expanded={open === id}
              aria-label={`Source ${id}`}
              className={`mx-0.5 inline-flex h-[18px] min-w-[18px] -translate-y-px cursor-pointer items-center justify-center rounded-full border px-1.5 align-middle font-mono text-[10.5px] transition-colors duration-150 ${
                open === id
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-indigo-200 bg-indigo-50 font-medium text-indigo-700 hover:border-indigo-300 hover:bg-indigo-100"
              }`}
            >
              {id}
            </button>
          );
        })}
      </p>

      {data.citations.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {data.citations.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-150 active:scale-[0.98] ${
                open === c.id
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-indigo-100 bg-indigo-50 text-indigo-950 hover:border-indigo-300 hover:bg-indigo-100"
              }`}
            >
              <span className="font-mono text-[10.5px] opacity-60">{c.id}</span>
              <span className="max-w-[200px] truncate">{c.source_file}</span>
              <span className="opacity-50">p.{c.page_number}</span>
            </button>
          ))}
        </div>
      )}

      <div className="drawer" data-open={!!active}>
        <div>
          {active && (
            <div className="mt-2 rounded-xl border border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="truncate font-mono text-xs">
                  {active.source_file} <span className="text-faint">· page {active.page_number}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(null)}
                  aria-label="Close"
                  className="-m-1 rounded-full p-1 text-faint transition-colors duration-150 hover:bg-soft hover:text-ink active:scale-[0.95]"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <p className="mt-2.5 border-l-2 border-indigo-500 pl-3 text-sm leading-6 text-ink/80">{active.quote}</p>
            </div>
          )}
        </div>
      </div>

      {data.ticket_id && <TicketConfirmed id={data.ticket_id} />}
      {data.needs_handoff && <Handoff question={question} />}
    </div>
  );
}

/* ------------------------------------------------------------------ handoff + ticket */

function TicketConfirmed({ id }: { id: string }) {
  return (
    <p className="rise mt-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm text-indigo-950">
      <Check className="size-3.5 text-indigo-600" strokeWidth={3} />
      Ticket <span className="font-mono font-medium">{id}</span> created
    </p>
  );
}

function Handoff({ question }: { question: string }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<
    { kind: "idle" } | { kind: "sending" } | { kind: "done"; id: string } | { kind: "error"; message: string }
  >({ kind: "idle" });
  const text = encodeURIComponent(`Hi, I have a question: ${question}`);

  if (state.kind === "done") return <TicketConfirmed id={state.id} />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "sending" });
    try {
      const t = await createTicket(name, contact, question);
      setState({ kind: "done", id: t.ticket_id });
    } catch (err) {
      setState({ kind: "error", message: shortError((err as Error).message) });
    }
  }

  const field =
    "h-9 min-w-0 flex-1 rounded-full border border-line bg-white px-3.5 text-sm outline-none transition-colors placeholder:text-faint focus:border-faint";

  return (
    <div className="rise mt-3 space-y-2">
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <input
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          aria-label="Name"
          className={field}
        />
        <input
          required
          maxLength={120}
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Email or phone"
          aria-label="Email or phone"
          className={field}
        />
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-sm text-white transition-[background-color,color,transform] duration-150 hover:bg-neutral-700 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
        >
          {state.kind === "sending" && <Loader2 className="size-3.5 animate-spin" strokeWidth={2.5} />}
          Create ticket
        </button>
      </form>
      <div className="flex items-center gap-3 text-xs text-muted">
        <a
          href={`https://wa.me/${WHATSAPP}?text=${text}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline-offset-2 hover:text-ink hover:underline"
        >
          <MessageCircle className="size-3.5" strokeWidth={2.25} /> or book on WhatsApp
        </a>
        {state.kind === "error" && <span className="text-red-700">{state.message}</span>}
      </div>
    </div>
  );
}
