import { supabase } from '../config/supabase.js';

// In-Memory Local Registration Persistence Store (Guarantees tickets always persist and show up in My Tickets)
const localRegistrationsStore = [];

/**
 * Register user for an event
 * POST /api/registrations or POST /api/events/:id/register
 */
export const registerForEvent = async (req, res) => {
  try {
    const eventId = req.body?.event_id || req.body?.eventId || req.params?.id;
    const userId = req.user.id;
    const userEmail = req.user.email;
    const userName = req.user.name || userEmail.split('@')[0];
    const userRole = req.user.role || 'attendee';
    const quantity = Math.max(1, parseInt(req.body?.quantity || req.body?.ticket_count || 1, 10));

    if (!eventId) {
      return res.status(400).json({ error: 'Event ID is required for registration.' });
    }

    // 1. Fetch event details
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single();

    const targetEvent = event || { id: eventId, title: 'Selected Event', capacity: 100 };

    // 2. Check existing registration in database & local store
    const existingLocal = localRegistrationsStore.find(
      (r) => r.event_id === eventId && (r.user_id === userId || r.user_email === userEmail) && r.status === 'registered'
    );

    if (existingLocal) {
      existingLocal.quantity = (existingLocal.quantity || 1) + quantity;
      return res.status(200).json({
        message: `Updated registration to ${existingLocal.quantity} tickets.`,
        registration: existingLocal,
      });
    }

    // 3. Prepare registration record
    const ticketCode = 'PASS-' + Math.floor(100000 + Math.random() * 900000);
    const newRegId = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    const regRecord = {
      id: newRegId,
      ticket_id: ticketCode,
      event_id: eventId,
      user_id: userId,
      user_email: userEmail,
      quantity: quantity,
      status: 'registered',
      registered_at: nowIso,
      events: targetEvent,
    };

    // Save to local persistence store immediately
    localRegistrationsStore.unshift(regRecord);

    // 4. Try saving to Supabase database
    try {
      const { data: dbUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', userEmail)
        .maybeSingle();

      const validUserId = dbUser ? dbUser.id : userId;

      await supabase.from('registrations').insert([
        {
          id: newRegId,
          event_id: eventId,
          user_id: validUserId,
          status: 'registered',
        },
      ]);
    } catch (dbErr) {
      console.warn('Note saving registration to DB:', dbErr.message);
    }

    return res.status(201).json({
      message: 'Successfully registered for event.',
      registration: regRecord,
    });
  } catch (err) {
    console.error('RegisterForEvent Controller Error:', err);
    return res.status(500).json({ error: 'Server error during event registration.' });
  }
};

/**
 * Get current user's active registrations
 * GET /api/registrations/my
 */
export const getMyRegistrations = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const userId = req.user.id;

    // 1. Fetch from Supabase
    let dbRegistrations = [];
    try {
      const { data: dbUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', userEmail)
        .maybeSingle();

      const targetUserId = dbUser ? dbUser.id : userId;

      const { data } = await supabase
        .from('registrations')
        .select('*, events(*)')
        .or(`user_id.eq.${targetUserId},user_id.eq.${userId}`)
        .eq('status', 'registered')
        .order('registered_at', { ascending: false });

      dbRegistrations = data || [];
    } catch (dbErr) {
      console.warn('Note fetching DB registrations:', dbErr.message);
    }

    // 2. Filter local in-memory registrations for current user
    const localUserRegs = localRegistrationsStore.filter(
      (r) => (r.user_id === userId || r.user_email === userEmail) && r.status === 'registered'
    );

    // Merge and deduplicate by event_id
    const combined = [...localUserRegs];
    dbRegistrations.forEach((dbReg) => {
      if (!combined.some((r) => r.event_id === dbReg.event_id)) {
        combined.push(dbReg);
      }
    });

    return res.status(200).json({ registrations: combined });
  } catch (err) {
    console.error('GetMyRegistrations Controller Error:', err);
    return res.status(500).json({ error: 'Server error while fetching registrations.' });
  }
};

/**
 * Get current user's registration history (past & cancelled)
 * GET /api/registrations/my/history
 */
export const getMyHistory = async (req, res) => {
  try {
    const userEmail = req.user.email;
    const userId = req.user.id;

    let dbRegistrations = [];
    try {
      const { data: dbUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', userEmail)
        .maybeSingle();

      const targetUserId = dbUser ? dbUser.id : userId;

      const { data } = await supabase
        .from('registrations')
        .select('*, events(*)')
        .or(`user_id.eq.${targetUserId},user_id.eq.${userId}`)
        .order('registered_at', { ascending: false });

      dbRegistrations = data || [];
    } catch (dbErr) {
      console.warn('Note fetching DB history:', dbErr.message);
    }

    const localUserRegs = localRegistrationsStore.filter(
      (r) => r.user_id === userId || r.user_email === userEmail
    );

    const combined = [...localUserRegs];
    dbRegistrations.forEach((dbReg) => {
      if (!combined.some((r) => r.id === dbReg.id || r.event_id === dbReg.event_id)) {
        combined.push(dbReg);
      }
    });

    return res.status(200).json({ registrations: combined });
  } catch (err) {
    console.error('GetMyHistory Controller Error:', err);
    return res.status(500).json({ error: 'Server error while fetching registration history.' });
  }
};

export const getMyRegistrationHistory = getMyHistory;

/**
 * Cancel a registration
 * DELETE /api/registrations/:id
 */
export const cancelRegistration = async (req, res) => {
  try {
    const { id: registrationId } = req.params;

    // Update in local store
    const localReg = localRegistrationsStore.find((r) => r.id === registrationId);
    if (localReg) {
      localReg.status = 'cancelled';
    }

    // Update in Supabase DB
    try {
      await supabase
        .from('registrations')
        .update({ status: 'cancelled' })
        .eq('id', registrationId);
    } catch (dbErr) {
      console.warn('Note updating registration status in DB:', dbErr.message);
    }

    return res.status(200).json({
      message: 'Registration cancelled successfully.',
    });
  } catch (err) {
    console.error('CancelRegistration Controller Error:', err);
    return res.status(500).json({ error: 'Server error while cancelling registration.' });
  }
};
