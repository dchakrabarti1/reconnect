"use client";

import { useState } from "react";
import { DraftMessageButton } from "@/components/DraftMessageButton";
import { LogInteractionForm } from "@/components/LogInteractionForm";

type ContactActionsProps = {
  contactId: string;
};

export function ContactActions({ contactId }: ContactActionsProps) {
  const [logOpen, setLogOpen] = useState(false);
  const [prefillSummary, setPrefillSummary] = useState("");

  function handleSaveAsInteraction(draft: string) {
    setPrefillSummary(draft);
    setLogOpen(true);
  }

  function handleLogOpenChange(open: boolean) {
    setLogOpen(open);
    if (!open) {
      setPrefillSummary("");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <LogInteractionForm
          contactId={contactId}
          open={logOpen}
          onOpenChange={handleLogOpenChange}
          initialSummary={prefillSummary}
        />
      </div>
      <DraftMessageButton
        contactId={contactId}
        onSaveAsInteraction={handleSaveAsInteraction}
      />
    </div>
  );
}
