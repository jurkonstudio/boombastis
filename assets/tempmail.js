(function () {
"use strict";

var DOMAIN = "mail.gowithdme.com"; // bawaan; daftar lengkap diambil dari /api/config
var DOMAINS = [DOMAIN];
var DOM_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
/* Di domain sendiri API dipanggil lewat alamat yang sama (agar aturan WAF Cloudflare ikut berlaku); di tempat lain pakai alamat workers.dev. */
var HOST = location.hostname;
var ORIGIN = (HOST === "tempmail.gowithdme.com" || HOST === "mail.gowithdme.com" || /\.workers\.dev$/.test(HOST)) ? "" : "https://tempmail-inbox1.calvfinka.workers.dev";
var API = ORIGIN + "/api/";
var KEY = "tm_state_v2";
/* Polling adaptif: cepat saat ada aktivitas, melambat saat dibiarkan, berhenti setelah lama diam. */
var POLL = 10000, POLL_MID = 20000, POLL_SLOW = 45000, POLL_MAX = 60000;
var T_FAST = 3 * 60000, T_MID = 10 * 60000, T_STOP = 20 * 60000;
var POLL_HIDDEN = 30000, T_HIDDEN = 10 * 60000; // tab disembunyikan: tetap cek tiap 30 detik, tapi hanya 10 menit sejak aktivitas terakhir
var ALERT_KEY = "tm_alert_v1", alertsOn = true, actx = null;
try { alertsOn = localStorage.getItem(ALERT_KEY) !== "0"; } catch (e) {}
var lastAct = Date.now(), paused = false, fails = 0;
var BASE_TITLE = document.title;
var NAME_RE = /^[a-z0-9](?:[a-z0-9._-]{1,28})[a-z0-9]$/;
var CATS = { otp: "Code", verify: "Verify", promo: "Promo", other: "Other" };
var REL = "noopener noreferrer nofollow";

var $ = function (id) { return document.getElementById(id); };
var T = function (k, v) { return window.TM ? window.TM.t(k, v) : k; };
if (window.TM) window.TM.init();
function unsubTxt(n) { return n === 1 ? T("unsub_one") : T("unsub_many", { n: n }); }
var st = { local: "", dom: DOMAIN, cut: 0, hid: [], read: [] };
var mails = [], sel = null, shown = null, busy = false, timer = null, filt = "", query = "", LIMIT = 20, TTL = 24;
var bodies = {}, known = null, imgOK = false, viewMode = "rich", cur = null, curBody = null, fitT = null;

/* ---------- state ---------- */
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
function restore() {
  try {
    var s = JSON.parse(localStorage.getItem(KEY));
    if (s && NAME_RE.test(s.local || "")) {
      st = { local: s.local, dom: (typeof s.dom === "string" && DOM_RE.test(s.dom)) ? s.dom : DOMAIN, cut: +s.cut || 0, hid: Array.isArray(s.hid) ? s.hid : [], read: Array.isArray(s.read) ? s.read : [] };
      return true;
    }
  } catch (e) {}
  return false;
}
function addr() { return st.local + "@" + st.dom; }
function rnd() {
  var c = "abcdefghjkmnpqrstuvwxyz23456789", a = new Uint8Array(12), s = "";
  (window.crypto || window.msCrypto).getRandomValues(a);
  for (var i = 0; i < a.length; i++) s += c[a[i] % c.length];
  return s;
}
function visible() {
  return mails.filter(function (m) { return m.at > st.cut && st.hid.indexOf(m.at) < 0; });
}
function q(path, extra) { return API + path + "?email=" + encodeURIComponent(addr()) + (extra || ""); }

/* ---------- helpers ---------- */
function toast(t) {
  var e = $("toast"); e.textContent = t; e.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("show"); }, 2200);
}
function copy(t, msg) {
  function fb() {
    var a = document.createElement("textarea");
    a.value = t; a.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(a); a.select();
    try { document.execCommand("copy"); toast(msg); } catch (e) { toast(T("copy_failed")); }
    document.body.removeChild(a);
  }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { toast(msg); }, fb);
  else fb();
}
function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function fmt(ts) {
  var d = new Date(ts), n = new Date();
  return d.toDateString() === n.toDateString()
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { day: "numeric", month: "short" });
}
function fmtFull(ts) { return new Date(ts).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); }
function size(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : n + " B"; }
function setStat(t) { $("stat").textContent = t; }
function host(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } }
function shortUrl(u) {
  try { var x = new URL(u); var s = x.hostname.replace(/^www\./, "") + x.pathname + x.search; return s.length > 70 ? s.slice(0, 67) + "…" : s; } catch (e) { return u; }
}
function safeUrl(u) { return /^https?:\/\/[^\s]+$/i.test(u || ""); }
function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
function avatar(name, cls) {
  var a = el("span", cls || "av", (name.replace(/[^A-Za-z0-9]/g, "").charAt(0) || "?").toUpperCase());
  a.style.background = "hsl(" + hue(name) + " 45% 42%)";
  return a;
}
function linkify(box, t) {
  box.textContent = "";
  var re = /https?:\/\/[^\s<>"'`]+/g, last = 0, m;
  while ((m = re.exec(t))) {
    var u = m[0].replace(/[.,;:!?)\]]+$/, "");
    if (m.index > last) box.appendChild(document.createTextNode(t.slice(last, m.index)));
    var a = el("a", "", u); a.href = u; a.target = "_blank"; a.rel = REL;
    box.appendChild(a);
    last = m.index + u.length; re.lastIndex = last;
  }
  if (last < t.length) box.appendChild(document.createTextNode(t.slice(last)));
}

