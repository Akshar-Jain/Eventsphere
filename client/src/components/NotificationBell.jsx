import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchMyRegistrations } from '../api/registrations';
import { formatISTDate, formatISTTime } from '../utils/dateUtils';
import {
  getNotifications,
  saveNotifications,
  markAllRead as markAllReadUtil,
  clearNotification,
  buildUpcomingReminders,
} from '../utils/notificationUtils';
import { Bell, Ticket, Calendar, Sparkles, X, Clock, AlertCircle, Trash2 } from 'lucide-react';

const URGENCY_COLORS = {
  today:    'border-red-500/50 bg-red-500/10',
  tomorrow: 'border-amber-500/50 bg-amber-500/10',
  soon:     'border-orange-500/40 bg-orange-500/8',
  week:     'border-indigo-500/30 bg-slate-950/80',
  ticket:   'border-emerald-500/40 bg-emerald-500/8',
  default:  'border-slate-700/60 bg-slate-950/30',
};

const typeIcon = (type, urgency) => {
  if (type === 'ticket') return <Ticket className="w-3.5 h-3.5 text-emerald-400" />;
  if (urgency === 'today') return <AlertCircle className="w-3.5 h-3.5 text-red-400" />;
  if (urgency === 'tomorrow') return <Clock className="w-3.5 h-3.5 text-amber-400" />;
  return <Calendar className="w-3.5 h-3.5 text-indigo-400" />;
};

const relativeTime = (isoString) => {
  if (!isoString) return '';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

export default function NotificationBell() {
  const { token, isAuthenticated, user } = useAuth();
  const userId = user?.id;

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!token || !isAuthenticated || !userId) {
      setNotifications([]);
      return;
    }

    setLoading(true);
    try {
      // 1. Load persisted notifications (registrations etc.) from localStorage
      const persisted = getNotifications(userId);

      // 2. Fetch registrations and build upcoming reminders dynamically
      const data = await fetchMyRegistrations(token);
      const regs = (data.registrations || []).filter((r) => r.status !== 'cancelled');
      const reminders = buildUpcomingReminders(regs, userId);

      // 3. Merge: persisted (with ticket confirmations) + fresh reminders
      // Reminders replace any old reminder with same event id to stay fresh
      const persistedNonReminder = persisted.filter((n) => n.type !== 'reminder');
      const merged = [...reminders, ...persistedNonReminder];

      setNotifications(merged);
    } catch (err) {
      // Fallback: just show persisted
      setNotifications(getNotifications(userId));
    } finally {
      setLoading(false);
    }
  }, [token, isAuthenticated, userId]);

  // Load on mount and whenever auth changes
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Reload when panel opens
  useEffect(() => {
    if (isOpen) loadNotifications();
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMarkAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, unread: false }));
    // Persist only non-reminder ones
    const toSave = updated.filter((n) => n.type !== 'reminder');
    saveNotifications(userId, toSave);
    setNotifications(updated);
  };

  const handleDelete = (e, notifId) => {
    e.stopPropagation();
    const updated = clearNotification(userId, notifId);
    setNotifications((prev) => prev.filter((n) => n.id !== notifId));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition-colors relative cursor-pointer"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-slate-950 animate-pulse" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <h3 className="font-bold text-white text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-500 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/60">
            {loading ? (
              <div className="py-10 text-center text-slate-500 text-xs space-y-2">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p>Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center text-slate-500 space-y-2 text-xs px-4">
                <Bell className="w-8 h-8 mx-auto text-slate-700" />
                <p className="font-semibold text-slate-400 text-sm">All caught up!</p>
                <p className="text-[11px] leading-relaxed">
                  Register for upcoming events to receive ticket confirmations and event reminders here.
                </p>
              </div>
            ) : (
              notifications.map((n) => {
                const colorClass =
                  n.type === 'ticket'
                    ? URGENCY_COLORS.ticket
                    : URGENCY_COLORS[n.urgency] || URGENCY_COLORS.default;

                return (
                  <div
                    key={n.id}
                    className={`relative px-4 py-3 text-xs transition-colors group ${
                      n.unread ? colorClass : 'bg-slate-950/20 border-l-2 border-transparent'
                    }`}
                  >
                    {n.unread && (
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-semibold text-white">
                        {typeIcon(n.type, n.urgency)}
                        <span>{n.title}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">
                          {n.timeLabel || relativeTime(n.time)}
                        </span>
                        {n.type === 'ticket' && (
                          <button
                            onClick={(e) => handleDelete(e, n.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-600 hover:text-red-400 cursor-pointer"
                            title="Dismiss"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-slate-400 text-[11px] leading-relaxed pl-5">
                      {n.message}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="px-4 py-2.5 border-t border-slate-800 text-[11px] text-slate-600 text-center">
              {notifications.length} notification{notifications.length > 1 ? 's' : ''}
              {unreadCount > 0 ? ` · ${unreadCount} unread` : ' · all read'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
