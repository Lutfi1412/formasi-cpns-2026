import type { ReactNode } from "react";

interface PropsLabel {
  teks: string;
  nomor?: string;
  petunjuk?: ReactNode;
}

export function LabelFilter({ teks, nomor, petunjuk }: PropsLabel) {
  return (
    <div className="mb-2 flex items-start justify-between gap-3">
      <div className="flex items-baseline gap-2">
        {nomor && (
          <span className="font-mono text-[11px] font-medium text-ink-faint">{nomor}</span>
        )}
        <span className="text-[13px] font-semibold tracking-tight text-ink">{teks}</span>
      </div>
      {petunjuk && (
        <span className="max-w-[60%] text-right text-[11px] leading-snug text-ink-faint">
          {petunjuk}
        </span>
      )}
    </div>
  );
}
