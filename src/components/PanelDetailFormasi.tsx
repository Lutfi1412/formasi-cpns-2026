import { useEffect, useRef } from "react";
import { Briefcase, Building2, CalendarDays, MapPin, Users, Wallet, X } from "lucide-react";
import type { Formasi } from "../types/formasi";
import {
  formatAngka,
  formatRupiah,
  hitungJumlahJurusan,
  pisahkanNamaPendidikan,
} from "../utils/teks";

interface Props {
  formasi: Formasi | null;
  onTutup: () => void;
}

export function PanelDetailFormasi({ formasi, onTutup }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!formasi) return;
    function tanganiTombol(event: KeyboardEvent) {
      if (event.key === "Escape") onTutup();
    }
    document.addEventListener("keydown", tanganiTombol);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", tanganiTombol);
      document.body.style.overflow = "";
    };
  }, [formasi, onTutup]);

  if (!formasi) return null;

  const daftarJurusan = pisahkanNamaPendidikan(formasi.nama_pendidikan);
  const daftarPersyaratan = formasi.persyaratan ?? [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Detail formasi">
      <button
        type="button"
        className="animate-redup absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
        onClick={onTutup}
        aria-label="Tutup detail"
        tabIndex={-1}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className="animate-muncul-kanan relative flex h-full w-full max-w-xl flex-col bg-paper shadow-2xl outline-none"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-paper/95 px-5 py-4 backdrop-blur-sm sm:px-6">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-full border border-pine/20 bg-pine/[0.08] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-pine">
                {formasi.jenis_formasi}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                {formasi.jenis_pengadaan} · Periode {formasi.periode}
              </span>
            </div>
            <h2 className="text-lg font-bold leading-tight text-ink">{formasi.nama_jabatan}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-ink-soft">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-ink-faint" strokeWidth={2} />
              {formasi.instansi}
            </p>
          </div>
          <button
            type="button"
            onClick={onTutup}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition-colors hover:border-ink/25 hover:text-ink"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="grid grid-cols-2 gap-2.5">
            <KotakInfo
              ikon={<Users className="h-4 w-4" />}
              label="Jumlah formasi"
              nilai={`${formatAngka(formasi.jumlah)} orang`}
            />
            <KotakInfo
              ikon={<Users className="h-4 w-4" />}
              label="Jurusan terbuka"
              nilai={`${formatAngka(hitungJumlahJurusan(formasi.nama_pendidikan))} jurusan`}
            />
            <KotakInfo
              ikon={<Wallet className="h-4 w-4" />}
              label="Penghasilan"
              nilai={formatRentangPenuh(formasi.penghasilan_min, formasi.penghasilan_max)}
              lebar
            />
            <KotakInfo
              ikon={<CalendarDays className="h-4 w-4" />}
              label="Batas usia"
              nilai={`${formasi.usia_min} – ${formasi.usia_max} tahun`}
            />
            <KotakInfo
              ikon={<Briefcase className="h-4 w-4" />}
              label="Kode jabatan"
              nilai={formasi.jabatan_kode}
            />
          </div>

          <Bagian berjudul="Lokasi formasi">
            <p className="flex items-start gap-2 text-[13px] leading-relaxed text-ink-soft">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" strokeWidth={2} />
              <span>{formasi.lokasi_formasi}</span>
            </p>
          </Bagian>

          <Bagian berjudul={`Nama pendidikan (${formatAngka(daftarJurusan.length)})`}>
            <div className="flex flex-wrap gap-1.5">
              {daftarJurusan.map((jurusan) => (
                <span
                  key={jurusan}
                  className="rounded-md border border-line bg-white px-2 py-1 text-[11.5px] leading-tight text-ink-soft"
                >
                  {jurusan}
                </span>
              ))}
            </div>
          </Bagian>

          {formasi.jobdesc && (
            <Bagian berjudul="Deskripsi tugas">
              <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink-soft">
                {formasi.jobdesc}
              </p>
            </Bagian>
          )}

          <Bagian berjudul={`Persyaratan (${formatAngka(daftarPersyaratan.length)})`}>
            {daftarPersyaratan.length === 0 ? (
              <p className="text-[13px] text-ink-faint">Tidak ada persyaratan khusus.</p>
            ) : (
              <ol className="space-y-2.5">
                {daftarPersyaratan.map((syarat, indeks) => (
                  <li key={indeks} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper-deep font-mono text-[10px] font-semibold text-ink-soft">
                      {indeks + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12.5px] leading-relaxed text-ink-soft">{syarat.nama}</p>
                      {syarat.wajib === 1 && (
                        <span className="mt-1 inline-block rounded bg-rust/[0.08] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rust">
                          Wajib
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Bagian>
        </div>
      </div>
    </div>
  );
}

function formatRentangPenuh(minimum: number | null, maksimum: number | null): string {
  if (minimum === null && maksimum === null) return "Tidak disebutkan";
  if (minimum !== null && maksimum !== null && minimum !== maksimum) {
    return `${formatRupiah(minimum)} – ${formatRupiah(maksimum)}`;
  }
  return formatRupiah(minimum ?? maksimum);
}

interface PropsKotakInfo {
  ikon: React.ReactNode;
  label: string;
  nilai: string;
  lebar?: boolean;
}

function KotakInfo({ ikon, label, nilai, lebar }: PropsKotakInfo) {
  return (
    <div
      className={`rounded-lg border border-line bg-white px-3 py-2.5 ${lebar ? "col-span-2" : ""}`}
    >
      <p className="mb-1 flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-wide text-ink-faint">
        <span className="text-ink-faint">{ikon}</span>
        {label}
      </p>
      <p className="text-[13px] font-semibold leading-snug text-ink">{nilai}</p>
    </div>
  );
}

function Bagian({ berjudul, children }: { berjudul: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2.5 border-b border-line pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
        {berjudul}
      </h3>
      {children}
    </section>
  );
}
