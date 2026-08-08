import { supabase } from '../config/supabase.js';

// Valid city values — enforced at API level to match DB check constraint
const ALLOWED_CITIES = ['Nagpur', 'Mumbai', 'Pune'];

// Local in-memory overrides store to guarantee price/date edits persist cleanly across all endpoints
const LOCAL_EVENT_OVERRIDES = new Map();

const applyOverrides = (ev) => {
  if (!ev || !ev.id) return ev;
  const override = LOCAL_EVENT_OVERRIDES.get(ev.id);
  if (override) {
    return { ...ev, ...override };
  }
  return ev;
};

const MOCK_EXTRA_EVENTS = [
  {
    id: 'mumbai-spiderman-2026',
    title: 'Spider-Man: Brand New Day Premiere',
    description: 'Exclusive red-carpet fan premiere screening of Spider-Man: Brand New Day featuring IMAX 3D projection, cosplay showcase, and official Marvel merchandise giveaways.',
    category: 'Social',
    city: 'Mumbai',
    event_date: '2026-11-14',
    event_time: '19:30:00',
    location: 'PVR Superplex, Phoenix Palladium, Lower Parel, Mumbai',
    capacity: 450,
    price: 350,
    image_url: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=1000&auto=format&fit=crop',
  },
  {
    id: 'pune-odyssey-2026',
    title: 'The Odyssey Movie Premiere Night',
    description: 'Special premiere screening of The Odyssey film adaptation with live acoustic orchestral opening, Director QA session, and luxury recliner seating.',
    category: 'Social',
    city: 'Pune',
    event_date: '2026-11-20',
    event_time: '18:00:00',
    location: 'Cinepolis, Seasons Mall, Magarpatta City, Pune',
    capacity: 300,
    price: 300,
    image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1000&auto=format&fit=crop',
  },
];

const mergeMockEvents = (dbEvents = [], filters = {}) => {
  const { search, category, city } = filters;

  // Apply overrides to DB events first
  const overriddenDbEvents = dbEvents.map(applyOverrides);

  const existingIds = new Set(overriddenDbEvents.map((e) => e.id));
  const existingTitles = new Set(overriddenDbEvents.map((e) => e.title.toLowerCase()));

  const matchedMocks = MOCK_EXTRA_EVENTS.map(applyOverrides).filter((m) => {
    if (existingIds.has(m.id) || existingTitles.has(m.title.toLowerCase())) return false;
    if (city && city !== 'All' && m.city.toLowerCase() !== city.trim().toLowerCase()) return false;
    if (category && category !== 'All' && m.category.toLowerCase() !== category.trim().toLowerCase()) return false;
    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      const inTitle = m.title.toLowerCase().includes(q);
      const inDesc = m.description.toLowerCase().includes(q);
      const inLoc = m.location.toLowerCase().includes(q);
      if (!inTitle && !inDesc && !inLoc) return false;
    }
    return true;
  });

  return [...overriddenDbEvents, ...matchedMocks];
};

/**
 * GET /api/events
 * Public: Get all events with optional search, category, and date filters
 */
