import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ChevronDown, Check } from 'lucide-react';
import { useCity, ALLOWED_CITIES } from '../context/CityContext';

const CITY_COLOR = {
  Nagpur: { dot: 'bg-orange-400', text: 'text-orange-300', border: 'border-orange-500/30' },
  Mumbai: { dot: 'bg-blue-400',   text: 'text-blue-300',   border: 'border-blue-500/30'   },
  Pune:   { dot: 'bg-purple-400', text: 'text-purple-300', border: 'border-purple-500/30' },
};

export default function CitySwitcher() {
  const { selectedCity, setCity } = useCity();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!selectedCity) return null; // Hidden until city is chosen

  const colors = CITY_COLOR[selectedCity] ?? CITY_COLOR.Nagpur;

  return (
    <div ref={ref} className="relative">
      {/* Trigger button */}
      <button
        id="city-switcher-btn"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border bg-slate-900 hover:bg-slate-800 transition-all duration-200 ${colors.border} cursor-pointer`}
        title="Switch city"
      >
        <MapPin className={`w-3.5 h-3.5 ${colors.text}`} strokeWidth={2} />
        <span className={`text-xs font-semibold ${colors.text}`}>{selectedCity}</span>
        <ChevronDown
          className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="city-dropdown"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="absolute right-0 top-full mt-2 w-44 bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden z-50"
          >
            <div className="p-1.5">
              <p className="px-3 pt-1.5 pb-1 text-[10px] font-bold tracking-widest uppercase text-slate-500">
                Switch City
              </p>
              {ALLOWED_CITIES.map((city) => {
                const c = CITY_COLOR[city];
                const active = selectedCity === city;
                return (
                  <button
                    key={city}
                    onClick={() => { setCity(city); setOpen(false); }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${c.dot}`} />
                    <span className="flex-1 text-left font-medium">{city}</span>
                    {active && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
