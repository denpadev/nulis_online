# ✍️ Nulis Online

**Tulis tangan digital, tanpa pegal.** Ketik catatanmu, pilih dari 37 font tulisan
tangan dan 7 kertas (buku bergaris, folio, HVS), atur warna tinta, lalu unduh
hasilnya sebagai PNG hingga 1800px.

Dibuat dan dirawat oleh **[denpadev](https://github.com/denpadev)**.

---

## ✨ Fitur v2.0.0

- **Live preview instan** — setiap ketikan langsung tergambar di atas kertas.
- **37 font tulisan tangan** — dimuat _on-demand_ (hanya font yang dipilih), tidak membebani halaman.
- **7 pilihan kertas** dengan preset posisi per kertas agar tulisan duduk tepat di atas garisnya.
- **Warna tinta berfungsi penuh** — palet (hitam, biru pulpen, merah, dll.) + pemilih warna kustom.
- **Ukuran tulisan & spasi baris** dapat diatur; ukuran mengikuti kertas secara otomatis.
- **Unduh PNG** 600px / HD 1200px / Ultra 1800px, nama file otomatis dari namamu.
- **Draf tersimpan otomatis** di `localStorage` (nama, kelas, teks, font, kertas, tinta).
- **Tanggal Bahasa Indonesia** otomatis dari penanggalan sistem (format `id-ID`).
- **Tema terang/gelap**, responsif penuh di HP, dan dapat diakses keyboard
  (`Ctrl+Enter` / `Ctrl+S` untuk mengunduh).

## 🚑 Patch v2.0.1 — perbaikan bug tersembunyi

Hasil audit lanjutan (dibuktikan dengan uji otomatis + browser):

- **Kepala surat menabrak tanggal**: nama/kelas yang panjang kini diperkecil otomatis bersama tanggalnya, dan dipotong elipsis hanya sebagai jalan terakhir — tidak lagi meluber/menimpah.
- **Mata pelajaran menabrak isi** di kertas polos (HVS): isi digeser ke bawah melewati baris kepala bila perlu.
- **Teks berlebih terpotong diam-diam**: kini ada peringatan kuning di pratinjau *dan* toast saat mengunduh.
- **Ukuran tulisan buatanmu direset paksa** setiap ganti kertas → kini ukuran manual dipertahankan.
- **Tanggal yang dikosongkan dihidupkan kembali** diam-diam → kini dihormati; tanggal kalender tidak nyata (mis. `2026-02-30`) juga ditolak.
- **Tombol “+” warna kustom miring** (spesifisitas CSS kalah oleh `.field label`) → kini tepat di tengah & fokus keyboard terlihat.
- **Race saat mengunduh**: hasil unduhan kini memakai potret pilihan saat tombol ditekan, dobel-klik/`Ctrl+Enter` tidak menumpuk, dan ada fallback `toDataURL` bila `toBlob` gagal.

## 🧱 Teknologi

Sengaja dibuat seringan mungkin — **tanpa framework frontend, tanpa build step**:

| Bagian | Teknologi |
| --- | --- |
| Server | Node.js + Express 4 (+ `compression`) |
| Antarmuka | HTML semantik + satu file CSS custom (system font stack) |
| Editor | Vanilla JS + Canvas 2D API (pengganti p5.js) |
| Font | FontFace API, dimuat saat dipilih saja |
| Deploy | Vercel (statis dari `public/`) atau server Node mana pun |

Total dependensi produksi hanya **2 paket**. Bandingkan dengan versi lama yang
memuat jQuery, Bootstrap, Tailwind CDN, p5, dan Boxicons sekaligus.

## 🚀 Menjalankan lokal

Syarat: Node.js ≥ 18.

```bash
git clone https://github.com/denpadev/nulis-online.git
cd nulis-online
npm install
npm start          # http://localhost:8080
```

Mode pengembangan (auto-restart): `npm run dev`

## ✅ Pengujian

```bash
npm test
```

Menjalankan pemeriksaan sintaks, uji fungsi teks/tanggal, verifikasi bahwa
semua 37 font & 7 kertas benar-benar ada, dan uji HTTP (`/`, `/nulis`,
`/healthz`, aset, serta halaman 404).

## ☁️ Deploy ke Vercel

Proyek ini sudah siap Vercel: `vercel.json` menyajikan `public/` sebagai aset
statis dan hanya me-rewrite `/nulis` → `index.html` serta
`/healthz` → fungsi server. Cukup import repo ini di Vercel, tanpa pengaturan
tambahan.

Di server Node biasa, `npm start` sudah cukup (port dari env `PORT`, default 8080).

## 📁 Struktur proyek

```
nulis-online/
├── index.js            # server Express (statis + /healthz + 404)
├── vercel.json         # rewrite untuk deploy Vercel
├── package.json
├── public/
│   ├── index.html      # halaman utama + editor
│   ├── 404.html
│   ├── css/style.css   # seluruh desain (terang/gelap, responsif)
│   ├── js/app.js       # editor: canvas, font, tinta, unduhan, draf
│   ├── js/theme.js     # tema anti-kedip sebelum paint pertama
│   ├── fonts/          # 37 font tulisan tangan (.ttf/.otf)
│   └── assets/         # 7 gambar kertas (600×894) + favicon
└── test/smoke.test.js  # uji otomatis (npm test)
```

## 🛠️ Perbaikan dari v1

- Kode JS yang ter-obfuscate diganti kode bersih & terawat.
- `api.countapi.xyz` yang sudah mati diganti statistik lokal.
- Datepicker Bootstrap/jQuery rusak diganti `<input type="date">` native + format `id-ID`.
- Pilihan “Warna Tinta” yang sebelumnya mati (hanya hitam) kini berfungsi penuh.
- Canvas p5 dibuat ulang setiap ganti font (bocor) diganti satu canvas Canvas 2D.
- Race condition font (teks tergambar sebelum font selesai dimuat) diperbaiki dengan `FontFace.load()`.
- Unduhan rapuh (event sintetis) diganti `canvas.toBlob()`.
- Script `npm run zaa` yang menunjuk file `bin/www` yang tidak ada diganti `npm start`/`npm run dev`.
- Handler error lama selalu membalas 200; kini 404 dengan halaman & status yang benar.
- Eksposur folder `/ftp` via `serve-index` dari GitHub dihapus.
- Pratinjau mobile yang rusak oleh hack `scale-50 -mt-52` diganti canvas responsif.

## 📄 Lisensi

GPL-3.0 — lihat [LICENSE](LICENSE).

---

© 2026 Nulis Online · oleh **denpadev**
