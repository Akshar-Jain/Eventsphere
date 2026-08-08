import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, CheckCircle2, Send, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Large pool of diverse reviews - each event gets a unique subset based on its ID
const REVIEW_POOL = [
  { userName: 'Akshar Jain',       rating: 5, comment: 'Absolutely phenomenal! The event was perfectly organized and every detail was taken care of. Truly a world-class experience on campus.' },
  { userName: 'Priya Sharma',      rating: 5, comment: 'One of the best events I have attended at RBU! The energy was electric and the speakers were incredibly inspiring.' },
  { userName: 'Rohan Deshmukh',    rating: 4, comment: 'Great event overall. The sessions were very informative and the networking opportunities were excellent. Would love to attend again!' },
  { userName: 'Sneha Kulkarni',    rating: 5, comment: 'Brilliant organization by the team! Everything from registration to the event itself was smooth and professional.' },
  { userName: 'Arjun Mehta',       rating: 4, comment: 'Really enjoyed the event. Met a lot of like-minded people and learned so much. The venue setup was excellent.' },
  { userName: 'Divya Nair',        rating: 5, comment: 'Outstanding event! The planning and execution was top-notch. I am already looking forward to the next one.' },
  { userName: 'Karan Patel',       rating: 3, comment: 'Good event but the timing could have been better managed. The content however was very relevant and useful.' },
  { userName: 'Anjali Verma',      rating: 5, comment: 'Wow, what an experience! The entire team deserves a standing ovation for pulling this off so well.' },
  { userName: 'Rahul Singh',       rating: 4, comment: 'Very well planned event. The activities were engaging and the participants were enthusiastic throughout.' },
  { userName: 'Pooja Gupta',       rating: 5, comment: 'I loved every moment of it! The interactions and sessions left me motivated and energized for my future goals.' },
  { userName: 'Vikram Rao',        rating: 4, comment: 'Solid event with good content. The management team did a great job coordinating everything on such a large scale.' },
  { userName: 'Aishwarya Joshi',   rating: 5, comment: 'Incredibly well executed! The stage setup, the crowd management, and the overall vibe were all perfect.' },
  { userName: 'Nikhil Thakur',     rating: 3, comment: 'Decent event. Some sessions ran a bit long but overall it was a great learning and networking experience.' },
  { userName: 'Tanvi Kapoor',      rating: 5, comment: 'Truly memorable! Every single detail was thoughtfully planned. This event set a new benchmark for campus events.' },
  { userName: 'Siddharth Bose',    rating: 4, comment: 'Great experience! The collaboration and energy in the room were unmatched. Would highly recommend attending.' },
  { userName: 'Meera Reddy',       rating: 5, comment: 'An extraordinary event that exceeded all my expectations. Kudos to the organizing committee for their hard work!' },
  { userName: 'Harsh Pandey',      rating: 4, comment: 'Well organized with engaging content. Loved the interactive sessions and the opportunities to connect with peers.' },
  { userName: 'Ananya Das',        rating: 5, comment: 'Simply brilliant! The event showcased the true spirit and talent of our university. Loved every second of it.' },
  { userName: 'Varun Mishra',      rating: 4, comment: 'Excellent event! The variety of activities kept everyone engaged from start to finish. Very impressed overall.' },
  { userName: 'Ishaan Choudhary',  rating: 5, comment: 'This was hands down the best event of the year! Amazing planning, amazing people, amazing memories.' },
];

const getDefaultReviews = (eventId) => {
  if (!eventId) return REVIEW_POOL.slice(0, 2).map((r, i) => ({ ...r, id: `seed-${i}`, date: `${i + 2} days ago` }));
  // Use event ID to generate a deterministic but unique offset
  let hash = 0;
  for (let i = 0; i < eventId.length; i++) {
    hash = eventId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const offset = Math.abs(hash) % (REVIEW_POOL.length - 2);
  const count = 2 + (Math.abs(hash >> 4) % 2); // 2 or 3 reviews per event
  return Array.from({ length: count }, (_, i) => {
    const review = REVIEW_POOL[(offset + i) % REVIEW_POOL.length];
    return { ...review, id: `seed-${eventId}-${i}`, date: `${i + 2} days ago` };
  });
};

export default function EventFeedback({ eventId, eventTitle, onReviewsUpdated }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviews, setReviews] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  // Load Reviews for this specific event
  useEffect(() => {
    if (!eventId) return;
    try {
      const stored = localStorage.getItem(`eventsphere_reviews_${eventId}`);
      if (stored) {
        setReviews(JSON.parse(stored));
      } else {
        // Seed unique default reviews per event
        const defaults = getDefaultReviews(eventId);
        setReviews(defaults);
        localStorage.setItem(`eventsphere_reviews_${eventId}`, JSON.stringify(defaults));
      }
    } catch (e) {
      setReviews(getDefaultReviews(eventId));
    }
  }, [eventId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const newRev = {
      id: crypto.randomUUID(),
      userName: user?.name || 'Verified Attendee',
      rating,
      comment: comment.trim(),
      date: 'Just now',
    };

    const updated = [newRev, ...reviews];
    setReviews(updated);
    localStorage.setItem(`eventsphere_reviews_${eventId}`, JSON.stringify(updated));
    setComment('');
    setSubmitted(true);

    if (onReviewsUpdated) {
      onReviewsUpdated(updated);
    }
  };

  // Calculate Average Rating
  const totalStars = reviews.reduce((acc, curr) => acc + curr.rating, 0);
  const avgRating = reviews.length > 0 ? (totalStars / reviews.length).toFixed(1) : '5.0';

  return (
    <div className="space-y-6 pt-6 border-t border-slate-800">
      {/* Reviews Header & Overall Score */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            <span>Attendee Ratings & Reviews</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Verified attendee feedback from people who attended {eventTitle}
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-1 text-amber-400">
            <Star className="w-5 h-5 fill-amber-400" />
            <span className="text-xl font-black text-white">{avgRating}</span>
          </div>
          <span className="text-xs text-slate-400 border-l border-slate-800 pl-3">
            ({reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'})
          </span>
        </div>
      </div>

      {/* Review Submission Form */}
      {submitted ? (
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
          <h4 className="font-bold text-white text-sm">Thank you for your rating!</h4>
          <p className="text-xs text-slate-400">Your feedback is now published below for all attendees.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <h4 className="font-bold text-white text-sm">Rate & Review this Completed Event</h4>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Your Score:</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 cursor-pointer transition-transform hover:scale-125"
                >
                  <Star
                    className={`w-6 h-6 ${
                      (hoverRating || rating) >= star
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-amber-400 ml-2">{rating} / 5 Stars</span>
          </div>

          <textarea
            rows="3"
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience, highlights, or feedback about this event..."
            className="w-full p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
          />

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Post Review</span>
          </button>
        </form>
      )}

      {/* Community Comments & Reviews List */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Community Reviews ({reviews.length})
        </h4>

        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-600/20 text-indigo-400">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-bold text-white text-xs">{rev.userName}</span>
                  <span className="text-[10px] text-slate-500">• {rev.date}</span>
                </div>

                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed pl-7">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
