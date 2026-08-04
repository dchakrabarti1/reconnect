import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactActions } from "@/components/ContactActions";
import { DeleteContactButton } from "@/components/DeleteContactButton";
import { EditContactPanel } from "@/components/EditContactPanel";
import { daysSince, formatDate, toDateInputValue } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { relationshipLabel } from "@/lib/relationships";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

export default async function ContactDetailPage({ params }: PageProps) {
  const { id } = await params;

  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      interactions: {
        orderBy: { date: "desc" },
      },
    },
  });

  if (!contact) {
    notFound();
  }

  const days = daysSince(contact.lastContactDate);
  const isOverdue = days > contact.checkInFrequencyDays;

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        ← Back
      </Link>

      <header className="mb-8">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {contact.name}
            </h1>
            <span className="mt-2 inline-block rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              {relationshipLabel(contact.relationship)}
            </span>
          </div>
          {isOverdue && (
            <span className="shrink-0 rounded bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
              Overdue
            </span>
          )}
        </div>

        <dl className="mt-4 space-y-1 text-sm text-zinc-600 dark:text-zinc-300">
          <div>
            <dt className="inline font-medium text-zinc-800 dark:text-zinc-200">
              Last contact:{" "}
            </dt>
            <dd className="inline">
              {formatDate(contact.lastContactDate)} ({days}{" "}
              {days === 1 ? "day" : "days"} ago)
            </dd>
          </div>
          <div>
            <dt className="inline font-medium text-zinc-800 dark:text-zinc-200">
              Check-in every:{" "}
            </dt>
            <dd className="inline">{contact.checkInFrequencyDays} days</dd>
          </div>
          {contact.upcomingDate && (
            <div>
              <dt className="inline font-medium text-zinc-800 dark:text-zinc-200">
                Upcoming:{" "}
              </dt>
              <dd className="inline">
                {contact.upcomingLabel
                  ? `${contact.upcomingLabel} — `
                  : ""}
                {formatDate(contact.upcomingDate)}
              </dd>
            </div>
          )}
        </dl>
      </header>

      <section className="mb-8">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Notes
        </h2>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
          {contact.notes || "No notes yet."}
        </p>
      </section>

      <section className="mb-8 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Manage
        </h2>
        <div className="flex flex-wrap gap-3">
          <EditContactPanel
            contactId={contact.id}
            initialValues={{
              name: contact.name,
              relationship: contact.relationship,
              notes: contact.notes,
              styleSamples: contact.styleSamples ?? "",
              lastContactDate: toDateInputValue(contact.lastContactDate),
              checkInFrequencyDays: contact.checkInFrequencyDays,
              upcomingDate: contact.upcomingDate
                ? toDateInputValue(contact.upcomingDate)
                : "",
              upcomingLabel: contact.upcomingLabel ?? "",
            }}
          />
          <DeleteContactButton
            contactId={contact.id}
            contactName={contact.name}
          />
        </div>
      </section>

      <section className="mb-8 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Actions
        </h2>
        <ContactActions contactId={contact.id} />
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Interaction history
        </h2>
        {contact.interactions.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            No interactions logged yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {contact.interactions.map((interaction) => (
              <li
                key={interaction.id}
                className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {formatDate(interaction.date)}
                </p>
                <p className="mt-1 text-sm text-zinc-800 dark:text-zinc-200">
                  {interaction.summary}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
