import { useMemo, useState } from 'react';
import {
  Bike, Car, CheckCircle2, Clock, AlertTriangle, Wallet, Search, Gauge,
} from 'lucide-react';
import type { Vehicle } from '@/lib/types';
import { formatRupiah, formatDate, monthKey, monthLabel } from '@/lib/format';
import StatusBadge, { statusMeta } from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';

const MONTHS = (() => {
  const arr: string[] = [];
  const now = new Date();
  for (let i = -6; i <= 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    arr.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return Array.from(new Set(arr));
})();

type Filter = 'all' | 'SUDAH' | 'BELUM' | 'TELAT';

export default function Dashboard({
  vehicles,
  loading,
  onEdit,
  onDelete,
  onToggleStatus,
}: {
  vehicles: Vehicle[];
  loading: boolean;
  onEdit: (v: Vehicle) => void;
  onDelete: (v: Vehicle) => void;
  onToggleStatus: (v: Vehicle) => void;
}) {
  const [month, setMonth] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<Filter>('all');
  const [roda, setRoda] = useState<'all' | 2 | 4>('all');
  const [q, setQ] = useState('');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (month !== 'all' && monthKey(v.jatuh_tempo) !== month) return false;
      if (roda !== 'all' && v.roda !== roda) return false;
      if (q) {
        const hay = `${v.nopol} ${v.pemilik} ${v.merk} ${v.jenis}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      if (statusFilter !== 'all') {
        const m = statusMeta(v.status, v.jatuh_tempo);
        if (statusFilter === 'TELAT' && m.label !== 'Telat') return false;
        if (statusFilter === 'SUDAH' && v.status !== 'SUDAH') return false;
        if (statusFilter === 'BELUM' && v.status !== 'BELUM') return false;
      }
      return true;
    });
  }, [vehicles, month, statusFilter, roda, q]);

  const stats = useMemo(() => {
    const base = filtered;
    const lunas = base.filter((v) => v.status === 'SUDAH').length;
    const belum = base.filter((v) => v.status === 'BELUM').length;
    const telat = base.filter((v) => {
      const due = new Date(v.jatuh_tempo);
      return v.status === 'BELUM' && due < today;
    }).length;
    const penerimaan = base
      .filter((v) => v.status === 'SUDAH')
      .reduce((s, v) => s + v.nilai_pajak, 0);
    const tagihan = base
      .filter((v) => v.status === 'BELUM')
      .reduce((s, v) => s + v.nilai_pajak, 0);
    return { total: base.length, lunas, belum, telat, penerimaan, tagihan };
  }, [filtered]);

  const statusTabs: { id: Filter; label: string; icon: typeof CheckCircle2 }[] = [
    { id: 'all', label: 'Semua', icon: Gauge },
    { id: 'TELAT', label: 'Telat', icon: AlertTriangle },
    { id: 'BELUM', label: 'Belum', icon: Clock },
    { id: 'SUDAH', label: 'Lunas', icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-ink-900">Monitoring Pajak</h1>
        <p className="text-sm text-ink-500">
          Pantau status pajak kendaraan — berwarna hijau (lunas), kuning (belum), merah (telat).
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total Kendaraan" value={String(stats.total)} icon={Bike} tone="brand" />
        <StatCard label="Pajak Lunas" value={String(stats.lunas)} icon={CheckCircle2} tone="success" />
        <StatCard label="Belum Dibayar" value={String(stats.belum)} icon={Clock} tone="accent" />
        <StatCard label="Telat Jatuh Tempo" value={String(stats.telat)} icon={AlertTriangle} tone="danger" />
      </div>

      {/* Financial summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-5">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-success-500/15 text-success-600">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Penerimaan (Lunas)</p>
            <p className="text-xl font-bold text-ink-900">{formatRupiah(stats.penerimaan)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-accent-500/15 text-accent-600">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Tagihan Tertunggak</p>
            <p className="text-xl font-bold text-ink-900">{formatRupiah(stats.tagihan)}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <span className="label">Bulan Jatuh Tempo</span>
              <select className="input" value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="all">Semua Bulan</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>{monthLabel(m)}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="label">Jenis Roda</span>
              <div className="grid grid-cols-3 gap-2">
                {([['all', 'Semua'], [2, 'Roda 2'], [4, 'Roda 4']] as const).map(([val, label]) => (
                  <button
                    key={String(val)}
                    onClick={() => setRoda(val as 'all' | 2 | 4)}
                    className={`rounded-xl border-2 px-2 py-2.5 text-xs font-semibold transition ${
                      roda === val
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-ink-200 text-ink-500 hover:border-ink-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="label">Pencarian</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  className="input pl-9"
                  placeholder="Nopol, pemilik, merk…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Status tabs */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {statusTabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setStatusFilter(t.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    statusFilter === t.id
                      ? 'bg-ink-900 text-white'
                      : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
          <h2 className="font-bold text-ink-900">Daftar Kendaraan</h2>
          <span className="text-xs text-ink-500">{filtered.length} data</span>
        </div>
        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-ink-400">Memuat data…</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Bike} title="Tidak ada data" description="Belum ada kendaraan yang cocok dengan filter ini." />
        ) : (
          <div className="table-wrap border-0">
            <table className="table">
              <thead>
                <tr>
                  <th>Nopol</th>
                  <th>Kendaraan</th>
                  <th className="hidden sm:table-cell">Pemilik</th>
                  <th>Jatuh Tempo</th>
                  <th>Status</th>
                  <th className="hidden md:table-cell">Pajak</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((v) => {
                  const m = statusMeta(v.status, v.jatuh_tempo);
                  return (
                    <tr key={v.id} className={m.rowAccent}>
                      <td className="font-mono font-semibold text-ink-900">{v.nopol}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          {v.roda === 2 ? <Bike className="h-4 w-4 text-brand-500" /> : <Car className="h-4 w-4 text-brand-500" />}
                          <div>
                            <p className="font-medium text-ink-800">{v.merk}</p>
                            <p className="text-xs text-ink-500">{v.jenis} · {v.roda} roda</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden sm:table-cell">{v.pemilik}</td>
                      <td>{formatDate(v.jatuh_tempo)}</td>
                      <td><StatusBadge status={v.status} jatuhTempo={v.jatuh_tempo} /></td>
                      <td className="hidden md:table-cell font-medium">{formatRupiah(v.nilai_pajak)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onToggleStatus(v)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 transition hover:bg-brand-50"
                            title="Ubah status pajak"
                          >
                            {v.status === 'SUDAH' ? 'Tandai Belum' : 'Tandai Lunas'}
                          </button>
                          <button
                            onClick={() => onEdit(v)}
                            className="rounded-lg bg-ink-100 px-2.5 py-1.5 text-xs font-semibold text-ink-600 transition hover:bg-ink-200"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => onDelete(v)}
                            className="rounded-lg bg-danger-500/10 px-2.5 py-1.5 text-xs font-semibold text-danger-600 transition hover:bg-danger-500/20"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: typeof Bike;
  tone: 'brand' | 'success' | 'accent' | 'danger';
}) {
  const tones = {
    brand: 'bg-brand-500/15 text-brand-600',
    success: 'bg-success-500/15 text-success-600',
    accent: 'bg-accent-500/15 text-accent-600',
    danger: 'bg-danger-500/15 text-danger-600',
  };
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
          <p className="text-xl font-bold text-ink-900 sm:text-2xl">{value}</p>
        </div>
      </div>
    </div>
  );
}
