"use client";

import { useFormStatus } from "react-dom";
import { bigButton } from "./ui";

export function SubmitButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className ?? bigButton}>
      {pending ? "Saving…" : children}
    </button>
  );
}
