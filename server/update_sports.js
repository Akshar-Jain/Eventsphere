import { supabase } from './config/supabase.js';

async function updateAagaaz() {
  // High-quality athletics/sports track image
  const sportsImage = 'https://images.unsplash.com/photo-1518605368461-1e1e38ce7058?w=1200&auto=format&fit=crop&q=80';
  
  const { data, error } = await supabase
    .from('events')
    .update({ image_url: sportsImage })
    .ilike('title', '%AAGAAZ%')
    .select('id, title, image_url');

  if (error) {
    console.error('Error updating AAGAAZ:', error.message);
  } else {
    console.log('Successfully updated:', data);
  }
}

updateAagaaz();
