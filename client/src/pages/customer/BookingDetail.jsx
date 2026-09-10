import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, StatusBadge, ErrorState, ConfirmDialog, fmtDate, fmtDateTime, fmtMoney } from '../../components/ui';
import ServiceTimeline from '../../components/ServiceTimeline';
import { FiFileText, FiXCircle } from 'react-icons/fi';

const CustomerBookingDetail = () => {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError(null);
    api.get(`/bookings/${id}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner full />;

  const { booking, totals, invoice } = data;
  const canCancel = ['Booked', 'Confirmed'].includes(booking.status);

  const doCancel = async () => {
    setBusy(true);
    try {
      const res = await api.put(`/bookings/${booking._id}`, { status: 'Cancelled', cancelledReason: 'Cancelled by customer' });
      toast.success(res.data.message);
      setCancelOpen(false);
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-extrabold">{booking.bookingId}</h1>
            <StatusBadge status={booking.status} />
          </div>
          <p className="text-sm text-slate-500 mt-1">{booking.serviceType} · Booked on {fmtDate(booking.createdAt)}</p>
        </div>
        <div className="flex gap-3">
          {invoice && (
            <Link to={`/customer/invoices/${invoice._id}`} className="btn-primary"><FiFileText size={16} /> View Invoice</Link>
          )}
          {canCancel && (
            <button className="btn-danger" onClick={() => setCancelOpen(true)}><FiXCircle size={16} /> Cancel Booking</button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Timeline */}
        <div className="card p-6 lg:col-span-1">
          <h2 className="font-bold mb-5">Service Tracking</h2>
          <ServiceTimeline booking={booking} />
        </div>

        <div className="lg:col-span-2 space-y-6">
          {/* Details */}
          <div className="card p-6 grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <h2 className="font-bold sm:col-span-2 -mb-1">Booking Details</h2>
            <div><p className="label !mb-0.5">Vehicle</p><p>{booking.vehicle?.brand} {booking.vehicle?.model} · <span className="font-mono">{booking.vehicle?.vehicleNumber}</span></p></div>
            <div><p className="label !mb-0.5">Appointment</p><p>{fmtDate(booking.preferredDate)} at {booking.preferredTime}</p></div>
            <div><p className="label !mb-0.5">Assigned Mechanic</p><p>{booking.mechanic ? `${booking.mechanic.name}${booking.mechanic.specialization ? ` (${booking.mechanic.specialization})` : ''}` : 'Not yet assigned'}</p></div>
            <div><p className="label !mb-0.5">Pickup Required</p><p>{booking.pickupRequired ? 'Yes' : 'No'}</p></div>
            <div><p className="label !mb-0.5">Estimated Completion</p><p>{fmtDate(booking.estimatedCompletionDate)}</p></div>
            <div><p className="label !mb-0.5">Last Updated</p><p>{fmtDateTime(booking.updatedAt)}</p></div>
            {booking.description && (
              <div className="sm:col-span-2"><p className="label !mb-0.5">Problem Description</p><p className="text-slate-600">{booking.description}</p></div>
            )}
          </div>

          {/* Service notes */}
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

          {/* Costs */}
          <div className="card p-6">
            <h2 className="font-bold mb-4">Cost Summary</h2>
            {booking.partsUsed?.length > 0 && (
              <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-slate-500 bg-slate-50">
                    <tr><th className="px-4 py-2">Part</th><th className="px-4 py-2 text-right">Qty</th><th className="px-4 py-2 text-right">Unit Price</th><th className="px-4 py-2 text-right">Total</th></tr>
                  </thead>
                  <tbody>
                    {booking.partsUsed.map((p) => (
                      <tr key={p._id} className="border-t border-slate-50">
                        <td className="px-4 py-2">{p.name}</td>
                        <td className="px-4 py-2 text-right">{p.quantity}</td>
                        <td className="px-4 py-2 text-right">{fmtMoney(p.unitPrice)}</td>
                        <td className="px-4 py-2 text-right">{fmtMoney(p.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="text-sm space-y-1.5 max-w-xs ml-auto">
              <div className="flex justify-between"><span className="text-slate-500">Parts Total</span><span>{fmtMoney(totals.partsTotal)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Labour Charges</span><span>{fmtMoney(totals.labourCharges)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Service Charges</span><span>{fmtMoney(totals.serviceCharges)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Tax ({booking.taxRate}%)</span><span>{fmtMoney(totals.tax)}</span></div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-base">
                <span>{booking.status === 'Completed' ? 'Final Cost' : 'Current Total'}</span><span>{fmtMoney(totals.total)}</span>
              </div>
              {booking.estimatedCost > 0 && booking.status !== 'Completed' && (
                <p className="text-xs text-slate-400 text-right">Initial estimate: {fmtMoney(booking.estimatedCost)}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen} onClose={() => setCancelOpen(false)} onConfirm={doCancel} busy={busy} danger
        title="Cancel Booking" confirmLabel="Yes, Cancel"
        message={`Cancel booking ${booking.bookingId}? This cannot be undone.`}
      />
    </div>
  );
};

export default CustomerBookingDetail;
