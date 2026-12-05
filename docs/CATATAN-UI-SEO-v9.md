# Catatan perubahan UI + SEO (6 Desember 2026)

Semua perubahan ada di `scripts/build.mjs` dan `assets/site.css` (bagian "v9" di ujung berkas). Jalankan:

    node scripts/build.mjs && node tests/check.mjs

## Yang berubah
| Area | Sebelum | Sesudah |
|---|---|---|
| Urutan beranda EN | Image Compressor di depan, alat Indonesia tercampur | PDF dulu (permintaan tertinggi), lalu gambar, keamanan, teks; alat Indonesia di akhir. Kode BB-xxx tetap |
| Alat unggulan | Image Compressor | Merge PDF |
| Akses cepat | Tidak ada | Baris "Popular" berisi tautan (bisa dirayapi) di beranda EN/ID dan 404 |
| Kartu alat | Tinggi, 3 kolom | Lebih ringkas, 4 kolom di layar lebar |
| Konten beranda | Hanya hero dan kartu | Penjelasan singkat, cara pakai, FAQ (EN dan ID) |
| Data terstruktur beranda | WebSite, Organization | Ditambah FAQPage dan ItemList (semua alat) |
| Title beranda | "Boombastis: free online tools that run in your browser" | "Free Online Tools: PDF, Image, Text & Developer \| Boombastis" dan versi ID |
| Halaman 404 | Polos, tanpa header | Header/footer/tema situs, pencarian, alat populer; noindex, tanpa canonical |
| site.webmanifest | Dasar | id, description, lang, categories, shortcuts (Merge PDF, Compress PDF, Image Compressor, Kalkulator THR). File ini kini dibuat oleh build, jangan diedit manual |

## Catatan teknis
- `section` di CSS situs disembunyikan kecuali punya kelas `on`; bagian baru memakai `on`.
- FAQ beranda dan JSON-LD FAQPage berasal dari satu sumber (`HOME_SEO` di build.mjs), jadi selalu sama.
- Saran berikutnya: versi Bahasa Indonesia untuk alat PDF (Gabung PDF, Kompres PDF, JPG ke PDF). Perlu menerjemahkan sekitar 46 pesan di `assets/pdf.js`.
