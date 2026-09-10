import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext';
import ChatBot from './ChatBot';
import { FiMenu, FiX, FiTool } from 'react-icons/fi';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
];

const PublicLayout = () => {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30"><FiTool size={18} /></span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight leading-tight text-white">VSMP</span>
              <span className="block text-[9px] text-slate-400 leading-tight -mt-0.5">Vehicle Service Management Portal</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-7">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}
                className={({ isActive }) => `nav-link text-sm font-semibold ${isActive ? 'nav-active text-cyan-300' : 'text-slate-300 hover:text-cyan-300'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <button onClick={() => navigate(homeFor(user.role))} className="btn-primary shadow-lg shadow-blue-600/25">Go to Portal</button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white">Login</Link>
                <Link to="/register" className="btn-primary shadow-lg shadow-blue-600/25">Get Started</Link>
              </>
            )}
          </div>
          <button className="md:hidden p-2 text-white" onClick={() => setOpen(!open)}>{open ? <FiX size={22} /> : <FiMenu size={22} />}</button>
        </div>
        {open && (
          <div className="md:hidden border-t border-white/10 bg-slate-950 px-4 py-3 space-y-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)}
                className={({ isActive }) => `block py-2 text-sm font-semibold ${isActive ? 'text-cyan-300' : 'text-slate-300'}`}>{l.label}</NavLink>
            ))}
            <div className="pt-2 flex gap-3">
              {user ? (
                <button onClick={() => { setOpen(false); navigate(homeFor(user.role)); }} className="btn-primary w-full">Go to Portal</button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn flex-1 bg-white/10 text-white border border-white/20 hover:bg-white/20">Login</Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">Get Started</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 bg-slate-950">
        <Outlet />
      </main>

      <ChatBot />

      <footer className="bg-slate-950 text-slate-400 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12 grid gap-8 md:grid-cols-4">
          <div>
            <p className="text-white font-extrabold text-lg">VSMP</p>
            <p className="text-sm mt-2">Vehicle Service Management Portal — book, track and manage your vehicle services online, end to end.</p>
          </div>
          <div>
            <p className="text-white font-semibold text-sm mb-3">Quick Links</p>
            <ul className="space-y-2 text-sm">
              {links.map((l) => <li key={l.to}><Link to={l.to} className="hover:text-cyan-300 transition-colors">{l.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="text-white font-semibold text-sm mb-3">Portal</p>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-cyan-300 transition-colors">Login</Link></li>
              <li><Link to="/register" className="hover:text-cyan-300 transition-colors">Register</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white font-semibold text-sm mb-3">Contact</p>
            <ul className="space-y-2 text-sm">
              <li>support@vsmp.com</li>
              <li>+91 98100 00001</li>
              <li>Connaught Place, New Delhi</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs">
          © {new Date().getFullYear()} Vehicle Service Management Portal (VSMP). All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
