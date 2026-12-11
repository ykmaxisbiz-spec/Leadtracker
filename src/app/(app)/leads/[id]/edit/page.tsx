import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/delete-button";
import { LeadForm } from "@/components/lead-form";
import { PageTitle } from "@/components/ui";
import { today } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { Lead } from "@/lib/types";

export default async function EditLeadPage({ params }: PageProps<"/leads/[id]/edit">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const lead = data as Lead;

  return (
    <div>
      <PageTitle back={`/leads/${id}`}>Edit lead</PageTitle>
      <LeadForm lead={lead} defaultDate={today()} />
      <div className="mt-10 border-t border-slate-200 pt-6">
        <DeleteButton leadId={id} />
      </div>
    </div>
  );
}
