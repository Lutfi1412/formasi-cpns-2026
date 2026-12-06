import { useMemo, useState } from "react";
import clsx from "clsx";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import type { Formasi, JenisPendidikan } from "../types/formasi";
import type { StateFilter } from "../utils/filterFormasi";
import { adaFilterAktif, hitungOpsiKategori, hitungOpsiLokasi } from "../utils/filterFormasi";
import { formatAngkaRibuan, hanyaDigit } from "../utils/teks";
import { InputKataChip } from "./InputKataChip";
import { LabelFilter } from "./LabelFilter";
import { PilihKotakMulti } from "./PilihKotakMulti";
import { PilihMultiCari } from "./PilihMultiCari";

interface Props {
  daftarFormasi: Formasi[];
  filter: StateFilter;
  onUbahFilter: (filter: StateFilter) => void;
  onGantiPendidikan: (pendidikan: JenisPendidikan) => void;
  onCari: () => void;
  onReset: () => void;
}

const OPSI_PENDIDIKAN: { nilai: JenisPendidikan; label: string; keterangan: string }[] = [
  { nilai: "informatika", label: "Informatika", keterangan: "S-1 Teknik Informatika" },
  { nilai: "psikologi", label: "Psikologi", keterangan: "S-1 Psikologi" },
];

