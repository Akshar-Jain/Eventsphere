import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchEvents, createEvent, updateEvent, deleteEvent } from '../../api/events';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar,
  Plus,
  Search,
  Edit2,
  Trash2,
  Users,
  Copy,
  Loader2,
  AlertCircle,
  X,
  CheckCircle2,
  Tag,
  MapPin,
  Clock,
} from 'lucide-react';

const CATEGORIES = ['Technology', 'Music', 'Business', 'Workshop', 'Social', 'General'];

export default function AdminEvents() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEventId, setCurrentEventId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'General',
    city: 'Nagpur',
    price: 0,
    event_date: '',
    event_time: '10:00',
    location: '',
    capacity: 100,
    image_url: '',
  });

  const loadEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEvents();
      setEvents(data.events || []);
    } catch (err) {
      console.error('Error fetching admin events:', err);
      setError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentEventId(null);
    setFormData({
      title: '',
      description: '',
      category: 'General',
      city: 'Nagpur',
      price: 0,
      event_date: new Date().toISOString().split('T')[0],
      event_time: '10:00',
      location: '',
      capacity: 100,
      image_url: '',
    });
    setShowModal(true);
  };

  const openEditModal = (ev) => {
    setIsEditing(true);
    setCurrentEventId(ev.id);
    setFormData({
      title: ev.title || '',
      description: ev.description || '',
      category: ev.category || 'General',
      city: ev.city || 'Nagpur',
      price: ev.price !== undefined && ev.price !== null ? ev.price : 0,
      event_date: ev.event_date ? ev.event_date.split('T')[0] : '',
      event_time: ev.event_time || '10:00',
      location: ev.location || '',
      capacity: ev.capacity || 100,
      image_url: ev.image_url || '',
    });
    setShowModal(true);
  };

  // 1-Click Duplicate Event Action
  const handleDuplicate = async (ev) => {
    try {
      const duplicateData = {
        title: `${ev.title} (Copy)`,
        description: ev.description,
        category: ev.category || 'General',
        city: ev.city || 'Nagpur',
        price: ev.price || 0,
        event_date: ev.event_date ? ev.event_date.split('T')[0] : new Date().toISOString().split('T')[0],
        event_time: ev.event_time || '10:00',
        location: ev.location,
        capacity: ev.capacity || 100,
        image_url: ev.image_url || '',
      };

      await createEvent(duplicateData, token);
      setToast({ type: 'success', message: `Duplicated "${ev.title}" successfully!` });
      loadEvents();
    } catch (err) {
      console.error('Duplicate Event Error:', err);
      setToast({ type: 'error', message: err.message || 'Failed to duplicate event.' });
    }
  };

  const handleDelete = async (eventId, eventTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${eventTitle}"?`)) return;

    try {
      await deleteEvent(eventId, token);
      setToast({ type: 'success', message: `Event "${eventTitle}" deleted successfully.` });
      loadEvents();
    } catch (err) {
      console.error('Delete event error:', err);
      setToast({ type: 'error', message: err.message || 'Failed to delete event.' });
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setToast(null);

    try {
      if (isEditing) {
        await updateEvent(currentEventId, formData, token);
        setToast({ type: 'success', message: 'Event updated successfully!' });
      } else {
        await createEvent(formData, token);
        setToast({ type: 'success', message: 'Event created successfully!' });
      }

      setShowModal(false);
      loadEvents();
    } catch (err) {
      console.error('Save event error:', err);
      setToast({ type: 'error', message: err.message || 'Failed to save event.' });
    } finally {
      setIsSaving(false);
    }
  };

  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      (ev.title || '').toLowerCase().includes(search.toLowerCase().trim()) ||
      (ev.location || '').toLowerCase().includes(search.toLowerCase().trim());

    const matchesCat = selectedCategory === 'All' || ev.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-8">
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Calendar className="w-8 h-8 text-purple-400" />
            <span>Manage Events</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Create, edit, duplicate, and manage event rosters</p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Event</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title or location..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white font-semibold'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Events Table */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          <p className="text-sm font-medium">Loading events...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="p-12 text-center space-y-3 bg-slate-900 border border-slate-800 rounded-3xl">
          <p className="text-slate-400 text-sm">No matching events found.</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                <tr>
                  <th className="px-6 py-4">Event Details</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Capacity</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-white text-sm line-clamp-1">{ev.title}</p>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          <span className="truncate max-w-xs">{ev.location}</span>
                          {ev.city && (
                            <span className="px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[10px] font-semibold">
                              {ev.city}
                            </span>
                          )}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-indigo-300 text-[10px] font-semibold">
                        <Tag className="w-3 h-3" />
                        {ev.category || 'General'}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-semibold font-mono">
                      <span className={`px-2.5 py-1 rounded-full text-xs border ${
                        ev.price && Number(ev.price) > 0
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}>
                        {ev.price && Number(ev.price) > 0 ? `₹${ev.price}` : 'Free'}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-300">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-white">
                          {new Date(ev.event_date).toLocaleDateString()}
                        </p>
                        {ev.event_time && (
                          <p className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            <span>{ev.event_time}</span>
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-slate-300 font-mono">
                        <Users className="w-3.5 h-3.5 text-purple-400" />
                        {ev.capacity} Seats
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Attendee Roster Button */}
                        <Link
                          to={`/admin/events/${ev.id}/attendees`}
                          className="p-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 transition-colors"
                          title="View Roster"
                        >
                          <Users className="w-4 h-4" />
                        </Link>

                        {/* Duplicate Button */}
                        <button
                          onClick={() => handleDuplicate(ev)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                          title="Duplicate Event"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => openEditModal(ev)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 transition-colors cursor-pointer"
                          title="Edit Event"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(ev.id, ev.title)}
                          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors cursor-pointer"
                          title="Delete Event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl my-8 relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-xl font-extrabold text-white">
                {isEditing ? 'Edit Event' : 'Create New Event'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-slate-300 mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. RBU Tech Summit 2026"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold uppercase text-slate-300 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-slate-300 mb-1">City</label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                  >
                    {['Nagpur', 'Mumbai', 'Pune'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-slate-300 mb-1">Capacity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                  />
                </div>
              </div>

              {/* Price Management Field with Quick Presets */}
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-purple-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-semibold uppercase tracking-wider text-purple-300 text-xs">
                    Ticket Price (₹)
                  </label>
                  <span className="text-[11px] font-bold text-emerald-400">
                    {formData.price > 0 ? `₹${formData.price} per ticket` : 'Free Admission'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-sm font-bold pl-1">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Math.max(0, parseFloat(e.target.value) || 0) })}
                    placeholder="0 for Free"
                    className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs font-bold font-mono"
                  />
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <span className="text-[10px] text-slate-500">Quick Presets:</span>
                  {[
                    { label: 'Free (₹0)', val: 0 },
                    { label: '₹150', val: 150 },
                    { label: '₹300', val: 300 },
                    { label: '₹500', val: 500 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setFormData({ ...formData, price: preset.val })}
                      className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                        Number(formData.price) === preset.val
                          ? 'bg-purple-600 text-white'
                          : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold uppercase text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={formData.event_date}
                    onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-slate-300 mb-1">Time</label>
                  <input
                    type="text"
                    placeholder="10:00 AM"
                    value={formData.event_time}
                    onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-300 mb-1">Location / Venue</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Main Auditorium, RBU Nagpur"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-300 mb-1">Image URL</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-slate-300 mb-1">Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Event details..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500 text-xs"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold flex items-center gap-2"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{isEditing ? 'Save Changes' : 'Create Event'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
