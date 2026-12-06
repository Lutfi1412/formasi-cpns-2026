export function normalisasiTeks(teks: string): string {
  return teks
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function pisahkanNamaPendidikan(namaPendidikan: string | null): string[] {
  if (!namaPendidikan) return [];

  const hasil: string[] = [];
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

  return hasil.map((bagian) => bagian.trim()).filter(Boolean);
}

export function hitungJumlahJurusan(namaPendidikan: string | null): number {
  return pisahkanNamaPendidikan(namaPendidikan).length;
}

export function formatAngka(nilai: number | null | undefined): string {
  if (nilai === null || nilai === undefined || Number.isNaN(nilai)) return "-";
  return new Intl.NumberFormat("id-ID").format(nilai);
}

/** Ambil hanya karakter angka (0-9) dari sebuah teks. */
export function hanyaDigit(teks: string): string {
  return teks.replace(/[^\d]/g, "");
}

/**
 * Format angka dengan pemisah ribuan gaya Indonesia ("8.000.000").
 * Menerima teks yang sudah berisi titik sekalipun; titik lama diabaikan.
 */
export function formatAngkaRibuan(nilai: string | number | null | undefined): string {
  if (nilai === null || nilai === undefined) return "";
  const digit = typeof nilai === "number" ? String(Math.trunc(nilai)) : hanyaDigit(nilai);
  if (digit === "") return "";
  return new Intl.NumberFormat("id-ID").format(Number(digit));
}

/** Ubah teks berformat ribuan ("8.000.000") menjadi angka (8000000). */
export function angkaDariTeksRibuan(teks: string): number | null {
  const digit = hanyaDigit(teks);
  if (digit === "") return null;
  const nilai = Number(digit);
  return Number.isFinite(nilai) ? nilai : null;
}

export function formatRupiah(nilai: number | null | undefined): string {
  if (nilai === null || nilai === undefined || Number.isNaN(nilai)) return "Tidak disebutkan";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

function formatRupiahRingkas(nilai: number): string {
  if (nilai >= 1_000_000) {
    const juta = Math.round((nilai / 1_000_000) * 10) / 10;
    return `Rp ${juta.toString().replace(".", ",")} jt`;
  }
  if (nilai >= 1_000) {
    const ribu = Math.round((nilai / 1_000) * 10) / 10;
    return `Rp ${ribu.toString().replace(".", ",")} rb`;
  }
  return `Rp ${formatAngka(nilai)}`;
}

export function formatRentangRupiahRingkas(
  minimum: number | null,
  maksimum: number | null,
): string {
  if (minimum === null && maksimum === null) return "Tidak disebutkan";
  if (minimum === null) return formatRupiahRingkas(maksimum as number);
  if (maksimum === null) return formatRupiahRingkas(minimum);
  if (minimum === maksimum) return formatRupiahRingkas(minimum);
  return `${formatRupiahRingkas(minimum)} – ${formatRupiahRingkas(maksimum)}`;
}
