import Link from "next/link";
import { LeadCard } from "@/components/lead-card";
import { addDays, today } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { OPEN_STAGES, type Lead } from "@/lib/types";

export default async function TodayPage() {
  const supabase = await createClient();
  const t = today();
  const weekAhead = addDays(t, 7);

  const { data } = await supabase
    .from("leads")
    .select("*")
    .in("stage", OPEN_STAGES)
    .lte("next_follow_up", weekAhead)
    .order("next_follow_up", { ascending: true });

  const leads = (data ?? []) as Lead[];
  const late = leads.filter((l) => l.next_follow_up! < t);
  const due = leads.filter((l) => l.next_follow_up === t);
  const soon = leads.filter((l) => l.next_follow_up! > t);

  return (
    <div>
      <h1 className="text-2xl font-bold">Who to call</h1>
      <p className="mb-5 text-slate-500">
        {late.length + due.length === 0
          ? "You're all done for today. Nice work!"
          : `${late.length + due.length} to call today`}
      </p>

      <Section title="Late" hint="You missed these. Call them first." leads={late} late tone="text-red-600" />
      <Section title="Today" leads={due} tone="text-blue-700" />
      <Section title="Coming up" hint="Next 7 days" leads={soon} tone="text-slate-700" />

      {leads.length === 0 && (
        <div className="rounded-2xl bg-white p-6 text-center ring-1 ring-slate-200">
          <p className="mb-3 text-slate-600">Nothing to follow up this week.</p>
          <Link href="/leads/new" className="font-semibold text-blue-700 underline">
            Add a new lead
          </Link>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  hint,
  leads,
  late,
  tone,
}: {
  title: string;
  hint?: string;
  leads: Lead[];
  late?: boolean;
  tone: string;
}) {
  if (leads.length === 0) return null;
  return (
    <section className="mb-6">
      <h2 className={`text-lg font-bold ${tone}`}>
        {title} <span className="font-normal text-slate-400">({leads.length})</span>
      </h2>
      {hint && <p className="mb-2 text-sm text-slate-500">{hint}</p>}
      <div className="mt-2 space-y-2">
        {leads.map((l) => (
          <LeadCard key={l.id} lead={l} late={late} />
        ))}
      </div>
    </section>
  );
}
