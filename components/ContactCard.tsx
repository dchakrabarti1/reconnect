import Link from "next/link";
import type { RelationshipType } from "@prisma/client";
import { relationshipLabel } from "@/lib/relationships";

type ContactCardProps = {
  id: string;
  name: string;
  relationship: RelationshipType;
  daysSinceContact: number;
  isOverdue: boolean;
  upcomingLabel: string | null;
};

export function ContactCard({
  id,
  name,
  relationship,
  daysSinceContact,
  isOverdue,
  upcomingLabel,
}: ContactCardProps) {
  return (
    <Link
      href={`/contacts/${id}`}
      className="block rounded-lg border border-zinc-200 bg-white p-5 transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {name}
          </h2>
          <span className="mt-1 inline-block rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {relationshipLabel(relationship)}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {isOverdue && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              Overdue
            </span>
          )}
          {upcomingLabel && (
            <span className="rounded bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-900/40 dark:text-sky-300">
              {upcomingLabel}
            </span>
          )}
        </div>
      </div>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
        {daysSinceContact === 0
          ? "0 days since contact"
          : daysSinceContact === 1
            ? "1 day since contact"
            : `${daysSinceContact} days since contact`}
      </p>
    </Link>
  );
}
