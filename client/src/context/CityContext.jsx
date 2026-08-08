import React, { createContext, useContext, useState, useCallback } from 'react';

const STORAGE_KEY = 'eventsphere_selected_city';
export const ALLOWED_CITIES = ['Nagpur', 'Mumbai', 'Pune'];

const CityContext = createContext(null);

export function CityProvider({ children }) {
  // null → no city chosen yet (will trigger the modal)
  const [selectedCity, setSelectedCityState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return ALLOWED_CITIES.includes(stored) ? stored : null;
  });

  const setCity = useCallback((city) => {
    localStorage.setItem(STORAGE_KEY, city);
    setSelectedCityState(city);
  }, []);

  const clearCity = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSelectedCityState(null);
  }, []);

  return (
    <CityContext.Provider value={{ selectedCity, setCity, clearCity }}>
      {children}
    </CityContext.Provider>
  );
}

export function useCity() {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error('useCity must be used within CityProvider');
  return ctx;
}
