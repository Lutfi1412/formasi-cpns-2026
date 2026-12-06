# Memory — Proses Scraping Data Formasi CPNS SSCASN

Dokumen ini mencatat langkah-langkah yang sudah dilakukan untuk menemukan sumber data dan
membangun `scraping.js`. Tujuannya supaya proses investigasi tidak perlu diulang dari nol
kalau ke depannya struktur website/API berubah.

---

## 1. Membuka halaman daftar formasi

Halaman sumber: `https://sscasn.bkn.go.id/daftar-formasi/`

Pemeriksaan awal dengan curl:

```bash
curl -I -L https://sscasn.bkn.go.id/daftar-formasi/
curl -L https://sscasn.bkn.go.id/daftar-formasi/ -o daftar-formasi.html
```

Hasil:
- Status `200`, HTML hanya ~19–21 KB.
- Header `Content-Security-Policy` menyebutkan host API yang diizinkan:
  `connect-src 'self' https://dev-api-rekrutmen.bkn.go.id https://api-rekrutmen.bkn.go.id ...`
  → Ini petunjuk pertama bahwa data diambil dari `api-rekrutmen.bkn.go.id`.
- Website dibuat dengan **Astro** (`<meta name="generator" content="Astro ...">`).
  Tabel formasi **tidak** ada di HTML server-side; datanya di-fetch di browser (client-side).

## 2. Menemukan endpoint API

Di HTML ada komponen Astro island:

```html
<astro-island component-url="/_astro/DaftarFormasi.C-AU4ZtS.js" ...>
```

Script komponen diunduh lalu dianalisis:

```bash
curl -L https://sscasn.bkn.go.id/_astro/DaftarFormasi.C-AU4ZtS.js -o daftarformasi.js
```

Karena file-nya minified 1 baris, isinya di-pretty-print lalu dicari string `fetch`/`api`.
Ditemukan konstanta basis URL dan endpoint:

```js
var H = `https://api-rekrutmen.bkn.go.id`;
var he = `${H}/portal/api/event`;   // daftar event
var U  = `${H}/portal/api/spf`;     // daftar formasi per event: `${U}/${event_id}`
```

## 3. Uji endpoint dengan curl

Percobaan pertama **403 Forbidden** karena header tidak lengkap. Setelah menambahkan
`Origin`, `Referer`, `Accept`, dan `User-Agent` seperti browser, respons menjadi `200`.

```bash
curl -s -L "https://api-rekrutmen.bkn.go.id/portal/api/event" \
  -H "Accept: application/json, text/plain, */*" \
  -H "Origin: https://sscasn.bkn.go.id" \
  -H "Referer: https://sscasn.bkn.go.id/" \
  -H "User-Agent: Mozilla/5.0 ... Chrome/142.0.0.0 Safari/537.36"
