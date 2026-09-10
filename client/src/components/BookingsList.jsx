import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import { Spinner, StatusBadge, Pagination, EmptyState, ErrorState, fmtDate } from './ui';
import { FiClipboard, FiSearch } from 'react-icons/fi';

/**
 * Reusable bookings list with search/filter/pagination.
 * basePath: where row links go, e.g. /customer/bookings, /mechanic/jobs, /admin/bookings
 * showCustomer / showMechanic: extra columns for admin
 */
const BookingsList = ({ basePath, title = 'My Bookings', showCustomer = false, showMechanic = false, apiPath = '/bookings' }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ serviceTypes: [], statuses: [] });
  const [filters, setFilters] = useState({ search: '', status: '', serviceType: '', dateFrom: '', dateTo: '', page: 1 });
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    api.get('/bookings/meta').then((res) => setMeta(res.data.data)).catch(() => {});
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    params.set('limit', '10');
    api.get(`${apiPath}?${params}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [filters, apiPath]);
  useEffect(load, [load]);

  const set = (patch) => setFilters((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">{title}</h1>

      {/* Filters */}
      <div className="card p-4 grid gap-3 md:grid-cols-5">
        <form className="md:col-span-2 relative" onSubmit={(e) => { e.preventDefault(); set({ search: searchInput }); }}>
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input className="input !pl-9" placeholder="Booking ID or vehicle number…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </form>
        <select className="input" value={filters.status} onChange={(e) => set({ status: e.target.value })}>
          <option value="">All statuses</option>
          {meta.statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={filters.serviceType} onChange={(e) => set({ serviceType: e.target.value })}>
          <option value="">All service types</option>
          {meta.serviceTypes.map((s) => <option key={s}>{s}</option>)}
        </select>
        <div className="flex gap-2">
          <input type="date" className="input" value={filters.dateFrom} onChange={(e) => set({ dateFrom: e.target.value })} title="From date" />
          <input type="date" className="input" value={filters.dateTo} onChange={(e) => set({ dateTo: e.target.value })} title="To date" />
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? <Spinner full /> : error ? <ErrorState message={error} onRetry={load} /> : data.bookings.length === 0 ? (
          <EmptyState icon={FiClipboard} title="No bookings found" subtitle="Try changing the search or filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Booking</th>
                    <th className="px-5 py-3">Vehicle</th>
                    {showCustomer && <th className="px-5 py-3">Customer</th>}
                    {showMechanic && <th className="px-5 py-3">Mechanic</th>}
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.bookings.map((b) => (
                    <tr key={b._id} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`${basePath}/${b._id}`} className="font-semibold text-blue-600 hover:underline">{b.bookingId}</Link>
                        <p className="text-xs text-slate-400">{b.serviceType}</p>
                      </td>
                      <td className="px-5 py-3">
                        {b.vehicle?.brand} {b.vehicle?.model}
                        <p className="text-xs text-slate-400 font-mono">{b.vehicle?.vehicleNumber}</p>
                      </td>
                      {showCustomer && <td className="px-5 py-3">{b.customer?.name || '—'}</td>}
                      {showMechanic && <td className="px-5 py-3">{b.mechanic?.name || <span className="text-amber-600 text-xs font-semibold">Unassigned</span>}</td>}
                      <td className="px-5 py-3">{fmtDate(b.preferredDate)}<p className="text-xs text-slate-400">{b.preferredTime}</p></td>
                      <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={data.pagination} onPage={(p) => set({ page: p })} />
          </>
        )}
      </div>
    </div>
  );
};

export default BookingsList;
