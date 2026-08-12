# Deployment ke Vercel

`vercel.json` mengarahkan request tRPC pada `/api/trpc/*` ke `api/index.ts`. Handler ini menjalankan Express tanpa memanggil `listen()`, memasang middleware tRPC, menyajikan aset dari `dist/public`, lalu menangani halaman aplikasi.

Proyek ini menggunakan **npm**, bukan pnpm. Repository tidak boleh menyertakan `pnpm-lock.yaml`, karena keberadaan file tersebut membuat Vercel otomatis memilih pnpm walaupun `vercel.json` berisi `npm install`.

Jalankan atau gunakan pengaturan berikut:

```text
Install Command: npm install
Build Command: npm run build
Output Directory: dist/public
Node.js Version: 22.x
```

Konfigurasi `.npmrc` mengaktifkan `legacy-peer-deps=true` karena salah satu plugin build memiliki peer dependency Vite versi lama. `package-lock.json` harus di-commit agar versi dependency tetap konsisten.

Sesi permainan disimpan di memori proses server, sehingga sesi tidak dimaksudkan untuk dipulihkan lintas cold start atau perpindahan instance. Untuk permainan normal dalam satu sesi browser, seluruh komunikasi tetap melewati tRPC di backend.
