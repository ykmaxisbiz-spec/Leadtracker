export const STAGES = ["new", "contacted", "demo", "quoted", "won", "lost"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  new: "New",
  contacted: "Contacted",
  demo: "Demo booked",
  quoted: "Quotation sent",
  won: "Won",
  lost: "Lost",
};

/** Stages that still need follow-up. */
export const OPEN_STAGES: Stage[] = ["new", "contacted", "demo", "quoted"];
export const isOpen = (s: Stage) => OPEN_STAGES.includes(s);

export const STAGE_COLOR: Record<Stage, string> = {
  new: "bg-sky-100 text-sky-800",
  contacted: "bg-amber-100 text-amber-800",
  demo: "bg-violet-100 text-violet-800",
  quoted: "bg-orange-100 text-orange-800",
  won: "bg-green-100 text-green-800",
  lost: "bg-gray-200 text-gray-700",
};

export type Lead = {
  id: string;
  owner_id: string;
  name: string;
  phone: string | null;
  company: string | null;
  source: string | null;
  stage: Stage;
  next_follow_up: string | null;
  created_at: string;
};

export type Note = {
  id: string;
  lead_id: string;
  body: string;
  created_at: string;
};

export const SOURCES = ["Facebook ad", "Walk-in", "Referral", "Website", "Roadshow", "Other"];
