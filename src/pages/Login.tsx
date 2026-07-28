import { useState, type FormEvent } from 'react';
import { ShieldCheck, Eye, EyeOff, Loader2, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const ok = await login(username, password);
    if (!ok) setError('Username atau password salah.');
    setBusy(false);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-[28rem] w-[28rem] rounded-full bg-brand-700/40 blur-3xl" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-accent-500/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center gap-10 px-6 py-10 lg:flex-row lg:gap-16">
        {/* Brand panel */}
        <div className="hidden max-w-md text-white lg:block">
          <div className="mb-6 inline-flex items-center gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur">
            <ShieldCheck className="h-7 w-7 text-brand-300" />
            <span className="text-lg font-bold tracking-tight">Samsat Monitor</span>
          </div>
          <h1 className="text-4xl font-extrabold leading-tight">
            Pantau pajak kendaraan
            <span className="block bg-gradient-to-r from-brand-300 to-brand-100 bg-clip-text text-transparent">
              lebih cepat & rapi.
            </span>
          </h1>
          <p className="mt-4 text-ink-300">
            Input kendaraan roda 2 dan roda 4, lihat status pajak yang sudah
            atau belum dibayar, dan cetak laporan bulanan — semua dalam satu
            dasbor.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-ink-200">
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-success-500" />
              Status pajak berwarna, mudah dipantau
            </li>
            <li className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-accent-500" />
              Filter laporan per bulan & jenis kendaraan
            </li>
            <li className="flex items-block gap-3">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-brand-400" />
              Cetak laporan siap pakai
            </li>
          </ul>
        </div>

        {/* Login card */}
        <div className="w-full max-w-md animate-pop-in">
          <div className="card bg-white/95 p-8 backdrop-blur-xl">
            <div className="mb-6 flex items-center gap-3 lg:hidden">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500 text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-lg font-bold text-ink-900">Samsat Monitor</p>
                <p className="text-xs text-ink-500">Monitoring Pajak Kendaraan</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-ink-900">Masuk Admin</h2>
            <p className="mt-1 text-sm text-ink-500">
              Gunakan akun administrator untuk mengelola data kendaraan.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label" htmlFor="username">Username</label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    id="username"
                    className="input pl-9"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="password">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                  <input
                    id="password"
                    className="input px-9"
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-600"
                    aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-danger-500/10 px-3.5 py-2.5 text-sm font-medium text-danger-600">
                  {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                {busy ? 'Memproses…' : 'Masuk'}
              </button>
            </form>

            <div className="mt-6 rounded-xl bg-ink-50 px-4 py-3 text-xs text-ink-500">
              <p className="font-semibold text-ink-600">Akun default</p>
              <p className="mt-1">Username: <span className="font-mono font-semibold text-ink-700">admin</span> &nbsp;·&nbsp; Password: <span className="font-mono font-semibold text-ink-700">admin123</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
