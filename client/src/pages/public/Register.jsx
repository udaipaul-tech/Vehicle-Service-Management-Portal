import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errMsg } from '../../services/api';
import { FiTool } from 'react-icons/fi';

const Register = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const { register: doRegister } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const onSubmit = async (data) => {
    setBusy(true);
    try {
      await doRegister({ name: data.name, email: data.email, password: data.password, phone: data.phone, address: data.address });
      toast.success('Account created! Welcome to VSMP.');
      navigate('/customer');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-[80vh] flex items-center justify-center px-4 py-16 bg-slate-950 overflow-hidden">
      <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white items-center justify-center shadow-lg shadow-blue-600/30"><FiTool size={22} /></span>
          <h1 className="text-2xl font-extrabold mt-4 text-white">Create your account</h1>
          <p className="text-sm text-slate-400 mt-1">Join the Vehicle Service Management Portal</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="dark-card p-6 space-y-4 shadow-2xl shadow-blue-900/20">
          <div>
            <label className="label !text-slate-400">Full Name</label>
            <input className="input-dark" placeholder="Your name" {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name is too short' } })} />
            {errors.name && <p className="err">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label !text-slate-400">Email</label>
            <input type="email" className="input-dark" placeholder="you@example.com"
              {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
            {errors.email && <p className="err">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label !text-slate-400">Phone</label>
            <input className="input-dark" placeholder="98XXXXXXXX"
              {...register('phone', { pattern: { value: /^[0-9+\-\s]{7,15}$/, message: 'Enter a valid phone number' } })} />
            {errors.phone && <p className="err">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="label !text-slate-400">Address</label>
            <input className="input-dark" placeholder="City, State" {...register('address')} />
          </div>
          <div>
            <label className="label !text-slate-400">Password</label>
            <input type="password" className="input-dark" placeholder="Minimum 6 characters"
              {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
            {errors.password && <p className="err">{errors.password.message}</p>}
          </div>
          <div>
            <label className="label !text-slate-400">Confirm Password</label>
            <input type="password" className="input-dark" placeholder="Re-enter password"
              {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} />
            {errors.confirm && <p className="err">{errors.confirm.message}</p>}
          </div>
          <button className="btn-primary w-full !py-2.5 shadow-lg shadow-blue-600/25" disabled={busy}>{busy ? 'Creating account…' : 'Create Account'}</button>
          <p className="text-sm text-center text-slate-400">
            Already registered? <Link to="/login" className="text-cyan-300 font-semibold hover:underline">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
