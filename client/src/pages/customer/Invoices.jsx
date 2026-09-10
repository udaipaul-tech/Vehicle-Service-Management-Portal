import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, StatusBadge, Pagination, EmptyState, ErrorState, Modal, fmtDate, fmtMoney } from '../../components/ui';
import { FiFileText, FiDownload, FiCreditCard, FiPrinter } from 'react-icons/fi';

export const InvoicesList = ({ base = '/customer/invoices', showCustomer = false }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ paymentStatus: '', page: 1 });

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: filters.page, limit: 10 });
    if (filters.paymentStatus) params.set('paymentStatus', filters.paymentStatus);
    api.get(`/invoices?${params}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [filters]);
  useEffect(load, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Invoices</h1>
        <select className="input !w-auto" value={filters.paymentStatus} onChange={(e) => setFilters({ paymentStatus: e.target.value, page: 1 })}>
          <option value="">All payment statuses</option>
          {['Pending', 'Paid', 'Failed', 'Refunded'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card overflow-hidden">
        {loading ? <Spinner full /> : error ? <ErrorState message={error} onRetry={load} /> : data.invoices.length === 0 ? (
          <EmptyState icon={FiFileText} title="No invoices yet" subtitle="Invoices appear here after a service is completed." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Invoice</th>
                    <th className="px-5 py-3">Booking</th>
                    {showCustomer && <th className="px-5 py-3">Customer</th>}
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3">Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {data.invoices.map((inv) => (
                    <tr key={inv._id} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`${base}/${inv._id}`} className="font-semibold text-blue-600 hover:underline">{inv.invoiceNumber}</Link>
                      </td>
                      <td className="px-5 py-3">{inv.booking?.bookingId}<p className="text-xs text-slate-400">{inv.booking?.serviceType}</p></td>
                      {showCustomer && <td className="px-5 py-3">{inv.customer?.name}</td>}
                      <td className="px-5 py-3">{fmtDate(inv.createdAt)}</td>
                      <td className="px-5 py-3 text-right font-semibold">{fmtMoney(inv.totalAmount)}</td>
                      <td className="px-5 py-3"><StatusBadge status={inv.paymentStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={data.pagination} onPage={(p) => setFilters((f) => ({ ...f, page: p }))} />
          </>
        )}
      </div>
    </div>
  );
};

export const InvoiceDetail = ({ allowPay = true }) => {
  const { id } = useParams();
  const toast = useToast();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState(null);
  const [payOpen, setPayOpen] = useState(false);
  const [method, setMethod] = useState('UPI');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError(null);
    api.get(`/invoices/${id}`)
      .then((res) => setInvoice(res.data.data.invoice))
      .catch((err) => setError(errMsg(err)));
  }, [id]);
  useEffect(load, [load]);

  const download = async () => {
    try {
      const res = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoice.invoiceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { toast.error('Could not download PDF.'); }
  };

  const pay = async () => {
    setBusy(true);
    try {
      // Mock payment gateway flow: create -> verify
      const created = await api.post('/payments/create', { invoiceId: id, method });
      const verified = await api.post('/payments/verify', { paymentId: created.data.data.payment._id, success: true });
      toast.success(`Payment successful! Txn: ${verified.data.data.payment.transactionId}`);
      setPayOpen(false);
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!invoice) return <Spinner full />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold">{invoice.invoiceNumber}</h1>
          <StatusBadge status={invoice.paymentStatus} />
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => window.print()}><FiPrinter size={16} /> Print</button>
          <button className="btn-secondary" onClick={download}><FiDownload size={16} /> PDF</button>
          {allowPay && invoice.paymentStatus !== 'Paid' && (
            <button className="btn-primary" onClick={() => setPayOpen(true)}><FiCreditCard size={16} /> Pay Now</button>
          )}
        </div>
      </div>

      <div className="card p-8">
        <div className="flex flex-wrap justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xl font-extrabold">Vehicle Service Management Portal</p>
            <p className="text-xs text-slate-400">VSMP · Professional Vehicle Care</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-bold">{invoice.invoiceNumber}</p>
            <p className="text-slate-500">Date: {fmtDate(invoice.createdAt)}</p>
            <p className="text-slate-500">Booking: {invoice.booking?.bookingId}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 py-6 text-sm border-b border-slate-100">
          <div>
            <p className="label">Billed To</p>
            <p className="font-semibold">{invoice.customer?.name}</p>
            <p className="text-slate-500">{invoice.customer?.email}</p>
            <p className="text-slate-500">{invoice.customer?.phone}</p>
            {invoice.customer?.address && <p className="text-slate-500">{invoice.customer.address}</p>}
          </div>
          <div>
            <p className="label">Service & Vehicle</p>
            <p className="font-semibold">{invoice.booking?.serviceType}</p>
            <p className="text-slate-500">{invoice.vehicle?.brand} {invoice.vehicle?.model} ({invoice.vehicle?.year})</p>
            <p className="text-slate-500 font-mono">{invoice.vehicle?.vehicleNumber}</p>
          </div>
        </div>

        <div className="py-6">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-2">Item</th><th className="px-4 py-2 text-right">Qty</th><th className="px-4 py-2 text-right">Unit</th><th className="px-4 py-2 text-right">Total</th></tr>
            </thead>
            <tbody>
              {(invoice.partsUsed || []).map((p, i) => (
                <tr key={i} className="border-t border-slate-50">
                  <td className="px-4 py-2">{p.name}</td>
                  <td className="px-4 py-2 text-right">{p.quantity}</td>
                  <td className="px-4 py-2 text-right">{fmtMoney(p.unitPrice)}</td>
                  <td className="px-4 py-2 text-right">{fmtMoney(p.totalPrice)}</td>
                </tr>
              ))}
              {(!invoice.partsUsed || invoice.partsUsed.length === 0) && (
                <tr><td colSpan={4} className="px-4 py-3 text-slate-400">No parts used</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="text-sm space-y-1.5 max-w-xs ml-auto">
          <div className="flex justify-between"><span className="text-slate-500">Parts Total</span><span>{fmtMoney(invoice.partsTotal)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Labour Charges</span><span>{fmtMoney(invoice.labourCharges)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Service Charges</span><span>{fmtMoney(invoice.serviceCharges)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Tax ({invoice.taxRate}%)</span><span>{fmtMoney(invoice.tax)}</span></div>
          <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-lg"><span>Grand Total</span><span>{fmtMoney(invoice.totalAmount)}</span></div>
          {invoice.paymentStatus === 'Paid' && (
            <p className="text-xs text-emerald-600 text-right font-semibold">Paid via {invoice.paymentMethod} on {fmtDate(invoice.paymentDate)}</p>
          )}
        </div>
      </div>

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Pay Invoice">
        <p className="text-sm text-slate-600 mb-4">
          Amount payable: <span className="font-bold">{fmtMoney(invoice.totalAmount)}</span>
        </p>
        <label className="label">Payment Method</label>
        <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
          {['UPI', 'Card', 'Net Banking', 'Cash'].map((m) => <option key={m}>{m}</option>)}
        </select>
        <p className="text-xs text-slate-400 mt-3">
          Development mode uses a mock payment gateway. The architecture is ready for Razorpay/Stripe integration.
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <button className="btn-secondary" onClick={() => setPayOpen(false)} disabled={busy}>Cancel</button>
          <button className="btn-primary" onClick={pay} disabled={busy}>{busy ? 'Processing…' : `Pay ${fmtMoney(invoice.totalAmount)}`}</button>
        </div>
      </Modal>
    </div>
  );
};
