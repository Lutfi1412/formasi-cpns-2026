import { useCallback, useMemo, useState } from "react";
import { ArrowUpRight, SearchX } from "lucide-react";
import type { Formasi } from "../types/formasi";
import {
  ambilSemuaFormasi,
  ambilTotalAsliJson,
  ambilTotalTampil,
} from "../data/muatDataFormasi";
import type { StateFilter } from "../utils/filterFormasi";
import { adaFilterAktif, buatFilterKosong, terapkanFilter } from "../utils/filterFormasi";
import {
  hapusFilterTersimpan,
  muatFilterTersimpan,
  simpanFilter,
} from "../utils/penyimpananFilter";
import { formatAngka } from "../utils/teks";
import { Header } from "../components/Header";
import { PanelFilter } from "../components/PanelFilter";
import { KartuFormasi } from "../components/KartuFormasi";
import { PanelDetailFormasi } from "../components/PanelDetailFormasi";

export function HalamanDaftarFormasi() {
  const [filterAwal] = useState<StateFilter>(() => muatFilterTersimpan() ?? buatFilterKosong());
  const [filterDraft, setFilterDraft] = useState<StateFilter>(filterAwal);
  const [filterAktif, setFilterAktif] = useState<StateFilter>(filterAwal);
  const [formasiDipilih, setFormasiDipilih] = useState<Formasi | null>(null);

  const daftarFormasi = useMemo(
    () => ambilSemuaFormasi(filterAktif.pendidikan),
    [filterAktif.pendidikan],
  );
  const totalTampil = useMemo(
    () => ambilTotalTampil(filterAktif.pendidikan),
    [filterAktif.pendidikan],
  );
  const totalFullData = useMemo(
    () => ambilTotalAsliJson(filterAktif.pendidikan),
    [filterAktif.pendidikan],
  );
  const daftarDraft = useMemo(
    () => ambilSemuaFormasi(filterDraft.pendidikan),
    [filterDraft.pendidikan],
  );

  const hasilFilter = useMemo(
    () => terapkanFilter(daftarFormasi, filterAktif),
    [daftarFormasi, filterAktif],
  );

  const adaFilter = adaFilterAktif(filterAktif);

  const terapkanDanSimpan = useCallback(() => {
    setFilterAktif(filterDraft);
    simpanFilter(filterDraft);
  }, [filterDraft]);

  const resetSemua = useCallback(() => {
    const kosong = buatFilterKosong(filterDraft.pendidikan);
    setFilterDraft(kosong);
    setFilterAktif(kosong);
    hapusFilterTersimpan();
  }, [filterDraft.pendidikan]);

  // Ganti pendidikan adalah pindah sumber data, jadi langsung diterapkan.
  const gantiPendidikan = useCallback(
    (pendidikan: Parameters<typeof buatFilterKosong>[0]) => {
      if (pendidikan === filterAktif.pendidikan && pendidikan === filterDraft.pendidikan) return;
      const kosong = buatFilterKosong(pendidikan);
      setFilterDraft(kosong);
      setFilterAktif(kosong);
      setFormasiDipilih(null);
      simpanFilter(kosong);
    },
    [filterAktif.pendidikan, filterDraft.pendidikan],
  );

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Header
        pendidikanAktif={filterAktif.pendidikan}
        totalInformatika={ambilTotalTampil("informatika")}
        totalPsikologi={ambilTotalTampil("psikologi")}
      />

      <main className="mx-auto max-w-[1400px] px-4 pb-20 pt-6 sm:px-6 sm:pt-8">
        <div className="mb-6 max-w-2xl">
          <h1 className="text-[26px] font-bold leading-[1.1] tracking-tight text-ink sm:text-[32px]">
            Telusuri formasi{" "}
            <span className="font-display italic text-pine">
              {filterAktif.pendidikan === "informatika" ? "Teknik Informatika" : "Psikologi"}
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-ink-soft">
            Bandingkan formasi, saring berdasarkan jurusan dan lokasi, lalu temukan yang paling
            sedikit pesaingnya.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <PanelFilter
            daftarFormasi={daftarDraft}
            filter={filterDraft}
            onUbahFilter={setFilterDraft}
            onGantiPendidikan={gantiPendidikan}
            onCari={terapkanDanSimpan}
            onReset={resetSemua}
          />

          <section aria-live="polite">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 rounded-xl border border-line bg-white/60 px-4 py-3">
              <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
                <div>
                  <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-ink-faint">
                    Total Full Data : {formatAngka(totalFullData)} formasi lengkap
                  </p>
                </div>
                  <p className="mt-0.5 text-[15px] font-semibold text-ink">
                      <span className="font-mono text-lg text-pine">
                        {formatAngka(hasilFilter.length)}
                      </span>
                      <span className="text-xs font-normal"> dari </span>
                      <span className="font-mono text-sm font-normal">
                        {formatAngka(totalTampil)}
                      </span>
                      <span className="text-xs font-normal">
                        {" "}formasi (tanpa disabilitas)
                      </span>
                    </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[11.5px] text-ink-soft">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
                    adaFilter
                      ? "border-pine/25 bg-pine/[0.06] text-pine"
                      : "border-line bg-white text-ink-faint"
                  }`}
                >
                  {adaFilter ? "Filter aktif" : "Menampilkan semua data"}
                </span>
              </div>
            </div>

            {hasilFilter.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-white/50 px-6 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper-deep text-ink-faint">
                  <SearchX className="h-5 w-5" strokeWidth={2} />
                </span>
                <h2 className="mt-4 text-[15px] font-semibold text-ink">
                  Tidak ada formasi yang cocok
                </h2>
                <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-ink-soft">
                  Coba longgarkan filter, misalnya naikkan batas jurusan atau kurangi kata
                  persyaratan yang disembunyikan.
                </p>
                <button
                  type="button"
                  onClick={resetSemua}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 py-2 text-[12.5px] font-medium text-ink-soft transition-colors hover:border-ink/25 hover:text-ink"
                >
                  Reset semua filter
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                  {hasilFilter.map((formasi) => (
                    <KartuFormasi
                      key={formasi.id}
                      formasi={formasi}
                      onBuka={setFormasiDipilih}
                    />
                  ))}
                </div>
                <p className="mt-6 flex items-center justify-center gap-1.5 text-[11.5px] text-ink-faint">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  Klik kartu untuk melihat detail lengkap dan persyaratan.
                </p>
              </>
            )}
          </section>
        </div>
      </main>

      <PanelDetailFormasi formasi={formasiDipilih} onTutup={() => setFormasiDipilih(null)} />
    </div>
  );
}
