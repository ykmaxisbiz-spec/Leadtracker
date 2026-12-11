"use client";

import { useActionState } from "react";
import { saveLead } from "@/app/actions";
import { SOURCES, STAGES, STAGE_LABEL, type Lead } from "@/lib/types";
import { ErrorText, Field, inputClass } from "./ui";
import { SubmitButton } from "./submit-button";

export function LeadForm({ lead, defaultDate }: { lead?: Lead; defaultDate: string }) {
  const [state, action] = useActionState(saveLead, undefined);
  const v = state?.values;

  return (
    <form action={action} className="space-y-4" key={JSON.stringify(v ?? {})}>
      {lead && <input type="hidden" name="id" value={lead.id} />}
      <Field label="Name *">
        <input name="name" required defaultValue={v?.name ?? (lead?.name)} className={inputClass} autoComplete="off" />
      </Field>
      <Field label="Phone">
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          placeholder="+60 12 345 6789"
          defaultValue={v?.phone ?? (lead?.phone ?? "")}
          className={inputClass}
        />
      </Field>
      <Field label="Company">
        <input name="company" defaultValue={v?.company ?? (lead?.company ?? "")} className={inputClass} />
      </Field>
      <Field label="Where did this lead come from?">
        <select name="source" defaultValue={v?.source ?? (lead?.source ?? "")} className={inputClass}>
          <option value="">Choose one</option>
          {SOURCES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <Field label="Stage">
        <select name="stage" defaultValue={v?.stage ?? (lead?.stage ?? "new")} className={inputClass}>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {STAGE_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Next follow-up">
        <input
          name="next_follow_up"
          type="date"
          defaultValue={v?.next_follow_up ?? (lead ? lead.next_follow_up ?? "" : defaultDate)}
          className={inputClass}
        />
      </Field>
      <ErrorText text={state?.error} />
      <SubmitButton>Save</SubmitButton>
    </form>
  );
}
