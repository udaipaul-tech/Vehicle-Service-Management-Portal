import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, StatusBadge, ErrorState, fmtDate, fmtDateTime, fmtMoney } from '../../components/ui';
import ServiceTimeline from '../../components/ServiceTimeline';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const MECHANIC_STATUSES = ['Vehicle Received', 'Inspection', 'In Progress', 'Waiting for Parts', 'Quality Check', 'Ready for Delivery', 'Completed'];

const JobDetail = () => {
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busyStatus, setBusyStatus] = useState(false);
  const [busyNote, setBusyNote] = useState(false);
  const [busyCost, setBusyCost] = useState(false);
  const [statusSel, setStatusSel] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [note, setNote] = useState('');

  const costForm = useForm({ defaultValues: { partsUsed: [], labourCharges: 0, serviceCharges: 0, estimatedCompletionDate: '' } });
  const { fields, append, remove } = useFieldArray({ control: costForm.control, name: 'partsUsed' });

  const load = useCallback(() => {
    setError(null);
    api.get(`/bookings/${id}`)
      .then((res) => {
        setData(res.data.data);
        const b = res.data.data.booking;
        costForm.reset({
          partsUsed: (b.partsUsed || []).map((p) => ({ name: p.name, quantity: p.quantity, unitPrice: p.unitPrice })),
          labourCharges: b.labourCharges || 0,
          serviceCharges: b.serviceCharges || 0,
          estimatedCompletionDate: b.estimatedCompletionDate ? b.estimatedCompletionDate.slice(0, 10) : '',
        });
      })
      .catch((err) => setError(errMsg(err)));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner full />;

  const { booking, totals } = data;
  const finished = ['Completed', 'Cancelled'].includes(booking.status);

  const updateStatus = async () => {
    if (!statusSel) return toast.error('Select a status first.');
    setBusyStatus(true);
    try {
      const res = await api.put(`/bookings/${booking._id}`, { status: statusSel, statusNote: statusNote || undefined });
      toast.success(res.data.message);
      setStatusSel(''); setStatusNote('');
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusyStatus(false); }
  };

  const addNote = async () => {
    if (!note.trim()) return toast.error('Note cannot be empty.');
    setBusyNote(true);
    try {
      const res = await api.put(`/bookings/${booking._id}`, { serviceNote: note.trim() });
      toast.success('Note added.');
      setNote('');
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusyNote(false); }
  };

  const saveCosts = async (values) => {
    setBusyCost(true);
    try {
      const res = await api.put(`/bookings/${booking._id}`, {
        partsUsed: values.partsUsed.map((p) => ({ name: p.name, quantity: Number(p.quantity), unitPrice: Number(p.unitPrice) })),
        labourCharges: Number(values.labourCharges || 0),
        serviceCharges: Number(values.serviceCharges || 0),
        estimatedCompletionDate: values.estimatedCompletionDate || undefined,
      });
      toast.success('Costs & parts updated.');
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusyCost(false); }
  };

  // Live total preview
  const w = costForm.watch();
  const partsTotal = (w.partsUsed || []).reduce((s, p) => s + (Number(p.quantity) || 0) * (Number(p.unitPrice) || 0), 0);
  const subtotal = partsTotal + (Number(w.labourCharges) || 0) + (Number(w.serviceCharges) || 0);
  const tax = subtotal * (booking.taxRate || 0) / 100;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-extrabold">{booking.bookingId}</h1>
          <StatusBadge status={booking.status} />
        </div>
        <p className="text-sm text-slate-500 mt-1">{booking.serviceType} · Appointment {fmtDate(booking.preferredDate)} {booking.preferredTime}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          {/* Vehicle & customer */}
          <div className="card p-6 text-sm space-y-3">
            <h2 className="font-bold">Vehicle & Customer</h2>
            <div><p className="label !mb-0.5">Vehicle</p><p>{booking.vehicle?.brand} {booking.vehicle?.model} ({booking.vehicle?.year}) · {booking.vehicle?.fuelType}</p><p className="font-mono text-xs bg-slate-100 inline-block rounded px-2 py-0.5 mt-1">{booking.vehicle?.vehicleNumber}</p></div>
            <div><p className="label !mb-0.5">Odometer at booking</p><p>{booking.currentMileage ? `${booking.currentMileage.toLocaleString('en-IN')} km` : '—'}</p></div>
            <div><p className="label !mb-0.5">Customer</p><p>{booking.customer?.name} · {booking.customer?.phone}</p></div>
            {booking.description && <div><p className="label !mb-0.5">Problem Description</p><p className="text-slate-600">{booking.description}</p></div>}
          </div>

          {/* Timeline */}
          <div className="card p-6">
            <h2 className="font-bold mb-5">Progress Timeline</h2>
            <ServiceTimeline booking={booking} />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Update status */}
          {!finished && (
            <div className="card p-6">
              <h2 className="font-bold mb-4">Update Work Progress</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                <select className="input" value={statusSel} onChange={(e) => setStatusSel(e.target.value)}>
                  <option value="">— New status —</option>
                  {MECHANIC_STATUSES.map((s) => <option key={s} disabled={s === booking.status}>{s}</option>)}
                </select>
                <input className="input sm:col-span-2" placeholder="Optional note for the customer…" value={statusNote} onChange={(e) => setStatusNote(e.target.value)} />
              </div>
              {statusSel === 'Completed' && (
                <p className="text-xs text-amber-600 mt-2 font-semibold">Marking as Completed will finalize the cost and auto-generate the invoice.</p>
              )}
              <button className="btn-primary mt-4" onClick={updateStatus} disabled={busyStatus}>{busyStatus ? 'Updating…' : 'Update Status'}</button>
            </div>
          )}

          {/* Parts & costs */}
          <form onSubmit={costForm.handleSubmit(saveCosts)} className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold">Parts Used & Charges</h2>
              {!finished && (
                <button type="button" className="btn-secondary !py-1.5" onClick={() => append({ name: '', quantity: 1, unitPrice: 0 })}>
                  <FiPlus size={14} /> Add Part
                </button>
              )}
            </div>
            {fields.length === 0 && <p className="text-sm text-slate-400 mb-3">No parts added.</p>}
            <div className="space-y-2">
              {fields.map((f, i) => (
                <div key={f.id} className="grid grid-cols-[1fr_80px_110px_36px] gap-2 items-start">
                  <div>
                    <input className="input" placeholder="Part name" disabled={finished}
                      {...costForm.register(`partsUsed.${i}.name`, { required: 'Required' })} />
                    {costForm.formState.errors.partsUsed?.[i]?.name && <p className="err">Required</p>}
                  </div>
                  <input type="number" min="1" className="input" placeholder="Qty" disabled={finished}
                    {...costForm.register(`partsUsed.${i}.quantity`, { required: true, min: 1 })} />
                  <input type="number" min="0" step="0.01" className="input" placeholder="Unit ₹" disabled={finished}
                    {...costForm.register(`partsUsed.${i}.unitPrice`, { required: true, min: 0 })} />
                  {!finished && (
                    <button type="button" className="p-2 mt-0.5 rounded-lg text-red-500 hover:bg-red-50" onClick={() => remove(i)}><FiTrash2 size={15} /></button>
                  )}
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-3 gap-3 mt-4">
              <div>
                <label className="label">Labour Charges (₹)</label>
                <input type="number" min="0" step="0.01" className="input" disabled={finished} {...costForm.register('labourCharges', { min: 0 })} />
              </div>
              <div>
                <label className="label">Service Charges (₹)</label>
                <input type="number" min="0" step="0.01" className="input" disabled={finished} {...costForm.register('serviceCharges', { min: 0 })} />
              </div>
              <div>
                <label className="label">Est. Completion Date</label>
                <input type="date" className="input" disabled={finished} {...costForm.register('estimatedCompletionDate')} />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">
                Parts {fmtMoney(partsTotal)} + Labour {fmtMoney(w.labourCharges)} + Service {fmtMoney(w.serviceCharges)} + Tax ({booking.taxRate}%) {fmtMoney(tax)} =
                <span className="font-bold text-slate-800"> {fmtMoney(subtotal + tax)}</span>
              </p>
              {!finished && <button className="btn-primary" disabled={busyCost}>{busyCost ? 'Saving…' : 'Save Costs'}</button>}
            </div>
          </form>

          {/* Service notes */}
          <div className="card p-6">
            <h2 className="font-bold mb-4">Service Notes</h2>
            <div className="space-y-3 mb-4">
              {(booking.serviceNotes || []).length === 0 && <p className="text-sm text-slate-400">No notes yet.</p>}
              {booking.serviceNotes.map((n) => (
                <div key={n._id} className="rounded-lg bg-slate-50 px-4 py-3 text-sm">
                  <p className="text-slate-700">{n.note}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{n.addedBy?.name || 'Staff'} · {fmtDateTime(n.at)}</p>
                </div>
              ))}
            </div>
            {!finished && (
              <div className="flex gap-2">
                <input className="input" placeholder="Add a service note…" value={note} onChange={(e) => setNote(e.target.value)} />
                <button className="btn-primary shrink-0" onClick={addNote} disabled={busyNote}>{busyNote ? '…' : 'Add'}</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