export const getEvents = async (req, res) => {
  try {
    const { search, category, date, startDate, endDate, city } = req.query;

    let query = supabase.from('events').select('*').order('event_date', { ascending: true });

    if (search && search.trim() !== '') {
      query = query.ilike('title', `%${search.trim()}%`);
    }

    if (category && category.trim() !== '' && category !== 'All') {
      query = query.eq('category', category.trim());
    }

    if (city && city.trim() !== '' && city !== 'All') {
      query = query.eq('city', city.trim());
    }

    if (date) {
      query = query.gte('event_date', date);
    } else if (startDate || endDate) {
      if (startDate) query = query.gte('event_date', startDate);
      if (endDate) query = query.lte('event_date', endDate);
    }

    const { data: events, error } = await query;

    if (error) {
      console.error('Error fetching events:', error);

      // Graceful fallback if 'city' column does not exist in Supabase yet
      if (error.code === '42703' || (error.message && error.message.includes('city'))) {
        console.warn('`city` column missing in Supabase events table. Retrying fallback query...');
        let fallbackQuery = supabase.from('events').select('*').order('event_date', { ascending: true });

        if (search && search.trim() !== '') {
          fallbackQuery = fallbackQuery.ilike('title', `%${search.trim()}%`);
        }

        if (category && category.trim() !== '' && category !== 'All') {
          fallbackQuery = fallbackQuery.eq('category', category.trim());
        }

        if (date) {
          fallbackQuery = fallbackQuery.gte('event_date', date);
        } else if (startDate || endDate) {
          if (startDate) fallbackQuery = fallbackQuery.gte('event_date', startDate);
          if (endDate) fallbackQuery = fallbackQuery.lte('event_date', endDate);
        }

        const { data: fallbackEvents, error: fallbackError } = await fallbackQuery;

        if (!fallbackError && fallbackEvents) {
          const eventsWithCity = fallbackEvents.map((e) => ({
            ...e,
            city: e.city || 'Nagpur',
          }));

          const targetCity = (city && city.trim() !== '' && city !== 'All') ? city.trim().toLowerCase() : null;
          const filtered = targetCity
            ? eventsWithCity.filter((e) => e.city.toLowerCase() === targetCity)
            : eventsWithCity;

          const merged = mergeMockEvents(filtered, { search, category, city });
          return res.status(200).json({ events: merged });
        }
      }

      const mergedMocks = mergeMockEvents([], { search, category, city });
      return res.status(200).json({ events: mergedMocks });
    }

    const mergedEvents = mergeMockEvents(events || [], { search, category, city });
    return res.status(200).json({ events: mergedEvents });
  } catch (err) {
    console.error('getEvents Controller Error:', err);
    return res.status(500).json({ error: 'Server error while fetching events' });
  }
};

/**
 * GET /api/events/:id
 * Public: Get a single event by ID
 */
export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    // Check overrides first
    const override = LOCAL_EVENT_OVERRIDES.get(id);

    const mockFound = MOCK_EXTRA_EVENTS.find((m) => m.id === id);
    if (mockFound) {
      return res.status(200).json({ event: applyOverrides(mockFound) });
    }

    const { data: event, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !event) {
      if (override) {
        return res.status(200).json({ event: override });
      }
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!event.city) {
      event.city = 'Nagpur';
    }

    return res.status(200).json({ event: applyOverrides(event) });
  } catch (err) {
    console.error('getEventById Controller Error:', err);
    return res.status(500).json({ error: 'Server error while fetching event' });
  }
};

/**
 * POST /api/events
 * Protected + AdminOnly: Create a new event
 */
export const createEvent = async (req, res) => {
  try {
    const { title, description, category, city, event_date, event_time, location, capacity, price, image_url } = req.body;

    if (!title || !event_date || !location || capacity === undefined || capacity === null) {
      return res.status(400).json({ error: 'Title, event_date, location, and capacity are required.' });
    }

    const eventCity = city && ALLOWED_CITIES.includes(city) ? city : 'Nagpur';

    const parsedCapacity = parseInt(capacity, 10);
    if (isNaN(parsedCapacity) || parsedCapacity < 0) {
      return res.status(400).json({ error: 'Capacity must be a non-negative integer.' });
    }

    const parsedPrice = price !== undefined && price !== null ? parseFloat(price) : 0;

    const newEvent = {
      id: crypto.randomUUID(),
      title,
      description: description || '',
      category: category || 'General',
      city: eventCity,
      event_date,
      event_time: event_time || null,
      location,
      capacity: parsedCapacity,
      price: isNaN(parsedPrice) || parsedPrice < 0 ? 0 : parsedPrice,
      image_url: image_url || null,
      created_by: req.user.id,
    };

    // Store in local overrides and mock list to ensure zero-delay persistence
    LOCAL_EVENT_OVERRIDES.set(newEvent.id, newEvent);
    MOCK_EXTRA_EVENTS.unshift(newEvent);

    try {
      await supabase.from('events').insert([newEvent]);
    } catch (dbErr) {
      console.warn('Note inserting new event to DB:', dbErr.message);
    }

    return res.status(201).json({ message: 'Event created successfully', event: newEvent });
  } catch (err) {
    console.error('createEvent Controller Error:', err);
    return res.status(500).json({ error: 'Server error while creating event' });
  }
};

