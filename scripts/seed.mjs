// Loads DUMMY data: 5 test salespeople and the 15 fake leads in supabase/dummy-leads.csv.
// Run: npm run seed   (reads .env.local; needs SUPABASE_SECRET_KEY and SEED_PASSWORD)
// Safe to run again: it wipes and reloads the test salespeople's leads.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const password = process.env.SEED_PASSWORD;

if (!url || !secret || !password) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY or SEED_PASSWORD in .env.local");
  process.exit(1);
}
if (password.length < 8) {
  console.error("SEED_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

const db = createClient(url, secret, { auth: { persistSession: false } });

import { readFileSync } from "node:fs";

// The 5 test salespeople. Their leads come from supabase/dummy-leads.csv
const reps = {
  Aina: "aina@example.com",
  Ben: "ben@example.com",
  Kumar: "kumar@example.com",
  "Mei Ling": "meiling@example.com",
  Farid: "farid@example.com",
};

const STAGE = {
  New: "new",
  Contacted: "contacted",
  "Demo booked": "demo",
  "Quotation sent": "quoted",
  Won: "won",
  Lost: "lost",
};

// Tiny CSV reader (handles "quoted, values")
function parseCsv(text) {
  const rows = [];
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = [];
    let cur = "", q = false;
    for (const ch of line) {
      if (ch === '"') q = !q;
      else if (ch === "," && !q) { cells.push(cur); cur = ""; }
      else cur += ch;
    }
    cells.push(cur);
    rows.push(cells);
  }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const leads = parseCsv(readFileSync(new URL("../supabase/dummy-leads.csv", import.meta.url), "utf8"));

async function findOrCreateUser(rep) {
  const { data, error } = await db.auth.admin.createUser({
    email: rep.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: rep.name },
  });
  if (!error) return data.user.id;

  // Already there: find it and reset the password
  const { data: list } = await db.auth.admin.listUsers({ perPage: 1000 });
  const user = list.users.find((u) => u.email === rep.email);
  if (!user) throw error;
  await db.auth.admin.updateUserById(user.id, { password, user_metadata: { full_name: rep.name } });
  await db.from("profiles").upsert({ id: user.id, full_name: rep.name });
  return user.id;
}

for (const [name, email] of Object.entries(reps)) {
  const id = await findOrCreateUser({ name, email });
  await db.from("leads").delete().eq("owner_id", id);

  const mine = leads.filter((l) => l.Owner === name);
  for (const l of mine) {
    const { data: lead, error } = await db
      .from("leads")
      .insert({
        owner_id: id,
        name: l.Name,
        company: l.Business || null,
        phone: l.Phone || null,
        source: l.Source || null,
        stage: STAGE[l.Stage] ?? "new",
        next_follow_up: l["Next follow-up"] || null,
      })
      .select("id")
      .single();
    if (error) throw error;
    if (l.Notes) await db.from("notes").insert({ lead_id: lead.id, owner_id: id, body: l.Notes });
  }
  console.log(`✓ ${name} (${email}): ${mine.length} leads`);
}
console.log(`\nDone. ${leads.length} dummy leads loaded. Log in with any email above and your SEED_PASSWORD.`);
