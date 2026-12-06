export interface Persyaratan {
  nama: string;
  wajib: number;
}

export interface Formasi {
  id: string;
  event_id: string;
  nama_event: string;
  instansi: string;
  jenis_pengadaan: string;
  jenis_formasi: string;
  periode: number;
  jabatan_kode: string;
  nama_jabatan: string;
  nama_pendidikan: string | null;
  pendidikan_relevan: string[];
  lokasi_formasi: string;
  is_disabilitas: string | null;
  jumlah: number;
  usia_min: number;
  usia_max: number;
  jobdesc: string | null;
  penghasilan_min: number | null;
  penghasilan_max: number | null;
  is_butuh_str: number | null;
  persyaratan: Persyaratan[];
}

export interface DataFormasi {
  total: number;
  data: Formasi[];
}

export type JenisPendidikan = "informatika" | "psikologi";

export interface OpsiHitung {
  nilai: string;
  jumlah: number;
}
