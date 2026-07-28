import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import Layout, { type View } from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Kendaraan from '@/pages/Kendaraan';
import Laporan from '@/pages/Laporan';
import { createVehicleStore } from '@/lib/vehicles';
import { SEED_VEHICLES } from '@/lib/seed';
import type { Vehicle, VehicleInput } from '@/lib/types';

const store = createVehicleStore(SEED_VEHICLES);

function Shell() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<View>('dashboard');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pendingEdit, setPendingEdit] = useState<Vehicle | null>(null);

  const refresh = useCallback(async () => {
    setDataLoading(true);
    try {
      const list = await store.list();
      setVehicles(list);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) refresh();
  }, [user, refresh]);

  function openEdit(v: Vehicle) {
    setPendingEdit(v);
    setView('kendaraan');
  }

  const handleCreate = useCallback(async (input: VehicleInput) => {
    setSubmitting(true);
    try {
      await store.create(input);
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }, [refresh]);

  const handleUpdate = useCallback(async (id: number, input: VehicleInput) => {
    setSubmitting(true);
    try {
      await store.update(id, input);
      await refresh();
    } finally {
      setSubmitting(false);
    }
  }, [refresh]);

  const handleDelete = useCallback(async (id: number) => {
    await store.remove(id);
    await refresh();
  }, [refresh]);

  const handleToggleStatus = useCallback(async (v: Vehicle) => {
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = v;
    void _id; void _c; void _u;
    await store.update(v.id, { ...rest, status: v.status === 'SUDAH' ? 'BELUM' : 'SUDAH' });
    await refresh();
  }, [refresh]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink-50">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!user) return <Login />;

  return (
    <Layout view={view} onView={setView}>
      {view === 'dashboard' && (
        <Dashboard
          vehicles={vehicles}
          loading={dataLoading}
          onEdit={openEdit}
          onDelete={(v) => handleDelete(v.id)}
          onToggleStatus={handleToggleStatus}
        />
      )}
      {view === 'kendaraan' && (
        <Kendaraan
          vehicles={vehicles}
          loading={dataLoading}
          submitting={submitting}
          initialEdit={pendingEdit}
          onConsumeEdit={() => setPendingEdit(null)}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
      {view === 'laporan' && <Laporan vehicles={vehicles} />}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
