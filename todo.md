# Project TODO

- [x] Terapkan branding persis `mrzkyzdnii-akinator` pada metadata, header, hero, dan permainan.
- [x] Bangun halaman utama dengan hero distopia system failure dan CTA mulai permainan.
- [x] Implementasikan sesi Akinator di backend melalui tRPC dengan `@aqul/akinator-api`.
- [x] Sediakan prosedur tRPC untuk memulai sesi, menjawab, mundur, dan menghentikan sesi.
- [x] Pastikan seluruh komunikasi API permainan hanya melalui backend tRPC.
- [x] Tampilkan pertanyaan berbahasa Indonesia dengan nomor, progress bar, dan lima jawaban.
- [x] Tambahkan tombol Kembali dan Berhenti dengan state loading serta error handling.
- [x] Tampilkan layar hasil dengan foto, nama, dan deskripsi karakter dalam Bahasa Indonesia.
- [x] Terapkan visual retro-futuristik system failure: scanline, chromatic aberration, monospace error code, bracket geometris, dan digital noise.
- [x] Tambahkan animasi transisi pertanyaan, progress, kartu hasil, dan interaksi tombol yang menghormati prefers-reduced-motion.
- [x] Pastikan layout mobile-first nyaman di ponsel dan desktop.
- [x] Tambahkan `vercel.json` dengan routing menuju server Node.js.
- [x] Tambahkan pengujian Vitest untuk prosedur permainan dan validasi alur utama.
- [x] Jalankan typecheck, test, build, dan verifikasi screenshot desktop/mobile.
- [x] Buat satu checkpoint akhir setelah semua fitur tervalidasi.

## Follow-up verifikasi

- [x] Tampilkan branding `mrzkyzdnii-akinator` secara jelas di hero section.
- [x] Gate animasi Framer Motion dengan prefers-reduced-motion.
- [x] Perjelas konfigurasi Vercel untuk server Node.js dan dokumentasikan batasan routing.
- [x] Tambahkan pengujian mocking untuk alur sukses start, answer, back, dan pemetaan hasil.
- [x] Simpan checkpoint akhir setelah follow-up selesai.

## Validasi terakhir

- [x] Gate animasi progress bar Framer Motion saat prefers-reduced-motion aktif.
- [x] Tambahkan dokumentasi singkat konfigurasi routing Vercel dan batasan server Node.js.
- [x] Tambahkan asersi sukses khusus untuk `akinator.start()`.
- [x] Simpan checkpoint final setelah seluruh validasi terakhir selesai.

## Arsip distribusi

- [ ] Buat ZIP proyek tanpa `node_modules`, cache, dan hasil build sementara.
- [ ] Verifikasi isi ZIP dan lampirkan kepada pengguna.
