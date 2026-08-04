"use client";

import { useState } from "react";
import type { RelationshipType } from "@prisma/client";
import { RELATIONSHIP_OPTIONS } from "@/lib/relationships";
import { toDateInputValue } from "@/lib/dates";

export type ContactFormValues = {
  name: string;
  relationship: RelationshipType;
  notes: string;
  styleSamples: string;
  lastContactDate: string;
  checkInFrequencyDays: number;
  upcomingDate: string;
  upcomingLabel: string;
};

type ContactFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  initialValues?: Partial<ContactFormValues>;
  submitLabel: string;
};

export function ContactForm({
  action,
  initialValues,
  submitLabel,
}: ContactFormProps) {
  const [upcomingDate, setUpcomingDate] = useState(
    initialValues?.upcomingDate ?? ""
  );

  return (
    <form action={action} className="space-y-5">
      <div>
        <label
          htmlFor="name"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          required
          defaultValue={initialValues?.name ?? ""}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label
          htmlFor="relationship"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Relationship
        </label>
        <select
          id="relationship"
          name="relationship"
          required
          defaultValue={initialValues?.relationship ?? ""}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          <option value="" disabled>
            Select relationship
          </option>
          {RELATIONSHIP_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="lastContactDate"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Last contact date
        </label>
        <input
          type="date"
          id="lastContactDate"
          name="lastContactDate"
          required
          defaultValue={
            initialValues?.lastContactDate ?? toDateInputValue()
          }
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label
          htmlFor="notes"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Notes
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          defaultValue={initialValues?.notes ?? ""}
          placeholder="Shared interests, context worth remembering…"
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label
          htmlFor="styleSamples"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          How you usually text them (optional)
        </label>
        <textarea
          id="styleSamples"
          name="styleSamples"
          rows={3}
          defaultValue={initialValues?.styleSamples ?? ""}
          placeholder="Paste a couple of texts you've actually sent this person, if you want drafts to match your real voice with them. Leave blank to use a general tone based on relationship type instead."
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Optional — a few real examples help drafts sound more like you. Most
          contacts can leave this blank.
        </p>
      </div>

      <div>
        <label
          htmlFor="checkInFrequencyDays"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Check-in frequency (days)
        </label>
        <input
          type="number"
          id="checkInFrequencyDays"
          name="checkInFrequencyDays"
          min={1}
          required
          defaultValue={initialValues?.checkInFrequencyDays ?? 90}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label
          htmlFor="upcomingDate"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Upcoming date (optional)
        </label>
        <input
          type="date"
          id="upcomingDate"
          name="upcomingDate"
          value={upcomingDate}
          onChange={(event) => setUpcomingDate(event.target.value)}
          className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      {upcomingDate ? (
        <div>
          <label
            htmlFor="upcomingLabel"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Upcoming label (optional)
          </label>
          <input
            type="text"
            id="upcomingLabel"
            name="upcomingLabel"
            defaultValue={initialValues?.upcomingLabel ?? ""}
            placeholder="e.g. Birthday, Work anniversary"
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
      ) : null}

      <button
        type="submit"
        className="w-full rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {submitLabel}
      </button>
    </form>
  );
}
