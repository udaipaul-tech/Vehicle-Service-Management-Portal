import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Spinner, StatusBadge, Pagination, EmptyState, ErrorState, ConfirmDialog, fmtDate } from '../../components/ui';
import { FiUsers, FiSearch, FiUserX, FiUserCheck } from 'react-icons/fi';

export const AdminCustomers = () => {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState({ search: '', page: 1 });
  const [toggling, setToggling] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: query.page, limit: 10 });
    if (query.search) params.set('search', query.search);
    api.get(`/admin/customers?${params}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [query]);
  useEffect(load, [load]);

  const toggleActive = async (c) => {
    try {
      const res = await api.put(`/admin/customers/${c._id}`, { isActive: !c.isActive });
      toast.success(res.data.message);
      setToggling(null);
      load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Customers</h1>
      <form className="card p-4 relative max-w-md" onSubmit={(e) => { e.preventDefault(); setQuery({ search, page: 1 }); }}>
        <FiSearch className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
        <input className="input !pl-9" placeholder="Search by name, email or phone…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </form>
      <div className="card overflow-hidden">
        {loading ? <Spinner full /> : error ? <ErrorState message={error} onRetry={load} /> : data.customers.length === 0 ? (
          <EmptyState icon={FiUsers} title="No customers found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Vehicles</th>
                    <th className="px-5 py-3">Bookings</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {data.customers.map((c) => (
                    <tr key={c._id} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`/admin/customers/${c._id}`} className="font-semibold text-blue-600 hover:underline">{c.name}</Link>
                        <p className="text-xs text-slate-400">{c.email}</p>
                      </td>
                      <td className="px-5 py-3">{c.phone || '—'}</td>
                      <td className="px-5 py-3">{c.vehicleCount}</td>
                      <td className="px-5 py-3">{c.bookingCount}</td>
                      <td className="px-5 py-3">{fmtDate(c.createdAt)}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-bold rounded-full px-2 py-0.5 ${c.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {c.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <button className={`p-2 rounded-lg ${c.isActive ? 'text-red-500 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                          title={c.isActive ? 'Deactivate' : 'Activate'} onClick={() => setToggling(c)}>
                          {c.isActive ? <FiUserX size={16} /> : <FiUserCheck size={16} />}
                        </button>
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
      <ConfirmDialog
        open={!!toggling} onClose={() => setToggling(null)} onConfirm={() => toggleActive(toggling)}
        danger={toggling?.isActive}
        title={toggling?.isActive ? 'Deactivate Customer' : 'Activate Customer'}
        confirmLabel={toggling?.isActive ? 'Deactivate' : 'Activate'}
        message={`${toggling?.isActive ? 'Deactivate' : 'Activate'} account for ${toggling?.name}? ${toggling?.isActive ? 'They will not be able to log in.' : ''}`}
      />
    </div>
  );
};

export const AdminCustomerDetail = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    api.get(`/admin/customers/${id}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner full />;

  const { customer, vehicles, bookings } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">{customer.name}</h1>
        <p className="text-sm text-slate-500 mt-1">{customer.email} · {customer.phone || 'No phone'} · Joined {fmtDate(customer.createdAt)}</p>
        {customer.address && <p className="text-sm text-slate-500">{customer.address}</p>}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100"><h2 className="font-bold">Vehicles ({vehicles.length})</h2></div>
        {vehicles.length === 0 ? <EmptyState title="No vehicles" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr><th className="px-5 py-3">Vehicle</th><th className="px-5 py-3">Number</th><th className="px-5 py-3">Year</th><th className="px-5 py-3">Fuel</th><th className="px-5 py-3">Insurance</th></tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v._id} className="border-t border-slate-50">
                    <td className="px-5 py-3 font-semibold">{v.brand} {v.model}</td>
                    <td className="px-5 py-3 font-mono">{v.vehicleNumber}</td>
                    <td className="px-5 py-3">{v.year}</td>
                    <td className="px-5 py-3">{v.fuelType}</td>
                    <td className="px-5 py-3">{fmtDate(v.insuranceExpiry)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100"><h2 className="font-bold">Bookings ({bookings.length})</h2></div>
        {bookings.length === 0 ? <EmptyState title="No bookings" /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr><th className="px-5 py-3">Booking</th><th className="px-5 py-3">Vehicle</th><th className="px-5 py-3">Mechanic</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Status</th></tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id} className="border-t border-slate-50 hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/admin/bookings/${b._id}`} className="font-semibold text-blue-600 hover:underline">{b.bookingId}</Link>
                      <p className="text-xs text-slate-400">{b.serviceType}</p>
                    </td>
                    <td className="px-5 py-3">{b.vehicle?.vehicleNumber}</td>
                    <td className="px-5 py-3">{b.mechanic?.name || '—'}</td>
                    <td className="px-5 py-3">{fmtDate(b.preferredDate)}</td>
                    <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
