/**
 * Events API Client (Public & Admin)
 */

const apiRequest = async (endpoint, method = 'GET', body = null, token = null) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  const response = await fetch(`/api${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Failed to execute request.');
  }

  return data;
};

/**
 * Fetch events list with optional search, category, and date query parameters
 */
export const fetchEvents = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.search) query.append('search', params.search);
  if (params.category && params.category !== 'All') query.append('category', params.category);
  if (params.city && params.city !== 'All') query.append('city', params.city);
  if (params.date) query.append('date', params.date);

  const queryString = query.toString() ? `?${query.toString()}` : '';
  return await apiRequest(`/events${queryString}`);
};

/**
 * Fetch single event details by ID
 */
export const fetchEventById = async (id) => {
  return await apiRequest(`/events/${id}`);
};

/**
 * Admin: Create a new event
 */
export const createEvent = async (eventData, token) => {
  return await apiRequest('/events', 'POST', eventData, token);
};

/**
 * Admin: Update an existing event
 */
export const updateEvent = async (id, eventData, token) => {
  return await apiRequest(`/events/${id}`, 'PUT', eventData, token);
};

/**
 * Admin: Delete an event
 */
export const deleteEvent = async (id, token) => {
  return await apiRequest(`/events/${id}`, 'DELETE', null, token);
};

/**
 * Admin: Fetch attendee registrations for a specific event
 */
export const fetchEventAttendees = async (id, token) => {
  return await apiRequest(`/events/${id}/attendees`, 'GET', null, token);
};
