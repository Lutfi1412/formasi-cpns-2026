import dataInformatikaMentah from "../assets/data-scraping/data-formasi/informatika.json?raw";
import dataPsikologiMentah from "../assets/data-scraping/data-formasi/psikologi.json?raw";
import type { DataFormasi, Formasi, JenisPendidikan } from "../types/formasi";

// Formasi disabilitas disembunyikan untuk mempermudah penelusuran.
const JENIS_FORMASI_DISEMBUNYIKAN = new Set(["PENYANDANG DISABILITAS"]);

interface DataFormasiTampil extends DataFormasi {
  totalAsliJson: number;
  jumlahDisembunyikan: number;
}

function saringFormasiTampil(daftar: Formasi[]): Formasi[] {
  return daftar.filter(
    (formasi) => !JENIS_FORMASI_DISEMBUNYIKAN.has(formasi.jenis_formasi?.toUpperCase() ?? ""),
  );
}

function bangunData(mentah: string): DataFormasiTampil {
  const terurai = JSON.parse(mentah) as DataFormasi;
  const dataTampil = saringFormasiTampil(terurai.data);
  return {
    totalAsliJson: terurai.total ?? terurai.data.length,
    jumlahDisembunyikan: terurai.data.length - dataTampil.length,
    total: dataTampil.length,
    data: dataTampil,
  };
}

const dataPerPendidikan: Record<JenisPendidikan, DataFormasiTampil> = {
  informatika: bangunData(dataInformatikaMentah),
  psikologi: bangunData(dataPsikologiMentah),
};

export function ambilDataFormasi(jenis: JenisPendidikan): DataFormasiTampil {
  return dataPerPendidikan[jenis];
}

export function ambilSemuaFormasi(jenis: JenisPendidikan): Formasi[] {
  return dataPerPendidikan[jenis].data;
}

/** Total formasi yang ditampilkan (setelah formasi disabilitas disembunyikan). */
export function ambilTotalTampil(jenis: JenisPendidikan): number {
  return dataPerPendidikan[jenis].total;
}

/** Total formasi apa adanya sesuai field `total` di berkas JSON. */
export function ambilTotalAsliJson(jenis: JenisPendidikan): number {
  return dataPerPendidikan[jenis].totalAsliJson;
}
