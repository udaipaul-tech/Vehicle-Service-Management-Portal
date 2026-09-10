import { useEffect, useState, useCallback } from 'react';
import api, { errMsg } from '../../services/api';
import { Spinner, Pagination, EmptyState, ErrorState, fmtDate } from '../../components/ui';
import { FiTruck, FiSearch } from 'react-icons/fi';

const FUEL_TYPES = ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'];
const VEHICLE_TYPES = ['Hatchback', 'Sedan', 'SUV', 'MUV', 'Motorcycle', 'Scooter', 'Pickup', 'Van', 'Other'];

const AdminVehicles = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState({ search: '', fuelType: '', vehicleType: '', page: 1 });

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: query.page, limit: 10 });
    if (query.search) params.set('search', query.search);
    if (query.fuelType) params.set('fuelType', query.fuelType);
    if (query.vehicleType) params.set('vehicleType', query.vehicleType);
    api.get(`/vehicles?${params}`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, [query]);
  useEffect(load, [load]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">All Vehicles</h1>

      <div className="card p-4 grid gap-3 md:grid-cols-4">
        <form className="md:col-span-2 relative" onSubmit={(e) => { e.preventDefault(); setQuery((q) => ({ ...q, search, page: 1 })); }}>
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input className="input !pl-9" placeholder="Vehicle number, brand or model…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className="input" value={query.fuelType} onChange={(e) => setQuery((q) => ({ ...q, fuelType: e.target.value, page: 1 }))}>
          <option value="">All fuel types</option>
          {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
        </select>
        <select className="input" value={query.vehicleType} onChange={(e) => setQuery((q) => ({ ...q, vehicleType: e.target.value, page: 1 }))}>
          <option value="">All vehicle types</option>
          {VEHICLE_TYPES.map((v) => <option key={v}>{v}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? <Spinner full /> : error ? <ErrorState message={error} onRetry={load} /> : data.vehicles.length === 0 ? (
          <EmptyState icon={FiTruck} title="No vehicles found" subtitle="Try changing the search or filters." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-5 py-3">Number</th>
                    <th className="px-5 py-3">Owner</th>
                    <th className="px-5 py-3">Year</th>
                    <th className="px-5 py-3">Fuel</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Insurance Expiry</th>
                  </tr>
                </thead>
                <tbody>
                  {data.vehicles.map((v) => (
                    <tr key={v._id} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-5 py-3 font-semibold">{v.brand} {v.model} {v.variant && <span className="text-slate-400 font-normal">· {v.variant}</span>}</td>
                      <td className="px-5 py-3 font-mono">{v.vehicleNumber}</td>
                      <td className="px-5 py-3">{v.owner?.name}<p className="text-xs text-slate-400">{v.owner?.phone}</p></td>
                      <td className="px-5 py-3">{v.year}</td>
                      <td className="px-5 py-3">{v.fuelType}</td>
                      <td className="px-5 py-3">{v.vehicleType}</td>
                      <td className="px-5 py-3">{fmtDate(v.insuranceExpiry)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={data.pagination} onPage={(p) => setQuery((q) => ({ ...q, page: p }))} />
          </>
        )}
      </div>
    </div>
  );
};

export default AdminVehicles;
