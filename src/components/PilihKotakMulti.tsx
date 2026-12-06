import clsx from "clsx";
import { Check } from "lucide-react";
import type { OpsiHitung } from "../types/formasi";
import { formatAngka } from "../utils/teks";

interface Props {
  daftarOpsi: OpsiHitung[];
  nilaiTerpilih: string[];
  onUbah: (nilai: string[]) => void;
}

/**
 * Multi-select berbentuk kotak (checkbox). Memilih "Semua" akan mencentang
 * seluruh opsi; menghapus satu centang akan melepas pilihan "Semua".
 */
export function PilihKotakMulti({ daftarOpsi, nilaiTerpilih, onUbah }: Props) {
  const semuaNilai = daftarOpsi.map((opsi) => opsi.nilai);
  const semuaTerpilih =
    semuaNilai.length > 0 && semuaNilai.every((nilai) => nilaiTerpilih.includes(nilai));

  function toggleNilai(nilai: string) {
    if (nilaiTerpilih.includes(nilai)) {
      onUbah(nilaiTerpilih.filter((item) => item !== nilai));
    } else {
      onUbah([...nilaiTerpilih, nilai]);
    }
  }

  function toggleSemua() {
    onUbah(semuaTerpilih ? [] : semuaNilai);
  }

  return (
    <div className="rounded-lg border border-line bg-white p-1.5">
      <div className="max-h-60 overflow-y-auto pr-0.5">
        <label
          className={clsx(
            "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] font-medium transition-colors",
            semuaTerpilih
              ? "bg-pine/[0.06] text-ink"
              : "text-ink-soft hover:bg-paper-deep/60 hover:text-ink",
          )}
        >
          <KotakCentang tercentang={semuaTerpilih} />
          <input type="checkbox" checked={semuaTerpilih} onChange={toggleSemua} className="sr-only" />
          <span className="min-w-0 flex-1">Semua</span>
          <span className="shrink-0 font-mono text-[11px] text-ink-faint">
            {formatAngka(daftarOpsi.reduce((total, opsi) => total + opsi.jumlah, 0))}
          </span>
        </label>

        <div className="my-1 border-t border-dashed border-line" />

        {daftarOpsi.map((opsi) => {
          const terpilih = nilaiTerpilih.includes(opsi.nilai);
          return (
            <label
              key={opsi.nilai}
              className={clsx(
                "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] transition-colors",
                terpilih
                  ? "bg-pine/[0.06] text-ink"
                  : "text-ink-soft hover:bg-paper-deep/60 hover:text-ink",
              )}
            >
              <KotakCentang tercentang={terpilih} />
              <input
                type="checkbox"
                checked={terpilih}
                onChange={() => toggleNilai(opsi.nilai)}
                className="sr-only"
              />
              <span className="min-w-0 flex-1 truncate">{opsi.nilai}</span>
              <span
                className={clsx(
                  "shrink-0 font-mono text-[11px] tabular-nums",
                  terpilih ? "text-pine" : "text-ink-faint",
                )}
              >
                {formatAngka(opsi.jumlah)}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}

function KotakCentang({ tercentang }: { tercentang: boolean }) {
  return (
    <span
      className={clsx(
        "flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
        tercentang ? "border-pine bg-pine text-paper" : "border-line bg-white",
      )}
      aria-hidden="true"
    >
      {tercentang && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
    </span>
  );
}
