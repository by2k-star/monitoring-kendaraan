import { useEffect, useMemo, useState } from 'react';
import { Bike, Car, Plus, Pencil, Trash2, Search, Filter } from 'lucide-react';
import type { Roda, Vehicle, VehicleInput } from '@/lib/types';
import { formatRupiah, formatDate } from '@/lib/format';
import VehicleForm from '@/components/VehicleForm';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';

export default function Kendaraan({
  vehicles,
  loading,
  submitting,
  initialEdit,
  onConsumeEdit,
  onCreate,
  onUpdate,
  onDelete,
}: {
  vehicles: Vehicle[];
  loading: boolean;
  submitting: boolean;
  initialEdit?: Vehicle | null;
  onConsumeEdit?: () => void;
  onCreate: (input: VehicleInput) => Promise<void>;
  onUpdate: (id: number, input: VehicleInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [roda, setRoda] = useState<Roda | 'all'>('all');
  const [q, setQ] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [confirmDel, setConfirmDel] = useState<Vehicle | null>(null);

  useEffect(() => {
    if (initialEdit) {
      setEditing(initialEdit);
      setShowForm(true);
      onConsumeEdit?.();
    }
  }, [initialEdit, onConsumeEdit]);

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (roda !== 'all' && v.roda !== roda) return false;
      if (q) {
        const hay = `${v.nopol} ${v.pemilik} ${v.merk} ${v.jenis} ${v.warna}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [vehicles, roda, q]);

  const roda2 = filtered.filter((v) => v.roda === 2);
  const roda4 = filtered.filter((v) => v.roda === 4);

  async function handleSubmit(input: VehicleInput) {
    if (editing) {
      await onUpdate(editing.id, input);
    } else {
      await onCreate(input);
    }
    setShowForm(false);
    setEditing(null);
  }

  function openEdit(v: Vehicle) {
    setEditing(v);
    setShowForm(true);
  }

  async function confirmDelete() {
    if (!confirmDel) return;
    await onDelete(confirmDel.id);
    setConfirmDel(null);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Input Kendaraan</h1>
          <p className="text-sm text-ink-500">Kelola data kendaraan roda 2 dan roda 4 — tambah, edit, hapus.</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="btn-primary shrink-0"
        >
          <Plus className="h-4 w-4" />
          Tambah Kendaraan
        </button>
      </div>

      {/* Filter bar */}
      <div className="card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <span className="label"><Filter className="mr-1 inline h-3.5 w-3.5" />Jenis Roda</span>
            <div className="grid grid-cols-3 gap-2">
              {([['all', 'Semua'], [2, 'Roda 2'], [4, 'Roda 4']] as const).map(([val, label]) => (
                <button
                  key={String(val)}
                  onClick={() => setRoda(val as Roda | 'all')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-2.5 text-xs font-semibold transition ${
                    roda === val
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-ink-200 text-ink-500 hover:border-ink-300'
                  }`}
                >
                  {val === 2 && <Bike className="h-4 w-4" />}
                  {val === 4 && <Car className="h-4 w-4" />}
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <span className="label"><Search className="mr-1 inline h-3.5 w-3.5" />Pencarian</span>
            <input
              className="input"
              placeholder="Cari nopol, pemilik, merk, jenis, warna…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Roda 2 table */}
      <VehicleTable
        title="Kendaraan Roda 2"
        icon={Bike}
        vehicles={roda2}
        loading={loading}
        roda={2}
        onEdit={openEdit}
        onDelete={setConfirmDel}
      />

      {/* Roda 4 table */}
      <VehicleTable
        title="Kendaraan Roda 4"
        icon={Car}
        vehicles={roda4}
        loading={loading}
        roda={4}
        onEdit={openEdit}
        onDelete={setConfirmDel}
      />

      {showForm && (
        <VehicleForm
          initial={editing}
          onSubmit={handleSubmit}
          onClose={() => { setShowForm(false); setEditing(null); }}
          submitting={submitting}
        />
      )}

      {confirmDel && (
        <ConfirmDialog
          label={`Hapus ${confirmDel.nopol}?`
          }
          description={`Data kendaraan ${confirmDel.merk} (${confirmDel.nopol}) milik ${confirmDel.pemilik} akan dihapus permanen.`}
          onCancel={() => setConfirmDel(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

function VehicleTable({
  title,
  icon: Icon,
  vehicles,
  loading,
  roda,
  onEdit,
  onDelete,
}: {
  title: string;
  icon: typeof Bike;
  vehicles: Vehicle[];
  loading: boolean;
  roda: Roda;
  onEdit: (v: Vehicle) => void;
  onDelete: (v: Vehicle) => void;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className={`grid h-9 w-9 place-items-center rounded-xl ${roda === 2 ? 'bg-brand-500/15 text-brand-600' : 'bg-ink-900/10 text-ink-700'}`}>
            <Icon className="h-5 w-5" />
          </div>
          <h2 className="font-bold text-ink-900">{title}</h2>
        </div>
        <span className="text-xs font-semibold text-ink-500">{vehicles.length} unit</span>
      </div>
      {loading ? (
        <div className="px-5 py-16 text-center text-sm text-ink-400">Memuat data…</div>
      ) : vehicles.length === 0 ? (
        <EmptyState icon={roda === 2 ? Bike : Car} title={`Belum ada kendaraan roda ${roda}`} description="Tekan tombol Tambah Kendaraan untuk mulai mengisi data." />
      ) : (
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Nopol</th>
                <th>Pemilik</th>
                <th>Jenis</th>
                <th>Merk / Tahun</th>
                <th>Warna</th>
                <th className="hidden lg:table-cell">No. BPKB</th>
                <th className="hidden md:table-cell">No. Rangka</th>
                <th className="hidden md:table-cell">No. Mesin</th>
                <th className="hidden xl:table-cell">CC</th>
                <th className="hidden xl:table-cell">BBM</th>
                <th>Pajak</th>
                <th>Jatuh Tempo</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="font-mono font-semibold text-ink-900">{v.nopol}</td>
                  <td className="font-medium text-ink-800">{v.pemilik}</td>
                  <td>{v.jenis}</td>
                  <td>
                    <p className="font-medium text-ink-700">{v.merk}</p>
                    <p className="text-xs text-ink-500">{v.tahun}</p>
                  </td>
                  <td>{v.warna || '-'}</td>
                  <td className="hidden lg:table-cell font-mono text-xs text-ink-500">{v.no_bpkb || '-'}</td>
                  <td className="hidden md:table-cell font-mono text-xs text-ink-500">{v.no_rangka || '-'}</td>
                  <td className="hidden md:table-cell font-mono text-xs text-ink-500">{v.no_mesin || '-'}</td>
                  <td className="hidden xl:table-cell">{v.isi_silinder || '-'}</td>
                  <td className="hidden xl:table-cell">{v.bahan_bakar}</td>
                  <td className="font-medium">{formatRupiah(v.nilai_pajak)}</td>
                  <td>{formatDate(v.jatuh_tempo)}</td>
                  <td><StatusBadge status={v.status} jatuhTempo={v.jatuh_tempo} /></td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onEdit(v)}
                        className="grid h-8 w-8 place-items-center rounded-lg bg-ink-100 text-ink-600 transition hover:bg-brand-100 hover:text-brand-600"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(v)}
                        className="grid h-8 w-8 place-items-center rounded-lg bg-danger-500/10 text-danger-600 transition hover:bg-danger-500/20"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ConfirmDialog({
  label,
  description,
  onCancel,
  onConfirm,
}: {
  label: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-sm animate-pop-in rounded-2xl bg-white p-6 shadow-2xl">
        <div className="grid h-12 w-12 place-items-center rounded-xl bg-danger-500/15 text-danger-600">
          <Trash2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-ink-900">{label}</h3>
        <p className="mt-1.5 text-sm text-ink-500">{description}</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button onClick={onCancel} className="btn-ghost">Batal</button>
          <button onClick={onConfirm} className="btn-danger">Ya, Hapus</button>
        </div>
      </div>
    </div>
  );
}
