import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, Pagination, EmptyState, ErrorState, Modal, ConfirmDialog } from '../../components/ui';
import { FiTool, FiPlus, FiSearch, FiEdit2, FiUserX, FiUserCheck } from 'react-icons/fi';

const MechanicForm = ({ initial, onDone, onCancel }) => {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: initial || {} });

  const onSubmit = async (data) => {
    setBusy(true);
    try {
      const payload = { name: data.name, phone: data.phone, specialization: data.specialization, experienceYears: data.experienceYears ? Number(data.experienceYears) : undefined, address: data.address };
      let res;
      if (initial) {
        if (data.password) payload.password = data.password;
        res = await api.put(`/mechanics/${initial._id}`, payload);
      } else {
        res = await api.post('/mechanics', { ...payload, email: data.email, password: data.password });
      }
      toast.success(res.data.message);
      onDone();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid sm:grid-cols-2 gap-4">
      <div>
        <label className="label">Full Name *</label>
        <input className="input" {...register('name', { required: 'Name is required' })} />
        {errors.name && <p className="err">{errors.name.message}</p>}
      </div>
      <div>
        <label className="label">Email {initial ? '(fixed)' : '*'}</label>
        <input className="input" disabled={!!initial} defaultValue={initial?.email}
          {...(!initial ? register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } }) : {})} />
        {errors.email && <p className="err">{errors.email.message}</p>}
      </div>
      <div>
        <label className="label">Phone</label>
        <input className="input" {...register('phone', { pattern: { value: /^[0-9+\-\s]{7,15}$/, message: 'Invalid phone' } })} />
        {errors.phone && <p className="err">{errors.phone.message}</p>}
      </div>
      <div>
        <label className="label">Specialization</label>
        <input className="input" placeholder="e.g. Engine & Transmission" {...register('specialization')} />
      </div>
      <div>
        <label className="label">Experience (years)</label>
        <input type="number" min="0" className="input" {...register('experienceYears', { min: { value: 0, message: 'Invalid' } })} />
      </div>
      <div>
        <label className="label">{initial ? 'New Password (optional)' : 'Password *'}</label>
        <input type="password" className="input"
          {...register('password', initial ? { minLength: { value: 6, message: 'Min 6 characters' } } : { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })} />
        {errors.password && <p className="err">{errors.password.message}</p>}
      </div>
      <div className="sm:col-span-2 flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Update Mechanic' : 'Add Mechanic'}</button>
      </div>
    </form>
  );
};

const AdminMechanics = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState({ search: '', page: 1 });
  const [modal, setModal] = useState(null);
  const [toggling, setToggling] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: query.page, limit: 10 });
    if (query.search) params.set('search', query.search);
    api.get(`/mechanics?${params}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [query]);
  useEffect(load, [load]);

  const toggleActive = async (m) => {
    try {
      const res = m.isActive
        ? await api.delete(`/mechanics/${m._id}`)
        : await api.put(`/mechanics/${m._id}`, { isActive: true });
      toast.success(res.data.message);
      setToggling(null);
      load();
    } catch (err) { toast.error(errMsg(err)); setToggling(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Mechanics</h1>
        <button className="btn-primary" onClick={() => setModal('add')}><FiPlus size={16} /> Add Mechanic</button>
      </div>

      <form className="card p-4 relative max-w-md" onSubmit={(e) => { e.preventDefault(); setQuery({ search, page: 1 }); }}>
        <FiSearch className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
        <input className="input !pl-9" placeholder="Search by name, email or specialization…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </form>

      <div className="card overflow-hidden">
        {loading ? <Spinner full /> : error ? <ErrorState message={error} onRetry={load} /> : data.mechanics.length === 0 ? (
          <EmptyState icon={FiTool} title="No mechanics found" action={<button className="btn-primary" onClick={() => setModal('add')}>Add Mechanic</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Mechanic</th>
                    <th className="px-5 py-3">Specialization</th>
                    <th className="px-5 py-3">Experience</th>
                    <th className="px-5 py-3">Active Jobs</th>
                    <th className="px-5 py-3">Completed</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {data.mechanics.map((m) => (
                    <tr key={m._id} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <p className="font-semibold">{m.name}</p>
                        <p className="text-xs text-slate-400">{m.email} · {m.phone || 'No phone'}</p>
                      </td>
                      <td className="px-5 py-3">{m.specialization || 'General'}</td>
                      <td className="px-5 py-3">{m.experienceYears ? `${m.experienceYears} yrs` : '—'}</td>
                      <td className="px-5 py-3">{m.activeJobs}</td>
                      <td className="px-5 py-3">{m.completedJobs}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-bold rounded-full px-2 py-0.5 ${m.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {m.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1">
                          <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100" title="Edit" onClick={() => setModal(m)}><FiEdit2 size={15} /></button>
                          <button className={`p-2 rounded-lg ${m.isActive ? 'text-red-500 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                            title={m.isActive ? 'Deactivate' : 'Activate'} onClick={() => setToggling(m)}>
                            {m.isActive ? <FiUserX size={15} /> : <FiUserCheck size={15} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={data.pagination} onPage={(p) => setQuery((q) => ({ ...q, page: p }))} />
          </>
        )}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'add' ? 'Add Mechanic' : 'Edit Mechanic'} wide>
        {modal && <MechanicForm initial={modal === 'add' ? null : modal} onCancel={() => setModal(null)} onDone={() => { setModal(null); load(); }} />}
      </Modal>

      <ConfirmDialog
        open={!!toggling} onClose={() => setToggling(null)} onConfirm={() => toggleActive(toggling)}
        danger={toggling?.isActive}
        title={toggling?.isActive ? 'Deactivate Mechanic' : 'Activate Mechanic'}
        confirmLabel={toggling?.isActive ? 'Deactivate' : 'Activate'}
        message={toggling?.isActive
          ? `Deactivate ${toggling?.name}? They must have no active jobs and won't be able to log in.`
          : `Reactivate ${toggling?.name}?`}
      />
    </div>
  );
};

export default AdminMechanics;
