import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";

interface Props {
  daftarKata: string[];
  onUbah: (kata: string[]) => void;
  placeholder?: string;
  labelTambah?: string;
}

export function InputKataChip({
  daftarKata,
  onUbah,
  placeholder = "Tambah kata lalu tekan Enter",
  labelTambah = "Tambah kata",
}: Props) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function tambahKata() {
    const bersih = draft.trim();
    if (bersih === "") return;
    const sudahAda = daftarKata.some(
      (kata) => kata.toLowerCase() === bersih.toLowerCase(),
    );
    if (!sudahAda) onUbah([...daftarKata, bersih]);
    setDraft("");
    inputRef.current?.focus();
  }

  function hapusKata(kata: string) {
    onUbah(daftarKata.filter((item) => item !== kata));
  }

  return (
    <div>
      {daftarKata.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {daftarKata.map((kata) => (
            <span
              key={kata}
              className="inline-flex items-center gap-1.5 rounded-md border border-rust/30 bg-rust/[0.07] py-1 pl-2 pr-1 text-[11px] font-medium text-rust"
            >
              {kata}
              <button
                type="button"
                onClick={() => hapusKata(kata)}
                className="flex h-4 w-4 items-center justify-center rounded text-rust/60 transition-colors hover:bg-rust/15 hover:text-rust"
                aria-label={`Hapus kata ${kata}`}
              >
                <X className="h-3 w-3" strokeWidth={2.5} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 transition-colors focus-within:border-pine/40 focus-within:ring-2 focus-within:ring-pine/10">
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              tambahKata();
            } else if (event.key === "Backspace" && draft === "" && daftarKata.length > 0) {
              hapusKata(daftarKata[daftarKata.length - 1]);
            }
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-faint/80"
        />
        <button
          type="button"
          onClick={tambahKata}
          disabled={draft.trim() === ""}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-ink-faint transition-colors hover:bg-paper-deep hover:text-ink disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label={labelTambah}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
