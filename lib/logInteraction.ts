import { prisma } from "@/lib/prisma";

export type LogInteractionInput = {
  contactId: string;
  date: Date;
  summary: string;
};

/**
 * Creates an Interaction and updates the contact's lastContactDate.
 * Shared by server actions / API routes and (later) the MCP server.
 */
export async function logInteraction({
  contactId,
  date,
  summary,
}: LogInteractionInput) {
  const [interaction] = await prisma.$transaction([
    prisma.interaction.create({
      data: {
        contactId,
        date,
        summary,
      },
    }),
    prisma.contact.update({
      where: { id: contactId },
      data: { lastContactDate: date },
    }),
  ]);

  return interaction;
}