/* ---------- list ---------- */
function unreadCount(vis) { return vis.filter(function (m) { return st.read.indexOf(m.at) < 0; }).length; }

function drawChips(vis) {
  var n = { "": vis.length, otp: 0, verify: 0, promo: 0, other: 0 };
  vis.forEach(function (m) { n[m.cat]++; });
  [].forEach.call($("chips").children, function (b) {
    var c = b.dataset.c;
    b.querySelector("b").textContent = n[c];
    b.classList.toggle("on", c === filt);
  });
}
function drawMeter() {
  $("cnt").textContent = mails.length;
  $("cap").textContent = LIMIT;
  var bar = $("bar"); bar.style.width = Math.min(100, Math.round(mails.length / LIMIT * 100)) + "%";
  bar.classList.toggle("full", mails.length >= LIMIT);
  $("ttl").textContent = T("ttl", { n: TTL });
  var f = $("faqTtl"); if (f) f.textContent = T("faq2_a", { max: LIMIT, n: TTL });
}
var CLIP = '<svg viewBox="0 0 24 24"><path d="M21 12.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l9-9a3.7 3.7 0 015.2 5.2l-9 9a1.8 1.8 0 01-2.6-2.6l8.3-8.3"/></svg>';

function renderList() {
  var all = visible(), ul = $("list");
  drawChips(all); drawMeter();
  var needle = query.trim().toLowerCase();
  var vis = all.filter(function (m) {
    if (filt && m.cat !== filt) return false;
    return !needle || (m.name + " " + m.from + " " + m.subject + " " + m.snip).toLowerCase().indexOf(needle) > -1;
  });
  ul.textContent = "";
  if (!vis.length) {
    var li = el("li", "none");
    var empty = !all.length;
    li.appendChild(el("b", "", empty ? T("wait_t") : T("nomatch_t")));
    li.appendChild(document.createTextNode(empty ? T("wait_p", { a: addr() }) : T("nomatch_p")));
    ul.appendChild(li);
  }
  vis.forEach(function (m) {
    var li = el("li");
    var btn = el("button", "item" + (m.at === sel ? " on" : "") + (st.read.indexOf(m.at) < 0 ? " unread" : ""));
    btn.type = "button";
    btn.appendChild(avatar(m.name));
    var box = el("div", "im");
    var r1 = el("div", "r1");
    r1.appendChild(el("span", "fr", m.name));
    r1.appendChild(el("span", "tm", fmt(m.at)));
    box.appendChild(r1);
    box.appendChild(el("div", "sj", m.subject));
    box.appendChild(el("div", "sn", m.snip || T("no_prev")));
    var r3 = el("div", "r3");
    r3.appendChild(el("span", "tag " + m.cat, T("cat_" + m.cat)));
    if (m.code) r3.appendChild(el("span", "pill", m.code));
    if (m.att) { var c = el("span", "clip"); c.innerHTML = CLIP; c.appendChild(document.createTextNode(m.att)); r3.appendChild(c); }
    box.appendChild(r3);
    btn.appendChild(box);
    btn.onclick = function () { select(m.at); };
    li.appendChild(btn);
    ul.appendChild(li);
  });
  syncView();
  var n = unreadCount(all);
  document.title = (n ? "(" + n + ") " : "") + BASE_TITLE;
}

