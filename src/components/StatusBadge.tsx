import { CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import type { TaxStatus } from '@/lib/types';

export function statusMeta(status: TaxStatus, jatuhTempo: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(jatuhTempo);
  const overdue = status === 'BELUM' && due < today;

  if (status === 'SUDAH') {
    return {
      label: 'Lunas',
      cls: 'bg-success-500/15 text-success-600',
      dot: 'bg-success-500',
      icon: CheckCircle2,
      rowAccent: 'border-l-4 border-success-400 bg-success-500/[0.04]',
    };
  }
  if (overdue) {
    return {
      label: 'Telat',
      cls: 'bg-danger-500/15 text-danger-600',
      dot: 'bg-danger-500',
      icon: AlertTriangle,
      rowAccent: 'border-l-4 border-danger-400 bg-danger-500/[0.05]',
    };
  }
  return {
    label: 'Belum',
    cls: 'bg-accent-500/15 text-accent-600',
    dot: 'bg-accent-500',
    icon: Clock,
    rowAccent: 'border-l-4 border-accent-400 bg-accent-500/[0.04]',
  };
}

export default function StatusBadge({
  status,
  jatuhTempo,
}: {
  status: TaxStatus;
  jatuhTempo: string;
}) {
  const m = statusMeta(status, jatuhTempo);
  const Icon = m.icon;
  return (
    <span className={`chip ${m.cls}`}>
      <Icon className="h-3.5 w-3.5" />
      {m.label}
    </span>
  );
}
