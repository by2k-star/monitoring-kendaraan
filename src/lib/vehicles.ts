import type { Vehicle, VehicleInput } from './types';

export function emptyVehicle(): VehicleInput {
  return {
    nopol: '',
    pemilik: '',
    alamat: '',
    roda: 2,
    jenis: 'Sepeda Motor',
    merk: '',
    tahun: new Date().getFullYear(),
    warna: '',
    no_rangka: '',
    no_mesin: '',
    no_bpkb: '',
    isi_silinder: 0,
    bahan_bakar: 'Bensin',
    nilai_pajak: 0,
    jatuh_tempo: new Date().toISOString().slice(0, 10),
    status: 'BELUM',
    catatan: '',
  };
}

let nextId = 100;

export function createVehicleStore(initial: Vehicle[]) {
  let vehicles = [...initial];
  const listeners = new Set<() => void>();

  function emit() {
    listeners.forEach((l) => l());
  }

  return {
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    snapshot(): Vehicle[] {
      return vehicles;
    },
    async list(): Promise<Vehicle[]> {
      return [...vehicles].sort((a, b) =>
        a.jatuh_tempo.localeCompare(b.jatuh_tempo)
      );
    },
    async create(input: VehicleInput): Promise<Vehicle> {
      const now = new Date().toISOString();
      const v: Vehicle = {
        ...input,
        nopol: input.nopol.trim().toUpperCase(),
        pemilik: input.pemilik.trim(),
        id: nextId++,
        created_at: now,
        updated_at: now,
      };
      vehicles = [v, ...vehicles];
      emit();
      return v;
    },
    async update(id: number, input: VehicleInput): Promise<Vehicle> {
      const now = new Date().toISOString();
      vehicles = vehicles.map((v) =>
        v.id === id
          ? { ...v, ...input, nopol: input.nopol.trim().toUpperCase(), pemilik: input.pemilik.trim(), updated_at: now }
          : v
      );
      emit();
      const found = vehicles.find((v) => v.id === id)!;
      return found;
    },
    async remove(id: number): Promise<void> {
      vehicles = vehicles.filter((v) => v.id !== id);
      emit();
    },
  };
}

export type VehicleStore = ReturnType<typeof createVehicleStore>;