function syncView() {
  var c = visible().filter(function (m) { return m.at === sel; })[0];
  if (!c && sel !== null) { sel = null; shown = null; }
  $("mail").classList.toggle("has-sel", !!c);
  document.body.classList.toggle("reading", !!c);
  $("vEmpty").hidden = !!c;
  $("vBody").hidden = !c;
  if (c && shown !== c.at) { shown = c.at; showMail(c); }
}

/* ---------- detail ---------- */
function showMail(m) {
  cur = m; curBody = null; imgOK = false;
  $("vSub").textContent = m.subject;
  var av = $("vAv"), na = avatar(m.name, "av");
  na.id = "vAv"; av.parentNode.replaceChild(na, av);
  $("vFrom").textContent = m.name;
  $("vMeta").textContent = m.from + " · " + fmtFull(m.at);
  var tg = $("vTag"); tg.className = "tag " + m.cat; tg.textContent = T("cat_" + m.cat);
  $("vOtpBox").hidden = !m.code; $("vOtpCode").textContent = m.code;
  ["vTrust", "vGoRow", "vSeg", "vImgBar", "vPaper", "vText", "vCut", "vLinksWrap", "vAttWrap", "vErr"].forEach(function (id) { $(id).hidden = true; });
  $("vDetails").hidden = true; $("vDetails").open = false;
  $("vLoad").hidden = false;
  var v = $("view");
  if (window.innerWidth < 860) window.scrollTo(0, v.getBoundingClientRect().top + window.pageYOffset - 8);
  fetchBody(m);
}

function fetchBody(m) {
  if (bodies[m.at]) { paintBody(m, bodies[m.at]); return; }
  $("vLoad").hidden = false; $("vErr").hidden = true;
  fetch(q("message", "&id=" + encodeURIComponent(m.id)), { cache: "no-store" })
    .then(function (r) {
      if (r.status === 404) { var e = new Error("gone"); e.gone = true; throw e; }
      if (r.status === 429) { var e2 = new Error("limited"); e2.limited = true; throw e2; }
      if (!r.ok) throw new Error("bad status");
      return r.json();
    })
    .then(function (b) {
      bodies[m.at] = b;
      if (cur && cur.at === m.at) paintBody(m, b);
    })
    .catch(function (e) {
      if (!cur || cur.at !== m.at) return;
      $("vLoad").hidden = true; $("vErr").hidden = false;
      $("vErrT").textContent = e.gone ? T("err_gone") : e.limited ? T("err_limit") : T("err_load");
      $("vRetry").hidden = !!e.gone;
    });
}

