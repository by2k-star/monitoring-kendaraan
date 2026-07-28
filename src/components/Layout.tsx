import { useState, type ReactNode } from 'react';
import { LayoutDashboard, Bike, FileText, LogOut, ShieldCheck, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export type View = 'dashboard' | 'kendaraan' | 'laporan';

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Monitoring', icon: LayoutDashboard },
  { id: 'kendaraan', label: 'Input Kendaraan', icon: Bike },
  { id: 'laporan', label: 'Laporan', icon: FileText },
];

export default function Layout({
  view,
  onView,
  children,
}: {
  view: View;
  onView: (v: View) => void;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  function NavItems({ onClick }: { onClick?: () => void }) {
    return (
      <>
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = view === n.id;
          return (
            <button
              key={n.id}
              onClick={() => {
                onView(n.id);
                onClick?.();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-ink-600 hover:bg-ink-100'
              }`}
            >
              <Icon className="h-5 w-5" />
              {n.label}
            </button>
          );
        })}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-ink-200/70 bg-white px-4 py-6 lg:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold text-ink-900">Samsat Monitor</p>
            <p className="text-[11px] text-ink-500">Monitoring Pajak Kendaraan</p>
          </div>
        </div>

        <nav className="mt-8 flex flex-1 flex-col gap-1">
          <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
            Menu
          </p>
          <NavItems />
        </nav>

        <div className="rounded-xl bg-ink-50 p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 text-sm font-bold text-white">
              {user?.name?.charAt(0).toUpperCase() ?? 'A'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-800">{user?.name}</p>
              <p className="truncate text-xs text-ink-500">@{user?.username}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-danger-600 transition hover:bg-danger-500/10"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-200/70 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-500 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="font-bold text-ink-900">Samsat Monitor</span>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-ink-600 hover:bg-ink-100"
          aria-label="Buka menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[80%] flex-col bg-white px-4 py-6 shadow-2xl">
            <div className="flex items-center justify-between px-2">
              <span className="font-bold text-ink-900">Menu</span>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-ink-500 hover:bg-ink-100" aria-label="Tutup menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-1 flex-col gap-1">
              <NavItems onClick={() => setOpen(false)} />
            </nav>
            <button
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-danger-500/10 px-3 py-2.5 text-sm font-semibold text-danger-600"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
