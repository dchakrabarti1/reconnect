import Anthropic, { APIError } from "@anthropic-ai/sdk";
import { RelationshipType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { daysSince, formatDate, isUpcomingSoon } from "@/lib/dates";
import { relationshipLabel } from "@/lib/relationships";

export type DraftMessageResult =
  | { ok: true; drafts: [string, string] }
  | { ok: false; error: string };

const toneGuide: Record<RelationshipType, string> = {
  FAMILY:
    "Warm and unguarded, like family — casual, no need to explain who you are or over-justify the gap. Can reference shared history plainly. Avoid sounding like a formal check-in (e.g. never use phrasing like 'I hope this message finds you well').",
  FRIEND:
    "Casual and warm, like texting a close friend. Use contractions, keep formality low, a little playful is fine. Reference specifics naturally, not like a status update.",
  COLLEAGUE:
    "Friendly but professional. Warm, not stiff, but avoid overly personal language. Fine to mention work context if relevant. Avoid anything that could read as flirty or overly personal even if warm.",
  MENTOR:
    "Respectful and appreciative in tone, but not stiff or formal-to-the-point-of-distant. Avoid being too casual or presumptuous about the closeness of the relationship.",
  ACQUAINTANCE:
    "Light and low-pressure, slightly more reserved. Don't presume closeness. Keep it brief and easy to respond to casually or ignore.",
  OTHER:
    "Warm but neutral in formality — read the notes field for cues on the actual relationship dynamic.",
};

/**
 * Drafts two reconnect messages for a contact via Claude.
 * Shared by API routes / server actions and (later) the MCP server.
 */
export async function draftMessage(
  contactId: string
): Promise<DraftMessageResult> {
  const contact = await prisma.contact.findUnique({
    where: { id: contactId },
  });

  if (!contact) {
    return { ok: false, error: "Contact not found." };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      error:
        "ANTHROPIC_API_KEY is not configured. Add it to your .env file and try again.",
    };
  }

  const days = daysSince(contact.lastContactDate);
  const includeUpcoming = isUpcomingSoon(contact.upcomingDate, 30);
  const tone = toneGuide[contact.relationship];
  const styleSamples = contact.styleSamples?.trim() ?? "";

  const contextLines = [
    `Name: ${contact.name}`,
    `Relationship: ${relationshipLabel(contact.relationship)}`,
    `Notes: ${contact.notes || "(none)"}`,
    `Days since last contact: ${days}`,
  ];

  if (includeUpcoming && contact.upcomingDate) {
    contextLines.push(
      `Upcoming: ${contact.upcomingLabel || "upcoming date"} on ${formatDate(contact.upcomingDate)}`
    );
  }

  const styleSection = styleSamples
    ? `Here are examples of how the user actually texts this person:
${styleSamples}

Match this voice — vocabulary, punctuation habits, emoji use, message length, and level of formality — rather than the general tone guide below, when the two conflict.

`
    : "";

  const prompt = `You are helping someone draft reconnect text messages to a person they want to stay in touch with.

Here is context about the contact:
${contextLines.join("\n")}

${styleSection}Tone guidance for this relationship type (${relationshipLabel(contact.relationship)}):
${tone}

If the notes field suggests a different actual dynamic than the relationship type implies (for example, a colleague who has become a close friend), prioritize what the notes suggest over the default tone guide above.${
    styleSamples
      ? " When style examples are present, prioritize matching those examples over both the notes cue and the tone guide if they conflict."
      : ""
  }

Draft exactly two short, warm, low-pressure reconnect text messages (2-3 sentences each). Match the tone guidance${styleSamples ? " and the user's real texting voice from the examples" : ""}. Reference relevant context naturally. Do not over-reference private details from the notes. Do not guilt-trip about the gap in contact or apologize excessively for the silence.

Respond with ONLY valid JSON in this exact format, no markdown fences:
{"drafts": ["first message here", "second message here"]}`;

  try {
    const anthropic = new Anthropic({ apiKey });
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return { ok: false, error: "No text response from Claude." };
    }

    const rawText = textBlock.text.trim();
    const jsonText = rawText.match(/\{[\s\S]*\}/)?.[0] ?? rawText;
    const parsed = JSON.parse(jsonText) as { drafts?: string[] };
    if (!parsed.drafts || parsed.drafts.length < 2) {
      return { ok: false, error: "Unexpected response format from Claude." };
    }

    return {
      ok: true,
      drafts: [parsed.drafts[0], parsed.drafts[1]],
    };
  } catch (error) {
    return { ok: false, error: formatDraftError(error) };
  }
}

function formatDraftError(error: unknown): string {
  if (error instanceof APIError) {
    if (error.status === 401) {
      return "Invalid Anthropic API key. Check ANTHROPIC_API_KEY in your .env file.";
    }
    if (error.status === 429) {
      return "Rate limited by Anthropic. Please wait a moment and try again.";
    }
    if (error.status === 408 || error.status === 504) {
      return "The Claude API timed out. Please try again.";
    }
    return `Claude API error (${error.status}): ${error.message}`;
  }

  if (error instanceof SyntaxError) {
    return "Failed to parse Claude response. Please try again.";
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    if (message.includes("timeout") || message.includes("timed out")) {
      return "The Claude API timed out. Please try again.";
    }
    if (message.includes("fetch failed") || message.includes("network")) {
      return "Network error talking to Claude. Check your connection and try again.";
    }
    return error.message;
  }

  return "Something went wrong while drafting a message. Please try again.";
}
