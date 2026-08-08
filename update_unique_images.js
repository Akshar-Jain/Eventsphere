import { supabase } from './server/config/supabase.js';

const DISTINCT_RBU_EVENTS = [
  {
    title: 'First Convocation of RBU',
    description: 'Celebrating the academic excellence and graduation of our pioneer batch at Ramdeobaba University.',
    category: 'General',
    image_url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1000&auto=format&fit=crop',
    location: 'Main Auditorium, Ramdeobaba University, Nagpur',
    event_date: '2026-09-05',
    event_time: '10:30:00',
    capacity: 500,
    price: 0,
    organizer_id: '00000000-0000-0000-0000-000000000000',
  },
  {
    title: 'Induction 2026-27',
    description: 'Official orientation and welcome program for the incoming batch of 2026-27 students.',
    category: 'Social',
    image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1000&auto=format&fit=crop',
    location: 'Open Air Theatre, Ramdeobaba University, Nagpur',
    event_date: '2026-08-20',
    event_time: '09:00:00',
    capacity: 800,
    price: 0,
    organizer_id: '00000000-0000-0000-0000-000000000000',
  },
  {
    title: 'Pratishruti 2026',
    description: 'The flagship annual cultural extravaganza featuring music, dance, fashion, and star performances.',
    category: 'Music',
    image_url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000&auto=format&fit=crop',
    location: 'Central Ground, Ramdeobaba University, Nagpur',
    event_date: '2026-10-15',
    event_time: '17:00:00',
    capacity: 2500,
    price: 0,
    organizer_id: '00000000-0000-0000-0000-000000000000',
  },
  {
    title: 'Graduation Ceremony',
    description: 'Official degree award ceremony recognizing honors students, research scholars, and university toppers.',
    category: 'General',
    image_url: 'https://images.unsplash.com/photo-1627556592933-ffe99c1cd9eb?w=1000&auto=format&fit=crop',
    location: 'Convention Center, Ramdeobaba University, Nagpur',
    event_date: '2026-09-06',
    event_time: '11:00:00',
    capacity: 600,
    price: 0,
    organizer_id: '00000000-0000-0000-0000-000000000000',
  },
  {
    title: 'NEEV-25',
    description: 'Annual entrepreneurship summit bringing together startup founders, investors, and student innovators.',
    category: 'Business',
    image_url: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1000&auto=format&fit=crop',
    location: 'MBA Block Hall, Ramdeobaba University, Nagpur',
    event_date: '2026-11-10',
    event_time: '10:00:00',
    capacity: 400,
    price: 0,
    organizer_id: '00000000-0000-0000-0000-000000000000',
  },
  {
    title: 'UDGHOSH 7.0',
    description: 'National level technical symposium featuring hackathons, robotics, coding battles, and AI workshops.',
    category: 'Technology',
    image_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1000&auto=format&fit=crop',
    location: 'IT & CSE Complex, Ramdeobaba University, Nagpur',
    event_date: '2026-09-25',
    event_time: '09:30:00',
    capacity: 1000,
    price: 0,
    organizer_id: '00000000-0000-0000-0000-000000000000',
  },
  {
    title: 'AAGAAZ 6.0 - Annual Sports Kick-off',
    description: 'The official kick-off tournament for the university annual sports calendar, featuring cricket, football, and athletics.',
    category: 'Social',
    image_url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000&auto=format&fit=crop',
    location: 'Sports Ground, Ramdeobaba University, Nagpur',
    event_date: '2026-08-21',
    event_time: '08:30:00',
    capacity: 1200,
    price: 0,
    organizer_id: '00000000-0000-0000-0000-000000000000',
  },
];

async function updateUniqueImages() {
  console.log('Updating events with unique high-resolution Unsplash images...');
  for (const item of DISTINCT_RBU_EVENTS) {
    const { error } = await supabase
      .from('events')
      .update({
        image_url: item.image_url,
        description: item.description,
      })
      .ilike('title', `%${item.title.substring(0, 10)}%`);

    if (error) {
      console.error('Error updating event:', item.title, error.message);
    } else {
      console.log('Successfully updated image for:', item.title);
    }
  }
}

updateUniqueImages();
