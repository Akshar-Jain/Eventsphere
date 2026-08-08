import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { fetchEvents } from '../../api/events';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  PlusCircle,
  ArrowRight,
  Loader2,
  TrendingUp,
  ShieldCheck,
  Tag,
} from 'lucide-react';

export default function AdminDashboard() {
  const { token, user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const eventsData = await fetchEvents();
        setEvents(eventsData.events || []);
      } catch (err) {
        console.error('Error loading admin dashboard data:', err);
        setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [token]);

  const today = new Date().toISOString().split('T')[0];

  const totalEvents = events.length;
  const upcomingEvents = events.filter((e) => e.event_date >= today).length;
  const completedEvents = events.filter((e) => e.event_date < today).length;
  const totalCapacitySum = events.reduce((sum, e) => sum + (e.capacity || 0), 0);

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-900/40 via-slate-900 to-slate-900 border border-purple-500/20 shadow-2xl relative overflow-hidden">
          <div className="space-y-1 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Welcome back, {user?.name || 'Admin'}</h1>
            <p className="text-sm text-slate-400">Overview of EventSphere operations and metrics</p>
          </div>

          <div className="relative z-10">
            <Link
              to="/admin/events"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/25 transition-all duration-200"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Manage Events</span>
            </Link>
          </div>
        </div>

        {/* Metrics Grid */}
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
            <p className="text-sm font-medium">Calculating platform metrics...</p>
          </div>
        ) : error ? (
          <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-center">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Card 1: Total Events */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Events</span>
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-white">{totalEvents}</div>
              <p className="text-xs text-slate-500">Published on portal</p>
            </div>

            {/* Card 2: Upcoming Events */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Upcoming Events</span>
                <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-indigo-300">{upcomingEvents}</div>
              <p className="text-xs text-slate-500">Scheduled ahead</p>
            </div>

            {/* Card 3: Completed Events */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Completed Events</span>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-emerald-300">{completedEvents}</div>
              <p className="text-xs text-slate-500">Past event date</p>
            </div>

            {/* Card 4: Total Seat Capacity */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Capacity</span>
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-amber-300">{totalCapacitySum}</div>
              <p className="text-xs text-slate-500">Seats configured across events</p>
            </div>
          </div>
        )}

        {/* Recent Events Section */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white">Recent Events Overview</h3>
              <p className="text-xs text-slate-400">Quick list of recent event listings</p>
            </div>
            <Link
              to="/admin/events"
              className="text-xs font-semibold text-purple-400 hover:text-purple-300 inline-flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {events.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No events created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[11px] font-semibold tracking-wider">
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-center">Capacity</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {events.slice(0, 5).map((event) => {
                    const isUpcoming = event.event_date >= today;
                    return (
                      <tr key={event.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">{event.title}</td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-xs font-medium">
                            {event.category || 'General'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-300">{event.event_date}</td>
                        <td className="py-3 px-4 text-center font-mono text-xs">{event.capacity}</td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              isUpcoming
                                ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300'
                                : 'bg-slate-800 border-slate-700 text-slate-400'
                            }`}
                          >
                            {isUpcoming ? 'Upcoming' : 'Completed'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
