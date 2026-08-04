import { NextResponse } from "next/server";
import { draftMessage } from "@/lib/draftMessage";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const result = await draftMessage(id);

  if (!result.ok) {
    const status = result.error === "Contact not found." ? 404 : 502;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json({ drafts: result.drafts });
}
