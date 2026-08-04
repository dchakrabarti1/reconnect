import Link from "next/link";
import { createContact } from "@/app/actions/contacts";
import { ContactForm } from "@/components/ContactForm";

export default function NewContactPage() {
  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <Link
        href="/"
        className="mb-6 inline-block text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        ← Back
      </Link>

      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        Add contact
      </h1>

      <ContactForm action={createContact} submitLabel="Save contact" />
    </main>
  );
}
