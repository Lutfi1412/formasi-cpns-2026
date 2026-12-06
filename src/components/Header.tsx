import { Database, ExternalLink } from "lucide-react";
import type { JenisPendidikan } from "../types/formasi";
import { formatAngka } from "../utils/teks";

interface Props {
  pendidikanAktif: JenisPendidikan;
  totalInformatika: number;
  totalPsikologi: number;
}

export function Header({ pendidikanAktif, totalInformatika, totalPsikologi }: Props) {
  const totalAktif = pendidikanAktif === "informatika" ? totalInformatika : totalPsikologi;

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-pine text-paper">
            <Database className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <div className="leading-tight">
            <p className="text-[14px] font-bold tracking-tight text-ink">Peta Formasi CPNS</p>
            {/* <p className="text-[11px] text-ink-faint">Seleksi CASN 2026 · data hasil scraping</p> */}
          </div>
        </div>

        <div className="hidden items-center gap-3 text-[11px] text-ink-soft sm:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-pine" />
            Informatika
            <span className="font-mono font-semibold text-ink">
              {formatAngka(totalInformatika)}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-rust" />
            Psikologi
            <span className="font-mono font-semibold text-ink">{formatAngka(totalPsikologi)}</span>
          </span>
        </div>

        <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-faint sm:hidden">
          <span className="font-mono text-ink">{formatAngka(totalAktif)}</span> formasi
        </span>

        <a
          href="https://sscasn.bkn.go.id/daftar-formasi/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-ink-soft transition-colors hover:border-ink/25 hover:text-ink md:flex"
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
          Sumber data
        </a>
      </div>
    </header>
  );
}
