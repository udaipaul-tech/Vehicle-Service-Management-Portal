import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, EmptyState } from '../../components/ui';
import { FiTruck, FiPlus } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const TIME_SLOTS = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];

const BookService = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [vehicles, setVehicles] = useState(null);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { vehicle: params.get('vehicle') || '', preferredTime: '10:00 AM' },
  });

  useEffect(() => {
    Promise.all([api.get('/vehicles?limit=50'), api.get('/bookings/meta')])
      .then(([v, m]) => {
        setVehicles(v.data.data.vehicles);
        setServiceTypes(m.data.data.serviceTypes);
      })
      .catch((err) => toast.error(errMsg(err)));
  }, []);

  const onSubmit = async (data) => {
    setBusy(true);
    try {
      const res = await api.post('/bookings', {
        ...data,
        pickupRequired: !!data.pickupRequired,
        currentMileage: data.currentMileage ? Number(data.currentMileage) : undefined,
      });
      toast.success(res.data.message);
      navigate(`/customer/bookings/${res.data.data.booking._id}`);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  if (!vehicles) return <Spinner full />;

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-extrabold">Book a Service</h1>

      {vehicles.length === 0 ? (
        <div className="card">
          <EmptyState icon={FiTruck} title="No vehicles found" subtitle="You need to add a vehicle before booking a service."
            action={<Link to="/customer/vehicles" className="btn-primary"><FiPlus size={16} /> Add a Vehicle</Link>} />
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Select Vehicle *</label>
            <select className="input" {...register('vehicle', { required: 'Please select a vehicle' })}>
              <option value="">— Choose a vehicle —</option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>{v.brand} {v.model} · {v.vehicleNumber}</option>
              ))}
            </select>
            {errors.vehicle && <p className="err">{errors.vehicle.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label">Service Type *</label>
            <select className="input" {...register('serviceType', { required: 'Please select a service type' })}>
              <option value="">— Choose service —</option>
              {serviceTypes.map((s) => <option key={s}>{s}</option>)}
            </select>
            {errors.serviceType && <p className="err">{errors.serviceType.message}</p>}
          </div>
          <div>
            <label className="label">Preferred Date *</label>
            <input type="date" min={today} className="input"
              {...register('preferredDate', {
                required: 'Preferred date is required',
                validate: (v) => new Date(v) >= new Date(today) || 'Date cannot be in the past',
              })} />
            {errors.preferredDate && <p className="err">{errors.preferredDate.message}</p>}
          </div>
          <div>
            <label className="label">Preferred Time *</label>
            <select className="input" {...register('preferredTime', { required: 'Preferred time is required' })}>
              {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Current Mileage (km)</label>
            <input type="number" className="input" placeholder="e.g. 34000" {...register('currentMileage', { min: { value: 0, message: 'Cannot be negative' } })} />
            {errors.currentMileage && <p className="err">{errors.currentMileage.message}</p>}
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-600 cursor-pointer">
              <input type="checkbox" className="h-4 w-4 rounded accent-blue-600" {...register('pickupRequired')} />
              Pickup required from my address
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Describe the Problem</label>
            <textarea rows={4} className="input" placeholder="Tell us what's wrong or what you need…"
              {...register('description', { maxLength: { value: 1000, message: 'Max 1000 characters' } })} />
            {errors.description && <p className="err">{errors.description.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <button className="btn-primary w-full !py-2.5" disabled={busy}>{busy ? 'Booking…' : 'Confirm Booking'}</button>
          </div>
        </form>
      )}
    </div>
  );
};

export default BookService;
