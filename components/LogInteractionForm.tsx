"use client";

import { logInteractionAction } from "@/app/actions/contacts";
import { toDateInputValue } from "@/lib/dates";

type LogInteractionFormProps = {
  contactId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSummary?: string;
};

export function LogInteractionForm({
  contactId,
  open,
  onOpenChange,
  initialSummary = "",
}: LogInteractionFormProps) {
  const today = toDateInputValue();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Log interaction
      </button>
    );
  }

  return (
    <form
      key={initialSummary}
      action={async (formData) => {
        await logInteractionAction(contactId, formData);
        onOpenChange(false);
      }}
      className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
    >
      <h3 className="mb-3 text-sm font-medium text-zinc-900 dark:text-zinc-100">
        Log interaction
      </h3>
      <div className="space-y-3">
        <div>
          <label
            htmlFor="date"
            className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            Date
          </label>
          <input
            type="date"
            id="date"
            name="date"
            defaultValue={today}
            required
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label
            htmlFor="summary"
            className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            Summary
          </label>
          <textarea
            id="summary"
            name="summary"
            required
            rows={3}
            defaultValue={initialSummary}
            placeholder="What did you talk about?"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
