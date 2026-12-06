import type { Formasi, JenisPendidikan, OpsiHitung } from "../types/formasi";
import { angkaDariTeksRibuan, hitungJumlahJurusan, normalisasiTeks } from "../utils/teks";

export interface StateFilter {
  pendidikan: JenisPendidikan;
  jenisFormasi: string[];
  instansi: string[];
  lokasiFormasi: string[];
  maksimalJurusan: string;
  minimalJumlah: string;
  penghasilanMin: string;
  penghasilanMax: string;
  kataPersyaratan: string[];
}

export const FILTER_KOSONG: StateFilter = {
  pendidikan: "informatika",
  jenisFormasi: [],
  instansi: [],
  lokasiFormasi: [],
  maksimalJurusan: "",
  minimalJumlah: "",
  penghasilanMin: "",
  penghasilanMax: "",
  kataPersyaratan: [],
};

export function buatFilterKosong(pendidikan: JenisPendidikan = "informatika"): StateFilter {
  return {
    ...FILTER_KOSONG,
    pendidikan,
    jenisFormasi: [],
    instansi: [],
    lokasiFormasi: [],
    kataPersyaratan: [],
  };
}

function ambilAngka(teks: string): number | null {
  if (teks.trim() === "") return null;
  const nilai = angkaDariTeksRibuan(teks);
  return nilai;
}

export function terapkanFilter(daftarFormasi: Formasi[], filter: StateFilter): Formasi[] {
  const maksimalJurusan = ambilAngka(filter.maksimalJurusan);
  const minimalJumlah = ambilAngka(filter.minimalJumlah);
  const batasPenghasilanMin = ambilAngka(filter.penghasilanMin);
  const batasPenghasilanMax = ambilAngka(filter.penghasilanMax);
  const kataPersyaratan = filter.kataPersyaratan
    .map((kata) => normalisasiTeks(kata))
    .filter(Boolean);
  const lokasiTerpilih = filter.lokasiFormasi.map((lokasi) => normalisasiTeks(lokasi));
  const jenisFormasiTerpilih = new Set(filter.jenisFormasi);
  const instansiTerpilih = new Set(filter.instansi);

  return daftarFormasi.filter((formasi) => {
    if (jenisFormasiTerpilih.size > 0 && !jenisFormasiTerpilih.has(formasi.jenis_formasi)) {
      return false;
    }

    if (instansiTerpilih.size > 0 && !instansiTerpilih.has(formasi.instansi)) {
      return false;
    }

    if (lokasiTerpilih.length > 0) {
      const lokasiFormasi = normalisasiTeks(formasi.lokasi_formasi ?? "");
      const cocokLokasi = lokasiTerpilih.some((lokasi) => lokasiFormasi.includes(lokasi));
      if (!cocokLokasi) return false;
    }

    if (maksimalJurusan !== null && hitungJumlahJurusan(formasi.nama_pendidikan) > maksimalJurusan) {
      return false;
    }

    if (minimalJumlah !== null && (formasi.jumlah ?? 0) < minimalJumlah) {
      return false;
    }

    if (batasPenghasilanMin !== null || batasPenghasilanMax !== null) {
      const gajiMin = formasi.penghasilan_min ?? 0;
      const gajiMax = formasi.penghasilan_max ?? gajiMin;
      const batasBawah = batasPenghasilanMin ?? 0;
      const batasAtas = batasPenghasilanMax ?? Number.POSITIVE_INFINITY;
      const beririsan = gajiMax >= batasBawah && gajiMin <= batasAtas;
      if (!beririsan) return false;
    }

    if (kataPersyaratan.length > 0) {
      const daftarNamaPersyaratan = (formasi.persyaratan ?? []).map((syarat) =>
        normalisasiTeks(syarat.nama ?? ""),
      );
      const adaKataTerlarang = kataPersyaratan.some((kata) =>
        daftarNamaPersyaratan.some((nama) => nama.includes(kata)),
      );
      if (adaKataTerlarang) return false;
    }

    return true;
  });
}

export function hitungOpsiKategori<T extends string>(
  daftarFormasi: Formasi[],
  ambilNilai: (formasi: Formasi) => T | null | undefined,
): OpsiHitung[] {
  const peta = new Map<string, number>();
  for (const formasi of daftarFormasi) {
    const nilai = ambilNilai(formasi);
    if (!nilai) continue;
    peta.set(nilai, (peta.get(nilai) ?? 0) + 1);
  }
  return [...peta.entries()]
    .map(([nilai, jumlah]) => ({ nilai, jumlah }))
    .sort((a, b) => {
      if (b.jumlah !== a.jumlah) return b.jumlah - a.jumlah;
      return a.nilai.localeCompare(b.nilai, "id");
    });
}

export function hitungOpsiLokasi(daftarFormasi: Formasi[]): OpsiHitung[] {
  return hitungOpsiKategori(daftarFormasi, (formasi) => formasi.lokasi_formasi);
}

export function adaFilterAktif(filter: StateFilter): boolean {
  return (
    filter.jenisFormasi.length > 0 ||
    filter.instansi.length > 0 ||
    filter.lokasiFormasi.length > 0 ||
    filter.maksimalJurusan.trim() !== "" ||
    filter.minimalJumlah.trim() !== "" ||
    filter.penghasilanMin.trim() !== "" ||
    filter.penghasilanMax.trim() !== "" ||
    filter.kataPersyaratan.length > 0
  );
}
