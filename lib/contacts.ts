import { prisma } from "@/lib/prisma";
import { daysSince, overdueScore } from "@/lib/dates";

export type ContactWithOverdue = Awaited<
  ReturnType<typeof listOverdueContacts>
>[number];

/**
 * Contacts past their check-in window, sorted most overdue first
 * (same overdueScore formula as the home page).
 */
export async function listOverdueContacts() {
  const contacts = await prisma.contact.findMany();

  return contacts
    .map((contact) => {
      const daysSinceContact = daysSince(contact.lastContactDate);
      const overdueByDays = overdueScore(
        contact.lastContactDate,
        contact.checkInFrequencyDays
      );
      return {
        ...contact,
        daysSinceContact,
        overdueByDays,
      };
    })
    .filter((contact) => contact.overdueByDays > 0)
    .sort((a, b) => b.overdueByDays - a.overdueByDays);
}

/**
 * Resolve a contact by exact id, exact name (case-insensitive),
 * or unique partial name match.
 */
export async function findContactByNameOrId(nameOrId: string) {
  const query = nameOrId.trim();
  if (!query) {
    throw new Error("Contact name or id is required.");
  }

  const byId = await prisma.contact.findUnique({ where: { id: query } });
  if (byId) return byId;

  const all = await prisma.contact.findMany();
  const lower = query.toLowerCase();
  const exact = all.filter((c) => c.name.toLowerCase() === lower);
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) {
    throw new Error(
      `Multiple contacts named "${query}": ${exact.map((c) => c.id).join(", ")}`
    );
  }

  const partial = all.filter((c) => c.name.toLowerCase().includes(lower));
  if (partial.length === 1) return partial[0];
  if (partial.length > 1) {
    throw new Error(
      `Multiple contacts match "${query}": ${partial.map((c) => c.name).join(", ")}`
    );
  }

  return null;
}

export async function getContactDetails(nameOrId: string) {
  const contact = await findContactByNameOrId(nameOrId);
  if (!contact) return null;

  const interactions = await prisma.interaction.findMany({
    where: { contactId: contact.id },
    orderBy: { date: "desc" },
    take: 20,
  });

  return {
    ...contact,
    daysSinceContact: daysSince(contact.lastContactDate),
    overdueByDays: overdueScore(
      contact.lastContactDate,
      contact.checkInFrequencyDays
    ),
    interactions,
  };
}
