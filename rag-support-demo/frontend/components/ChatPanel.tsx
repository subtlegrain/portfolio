"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { elapsedSince, shortError, streamChat, type ChatTurn } from "@/lib/api";
import AssistantMessage, { type AssistantTurn } from "./AssistantMessage";

type Message =
  | { id: number; role: "user"; content: string }
  | ({ id: number; role: "assistant" } & AssistantTurn);

const STARTERS = [
  "What happens if I cancel 24 hours before arrival?",
  "Quote me 3 nights in a Deluxe Garden Room with my dog",
  "Can I rent a helicopter for a mountain flight?",
];

let nextId = 1;

export default function ChatPanel({ suggestion }: { suggestion: string | null }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  // Follow new messages/trace updates only while the reader is at the bottom.
  const stick = useRef(true);
  const lastTop = useRef(0);
  const [showJump, setShowJump] = useState(false);

  const toBottom = (behavior: ScrollBehavior = "smooth") => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior });
  };

  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    // Only an upward scroll by the reader detaches; programmatic smooth scrolls only move down.
    if (el.scrollTop < lastTop.current - 2 && distance > 80) stick.current = false;
    if (distance < 24) stick.current = true;
    lastTop.current = el.scrollTop;
    setShowJump(!stick.current);
  }

  useEffect(() => {
    if (stick.current) toBottom();
  }, [messages]);

  // After an upload, pre-fill the input with a question about the new file.
  const [lastSuggestion, setLastSuggestion] = useState(suggestion);
  if (suggestion !== lastSuggestion) {
    setLastSuggestion(suggestion);
    if (suggestion) setInput(suggestion);
  }
  useEffect(() => {
    if (suggestion) field.current?.focus();
  }, [suggestion]);

  async function ask(text: string) {
    const message = text.trim();
    if (!message || pending) return;

    const history: ChatTurn[] = messages.flatMap((m): ChatTurn[] =>
      m.role === "user"
        ? [{ role: "user", content: m.content }]
        : m.data
          ? [{ role: "assistant", content: m.data.answer }]
          : [],
    );

    const id = nextId++;
    const started = elapsedSince();
    const update = (patch: (turn: AssistantTurn) => Partial<AssistantTurn>) =>
      setMessages((ms) => ms.map((m) => (m.id === id && m.role === "assistant" ? { ...m, ...patch(m) } : m)));

    setMessages((ms) => [
      ...ms,
      { id: nextId++, role: "user", content: message },
      { id, role: "assistant", question: message, steps: [], data: null, error: null, seconds: null },
    ]);
    setInput("");
    setPending(true);
    stick.current = true;
    setShowJump(false);

    const finish = (patch: Partial<AssistantTurn>) => update(() => ({ seconds: started(), ...patch }));

    try {
      await streamChat(message, history.slice(-10), (e) => {
        if (e.type === "trace") {
          // Keep one entry per node, in the order nodes started; later events update it in place.
          update((t) => {
            const i = t.steps.findIndex((s) => s.node === e.node);
            const prev = i >= 0 ? t.steps[i] : undefined;
            const step = { ...e, data: e.data ?? prev?.data };
            return { steps: i >= 0 ? t.steps.map((s, j) => (j === i ? step : s)) : [...t.steps, step] };
          });
        } else if (e.type === "final") finish({ data: e.payload });
        else if (e.type === "error") finish({ error: shortError(e.detail) });
      });
    } catch (e) {
      finish({ error: shortError((e as Error).message) });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="flex h-full min-h-0 flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between px-6">
        <h2 className="text-[15px] font-medium">Chat</h2>
        {messages.length > 0 && !pending && (
          <button
            type="button"
            onClick={() => setMessages([])}
            className="rounded-full px-3 py-1 text-xs text-muted transition-colors duration-150 hover:bg-soft hover:text-ink active:scale-[0.97]"
          >
            Clear
          </button>
        )}
      </header>

      <div className="relative min-h-0 flex-1">
      <div ref={scroller} onScroll={onScroll} className="thin-scroll h-full overflow-y-auto scroll-smooth px-6">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-6 pt-4 pb-8">
          {messages.length === 0 && (
            <div className="rise my-auto flex flex-col items-center gap-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-full border border-line bg-white px-4 py-2 text-sm text-ink/80 transition-all duration-150 hover:-translate-y-px hover:border-neutral-400 hover:bg-neutral-50 hover:text-ink active:translate-y-0 active:scale-[0.98]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="rise flex justify-end">
                <p className="max-w-[520px] rounded-2xl bg-soft px-4 py-2.5 text-[15px] leading-6">{m.content}</p>
              </div>
            ) : (
              <AssistantMessage key={m.id} turn={m} />
            ),
          )}
        </div>
      </div>
      {showJump && messages.length > 0 && (
        <button
          type="button"
          onClick={() => {
            stick.current = true;
            setShowJump(false);
            toBottom();
          }}
          className="rise absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-xs text-ink shadow-[0_2px_8px_rgba(0,0,0,0.06)] transition-colors duration-150 hover:border-neutral-400 active:scale-[0.97]"
        >
          <ArrowDown className="size-3" strokeWidth={2.25} /> Jump to latest
        </button>
      )}
      </div>

      <div className="shrink-0 px-6 pt-2 pb-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="mx-auto flex max-w-3xl items-end gap-2 rounded-[22px] border border-line bg-white p-1.5 pl-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors focus-within:border-faint"
        >
          <textarea
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(input);
              }
            }}
            rows={1}
            maxLength={1000}
            placeholder="Ask a question"
            className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent py-2 text-[15px] outline-none placeholder:text-faint"
          />
          <button
            type="submit"
            disabled={pending || !input.trim()}
            aria-label="Send"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white transition-[background-color,color,transform] duration-150 hover:bg-neutral-700 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400 disabled:active:scale-100"
          >
            <ArrowUp className="size-4" strokeWidth={2.25} />
          </button>
        </form>
      </div>
    </section>
  );
}
