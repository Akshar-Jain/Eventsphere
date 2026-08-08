import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScrollReveal } from '../components/PageTransition';
import { fetchEventById, fetchEvents } from '../api/events';
import { registerForEvent, fetchMyRegistrations } from '../api/registrations';
import { useAuth } from '../context/AuthContext';
import { useCity } from '../context/CityContext';
import { formatISTDate, formatISTTime } from '../utils/dateUtils';
import { pushRegistrationNotification } from '../utils/notificationUtils';
import TicketView from '../components/TicketView';
import EventFeedback from '../components/EventFeedback';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Tag,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Ticket,
  Share2,
  ShieldCheck,
  Heart,
  Star,
} from 'lucide-react';

const SPORTS_IMAGE = 'https://images.unsplash.com/photo-1518605368461-1e1e38ce7058?w=1000&auto=format&fit=crop';

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1627556592933-ffe99c1cd9eb?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop',
  SPORTS_IMAGE,
];

const SPORTS_KEYWORDS = ['aagaaz', 'sport', 'cricket', 'football', 'athletics', 'fitness', 'gym', 'race'];

const getEventImage = (id, title, category) => {
  // Check if it's a sports event by title or category
  const titleLower = (title || '').toLowerCase();
  const catLower = (category || '').toLowerCase();
  const isSports = SPORTS_KEYWORDS.some((kw) => titleLower.includes(kw) || catLower.includes(kw));
  if (isSports) return SPORTS_IMAGE;

  if (!id) return FALLBACK_IMAGES[0];
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_IMAGES[Math.abs(hash) % FALLBACK_IMAGES.length];
};

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, isAuthenticated, user } = useAuth();
  const { selectedCity } = useCity();

  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [userRegistration, setUserRegistration] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [toast, setToast] = useState(null);
  const [shareToast, setShareToast] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [avgRating, setAvgRating] = useState('5.0');
  const [reviewCount, setReviewCount] = useState(0);
  const [ticketQuantity, setTicketQuantity] = useState(1);

  // Check Local Storage for Favorite Status and Reviews Summary
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('eventsphere_favorites') || '[]');
      if (Array.isArray(saved) && id) {
        setIsFavorite(saved.includes(id));
      }

      // Calculate rating summary
      const storedRev = localStorage.getItem(`eventsphere_reviews_${id}`);
      if (storedRev) {
        const revArr = JSON.parse(storedRev);
        if (Array.isArray(revArr) && revArr.length > 0) {
          const total = revArr.reduce((acc, curr) => acc + curr.rating, 0);
          setAvgRating((total / revArr.length).toFixed(1));
          setReviewCount(revArr.length);
        }
      }
    } catch (e) {}
  }, [id]);

  const toggleFavorite = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('eventsphere_favorites') || '[]');
      let updated = Array.isArray(saved) ? [...saved] : [];
      let nowFav = false;

      if (updated.includes(id)) {
        updated = updated.filter((item) => item !== id);
        setShareToast(`Removed from Favourites`);
      } else {
        updated.push(id);
        nowFav = true;
        setShareToast(`Added "${event?.title}" to your Favourites! ❤️`);
      }

      setIsFavorite(nowFav);
      localStorage.setItem('eventsphere_favorites', JSON.stringify(updated));
      setTimeout(() => setShareToast(null), 3000);
    } catch (e) {}
  };

  const handleReviewsUpdated = (updatedReviews) => {
    if (Array.isArray(updatedReviews) && updatedReviews.length > 0) {
      const total = updatedReviews.reduce((acc, curr) => acc + curr.rating, 0);
      setAvgRating((total / updatedReviews.length).toFixed(1));
      setReviewCount(updatedReviews.length);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEventById(id);
      setEvent(data.event);

      // Load related events filtered strictly by selectedCity or current event's city
      const targetCity = selectedCity || data.event?.city || 'Nagpur';
      const allData = await fetchEvents({ city: targetCity });
      let other = (allData.events || []).filter((e) => e.id !== id);

      // Fallback: If no events found for target city, try fetching without city filter
      if (other.length === 0 && data.event?.city && data.event.city !== targetCity) {
        const fallbackData = await fetchEvents({ city: data.event.city });
        other = (fallbackData.events || []).filter((e) => e.id !== id);
      }

      setRelatedEvents(other.slice(0, 3));

      // Check existing user registration
      if (token) {
        try {
          const myRegs = await fetchMyRegistrations(token);
          const found = (myRegs.registrations || []).find(
            (r) => r.event_id === id && r.status === 'registered'
          );
          setUserRegistration(found || null);
        } catch (rErr) {
          console.warn('Could not check user registration status:', rErr);
        }
      }
    } catch (err) {
      console.error('Failed to load event details:', err);
      setError(err.message || 'Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id, token, selectedCity]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: `/events/${id}`,
          message: 'Please sign in to register for this event.',
        },
      });
      return;
    }

    setIsRegistering(true);
    setToast(null);

    try {
      const res = await registerForEvent(id, token, ticketQuantity);
      setUserRegistration(res.registration);
      // Push notification to bell
      pushRegistrationNotification(user?.id, event, res.registration?.ticket_id || res.registration?.id);
      setToast({
        type: 'success',
        message: `Successfully booked ${ticketQuantity} ${ticketQuantity === 1 ? 'ticket' : 'tickets'}!`,
      });
      setShowTicketModal(true);
    } catch (err) {
      console.error('Registration failed:', err);
      setToast({ type: 'error', message: err.message || 'Failed to register for this event.' });
    } finally {
      setIsRegistering(false);
    }
  };

  const handleShare = () => {
    const eventUrl = window.location.href;
    navigator.clipboard.writeText(eventUrl);
    setShareToast('Event link copied to clipboard!');
    setTimeout(() => setShareToast(null), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <p className="text-sm font-medium">Loading event details...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-xl mx-auto my-16 px-4 text-center space-y-4">
        <div className="p-4 rounded-full bg-rose-500/10 text-rose-400 inline-block">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">Event Not Found</h2>
        <p className="text-sm text-slate-400">{error || 'The event you are looking for does not exist.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Events</span>
        </Link>
      </div>
    );
  }

  const formattedDate = formatISTDate(event.event_date);
  const formattedTime = formatISTTime(event.event_time);
  const isAlreadyRegistered = !!userRegistration;

  // Event completion check: Event date is in the past OR user checked in
  const now = new Date();
  const eventDateObj = event.event_date ? new Date(event.event_date) : null;
  const isCompleted = (eventDateObj && eventDateObj < now) || userRegistration?.status === 'checked_in';

  // Smart image resolution: hardcode correct image per event name
  const titleLower = (event.title || '').toLowerCase();
  const catLower = (event.category || '').toLowerCase();
  const isAagaaz = titleLower.includes('aagaaz');
  const isSportsEvent = ['sport', 'cricket', 'football', 'athletics', 'fitness', 'race'].some(
    (kw) => titleLower.includes(kw) || catLower.includes(kw)
  );
  const displayImage = isAagaaz
    ? 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=1200&q=80'
    : isSportsEvent
    ? SPORTS_IMAGE
    : event.image_url || getEventImage(id, event.title, event.category);

  return (
    <div className="flex-1 pb-16">
      {/* Share Toast */}
      {shareToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-indigo-600 text-white font-medium text-sm shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5" />
          <span>{shareToast}</span>
        </div>
      )}

      {/* Back button header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Events</span>
        </Link>
      </div>

      {/* Hero Banner Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl"
        >
          <div
            className="h-64 sm:h-96 w-full relative"
            style={{
              backgroundImage: `url('${displayImage}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              backgroundColor: '#0f172a',
            }}
          >

            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2 z-10">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/60 text-indigo-300 text-xs font-semibold shadow-lg">
                <Tag className="w-3.5 h-3.5" />
                {event.category || 'General'}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-500/20 backdrop-blur-md border border-purple-500/40 text-purple-300 text-xs font-bold uppercase tracking-wider shadow-lg">
                  Completed Event
                </span>
              )}
            </div>

            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2 z-10">
              <button
                onClick={toggleFavorite}
                className="p-2.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/60 transition-colors shadow-lg cursor-pointer"
                title={isFavorite ? 'Remove from Favourites' : 'Add to Favourites'}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isFavorite ? 'text-rose-500 fill-rose-500' : 'text-slate-300 hover:text-rose-400'
                  }`}
                />
              </button>
              <button
                onClick={handleShare}
                className="p-2.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700/60 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-lg cursor-pointer"
                title="Share event link"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Event Main Content Grid */}
          <ScrollReveal direction="up" delay={0.1}>
          <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Col: Event Info */}
            <div className="lg:col-span-2 space-y-8">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                    {event.title}
                  </h1>

                  {/* Top Rating Summary Badge */}
                  {reviewCount > 0 && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold">
                      <Star className="w-4 h-4 fill-amber-400" />
                      <span>{avgRating} / 5.0 ({reviewCount} {reviewCount === 1 ? 'Rating' : 'Ratings'})</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-slate-300 pt-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>{formattedDate}</span>
                  </div>
                  {formattedTime && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span>{formattedTime}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>{event.location}</span>
                  </div>
                </div>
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

              {/* About Event Description */}
              <div className="space-y-4 pt-4 border-t border-slate-800">
                <h3 className="text-xl font-bold text-white">About this Event</h3>
                <p className="text-slate-300 leading-relaxed whitespace-pre-line text-base">
                  {event.description || 'No detailed description provided for this event.'}
                </p>
              </div>

              {/* Venue & Capacity ONLY */}
              <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-4">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Venue & Capacity</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-900 text-indigo-400">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Location</p>
                      <p className="text-sm font-semibold text-white">{event.location}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-900 text-purple-400">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Total Capacity</p>
                      <p className="text-sm font-semibold text-white">{event.capacity} Seats Available</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rate & Review Component ONLY for COMPLETED EVENTS */}
              {isCompleted && (
                <EventFeedback
                  eventId={id}
                  eventTitle={event.title}
                  onReviewsUpdated={handleReviewsUpdated}
                />
              )}
            </div>

            {/* Right Col: Registration Action Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-6 shadow-xl">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Admission</span>
                  <div className="text-3xl font-extrabold text-white">
                    {event.price && Number(event.price) > 0 ? `₹${event.price}` : 'Free'}
                  </div>
                  <p className="text-xs text-slate-400">Instant digital pass ticket issued upon booking</p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-800">
                  {isAlreadyRegistered ? (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>You are Registered!</span>
                      </div>
                      <button
                        onClick={() => setShowTicketModal(true)}
                        className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                      >
                        <Ticket className="w-4 h-4 text-indigo-400" />
                        <span>View Ticket Pass</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Ticket Quantity Selector */}
                      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white">Select Tickets</span>
                          <span className="text-[11px] font-bold text-indigo-300 font-mono">
                            {event.price && Number(event.price) > 0
                              ? `Total: ₹${Number(event.price) * ticketQuantity}`
                              : 'Free Entry'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-3 pt-1">
                          <span className="text-xs text-slate-400">Quantity</span>
                          <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                            <button
                              type="button"
                              onClick={() => setTicketQuantity((q) => Math.max(1, q - 1))}
                              disabled={ticketQuantity <= 1}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-sm font-bold text-white font-mono">
                              {ticketQuantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => setTicketQuantity((q) => Math.min(event.capacity || 10, q + 1))}
                              disabled={ticketQuantity >= (event.capacity || 10)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleRegister}
                        disabled={isRegistering}
                        className="w-full flex items-center justify-center gap-2 py-4 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer disabled:opacity-50"
                      >
                        {isRegistering ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <Ticket className="w-5 h-5" />
                            <span>
                              {isAuthenticated
                                ? `Book ${ticketQuantity} ${ticketQuantity === 1 ? 'Ticket' : 'Tickets'}`
                                : 'Sign in to Book Tickets'}
                            </span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={toggleFavorite}
                        className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          isFavorite
                            ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>{isFavorite ? 'Saved in Favourites' : 'Add to Favourite Events'}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-2 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Verified EventSphere Host</span>
                </div>
              </div>
            </div>
          </div>
          </ScrollReveal>
        </motion.div>

        {/* Related Events Section */}
        {relatedEvents.length > 0 && (
          <ScrollReveal direction="up" delay={0.15}>
          <div className="mt-16 space-y-6">
            <h3 className="text-2xl font-bold text-white">
              More Events in {selectedCity || event.city || 'your city'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedEvents.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/events/${rel.id}`}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition-all hover:-translate-y-1 group"
                >
                  <h4 className="font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {rel.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    {formatISTDate(rel.event_date)} • {formatISTTime(rel.event_time)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
          </ScrollReveal>
        )}
      </div>

      {/* Ticket Modal */}
      {showTicketModal && userRegistration && (
        <TicketView
          registration={userRegistration}
          userName={user?.name}
          onClose={() => setShowTicketModal(false)}
        />
      )}
    </div>
  );
}
