
import { useState } from 'react';
import { User, Lock, Save } from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';

export default function Settings() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const updateProfile = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const response = await api.put('/auth/profile', { name });

      updateUser(response.data.user);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const response = await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to change password.');
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="mb-8 mt-2 text-slate-500">
          Manage your account information and security.
        </p>

        {message && (
          <p className="mb-5 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-5 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <User className="text-blue-600" />
            <h2 className="text-lg font-semibold">Profile Information</h2>
          </div>

          <form onSubmit={updateProfile} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Full Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Email Address
              </label>
              <input
                value={user?.email || ''}
                disabled
                className="w-full rounded-lg border border-slate-300 bg-slate-100 px-4 py-3"
              />
            </div>

            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              <Save size={17} />
              Save Profile
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <Lock className="text-blue-600" />
            <h2 className="text-lg font-semibold">Change Password</h2>
          </div>

          <form onSubmit={changePassword} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              Change Password
            </button>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}
