"use client";

import { useState } from "react";
import { deleteLead } from "@/app/actions";

export function DeleteButton({ leadId }: { leadId: string }) {
  const [sure, setSure] = useState(false);
  if (!sure) {
    return (
      <button
        type="button"
        onClick={() => setSure(true)}
        className="w-full rounded-xl px-4 py-3 font-medium text-red-600 ring-1 ring-red-200"
      >
        Delete this lead
      </button>
    );
  }
  return (
    <form action={deleteLead} className="space-y-2">
      <input type="hidden" name="lead_id" value={leadId} />
      <p className="text-center text-sm text-slate-700">This removes the lead and all its notes. Are you sure?</p>
      <div className="flex gap-2">
        <button type="button" onClick={() => setSure(false)} className="flex-1 rounded-xl px-4 py-3 ring-1 ring-slate-300">
          No, keep it
        </button>
        <button className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white">Yes, delete</button>
      </div>
    </form>
  );
}
