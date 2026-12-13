"use client";

import { useEffect, useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import KnowledgeBase from "@/components/KnowledgeBase";
import { getDocuments, getHealth, type DocumentInfo, type UploadResponse } from "@/lib/api";

export default function Home() {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [totalChunks, setTotalChunks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getHealth(), getDocuments()])
      .then(([h, d]) => {
        setDocuments(d.documents);
        setTotalChunks(d.total_chunks);
        // Full details are in the server log; the page only says what's wrong.
        if (!h.ok) setNotice(h.error?.includes("API key") ? "No API key configured." : "Indexing failed. See server log.");
      })
      .catch(() => setNotice("Backend offline."))
      .finally(() => setLoading(false));
  }, []);

  function onUploaded(res: UploadResponse) {
    setDocuments(res.documents);
    setTotalChunks(res.total_chunks);
    setHighlighted(res.uploaded);
    setSuggestion(`Summarize ${res.uploaded}`);
    setNotice(null);
  }

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-soft lg:grid lg:grid-cols-[320px_1fr]">
      <aside className="max-h-[38dvh] min-h-0 shrink-0 lg:h-dvh lg:max-h-none">
        <KnowledgeBase
          documents={documents}
          totalChunks={totalChunks}
          loading={loading}
          notice={notice}
          highlighted={highlighted}
          onUploaded={onUploaded}
        />
      </aside>
      <div className="min-h-0 flex-1 p-2 lg:h-dvh lg:pl-0">
        <div className="h-full overflow-hidden rounded-2xl border border-line bg-white">
          <ChatPanel suggestion={suggestion} />
        </div>
      </div>
    </main>
  );
}
