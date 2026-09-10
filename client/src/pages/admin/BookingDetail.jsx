import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, StatusBadge, ErrorState, ConfirmDialog, fmtDate, fmtDateTime, fmtMoney } from '../../components/ui';
import ServiceTimeline from '../../components/ServiceTimeline';
import { FiUserCheck, FiXCircle, FiFileText } from 'react-icons/fi';

const ADMIN_STATUSES = ['Booked', 'Confirmed', 'Vehicle Received', 'Inspection', 'In Progress', 'Waiting for Parts', 'Quality Check', 'Ready for Delivery', 'Completed', 'Cancelled'];

const AdminBookingDetail = () => {
  const { id } = useParams();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [mechanics, setMechanics] = useState([]);
  const [mechSel, setMechSel] = useState('');
  const [statusSel, setStatusSel] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [busyAssign, setBusyAssign] = useState(false);
  const [busyStatus, setBusyStatus] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busyCancel, setBusyCancel] = useState(false);

  const load = useCallback(() => {
    setError(null);
    api.get(`/bookings/${id}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);

  useEffect(() => {
    load();
    api.get('/mechanics?active=true&limit=100').then((res) => setMechanics(res.data.data.mechanics)).catch(() => {});
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner full />;

  const { booking, totals, invoice } = data;
  const finished = ['Completed', 'Cancelled'].includes(booking.status);

  const assign = async () => {
    if (!mechSel) return toast.error('Select a mechanic first.');
    setBusyAssign(true);
    try {
      const res = await api.put(`/bookings/${booking._id}`, { mechanic: mechSel });
      toast.success(res.data.message);
      setMechSel('');
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusyAssign(false); }
  };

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

  const cancel = async () => {
    setBusyCancel(true);
    try {
      const res = await api.put(`/bookings/${booking._id}`, { status: 'Cancelled', cancelledReason: 'Cancelled by admin' });
      toast.success(res.data.message);
      setCancelOpen(false);
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusyCancel(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-extrabold">{booking.bookingId}</h1>
            <StatusBadge status={booking.status} />
          </div>
          <p className="text-sm text-slate-500 mt-1">{booking.serviceType} · created {fmtDateTime(booking.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          {invoice && <Link to={`/admin/invoices/${invoice._id}`} className="btn-primary"><FiFileText size={16} /> Invoice</Link>}
          {!finished && <button className="btn-danger" onClick={() => setCancelOpen(true)}><FiXCircle size={16} /> Cancel Booking</button>}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <div className="card p-6 text-sm space-y-3">
            <h2 className="font-bold">Customer & Vehicle</h2>
            <div><p className="label !mb-0.5">Customer</p><p>{booking.customer?.name}</p><p className="text-xs text-slate-400">{booking.customer?.email} · {booking.customer?.phone}</p></div>
            <div><p className="label !mb-0.5">Vehicle</p><p>{booking.vehicle?.brand} {booking.vehicle?.model} ({booking.vehicle?.year})</p><p className="font-mono text-xs bg-slate-100 inline-block rounded px-2 py-0.5 mt-1">{booking.vehicle?.vehicleNumber}</p></div>
            <div><p className="label !mb-0.5">Appointment</p><p>{fmtDate(booking.preferredDate)} at {booking.preferredTime} {booking.pickupRequired && '· Pickup required'}</p></div>
            {booking.description && <div><p className="label !mb-0.5">Problem</p><p className="text-slate-600">{booking.description}</p></div>}
          </div>

          <div className="card p-6">
            <h2 className="font-bold mb-5">Timeline</h2>
            <ServiceTimeline booking={booking} />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Assign mechanic */}
          {!finished && (
            <div className="card p-6">
              <h2 className="font-bold mb-1 flex items-center gap-2"><FiUserCheck /> Assign Mechanic</h2>
              <p className="text-sm text-slate-500 mb-4">
                {booking.mechanic ? <>Currently assigned: <span className="font-semibold text-slate-700">{booking.mechanic.name}</span> ({booking.mechanic.specialization || 'General'})</> : 'No mechanic assigned yet.'}
              </p>
              <div className="flex flex-wrap gap-3">
                <select className="input !w-auto flex-1 min-w-52" value={mechSel} onChange={(e) => setMechSel(e.target.value)}>
                  <option value="">— Select mechanic —</option>
                  {mechanics.map((m) => (
                    <option key={m._id} value={m._id}>{m.name} · {m.specialization || 'General'} · {m.activeJobs} active job{m.activeJobs === 1 ? '' : 's'}</option>
                  ))}
                </select>
                <button className="btn-primary" onClick={assign} disabled={busyAssign}>{busyAssign ? 'Assigning…' : booking.mechanic ? 'Reassign' : 'Assign'}</button>
              </div>
            </div>
          )}

          {/* Update status */}
          <div className="card p-6">
            <h2 className="font-bold mb-4">Update Status</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <select className="input" value={statusSel} onChange={(e) => setStatusSel(e.target.value)}>
                <option value="">— New status —</option>
                {ADMIN_STATUSES.map((s) => <option key={s} disabled={s === booking.status}>{s}</option>)}
              </select>
              <input className="input sm:col-span-2" placeholder="Optional note…" value={statusNote} onChange={(e) => setStatusNote(e.target.value)} />
            </div>
            <button className="btn-primary mt-4" onClick={updateStatus} disabled={busyStatus}>{busyStatus ? 'Updating…' : 'Update Status'}</button>
          </div>

          {/* Costs */}
          <div className="card p-6">
            <h2 className="font-bold mb-4">Cost Summary</h2>
            {booking.partsUsed?.length > 0 && (
              <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-slate-500 bg-slate-50">
                    <tr><th className="px-4 py-2">Part</th><th className="px-4 py-2 text-right">Qty</th><th className="px-4 py-2 text-right">Unit</th><th className="px-4 py-2 text-right">Total</th></tr>
                  </thead>
                  <tbody>
                    {booking.partsUsed.map((p) => (
                      <tr key={p._id} className="border-t border-slate-50">
                        <td className="px-4 py-2">{p.name}</td><td className="px-4 py-2 text-right">{p.quantity}</td>
                        <td className="px-4 py-2 text-right">{fmtMoney(p.unitPrice)}</td><td className="px-4 py-2 text-right">{fmtMoney(p.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="text-sm space-y-1.5 max-w-xs ml-auto">
              <div className="flex justify-between"><span className="text-slate-500">Parts Total</span><span>{fmtMoney(totals.partsTotal)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Labour</span><span>{fmtMoney(totals.labourCharges)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Service</span><span>{fmtMoney(totals.serviceCharges)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Tax ({booking.taxRate}%)</span><span>{fmtMoney(totals.tax)}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-base"><span>Total</span><span>{fmtMoney(totals.total)}</span></div>
            </div>
          </div>

          {/* Notes */}
          {booking.serviceNotes?.length > 0 && (
            <div className="card p-6">
              <h2 className="font-bold mb-3">Service Notes</h2>
              <div className="space-y-3">
                {booking.serviceNotes.map((n) => (
                  <div key={n._id} className="rounded-lg bg-slate-50 px-4 py-3 text-sm">
                    <p className="text-slate-700">{n.note}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{n.addedBy?.name || 'Staff'} · {fmtDateTime(n.at)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen} onClose={() => setCancelOpen(false)} onConfirm={cancel} busy={busyCancel} danger
        title="Cancel Booking" confirmLabel="Yes, Cancel"
        message={`Cancel booking ${booking.bookingId}? The customer will see it as cancelled.`}
      />
    </div>
  );
};

export default AdminBookingDetail;
