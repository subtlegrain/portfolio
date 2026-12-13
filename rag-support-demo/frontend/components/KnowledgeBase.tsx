"use client";

import { useRef, useState } from "react";
import { ArrowUpFromLine, Loader2 } from "lucide-react";
import { shortError, uploadDocument, type DocumentInfo, type UploadResponse } from "@/lib/api";

type Props = {
  documents: DocumentInfo[];
  totalChunks: number;
  loading: boolean;
  notice: string | null;
  highlighted: string | null;
  onUploaded: (res: UploadResponse) => void;
};

type Status =
  | { kind: "idle" }
  | { kind: "uploading"; name: string }
  | { kind: "done"; name: string; chunks: number }
  | { kind: "error"; message: string };

export default function KnowledgeBase({ documents, totalChunks, loading, notice, highlighted, onUploaded }: Props) {
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const input = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file || status.kind === "uploading") return;
    if (!/\.(pdf|txt)$/i.test(file.name)) {
      setStatus({ kind: "error", message: "PDF or TXT only." });
      return;
    }
    setStatus({ kind: "uploading", name: file.name });
    try {
      const res = await uploadDocument(file);
      setStatus({ kind: "done", name: res.uploaded, chunks: res.chunks_added });
      onUploaded(res);
    } catch (e) {
      setStatus({ kind: "error", message: shortError((e as Error).message) });
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  return (
    <section className="flex h-full flex-col px-5 pt-6 pb-4">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-[15px] font-medium">Documents</h2>
        <span className="font-mono text-[11px] text-faint">{totalChunks} chunks</span>
      </div>
      {notice && <p className="mt-1 px-1 text-xs text-muted">{notice}</p>}

      <ul className="thin-scroll mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto">
        {loading && [0, 1, 2].map((i) => <li key={i} className="mx-1 my-2 h-9 animate-pulse rounded-lg bg-line/70" />)}
        {!loading && documents.length === 0 && <li className="px-1 py-2 text-sm text-faint">None yet.</li>}
        {documents.map((d) => (
          <li
            key={d.source_file}
            className={`group flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors duration-150 hover:border-line hover:bg-white ${
              highlighted === d.source_file ? "rise border-line bg-white" : "border-transparent"
            }`}
          >
            <span className="truncate text-[13.5px]" title={d.source_file}>
              {d.source_file}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-faint tabular-nums">{d.chunks}</span>
          </li>
        ))}
      </ul>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          // Ignore leave events fired when the pointer moves over a child element.
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`mt-4 flex shrink-0 cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-4 transition-colors duration-150 ${
          dragging ? "border-indigo-400 bg-indigo-50/60" : "border-[#d9d9dc] hover:border-neutral-400 hover:bg-white"
        }`}
      >
        <input
          ref={input}
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-white">
          {status.kind === "uploading" ? (
            <Loader2 className="size-3.5 animate-spin" strokeWidth={2.25} />
          ) : (
            <ArrowUpFromLine className="size-3.5" strokeWidth={2.25} />
          )}
        </span>
        <span className="min-w-0 text-sm">
          {status.kind === "uploading" ? (
            <span className="shimmer block truncate">Indexing {status.name}</span>
          ) : (
            <>
              <span className="block">Upload</span>
              <span className="block text-xs text-faint">Drop a PDF or TXT</span>
            </>
          )}
        </span>
      </label>
      <p aria-live="polite" className="h-5 px-1 pt-2 text-xs text-muted">
        {status.kind === "done" && `Added ${status.chunks} chunks.`}
        {status.kind === "error" && status.message}
      </p>
    </section>
  );
}