function paintBody(m, b) {
  curBody = b;
  $("vLoad").hidden = true; $("vErr").hidden = true;

  // trust
  var a = b.auth || {}, ok = [], bad = false;
  ["dkim", "spf", "dmarc"].forEach(function (k) { if (a[k] === "pass") ok.push(k.toUpperCase()); else if (a[k] === "fail") bad = true; });
  var tr = $("vTrust");
  if (bad) { tr.className = "trust bad"; tr.textContent = T("trust_bad"); tr.hidden = false; }
  else if (ok.length) { tr.className = "trust ok"; tr.textContent = T("trust_ok", { x: ok.join(", ") }); tr.hidden = false; }

  // main link
  var links = (b.links || []).filter(function (l) { return safeUrl(l.u); });
  var main = m.cat !== "promo" ? links.filter(function (l) { return l.k === 0; })[0] : null;
  $("vGoRow").hidden = !main;
  if (main) {
    var go = $("vGo"); go.href = main.u; go.textContent = "";
    go.appendChild(el("span", "", m.cat === "verify" || m.cat === "otp" ? T("open_verify") : T("open_link")));
    go.appendChild(el("small", "", host(main.u)));
    $("vGoCopy").onclick = function () { copy(main.u, T("link_copied")); };
  }

  // body views
  var hasHtml = !!b.html;
  $("vSeg").hidden = !hasHtml;
  viewMode = hasHtml ? "rich" : "text";
  setSeg();
  drawBody();
  $("vCut").hidden = !b.cut;

  // links
  var lw = $("vLinksWrap"), lk = $("vLinks"); lk.textContent = "";
  lw.hidden = !links.length;
  var main2 = links.filter(function (l) { return l.k < 2; }), more = links.filter(function (l) { return l.k === 2; });
  main2.forEach(function (l) { lk.appendChild(linkRow(l)); });
  if (more.length) {
    var wrap = el("div"); wrap.hidden = true;
    more.forEach(function (l) { wrap.appendChild(linkRow(l)); });
    var tb = el("button", "btn lmore", unsubTxt(more.length));
    tb.type = "button";
    tb.onclick = function () { wrap.hidden = !wrap.hidden; tb.textContent = wrap.hidden ? unsubTxt(more.length) : T("hide"); };
    lk.appendChild(wrap); lk.appendChild(tb);
  }

  // attachments
  var atts = b.atts || [];
  $("vAttWrap").hidden = !atts.length;
  var ul = $("vAtts"); ul.textContent = "";
  atts.forEach(function (x) {
    var li = el("li"); li.appendChild(el("b", "", x.name));
    var info = (x.type.split("/")[1] || x.type).toUpperCase() + " · " + size(x.size);
    if (typeof x.k === "number") {
      var dlA = el("a", "dl", T("download") + " · " + info);
      dlA.href = q("attachment", "&id=" + encodeURIComponent(m.id) + "&k=" + x.k);
      dlA.rel = REL; dlA.target = "_blank";
      li.appendChild(dlA);
    } else li.appendChild(el("span", "", info + " · " + T("too_large")));
    ul.appendChild(li);
  });

  // details
  var dl = $("vDl"); dl.textContent = "";
  function row(k, v, cls) { if (!v) return; dl.appendChild(el("dt", "", k)); dl.appendChild(el("dd", cls || "", v)); }
  row(T("d_from"), m.name + " <" + m.from + ">");
  if (b.replyTo && b.replyTo !== m.from) row(T("d_reply"), b.replyTo, "bad");
  row(T("d_to"), b.to || m.to);
  row(T("d_date"), b.date || fmtFull(m.at));
  row(T("d_recv"), fmtFull(m.at));
  row(T("d_size"), b.size ? size(b.size) : "");
  var chk = ["dkim", "spf", "dmarc"].map(function (k) { return a[k] ? k.toUpperCase() + " " + a[k] : ""; }).filter(Boolean).join(", ");
  row(T("d_checks"), chk || T("not_rep"), a.dkim === "fail" || a.spf === "fail" || a.dmarc === "fail" ? "bad" : "");
  $("vDetails").hidden = false;
}

function linkRow(l) {
  var r = el("div", "lrow");
  var a = el("a"); a.href = l.u; a.target = "_blank"; a.rel = REL;
  a.appendChild(el("b", "", l.t || host(l.u)));
  a.appendChild(el("small", "", shortUrl(l.u)));
  r.appendChild(a);
  var c = el("button", "btn", T("copy")); c.type = "button"; c.setAttribute("aria-label", T("copy_link"));
  c.onclick = function () { copy(l.u, T("link_copied")); };
  r.appendChild(c);
  return r;
}

