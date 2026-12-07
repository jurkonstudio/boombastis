// Edge Function "downloader" for Boombastis (Instagram, X/Twitter, YouTube).
//   POST /functions/v1/downloader   {url, platform}  -> {ok, platform, title, author, thumb, items:[{type,label,ext,href}]}
//   GET  /functions/v1/downloader?dl=<signed token>  -> streams the file with "Content-Disposition: attachment"
//   GET  /functions/v1/downloader                    -> {twitter, instagram, youtube} availability flags (the pages use it to show "coming soon")
// Deploy with verify_jwt = false (the site calls it with a publishable key, which is not a JWT). Abuse control is done here:
// per-visitor rate limit stored in public.bb_dl_log, signed short-lived download links, host allowlist.
//
// Secrets (Supabase Dashboard -> Edge Functions -> Secrets), all optional:
//   COBALT_API_URL  base URL of a cobalt API instance, e.g. https://cobalt.example.com/   (needed for YouTube; Instagram works better with it)
//   COBALT_API_KEY  API key if your instance requires one
//   SITE_ORIGIN     defaults to https://boombastis.gowithdme.com
//   DL_SIGN_KEY     HMAC key for download links; defaults to the service role key
// Instagram also works without Cobalt (keyless strategies in instagram.ts), but is best effort: Instagram may block this server.
import { DlError, hostAllowed, parseUrl, resolve, safeName, signToken, verifyToken } from "./core.ts";
import type { Platform } from "./core.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const SIGN_KEY = Deno.env.get("DL_SIGN_KEY") || SB_KEY;
const ORIGIN = (Deno.env.get("SITE_ORIGIN") || "https://boombastis.gowithdme.com").replace(/\/+$/, "");
const COBALT_URL = (Deno.env.get("COBALT_API_URL") || "").trim();
const COBALT_KEY = Deno.env.get("COBALT_API_KEY") || "";
const COBALT_HOST = (() => {
  try {
    return COBALT_URL ? new URL(COBALT_URL).hostname : "";
  } catch {
    return "";
  }
})();
const env = { cobaltUrl: COBALT_URL && COBALT_URL.startsWith("https://") ? COBALT_URL : "", cobaltKey: COBALT_KEY };
const ME = `${SB_URL}/functions/v1/downloader`;
const PLATFORMS = ["instagram", "twitter", "youtube"];
const LIMIT_PER_10MIN = 15;
const GLOBAL_PER_10MIN = 600;
const MAX_BYTES = 250 * 1024 * 1024;

function cors(req: Request): Record<string, string> {
  const o = req.headers.get("origin") || "";
  const ok = o === ORIGIN || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  return { "Access-Control-Allow-Origin": ok ? o : ORIGIN, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, apikey, authorization, x-client-info", Vary: "Origin", "Access-Control-Max-Age": "86400" };
}
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

// ---- Supabase REST helpers (service role; table is invisible to the public API)
const rest = (path: string, init: RequestInit = {}) => fetch(`${SB_URL}/rest/v1/${path}`, { ...init, headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", ...(init.headers || {}) } });
async function countSince(filter: string, minutes: number): Promise<number> {
  try {
    const since = new Date(Date.now() - minutes * 60_000).toISOString();
    const r = await rest(`bb_dl_log?select=id&created_at=gte.${encodeURIComponent(since)}${filter}`, { method: "HEAD", headers: { Prefer: "count=exact", Range: "0-0" } });
    const m = (r.headers.get("content-range") || "").match(/\/(\d+)$/);
    return m ? +m[1] : 0;
  } catch {
    return 0; // never block users because logging is down
  }
}
async function log(platform: string, ok: boolean, err: string | null, ipHash: string, country: string | null) {
  try {
    await rest("bb_dl_log", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ platform, ok, err, ip_hash: ipHash, country }) });
    if (Math.random() < 0.02) await rest("rpc/bb_dl_purge", { method: "POST", body: "{}" });
  } catch { /* ignore */ }
}
async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

