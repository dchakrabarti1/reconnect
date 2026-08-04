"use client";

import { useState } from "react";
import type { RelationshipType } from "@prisma/client";
import { updateContact } from "@/app/actions/contacts";
import { ContactForm } from "@/components/ContactForm";

type EditContactPanelProps = {
  contactId: string;
  initialValues: {
    name: string;
    relationship: RelationshipType;
    notes: string;
    styleSamples: string;
    lastContactDate: string;
    checkInFrequencyDays: number;
    upcomingDate: string;
    upcomingLabel: string;
  };
};

export function EditContactPanel({
  contactId,
  initialValues,
}: EditContactPanelProps) {
  const [editing, setEditing] = useState(false);

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      >
        Edit
      </button>
    );
  }

  return (
    <div className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Edit contact
        </h3>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          Cancel
        </button>
      </div>
      <ContactForm
        action={updateContact.bind(null, contactId)}
        initialValues={initialValues}
        submitLabel="Save changes"
      />
    </div>
  );
}
