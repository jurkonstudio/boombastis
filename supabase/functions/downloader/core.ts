// Boombastis downloader: pure logic (no Deno APIs), so it can be tested with Node and a mocked fetch.
// index.ts wires this to HTTP, rate limiting and the Supabase log table.
import { igFallback } from "./instagram.ts";

export type Platform = "instagram" | "twitter" | "youtube";
export type Item = {
  type: "video" | "image" | "audio";
  label: string; // shown on the button, e.g. "720p MP4"
  ext: string; // mp4, jpg, mp3 ...
  url: string; // upstream URL
  proxy: boolean; // true: download through our signed proxy (forces "save as"); false: link directly
};
export type Result = { platform: Platform; title: string; author: string; thumb: string; items: Item[]; via?: string };
export type Parsed = { platform: Platform; id: string; user?: string };
export type Env = { cobaltUrl?: string; cobaltKey?: string };
type F = typeof fetch;

export class DlError extends Error {
  code: string;
  status: number;
  detail: string; // short diagnostic written to the log table only, never sent to visitors
  constructor(code: string, status = 400, detail = "") {
    super(code);
    this.code = code;
    this.status = status;
    this.detail = detail;
  }
}

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

// ---------------------------------------------------------------- URL parsing
export function parseUrl(raw: string): Parsed | null {
  let u: URL;
  try {
    u = new URL(String(raw).trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const h = u.hostname.toLowerCase().replace(/^(www|m|mobile)\./, "");
  const p = u.pathname.replace(/\/+$/, "");
  if (["twitter.com", "x.com", "fxtwitter.com", "vxtwitter.com", "fixupx.com"].includes(h)) {
    const m = p.match(/^\/([A-Za-z0-9_]{1,15})\/status(?:es)?\/(\d{5,25})(?:\/|$)/) || p.match(/^\/(i)\/(?:web\/)?status\/(\d{5,25})(?:\/|$)/);
    return m ? { platform: "twitter", id: m[2], user: m[1] } : null;
  }
  if (h === "instagram.com" || h === "instagr.am") {
    const m = p.match(/^(?:\/[A-Za-z0-9._]{1,30})?\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]{5,20})(?:\/|$)/);
    return m ? { platform: "instagram", id: m[1] } : null;
  }
  if (h === "youtu.be") {
    const m = p.match(/^\/([A-Za-z0-9_-]{11})$/);
    return m ? { platform: "youtube", id: m[1] } : null;
  }
  if (h === "youtube.com" || h === "music.youtube.com" || h === "youtube-nocookie.com") {
    let id = "";
    if (p === "/watch") id = u.searchParams.get("v") || "";
    else {
      const m = p.match(/^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})$/);
      if (m) id = m[1];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? { platform: "youtube", id } : null;
  }
  return null;
}

// ---------------------------------------------------------------- Twitter / X (fxtwitter public API)
type FxVariant = { content_type?: string; url?: string; bitrate?: number };
type FxMedia = { type?: string; url?: string; thumbnail_url?: string; width?: number; height?: number; variants?: FxVariant[] };

