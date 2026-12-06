const fs = require("fs");
const path = require("path");

const ALAMAT_API = "https://api-rekrutmen.bkn.go.id";
const ALAMAT_DAFTAR_EVENT = `${ALAMAT_API}/portal/api/event`;
const ALAMAT_FORMASI_EVENT = `${ALAMAT_API}/portal/api/spf`;

const HEADER_PERMINTAAN = {
  "Accept": "application/json, text/plain, */*",
  "Origin": "https://sscasn.bkn.go.id",
  "Referer": "https://sscasn.bkn.go.id/",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
};

const DAFTAR_JURUSAN_DICARI = ["S-1 TEKNIK INFORMATIKA", "S-1 PSIKOLOGI"];

const LOKASI_FOLDER_DATA = path.join(__dirname, "data-formasi");
const LOKASI_FILE_INFORMATIKA = path.join(LOKASI_FOLDER_DATA, "informatika.json");
const LOKASI_FILE_PSIKOLOGI = path.join(LOKASI_FOLDER_DATA, "psikologi.json");

async function ambilJson(alamat) {
  const respon = await fetch(alamat, { headers: HEADER_PERMINTAAN });
  if (!respon.ok) {
    throw new Error(`Permintaan gagal (${respon.status}) untuk ${alamat}`);
  }
  return respon.json();
}

async function ambilDaftarEvent() {
  const hasil = await ambilJson(ALAMAT_DAFTAR_EVENT);
  if (!hasil || hasil.error !== false || !Array.isArray(hasil.data)) {
    throw new Error(hasil?.message || "Gagal mengambil daftar event.");
  }
  return hasil.data.filter((event) => event?.event_id && event?.nama_event);
}

async function ambilFormasiEvent(eventId) {
  const hasil = await ambilJson(`${ALAMAT_FORMASI_EVENT}/${encodeURIComponent(eventId)}`);
  if (!hasil || hasil.error !== false || !Array.isArray(hasil.data)) {
    throw new Error(hasil?.message || `Gagal mengambil formasi event ${eventId}.`);
  }
  return hasil.data;
}

function pisahkanNamaPendidikan(namaPendidikan) {
  if (!namaPendidikan) return [];
  let hasil = [];
  let teksSekarang = "";
  let kedalamanKurung = 0;
  for (const karakter of namaPendidikan) {
    if (karakter === "(") kedalamanKurung++;
    else if (karakter === ")") kedalamanKurung = Math.max(0, kedalamanKurung - 1);
    if ((karakter === "|" || karakter === "/") && kedalamanKurung === 0) {
      hasil.push(teksSekarang);
      teksSekarang = "";
    } else {
      teksSekarang += karakter;
    }
  }
  hasil.push(teksSekarang);
  return hasil.map((teks) => teks.trim()).filter(Boolean);
}

function normalisasiPendidikan(teks) {
  return teks.trim().toUpperCase().replace(/\s+/g, " ");
}

function ambilPendidikanRelevan(namaPendidikan, daftarJurusanDicari) {
  const daftarBagian = pisahkanNamaPendidikan(namaPendidikan);
  const daftarRelevan = [];
  for (const bagian of daftarBagian) {
    const bagianNormal = normalisasiPendidikan(bagian);
    if (daftarJurusanDicari.includes(bagianNormal) && !daftarRelevan.includes(bagianNormal)) {
      daftarRelevan.push(bagianNormal);
    }
  }
  return daftarRelevan;
}

function ringkasPersyaratan(daftarPersyaratan) {
  if (!Array.isArray(daftarPersyaratan)) return [];
  return daftarPersyaratan.map((persyaratan) => ({
    nama: persyaratan.nama,
    wajib: persyaratan.mandatory,
  }));
}

function ringkasFormasi(formasi, pendidikanRelevan) {
  return {
    id: formasi.id,
    event_id: formasi.event_id,
    nama_event: formasi.nama_event,
    instansi: formasi.instansi,
    jenis_pengadaan: formasi.jenis_pengadaan,
    jenis_formasi: formasi.jenis_formasi,
    periode: formasi.periode,
    jabatan_kode: formasi.jabatan_kode,
    nama_jabatan: formasi.nama_jabatan,
    nama_pendidikan: formasi.nama_pendidikan,
    pendidikan_relevan: pendidikanRelevan,
    lokasi_formasi: formasi.lokasi_formasi,
    is_disabilitas: formasi.is_disabilitas,
    jumlah: formasi.jumlah,
    usia_min: formasi.usia_min,
    usia_max: formasi.usia_max,
    jobdesc: formasi.jobdesc,
    penghasilan_min: formasi.penghasilan_min,
    penghasilan_max: formasi.penghasilan_max,
    is_butuh_str: formasi.is_butuh_str,
    persyaratan: ringkasPersyaratan(formasi.persyaratan),
  };
}

function saringFormasiBerdasarkanPendidikan(daftarFormasi, daftarJurusanDicari) {
  const hasil = [];
  for (const formasi of daftarFormasi) {
    const pendidikanRelevan = ambilPendidikanRelevan(formasi.nama_pendidikan, daftarJurusanDicari);
    if (pendidikanRelevan.length > 0) {
      hasil.push(ringkasFormasi(formasi, pendidikanRelevan));
    }
  }
  return hasil;
}

function tulisBerkasJson(alamatBerkas, isi) {
  fs.mkdirSync(path.dirname(alamatBerkas), { recursive: true });
  fs.writeFileSync(alamatBerkas, JSON.stringify(isi, null, 2), "utf8");
}

async function jalankanScraping() {
  console.log("Mengambil daftar event...");
  const daftarEvent = await ambilDaftarEvent();
  console.log(`Ditemukan ${daftarEvent.length} event.`);

  let seluruhFormasi = [];
  for (const event of daftarEvent) {
    try {
      console.log(`Mengambil formasi event: ${event.nama_event} (${event.event_id})...`);
      const daftarFormasi = await ambilFormasiEvent(event.event_id);
      console.log(`  -> ${daftarFormasi.length} formasi.`);
      seluruhFormasi = seluruhFormasi.concat(daftarFormasi);
    } catch (kesalahan) {
      console.error(`  -> Gagal: ${kesalahan.message}`);
    }
  }

  console.log(`Total formasi yang diambil: ${seluruhFormasi.length}`);

  const formasiInformatika = saringFormasiBerdasarkanPendidikan(seluruhFormasi, ["S-1 TEKNIK INFORMATIKA"]);
  const formasiPsikologi = saringFormasiBerdasarkanPendidikan(seluruhFormasi, ["S-1 PSIKOLOGI"]);

  const dataInformatika = { total: formasiInformatika.length, data: formasiInformatika };
  const dataPsikologi = { total: formasiPsikologi.length, data: formasiPsikologi };

  tulisBerkasJson(LOKASI_FILE_INFORMATIKA, dataInformatika);
  tulisBerkasJson(LOKASI_FILE_PSIKOLOGI, dataPsikologi);

  console.log(`S-1 Teknik Informatika: ${dataInformatika.total} formasi -> ${LOKASI_FILE_INFORMATIKA}`);
  console.log(`S-1 Psikologi: ${dataPsikologi.total} formasi -> ${LOKASI_FILE_PSIKOLOGI}`);
}

jalankanScraping().catch((kesalahan) => {
  console.error("Scraping gagal:", kesalahan.message);
  process.exit(1);
});
