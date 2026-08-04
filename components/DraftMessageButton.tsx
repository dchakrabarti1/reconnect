"use client";

import { useState } from "react";

type DraftMessageButtonProps = {
  contactId: string;
  onSaveAsInteraction: (draft: string) => void;
};

export function DraftMessageButton({
  contactId,
  onSaveAsInteraction,
}: DraftMessageButtonProps) {
  const [loading, setLoading] = useState(false);
  const [drafts, setDrafts] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  async function handleDraft() {
    setLoading(true);
    setError(null);
    setDrafts(null);

    try {
      const response = await fetch(`/api/contacts/${contactId}/draft`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        drafts?: string[];
        error?: string;
      };

      if (!response.ok) {
        setError(data.error || "Failed to draft a message.");
        return;
      }

      if (!data.drafts || data.drafts.length < 2) {
        setError("Unexpected response from the draft API.");
        return;
      }

      setDrafts(data.drafts.slice(0, 2));
    } catch {
      setError("Network error while drafting a message. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy(text: string, index: number) {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleDraft}
        disabled={loading}
        className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        {loading ? "Drafting…" : "Draft a message"}
      </button>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}

      {drafts && (
        <div className="space-y-3">
          {drafts.map((draft, index) => (
            <div
              key={index}
              className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Draft {index + 1}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(draft, index)}
                    className="rounded px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    {copiedIndex === index ? "Copied!" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveAsInteraction(draft)}
                    className="rounded px-2 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  >
                    Save as interaction
                  </button>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                {draft}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
