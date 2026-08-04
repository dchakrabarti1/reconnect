/**
 * Local-only MCP server for Reconnect.
 * Transport: stdio (no network listener — only the local host process
 * that spawns this server can talk to it).
 */
import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import {
  findContactByNameOrId,
  getContactDetails,
  listOverdueContacts,
} from "@/lib/contacts";
import { draftMessage } from "@/lib/draftMessage";
import { logInteraction } from "@/lib/logInteraction";
import { parseDateInput, toDateInputValue } from "@/lib/dates";

function textResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

function errorResult(message: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    isError: true as const,
  };
}

const server = new McpServer({
  name: "reconnect",
  version: "1.0.0",
});

server.registerTool(
  "list_overdue_contacts",
  {
    description:
      "List contacts who are overdue for a check-in, sorted most overdue first (days since last contact minus check-in frequency).",
    inputSchema: z.object({}),
  },
  async () => {
    try {
      const contacts = await listOverdueContacts();
      return textResult(
        contacts.map((c) => ({
          id: c.id,
          name: c.name,
          relationship: c.relationship,
          daysSinceContact: c.daysSinceContact,
          checkInFrequencyDays: c.checkInFrequencyDays,
          overdueByDays: c.overdueByDays,
          lastContactDate: c.lastContactDate,
        }))
      );
    } catch (error) {
      return errorResult(
        error instanceof Error ? error.message : "Failed to list overdue contacts."
      );
    }
  }
);

server.registerTool(
  "get_contact_details",
  {
    description:
      "Get a contact's full record and recent interactions by name or id.",
    inputSchema: z.object({
      nameOrId: z
        .string()
        .describe("Contact id or name (exact or unique partial match)"),
    }),
  },
  async ({ nameOrId }) => {
    try {
      const details = await getContactDetails(nameOrId);
      if (!details) {
        return errorResult(`No contact found for "${nameOrId}".`);
      }
      return textResult(details);
    } catch (error) {
      return errorResult(
        error instanceof Error ? error.message : "Failed to get contact details."
      );
    }
  }
);

server.registerTool(
  "draft_reconnect_message",
  {
    description:
      "Draft two reconnect text messages for a contact using the same logic as the app.",
    inputSchema: z.object({
      nameOrId: z
        .string()
        .describe("Contact id or name (exact or unique partial match)"),
    }),
  },
  async ({ nameOrId }) => {
    try {
      const contact = await findContactByNameOrId(nameOrId);
      if (!contact) {
        return errorResult(`No contact found for "${nameOrId}".`);
      }

      const result = await draftMessage(contact.id);
      if (!result.ok) {
        return errorResult(result.error);
      }
      return textResult({ contactId: contact.id, name: contact.name, drafts: result.drafts });
    } catch (error) {
      return errorResult(
        error instanceof Error ? error.message : "Failed to draft message."
      );
    }
  }
);

server.registerTool(
  "log_interaction",
  {
    description:
      "Log an interaction with a contact and update their last contact date.",
    inputSchema: z.object({
      nameOrId: z
        .string()
        .describe("Contact id or name (exact or unique partial match)"),
      summary: z.string().describe("Short note about the interaction"),
      date: z
        .string()
        .optional()
        .describe("Optional date as YYYY-MM-DD; defaults to today"),
    }),
  },
  async ({ nameOrId, summary, date }) => {
    try {
      const contact = await findContactByNameOrId(nameOrId);
      if (!contact) {
        return errorResult(`No contact found for "${nameOrId}".`);
      }

      const trimmed = summary.trim();
      if (!trimmed) {
        return errorResult("Summary is required.");
      }

      const interactionDate = date?.trim()
        ? parseDateInput(date.trim())
        : parseDateInput(toDateInputValue());

      const interaction = await logInteraction({
        contactId: contact.id,
        date: interactionDate,
        summary: trimmed,
      });

      return textResult({
        contactId: contact.id,
        name: contact.name,
        interaction,
      });
    } catch (error) {
      return errorResult(
        error instanceof Error ? error.message : "Failed to log interaction."
      );
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Reconnect MCP server running on stdio (localhost only)");
}

main().catch((error) => {
  console.error("Fatal MCP server error:", error);
  process.exit(1);
});
