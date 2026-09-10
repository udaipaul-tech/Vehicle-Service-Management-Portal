import { useState, useEffect, useRef } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ChatBot from './ChatBot';
import {
  FiHome, FiTruck, FiCalendar, FiClipboard, FiFileText, FiUsers, FiTool,
  FiUser, FiBell, FiLogOut, FiMenu, FiX, FiSettings, FiCreditCard,
} from 'react-icons/fi';

const NAV = {
  customer: [
    { to: '/customer', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/customer/vehicles', label: 'My Vehicles', icon: FiTruck },
    { to: '/customer/book', label: 'Book Service', icon: FiCalendar },
    { to: '/customer/bookings', label: 'My Bookings', icon: FiClipboard },
    { to: '/customer/invoices', label: 'Invoices', icon: FiFileText },
    { to: '/customer/profile', label: 'Profile', icon: FiUser },
  ],
  mechanic: [
    { to: '/mechanic', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/mechanic/jobs', label: 'My Jobs', icon: FiTool },
    { to: '/mechanic/profile', label: 'Profile', icon: FiUser },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: FiHome, end: true },
    { to: '/admin/bookings', label: 'Bookings', icon: FiClipboard },
    { to: '/admin/customers', label: 'Customers', icon: FiUsers },
    { to: '/admin/mechanics', label: 'Mechanics', icon: FiTool },
    { to: '/admin/vehicles', label: 'Vehicles', icon: FiTruck },
    { to: '/admin/invoices', label: 'Invoices', icon: FiCreditCard },
    { to: '/admin/profile', label: 'Profile', icon: FiSettings },
  ],
};

const ROLE_LABEL = { customer: 'Customer', mechanic: 'Mechanic', admin: 'Administrator' };

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = () => {
    api.get('/notifications?limit=8').then((res) => {
      setItems(res.data.data.notifications);
      setUnread(res.data.data.unreadCount);
    }).catch(() => {});
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 30000); // lightweight polling for near-real-time updates
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const clickItem = async (n) => {
    if (!n.isRead) {
      try { await api.put(`/notifications/${n._id}/read`); } catch {}
    }
    setOpen(false);
    load();
    if (n.link) navigate(n.link);
  };

  const markAll = async () => {
    try { await api.put('/notifications/read-all'); load(); } catch {}
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600">
        <FiBell size={20} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 card shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <span className="font-semibold text-sm">Notifications</span>
            {unread > 0 && <button onClick={markAll} className="text-xs text-blue-600 font-semibold hover:underline">Mark all read</button>}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="text-sm text-slate-400 text-center py-8">No notifications yet</p>}
            {items.map((n) => (
              <button key={n._id} onClick={() => clickItem(n)}
                className={`w-full text-left px-4 py-3 border-b border-slate-50 hover:bg-slate-50 ${!n.isRead ? 'bg-blue-50/50' : ''}`}>
                <p className="text-sm font-semibold flex items-center gap-2">
                  {!n.isRead && <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />}
                  {n.title}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                <p className="text-[10px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString('en-IN')}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const nav = NAV[user.role] || [];
  const base = `/${user.role}`;

  const doLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 z-40 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
          <Link to="/" className="block">
            <span className="text-xl font-extrabold text-white tracking-tight">VSMP</span>
            <span className="block text-[10px] text-slate-400 leading-tight">Vehicle Service Management Portal</span>
          </Link>
          <button className="lg:hidden text-slate-400" onClick={() => setSidebarOpen(false)}><FiX size={20} /></button>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}>
              <item.icon size={17} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-800">
          <button onClick={doLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-800 hover:text-white">
            <FiLogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button className="lg:hidden p-2 rounded-lg hover:bg-slate-100" onClick={() => setSidebarOpen(true)}><FiMenu size={20} /></button>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{ROLE_LABEL[user.role]} Portal</p>
              <p className="text-xs text-slate-400 truncate hidden sm:block">Vehicle Service Management Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <Link to={`${base}/profile`} className="flex items-center gap-2 pl-2">
              <div className="h-9 w-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:block text-sm font-semibold max-w-[140px] truncate">{user.name}</span>
            </Link>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
      <ChatBot />
    </div>
  );
};

export default DashboardLayout;
