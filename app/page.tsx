import Link from "next/link";
import { daysSince, isUpcomingSoon, overdueScore } from "@/lib/dates";
import { ContactCard } from "@/components/ContactCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const contacts = await prisma.contact.findMany();

  const sorted = [...contacts].sort(
    (a, b) =>
      overdueScore(b.lastContactDate, b.checkInFrequencyDays) -
      overdueScore(a.lastContactDate, a.checkInFrequencyDays)
  );

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Reconnect
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Stay in touch with the people who matter
          </p>
        </div>
        <Link
          href="/contacts/new"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Add contact
        </Link>
      </header>

      {sorted.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
          <p className="text-zinc-600 dark:text-zinc-300">
            No contacts yet. Add someone you want to stay in touch with.
          </p>
          <Link
            href="/contacts/new"
            className="mt-4 inline-block rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Add your first contact
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((contact) => {
            const days = daysSince(contact.lastContactDate);
            const overdue = days > contact.checkInFrequencyDays;
            const showUpcoming = isUpcomingSoon(contact.upcomingDate, 14);

            return (
              <ContactCard
                key={contact.id}
                id={contact.id}
                name={contact.name}
                relationship={contact.relationship}
                daysSinceContact={days}
                isOverdue={overdue}
                upcomingLabel={
                  showUpcoming ? contact.upcomingLabel || "Upcoming" : null
                }
              />
            );
          })}
        </div>
      )}
    </main>
  );
}
