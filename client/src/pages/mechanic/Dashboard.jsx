import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { Spinner, StatCard, StatusBadge, EmptyState, ErrorState, fmtDate } from '../../components/ui';
import { FiClipboard, FiClock, FiActivity, FiCheckCircle, FiTool } from 'react-icons/fi';

const MechanicDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get('/mechanics/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  if (loading) return <Spinner full />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const { stats, recentJobs } = data;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Mechanic Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FiClipboard} label="Assigned Jobs" value={stats.assigned} color="blue" />
        <StatCard icon={FiClock} label="Pending Jobs" value={stats.pending} color="amber" />
        <StatCard icon={FiActivity} label="In Progress" value={stats.inProgress} color="violet" />
        <StatCard icon={FiCheckCircle} label="Completed" value={stats.completed} color="emerald" />
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-bold">Recent Jobs</h2>
          <Link to="/mechanic/jobs" className="text-sm font-semibold text-blue-600 hover:underline">View all</Link>
        </div>
        {recentJobs.length === 0 ? (
          <EmptyState icon={FiTool} title="No jobs assigned yet" subtitle="Jobs assigned to you by the admin will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map((b) => (
                  <tr key={b._id} className="border-t border-slate-50 hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link to={`/mechanic/jobs/${b._id}`} className="font-semibold text-blue-600 hover:underline">{b.bookingId}</Link>
                      <p className="text-xs text-slate-400">{b.serviceType}</p>
                    </td>
                    <td className="px-5 py-3">{b.vehicle?.brand} {b.vehicle?.model}<p className="text-xs text-slate-400 font-mono">{b.vehicle?.vehicleNumber}</p></td>
                    <td className="px-5 py-3">{b.customer?.name}<p className="text-xs text-slate-400">{b.customer?.phone}</p></td>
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

export default MechanicDashboard;
