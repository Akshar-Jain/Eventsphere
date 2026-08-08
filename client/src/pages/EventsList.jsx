import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScrollReveal, StaggerContainer, StaggerItem } from '../components/PageTransition';
import { BorderBeamPanel } from '../components/ui/border-beam-panel';
import { useCity } from '../context/CityContext';
import { fetchEvents } from '../api/events';
import { formatISTDate, formatISTTime } from '../utils/dateUtils';
import {
  Search,
  Calendar,
  MapPin,
  Clock,
  Tag,
  ArrowRight,
  Sparkles,
  Users,
  Award,
  Zap,
  TrendingUp,
  Loader2,
  Share2,
  Check,
  Heart,
} from 'lucide-react';

const CATEGORIES = ['All', 'Technology', 'Music', 'Business', 'Workshop', 'Social', 'General'];

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1627556592933-ffe99c1cd9eb?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000&auto=format&fit=crop',
];

const getRandomImage = (id) => {
  if (!id) return FALLBACK_IMAGES[0];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_IMAGES[Math.abs(hash) % FALLBACK_IMAGES.length];
};

export default function EventsList() {
  const { selectedCity } = useCity();

  const [events, setEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [featuredEvent, setFeaturedEvent] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [shareToast, setShareToast] = useState(null);
  const [favorites, setFavorites] = useState([]);

  // Load Favorites from LocalStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('eventsphere_favorites') || '[]');
      setFavorites(Array.isArray(saved) ? saved : []);
    } catch (e) {
      setFavorites([]);
    }
  }, []);

  const toggleFavorite = (e, eventId, title) => {
    e.preventDefault();
    e.stopPropagation();

    let updated = [...favorites];
    let isFav = false;

    if (updated.includes(eventId)) {
      updated = updated.filter((id) => id !== eventId);
      setShareToast(`Removed "${title}" from Favourites.`);
    } else {
      updated.push(eventId);
      isFav = true;
      setShareToast(`Added "${title}" to your Favourite Events! ❤️`);
    }

    setFavorites(updated);
    localStorage.setItem('eventsphere_favorites', JSON.stringify(updated));
    setTimeout(() => setShareToast(null), 3000);
  };

  const loadEvents = async (city) => {
    setLoading(true);
    setError(null);
    try {
      // Pass city to API — backend filters server-side
      const data = await fetchEvents({ city: city || undefined });
      const loadedEvents = data.events || [];
      setAllEvents(loadedEvents);
      setEvents(loadedEvents);

      if (loadedEvents.length > 0) {
        setFeaturedEvent(loadedEvents[0]);
      } else {
        setFeaturedEvent(null);
      }
    } catch (err) {
      console.error('Failed to load events:', err);
      setError('Unable to fetch events. Please verify backend server connection.');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch whenever selected city changes
  useEffect(() => {
    if (selectedCity) {
      loadEvents(selectedCity);
    }
  }, [selectedCity]);

  // Client-side filtering for search + category (city is handled server-side)
  useEffect(() => {
    let result = [...allEvents];

    if (selectedCategory !== 'All') {
      result = result.filter(
        (e) => (e.category || 'General').toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (e) =>
          e.title?.toLowerCase().includes(q) ||
          e.description?.toLowerCase().includes(q) ||
          e.location?.toLowerCase().includes(q)
      );
    }

    setEvents(result);
  }, [search, selectedCategory, allEvents]);

  const handleShare = (e, eventId, title) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/events/${eventId}`;
    navigator.clipboard.writeText(url);
    setShareToast(`Link copied for "${title}"`);
    setTimeout(() => setShareToast(null), 3000);
  };

  return (
    <div className="flex-1 pb-20 px-2 sm:px-6 lg:px-8 py-6">
      {/* Toast Notification */}
      {shareToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-indigo-600 text-white font-semibold text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4" />
          <span>{shareToast}</span>
        </div>
      )}

      {/* Whole Main Page Border Beam Panel Container */}
      <BorderBeamPanel
        beams={2}
        thickness={2}
        radius={24}
        glow
        hoverSpeed={95}
        spring={{ stiffness: 14, damping: 15 }}
        colors={['#4f7cff', '#009fb3']}
        className="p-0 border-none bg-slate-900/40 backdrop-blur-xl shadow-2xl space-y-16 pb-16 overflow-hidden max-w-7xl mx-auto"
      >
        {/* Hero Section */}
      <section className="relative pt-16 pb-12 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        <div className="max-w-5xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold"
          >
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span>Official Event Management Portal • IST (UTC+05:30)</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl sm:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent max-w-4xl mx-auto leading-tight"
          >
            Connect, Learn, and Experience Together
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed"
          >
            Discover conferences, technical symposiums, cultural fests, and workshops
            {selectedCity ? (
              <> happening in <span className="text-indigo-300 font-semibold">{selectedCity}</span>.</>
            ) : (
              <> scheduled in Indian Standard Time (IST).</>
            )}
          </motion.p>


          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="max-w-2xl mx-auto pt-2"
          >
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events by title, keyword, or venue..."
                className="w-full pl-12 pr-10 py-4 bg-slate-900/90 border border-slate-800 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300 shadow-2xl text-base"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-white transition-colors"
                >
                  ✕
                </button>
              )}
            </div>
          </motion.div>

          {/* Category Filter Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex items-center justify-center gap-2 flex-wrap max-w-4xl mx-auto pt-2"
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-indigo-400'
                      : 'bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {cat === 'All' ? '🌟 All Events' : cat}
                </button>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Platform Stats Counter */}
      <section className="py-12 bg-slate-950/60 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
          >
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-indigo-500/30 transition-all group">
              <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 w-fit mx-auto mb-3 group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-extrabold text-white">{allEvents.length} Active</h3>
              <p className="text-xs text-slate-400 mt-1">Campus Events</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-purple-500/30 transition-all group">
              <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 w-fit mx-auto mb-3 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-extrabold text-white">5,000+</h3>
              <p className="text-xs text-slate-400 mt-1">Registered Attendees</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-emerald-500/30 transition-all group">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 w-fit mx-auto mb-3 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-extrabold text-white">IST Timezone</h3>
              <p className="text-xs text-slate-400 mt-1">Indian Standard Timings</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-slate-800/80 hover:border-amber-500/30 transition-all group">
              <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 w-fit mx-auto mb-3 group-hover:scale-110 transition-transform">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-extrabold text-white">100%</h3>
              <p className="text-xs text-slate-400 mt-1">Verified Organizations</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Event Spotlight Hero */}
      {featuredEvent && !search && selectedCategory === 'All' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-4">
              <TrendingUp className="w-4 h-4" />
              <span>Spotlight Event</span>
            </div>

            <BorderBeamPanel
              beams={2}
              thickness={2}
              radius={18}
              glow
              hoverSpeed={95}
              spring={{ stiffness: 14, damping: 15 }}
              className="p-0 border-none bg-slate-900 shadow-2xl"
            >
              <Link
                to={`/events/${featuredEvent.id}`}
                className="group relative block rounded-[18px] overflow-hidden bg-slate-900 transition-all duration-500"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px]">
                  <div className="lg:col-span-7 relative h-64 lg:h-auto overflow-hidden bg-slate-950 min-h-[250px]">
                    <img
                      src={featuredEvent.image_url || getRandomImage(featuredEvent.id)}
                      alt={featuredEvent.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000&auto=format&fit=crop';
                      }}
                    />
                  </div>

                  <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
                        <Tag className="w-3.5 h-3.5" />
                        {featuredEvent.category || 'Featured'}
                      </span>

                      <h2 className="text-2xl sm:text-3xl font-extrabold text-white group-hover:text-indigo-300 transition-colors leading-tight">
                        {featuredEvent.title}
                      </h2>

                      <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
                        {featuredEvent.description}
                      </p>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-800/80 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span>{formatISTDate(featuredEvent.event_date)}</span>
                        {featuredEvent.event_time && (
                          <>
                            <span>•</span>
                            <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <span>{formatISTTime(featuredEvent.event_time)}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span className="truncate">{featuredEvent.location}</span>
                        {featuredEvent.city && (
                          <span className="ml-1 px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[10px] font-semibold shrink-0">
                            📍 {featuredEvent.city}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-indigo-400 group-hover:translate-x-2 transition-transform">
                        Reserve Spot <ArrowRight className="w-4 h-4" />
                      </span>
                      <div className="flex items-center gap-2">
                        {/* Favourite Heart Button */}
                        <button
                          onClick={(e) => toggleFavorite(e, featuredEvent.id, featuredEvent.title)}
                          className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
                          title={favorites.includes(featuredEvent.id) ? 'Remove from Favourites' : 'Add to Favourites'}
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              favorites.includes(featuredEvent.id)
                                ? 'text-rose-500 fill-rose-500'
                                : 'text-slate-300 hover:text-rose-400'
                            }`}
                          />
                        </button>
                        <button
                          onClick={(e) => handleShare(e, featuredEvent.id, featuredEvent.title)}
                          className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          title="Share event link"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </BorderBeamPanel>
          </motion.div>
        </section>
      )}

      {/* Events Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="flex items-center justify-between mb-8">
          <ScrollReveal direction="up">
            <div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">Explore Events</h2>
              <p className="text-sm text-slate-400 mt-1">
                Showing {events.length} {events.length === 1 ? 'event' : 'events'}
                {selectedCategory !== 'All' ? ` in "${selectedCategory}"` : ''} • Timings in IST
              </p>
            </div>
          </ScrollReveal>
        </div>

        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            <p className="text-sm font-medium">Loading events list...</p>
          </div>
        ) : error ? (
          <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-center max-w-md mx-auto">
            <p>{error}</p>
            <button
              onClick={() => loadEvents(selectedCity)}
              className="mt-4 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-sm font-semibold transition-colors cursor-pointer"
            >
              Retry Loading
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="py-20 text-center space-y-4 max-w-md mx-auto bg-slate-900/40 border border-slate-800/80 rounded-3xl p-8">
            <div className="p-4 rounded-full bg-slate-800/80 text-slate-500 inline-block">
              <Calendar className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-white">No events found</h3>
            <p className="text-sm text-slate-400">
              We couldn't find any events matching your search criteria. Try adjusting your search term or category filter.
            </p>
            {(search || selectedCategory !== 'All') && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-sm font-semibold transition-colors border border-indigo-500/30 cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {events.filter((e) => !featuredEvent || e.id !== featuredEvent.id).map((event, index) => {
              const imageUrl = event.image_url || getRandomImage(event.id);
              const formattedDate = formatISTDate(event.event_date);
              const formattedTime = formatISTTime(event.event_time);
              const isFav = favorites.includes(event.id);

              return (
                <StaggerItem key={event.id}>
                  <Link
                    to={`/events/${event.id}`}
                    className="group rounded-3xl bg-slate-900/90 border border-slate-800/90 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/15 hover:border-slate-700 cursor-pointer"
                  >
                    {/* Image Container */}
                    <div className="relative h-52 w-full overflow-hidden bg-slate-950">
                      <img
                        src={imageUrl}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = getRandomImage(event.id);
                        }}
                      />

                      {/* Category Badge */}
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/60 text-indigo-300 text-xs font-semibold shadow-lg">
                          <Tag className="w-3 h-3" />
                          {event.category || 'General'}
                        </span>
                      </div>

                      {/* Top Action Buttons (Heart + Share) */}
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <button
                          onClick={(e) => toggleFavorite(e, event.id, event.title)}
                          className="p-2 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/60 transition-colors shadow-lg cursor-pointer"
                          title={isFav ? 'Remove from Favourites' : 'Add to Favourites'}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isFav ? 'text-rose-500 fill-rose-500' : 'text-slate-300 hover:text-rose-400'
                            }`}
                          />
                        </button>
                        <button
                          onClick={(e) => handleShare(e, event.id, event.title)}
                          className="p-2 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/60 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-lg cursor-pointer"
                          title="Copy event link"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                          {event.title}
                        </h3>

                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {event.description}
                        </p>
                      </div>

                      <div className="space-y-2 text-xs text-slate-300 pt-3 border-t border-slate-800/80">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                            <span>{formattedDate}</span>
                          </div>
                          {formattedTime && (
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                              <span>{formattedTime}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span className="truncate">{event.location}</span>
                          {event.city && (
                            <span className="px-1.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[10px] font-semibold">
                              {event.city}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action Footer */}
                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                          {event.price === 0 || event.price == null ? 'Free Admission' : `₹${event.price}`}
                        </span>

                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform">
                          View Event <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </section>
      </BorderBeamPanel>
    </div>
  );
}
