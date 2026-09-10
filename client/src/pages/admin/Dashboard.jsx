import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { Spinner, StatCard, StatusBadge, ErrorState, fmtDate, fmtMoney } from '../../components/ui';
import {
  FiUsers, FiTruck, FiTool, FiClipboard, FiClock, FiActivity, FiCheckCircle, FiDollarSign,
} from 'react-icons/fi';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#2563eb', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#f97316', '#64748b', '#14b8a6', '#e11d48'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  if (loading) return <Spinner full />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const { stats, monthlyRevenue, bookingsByStatus, recentBookings } = data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiUsers} label="Total Customers" value={stats.totalCustomers} color="blue" />
        <StatCard icon={FiTruck} label="Total Vehicles" value={stats.totalVehicles} color="violet" />
        <StatCard icon={FiTool} label="Active Mechanics" value={stats.totalMechanics} color="cyan" />
        <StatCard icon={FiClipboard} label="Total Bookings" value={stats.totalBookings} color="slate" />
        <StatCard icon={FiClock} label="Pending Services" value={stats.pendingServices} color="amber" />
        <StatCard icon={FiActivity} label="Active Services" value={stats.activeServices} color="teal" />
        <StatCard icon={FiCheckCircle} label="Completed" value={stats.completedServices} color="emerald" />
        <StatCard icon={FiDollarSign} label="Revenue (This Month)" value={fmtMoney(stats.thisMonthRevenue)} color="emerald" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h2 className="font-bold mb-4">Monthly Revenue (last 6 months)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => fmtMoney(v)} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-bold mb-4">Bookings by Status</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={bookingsByStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={85} label={(e) => e.count}>
                  {bookingsByStatus.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-bold">Recent Service Bookings</h2>
          <Link to="/admin/bookings" className="text-sm font-semibold text-blue-600 hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Booking</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Vehicle</th>
                <th className="px-5 py-3">Mechanic</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((b) => (
                <tr key={b._id} className="border-t border-slate-50 hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <Link to={`/admin/bookings/${b._id}`} className="font-semibold text-blue-600 hover:underline">{b.bookingId}</Link>
                    <p className="text-xs text-slate-400">{b.serviceType}</p>
                  </td>
                  <td className="px-5 py-3">{b.customer?.name}</td>
                  <td className="px-5 py-3">{b.vehicle?.brand} {b.vehicle?.model}<p className="text-xs text-slate-400 font-mono">{b.vehicle?.vehicleNumber}</p></td>
                  <td className="px-5 py-3">{b.mechanic?.name || <span className="text-amber-600 text-xs font-semibold">Unassigned</span>}</td>
                  <td className="px-5 py-3">{fmtDate(b.preferredDate)}</td>
                  <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
