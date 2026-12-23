# Karcis — Frontend

Antarmuka web untuk backend **Karcisdotcom**: pemesanan tiket pesawat demo dengan alur pencarian → kunci harga → data penumpang → pembayaran simulasi → e-tiket → pembatalan/refund.

## Stack

- React 19 + TypeScript + Vite
- React Router (routing)
- TanStack Query (server state)
- Lucide (ikon) + `qrcode.react` (QR e-tiket)
- CSS design system khusus (tanpa framework UI)
- Font lokal via `@fontsource-variable` (Bricolage Grotesque, DM Sans, JetBrains Mono)

## Konfigurasi

Default koneksi sudah diarahkan ke stack Karcis yang berjalan di port alternatif:

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:23101` | Origin backend, tanpa `/api` |
| `VITE_MAILPIT_URL` | `http://localhost:28125` | UI Mailpit untuk email verifikasi demo |

Jika backend berjalan di alamat lain, salin `.env.example` menjadi `.env` lalu sesuaikan nilainya.

## Menjalankan

Prasyarat: Node.js 20+ dan backend Karcis sudah aktif.

```bash
npm install
npm run dev
```

Buka **http://localhost:5174**.

> Port sengaja memakai `5174` karena `5173` dipakai proyek lain di mesin ini. Port diatur di `vite.config.ts` dengan `strictPort: true`, jadi frontend tidak akan diam-diam pindah port.

Perintah lain:

```bash
npm run typecheck   # cek TypeScript
npm run build       # build produksi ke dist/
npm run preview     # preview build di http://localhost:4173
```

## Halaman

| Rute | Fungsi |
| --- | --- |
| `/` | Beranda, pencarian penerbangan, rute demo |
| `/search` | Hasil pencarian, sort, pagination, rute demo |
| `/flights/:scheduleId` | Detail harga dan mulai booking |
| `/checkout/:code` | Data penumpang, hitung mundur hold, pembayaran simulasi |
| `/orders` | Daftar pesanan dengan filter status |
| `/orders/:code` | Detail pesanan, pembayaran, refund, pembatalan |
| `/orders/:code/ticket` | E-tiket siap cetak dengan QR |
| `/login`, `/register` | Autentikasi |
| `/profile` | Profil dan ubah password |

## Catatan data demo

- Jadwal flight bawaan backend bertanggal **20–21 Desember 2026**. UI menyediakan tombol rute demo agar data tersebut mudah dijelajahi. Tanggal lain bisa dicari, tetapi hasilnya kosong bila tidak ada jadwal.
- Field harga `*_cents` dari backend berisi nominal Rupiah utuh (mis. `850000` → **Rp 850.000**), sehingga UI menampilkan nilai apa adanya tanpa dibagi 100.
- Pembayaran, refund, dan penerbitan tiket sepenuhnya simulasi. Jangan gunakan data pribadi asli.
- Satu booking hanya untuk satu penerbangan; alur round-trip tidak digabung dalam satu checkout.
- Email verifikasi dikirim ke Mailpit; pada konfigurasi demo, pengguna tetap bisa masuk sebelum verifikasi.

## Struktur singkat

```text
src/
├── components/   # Layout, pencarian, kartu penerbangan, komponen UI
├── lib/          # Klien API, tipe DTO, format, auth store, katalog bandara
├── pages/        # Halaman per rute
├── App.tsx       # Definisi router
├── main.tsx      # Entry, QueryClient, font
└── styles.css    # Token desain dan seluruh styling
```