// ---- download proxy
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const UP_HEADERS = (u: string): Record<string, string> => (/instagram|fbcdn/.test(new URL(u).hostname) ? { "User-Agent": BROWSER_UA, Referer: "https://www.instagram.com/" } : { "User-Agent": BROWSER_UA });
async function proxy(req: Request, token: string): Promise<Response> {
  const t = await verifyToken(SIGN_KEY, token);
  if (!t || !hostAllowed(t.u, COBALT_HOST)) return json(req, { ok: false, error: "bad_link" }, 403);
  let up: Response;
  try {
    up = await fetch(t.u, { redirect: "manual", headers: UP_HEADERS(t.u), signal: AbortSignal.timeout(140000) });
  } catch {
    return json(req, { ok: false, error: "upstream" }, 502);
  }
  if (!up.ok || !up.body) return json(req, { ok: false, error: "upstream" }, 502);
  const type = (up.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!/^(video|image|audio)\//.test(type) && type !== "application/octet-stream") return json(req, { ok: false, error: "bad_type" }, 415);
  const len = +(up.headers.get("content-length") || 0);
  if (len > MAX_BYTES) return json(req, { ok: false, error: "too_large" }, 413);
  const h: Record<string, string> = { ...cors(req), "Content-Type": type, "Content-Disposition": `attachment; filename="${safeName(t.n)}"`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (len) h["Content-Length"] = String(len);
  return new Response(up.body, { status: 200, headers: h });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const dl = url.searchParams.get("dl");
    if (dl) return proxy(req, dl);
    return json(req, { ok: true, service: "boombastis-downloader", twitter: true, instagram: true, youtube: !!env.cobaltUrl });
  }
  if (req.method !== "POST") return json(req, { ok: false, error: "method" }, 405);

  let body: { url?: string; platform?: string } = {};
  try {
    const txt = await req.text();
    if (txt.length > 2000) return json(req, { ok: false, error: "bad_url" }, 400);
    body = JSON.parse(txt);
  } catch {
    return json(req, { ok: false, error: "bad_url" }, 400);
  }
  const want = String(body.platform || "");
  if (!PLATFORMS.includes(want)) return json(req, { ok: false, error: "bad_platform" }, 400);
  const parsed = parseUrl(String(body.url || ""));
  if (!parsed) return json(req, { ok: false, error: "bad_url" }, 400);
  if (parsed.platform !== want) return json(req, { ok: false, error: "wrong_platform", detected: parsed.platform }, 400);

  const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const ipHash = await sha(SIGN_KEY + "|" + ip);
  const c = (req.headers.get("cf-ipcountry") || "").toUpperCase();
  const country = /^[A-Z0-9]{2}$/.test(c) && c !== "XX" ? c : null;

  if ((await countSince(`&ip_hash=eq.${ipHash}`, 10)) >= LIMIT_PER_10MIN || (await countSince("", 10)) >= GLOBAL_PER_10MIN) {
    return json(req, { ok: false, error: "rate_limited" }, 429);
  }

  try {
    const r = await resolve(parsed, env, fetch);
    const items = await Promise.all(
      r.items.map(async (it, i) => {
        const name = safeName(`boombastis-${r.platform}-${parsed.id}-${i + 1}.${it.ext}`);
        const href = it.proxy ? `${ME}?dl=${await signToken(SIGN_KEY, it.url, name)}` : it.url;
        return { type: it.type, label: it.label, ext: it.ext, href, direct: !it.proxy };
      }),
    );
    await log(parsed.platform as Platform, true, r.via ? "via:" + r.via : null, ipHash, country);
    return json(req, { ok: true, platform: r.platform, title: r.title, author: r.author, thumb: r.thumb, items });
  } catch (e) {
    const code = e instanceof DlError ? e.code : "upstream";
    const status = e instanceof DlError ? e.status : 502;
    const detail = e instanceof DlError && e.detail ? ":" + e.detail : "";
    await log(parsed.platform, false, (code + detail).slice(0, 60), ipHash, country);
    return json(req, { ok: false, error: code }, status);
  }
});
