import { useMemo, useState } from 'react';
import { FileText, Printer, Bike, Car, CheckCircle2, Clock, AlertTriangle, Wallet } from 'lucide-react';
import type { Roda, Vehicle } from '@/lib/types';
import { formatRupiah, formatDate, monthKey, monthLabel, monthLabel as ml } from '@/lib/format';
import StatusBadge from '@/components/StatusBadge';
import EmptyState from '@/components/EmptyState';

const MONTHS = (() => {
  const arr: string[] = [];
  const now = new Date();
  for (let i = -11; i <= 0; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    arr.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return Array.from(new Set(arr));
})();

export default function Laporan({ vehicles }: { vehicles: Vehicle[] }) {
  const [month, setMonth] = useState<string>('all');
  const [roda, setRoda] = useState<Roda | 'all'>('all');
  const [status, setStatus] = useState<'all' | 'SUDAH' | 'BELUM'>('all');

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      if (month !== 'all' && monthKey(v.jatuh_tempo) !== month) return false;
      if (roda !== 'all' && v.roda !== roda) return false;
      if (status !== 'all' && v.status !== status) return false;
      return true;
    });
  }, [vehicles, month, roda, status]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const summary = useMemo(() => {
    const lunas = filtered.filter((v) => v.status === 'SUDAH');
    const belum = filtered.filter((v) => v.status === 'BELUM');
    const telat = belum.filter((v) => new Date(v.jatuh_tempo) < today);
    return {
      total: filtered.length,
      lunas: lunas.length,
      belum: belum.length,
      telat: telat.length,
      penerimaan: lunas.reduce((s, v) => s + v.nilai_pajak, 0),
      tagihan: belum.reduce((s, v) => s + v.nilai_pajak, 0),
    };
  }, [filtered]);

  const roda2 = filtered.filter((v) => v.roda === 2);
  const roda4 = filtered.filter((v) => v.roda === 4);

  const periodeLabel = month === 'all' ? 'Semua Periode' : monthLabel(month);
  const jenisLabel = roda === 'all' ? 'Semua Jenis' : `Roda ${roda}`;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Laporan Pajak</h1>
          <p className="text-sm text-ink-500">Filter laporan per bulan, jenis kendaraan, dan status pembayaran.</p>
        </div>
        <button onClick={() => window.print()} className="btn-primary shrink-0">
          <Printer className="h-4 w-4" />
          Cetak Laporan
        </button>
      </div>

      {/* Filters */}
      <div className="no-print card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <span className="label">Bulan</span>
            <select className="input" value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="all">Semua Bulan</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>{ml(m)}</option>
              ))}
            </select>
          </div>
          <div>
            <span className="label">Jenis Roda</span>
            <select className="input" value={roda} onChange={(e) => setRoda(e.target.value as Roda | 'all')}>
              <option value="all">Semua Jenis</option>
              <option value={2}>Roda 2</option>
              <option value={4}>Roda 4</option>
            </select>
          </div>
          <div>
            <span className="label">Status Pembayaran</span>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as 'all' | 'SUDAH' | 'BELUM')}>
              <option value="all">Semua Status</option>
              <option value="SUDAH">Sudah Dibayar</option>
              <option value="BELUM">Belum Dibayar</option>
            </select>
          </div>
        </div>
      </div>

      {/* Print area */}
      <div id="print-area" className="space-y-6">
        {/* Print header (only visible when printing) */}
        <div className="hidden print:block">
          <h1 className="text-2xl font-bold">Laporan Monitoring Pajak Kendaraan</h1>
          <p className="text-sm">Periode: {periodeLabel} &nbsp;|&nbsp; Jenis: {jenisLabel} &nbsp;|&nbsp; Status: {status === 'all' ? 'Semua' : status}</p>
          <p className="text-sm">Dicetak: {formatDate(new Date().toISOString())}</p>
          <hr className="my-4" />
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <SumCard label="Total" value={String(summary.total)} icon={FileText} tone="brand" />
          <SumCard label="Lunas" value={String(summary.lunas)} icon={CheckCircle2} tone="success" />
          <SumCard label="Belum" value={String(summary.belum)} icon={Clock} tone="accent" />
          <SumCard label="Telat" value={String(summary.telat)} icon={AlertTriangle} tone="danger" />
        </div>

        <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="card flex items-center gap-4 p-5">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-success-500/15 text-success-600">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Penerimaan</p>
              <p className="text-lg font-bold text-ink-900">{formatRupiah(summary.penerimaan)}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4 p-5">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent-500/15 text-accent-600">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Tagihan</p>
              <p className="text-lg font-bold text-ink-900">{formatRupiah(summary.tagihan)}</p>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="no-print card">
            <EmptyState icon={FileText} title="Tidak ada data" description="Tidak ada kendaraan untuk filter yang dipilih." />
          </div>
        ) : (
          <>
            {/* Print financial summary */}
            <div className="hidden rounded-lg border border-ink-300 p-4 print:block">
              <p className="text-sm"><strong>Total Penerimaan (Lunas):</strong> {formatRupiah(summary.penerimaan)}</p>
              <p className="text-sm"><strong>Total Tagihan (Belum):</strong> {formatRupiah(summary.tagihan)}</p>
            </div>

            {(roda === 'all' || roda === 2) && (
              <ReportTable title="Kendaraan Roda 2" icon={Bike} vehicles={roda2} />
            )}
            {(roda === 'all' || roda === 4) && (
              <ReportTable title="Kendaraan Roda 4" icon={Car} vehicles={roda4} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ReportTable({
  title,
  icon: Icon,
  vehicles,
}: {
  title: string;
  icon: typeof Bike;
  vehicles: Vehicle[];
}) {
  const total = vehicles.reduce((s, v) => s + v.nilai_pajak, 0);
  return (
    <div className="card overflow-hidden">
      <div className="no-print flex items-center justify-between border-b border-ink-100 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Icon className="h-5 w-5 text-brand-600" />
          <h2 className="font-bold text-ink-900">{title}</h2>
        </div>
        <span className="text-xs font-semibold text-ink-500">{vehicles.length} unit · {formatRupiah(total)}</span>
      </div>
      <div className="hidden border-b border-ink-300 px-5 py-3 print:block">
        <h2 className="text-lg font-bold">{title}</h2>
      </div>
      {vehicles.length === 0 ? (
        <div className="no-print py-12">
          <EmptyState icon={Icon} title="Tidak ada data" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>No</th>
                <th>Nopol</th>
                <th>Pemilik</th>
                <th>Jenis</th>
                <th>Merk</th>
                <th>Tahun</th>
                <th>Warna</th>
                <th className="hidden lg:table-cell">No. BPKB</th>
                <th className="hidden print:table-cell">CC</th>
                <th className="hidden print:table-cell">BBM</th>
                <th>Pajak</th>
                <th>Jatuh Tempo</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v, i) => (
                <tr key={v.id}>
                  <td className="text-ink-400">{i + 1}</td>
                  <td className="font-mono font-semibold text-ink-900">{v.nopol}</td>
                  <td className="font-medium text-ink-800">{v.pemilik}</td>
                  <td>{v.jenis}</td>
                  <td>{v.merk}</td>
                  <td>{v.tahun}</td>
                  <td>{v.warna || '-'}</td>
                  <td className="hidden lg:table-cell font-mono text-xs">{v.no_bpkb || '-'}</td>
                  <td className="hidden print:table-cell">{v.isi_silinder || '-'}</td>
                  <td className="hidden print:table-cell">{v.bahan_bakar}</td>
                  <td className="font-medium">{formatRupiah(v.nilai_pajak)}</td>
                  <td>{formatDate(v.jatuh_tempo)}</td>
                  <td><StatusBadge status={v.status} jatuhTempo={v.jatuh_tempo} /></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-ink-200 bg-ink-50 font-semibold">
                <td colSpan={10} className="px-4 py-3 text-right text-ink-600">Total Nilai Pajak</td>
                <td className="px-4 py-3 text-ink-900">{formatRupiah(total)}</td>
                <td colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}

function SumCard({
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
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
          <p className="text-xl font-bold text-ink-900 sm:text-2xl">{value}</p>
        </div>
      </div>
    </div>
  );
}
