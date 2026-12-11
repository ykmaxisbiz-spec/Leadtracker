import Link from "next/link";
import { LeadCard } from "@/components/lead-card";
import { inputClass } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { STAGES, STAGE_LABEL, type Lead, type Stage } from "@/lib/types";

export default async function AllLeadsPage({ searchParams }: PageProps<"/leads">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const stage = typeof sp.stage === "string" && STAGES.includes(sp.stage as Stage) ? (sp.stage as Stage) : "";

  const supabase = await createClient();
  let query = supabase.from("leads").select("*").order("name");
  if (stage) query = query.eq("stage", stage);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`name.ilike.%${safe}%,company.ilike.%${safe}%,phone.ilike.%${safe}%`);
  }
  const { data } = await query;
  const leads = (data ?? []) as Lead[];

  const chip = (value: string, label: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (value) params.set("stage", value);
    const on = stage === value;
    return (
      <Link
        key={label}
        href={`/leads?${params}`}
        className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium ${
          on ? "bg-blue-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">All leads</h1>
      <form className="mb-3">
        {stage && <input type="hidden" name="stage" value={stage} />}
        <input name="q" defaultValue={q} placeholder="Search name, business or phone" className={inputClass} />
      </form>
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {chip("", "All")}
        {STAGES.map((s) => chip(s, STAGE_LABEL[s]))}
      </div>
      <p className="mb-2 text-sm text-slate-500">{leads.length} leads</p>
      <div className="space-y-2">
        {leads.map((l) => (
          <LeadCard key={l.id} lead={l} />
        ))}
        {leads.length === 0 && <p className="py-8 text-center text-slate-500">No leads found.</p>}
      </div>
    </div>
  );
}