function setSeg() {
  [].forEach.call($("vSeg").children, function (b) { var on = b.dataset.v === viewMode; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
}
function drawBody() {
  var b = curBody; if (!b) return;
  var rich = viewMode === "rich" && !!b.html;
  $("vPaper").hidden = !rich;
  $("vText").hidden = rich;
  if (rich) buildFrame(b.html);
  else { linkify($("vText"), b.text || T("empty_msg")); $("vImgBar").hidden = true; }
}

/* ---------- HTML email in a locked-down iframe ---------- */
function buildFrame(html) {
  var d = new DOMParser().parseFromString(html, "text/html");
  d.querySelectorAll("script,iframe,frame,frameset,object,embed,applet,form,link,meta,base,noscript,audio,video,source").forEach(function (n) { n.remove(); });
  var remote = 0;
  d.querySelectorAll("*").forEach(function (n) {
    [].slice.call(n.attributes).forEach(function (at) {
      var k = at.name.toLowerCase(), v = at.value;
      if (k.indexOf("on") === 0 || k === "ping" || k === "formaction" || ((k === "href" || k === "src" || k === "xlink:href" || k === "action") && /^\s*(javascript|vbscript):/i.test(v))) n.removeAttribute(at.name);
    });
    if (n.tagName === "A") { n.setAttribute("target", "_blank"); n.setAttribute("rel", REL); }
    if (n.tagName === "IMG") {
      var s = n.getAttribute("src") || "";
      if (/^https?:/i.test(s) || n.hasAttribute("srcset")) {
        remote++;
        if (!imgOK) { n.removeAttribute("src"); n.removeAttribute("srcset"); if (!n.getAttribute("alt")) n.setAttribute("alt", ""); }
      }
    }
  });
  if (!imgOK) d.querySelectorAll("[background]").forEach(function (n) { n.removeAttribute("background"); });
  $("vImgBar").hidden = !(remote && !imgOK);

  var csp = d.createElement("meta");
  csp.setAttribute("http-equiv", "Content-Security-Policy");
  csp.setAttribute("content", "default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:" + (imgOK ? " https: http:" : "") + "; form-action 'none'");
  var base = d.createElement("style");
  base.textContent = "html{color-scheme:light;background:#fff}body{margin:0;padding:16px;color:#1c1917;font:15px/1.55 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;overflow-wrap:anywhere;word-break:break-word}img{max-width:100%!important;height:auto}img:not([src]){background:#efeee8;min-height:1em;color:transparent}table{max-width:100%}pre{white-space:pre-wrap}a{color:#4f46e5}";
  d.head.insertBefore(base, d.head.firstChild);
  d.head.insertBefore(csp, d.head.firstChild);

  var f = $("vFrame");
  f.onload = function () {
    fit();
    try { f.contentDocument.addEventListener("load", fit, true); } catch (e) {}
    clearTimeout(fitT); fitT = setTimeout(fit, 500);
  };
  f.srcdoc = "<!doctype html>" + d.documentElement.outerHTML;
}
function fit() {
  var f = $("vFrame"), doc;
  try { doc = f.contentDocument; } catch (e) { return; }
  if (!doc || !doc.documentElement || !doc.body) return;
  doc.documentElement.style.overflow = "hidden";
  doc.body.style.zoom = "";
  var cw = f.clientWidth, sw = doc.documentElement.scrollWidth;
  if (cw && sw > cw + 2) doc.body.style.zoom = (cw / sw).toFixed(3);
  f.style.height = Math.max(120, doc.documentElement.scrollHeight) + "px";
}

function select(at) {
  sel = at;
  if (st.read.indexOf(at) < 0) { st.read.push(at); if (st.read.length > 100) st.read.shift(); save(); }
  shown = null;
  renderList();
}
function back() { sel = null; shown = null; cur = null; renderList(); }

/* ---------- address ---------- */
function paintAddr() {
  var o = $("addr"); o.textContent = "";
  o.appendChild(document.createTextNode(st.local));
  o.appendChild(el("span", "", "@" + st.dom));
  paintSec();
}
/* Kekuatan alamat: inbox bersifat publik, jadi nama yang mudah ditebak berarti kode OTP bisa dibaca orang lain. */
function strength(v) {
  if (v.length < 10) return 0;
  if (v.length >= 12 && /[a-z]/.test(v) && /[0-9]/.test(v)) return 2;
  return 1;
}
var SEC_KEY = ["sec_weak", "sec_fair", "sec_strong"], SEC_CLS = ["bad", "mid", "ok"];
function paintSec() {
  var lv = strength(st.local), p = $("sec");
  p.hidden = false; p.className = "sec " + SEC_CLS[lv];
  $("secTxt").textContent = T(SEC_KEY[lv]);
  $("weak").hidden = lv !== 0;
}
function setAddr(local, dom) {
  st = { local: local, dom: dom || st.dom || DOMAIN, cut: 0, hid: [], read: [] };
  mails = []; sel = null; shown = null; cur = null; busy = false; filt = ""; query = ""; known = null; bodies = {};
  $("q").value = "";
  save(); paintAddr(); renderList(); load();
}

/* ---------- fetch ---------- */
function load() {
  if (busy || !st.local) return;
  busy = true;
  var me = addr();
  setStat(T("checking"));
  fetch(q("inbox"), { cache: "no-store" })
    .then(function (r) {
      if (r.status === 429) { var le = new Error("limited"); le.limited = true; throw le; }
      if (!r.ok) throw new Error("bad status");
      var l = +r.headers.get("X-Limit-Max"), t = +r.headers.get("X-Ttl-Hours");
      if (l > 0) LIMIT = l; if (t > 0) TTL = t;
      return r.json();
    })
    .then(function (j) {
      if (me !== addr() || !Array.isArray(j)) return;
      mails = j.filter(function (m) { return m && typeof m.at === "number" && m.id; }).map(function (m) {
        return {
          id: String(m.id), at: m.at, from: m.from || "unknown", name: m.name || (m.from || "unknown").split("@")[0],
          to: m.to || me, subject: m.subject || T("no_subject"), cat: CATS[m.cat] ? m.cat : "other",
          code: m.code || "", snip: m.snip || "", att: m.att || 0, html: !!m.html
        };
      }).sort(function (a, b) { return b.at - a.at; });
      fails = 0;
      announce();
      setStat(T("updated", { t: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) }));
      renderList();
    })
    .catch(function (err) {
      var lim = !!(err && err.limited);
      fails = lim ? 4 : Math.min(fails + 1, 4);
      setStat(lim ? T("st_limited") : T("st_offline"));
    })
    .then(function () { busy = false; tick(); });
}
/* ---------- notifikasi: bunyi + getar ---------- */
function unlockAudio() {
  try {
    if (!actx) { var C = window.AudioContext || window.webkitAudioContext; if (C) actx = new C(); }
    if (actx && actx.state === "suspended") actx.resume();
  } catch (e) {}
}
function beep() {
  if (!actx || actx.state !== "running") return;
  try {
    var t = actx.currentTime;
    [880, 1175].forEach(function (f, i) {
      var o = actx.createOscillator(), g = actx.createGain(), s = t + i * 0.16;
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.18, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.14);
      o.connect(g); g.connect(actx.destination);
      o.start(s); o.stop(s + 0.15);
    });
  } catch (e) {}
}
function notify() {
  if (!alertsOn) return;
  beep();
  try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
}
function paintAlert() {
  var b = $("bAlert"); if (!b) return;
  b.textContent = T(alertsOn ? "alerts_on" : "alerts_off");
  b.setAttribute("aria-pressed", alertsOn ? "true" : "false");
}

