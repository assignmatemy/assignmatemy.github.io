# AssignMate

Studio penulisan tugasan, laporan dan tesis untuk pelajar, dalam **Bahasa Melayu dan English**.
Boleh dipasang di telefon dan laptop sebagai app (PWA).

## Ciri

| Alat | Fungsi |
|---|---|
| Editor ala Word | Gaya tajuk, fon, jadual, gambar, kapsyen bernombor, jadual kandungan automatik, margin tesis, eksport Word |
| Rujukan & sitasi | APA 7, Harvard, MLA 9, IEEE, Chicago (pengarang-tarikh) |
| Cari rujukan | Crossref (jurnal), Open Library (buku), pautan Google Scholar, isi automatik dari DOI |
| Semak AI | Skor gaya 0–100 berdasarkan frasa klise (BM & EN), ritma ayat dan kosa kata, dengan serlahan |
| Natural Writing | Ringkaskan frasa klise tanpa internet; sitasi dan nombor kekal |
| Rephrase | Arahan siap untuk ChatGPT, Claude, Gemini, Copilot; semak nombor dan sitasi selepas tampal |
| Outline & templat | Tugasan, laporan, tesis 5 bab; alih dan tukar nama tajuk |
| Cadangan penulisan | Ayat panjang, frasa berjela, bahasa tidak formal, ayat pasif, kebolehbacaan |
| Simpan automatik | Disimpan dalam `localStorage` pelayar |

## Struktur

```
assignmate/
├── index.html            # Halaman utama + studio (#studio)
├── css/style.css         # Semua gaya
├── js/i18n.js            # Kamus BM → EN
├── js/app.js             # Logik app
├── sw.js                 # Service worker (guna tanpa internet)
├── manifest.webmanifest  # Tetapan app (PWA)
├── icons/                # Ikon app
└── netlify.toml          # Tetapan Netlify
```

Tiada build step dan tiada dependency. Hanya HTML, CSS dan JavaScript biasa.

## Jalankan di komputer

```bash
cd assignmate
python3 -m http.server 8080
# buka http://localhost:8080
```

Buka melalui server (bukan klik dua kali fail) supaya carian rujukan berfungsi.

## Deploy ke Netlify

1. Push repository ini ke GitHub.
2. Di Netlify: **Add new site → Import an existing project →** pilih repo ini.
3. Build command: kosongkan. Publish directory: `.`
4. Deploy. Selepas dibuka di telefon, pilih **Add to Home Screen** untuk pasang sebagai app.

## Pasang sebagai app (PWA)

- **Android (Chrome):** menu ⋮ → *Install app*.
- **iPhone (Safari):** butang Share → *Add to Home Screen*.

Selepas mengemas kini fail, tukar `VERSION` dalam `sw.js` (contoh `assignmate-v2`) supaya pengguna menerima versi baharu.

## Tambah terjemahan

Semua teks antara muka ditulis dalam BM. Untuk menambah versi English, tambah pasangan dalam `js/i18n.js`:

```js
"Teks dalam BM": "English text",
```

## Akaun & bayaran (Supabase)

- `supabase/schema.sql`: jalankan sekali di Supabase → SQL Editor. Ia mencipta jadual `am_profiles`, `am_payments`, `am_documents`, `am_admins` dan storan resit `am-receipts`.
- `js/config.js`: URL projek, kunci *publishable*, harga, gambar QR, no. WhatsApp admin.
- Gambar QR DuitNow: letak di `images/duitnow-qr.png`.
- Aliran: **Daftar** (`#akaun`) → **Bayar & muat naik resit** (`#bayar`) → admin sahkan di **`#admin`** → studio dibuka, dan dokumen disimpan ke akaun.
- Tambah admin baharu: `insert into public.am_admins (email) values ('emel@contoh.com');`

## Langkah seterusnya (asal)

- Akaun pengguna dan log masuk melalui kod e-mel
- Pembayaran (contoh DuitNow QR) dan pengesahan resit
- Simpan dokumen ke akaun supaya boleh disambung di peranti lain

Supabase atau Firebase sesuai untuk ketiga-tiganya.

## Nota penggunaan

Skor gaya AI ialah anggaran untuk membantu pelajar menulis dengan lebih semula jadi. Ia bukan keputusan mana-mana pengesan AI universiti. Gunakan AssignMate untuk menulis dan memperhalusi karya sendiri, mengikut polisi AI institusi masing-masing.
