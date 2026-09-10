import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const Shell = ({ children }) => (
  <div className="relative min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-950 overflow-hidden">
    <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
    <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
    <div className="relative w-full max-w-md">{children}</div>
  </div>
);

export const ForgotPassword = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [devToken, setDevToken] = useState(null);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setBusy(true);
    try {
      const res = await api.post('/auth/forgot-password', { email: data.email });
      toast.success(res.data.message);
      if (res.data.data?.resetToken) setDevToken(res.data.data.resetToken);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <form onSubmit={handleSubmit(onSubmit)} className="dark-card p-6 space-y-4 shadow-2xl shadow-blue-900/20">
        <h1 className="text-xl font-extrabold text-white">Forgot password</h1>
        <p className="text-sm text-slate-400">Enter your registered email and we'll generate a reset link.</p>
        <div>
          <label className="label !text-slate-400">Email</label>
          <input type="email" className="input-dark" placeholder="you@example.com"
            {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
          {errors.email && <p className="err">{errors.email.message}</p>}
        </div>
        <button className="btn-primary w-full shadow-lg shadow-blue-600/25" disabled={busy}>{busy ? 'Sending…' : 'Generate Reset Link'}</button>
        {devToken && (
          <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-3 text-xs text-amber-300 break-all">
            <p className="font-bold mb-1">Development mode — your reset token:</p>
            <p>{devToken}</p>
            <button type="button" className="btn-primary !py-1.5 mt-2" onClick={() => navigate(`/reset-password?token=${devToken}`)}>
              Continue to Reset
            </button>
          </div>
        )}
        <p className="text-sm text-center text-slate-400"><Link to="/login" className="text-cyan-300 font-semibold hover:underline">Back to login</Link></p>
      </form>
    </Shell>
  );
};

export const ResetPassword = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const urlToken = new URLSearchParams(window.location.search).get('token') || '';

  const onSubmit = async (data) => {
    setBusy(true);
    try {
      const res = await api.post('/auth/reset-password', { token: data.token, password: data.password });
      toast.success(res.data.message);
      navigate('/login');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <form onSubmit={handleSubmit(onSubmit)} className="dark-card p-6 space-y-4 shadow-2xl shadow-blue-900/20">
        <h1 className="text-xl font-extrabold text-white">Reset password</h1>
        <div>
          <label className="label !text-slate-400">Reset Token</label>
          <input className="input-dark" defaultValue={urlToken} placeholder="Paste your reset token"
            {...register('token', { required: 'Token is required' })} />
          {errors.token && <p className="err">{errors.token.message}</p>}
        </div>
        <div>
          <label className="label !text-slate-400">New Password</label>
          <input type="password" className="input-dark" placeholder="Minimum 6 characters"
            {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
          {errors.password && <p className="err">{errors.password.message}</p>}
        </div>
        <div>
          <label className="label !text-slate-400">Confirm Password</label>
          <input type="password" className="input-dark"
            {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
          {errors.confirm && <p className="err">{errors.confirm.message}</p>}
        </div>
        <button className="btn-primary w-full shadow-lg shadow-blue-600/25" disabled={busy}>{busy ? 'Resetting…' : 'Reset Password'}</button>
      </form>
    </Shell>
  );
};
