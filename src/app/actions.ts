"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { STAGES, type Stage } from "@/lib/types";
import { addDays, today } from "@/lib/dates";

export type FormState = { error?: string; values?: Record<string, string> } | undefined;

/** Keep what the person typed, so a mistake does not wipe the form. */
function kept(form: FormData) {
  const values: Record<string, string> = {};
  form.forEach((v, k) => {
    if (typeof v === "string" && k !== "password" && !k.startsWith("$")) values[k] = v;
  });
  return values;
}

function text(form: FormData, key: string) {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function logIn(_prev: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: text(form, "email"),
    password: text(form, "password"),
  });
  if (error) {
    const wrongLogin = error.status === 400 || error.code === "invalid_credentials";
    if (!wrongLogin) console.error("Login failed:", error.status, error.code, error.message);
    return {
      error: wrongLogin
        ? "Email or password is wrong. Please try again."
        : "Can't reach the database right now. Please tell your manager (check the Supabase settings in Vercel).",
      values: kept(form),
    };
  }
  redirect("/");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

function leadFields(form: FormData) {
  const stage = text(form, "stage") as Stage;
  return {
    name: text(form, "name"),
    phone: text(form, "phone") || null,
    company: text(form, "company") || null,
    source: text(form, "source") || null,
    stage: STAGES.includes(stage) ? stage : "new",
    next_follow_up: text(form, "next_follow_up") || null,
  };
}

export async function saveLead(_prev: FormState, form: FormData): Promise<FormState> {
  const fields = leadFields(form);
  if (!fields.name) return { error: "Please type the lead's name.", values: kept(form) };

  const supabase = await createClient();
  const id = text(form, "id");

  if (id) {
    const { error } = await supabase.from("leads").update(fields).eq("id", id);
    if (error) return { error: "Could not save. Please try again.", values: kept(form) };
    revalidatePath("/", "layout");
    redirect(`/leads/${id}`);
  }

  const { data, error } = await supabase.from("leads").insert(fields).select("id").single();
  if (error || !data) return { error: "Could not save. Please try again.", values: kept(form) };
  revalidatePath("/", "layout");
  redirect(`/leads/${data.id}`);
}

/** "I followed up": save a note and set the next date. */
export async function logFollowUp(_prev: FormState, form: FormData): Promise<FormState> {
  const leadId = text(form, "lead_id");
  const note = text(form, "note");
  const pick = text(form, "next");
  const custom = text(form, "custom_date");

  let next: string | null;
  if (pick === "custom") next = custom || null;
  else if (pick === "none") next = null;
  else next = addDays(today(), Number(pick) || 1);

  if (pick === "custom" && !next) return { error: "Please pick a date.", values: kept(form) };

  const supabase = await createClient();
  if (note) {
    const { error } = await supabase.from("notes").insert({ lead_id: leadId, body: note });
    if (error) return { error: "Could not save the note. Please try again.", values: kept(form) };
  }
  const update: { next_follow_up: string | null; stage?: Stage } = { next_follow_up: next };
  // A brand-new lead that we have now spoken to moves to "Contacted".
  const { data: lead } = await supabase.from("leads").select("stage").eq("id", leadId).single();
  if (lead?.stage === "new") update.stage = "contacted";

  const { error } = await supabase.from("leads").update(update).eq("id", leadId);
  if (error) return { error: "Could not save. Please try again.", values: kept(form) };

  revalidatePath("/", "layout");
  redirect("/");
}

export async function setStage(form: FormData) {
  const leadId = text(form, "lead_id");
  const stage = text(form, "stage") as Stage;
  if (!STAGES.includes(stage)) return;

  const supabase = await createClient();
  const update: { stage: Stage; next_follow_up?: null } = { stage };
  if (stage === "won" || stage === "lost") update.next_follow_up = null;
  await supabase.from("leads").update(update).eq("id", leadId);
  revalidatePath("/", "layout");
}

export async function deleteLead(form: FormData) {
  const leadId = text(form, "lead_id");
  const supabase = await createClient();
  await supabase.from("leads").delete().eq("id", leadId);
  revalidatePath("/", "layout");
  redirect("/leads");
}
