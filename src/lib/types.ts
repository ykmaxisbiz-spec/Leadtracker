export const STAGES = ["new", "talking", "won", "lost"] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_LABEL: Record<Stage, string> = {
  new: "New",
  talking: "Talking",
  won: "Won",
  lost: "Lost",
};

export const STAGE_COLOR: Record<Stage, string> = {
  new: "bg-sky-100 text-sky-800",
  talking: "bg-amber-100 text-amber-800",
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

export const SOURCES = ["Walk-in", "Phone call", "Website", "Friend", "Event", "Facebook", "Other"];
