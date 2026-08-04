import { RelationshipType } from "@prisma/client";

export const RELATIONSHIP_OPTIONS: {
  value: RelationshipType;
  label: string;
}[] = [
  { value: "FAMILY", label: "Family" },
  { value: "FRIEND", label: "Friend" },
  { value: "COLLEAGUE", label: "Colleague" },
  { value: "MENTOR", label: "Mentor" },
  { value: "ACQUAINTANCE", label: "Acquaintance" },
  { value: "OTHER", label: "Other" },
];

export function relationshipLabel(type: RelationshipType | string): string {
  return (
    RELATIONSHIP_OPTIONS.find((option) => option.value === type)?.label ?? type
  );
}
