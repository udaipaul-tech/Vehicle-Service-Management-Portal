import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { Spinner, StatCard, StatusBadge, EmptyState, ErrorState, fmtDate } from '../../components/ui';
import { FiTruck, FiCalendar, FiActivity, FiCheckCircle, FiClipboard, FiBell } from 'react-icons/fi';

const CustomerDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get('/customer/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  if (loading) return <Spinner full />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const { stats, recentBookings, notifications } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Dashboard</h1>
        <Link to="/customer/book" className="btn-primary"><FiCalendar size={16} /> Book a Service</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiTruck} label="My Vehicles" value={stats.totalVehicles} color="blue" />
        <StatCard icon={FiCalendar} label="Upcoming Appointments" value={stats.upcoming} color="violet" />
        <StatCard icon={FiActivity} label="Active Services" value={stats.active} color="amber" />
        <StatCard icon={FiCheckCircle} label="Completed Services" value={stats.completed} color="emerald" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold">Recent Service History</h2>
            <Link to="/customer/bookings" className="text-sm font-semibold text-blue-600 hover:underline">View all</Link>
          </div>
          {recentBookings.length === 0 ? (
            <EmptyState icon={FiClipboard} title="No bookings yet" subtitle="Book your first service to see it here."
              action={<Link to="/customer/book" className="btn-primary">Book Service</Link>} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Booking</th>
                    <th className="px-5 py-3">Vehicle</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b._id} className="border-t border-slate-50 hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`/customer/bookings/${b._id}`} className="font-semibold text-blue-600 hover:underline">{b.bookingId}</Link>
                        <p className="text-xs text-slate-400">{b.serviceType}</p>
                      </td>
                      <td className="px-5 py-3">{b.vehicle?.brand} {b.vehicle?.model}<p className="text-xs text-slate-400">{b.vehicle?.vehicleNumber}</p></td>
                      <td className="px-5 py-3">{fmtDate(b.preferredDate)}</td>
                      <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card overflow-hidden h-fit">
          <div className="px-5 py-4 border-b border-slate-100"><h2 className="font-bold">Notifications</h2></div>
          {notifications.length === 0 ? (
            <EmptyState icon={FiBell} title="All caught up" subtitle="No notifications right now." />
          ) : (
            <div>
              {notifications.map((n) => (
                <div key={n._id} className={`px-5 py-3 border-b border-slate-50 ${!n.isRead ? 'bg-blue-50/40' : ''}`}>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
