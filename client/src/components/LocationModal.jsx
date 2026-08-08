import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Sparkles } from 'lucide-react';
import { useCity, ALLOWED_CITIES } from '../context/CityContext';

// City metadata for styled cards
const CITY_META = {
  Nagpur: {
    gradient: 'from-orange-500/20 via-amber-500/10 to-transparent',
    border: 'border-orange-500/30 hover:border-orange-400/60',
    ring: 'ring-orange-400/40',
    glow: 'shadow-orange-500/20',
    dot: 'bg-orange-400',
  },
  Mumbai: {
    gradient: 'from-blue-500/20 via-cyan-500/10 to-transparent',
    border: 'border-blue-500/30 hover:border-blue-400/60',
    ring: 'ring-blue-400/40',
    glow: 'shadow-blue-500/20',
    dot: 'bg-blue-400',
  },
  Pune: {
    gradient: 'from-purple-500/20 via-violet-500/10 to-transparent',
    border: 'border-purple-500/30 hover:border-purple-400/60',
    ring: 'ring-purple-400/40',
    glow: 'shadow-purple-500/20',
    dot: 'bg-purple-400',
  },
};

export default function LocationModal() {
  const { selectedCity, setCity } = useCity();
  const show = !selectedCity;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="location-modal-backdrop"
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Blurred backdrop */}
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" />

          {/* Modal card */}
          <motion.div
            key="location-modal-card"
            className="relative z-10 w-full max-w-md"
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28, delay: 0.05 }}
          >
            <div className="bg-slate-900 border border-slate-700/60 rounded-3xl shadow-2xl overflow-hidden">

              {/* Header gradient strip */}
              <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

              <div className="p-8">
                {/* Icon + title */}
                <div className="flex flex-col items-center text-center mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/10">
                    <MapPin className="w-8 h-8 text-indigo-400" strokeWidth={1.8} />
                  </div>

                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-semibold tracking-widest text-indigo-400 uppercase">
                      Location
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold text-white mb-1.5">Choose your city</h2>
                  <p className="text-sm text-slate-400">
                    See events happening near you — personalised just for your city.
                  </p>
                </div>

                {/* City cards */}
                <div className="flex flex-col gap-3">
                  {ALLOWED_CITIES.map((city) => {
                    const meta = CITY_META[city];
                    return (
                      <motion.button
                        key={city}
                        onClick={() => setCity(city)}
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        className={`w-full flex items-center gap-4 py-3.5 px-4 rounded-2xl border bg-gradient-to-r ${meta.gradient} ${meta.border} transition-all duration-200 shadow-lg ${meta.glow} group text-left cursor-pointer`}
                      >
                        {/* Left dot indicator */}
                        <div className={`w-2.5 h-2.5 rounded-full ${meta.dot} shrink-0`} />

                        {/* Text */}
                        <div className="flex-1 min-w-0">
                          <span className="text-base font-bold text-white">{city}</span>
                        </div>

                        {/* MapPin icon */}
                        <MapPin
                          className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors shrink-0"
                          strokeWidth={1.5}
                        />
                      </motion.button>
                    );
                  })}
                </div>

                <p className="mt-6 text-center text-[11px] text-slate-600">
                  You can change your city anytime from the top navigation bar.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
