import Link from "next/link";
import type { ReactNode } from "react";
import { STAGE_COLOR, STAGE_LABEL, type Stage } from "@/lib/types";

export const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200";

export const bigButton =
  "flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3.5 font-semibold text-white active:bg-blue-800 disabled:opacity-60";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STAGE_COLOR[stage]}`}>
      {STAGE_LABEL[stage]}
    </span>
  );
}

export function PageTitle({ children, back }: { children: ReactNode; back?: string }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      {back && (
        <Link href={back} className="-ml-2 rounded-lg px-2 py-1 text-2xl text-slate-500" aria-label="Back">
          ←
        </Link>
      )}
      <h1 className="text-2xl font-bold">{children}</h1>
    </div>
  );
}

export function ErrorText({ text }: { text?: string }) {
  if (!text) return null;
  return <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{text}</p>;
}

export function phoneLinks(phone: string | null) {
  if (!phone) return null;
  let digits = phone.replace(/[^\d]/g, "");
  // Malaysian numbers like 012-345 6789 need the country code (60) for WhatsApp
  if (digits.startsWith("0")) digits = "6" + digits;
  return { tel: `tel:${phone.replace(/\s/g, "")}`, wa: `https://wa.me/${digits}` };
}
