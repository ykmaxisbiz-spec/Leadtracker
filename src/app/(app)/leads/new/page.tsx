import { LeadForm } from "@/components/lead-form";
import { PageTitle } from "@/components/ui";
import { addDays, today } from "@/lib/dates";

export default function NewLeadPage() {
  return (
    <div>
      <PageTitle>Add lead</PageTitle>
      <LeadForm defaultDate={addDays(today(), 1)} />
    </div>
  );
}