export function PanelFilter({
  daftarFormasi,
  filter,
  onUbahFilter,
  onGantiPendidikan,
  onCari,
  onReset,
}: Props) {
  const [panelSelulerTerbuka, setPanelSelulerTerbuka] = useState(false);

  const opsiJenisFormasi = useMemo(
    () => hitungOpsiKategori(daftarFormasi, (formasi) => formasi.jenis_formasi),
    [daftarFormasi],
  );
  const opsiInstansi = useMemo(
    () => hitungOpsiKategori(daftarFormasi, (formasi) => formasi.instansi),
    [daftarFormasi],
  );
  const opsiLokasi = useMemo(() => hitungOpsiLokasi(daftarFormasi), [daftarFormasi]);
  const adaFilter = adaFilterAktif(filter);

  function ubahSebagian(perubahan: Partial<StateFilter>) {
    onUbahFilter({ ...filter, ...perubahan });
  }

  const isiPanel = (
    <div className="space-y-5">
      <section>
        <LabelFilter nomor="01" teks="Pendidikan" petunjuk="Sumber data JSON" />
        <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-paper-deep/50 p-1">
          {OPSI_PENDIDIKAN.map((opsi) => (
            <button
              key={opsi.nilai}
              type="button"
              onClick={() => onGantiPendidikan(opsi.nilai)}
              className={clsx(
                "rounded-md px-2 py-1.5 text-center transition-colors",
                filter.pendidikan === opsi.nilai
                  ? "bg-white text-ink shadow-sm ring-1 ring-line"
                  : "text-ink-soft hover:text-ink",
              )}
            >
              <span className="block text-[12.5px] font-semibold">{opsi.label}</span>
              <span className="block text-[10px] text-ink-faint">{opsi.keterangan}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <LabelFilter
          nomor="02"
          teks="Jenis formasi"
          petunjuk="Bisa pilih lebih dari satu"
        />
        <PilihKotakMulti
          daftarOpsi={opsiJenisFormasi}
          nilaiTerpilih={filter.jenisFormasi}
          onUbah={(nilai) => ubahSebagian({ jenisFormasi: nilai })}
        />
      </section>

      <section>
        <LabelFilter
          nomor="03"
          teks="Instansi"
          petunjuk="Pilih beberapa, bisa cari kata tengah"
        />
        <PilihMultiCari
          daftarOpsi={opsiInstansi}
          nilaiTerpilih={filter.instansi}
          onUbah={(nilai) => ubahSebagian({ instansi: nilai })}
          placeholder="Cari instansi (mis. keuangan)"
          teksKosong="Tidak ada instansi yang cocok."
          kataBenda="instansi"
        />
      </section>

      <section>
        <LabelFilter
          nomor="04"
          teks="Lokasi formasi"
          petunjuk="Pilih beberapa, bisa cari kata tengah"
        />
        <PilihMultiCari
          daftarOpsi={opsiLokasi}
          nilaiTerpilih={filter.lokasiFormasi}
          onUbah={(nilai) => ubahSebagian({ lokasiFormasi: nilai })}
          placeholder="Cari lokasi (mis. Sumedang, Jawa Barat)"
          teksKosong="Tidak ada lokasi yang cocok."
          kataBenda="lokasi"
        />
      </section>

      <section>
        <LabelFilter
          nomor="05"
          teks="Maksimal jurusan terbuka"
          petunjuk="Makin sedikit jurusan, makin kecil pesaing"
        />
        <InputAngka
          value={filter.maksimalJurusan}
          onChange={(nilai) => ubahSebagian({ maksimalJurusan: nilai })}
          placeholder="mis. 3"
          satuan="jurusan atau kurang"
        />
      </section>

      <section>
        <LabelFilter nomor="06" teks="Minimal jumlah formasi" petunjuk="Formasi dengan kebutuhan ≥ nilai" />
        <InputAngka
          value={filter.minimalJumlah}
          onChange={(nilai) => ubahSebagian({ minimalJumlah: nilai })}
          placeholder="mis. 10"
          satuan="orang atau lebih"
        />
      </section>

      <section>
        <LabelFilter nomor="07" teks="Rentang penghasilan" petunjuk="Kosongkan jika tidak dibatasi" />
        <div className="grid grid-cols-2 gap-2">
          <InputAngka
            value={filter.penghasilanMin}
            onChange={(nilai) => ubahSebagian({ penghasilanMin: nilai })}
            placeholder="Min (Rp)"
            pakaiFormatRibuan
          />
          <InputAngka
            value={filter.penghasilanMax}
            onChange={(nilai) => ubahSebagian({ penghasilanMax: nilai })}
            placeholder="Maks (Rp)"
            pakaiFormatRibuan
          />
        </div>
      </section>

      <section>
        <LabelFilter
          nomor="08"
          teks="Sembunyikan persyaratan"
          petunjuk="Formasi yang memuat kata ini disembunyikan"
        />
        <InputKataChip
          daftarKata={filter.kataPersyaratan}
          onUbah={(kata) => ubahSebagian({ kataPersyaratan: kata })}
          placeholder="mis. TOEFL, transkrip"
        />
      </section>

      <div className="space-y-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={() => {
            onCari();
            setPanelSelulerTerbuka(false);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-pine px-4 py-2.5 text-[13px] font-semibold text-paper transition-colors hover:bg-pine-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          <Search className="h-4 w-4" strokeWidth={2.4} />
          Terapkan filter
        </button>
        <button
          type="button"
          onClick={() => {
            onReset();
            setPanelSelulerTerbuka(false);
          }}
          disabled={!adaFilter}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 py-2 text-[12.5px] font-medium text-ink-soft transition-colors hover:border-ink/25 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.2} />
          Reset filter
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-xl border border-line bg-paper/80 p-4 pr-3 shadow-soft">
          <div className="mb-4 flex items-center gap-2 border-b border-line pb-3">
            <SlidersHorizontal className="h-4 w-4 text-pine" strokeWidth={2.2} />
            <h2 className="text-sm font-bold tracking-tight text-ink">Filter formasi</h2>
          </div>
          {isiPanel}
        </div>
      </aside>

      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setPanelSelulerTerbuka(true)}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-white px-4 py-3 text-left shadow-soft"
        >
          <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            <SlidersHorizontal className="h-4 w-4 text-pine" strokeWidth={2.2} />
            Filter formasi
            {adaFilter && (
              <span className="rounded-full bg-pine px-1.5 py-0.5 text-[10px] font-bold text-paper">
                aktif
              </span>
            )}
          </span>
          <span className="text-[12px] text-ink-faint">Buka</span>
        </button>

        {panelSelulerTerbuka && (
          <div className="fixed inset-0 z-50 flex flex-col bg-paper lg:hidden">
            <header className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="text-sm font-bold text-ink">Filter formasi</h2>
              <button
                type="button"
                onClick={() => setPanelSelulerTerbuka(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink-soft"
                aria-label="Tutup filter"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-4">{isiPanel}</div>
          </div>
        )}
      </div>
    </>
  );
}

interface PropsInputAngka {
  value: string;
  onChange: (nilai: string) => void;
  placeholder: string;
  satuan?: string;
  pakaiFormatRibuan?: boolean;
}

function InputAngka({ value, onChange, placeholder, satuan, pakaiFormatRibuan }: PropsInputAngka) {
  return (
    <div>
      <input
        type="text"
        inputMode="numeric"
        value={pakaiFormatRibuan ? formatAngkaRibuan(value) : value}
        onChange={(event) => {
          onChange(hanyaDigit(event.target.value));
        }}
        placeholder={placeholder}
        className="w-full rounded-lg border border-line bg-white px-3 py-2 font-mono text-[13px] tabular-nums text-ink outline-none transition-colors placeholder:font-sans placeholder:text-ink-faint/80 focus:border-pine/40 focus:ring-2 focus:ring-pine/10"
      />
      {satuan && <p className="mt-1 text-[10.5px] text-ink-faint">{satuan}</p>}
    </div>
  );
}
