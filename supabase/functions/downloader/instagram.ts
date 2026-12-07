// Instagram resolver WITHOUT any paid API or Cobalt. Best effort: Instagram blocks many datacenter IPs and changes its pages often,
// so several independent strategies are tried in order and the first one that yields media wins:
//   1. public embed page (embed/captioned/)   2. embed page (embed/)   3. Open Graph tags (as a link-preview bot)   4. web GraphQL
// Pure logic (no Deno APIs): testable with Node and a mocked fetch. Never throws; returns what it found plus short diagnostics in `seen`.

export type IgItem = { type: "video" | "image"; label: string; ext: string; url: string; proxy: boolean };
export type IgResult = { items: IgItem[]; thumb: string; title: string; author: string; seen: string[]; via: string };
type Part = Omit<IgResult, "seen" | "via">;
type F = typeof fetch;

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const UA_BOT = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)";
const CDN = /(^|\.)(cdninstagram\.com|fbcdn\.net)$/;

function okUrl(u: unknown): u is string {
  if (typeof u !== "string") return false;
  try {
    const x = new URL(u);
    return x.protocol === "https:" && CDN.test(x.hostname);
  } catch {
    return false;
  }
}

// JSON-escaped text inside HTML ("https:\/\/...\u0026...") -> plain text.
function unesc(s: string): string {
  return s.replace(/\\+u0026/g, "&").replace(/\\+u0025/g, "%").replace(/\\+\//g, "/").replace(/\\+$/g, "").replace(/&amp;/g, "&");
}
function decodeHtml(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

// Find the media object ("shortcode_media" / "xdt_shortcode_media") anywhere inside a parsed JSON blob.
function findMedia(o: any, depth = 0): any {
  if (!o || typeof o !== "object" || depth > 9) return null;
  if (o.shortcode_media && typeof o.shortcode_media === "object") return o.shortcode_media;
  if (o.xdt_shortcode_media && typeof o.xdt_shortcode_media === "object") return o.xdt_shortcode_media;
  for (const k of Object.keys(o)) {
    const r = findMedia(o[k], depth + 1);
    if (r) return r;
  }
  return null;
}

function fromMedia(m: any): Part {
  const kids: any[] = Array.isArray(m?.edge_sidecar_to_children?.edges)
    ? m.edge_sidecar_to_children.edges.map((e: any) => e && e.node).filter(Boolean)
    : Array.isArray(m?.carousel_media) ? m.carousel_media : [m];
  const items: IgItem[] = [];
  let thumb = "";
  const many = kids.length > 1;
  kids.slice(0, 12).forEach((n: any, i: number) => {
    const vid = n.video_url || (n.video_versions && n.video_versions[0] && n.video_versions[0].url);
    const img = n.display_url || (n.image_versions2 && n.image_versions2.candidates && n.image_versions2.candidates[0] && n.image_versions2.candidates[0].url) ||
      (Array.isArray(n.display_resources) && n.display_resources.length ? n.display_resources[n.display_resources.length - 1].src : "");
    if (!thumb && okUrl(img)) thumb = img;
    if (okUrl(vid)) items.push({ type: "video", label: many ? `Video ${i + 1}` : "Video MP4", ext: "mp4", url: vid, proxy: true });
    else if (okUrl(img)) items.push({ type: "image", label: many ? `Photo ${i + 1}` : "Photo", ext: "jpg", url: img, proxy: true });
  });
  const cap = (m?.edge_media_to_caption?.edges?.[0]?.node?.text) || (m?.caption && m.caption.text) || "";
  const user = (m?.owner && m.owner.username) || (m?.user && m.user.username) || "";
  return { items, thumb, title: String(cap).replace(/\s+/g, " ").trim().slice(0, 200), author: user ? "@" + user : "" };
}

async function get(f: F, url: string, headers: Record<string, string>, seen: string[], tag: string): Promise<string | null> {
  try {
    const r = await f(url, { headers, redirect: "follow", signal: AbortSignal.timeout(9000) });
    if (r.status === 404) { seen.push(tag + "404"); return null; }
    if (!r.ok) { seen.push(tag + r.status); return null; }
    if (/\/accounts\/login/.test(r.url || "")) { seen.push(tag + "login"); return null; }
    return await r.text();
  } catch {
    seen.push(tag + "err");
    return null;
  }
}

export function parseEmbed(html: string): Part | null {
  // a) modern embed: "contextJSON":"<json string>" holding gql_data.shortcode_media
  const c = html.match(/"contextJSON":("(?:[^"\\]|\\.)*")/);
  if (c) {
    try {
      const sm = findMedia(JSON.parse(JSON.parse(c[1])));
      if (sm) {
        const r = fromMedia(sm);
        if (r.items.length) return r;
      }
    } catch { /* try next */ }
  }
  // b) older embed: __additionalDataLoaded('extra', {...})
  const k = html.indexOf("__additionalDataLoaded(");
  if (k >= 0) {
    const end = html.indexOf("</script>", k);
    const seg = html.slice(k, end > 0 ? end : undefined);
    const a = seg.indexOf("{"), b = seg.lastIndexOf("}");
    if (a >= 0 && b > a) {
      try {
        const sm = findMedia(JSON.parse(seg.slice(a, b + 1)));
        if (sm) {
          const r = fromMedia(sm);
          if (r.items.length) return r;
        }
      } catch { /* try next */ }
    }
  }
  // c) last resort: loose regex on escaped JSON / the embedded image tag
  const vid = html.match(/video_url\\*"\s*:\s*\\*"((?:[^"\\]|\\.)*?)\\*"/);
  const img = html.match(/display_url\\*"\s*:\s*\\*"((?:[^"\\]|\\.)*?)\\*"/) || html.match(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/);
  const thumb = img ? decodeHtml(unesc(img[1])) : "";
  const items: IgItem[] = [];
  if (vid) {
    const u = unesc(vid[1]);
    if (okUrl(u)) items.push({ type: "video", label: "Video MP4", ext: "mp4", url: u, proxy: true });
  } else if (okUrl(thumb)) items.push({ type: "image", label: "Photo", ext: "jpg", url: thumb, proxy: true });
  if (!items.length) return null;
  const who = html.match(/class="UsernameText"[^>]*>([^<]{1,40})</);
  return { items, thumb: okUrl(thumb) ? thumb : "", title: "", author: who ? "@" + who[1].trim() : "" };
}

function meta(html: string, prop: string): string {
  const a = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*?content=["']([^"']*)["']`, "i"));
  const b = html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*?(?:property|name)=["']${prop}["']`, "i"));
  const v = (a && a[1]) || (b && b[1]) || "";
  return v ? decodeHtml(v) : "";
}

export function parseOg(html: string): Part | null {
  const v = meta(html, "og:video:secure_url") || meta(html, "og:video");
  const i = meta(html, "og:image");
  const items: IgItem[] = [];
  if (okUrl(v)) items.push({ type: "video", label: "Video MP4", ext: "mp4", url: v, proxy: true });
  else if (okUrl(i)) items.push({ type: "image", label: "Photo", ext: "jpg", url: i, proxy: true });
  if (!items.length) return null;
  const t = meta(html, "og:title");
  const who = t.match(/^(.{1,60}?) on Instagram/i);
  return { items, thumb: okUrl(i) ? i : "", title: t.replace(/\s+/g, " ").slice(0, 200), author: who ? who[1] : "" };
}

async function graphql(id: string, f: F, seen: string[]): Promise<Part | null> {
  try {
    const body = new URLSearchParams({
      variables: JSON.stringify({ shortcode: id, fetch_tagged_user_count: null, hoisted_comment_id: null, hoisted_reply_id: null }),
      doc_id: "8845758582119845", // may change when Instagram updates its web app
    });
    const r = await f("https://www.instagram.com/graphql/query", {
      method: "POST",
      headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded", "X-IG-App-ID": "936619743392459", "X-FB-LSD": "AVqbxe3J_YA", "X-ASBD-ID": "129477", Referer: `https://www.instagram.com/p/${id}/` },
      body,
      signal: AbortSignal.timeout(9000),
    });
    if (!r.ok) { seen.push("g" + r.status); return null; }
    const sm = findMedia(await r.json());
    if (!sm) { seen.push("gnodata"); return null; }
    const out = fromMedia(sm);
    return out.items.length ? out : null;
  } catch {
    seen.push("gerr");
    return null;
  }
}

// OG images are often center-cropped squares. This public endpoint redirects to the uncropped first image of the post.
async function fullImage(id: string, f: F, seen: string[]): Promise<Part | null> {
  try {
    const r = await f(`https://www.instagram.com/p/${id}/media/?size=l`, { headers: { "User-Agent": UA }, redirect: "manual", signal: AbortSignal.timeout(9000) });
    const loc = r.headers.get("location") || "";
    if (r.status >= 300 && r.status < 400 && okUrl(loc)) return { items: [{ type: "image", label: "Photo", ext: "jpg", url: loc, proxy: true }], thumb: loc, title: "", author: "" };
    seen.push("u" + r.status);
  } catch {
    seen.push("uerr");
  }
  return null;
}

export async function igFallback(id: string, f: F): Promise<IgResult> {
  const seen: string[] = [];
  const win = (r: Part, via: string): IgResult => ({ ...r, seen, via });
  const H = { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", Accept: "text/html,application/xhtml+xml" };
  let triedG = false;

  let html = await get(f, `https://www.instagram.com/p/${id}/embed/captioned/`, H, seen, "e");
  if (html) {
    const r = parseEmbed(html);
    if (r) return win(r, "e");
    seen.push("enodata");
  }
  html = await get(f, `https://www.instagram.com/p/${id}/embed/`, H, seen, "m");
  if (html) {
    const r = parseEmbed(html);
    if (r) return win(r, "m");
    seen.push("mnodata");
  }
  html = await get(f, `https://www.instagram.com/p/${id}/`, { ...H, "User-Agent": UA_BOT }, seen, "o");
  if (html) {
    const r = parseOg(html);
    if (r) {
      if (r.items[0].type === "image") {
        // Photo posts: try to replace the (possibly cropped) preview image with the full one; keep the OG result if that fails.
        const big = await fullImage(id, f, seen);
        if (big) return win({ ...big, title: r.title, author: r.author }, "ou");
        triedG = true;
        const g = await graphql(id, f, seen);
        if (g) return win({ ...g, title: g.title || r.title, author: g.author || r.author }, "og");
      }
      return win(r, "o");
    }
    seen.push("onodata");
  }
  if (!triedG) {
    const g = await graphql(id, f, seen);
    if (g) return win(g, "g");
  }
  return { items: [], thumb: "", title: "", author: "", seen, via: "" };
}
