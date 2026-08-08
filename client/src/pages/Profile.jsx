import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Mail,
  ShieldCheck,
  Calendar,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
} from 'lucide-react';

export default function Profile() {
  const { user, updateProfile, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [toast, setToast] = useState(null);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setToast(null);

    if (!name || !name.trim()) {
      setToast({ type: 'error', message: 'Name cannot be empty.' });
      return;
    }

    setIsUpdating(true);
    try {
      await updateProfile(name.trim());
      setToast({ type: 'success', message: 'Profile name updated successfully!' });
    } catch (err) {
      console.error('Update name error:', err);
      setToast({ type: 'error', message: err.message || 'Failed to update name.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recently';

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <User className="w-8 h-8 text-indigo-400" />
          <span>My Profile & Settings</span>
        </h1>
        <p className="text-slate-400 mt-1">Manage your account credentials, role preferences, and profile details</p>
      </div>

      {/* Toast Alert */}
      {toast && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Main Profile Info Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-8">
        {/* User Banner Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white font-bold text-2xl shadow-lg">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white leading-tight">{user?.name}</h2>
              <p className="text-sm text-slate-400">{user?.email}</p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
              isAdmin
                ? 'bg-purple-500/20 border-purple-500/30 text-purple-300'
                : 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="capitalize">{user?.role || 'Attendee'} Account</span>
          </span>
        </div>

        {/* Edit Name Form */}
        <form onSubmit={handleUpdateName} className="space-y-4">
          <h3 className="text-lg font-bold text-white">Personal Information</h3>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Full Name
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-sm transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-400">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center gap-3">
              <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <p className="text-[10px] uppercase font-semibold text-slate-500">Email Address</p>
                <p className="text-slate-200 font-medium">{user?.email}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center gap-3">
              <Calendar className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <p className="text-[10px] uppercase font-semibold text-slate-500">Member Since</p>
                <p className="text-slate-200 font-medium">{memberSince}</p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isUpdating}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {isUpdating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </form>

        {/* Account Actions Section */}
        <div className="pt-8 border-t border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white">Account Session</h3>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-950 border border-slate-800">
            <div>
              <h4 className="text-sm font-semibold text-white">Sign Out of EventSphere</h4>
              <p className="text-xs text-slate-400 mt-0.5">End your current session safely</p>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