```

### Daftar event (`/portal/api/event`)

```json
{"status":200,"error":false,"message":"success","data":[
  {"event_id":"01a10b29-e7be-70f1-bf52-9abbb8d40000","nama_event":"Seleksi CASN Guru Agama Sekolah Rakyat 2026"},
  {"event_id":"01a1f6d0-b9de-7098-8ffc-ea929f5ad285","nama_event":"Seleksi CASN Nasional 2026"},
  {"event_id":"2a088b36-5cfe-40b5-ba85-331076b90411","nama_event":"Seleksi CASN Sekolah Rakyat 2026"}
]}
```

### Formasi per event (`/portal/api/spf/{event_id}`)

Contoh ukuran respons:
- Guru Agama Sekolah Rakyat: ~1 MB, 258 formasi
- Nasional: ~54 MB, 21.429 formasi  (perlu waktu cukup lama, gunakan timeout besar)
- Sekolah Rakyat: ~4,5 MB, 1.754 formasi

Struktur respons: `{ status, error, message, data: [ ...formasi ] }`.
Setiap formasi punya field (antara lain):
`id, event_id, nama_event, rekrutmen_id, instansi, jenis_pengadaan, jenis_formasi,
periode, jabatan_kode, nama_jabatan, group_pendidikan, nama_pendidikan, lokasi_formasi,
is_disabilitas, jumlah, usia_min, usia_max, jobdesc, penghasilan_min, penghasilan_max,
is_butuh_str, persyaratan[]`.

## 4. Memahami field `nama_pendidikan`

Field ini bisa berisi **beberapa jurusan sekaligus**, dipisah dengan `|` atau `/`, dan
kadang ada tanda kurung `(...)` yang di dalamnya juga memakai `|`/`/`.

Contoh:
```
"S-1 ADMINISTRASI NEGARA | S-1 MANAJEMEN | S-1 PSIKOLOGI | S-1 MANAJEMEN SUMBER DAYA MANUSIA"
```

Melihat kode frontend (`function de(...)`), pemisahan dilakukan di luar tanda kurung:
karakter `|` atau `/` dianggap pemisah **hanya jika** kedalaman kurung = 0. Logika ini
diadaptasi ke `pisahkanNamaPendidikan()` di `scraping.js`.

## 5. Filter yang dipakai

Fokus permintaan: pendidikan **S-1 Teknik Informatika** dan **S-1 Psikologi** (persis sama,
bukan variasi lain seperti D-III/D-IV/S-2 atau "Sistem Informasi").

Cara: setiap bagian pendidikan dinormalisasi (`trim`, upper-case, spasi rapat), lalu
dibandingkan dengan daftar target `["S-1 TEKNIK INFORMATIKA", "S-1 PSIKOLOGI"]`.
Formasi dianggap cocok jika minimal satu bagian pendidikan-nya sama dengan target.

Hasil scraping (5 Desember 2026, dari 3 event, total 23.441 formasi mentah):
- **S-1 Teknik Informatika: 939 formasi** (total kebutuhan 4.374 orang, 18 instansi)
- **S-1 Psikologi: 342 formasi** (total kebutuhan 2.653 orang, 16 instansi)

## 6. Output

- `data-formasi/informatika.json` → `{ total, data: [...] }`
- `data-formasi/psikologi.json` → `{ total, data: [...] }`

Tiap objek di `data` adalah formasi yang sudah diringkas (field penting saja) dan
ditambah `pendidikan_relevan` (bagian pendidikan yang cocok). `total` = jumlah formasi,
supaya mudah memantau kalau formasi bertambah.

## 7. Script reusable

`scraping.js` melakukan semua alur di atas otomatis (ambil event → ambil formasi →
filter → tulis JSON). Cukup jalankan `node scraping.js` kapan saja untuk refresh data.

## Catatan / potensi masalah

- Endpoint membutuhkan header mirip browser; tanpa `Origin`/`Referer` hasilnya 403.
- Event "Nasional" besar (~54 MB); beri waktu & memori cukup, dan jangan set timeout curl
  kecil. Script memakai `fetch` bawaan Node sehingga mengikuti timeout default OS.
- Bisa muncul event baru kapan saja; script otomatis mengambil **semua** event dari
  `/portal/api/event`, jadi tidak perlu hardcode event id.
- `jumlah` = jumlah kebutuhan/formasi untuk jabatan tsb, bukan jumlah pelamar.

---

# Memory — Task 2: Membangun Website (React + Tailwind)

Dokumen bagian ini mencatat pekerjaan membangun antarmuka web untuk menampilkan dan
memfilter hasil scraping. Proyek diubah menjadi aplikasi **Vite + React 19 + TypeScript +
Tailwind CSS v4**.

## 1. Meninjau data & struktur

- Dua berkas data: `src/assets/data-scraping/data-formasi/informatika.json` (939 formasi)
  dan `psikologi.json` (342 formasi), format `{ total, data: [...] }`.
- Field penting: `jenis_formasi, instansi, nama_jabatan, nama_pendidikan, pendidikan_relevan,
  lokasi_formasi, jumlah, penghasilan_min, penghasilan_max, usia_min, usia_max, jobdesc,
  persyaratan[]` (array `{ nama, wajib }`).
- `nama_pendidikan` berisi beberapa jurusan dipisah `|` / `/`, kadang ada `(...)`.
  Fungsi `pisahkanNamaPendidikan` mereplikasi logika frontend SSCASN (pisah hanya di luar
  kurung) untuk menghitung "jumlah jurusan terbuka".
- Tidak ada field wajib yang null (jumlah, gaji, lokasi, jabatan, persyaratan semua terisi).

## 2. Keputusan desain

- **Formasi disabilitas disembunyikan** sesuai permintaan. Sinyal paling andal adalah
  `jenis_formasi === "PENYANDANG DISABILITAS"` (flag `is_disabilitas` ternyata berisik,
  banyak `UMUM` juga bernilai `1`). Penyaringan dilakukan di `muatDataFormasi.ts`.
- Karena disabilitas disembunyikan, **denominator** "X dari Y" memakai jumlah yang
  **ditampilkan** (865 informatika / 329 psikologi) supaya saat reset menjadi "865 dari 865"
  (atau "329 dari 329") yang konsisten. Total asli JSON tetap dibaca (`totalAsliJson`) bila
  nanti dibutuhkan. Nilai `total` di JSON tidak diubah (tetap 939 / 342).
- Penamaan kode (variabel/fungsi/tipe) memakai **Bahasa Indonesia**.
- Judul menjadikan "ganti pendidikan" sebagai **pindah sumber data** yang langsung
  diterapkan (bukan filter yang menunggu tombol Terapkan), agar tidak membingungkan.

## 3. Struktur kode yang dibuat

- `types/formasi.ts` — tipe `Formasi`, `DataFormasi`, `JenisPendidikan`, `OpsiHitung`.
- `data/muatDataFormasi.ts` — impor JSON `?raw`, parse, saring disabilitas, ekspor
  `ambilSemuaFormasi`, `ambilTotalTampil`, `ambilTotalAsliJson`.
- `utils/teks.ts` — `normalisasiTeks`, `pisahkanNamaPendidikan`, `hitungJumlahJurusan`,
  `formatAngka`, `formatRupiah`, `formatRentangRupiahRingkas`.
- `utils/filterFormasi.ts` — `StateFilter`, `buatFilterKosong`, `terapkanFilter`,
  `hitungOpsiKategori`, `hitungOpsiLokasi`, `adaFilterAktif`.
- `utils/penyimpananFilter.ts` — `muatFilterTersimpan`, `simpanFilter`, `hapusFilterTersimpan`
  (kunci `formasi-cpns-filter-terakhir`, dengan validasi bentuk data).
- `components/` — `Header`, `PanelFilter`, `GrupRadio`, `PilihLokasiMulti`, `InputKataChip`,
  `LabelFilter`, `KartuFormasi`, `PanelDetailFormasi`.
- `pages/HalamanDaftarFormasi.tsx` — perakitan state (draft vs aktif), filter, grid, detail.
- `index.css` — token tema Tailwind v4 (`@theme`): warna paper/ink/pine/rust/ochre/sky,
  font Fraunces (display) + Public Sans (body) + JetBrains Mono, shadow, animasi panel.
- `index.html` — font Google Fonts + meta deskripsi.

## 4. Detail fitur yang diimplementasikan

- Filter jenis formasi & instansi sebagai radio, opsinya dihitung dari data.
- Multi-select lokasi: pencarian substring case-insensitive, chip bisa dihapus, lokasi
  terpilih tidak muncul lagi di daftar.
- Maksimal jurusan: berdasarkan jumlah bagian `nama_pendidikan`.
- Minimal jumlah, rentang penghasilan (min/max), sembunyikan kata persyaratan (chip).
- Simpan ke localStorage hanya saat tombol **Terapkan filter**; **Reset** menghapusnya.
- Layout responsif: grid 2 kolom (HP) → 3 → 4 → 5 kolom; panel filter jadi drawer di mobile.

## 5. Verifikasi

- `npm run build` (tsc + vite) lolos; `npm run lint` bersih.
- Uji logika filter dengan skrip Node terhadap data asli: maksimal jurusan (subset benar),
  minimal jumlah, rentang gaji, pencarian lokasi ("sumedang", "jawa barat"),
  penyembunyian persyaratan (case-insensitive), filter jenis/instansi.
- Verifikasi visual memakai `agent-browser` (headless Chrome) pada viewport desktop 1400–1600px
  dan mobile 390px: grid kolom sesuai, drawer filter mobile, panel detail, pencarian lokasi
  menemukan "Sumedang" di tengah string, tombol Terapkan menyimpan ke localStorage,
  reload memulihkan filter, reset mengosongkan, dan ganti pendidikan langsung berganti data
  (Informatika 865 ⇄ Psikologi 329).
- Perbaikan yang ditemukan saat uji: awalnya ganti pendidikan hanya mengubah draft sehingga
  grid tidak berubah; diperbaiki dengan `onGantiPendidikan` yang langsung diterapkan.
- Kontras: token `ink-faint` digelapkan ke `#697169` agar lolos WCAG AA (≥4,5:1).

## 6. Catatan

- Data di-bundle ke JS lewat `?raw` (bundle ~4,5 MB). Wajar untuk aplikasi statis; bila perlu
  bisa dipindah ke `fetch('/data/*.json')` di folder `public/` agar tidak masuk bundle.
- Untuk menambah sumber pendidikan baru: tambahkan berkas JSON, daftarkan di
  `muatDataFormasi.ts`, dan tambahkan opsi di `PanelFilter` (`OPSI_PENDIDIKAN`).
