// Notification utility — shared across components
// Stores notifications in localStorage keyed by userId

const STORAGE_KEY = (userId) => `eventsphere_notifications_${userId}`;

export const getNotifications = (userId) => {
  if (!userId) return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY(userId)) || '[]');
  } catch {
    return [];
  }
};

export const saveNotifications = (userId, notifications) => {
  if (!userId) return;
  localStorage.setItem(STORAGE_KEY(userId), JSON.stringify(notifications));
};

export const addNotification = (userId, notification) => {
  if (!userId) return;
  const existing = getNotifications(userId);
  // Prevent duplicates by id
  const filtered = existing.filter((n) => n.id !== notification.id);
  const updated = [notification, ...filtered].slice(0, 50); // keep last 50
  saveNotifications(userId, updated);
};

export const markAllRead = (userId) => {
  const existing = getNotifications(userId);
  const updated = existing.map((n) => ({ ...n, unread: false }));
  saveNotifications(userId, updated);
  return updated;
};

export const clearNotification = (userId, notifId) => {
  const existing = getNotifications(userId);
  const updated = existing.filter((n) => n.id !== notifId);
  saveNotifications(userId, updated);
  return updated;
};

// Called when user successfully registers for an event
export const pushRegistrationNotification = (userId, event, ticketId) => {
  if (!userId || !event) return;

  addNotification(userId, {
    id: `reg-${event.id}-${userId}`,
    type: 'ticket',
    title: '🎟️ Registration Confirmed!',
    message: `You are registered for "${event.title}". Your pass code is ${ticketId}.`,
    time: new Date().toISOString(),
    unread: true,
  });
};

// Generate upcoming event reminders dynamically from registrations
export const buildUpcomingReminders = (registrations, userId) => {
  const reminders = [];
  const now = new Date();

  (registrations || []).forEach((reg) => {
    const ev = reg.events || {};
    if (!ev.event_date || reg.status === 'cancelled') return;

    const eventDate = new Date(ev.event_date);
    const diffMs = eventDate - now;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    let urgency = null;
    let label = '';

    if (diffDays < 0) return; // past event, skip
    if (diffDays === 0) { urgency = 'today'; label = '⚡ Today!'; }
    else if (diffDays === 1) { urgency = 'tomorrow'; label = '🌅 Tomorrow'; }
    else if (diffDays <= 3) { urgency = 'soon'; label = `⏰ In ${diffDays} days`; }
    else if (diffDays <= 7) { urgency = 'week'; label = `📅 In ${diffDays} days`; }

    if (urgency) {
      reminders.push({
        id: `remind-${reg.id}-${diffDays}`,
        type: 'reminder',
        title: `Event ${urgency === 'today' ? 'is Today!' : urgency === 'tomorrow' ? 'is Tomorrow!' : 'Coming Soon!'}`,
        message: `"${ev.title}" is happening ${urgency === 'today' ? 'TODAY' : urgency === 'tomorrow' ? 'tomorrow' : `in ${diffDays} days`}. Don't forget your pass!`,
        time: new Date().toISOString(),
        timeLabel: label,
        unread: true,
        urgency,
      });
    }
  });

  return reminders;
};
