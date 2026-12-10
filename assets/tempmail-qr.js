/* Pembuat kode QR kecil tanpa dependensi (mode byte, koreksi galat M, versi 1-10).
   Algoritma standar ISO/IEC 18004. Dipakai untuk menampilkan alamat email sebagai QR. */
(function () {
"use strict";
var ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];  // codeword koreksi per blok (level M)
var BLK = [-1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5];            // jumlah blok (level M)

function rawModules(v) {
  var r = (16 * v + 128) * v + 64;
  if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
  return r;
}
function dataWords(v) { return Math.floor(rawModules(v) / 8) - ECC[v] * BLK[v]; }
function bit(x, i) { return ((x >>> i) & 1) !== 0; }

function gfMul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
function rsDiv(deg) {
  var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1);
  var root = 1;
  for (var k = 0; k < deg; k++) {
    for (var j = 0; j < r.length; j++) { r[j] = gfMul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
    root = gfMul(root, 2);
  }
  return r;
}
function rsRem(data, div) {
  var res = div.map(function () { return 0; });
  data.forEach(function (b) {
    var f = b ^ res.shift(); res.push(0);
    div.forEach(function (c, i) { res[i] ^= gfMul(c, f); });
  });
  return res;
}

function utf8(s) { return Array.prototype.slice.call(unescape(encodeURIComponent(s))).map(function (c) { return c.charCodeAt(0); }); }

function encode(text) {
  var bytes = utf8(text), ver = 0;
  for (var v = 1; v <= 10; v++) {
    var need = 4 + (v < 10 ? 8 : 16) + bytes.length * 8;
    if (need <= dataWords(v) * 8) { ver = v; break; }
  }
  if (!ver) return null;
  var bits = [];
  function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
  put(4, 4); put(bytes.length, ver < 10 ? 8 : 16);
  bytes.forEach(function (b) { put(b, 8); });
  var cap = dataWords(ver) * 8;
  put(0, Math.min(4, cap - bits.length));
  while (bits.length % 8) bits.push(0);
  for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
  var data = [];
  for (var i = 0; i < bits.length; i += 8) { var x = 0; for (var j = 0; j < 8; j++) x = (x << 1) | bits[i + j]; data.push(x); }

  // bagi ke blok, hitung koreksi galat, lalu selang-seling
  var nb = BLK[ver], eccLen = ECC[ver], raw = Math.floor(rawModules(ver) / 8);
  var nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDiv(eccLen), blocks = [];
  for (var b = 0, k = 0; b < nb; b++) {
    var dat = data.slice(k, k + shortLen - eccLen + (b < nShort ? 0 : 1)); k += dat.length;
    var ecc = rsRem(dat, div);
    if (b < nShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  var all = [];
  for (var c = 0; c < blocks[0].length; c++) blocks.forEach(function (blk, bi) { if (c !== shortLen - eccLen || bi >= nShort) all.push(blk[c]); });

  // gambar modul
  var size = ver * 4 + 17, m = [], fn = [];
  for (var y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
  function setFn(x, y, d) { m[y][x] = d; fn[y][x] = true; }
  for (var t = 0; t < size; t++) { setFn(6, t, t % 2 === 0); setFn(t, 6, t % 2 === 0); }
  [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (p) {
    for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
      var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = p[0] + dx, yy = p[1] + dy;
      if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
    }
  });
  var pos = [];
  if (ver > 1) {
    var na = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2;
    pos = [6]; for (var q = size - 7; pos.length < na; q -= step) pos.splice(1, 0, q);
  }
  pos.forEach(function (a, i) { pos.forEach(function (b2, j) {
    if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0)) return;
    for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setFn(a + dx, b2 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }); });
  function fmt(mask) {
    var d = mask, r = d; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    var bs = ((d << 10) | r) ^ 0x5412, i2;
    for (i2 = 0; i2 <= 5; i2++) setFn(8, i2, bit(bs, i2));
    setFn(8, 7, bit(bs, 6)); setFn(8, 8, bit(bs, 7)); setFn(7, 8, bit(bs, 8));
    for (i2 = 9; i2 < 15; i2++) setFn(14 - i2, 8, bit(bs, i2));
    for (i2 = 0; i2 < 8; i2++) setFn(size - 1 - i2, 8, bit(bs, i2));
    for (i2 = 8; i2 < 15; i2++) setFn(8, size - 15 + i2, bit(bs, i2));
    setFn(8, size - 8, true);
  }
  fmt(0);
  if (ver >= 7) {
    var rem = ver; for (var z = 0; z < 12; z++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
    var vb = (ver << 12) | rem;
    for (var e = 0; e < 18; e++) { var col = bit(vb, e), a2 = size - 11 + e % 3, b3 = Math.floor(e / 3); setFn(a2, b3, col); setFn(b3, a2, col); }
  }
  var n = 0;
  for (var right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var vert = 0; vert < size; vert++) for (var jj = 0; jj < 2; jj++) {
      var x2 = right - jj, up = ((right + 1) & 2) === 0, y2 = up ? size - 1 - vert : vert;
      if (!fn[y2][x2] && n < all.length * 8) { m[y2][x2] = bit(all[n >>> 3], 7 - (n & 7)); n++; }
    }
  }
  function mask(k) {
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      var inv;
      switch (k) {
        case 0: inv = (x + y) % 2 === 0; break;
        case 1: inv = y % 2 === 0; break;
        case 2: inv = x % 3 === 0; break;
        case 3: inv = (x + y) % 3 === 0; break;
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
        case 5: inv = x * y % 2 + x * y % 3 === 0; break;
        case 6: inv = (x * y % 2 + x * y % 3) % 2 === 0; break;
        default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0;
      }
      if (!fn[y][x] && inv) m[y][x] = !m[y][x];
    }
  }
  function penalty() {
    var p = 0, y, x, run, i;
    for (var tr = 0; tr < 2; tr++) for (y = 0; y < size; y++) {
      run = 1;
      for (x = 1; x < size; x++) {
        var cur = tr ? m[x][y] : m[y][x], prev = tr ? m[x - 1][y] : m[y][x - 1];
        if (cur === prev) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
      }
    }
    for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
    var dark = 0; for (y = 0; y < size; y++) for (i = 0; i < size; i++) if (m[y][i]) dark++;
    p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return p;
  }
  var best = 0, bestP = Infinity;
  for (var k2 = 0; k2 < 8; k2++) { mask(k2); fmt(k2); var pp = penalty(); if (pp < bestP) { bestP = pp; best = k2; } mask(k2); }
  mask(best); fmt(best);
  return { size: size, modules: m };
}

/* Gambar ke <canvas>: modul gelap di atas latar putih agar mudah dipindai di tema apa pun. */
function draw(canvas, text, px) {
  var q = encode(text); if (!q) return false;
  var quiet = 4, scale = px || 6, n = q.size + quiet * 2;
  canvas.width = canvas.height = n * scale;
  var c = canvas.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = "#000";
  for (var y = 0; y < q.size; y++) for (var x = 0; x < q.size; x++) if (q.modules[y][x]) c.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
  return true;
}
window.TMQR = { encode: encode, draw: draw };
})();