function announce() {
  var vis = visible();
  if (known === null) { known = {}; vis.forEach(function (m) { known[m.id] = 1; }); return; }
  var fresh = vis.filter(function (m) { return !known[m.id]; });
  fresh.forEach(function (m) { known[m.id] = 1; });
  if (fresh.length) { lastAct = Date.now(); notify(); }
  if (fresh.length) toast(fresh.length === 1 ? T("new_from", { name: fresh[0].name }) + (fresh[0].code ? T("new_code", { c: fresh[0].code }) : "") : T("new_n", { n: fresh.length }));
}
function nextDelay() {
  var idle = Date.now() - lastAct;
  var d = idle < T_FAST ? POLL : idle < T_MID ? POLL_MID : POLL_SLOW;
  if (document.hidden) d = Math.max(d, POLL_HIDDEN);
  if (fails) d = Math.min(POLL_MAX, d * Math.pow(2, fails));
  return Math.round(d * (0.9 + Math.random() * 0.2)); // sedikit acak agar banyak tab tidak menembak bersamaan
}
function tick() {
  clearTimeout(timer);
  if (!st.local) return;
  // tab disembunyikan: tetap cek pelan selama notifikasi aktif dan belum lewat 10 menit; selebihnya berhenti sampai tab terlihat lagi
  if (document.hidden && (!alertsOn || Date.now() - lastAct > T_HIDDEN)) return;
  if (!document.hidden && Date.now() - lastAct > T_STOP) { paused = true; setStat(T("st_paused")); return; }
  timer = setTimeout(function () {
    if (navigator.onLine === false) { tick(); return; }
    load();
  }, nextDelay());
}
function wake() {
  var now = Date.now(), idle = now - lastAct, was = paused;
  lastAct = now; paused = false;
  if (was || idle > T_FAST) load(); // kembali aktif setelah lama diam: cek segera dan kembali ke ritme cepat
}

