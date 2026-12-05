# Boombastis: SEO + pindah Supabase (5 Desember 2026)

Salin berkas di zip ke repo (timpa), lalu di terminal Codespace:

    node scripts/build.mjs && node tests/check.mjs
    git add -A && git commit -m "SEO pass + helper pindah Supabase" && git push

Hasil tes di sini: build 49 halaman, check.mjs "50 pages, 41 tools checked: OK", 0 JSON-LD rusak. `tests/smoke.py` (Playwright) tidak dijalankan.

## Kondisi awal (sudah bagus)
Canonical, hreflang EN/ID, sitemap dengan lastmod yang akurat, robots.txt, FAQPage/HowTo/WebApplication, IndexNow, title dan deskripsi unik di semua halaman, satu H1 per halaman.

## Yang diperbaiki
| Masalah | Perbaikan |
|---|---|
| Nama schema terpotong: "Password", "QR Code", "IP &amp; DNS Checker" | Memakai H1 lengkap ("Password Generator", dst) |
| 22 halaman alat berbahasa Inggris tanpa BreadcrumbList | Ditambahkan otomatis (47 dari 49 halaman kini punya) |
| Home punya 41 `h2` untuk kartu alat | Kartu jadi `h3` |
| Deskripsi home 222 karakter (terpotong di Google) | 150 karakter |
| 8 title terlalu panjang (69 sampai 81 karakter), About/Contact menulis "Boombastis" dua kali | Dipangkas / ditulis ulang |
| 3 deskripsi pendek (88 sampai 104 karakter) | Dilengkapi |
| Tidak ada `max-image-preview`, `og:image:alt`, `twitter:title` | Ditambahkan |
| Organization tanpa logo | `logo` ditambahkan |
| Deploy ikut menerbitkan `.bak-apply-*`, `docs/`, `supabase/`, `apply-changes.sh`, `site.config.json` | Dikecualikan di `pages.yml` |

## Perlu kakak lakukan sendiri (tidak bisa lewat kode)
1. **Google Search Console**: tambahkan boombastis.gowithdme.com, kirim `sitemap.xml`, lalu minta pengindeksan untuk home dan 5 alat utama. IndexNow hanya untuk Bing/Yandex (`node scripts/indexnow.mjs --new` setelah deploy).
2. **Domain lama boombastis.my.id**: repo yang kakak upload masih berisi HTML dengan canonical `.my.id` (hasil build lama). Setelah rebuild sudah benar semua. Pasang redirect 301 dari `.my.id` ke domain baru lewat Cloudflare, dan pakai Change of Address di Search Console.
3. **Backlink dan konten**: ini yang paling menentukan peringkat. Tautkan dari gowithdme.com (footer / blog) ke halaman alat yang relevan, mis. Kalkulator THR dan Kompres Foto.
4. Hapus dari repo: `git rm -r .bak-apply-20261107-052900 apply-changes.sh`.
5. Email kontak di situs memakai calvfinka@yahoo.com. Pertimbangkan email domain sendiri agar lebih tepercaya.

## Pindah Supabase
Lihat bagian "Pindah ke Supabase akun sendiri" di README. Ringkasnya: proyek baru, jalankan `supabase/00-setup-semua.sql`, buat user admin, lalu `node scripts/set-supabase.mjs URL KEY`.
Proyek Supabase lama (fvvkpiwvgroczgzlnnfi) tidak ada di akun kakak, jadi data lama (skor leaderboard, statistik pengunjung) tidak ikut pindah.
