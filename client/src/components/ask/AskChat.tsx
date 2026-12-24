"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { PlusIcon } from "@/components/icons";
import { Breadcrumb } from "@/components/personal/Breadcrumb";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { askNotes } from "@/lib/ask-service";
import { askSuggestions, personalAskSuggestions } from "@/lib/mock-data";
import type { AskMessage, AskScope } from "@/lib/types";
import { useWorkspace } from "@/lib/workspace-context";
import { AskComposer } from "./AskComposer";
import { AskEmptyState } from "./AskEmptyState";
import { ChatMessage } from "./ChatMessage";

const WORKSPACE_LABEL = { work: "Work", personal: "Personal" } as const;

const SCOPES: { value: AskScope; label: string }[] = [
  { value: "workspace", label: "This workspace" },
  { value: "both", label: "Both" },
];

/**
 * Chat with your notes. Messages scroll; the question box stays pinned at
 * the bottom. `initialQuestion` (from /ask?q=...) is sent once on load.
 */
export function AskChat({ initialQuestion }: { initialQuestion?: string }) {
  const { workspace } = useWorkspace();
  const [scope, setScope] = useState<AskScope>("workspace");
  const [messages, setMessages] = useState<AskMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  async function send(question: string) {
    const answerId = crypto.randomUUID();
    setMessages((m) => [
      ...m,
      { id: crypto.randomUUID(), role: "user", text: question },
      { id: answerId, role: "assistant", status: "thinking" },
    ]);
    setBusy(true);

    let answer: AskMessage;
    try {
      const { text, sources } = await askNotes(question, workspace, scope);
      answer = { id: answerId, role: "assistant", status: "done", text, sources };
    } catch {
      answer = { id: answerId, role: "assistant", status: "error", text: "Something went wrong. Try again.", sources: [] };
    }
    setMessages((m) => m.map((msg) => (msg.id === answerId ? answer : msg)));
    setBusy(false);
  }

  // Send the question passed in the URL once, then drop ?q so a refresh doesn't resend it.
  const sentInitial = useRef(false);
  const sendInitial = useEffectEvent((q: string) => send(q));
  useEffect(() => {
    if (!initialQuestion || sentInitial.current) return;
    sentInitial.current = true;
    window.history.replaceState(null, "", "/ask");
    sendInitial(initialQuestion);
  }, [initialQuestion]);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const suggestions = workspace === "work" ? askSuggestions : personalAskSuggestions;

  return (
    // Full height minus the mobile top bar (3.5rem); full height on desktop.
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col lg:h-dvh">
      <header className="flex-none border-b border-line px-4 pt-5 pb-4 md:px-10 md:pt-7">
        <Breadcrumb items={[WORKSPACE_LABEL[workspace], "Ask"]} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[27px] leading-none font-semibold tracking-[-0.02em] text-ink md:text-[32px]">Ask</h1>
          <div className="flex items-center gap-2">
            <SegmentedControl options={SCOPES} value={scope} onChange={setScope} />
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                disabled={busy}
                className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-xl border border-line-2 bg-card px-3 text-xs font-medium text-ink-2 hover:bg-panel disabled:opacity-50"
              >
                <PlusIcon size={14} />
                New chat
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-[760px] flex-col gap-6 px-4 py-6 md:px-8">
          {messages.length === 0 ? (
            <AskEmptyState suggestions={suggestions} onPick={send} />
          ) : (
            messages.map((m) => <ChatMessage key={m.id} message={m} />)
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="flex-none border-t border-line bg-bg">
        <div className="mx-auto max-w-[760px] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-8">
          <AskComposer onSend={send} disabled={busy} />
          <p className="mt-2 text-center text-xs text-ink-3">
            {scope === "both"
              ? "Searching Work and Personal notes."
              : `Searching your ${WORKSPACE_LABEL[workspace]} notes only.`}
            <span className="hidden md:inline"> Enter to send, Shift+Enter for a new line.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
