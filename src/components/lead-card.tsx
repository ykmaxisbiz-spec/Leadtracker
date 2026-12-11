import Link from "next/link";
import { whenText } from "@/lib/dates";
import type { Lead } from "@/lib/types";
import { StageBadge, phoneLinks } from "./ui";

export function LeadCard({ lead, late }: { lead: Lead; late?: boolean }) {
  const links = phoneLinks(lead.phone);
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
      <Link href={`/leads/${lead.id}`} className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold">{lead.name}</span>
          <StageBadge stage={lead.stage} />
        </div>
        <div className="truncate text-sm text-slate-500">{lead.company || "No business name"}</div>
        {lead.next_follow_up && (
          <div className={`text-sm font-medium ${late ? "text-red-600" : "text-slate-600"}`}>
            {whenText(lead.next_follow_up)}
          </div>
        )}
      </Link>
      {links && (
        <a
          href={links.tel}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-600 text-xl text-white"
          aria-label={`Call ${lead.name}`}
        >
          📞
        </a>
      )}
    </div>
  );
}