/* ---------- events ---------- */
$("bCopy").onclick = function () { copy(addr(), T("t_addr")); };
$("bSecure").onclick = function () { setAddr(rnd()); toast(T("t_new")); };
if ($("bMenu")) $("bMenu").onclick = function () {
  var o = !document.querySelector(".top").classList.contains("nav-open");
  document.querySelector(".top").classList.toggle("nav-open", o); this.setAttribute("aria-expanded", o);
};
$("bMore").onclick = function () {
  var o = !$("tools").classList.contains("open");
  $("tools").classList.toggle("open", o); this.setAttribute("aria-expanded", o);
};
$("bNew").onclick = function () { setAddr(rnd()); toast(T("t_new")); };
$("bRefresh").onclick = function () { load(); };
$("bAlert").onclick = function () {
  alertsOn = !alertsOn;
  try { localStorage.setItem(ALERT_KEY, alertsOn ? "1" : "0"); } catch (e) {}
  paintAlert();
  if (alertsOn) { unlockAudio(); beep(); try { if (navigator.vibrate) navigator.vibrate(80); } catch (e) {} }
  toast(T(alertsOn ? "t_al_on" : "t_al_off"));
  tick();
};
paintAlert();
["pointerup", "click", "keydown", "touchend"].forEach(function (ev) { document.addEventListener(ev, unlockAudio, { passive: true }); });
$("chips").onclick = function (e) {
  var b = e.target.closest ? e.target.closest("button") : null;
  if (!b) return;
  filt = b.dataset.c; sel = null; shown = null; renderList();
};
$("q").oninput = function () { query = this.value; renderList(); };
$("bClear").onclick = function () {
  if (!mails.length) { toast(T("t_empty")); return; }
  if (!window.confirm(T("confirm_clear"))) return;
  st.cut = Math.max.apply(null, mails.map(function (m) { return m.at; }));
  sel = null; shown = null; save(); renderList();
  fetch(q("clear"), { method: "POST" }).then(function () { mails = []; bodies = {}; renderList(); }, function () {});
  toast(T("t_cleared"));
};
$("bBack").onclick = back;
$("vDel").onclick = function () {
  if (sel === null || !cur) return;
  var id = cur.id;
  st.hid.push(sel); sel = null; shown = null; cur = null; save(); renderList(); toast(T("t_deleted"));
  fetch(q("delete", "&id=" + encodeURIComponent(id)), { method: "POST" }).catch(function () {});
};
$("vOtp").onclick = function () { if (cur && cur.code) copy(cur.code, T("t_code", { c: cur.code })); };
$("vRetry").onclick = function () { if (cur) fetchBody(cur); };
$("vImgOn").onclick = function () { imgOK = true; drawBody(); };
$("vSeg").onclick = function (e) {
  var b = e.target.closest ? e.target.closest("button") : null;
  if (!b || !b.dataset.v) return;
  viewMode = b.dataset.v; setSeg(); drawBody();
};
window.addEventListener("resize", function () { clearTimeout(fitT); fitT = setTimeout(fit, 150); });
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && sel !== null && !$("dlg").open) back();
});

