// Pindah Supabase: isi URL dan anon key (publishable) proyek BARU ke site.config.json, lalu rebuild.
//   node scripts/set-supabase.mjs https://xxxx.supabase.co sb_publishable_xxx            (leaderboard + analytics, satu proyek)
//   node scripts/set-supabase.mjs https://xxxx.supabase.co sb_publishable_xxx --only-games
//   node scripts/set-supabase.mjs https://xxxx.supabase.co sb_publishable_xxx --only-analytics
// Jangan pernah memakai secret / service_role key di sini. Hanya anon / publishable key.
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const [url, key, flag] = process.argv.slice(2);
if (!url || !key || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)) {
  console.error("Pemakaian: node scripts/set-supabase.mjs https://xxxx.supabase.co <anon-atau-publishable-key> [--only-games|--only-analytics]");
  process.exit(1);
}
if (/service_role|sb_secret_/i.test(key)) { console.error("Itu key rahasia. Pakai anon / publishable key saja."); process.exit(1); }
if (/^eyJ/.test(key)) {
  try {
    const role = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
    if (role && role !== "anon") { console.error(`Key ini berperan "${role}", bukan "anon". Jangan dipublikasikan.`); process.exit(1); }
  } catch { /* bukan JWT, lanjut */ }
}
const f = path.join(ROOT, "site.config.json");
const cfg = JSON.parse(fs.readFileSync(f, "utf8"));
if (flag !== "--only-analytics") cfg.supabase = { url, anonKey: key };
if (flag !== "--only-games") cfg.analytics = { url, anonKey: key };
fs.writeFileSync(f, JSON.stringify(cfg, null, 2) + "\n");
console.log("site.config.json diperbarui:", [flag !== "--only-analytics" && "supabase (leaderboard)", flag !== "--only-games" && "analytics"].filter(Boolean).join(" + "));
console.log("Langkah berikut: node scripts/build.mjs && node tests/check.mjs");
