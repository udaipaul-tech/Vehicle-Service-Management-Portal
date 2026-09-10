import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, homeFor } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errMsg } from '../../services/api';
import { FiTool } from 'react-icons/fi';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);

  const onSubmit = async (data) => {
    setBusy(true);
    try {
      const user = await login(data.email, data.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(location.state?.from || homeFor(user.role));
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-950 overflow-hidden">
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white items-center justify-center shadow-lg shadow-blue-600/30"><FiTool size={22} /></span>
          <h1 className="text-2xl font-extrabold mt-4 text-white">Welcome back</h1>
          <p className="text-sm text-slate-400 mt-1">Log in to the Vehicle Service Management Portal</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="dark-card p-6 space-y-4 shadow-2xl shadow-blue-900/20">
          <div>
            <label className="label !text-slate-400">Email</label>
            <input type="email" className="input-dark" placeholder="you@example.com"
              {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
            {errors.email && <p className="err">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label !text-slate-400">Password</label>
            <input type="password" className="input-dark" placeholder="••••••••"
              {...register('password', { required: 'Password is required' })} />
            {errors.password && <p className="err">{errors.password.message}</p>}
          </div>
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-semibold text-cyan-300 hover:underline">Forgot password?</Link>
          </div>
          <button className="btn-primary w-full !py-2.5 shadow-lg shadow-blue-600/25" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
          <p className="text-sm text-center text-slate-400">
            New to VSMP? <Link to="/register" className="text-cyan-300 font-semibold hover:underline">Create an account</Link>
          </p>
        </form>
        <div className="dark-card p-4 mt-4 text-xs text-slate-400">
          <p className="font-bold text-slate-300 mb-1">Demo accounts</p>
          <p>Admin — admin@vsmp.com / Admin@123</p>
          <p>Customer — rahul@example.com / Customer@123</p>
          <p>Mechanic — suresh@vsmp.com / Mechanic@123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
