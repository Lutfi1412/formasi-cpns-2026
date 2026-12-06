import { MapPin, Users } from "lucide-react";
import type { Formasi } from "../types/formasi";
import { formatAngka, formatRentangRupiahRingkas, hitungJumlahJurusan } from "../utils/teks";

interface Props {
  formasi: Formasi;
  onBuka: (formasi: Formasi) => void;
}

const WARNA_JENIS: Record<string, string> = {
  UMUM: "bg-pine/[0.08] text-pine border-pine/20",
  "PENYANDANG DISABILITAS": "bg-sky/10 text-sky-deep border-sky/25",
  "PUTRA/PUTRI PAPUA": "bg-ochre/10 text-ochre-deep border-ochre/30",
  "LULUSAN TERBAIK": "bg-rust/[0.08] text-rust border-rust/25",
};

function kelasJenis(jenis: string): string {
  return WARNA_JENIS[jenis] ?? "bg-paper-deep text-ink-soft border-line";
}

export function KartuFormasi({ formasi, onBuka }: Props) {
  const jumlahJurusan = hitungJumlahJurusan(formasi.nama_pendidikan);

  return (
    <button
      type="button"
      onClick={() => onBuka(formasi)}
      className="group flex h-full w-full flex-col rounded-xl border border-line bg-white p-3.5 text-left transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift focus-visible:-translate-y-0.5 focus-visible:border-pine focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine/25 sm:p-4"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${kelasJenis(formasi.jenis_formasi)}`}
        >
          {formasi.jenis_formasi}
        </span>
        <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-faint">
          {formasi.jenis_pengadaan}
        </span>
      </div>

      <h3 className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink sm:text-sm">
        {formasi.nama_jabatan}
      </h3>

      <p className="mt-1 line-clamp-1 text-[11.5px] text-ink-soft">{formasi.instansi}</p>

      <div className="mt-3 flex items-center gap-3 text-[11.5px] text-ink-soft">
        <span className="inline-flex items-center gap-1" title="Jumlah jurusan terbuka">
          <Users className="h-3.5 w-3.5 text-ink-faint" strokeWidth={2} />
          <span className="font-mono font-semibold text-ink">{jumlahJurusan}</span>
          <span className="text-ink-faint">jurusan</span>
        </span>
        <span className="inline-flex items-center gap-1" title="Jumlah kebutuhan formasi">
          <span className="font-mono font-semibold text-ink">{formatAngka(formasi.jumlah)}</span>
          <span className="text-ink-faint">formasi</span>
        </span>
      </div>

      <div className="mt-3 border-t border-dashed border-line pt-2.5">
        <p className="text-[12px] font-semibold text-pine">
          {formatRentangRupiahRingkas(formasi.penghasilan_min, formasi.penghasilan_max)}
        </p>
        <p className="mt-1 flex items-start gap-1 text-[11px] leading-snug text-ink-faint">
          <MapPin className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={2} />
          <span className="line-clamp-2">{formasi.lokasi_formasi}</span>
        </p>
      </div>
    </button>
  );
}