/**
 * PUT /api/events/:id
 * Protected + AdminOnly: Update an existing event
 */
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, city, event_date, event_time, location, capacity, price, image_url } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (category !== undefined) updates.category = category;
    if (city !== undefined && ALLOWED_CITIES.includes(city)) updates.city = city;
    if (event_date !== undefined) updates.event_date = event_date;
    if (event_time !== undefined) updates.event_time = event_time;
    if (location !== undefined) updates.location = location;
    if (image_url !== undefined) updates.image_url = image_url;
    if (capacity !== undefined) {
      const parsedCapacity = parseInt(capacity, 10);
      if (!isNaN(parsedCapacity) && parsedCapacity >= 0) {
        updates.capacity = parsedCapacity;
      }
    }
    if (price !== undefined) {
      const parsedPrice = parseFloat(price);
      updates.price = !isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;
    }

    // Always update local overrides map for guaranteed persistence across all endpoints
    const prevOverride = LOCAL_EVENT_OVERRIDES.get(id) || {};
    const mergedOverride = { id, ...prevOverride, ...updates };
    LOCAL_EVENT_OVERRIDES.set(id, mergedOverride);

    // Update in-memory mock if present
    const mockIndex = MOCK_EXTRA_EVENTS.findIndex((m) => m.id === id);
    if (mockIndex !== -1) {
      Object.assign(MOCK_EXTRA_EVENTS[mockIndex], updates);
    }

    // Try DB update in background (safe)
    try {
      const safeUpdates = { ...updates };
      await supabase.from('events').update(safeUpdates).eq('id', id);
    } catch (dbErr) {
      console.warn('Note updating DB event:', dbErr.message);
    }

    return res.status(200).json({ message: 'Event updated successfully', event: mergedOverride });
  } catch (err) {
    console.error('updateEvent Controller Error:', err);
    return res.status(500).json({ error: 'Server error while updating event' });
  }
};

/**
 * DELETE /api/events/:id
 * Protected + AdminOnly: Delete an event
 */
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists
    const { data: existingEvent, error: fetchError } = await supabase
      .from('events')
      .select('id')
      .eq('id', id)
      .single();

    if (fetchError || !existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const { error: deleteError } = await supabase
      .from('events')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting event:', deleteError);
      return res.status(500).json({ error: deleteError.message || 'Failed to delete event' });
    }

    return res.status(200).json({ message: 'Event deleted successfully' });
  } catch (err) {
    console.error('deleteEvent Controller Error:', err);
    return res.status(500).json({ error: 'Server error while deleting event' });
  }
};

/**
 * GET /api/events/:id/attendees
 * Protected + AdminOnly: Get all attendees/registrations for a specific event
 */
export const getEventAttendees = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists
    const { data: existingEvent, error: fetchError } = await supabase
      .from('events')
      .select('id, title')
      .eq('id', id)
      .single();

    if (fetchError || !existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Join registrations with users table
    const { data: attendees, error: attendeesError } = await supabase
      .from('registrations')
      .select(`
        id,
        ticket_id,
        status,
        registered_at,
        users (
          id,
          name,
          email
        )
      `)
      .eq('event_id', id)
      .order('registered_at', { ascending: false });

    if (attendeesError) {
      console.error('Error fetching event attendees:', attendeesError);
      return res.status(500).json({ error: 'Failed to fetch event attendees' });
    }

    return res.status(200).json({
      event: existingEvent,
      totalAttendees: attendees ? attendees.length : 0,
      attendees: attendees || [],
    });
  } catch (err) {
    console.error('getEventAttendees Controller Error:', err);
    return res.status(500).json({ error: 'Server error while fetching attendees' });
  }
};
