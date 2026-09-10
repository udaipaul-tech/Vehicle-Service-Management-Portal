import { useEffect, useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, EmptyState, ErrorState, Modal, ConfirmDialog, fmtDate } from '../../components/ui';
import { FiTruck, FiPlus, FiEdit2, FiTrash2, FiAlertTriangle } from 'react-icons/fi';

const FUEL_TYPES = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'];
const VEHICLE_TYPES = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Motorcycle', 'Scooter', 'Pickup', 'Van', 'Other'];

const VehicleForm = ({ initial, onDone, onCancel }) => {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initial ? {
      ...initial,
      insuranceExpiry: initial.insuranceExpiry ? initial.insuranceExpiry.slice(0, 10) : '',
    } : { fuelType: 'Petrol', vehicleType: 'Hatchback' },
  });

  const onSubmit = async (data) => {
    setBusy(true);
    try {
      const payload = { ...data, year: Number(data.year), mileage: Number(data.mileage || 0) };
      if (!payload.insuranceExpiry) delete payload.insuranceExpiry;
      const res = initial
        ? await api.put(`/vehicles/${initial._id}`, payload)
        : await api.post('/vehicles', payload);
      toast.success(res.data.message);
      onDone();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid sm:grid-cols-2 gap-4">
      <div>
        <label className="label">Vehicle Number *</label>
        <input className="input uppercase" placeholder="DL01AB1234"
          {...register('vehicleNumber', { required: 'Vehicle number is required', minLength: { value: 4, message: 'Too short' } })} />
        {errors.vehicleNumber && <p className="err">{errors.vehicleNumber.message}</p>}
      </div>
      <div>
        <label className="label">Brand *</label>
        <input className="input" placeholder="Maruti Suzuki" {...register('brand', { required: 'Brand is required' })} />
        {errors.brand && <p className="err">{errors.brand.message}</p>}
      </div>
      <div>
        <label className="label">Model *</label>
        <input className="input" placeholder="Swift" {...register('model', { required: 'Model is required' })} />
        {errors.model && <p className="err">{errors.model.message}</p>}
      </div>
      <div>
        <label className="label">Variant</label>
        <input className="input" placeholder="ZXi" {...register('variant')} />
      </div>
      <div>
        <label className="label">Manufacturing Year *</label>
        <input type="number" className="input" placeholder="2021"
          {...register('year', { required: 'Year is required', min: { value: 1980, message: 'Min 1980' }, max: { value: new Date().getFullYear() + 1, message: 'Cannot be in the future' } })} />
        {errors.year && <p className="err">{errors.year.message}</p>}
      </div>
      <div>
        <label className="label">Fuel Type *</label>
        <select className="input" {...register('fuelType', { required: true })}>
          {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Vehicle Type *</label>
        <select className="input" {...register('vehicleType', { required: true })}>
          {VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Color</label>
        <input className="input" placeholder="Red" {...register('color')} />
      </div>
      <div>
        <label className="label">Mileage (km)</label>
        <input type="number" className="input" placeholder="34000" {...register('mileage', { min: { value: 0, message: 'Cannot be negative' } })} />
        {errors.mileage && <p className="err">{errors.mileage.message}</p>}
      </div>
      <div>
        <label className="label">Insurance Expiry</label>
        <input type="date" className="input" {...register('insuranceExpiry')} />
      </div>
      <div className="sm:col-span-2 flex justify-end gap-3 mt-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : initial ? 'Update Vehicle' : 'Add Vehicle'}</button>
      </div>
    </form>
  );
};

const Vehicles = () => {
  const toast = useToast();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null); // null | 'add' | vehicle object
  const [toDelete, setToDelete] = useState(null);
  const [busyDel, setBusyDel] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get('/vehicles?limit=50')
      .then((res) => setVehicles(res.data.data.vehicles))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const doDelete = async () => {
    setBusyDel(true);
    try {
      const res = await api.delete(`/vehicles/${toDelete._id}`);
      toast.success(res.data.message);
      setToDelete(null);
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusyDel(false); }
  };

  const insuranceSoon = (d) => d && (new Date(d) - Date.now()) / 86400000 < 30;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">My Vehicles</h1>
        <button className="btn-primary" onClick={() => setModal('add')}><FiPlus size={16} /> Add Vehicle</button>
      </div>

      {loading ? <Spinner full /> : error ? <ErrorState message={error} onRetry={load} /> : vehicles.length === 0 ? (
        <div className="card">
          <EmptyState icon={FiTruck} title="No vehicles added yet" subtitle="Add your first vehicle to start booking services."
            action={<button className="btn-primary" onClick={() => setModal('add')}><FiPlus size={16} /> Add Vehicle</button>} />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {vehicles.map((v) => (
            <div key={v._id} className="card p-5">
              <div className="flex items-start justify-between">
                <span className="h-11 w-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><FiTruck size={20} /></span>
                <div className="flex gap-1">
                  <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500" onClick={() => setModal(v)} title="Edit"><FiEdit2 size={15} /></button>
                  <button className="p-2 rounded-lg hover:bg-red-50 text-red-500" onClick={() => setToDelete(v)} title="Delete"><FiTrash2 size={15} /></button>
                </div>
              </div>
              <h3 className="font-bold mt-3">{v.brand} {v.model} {v.variant && <span className="text-slate-400 font-medium">· {v.variant}</span>}</h3>
              <p className="text-sm font-mono font-semibold text-slate-600 bg-slate-100 inline-block rounded px-2 py-0.5 mt-1">{v.vehicleNumber}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-4 text-xs text-slate-500">
                <p><span className="font-semibold text-slate-600">Year:</span> {v.year}</p>
                <p><span className="font-semibold text-slate-600">Fuel:</span> {v.fuelType}</p>
                <p><span className="font-semibold text-slate-600">Type:</span> {v.vehicleType}</p>
                <p><span className="font-semibold text-slate-600">Color:</span> {v.color || '—'}</p>
                <p><span className="font-semibold text-slate-600">Mileage:</span> {v.mileage?.toLocaleString('en-IN')} km</p>
                <p className={insuranceSoon(v.insuranceExpiry) ? 'text-amber-600 font-semibold' : ''}>
                  <span className="font-semibold text-slate-600">Insurance:</span> {fmtDate(v.insuranceExpiry)}
                  {insuranceSoon(v.insuranceExpiry) && <FiAlertTriangle className="inline ml-1 -mt-0.5" size={12} />}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'add' ? 'Add Vehicle' : 'Edit Vehicle'} wide>
        {modal && (
          <VehicleForm
            initial={modal === 'add' ? null : modal}
            onCancel={() => setModal(null)}
            onDone={() => { setModal(null); load(); }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={doDelete}
        busy={busyDel}
        danger
        title="Delete Vehicle"
        message={`Are you sure you want to delete ${toDelete?.brand} ${toDelete?.model} (${toDelete?.vehicleNumber})? This cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
};

export default Vehicles;
