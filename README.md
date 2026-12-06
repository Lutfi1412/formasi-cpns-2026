# Peta Formasi CPNS 2026

Aplikasi web untuk **menelusuri dan menyaring formasi CPNS 2026** bagi lulusan
**S-1 Teknik Informatika** dan **S-1 Psikologi**, dibangun dari data hasil scraping
(`src/assets/data-scraping/data-formasi/`). Aplikasi **tidak** mengambil data online —
semua angka berasal dari berkas JSON yang sudah ada di repo.

Dibangun dengan **React 19 + TypeScript + Vite + Tailwind CSS v4**.

## Ringkasan Data

Diambil dari seleksi **CASN Nasional 2026** (data hasil scraping). Formasi berjenis
`PENYANDANG DISABILITAS` disembunyikan agar penelusuran lebih sederhana.

| Pendidikan       | Total di JSON | Ditampilkan | Disembunyikan (disabilitas) | Instansi | Lokasi unik |
| ---------------- | :-----------: | :---------: | :-------------------------: | :------: | :---------: |
| S-1 Teknik Informatika | 939 | **865** | 74 | 18 | 800 |
| S-1 Psikologi          | 342 | **329** | 13 | 16 | 268 |

Kategori `jenis_formasi` yang tampil: **UMUM**, **PUTRA/PUTRI PAPUA**, **LULUSAN TERBAIK**.

## Fitur

- **Filter pendidikan** (sakelar sumber data): Informatika ⇄ Psikologi.
- **Filter jenis formasi** dan **instansi** sebagai radio button. Kategori dibentuk
  otomatis dari data (tidak di-hardcode), jadi data baru langsung ikut.
- **Multi-select lokasi** dengan pencarian bebas (cocok di tengah string, tidak
  peka huruf besar/kecil), plus chip yang bisa dihapus. Lokasi yang sudah dipilih
  tidak muncul lagi di daftar pencarian.
- **Maksimal jurusan terbuka** — menampilkan formasi yang hanya membuka ≤ N jurusan,
  berguna untuk mencari formasi dengan pesaing paling sedikit.
- **Minimal jumlah formasi** — formasi dengan kebutuhan ≥ N orang.
- **Rentang penghasilan** min/maks (kosong = tidak dibatasi).
- **Sembunyikan berdasarkan kata persyaratan** — formasi yang memuat kata kunci
  (mis. `TOEFL`, `transkrip`) disembunyikan. Input berupa chip yang bisa ditambah/hapus,
  tidak peka huruf besar/kecil.
- **Simpan filter ke localStorage**: filter terakhir dipulihkan saat halaman dibuka kembali.
- **Reset filter** untuk kembali menampilkan semua data.
- **Penghitung "X dari Y"** — jumlah hasil saat ini dibanding total yang ditampilkan.
- **Kartu formasi** lalu **panel detail** saat kartu diklik.
- **Responsif**: 2 kolom di HP, 2/3/4/5 kolom bertahap di layar lebih lebar.

## Tampilan Kartu & Detail

**Kartu** menampilkan: jenis formasi, nama jabatan, instansi, jumlah jurusan terbuka
(dalam angka), jumlah formasi, rentang penghasilan, dan lokasi.

**Detail** (klik kartu) menampilkan: jenis formasi, nama jabatan, instansi, jumlah formasi,
jumlah jurusan + daftar pendidikan aslinya, rentang penghasilan penuh, batas usia,
kode jabatan, lokasi, deskripsi tugas, dan daftar persyaratan (`persyaratan[]`).

## Struktur Proyek

```
src/
├─ App.tsx                      # entry, merender halaman
├─ App.css                      # utilitas global (line-clamp)
├─ index.css                    # token tema Tailwind (@theme) + font + animasi
├─ types/
│  └─ formasi.ts                # tipe Formasi, DataFormasi, StateFilter, dll
├─ data/
│  └─ muatDataFormasi.ts        # impor JSON (?raw), saring disabilitas, ekspor akses data
├─ utils/
│  ├─ teks.ts                   # normalisasi, pecah nama_pendidikan, format angka/rupiah
│  ├─ filterFormasi.ts          # tipe StateFilter + terapkanFilter + hitung opsi kategori
│  └─ penyimpananFilter.ts      # baca/tulis/hapus filter di localStorage
├─ components/
│  ├─ Header.tsx                # header + total per pendidikan
│  ├─ PanelFilter.tsx           # panel filter lengkap (desktop sidebar + drawer mobile)
│  ├─ GrupRadio.tsx             # grup radio generik (jenis formasi / instansi)
│  ├─ PilihLokasiMulti.tsx      # multi-select lokasi dengan pencarian + chip
│  ├─ InputKataChip.tsx         # input chip (kata persyaratan)
│  ├─ LabelFilter.tsx           # label + nomor + petunjuk tiap filter
│  ├─ KartuFormasi.tsx          # kartu ringkas satu formasi
│  └─ PanelDetailFormasi.tsx    # panel detail (slide-in) satu formasi
├─ pages/
│  └─ HalamanDaftarFormasi.tsx  # halaman utama: state, filter, grid, detail
└─ assets/data-scraping/        # data scraping + script + dokumentasi memory
```

Penamaan variabel dan fungsi memakai **Bahasa Indonesia** agar mudah dibaca.

## Menjalankan

```bash
npm install
npm run dev      # server pengembangan (Vite)
npm run build    # typecheck (tsc) + build produksi
npm run preview  # pratinjau hasil build
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`).

## Cara Kerja Filter

`terapkanFilter(daftarFormasi, filter)` di `src/utils/filterFormasi.ts` menyaring
berdasarkan kriteria **AND** antar-filter:

- `jenisFormasi`, `instansi`: pencocokan persis.
- `lokasiFormasi[]`: formasi lolos bila lokasinya mengandung **salah satu** lokasi terpilih
  (substring, sudah dinormalisasi ke huruf kecil).
- `maksimalJurusan`: jumlah bagian `nama_pendidikan` (dipisah `|` / `/` di luar tanda
  kurung) harus `≤` nilai.
- `minimalJumlah`: `formasi.jumlah ≥` nilai.
- `penghasilanMin/Max`: rentang gaji formasi beririsan dengan batas yang diisi.
- `kataPersyaratan[]`: formasi **dibuang** bila ada nama persyaratan yang memuat salah
  satu kata kunci.

Opsi kategori (jenis formasi, instansi, lokasi) dihitung dengan
`hitungOpsiKategori`/`hitungOpsiLokasi` sehingga selalu mengikuti isi data terbaru.

Filter yang sedang dipakai (`filterAktif`) disimpan ke `localStorage` dengan kunci
`formasi-cpns-filter-terakhir` setiap kali tombol **Terapkan filter** ditekan, dan
dibaca kembali saat halaman dimuat. Tombol **Reset filter** menghapus data tersimpan.

## Catatan

- Formasi `PENYANDANG DISABILITAS` sengaja tidak ditampilkan (lihat
  `JENIS_FORMASI_DISEMBUNYIKAN` di `src/data/muatDataFormasi.ts`).
- Berkas JSON diimpor sebagai teks (`?raw`) lalu di-parse di klien; karena itu ukuran
  bundle JS membesar (data ikut ter-bundle). Ini wajar untuk aplikasi statis tanpa server.
- Sumber data & proses scraping dijelaskan di
  `src/assets/data-scraping/data-md/memory.md`; rencana & implementasi UI ada di
  `src/assets/data-scraping/data-md/prompt/task2.md` dan bagian memory terkait.
