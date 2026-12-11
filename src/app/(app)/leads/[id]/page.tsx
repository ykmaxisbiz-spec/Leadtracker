import Link from "next/link";
import { notFound } from "next/navigation";
import { setStage } from "@/app/actions";
import { FollowUpForm } from "@/components/follow-up-form";
import { PageTitle, StageBadge, phoneLinks } from "@/components/ui";
import { niceDate, niceDateTime, today, whenText } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { STAGES, STAGE_LABEL, isOpen, type Lead, type Note } from "@/lib/types";

export default async function LeadPage({ params }: PageProps<"/leads/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const [{ data: leadData }, { data: notesData }] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).maybeSingle(),
    supabase.from("notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
  ]);
  if (!leadData) notFound();
  const lead = leadData as Lead;
  const notes = (notesData ?? []) as Note[];
  const links = phoneLinks(lead.phone);
  const late = lead.next_follow_up !== null && lead.next_follow_up < today();
  const open = isOpen(lead.stage);

  return (
    <div className="space-y-5">
      <div>
        <PageTitle back="/">{lead.name}</PageTitle>
        <div className="-mt-2 flex flex-wrap items-center gap-2 text-slate-600">
          <StageBadge stage={lead.stage} />
          {lead.company && <span>{lead.company}</span>}
          {lead.source && <span className="text-slate-400">· from {lead.source}</span>}
        </div>
        {lead.next_follow_up && (
          <p className={`mt-2 font-medium ${late ? "text-red-600" : "text-slate-700"}`}>
            Next follow-up: {niceDate(lead.next_follow_up)} ({whenText(lead.next_follow_up)})
          </p>
        )}
      </div>

      {links ? (
        <div className="grid grid-cols-2 gap-2">
          <a href={links.tel} className="rounded-xl bg-green-600 py-3.5 text-center font-semibold text-white">
            📞 Call
          </a>
          <a
            href={links.wa}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-emerald-500 py-3.5 text-center font-semibold text-white"
          >
            💬 WhatsApp
          </a>
          <p className="col-span-2 text-center text-sm text-slate-500">{lead.phone}</p>
        </div>
      ) : (
        <p className="text-sm text-slate-500">No phone number yet.</p>
      )}

      {open && <FollowUpForm leadId={lead.id} />}

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Change stage</p>
        <div className="grid grid-cols-3 gap-2">
          {STAGES.map((s) => (
            <form key={s} action={setStage}>
              <input type="hidden" name="lead_id" value={lead.id} />
              <input type="hidden" name="stage" value={s} />
              <button
                className={`w-full rounded-xl px-1 py-2.5 text-[13px] font-semibold leading-tight ${
                  lead.stage === s ? "bg-blue-700 text-white" : "bg-white text-slate-700 ring-1 ring-slate-300"
                }`}
              >
                {STAGE_LABEL[s]}
              </button>
            </form>
          ))}
        </div>
        {!open && (
          <p className="mt-2 text-sm text-slate-500">
            This lead is closed. Tap another stage to follow up again.
          </p>
        )}
      </div>

      <div>
        <h2 className="mb-2 text-lg font-bold">Notes</h2>
        {notes.length === 0 ? (
          <p className="text-sm text-slate-500">No notes yet.</p>
        ) : (
          <ul className="space-y-2">
            {notes.map((n) => (
              <li key={n.id} className="rounded-xl bg-white p-3 ring-1 ring-slate-200">
                <p className="whitespace-pre-wrap">{n.body}</p>
                <p className="mt-1 text-xs text-slate-400">{niceDateTime(n.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Link href={`/leads/${lead.id}/edit`} className="block text-center font-medium text-blue-700 underline">
        Edit details
      </Link>
    </div>
  );
}