function heightFromUrl(u: string): number {
  const m = u.match(/\/(\d{2,4})x(\d{2,4})\//);
  return m ? Math.min(+m[1], +m[2]) : 0;
}

const BOT = { "User-Agent": "BoombastisBot/1.0 (+https://boombastis.gowithdme.com)", Accept: "application/json" };
const tmo = () => AbortSignal.timeout(10000);

async function fromFx(p: Parsed, f: F): Promise<Result> {
  const r = await f(`https://api.fxtwitter.com/${p.user || "i"}/status/${p.id}`, { headers: BOT, signal: tmo() });
  if (r.status === 404) throw new DlError("not_found", 404);
  if (!r.ok) throw new DlError("upstream", 502);
  let j: any;
  try {
    j = await r.json();
  } catch {
    throw new DlError("upstream", 502);
  }
  const t = j && j.tweet;
  if (!t) throw new DlError("not_found", 404);
  const all: FxMedia[] = (t.media && (t.media.all || [...(t.media.photos || []), ...(t.media.videos || [])])) || [];
  const items: Item[] = [];
  let thumb = t.author && t.author.avatar_url ? String(t.author.avatar_url) : "";
  let n = 0;
  for (const m of all) {
    if (!m || !m.url) continue;
    n++;
    if (m.type === "photo") {
      const base = String(m.url).split("?")[0];
      const ext = (base.match(/\.(jpe?g|png|webp)$/i) || [, "jpg"])[1]!.toLowerCase().replace("jpeg", "jpg");
      items.push({ type: "image", label: `Photo ${n}${m.width && m.height ? ` (${m.width}×${m.height})` : ""}`, ext, url: base + "?name=orig", proxy: true });
      if (!thumb || thumb.includes("profile_images")) thumb = base + "?name=small";
    } else {
      if (m.thumbnail_url && (!thumb || thumb.includes("profile_images"))) thumb = String(m.thumbnail_url);
      const vs = (m.variants || []).filter((v) => v && v.url && (v.content_type || "").startsWith("video/mp4")).sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
      const gif = m.type === "gif";
      if (vs.length) {
        const seen = new Set<number>();
        for (const v of vs) {
          const hgt = heightFromUrl(v.url!) || 0;
          if (hgt && seen.has(hgt)) continue;
          seen.add(hgt);
          items.push({ type: "video", label: `${gif ? "GIF" : "Video"} ${n}${hgt ? ` · ${hgt}p` : ""} MP4`, ext: "mp4", url: v.url!, proxy: true });
        }
      } else {
        const hgt = m.height ? Math.min(m.height, m.width || m.height) : 0;
        items.push({ type: "video", label: `${gif ? "GIF" : "Video"} ${n}${hgt ? ` · ${hgt}p` : ""} MP4`, ext: "mp4", url: String(m.url), proxy: true });
      }
    }
  }
  if (!items.length) throw new DlError("no_media", 404);
  return {
    platform: "twitter",
    title: String(t.text || "").replace(/\s+/g, " ").trim().slice(0, 200),
    author: t.author ? `${t.author.name || ""} (@${t.author.screen_name || p.user || ""})`.trim() : "",
    thumb,
    items: items.slice(0, 12),
  };
}

// Second source (vxtwitter) used when fxtwitter fails or has no media for the post.
async function fromVx(p: Parsed, f: F): Promise<Result> {
  const r = await f(`https://api.vxtwitter.com/${p.user || "i"}/status/${p.id}`, { headers: BOT, signal: tmo() });
  if (r.status === 404) throw new DlError("not_found", 404);
  if (!r.ok) throw new DlError("upstream", 502);
  let j: any;
  try {
    j = await r.json();
  } catch {
    throw new DlError("upstream", 502);
  }
  const all: any[] = (j && Array.isArray(j.media_extended) && j.media_extended) || [];
  const items: Item[] = [];
  let thumb = "";
  let n = 0;
  for (const m of all) {
    if (!m || typeof m.url !== "string" || !m.url.startsWith("https://")) continue;
    n++;
    if (m.type === "image") {
      const base = m.url.split("?")[0];
      const ext = (base.match(/\.(jpe?g|png|webp)$/i) || [, "jpg"])[1]!.toLowerCase().replace("jpeg", "jpg");
      items.push({ type: "image", label: `Photo ${n}`, ext, url: base + "?name=orig", proxy: true });
      thumb = thumb || base + "?name=small";
    } else {
      const hgt = heightFromUrl(m.url) || (m.size && m.size.height ? Math.min(m.size.height, m.size.width || m.size.height) : 0);
      items.push({ type: "video", label: `${m.type === "gif" ? "GIF" : "Video"} ${n}${hgt ? ` · ${hgt}p` : ""} MP4`, ext: "mp4", url: m.url, proxy: true });
      if (typeof m.thumbnail_url === "string" && m.thumbnail_url.startsWith("https://")) thumb = thumb || m.thumbnail_url;
    }
  }
  if (!items.length) throw new DlError("no_media", 404);
  return {
    platform: "twitter",
    title: String(j.text || "").replace(/\s+/g, " ").trim().slice(0, 200),
    author: j.user_name ? `${j.user_name} (@${j.user_screen_name || p.user || ""})` : "",
    thumb,
    items: items.slice(0, 12),
  };
}

export async function resolveTwitter(p: Parsed, f: F): Promise<Result> {
  let e1: unknown;
  try {
    return await fromFx(p, f);
  } catch (e) {
    e1 = e;
  }
  try {
    return await fromVx(p, f);
  } catch (e2) {
    // Prefer the "post has no media / not found" answer; otherwise report the upstream problem.
    const a = e1 instanceof DlError ? e1 : null, b = e2 instanceof DlError ? e2 : null;
    throw a && a.status === 404 ? a : b && b.status === 404 ? b : new DlError("upstream", 502);
  }
}

// ---------------------------------------------------------------- Cobalt-compatible API (Instagram + YouTube)
// Set the secrets COBALT_API_URL (and COBALT_API_KEY if your instance needs one). Self-hosting cobalt is the reliable way.
type Cobalt = { status: "ok"; url: string; filename?: string } | { status: "picker"; picker: { type: string; url: string; thumb?: string }[] } | { status: "err"; code: string };

async function cobalt(env: Env, f: F, body: Record<string, unknown>): Promise<Cobalt> {
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "BoombastisBot/1.0" };
  if (env.cobaltKey) headers.Authorization = `Api-Key ${env.cobaltKey}`;
  let r: Response;
  try {
    r = await f(env.cobaltUrl!, { method: "POST", headers, body: JSON.stringify(body) });
  } catch {
    return { status: "err", code: "upstream" };
  }
  let j: any = null;
  try {
    j = await r.json();
  } catch { /* handled below */ }
  if (!j) return { status: "err", code: "upstream" };
  if ((j.status === "tunnel" || j.status === "redirect") && typeof j.url === "string" && j.url.startsWith("https://")) return { status: "ok", url: j.url, filename: j.filename };
  if (j.status === "picker" && Array.isArray(j.picker)) return { status: "picker", picker: j.picker.filter((x: any) => x && typeof x.url === "string" && x.url.startsWith("https://")) };
  const code = String(j.error && j.error.code ? j.error.code : j.status || "upstream");
  return { status: "err", code: /unavailable|private|login|age|not.?found|empty|no.?media|fetch\.empty/i.test(code) ? "unavailable" : /auth|key|jwt|turnstile/i.test(code) ? "not_configured" : "upstream" };
}

