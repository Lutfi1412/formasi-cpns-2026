import type { StateFilter } from "./filterFormasi";
import { buatFilterKosong } from "./filterFormasi";

const KUNCI_PENYIMPANAN = "formasi-cpns-filter-terakhir";

function daftarString(nilai: unknown): string[] {
  return Array.isArray(nilai)
    ? nilai.filter((item): item is string => typeof item === "string")
    : [];
}

function validasiFilter(nilai: unknown): StateFilter | null {
  if (!nilai || typeof nilai !== "object") return null;
  const objek = nilai as Record<string, unknown>;
  if (objek.pendidikan !== "informatika" && objek.pendidikan !== "psikologi") return null;

  return {
    pendidikan: objek.pendidikan,
    jenisFormasi: daftarString(objek.jenisFormasi),
    instansi: daftarString(objek.instansi),
    lokasiFormasi: daftarString(objek.lokasiFormasi),
    maksimalJurusan: typeof objek.maksimalJurusan === "string" ? objek.maksimalJurusan : "",
    minimalJumlah: typeof objek.minimalJumlah === "string" ? objek.minimalJumlah : "",
    penghasilanMin: typeof objek.penghasilanMin === "string" ? objek.penghasilanMin : "",
    penghasilanMax: typeof objek.penghasilanMax === "string" ? objek.penghasilanMax : "",
    kataPersyaratan: daftarString(objek.kataPersyaratan),
  };
}

export function muatFilterTersimpan(): StateFilter | null {
  try {
    const mentah = localStorage.getItem(KUNCI_PENYIMPANAN);
    if (!mentah) return null;
    return validasiFilter(JSON.parse(mentah));
  } catch {
    return null;
  }
}

export function simpanFilter(filter: StateFilter): void {
  try {
    localStorage.setItem(KUNCI_PENYIMPANAN, JSON.stringify(filter));
  } catch {
    // Penyimpanan bisa gagal (mode privat / kuota penuh); abaikan agar UI tetap jalan.
  }
}

export function hapusFilterTersimpan(): void {
  try {
    localStorage.removeItem(KUNCI_PENYIMPANAN);
  } catch {
    // Abaikan kegagalan penyimpanan.
  }
}

export { buatFilterKosong };
