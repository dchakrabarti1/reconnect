"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { RelationshipType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { parseDateInput } from "@/lib/dates";
import { logInteraction as logInteractionShared } from "@/lib/logInteraction";

const RELATIONSHIP_VALUES = new Set<string>(Object.values(RelationshipType));

function parseRelationship(value: FormDataEntryValue | null): RelationshipType {
  const raw = String(value ?? "");
  if (!RELATIONSHIP_VALUES.has(raw)) {
    throw new Error("Invalid relationship type");
  }
  return raw as RelationshipType;
}

function parseContactFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const relationship = parseRelationship(formData.get("relationship"));
  const notes = String(formData.get("notes") ?? "");
  const styleSamplesRaw = String(formData.get("styleSamples") ?? "").trim();
  const lastContactRaw = String(formData.get("lastContactDate") ?? "");
  const checkInFrequencyDays = parseInt(
    String(formData.get("checkInFrequencyDays") ?? "90"),
    10
  );
  const upcomingDateRaw = String(formData.get("upcomingDate") ?? "").trim();
  const upcomingLabelRaw = String(formData.get("upcomingLabel") ?? "").trim();

  if (!name) {
    throw new Error("Name is required");
  }
  if (!lastContactRaw) {
    throw new Error("Last contact date is required");
  }

  const upcomingDate = upcomingDateRaw ? parseDateInput(upcomingDateRaw) : null;

  return {
    name,
    relationship,
    notes,
    styleSamples: styleSamplesRaw || null,
    lastContactDate: parseDateInput(lastContactRaw),
    checkInFrequencyDays:
      Number.isFinite(checkInFrequencyDays) && checkInFrequencyDays > 0
        ? checkInFrequencyDays
        : 90,
    upcomingDate,
    upcomingLabel: upcomingDate ? upcomingLabelRaw || null : null,
  };
}

export async function createContact(formData: FormData) {
  const data = parseContactFields(formData);

  const contact = await prisma.contact.create({ data });

  revalidatePath("/");
  redirect(`/contacts/${contact.id}`);
}

export async function updateContact(contactId: string, formData: FormData) {
  const data = parseContactFields(formData);

  await prisma.contact.update({
    where: { id: contactId },
    data,
  });

  revalidatePath("/");
  revalidatePath(`/contacts/${contactId}`);
  redirect(`/contacts/${contactId}`);
}

export async function deleteContact(contactId: string) {
  await prisma.contact.delete({
    where: { id: contactId },
  });

  revalidatePath("/");
  redirect("/");
}

export async function logInteractionAction(
  contactId: string,
  formData: FormData
) {
  const summary = String(formData.get("summary") ?? "").trim();
  const dateRaw = String(formData.get("date") ?? "");

  if (!summary) {
    throw new Error("Summary is required");
  }

  const date = dateRaw ? parseDateInput(dateRaw) : new Date();

  await logInteractionShared({ contactId, date, summary });

  revalidatePath(`/contacts/${contactId}`);
  revalidatePath("/");
}