function needCobalt(env: Env) {
  if (!env.cobaltUrl) throw new DlError("not_configured", 503);
}

// Instagram: Cobalt first when configured; otherwise (or when Cobalt returns nothing) the keyless strategies in instagram.ts.
export async function resolveInstagram(p: Parsed, env: Env, f: F): Promise<Result> {
  const page = `https://www.instagram.com/p/${p.id}/`;
  const items: Item[] = [];
  let thumb = "", title = "Instagram post", author = "", via = "";
  if (env.cobaltUrl) {
    const c = await cobalt(env, f, { url: page, videoQuality: "max", filenameStyle: "basic" });
    if (c.status === "ok") {
      const isImg = /\.(jpe?g|png|webp)(\?|$)/i.test(c.filename || c.url);
      items.push({ type: isImg ? "image" : "video", label: isImg ? "Photo" : "Video MP4", ext: isImg ? "jpg" : "mp4", url: c.url, proxy: false });
    } else if (c.status === "picker") {
      c.picker.slice(0, 12).forEach((x, i) => {
        const isVid = x.type === "video" || x.type === "gif";
        if (!thumb && x.thumb) thumb = x.thumb;
        items.push({ type: isVid ? "video" : "image", label: `${isVid ? "Video" : "Photo"} ${i + 1}`, ext: isVid ? "mp4" : "jpg", url: x.url, proxy: false });
      });
    } else if (c.code === "unavailable") throw new DlError("unavailable", 404);
  }
  if (!items.length) {
    const g = await igFallback(p.id, f);
    items.push(...g.items);
    thumb = thumb || g.thumb;
    title = g.title || title;
    author = g.author || author;
    via = g.via;
    if (!items.length) {
      const detail = g.seen.join(",");
      if (g.seen.some((s) => s.endsWith("404"))) throw new DlError("unavailable", 404, detail);
      throw new DlError("blocked", 502, detail);
    }
  }
  return { platform: "instagram", title, author, thumb, items, via };
}

