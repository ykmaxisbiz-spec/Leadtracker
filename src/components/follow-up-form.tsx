"use client";

import { useActionState, useState } from "react";
import { logFollowUp } from "@/app/actions";
import { ErrorText, inputClass } from "./ui";
import { SubmitButton } from "./submit-button";

const CHOICES = [
  { value: "1", label: "Tomorrow" },
  { value: "3", label: "In 3 days" },
  { value: "7", label: "Next week" },
  { value: "14", label: "In 2 weeks" },
  { value: "custom", label: "Pick a date" },
];

export function FollowUpForm({ leadId }: { leadId: string }) {
  const [state, action] = useActionState(logFollowUp, undefined);
  const [next, setNext] = useState("3");

  return (
    <form action={action} key={JSON.stringify(state?.values ?? {})} className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
      <h2 className="text-lg font-bold">I followed up</h2>
      <input type="hidden" name="lead_id" value={leadId} />
      <textarea
        name="note"
        defaultValue={state?.values?.note}
        rows={3}
        placeholder="What did you talk about? (optional)"
        className={inputClass}
      />
      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Next follow-up</p>
        <div className="flex flex-wrap gap-2">
          {CHOICES.map((c) => (
            <label
              key={c.value}
              className={`cursor-pointer rounded-full px-3.5 py-2 text-sm font-medium ${
                next === c.value ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              <input
                type="radio"
                name="next"
                value={c.value}
                checked={next === c.value}
                onChange={() => setNext(c.value)}
                className="sr-only"
              />
              {c.label}
            </label>
          ))}
        </div>
        {next === "custom" && <input type="date" name="custom_date" defaultValue={state?.values?.custom_date} className={`${inputClass} mt-2`} />}
      </div>
      <ErrorText text={state?.error} />
      <SubmitButton>Save</SubmitButton>
    </form>
  );
}