var dlg = $("dlg");
function paintDomPick() {
  var pick = $("dlgDom"), txt = $("dlgDomTxt");
  if (DOMAINS.length < 2) { pick.hidden = true; txt.hidden = false; txt.textContent = "@" + st.dom; return; }
  pick.textContent = "";
  DOMAINS.forEach(function (d) { var o = document.createElement("option"); o.value = d; o.textContent = "@" + d; pick.appendChild(o); });
  pick.value = DOMAINS.indexOf(st.dom) > -1 ? st.dom : DOMAINS[0];
  pick.hidden = false; txt.hidden = true;
}
/* Daftar domain dari server; bila gagal tetap memakai domain bawaan. */
function loadDomains() {
  fetch(API + "config").then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
    if (!c || !Array.isArray(c.domains) || !c.domains.length) return;
    var d = c.domains.filter(function (x) { return typeof x === "string" && DOM_RE.test(x); });
    if (!d.length) return;
    DOMAINS = d; DOMAIN = d[0];
    if (st.local && DOMAINS.indexOf(st.dom) < 0) { st.dom = DOMAIN; save(); setAddr(rnd(), DOMAIN); }
  }).catch(function () {});
}
$("bChange").onclick = function () {
  if (typeof dlg.showModal !== "function") {
    var v = (window.prompt(T("prompt_name")) || "").trim().toLowerCase();
    if (NAME_RE.test(v)) setAddr(v); else if (v) toast(T("t_invalid"));
    return;
  }
  $("dlgName").value = ""; $("dlgErr").textContent = ""; weakAck = false; paintDlgStr(); paintOk();
  paintDomPick();
  dlg.showModal(); $("dlgName").focus();
};
var weakAck = false;
function paintOk() { $("dlgOk").textContent = T(weakAck ? "use_anyway" : "use_addr"); }
function paintDlgStr() {
  var v = $("dlgName").value.trim().toLowerCase(), o = $("dlgStr");
  if (!v) { o.textContent = ""; o.className = "str"; return; }
  var lv = NAME_RE.test(v) ? strength(v) : 0;
  o.textContent = T(SEC_KEY[lv]); o.className = "str " + SEC_CLS[lv];
}
$("dlgName").oninput = function () { weakAck = false; $("dlgErr").textContent = ""; paintDlgStr(); paintOk(); };
$("dlgRand").onclick = function () { $("dlgName").value = rnd(); weakAck = false; $("dlgErr").textContent = ""; paintDlgStr(); paintOk(); };
$("dlgCancel").onclick = function () { dlg.close(); };
$("dlgForm").onsubmit = function (e) {
  e.preventDefault();
  var v = $("dlgName").value.trim().toLowerCase();
  if (!NAME_RE.test(v)) { $("dlgErr").textContent = T("err_name"); return; }
  if (strength(v) === 0 && !weakAck) { weakAck = true; $("dlgErr").textContent = T("weak_warn"); paintOk(); return; }
  var pick = $("dlgDom"), dom = (!pick.hidden && DOMAINS.indexOf(pick.value) > -1) ? pick.value : st.dom;
  dlg.close(); setAddr(v, dom); toast(T("t_changed"));
};

document.addEventListener("visibilitychange", function () { if (document.hidden) tick(); else { lastAct = Date.now(); paused = false; load(); } });
window.addEventListener("online", function () { fails = 0; load(); });
["pointerdown", "keydown", "touchstart"].forEach(function (ev) { document.addEventListener(ev, wake, { passive: true }); });
var yr = $("yr"); if (yr) yr.textContent = new Date().getFullYear();

/* ---------- kode QR ---------- */
var qrDlg = $("qrDlg");
$("bQR").onclick = function () {
  var ok = !!window.TMQR && window.TMQR.draw($("qrCv"), addr(), 6);
  $("qrErr").hidden = ok; $("qrCv").hidden = !ok; $("qrSave").hidden = !ok;
  $("qrAddr").textContent = addr();
  if (ok) $("qrSave").href = $("qrCv").toDataURL("image/png");
  if (typeof qrDlg.showModal === "function") qrDlg.showModal(); else toast(addr());
};
$("qrClose").onclick = function () { qrDlg.close(); };

/* ---------- pasang sebagai aplikasi (PWA) ---------- */
var installEv = null;
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEv = e; $("bInstall").hidden = false; });
window.addEventListener("appinstalled", function () { installEv = null; $("bInstall").hidden = true; });
$("bInstall").onclick = function () {
  if (!installEv) return;
  installEv.prompt();
  installEv.userChoice.then(function () { installEv = null; $("bInstall").hidden = true; }, function () {});
};
if ("serviceWorker" in navigator && ORIGIN === "") {
  window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
}

/* ---------- ganti bahasa ---------- */
if (window.TM) window.TM.onChange = function () { paintAlert(); paintSec(); paintDlgStr(); paintOk(); shown = null; renderList(); load(); };

/* ---------- start ---------- */
setStat(T("stat_none"));
if (restore()) { paintAddr(); renderList(); load(); }
else { $("addr").textContent = T("addr_gen"); setAddr(rnd()); }
loadDomains();
})();