export async function resolveYoutube(p: Parsed, env: Env, f: F): Promise<Result> {
  needCobalt(env);
  const page = `https://www.youtube.com/watch?v=${p.id}`;
  // Title / channel from public oEmbed (no key).
  let title = "YouTube video", author = "";
  try {
    const o = await f(`https://www.youtube.com/oembed?url=${encodeURIComponent(page)}&format=json`, { headers: { "User-Agent": UA } });
    if (o.status === 404 || o.status === 401 || o.status === 403) throw new DlError("unavailable", 404);
    if (o.ok) {
      const j: any = await o.json();
      title = String(j.title || title).slice(0, 200);
      author = String(j.author_name || "").slice(0, 100);
    }
  } catch (e) {
    if (e instanceof DlError) throw e;
  }
  const jobs: { label: string; ext: string; type: Item["type"]; body: Record<string, unknown> }[] = [
    { label: "1080p MP4", ext: "mp4", type: "video", body: { videoQuality: "1080", youtubeVideoCodec: "h264" } },
    { label: "720p MP4", ext: "mp4", type: "video", body: { videoQuality: "720", youtubeVideoCodec: "h264" } },
    { label: "360p MP4", ext: "mp4", type: "video", body: { videoQuality: "360", youtubeVideoCodec: "h264" } },
    { label: "Audio MP3", ext: "mp3", type: "audio", body: { downloadMode: "audio", audioFormat: "mp3", audioBitrate: "128" } },
  ];
  const res = await Promise.all(jobs.map((j) => cobalt(env, f, { url: page, filenameStyle: "basic", ...j.body })));
  const items: Item[] = [];
  let lastErr = "upstream";
  res.forEach((c, i) => {
    if (c.status === "ok") items.push({ type: jobs[i].type, label: jobs[i].label, ext: jobs[i].ext, url: c.url, proxy: false });
    else if (c.status === "err") lastErr = c.code;
  });
  // Cobalt may return the same file for several qualities when the video is small: keep one button per distinct URL.
  const uniq = items.filter((it, i) => items.findIndex((x) => x.url === it.url) === i);
  if (!uniq.length) throw new DlError(lastErr === "unavailable" ? "unavailable" : lastErr === "not_configured" ? "not_configured" : "upstream", lastErr === "unavailable" ? 404 : lastErr === "not_configured" ? 503 : 502);
  return { platform: "youtube", title, author, thumb: `https://i.ytimg.com/vi/${p.id}/hqdefault.jpg`, items: uniq };
}

export function resolve(p: Parsed, env: Env, f: F): Promise<Result> {
  if (p.platform === "twitter") return resolveTwitter(p, f);
  if (p.platform === "instagram") return resolveInstagram(p, env, f);
  return resolveYoutube(p, env, f);
}

// ---------------------------------------------------------------- Signed download proxy
// The proxy only serves URLs this function issued itself (HMAC-signed, 15 min) and only from known media hosts: it is not an open proxy.
const enc = new TextEncoder();
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
export async function signToken(key: string, url: string, name: string, ttlSec = 900, now = Date.now()): Promise<string> {
  const payload = b64u(enc.encode(JSON.stringify({ u: url, n: name, e: Math.floor(now / 1000) + ttlSec })));
  return payload + "." + b64u(await hmac(key, payload));
}
export async function verifyToken(key: string, token: string, now = Date.now()): Promise<{ u: string; n: string } | null> {
  const [payload, sig] = String(token).split(".");
  if (!payload || !sig) return null;
  const want = b64u(await hmac(key, payload));
  if (want.length !== sig.length) return null;
  let d = 0;
  for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  if (d) return null;
  try {
    const o = JSON.parse(new TextDecoder().decode(unb64u(payload)));
    if (!o || typeof o.u !== "string" || typeof o.e !== "number" || o.e < Math.floor(now / 1000)) return null;
    return { u: o.u, n: String(o.n || "download") };
  } catch {
    return null;
  }
}
const MEDIA_HOSTS = [/(^|\.)twimg\.com$/, /(^|\.)cdninstagram\.com$/, /(^|\.)fbcdn\.net$/, /(^|\.)ytimg\.com$/];
export function hostAllowed(url: string, extraHost = ""): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    if (extraHost && u.hostname === extraHost) return true;
    return MEDIA_HOSTS.some((r) => r.test(u.hostname));
  } catch {
    return false;
  }
}
export function safeName(n: string): string {
  const s = n.replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^[._]+/, "").slice(0, 80);
  return s || "download";
}
