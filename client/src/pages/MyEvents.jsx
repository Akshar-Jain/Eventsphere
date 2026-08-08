import React, { useState, useEffect } from 'react';
import { fetchMyRegistrations, fetchMyHistory, cancelRegistration } from '../api/registrations';
import { useAuth } from '../context/AuthContext';
import { formatISTDate, formatISTTime } from '../utils/dateUtils';
import TicketView from '../components/TicketView';
import {
  Ticket,
  Calendar,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  History,
  QrCode,
  Flame,
  Zap,
  CheckCircle,
  Heart,
} from 'lucide-react';

export default function MyEvents() {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'history'

  const [upcomingRegistrations, setUpcomingRegistrations] = useState([]);
  const [completedRegistrations, setCompletedRegistrations] = useState([]);
  const [favoritesCount, setFavoritesCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Ticket Modal state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [toast, setToast] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [upData, histData] = await Promise.all([
        fetchMyRegistrations(token),
        fetchMyHistory(token),
      ]);

      const allRegs = histData.registrations || upData.registrations || [];
      const now = new Date();

      // 1. Filter Real Upcoming Active Registrations
      const upcoming = allRegs.filter((r) => {
        if (r.status === 'cancelled') return false;
        if (r.status === 'checked_in') return false;
        if (!r.events?.event_date) return true;
        const eDate = new Date(r.events.event_date);
        return eDate >= now;
      });

      // 2. Filter Real Completed / Past Registrations ONLY
      const completed = allRegs.filter((r) => {
        if (r.status === 'cancelled') return false;
        if (r.status === 'checked_in') return true;
        if (!r.events?.event_date) return false;
        const eDate = new Date(r.events.event_date);
        return eDate < now;
      });

      setUpcomingRegistrations(upcoming);
      setCompletedRegistrations(completed);

      // 3. Read real saved favorites from localStorage
      try {
        const savedFavs = JSON.parse(localStorage.getItem('eventsphere_favorites') || '[]');
        setFavoritesCount(Array.isArray(savedFavs) ? savedFavs.length : 0);
      } catch (fErr) {
        setFavoritesCount(0);
      }
    } catch (err) {
      console.error('Error loading my events:', err);
      setError(err.message || 'Failed to load your event registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token]);

  const handleCancel = async (id, eventTitle) => {
    if (!window.confirm(`Are you sure you want to cancel your registration for "${eventTitle}"?`)) {
      return;
    }

    setCancellingId(id);
    setToast(null);

    try {
      await cancelRegistration(id, token);
      setToast({ type: 'success', message: 'Registration cancelled successfully.' });
      loadData();
    } catch (err) {
      console.error('Failed to cancel registration:', err);
      setToast({ type: 'error', message: err.message || 'Failed to cancel registration.' });
    } finally {
      setCancellingId(null);
    }
  };

  // 100% Real, Accurate Metrics
  const activeCount = upcomingRegistrations.length;
  const historyCount = completedRegistrations.length;
  const streakCount = activeCount + historyCount;

  const currentTabList = activeTab === 'upcoming' ? upcomingRegistrations : completedRegistrations;

  // Next Upcoming Event for Countdown Banner
  const nextEventReg = upcomingRegistrations[0];
  const nextEvent = nextEventReg?.events;

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Ticket className="w-8 h-8 text-indigo-400" />
          <span>Attendee Dashboard & Event Passes</span>
        </h1>
        <p className="text-slate-400 mt-1">
          Manage your active event tickets, participation streak, and countdown reminders
        </p>
      </div>

      {/* 100% Real Accurate Dashboard Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* 1. Participation Streak */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 shrink-0">
            <Flame className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-amber-300">Participation Streak</p>
            <h3 className="text-2xl font-extrabold text-white">
              {streakCount} {streakCount === 1 ? 'Event' : 'Events'}
            </h3>
            <p className="text-xs text-slate-400">Total Registered Events</p>
          </div>
        </div>

        {/* 2. Attendee Statistics (Upcoming Passes) */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 shrink-0">
            <Ticket className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Attendee Statistics</p>
            <h3 className="text-2xl font-extrabold text-white">
              {activeCount} {activeCount === 1 ? 'Pass' : 'Passes'}
            </h3>
            <p className="text-xs text-slate-400">Upcoming Active Passes</p>
          </div>
        </div>

        {/* 3. Completed Events */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 shrink-0">
            <CheckCircle className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Completed Events</p>
            <h3 className="text-2xl font-extrabold text-white">
              {historyCount} {historyCount === 1 ? 'Event' : 'Events'}
            </h3>
            <p className="text-xs text-slate-400">Attended History</p>
          </div>
        </div>

        {/* 4. Favourite Events */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-400 shrink-0">
            <Heart className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Favourite Events</p>
            <h3 className="text-2xl font-extrabold text-white">{favoritesCount} Saved</h3>
            <p className="text-xs text-slate-400">Bookmarked Events</p>
          </div>
        </div>
      </div>

      {/* Event Reminder & Countdown Widget */}
      {nextEvent && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Next Upcoming Event Reminder</span>
            </div>
            <h2 className="text-2xl font-bold text-white leading-tight">{nextEvent.title}</h2>
            <p className="text-xs text-slate-300">
              {formatISTDate(nextEvent.event_date)} • {formatISTTime(nextEvent.event_time)} • {nextEvent.location}
            </p>
          </div>

          <button
            onClick={() => setSelectedTicket(nextEventReg)}
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-lg shadow-indigo-600/25 shrink-0 cursor-pointer"
          >
            Show Quick Entry Pass
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-1">
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
            activeTab === 'upcoming'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>Upcoming Passes ({upcomingRegistrations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
            activeTab === 'history'
              ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Event History ({completedRegistrations.length})</span>
        </button>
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

      {/* Content */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          <p className="text-sm font-medium">Fetching your event registrations...</p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-center max-w-md mx-auto">
          <p>{error}</p>
        </div>
      ) : currentTabList.length === 0 ? (
        <div className="py-20 text-center space-y-4 max-w-md mx-auto bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8">
          <div className="p-4 rounded-full bg-slate-800/80 text-slate-500 inline-block">
            <Ticket className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-white">No registrations found</h3>
          <p className="text-sm text-slate-400">
            {activeTab === 'upcoming'
              ? "You haven't registered for any upcoming events yet."
              : 'You have no past completed events.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {currentTabList.map((reg) => {
            const event = reg.events || {};
            const isCancelled = reg.status === 'cancelled';
            const formattedDate = formatISTDate(event.event_date);
            const formattedTime = formatISTTime(event.event_time);

            return (
              <div
                key={reg.id}
                className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden"
              >
                {/* Status Bar Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                        isCancelled
                          ? 'bg-rose-500/20 border-rose-500/30 text-rose-300'
                          : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300'
                      }`}
                    >
                      {isCancelled ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span className="capitalize">{reg.status}</span>
                    </span>
                  </div>

                  <span className="text-xs font-mono text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
                    {reg.ticket_id || reg.id?.substring(0, 8)}
                  </span>
                </div>

                {/* Event Details */}
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white line-clamp-1">{event.title || 'Event Title'}</h3>
                  <div className="space-y-1.5 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>{formattedDate}</span>
                      {formattedTime && (
                        <>
                          <span className="text-slate-600">•</span>
                          <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span>{formattedTime}</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span className="truncate">{event.location || 'Location'}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setSelectedTicket(reg)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-indigo-400" />
                    <span>View Ticket</span>
                  </button>

                  {!isCancelled && activeTab === 'upcoming' && (
                    <button
                      onClick={() => handleCancel(reg.id, event.title)}
                      disabled={cancellingId === reg.id}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === reg.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      <span>Cancel Pass</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ticket Modal Popup */}
      {selectedTicket && (
        <TicketView
          registration={selectedTicket}
          userName={user?.name}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}
