import { useEffect, useState, type FormEvent } from 'react';
import { X, Bike, Car, Save, Loader2, User as UserIcon, CarFront, Receipt } from 'lucide-react';
import type { Roda, TaxStatus, Vehicle, VehicleInput } from '@/lib/types';
import { emptyVehicle } from '@/lib/vehicles';

const JENIS_RODA2 = ['Sepeda Motor', 'Motor Matic', 'Motor Sport', 'Motor Bebek', 'Skuter'];
const JENIS_RODA4 = ['Sedan', 'SUV', 'MPV', 'Hatchback', 'Pickup', 'Bus', 'Truk', 'Minibus'];
const BAHAN_BAKAR = ['Bensin', 'Diesel', 'Listrik', 'Hybrid'];

export default function VehicleForm({
  initial,
  onSubmit,
  onClose,
  submitting,
}: {
  initial?: Vehicle | null;
  onSubmit: (input: VehicleInput) => void;
  onClose: () => void;
  submitting: boolean;
}) {
  const [form, setForm] = useState<VehicleInput>(emptyVehicle());
  const [error, setError] = useState('');

  useEffect(() => {
    if (initial) {
      const { id: _id, created_at: _c, updated_at: _u, ...rest } = initial;
      void _id; void _c; void _u;
      setForm(rest);
    } else {
      setForm({ ...emptyVehicle(), roda: 2, jenis: JENIS_RODA2[0] });
    }
  }, [initial]);

  function set<K extends keyof VehicleInput>(key: K, value: VehicleInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleRoda(roda: Roda) {
    setForm((f) => ({
      ...f,
      roda,
      jenis: roda === 2 ? JENIS_RODA2[0] : JENIS_RODA4[0],
    }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.nopol.trim() || !form.pemilik.trim() || !form.merk.trim()) {
      setError('Nomor polisi, pemilik, dan merk wajib diisi.');
      return;
    }
    if (form.nilai_pajak < 0) {
      setError('Nilai pajak tidak boleh negatif.');
      return;
    }
    onSubmit(form);
  }

  const jenisOptions = form.roda === 2 ? JENIS_RODA2 : JENIS_RODA4;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex max-h-screen w-full max-w-2xl flex-col animate-pop-in bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between border-b border-ink-100 bg-white px-5 py-4">
          <div>
            <h3 className="text-lg font-bold text-ink-900">
              {initial ? 'Edit Kendaraan' : 'Input Kendaraan'}
            </h3>
            <p className="text-xs text-ink-500">
              {initial ? 'Perbarui data kendaraan' : 'Tambah data kendaraan baru'}
            </p>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 text-ink-500 hover:bg-ink-100" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-5">
          {/* Roda selector */}
          <div className="mb-5">
            <span className="label">Jumlah Roda</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoda(2)}
                className={`flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                  form.roda === 2
                    ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-100'
                    : 'border-ink-200 hover:border-ink-300'
                }`}
              >
                <Bike className={`h-6 w-6 ${form.roda === 2 ? 'text-brand-600' : 'text-ink-400'}`} />
                <div>
                  <p className="text-sm font-semibold text-ink-800">Roda 2</p>
                  <p className="text-xs text-ink-500">Sepeda motor & lainnya</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleRoda(4)}
                className={`flex items-center gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                  form.roda === 4
                    ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-100'
                    : 'border-ink-200 hover:border-ink-300'
                }`}
              >
                <Car className={`h-6 w-6 ${form.roda === 4 ? 'text-brand-600' : 'text-ink-400'}`} />
                <div>
                  <p className="text-sm font-semibold text-ink-800">Roda 4</p>
                  <p className="text-xs text-ink-500">Mobil & lainnya</p>
                </div>
              </button>
            </div>
          </div>

          {/* Section: Identitas Pemilik */}
          <SectionTitle icon={UserIcon} title="Identitas Pemilik" />
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nomor Polisi *" full>
              <input
                className="input uppercase"
                value={form.nopol}
                onChange={(e) => set('nopol', e.target.value)}
                placeholder="AB 1234 CD"
                required
              />
            </Field>
            <Field label="Nama Pemilik *">
              <input
                className="input"
                value={form.pemilik}
                onChange={(e) => set('pemilik', e.target.value)}
                placeholder="Nama pemilik"
                required
              />
            </Field>
            <Field label="Alamat">
              <input
                className="input"
                value={form.alamat}
                onChange={(e) => set('alamat', e.target.value)}
                placeholder="Alamat pemilik"
              />
            </Field>
          </div>

          {/* Section: Spesifikasi Kendaraan */}
          <SectionTitle icon={CarFront} title="Spesifikasi Kendaraan" />
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Jenis Kendaraan">
              <select
                className="input"
                value={form.jenis}
                onChange={(e) => set('jenis', e.target.value)}
              >
                {jenisOptions.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </Field>
            <Field label="Merk / Tipe *">
              <input
                className="input"
                value={form.merk}
                onChange={(e) => set('merk', e.target.value)}
                placeholder="Honda, Toyota, dll"
                required
              />
            </Field>
            <Field label="Tahun Pembuatan">
              <input
                type="number"
                className="input"
                value={form.tahun}
                min={1900}
                max={new Date().getFullYear() + 1}
                onChange={(e) => set('tahun', Number(e.target.value))}
              />
            </Field>
            <Field label="Warna">
              <input
                className="input"
                value={form.warna}
                onChange={(e) => set('warna', e.target.value)}
                placeholder="Hitam, Merah, dll"
              />
            </Field>
            <Field label="No. Rangka">
              <input
                className="input font-mono"
                value={form.no_rangka}
                onChange={(e) => set('no_rangka', e.target.value)}
              />
            </Field>
            <Field label="No. Mesin">
              <input
                className="input font-mono"
                value={form.no_mesin}
                onChange={(e) => set('no_mesin', e.target.value)}
              />
            </Field>
            <Field label="No. BPKB">
              <input
                className="input font-mono"
                value={form.no_bpkb}
                onChange={(e) => set('no_bpkb', e.target.value)}
              />
            </Field>
            <Field label="Isi Silinder (CC)">
              <input
                type="number"
                className="input"
                value={form.isi_silinder}
                min={0}
                onChange={(e) => set('isi_silinder', Number(e.target.value))}
              />
            </Field>
            <Field label="Bahan Bakar">
              <select
                className="input"
                value={form.bahan_bakar}
                onChange={(e) => set('bahan_bakar', e.target.value)}
              >
                {BAHAN_BAKAR.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Section: Pajak & Pembayaran */}
          <SectionTitle icon={Receipt} title="Pajak & Pembayaran" />
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nilai Pajak (Rp)">
              <input
                type="number"
                className="input"
                value={form.nilai_pajak}
                min={0}
                onChange={(e) => set('nilai_pajak', Number(e.target.value))}
              />
            </Field>
            <Field label="Jatuh Tempo">
              <input
                type="date"
                className="input"
                value={form.jatuh_tempo}
                onChange={(e) => set('jatuh_tempo', e.target.value)}
                required
              />
            </Field>
            <Field label="Status Pembayaran" full>
              <div className="grid grid-cols-2 gap-2">
                {(['BELUM', 'SUDAH'] as TaxStatus[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => set('status', s)}
                    className={`rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${
                      form.status === s
                        ? s === 'SUDAH'
                          ? 'border-success-500 bg-success-500/10 text-success-600'
                          : 'border-accent-500 bg-accent-500/10 text-accent-600'
                        : 'border-ink-200 text-ink-500 hover:border-ink-300'
                    }`}
                  >
                    {s === 'SUDAH' ? 'Sudah Dibayar' : 'Belum Dibayar'}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Catatan" full>
              <input
                className="input"
                value={form.catatan}
                onChange={(e) => set('catatan', e.target.value)}
                placeholder="Opsional"
              />
            </Field>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-danger-500/10 px-3.5 py-2.5 text-sm font-medium text-danger-600">
              {error}
            </div>
          )}
        </form>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-ink-100 bg-white px-5 py-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="btn-ghost">
            Batal
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="btn-primary"
            disabled={submitting}
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {initial ? 'Simpan Perubahan' : 'Simpan Kendaraan'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title }: { icon: typeof UserIcon; title: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <Icon className="h-4 w-4 text-brand-500" />
      <h4 className="text-sm font-bold uppercase tracking-wide text-ink-500">{title}</h4>
      <div className="h-px flex-1 bg-ink-100" />
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <span className="label">{label}</span>
      {children}
    </div>
  );
}
