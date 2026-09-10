import { useState } from 'react';
import { useForm } from 'react-hook-form';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [busyPw, setBusyPw] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: user.name, phone: user.phone || '', address: user.address || '' },
  });
  const pw = useForm();

  const saveProfile = async (data) => {
    setBusy(true);
    try {
      const res = await api.put('/auth/profile', data);
      updateUser(res.data.data.user);
      toast.success(res.data.message);
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const changePassword = async (data) => {
    setBusyPw(true);
    try {
      const res = await api.put('/auth/change-password', { currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success(res.data.message);
      pw.reset();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusyPw(false); }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-extrabold">My Profile</h1>

      <div className="card p-6">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-100">
          <div className="h-14 w-14 rounded-full bg-blue-600 text-white flex items-center justify-center text-xl font-bold">
            {user.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold">{user.name}</p>
            <p className="text-sm text-slate-500">{user.email}</p>
            <span className="inline-block text-[10px] font-bold uppercase tracking-wide bg-blue-50 text-blue-600 rounded-full px-2 py-0.5 mt-1">{user.role}</span>
          </div>
        </div>
        <form onSubmit={handleSubmit(saveProfile)} className="grid sm:grid-cols-2 gap-4 mt-5">
          <div>
            <label className="label">Full Name</label>
            <input className="input" {...register('name', { required: 'Name is required' })} />
            {errors.name && <p className="err">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" {...register('phone', { pattern: { value: /^[0-9+\-\s]{7,15}$/, message: 'Enter a valid phone number' } })} />
            {errors.phone && <p className="err">{errors.phone.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input className="input" {...register('address')} />
          </div>
          <div className="sm:col-span-2">
            <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save Changes'}</button>
          </div>
        </form>
      </div>

      <div className="card p-6">
        <h2 className="font-bold mb-4">Change Password</h2>
        <form onSubmit={pw.handleSubmit(changePassword)} className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" {...pw.register('currentPassword', { required: 'Required' })} />
            {pw.formState.errors.currentPassword && <p className="err">{pw.formState.errors.currentPassword.message}</p>}
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" {...pw.register('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} />
            {pw.formState.errors.newPassword && <p className="err">{pw.formState.errors.newPassword.message}</p>}
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input" {...pw.register('confirm', { validate: (v) => v === pw.watch('newPassword') || 'Passwords do not match' })} />
            {pw.formState.errors.confirm && <p className="err">{pw.formState.errors.confirm.message}</p>}
          </div>
          <div className="sm:col-span-3">
            <button className="btn-primary" disabled={busyPw}>{busyPw ? 'Updating…' : 'Update Password'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
