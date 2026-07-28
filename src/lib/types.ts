export interface User {
  id: number;
  username: string;
  password: string;
  name: string;
}

export type Roda = 2 | 4;
export type TaxStatus = 'SUDAH' | 'BELUM';

export interface Vehicle {
  id: number;
  nopol: string;
  pemilik: string;
  alamat: string;
  roda: Roda;
  jenis: string;
  merk: string;
  tahun: number;
  warna: string;
  no_rangka: string;
  no_mesin: string;
  no_bpkb: string;
  isi_silinder: number;
  bahan_bakar: string;
  nilai_pajak: number;
  jatuh_tempo: string; // YYYY-MM-DD
  status: TaxStatus;
  catatan: string;
  created_at: string;
  updated_at: string;
}

export type VehicleInput = Omit<Vehicle, 'id' | 'created_at' | 'updated_at'>;
