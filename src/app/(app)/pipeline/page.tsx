import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { STAGES, STAGE_COLOR, STAGE_LABEL, type Stage } from "@/lib/types";

const BAR: Record<Stage, string> = {
  new: "bg-sky-500",
  contacted: "bg-amber-500",
  demo: "bg-violet-500",
  quoted: "bg-orange-500",
  won: "bg-green-600",
  lost: "bg-gray-400",
};

export default async function PipelinePage() {
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("stage");
  const counts = Object.fromEntries(STAGES.map((s) => [s, 0])) as Record<Stage, number>;
  for (const row of data ?? []) counts[row.stage as Stage]++;
  const total = (data ?? []).length;
  const max = Math.max(1, ...Object.values(counts));
  const open = counts.new + counts.contacted + counts.demo + counts.quoted;

  return (
    <div>
      <h1 className="text-2xl font-bold">Pipeline</h1>
      <p className="mb-5 text-slate-500">
        {total} leads in total · {open} still open · {counts.won} won
      </p>

      <div className="space-y-2">
        {STAGES.map((s) => (
          <Link
            key={s}
            href={`/leads?stage=${s}`}
            className="block rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 active:bg-slate-50"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${STAGE_COLOR[s]}`}>
                {STAGE_LABEL[s]}
              </span>
              <span className="text-2xl font-bold tabular-nums">{counts[s]}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${BAR[s]}`} style={{ width: `${(counts[s] / max) * 100}%` }} />
            </div>
          </Link>
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-slate-500">Tap a stage to see those leads.</p>
    </div>
  );
}
