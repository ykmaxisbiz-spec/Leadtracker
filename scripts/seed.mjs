// Loads DUMMY data: 5 test salespeople and ~40 fake leads.
// Run: npm run seed   (reads .env.local; needs SUPABASE_SECRET_KEY and SEED_PASSWORD)
// Safe to run again: it wipes and reloads the test salespeople's leads.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const password = process.env.SEED_PASSWORD;
const tz = process.env.APP_TIMEZONE || "Asia/Kuala_Lumpur";

if (!url || !secret || !password) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY or SEED_PASSWORD in .env.local");
  process.exit(1);
}
if (password.length < 8) {
  console.error("SEED_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

const db = createClient(url, secret, { auth: { persistSession: false } });

const reps = [
  { email: "aina@example.com", name: "Aina Rahman" },
  { email: "ben@example.com", name: "Ben Tan" },
  { email: "chitra@example.com", name: "Chitra Devi" },
  { email: "daniel@example.com", name: "Daniel Wong" },
  { email: "farah@example.com", name: "Farah Ismail" },
];

const first = ["Amir", "Siti", "Kevin", "Mei Ling", "Raj", "Nurul", "Jason", "Priya", "Hafiz", "Grace", "Arun", "Lina", "Wei Jie", "Zara", "Marcus", "Aisyah"];
const last = ["Lim", "Hassan", "Lee", "Kumar", "Ong", "Yusof", "Chong", "Nair", "Abdullah", "Teo"];
const companies = ["Sunrise Bakery", "Green Leaf Cafe", "Kota Motors", "Bright Kids Tuition", "Harbour Logistics", "Pixel Print Shop", "Rimba Furniture", "Fresh Mart", "Bayu Travel", "Cahaya Clinic", null];
const sources = ["Walk-in", "Phone call", "Website", "Friend", "Event", "Facebook"];
const noteText = [
  "Asked for the price list. Sent it on WhatsApp.",
  "Busy today. Call back later.",
  "Interested. Wants a demo next week.",
  "Needs to ask the boss first.",
  "Said the price is a bit high.",
  "Very keen. Ready to sign soon.",
];

// Simple repeatable random numbers, so the data is the same every run
let s = 42;
const rnd = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const today = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date());
const addDays = (n) => {
  const [y, m, d] = today.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

// Mix of late, today, coming up, later, won and lost
const plan = [
  { stage: "talking", day: -3 },
  { stage: "new", day: -1 },
  { stage: "talking", day: 0 },
  { stage: "new", day: 0 },
  { stage: "talking", day: 2 },
  { stage: "talking", day: 5 },
  { stage: "new", day: 12 },
  { stage: pick(["won", "lost"]), day: null },
];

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

let n = 0;
for (const rep of reps) {
  const id = await findOrCreateUser(rep);
  await db.from("leads").delete().eq("owner_id", id);

  for (const p of plan) {
    n++;
    const stage = p.stage === "won" || p.stage === "lost" ? (rnd() < 0.5 ? "won" : "lost") : p.stage;
    const { data: lead, error } = await db
      .from("leads")
      .insert({
        owner_id: id,
        name: `${pick(first)} ${pick(last)}`,
        phone: `+60 12-555 ${String(1000 + n).slice(-4)}`,
        company: pick(companies),
        source: pick(sources),
        stage,
        next_follow_up: p.day === null ? null : addDays(p.day),
      })
      .select("id")
      .single();
    if (error) throw error;

    if (stage !== "new") {
      const count = 1 + Math.floor(rnd() * 2);
      for (let i = 0; i < count; i++) {
        await db.from("notes").insert({
          lead_id: lead.id,
          owner_id: id,
          body: stage === "won" && i === count - 1 ? "Signed! 🎉" : pick(noteText),
          created_at: new Date(Date.now() - (count - i) * 3 * 86_400_000).toISOString(),
        });
      }
    }
  }
  console.log(`✓ ${rep.name} (${rep.email}): ${plan.length} leads`);
}
console.log(`\nDone. ${n} dummy leads loaded. Log in with any email above and your SEED_PASSWORD.`);
