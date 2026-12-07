/* Boombastis media downloader (Instagram, X/Twitter, YouTube). One script, one page per platform: <section id="dl" data-platform="...">.
   Talks to the Supabase Edge Function "downloader" (site.config.json -> supabase). No third-party scripts, no innerHTML with remote data. */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var root = $("dl");
  if (!root) return;
  var platform = root.getAttribute("data-platform");
  var SB = window.BB_SB;
  var form = $("dlForm"), inp = $("dlUrl"), go = $("dlGo"), paste = $("dlPaste"), msg = $("dlMsg"), res = $("dlRes"),
    thumb = $("dlThumb"), title = $("dlTitle"), author = $("dlAuthor"), list = $("dlList"), clr = $("dlClear");
  var S = {
    need: "Paste a link first.",
    bad: "That does not look like a valid link for this site. Check that you copied the full address.",
    wrong: "That link is for another platform. Use the matching downloader from the Downloaders menu.",
    load: "Looking up the media…",
    ok: "Ready. Pick a format below.",
    not_found: "Nothing found at that link. The post may be deleted or has no video or photo.",
    no_media: "This post has no downloadable video or photo.",
    unavailable: "This content is private, age-restricted, region-locked or no longer available. Only public content can be downloaded.",
    rate_limited: "Too many requests from your network. Wait a few minutes and try again.",
    not_configured: "This downloader is not switched on yet on the server. Please try again later.",
    blocked: "Instagram is not letting our server read this post right now. Try again in a few minutes or try another link.",
    upstream: "The platform did not answer in time. Try again in a moment.",
    net: "Could not reach the server. Check your connection and try again.",
    off: "The downloader is not configured on this site yet."
  };
  var HOSTS = {
    twitter: /(^|\.)(twitter\.com|x\.com|fxtwitter\.com|vxtwitter\.com|fixupx\.com)$/i,
    instagram: /(^|\.)(instagram\.com|instagr\.am)$/i,
    youtube: /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i
  };
  function say(t, err) { msg.textContent = t || ""; msg.className = "tt-msg" + (err ? " err" : ""); }
  function clean(v) { v = String(v || "").trim(); if (v && !/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) v = "https://" + v; return v; }
  function looksOk(v) { try { var u = new URL(v); return (u.protocol === "https:" || u.protocol === "http:") && HOSTS[platform].test(u.hostname); } catch (e) { return false; } }
  function reset() { res.hidden = true; list.textContent = ""; thumb.removeAttribute("src"); thumb.hidden = true; }
  var busy = false, seq = 0;

  function render(r) {
    reset();
    title.textContent = r.title || "";
    author.textContent = r.author || "";
    author.hidden = !r.author;
    if (typeof r.thumb === "string" && /^https:\/\//.test(r.thumb)) { thumb.src = r.thumb; thumb.hidden = false; }
    (r.items || []).forEach(function (it) {
      if (typeof it.href !== "string" || !/^https:\/\//.test(it.href)) return;
      var a = document.createElement("a");
      a.className = "btn dl-item dl-" + (it.type === "audio" ? "audio" : it.type === "image" ? "image" : "video");
      a.href = it.href;
      a.rel = "noopener noreferrer nofollow";
      if (it.direct) a.target = "_blank"; // links straight to the media host; the proxied ones download in place
      var s = document.createElement("span"); s.textContent = String(it.label || "Download");
      var e = document.createElement("small"); e.textContent = String(it.ext || "").toUpperCase();
      a.appendChild(s); a.appendChild(e);
      list.appendChild(a);
    });
    res.hidden = !list.children.length;
    if (!list.children.length) say(S.no_media, true); else say(S.ok);
  }

  function run(raw) {
    if (busy) return;
    var v = clean(raw);
    if (!v) { say(S.need, true); return; }
    if (!looksOk(v)) { reset(); say(S.bad, true); return; }
    if (!SB || !SB.url || !SB.key) { say(S.off, true); return; }
    busy = true; var n = ++seq;
    go.disabled = true; go.textContent = "…"; reset(); say(S.load);
    var hd = { "Content-Type": "application/json", apikey: SB.key };
    if (SB.key.indexOf("sb_") !== 0) hd.Authorization = "Bearer " + SB.key;
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
    fetch(SB.url + "/functions/v1/downloader", { method: "POST", headers: hd, body: JSON.stringify({ url: v, platform: platform }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: "upstream" }; }); })
      .then(function (j) {
        if (n !== seq) return;
        if (j && j.ok) render(j);
        else { var k = j && j.error; say(k === "wrong_platform" ? S.wrong : (S[k] || S.upstream), true); }
      })
      .catch(function () { if (n === seq) say(S.net, true); })
      .then(function () { clearTimeout(timer); busy = false; go.disabled = false; go.textContent = go.getAttribute("data-label") || "Download"; });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); run(inp.value); });
  // Pasting a valid link starts the lookup straight away.
  inp.addEventListener("paste", function () { setTimeout(function () { var v = clean(inp.value); if (looksOk(v)) run(v); }, 0); });
  if (navigator.clipboard && navigator.clipboard.readText) {
    paste.hidden = false;
    paste.addEventListener("click", function () {
      navigator.clipboard.readText().then(function (t) { inp.value = String(t || "").trim(); inp.focus(); run(inp.value); }, function () { say("Your browser blocked clipboard access. Paste the link into the box instead.", true); });
    });
  }
  clr.addEventListener("click", function () { inp.value = ""; reset(); say(""); inp.focus(); });
  // Shareable prefill: /twitter-downloader/?url=https://x.com/...
  try { var q = new URLSearchParams(location.search).get("url"); if (q) { inp.value = q; run(q); } } catch (e) { }
})();
