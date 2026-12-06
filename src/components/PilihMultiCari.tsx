import { useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { Check, Search, X } from "lucide-react";
import type { OpsiHitung } from "../types/formasi";
import { formatAngka, normalisasiTeks } from "../utils/teks";

interface Props {
  daftarOpsi: OpsiHitung[];
  nilaiTerpilih: string[];
  onUbah: (nilai: string[]) => void;
  placeholder: string;
  teksKosong: string;
  teksBatas?: string;
  kataBenda: string;
}

export function PilihMultiCari({
  daftarOpsi,
  nilaiTerpilih,
  onUbah,
  placeholder,
  teksKosong,
  teksBatas,
  kataBenda,
}: Props) {
  const [kataCari, setKataCari] = useState("");
  const [terbuka, setTerbuka] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const opsiTersedia = useMemo(() => {
    const kueri = normalisasiTeks(kataCari);
    const dipilih = new Set(nilaiTerpilih);
    return daftarOpsi
      .filter((opsi) => !dipilih.has(opsi.nilai))
      .filter((opsi) => (kueri === "" ? true : normalisasiTeks(opsi.nilai).includes(kueri)));
  }, [daftarOpsi, nilaiTerpilih, kataCari]);

  function tambahNilai(nilai: string) {
    onUbah([...nilaiTerpilih, nilai]);
    setKataCari("");
    inputRef.current?.focus();
  }

  function hapusNilai(nilai: string) {
    onUbah(nilaiTerpilih.filter((item) => item !== nilai));
  }

  const tampilDropdown = terbuka && (opsiTersedia.length > 0 || kataCari.trim() !== "");

  return (
    <div className="relative">
      {nilaiTerpilih.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {nilaiTerpilih.map((nilai) => (
            <span
              key={nilai}
              className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-pine/25 bg-pine/[0.07] py-1 pl-2 pr-1 text-[11px] font-medium text-pine"
            >
              <span className="truncate">{nilai}</span>
              <button
                type="button"
                onClick={() => hapusNilai(nilai)}
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-pine/60 transition-colors hover:bg-pine/15 hover:text-pine"
                aria-label={`Hapus ${kataBenda} ${nilai}`}
              >
                <X className="h-3 w-3" strokeWidth={2.5} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div
        className={clsx(
          "flex items-center gap-2 rounded-lg border bg-white px-3 py-2 transition-colors",
          terbuka ? "border-pine/40 ring-2 ring-pine/10" : "border-line hover:border-ink-faint",
        )}
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-ink-faint" strokeWidth={2} />
        <input
          ref={inputRef}
          type="text"
          value={kataCari}
          onChange={(event) => {
            setKataCari(event.target.value);
            setTerbuka(true);
          }}
          onFocus={() => setTerbuka(true)}
          onBlur={() => window.setTimeout(() => setTerbuka(false), 120)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-faint/80"
        />
        {kataCari !== "" && (
          <button
            type="button"
            onClick={() => {
              setKataCari("");
              inputRef.current?.focus();
            }}
            className="flex h-4 w-4 items-center justify-center rounded text-ink-faint hover:text-ink"
            aria-label="Bersihkan pencarian"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {tampilDropdown && (
        <div className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-72 overflow-auto rounded-lg border border-line bg-white py-1 shadow-lift">
          {opsiTersedia.length === 0 ? (
            <p className="px-3 py-3 text-[12px] text-ink-faint">{teksKosong}</p>
          ) : (
            opsiTersedia.slice(0, 120).map((opsi) => (
              <button
                key={opsi.nilai}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => tambahNilai(opsi.nilai)}
                className="flex w-full items-start gap-2 px-3 py-2 text-left text-[12px] leading-snug text-ink-soft transition-colors hover:bg-paper-deep"
              >
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-pine/0" />
                <span className="min-w-0 flex-1">{opsi.nilai}</span>
                <span className="shrink-0 font-mono text-[10px] text-ink-faint">
                  {formatAngka(opsi.jumlah)}
                </span>
              </button>
            ))
          )}
          {opsiTersedia.length > 120 && (
            <p className="px-3 py-2 text-[11px] italic text-ink-faint">
              {teksBatas ??
                `Menampilkan 120 dari ${formatAngka(opsiTersedia.length)} ${kataBenda}. Perjelas kata pencarian.`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
