import { supabase } from './server/config/supabase.js';

async function updateAagaaz() {
  const sportsImage = 'https://images.unsplash.com/photo-1518605368461-1e1e38ce7058?w=1000&auto=format&fit=crop';
  
  const { error } = await supabase
    .from('events')
    .update({ image_url: sportsImage })
    .ilike('title', '%AAGAAZ%');

  if (error) {
    console.error('Error updating AAGAAZ:', error.message);
  } else {
    console.log('Successfully updated AAGAAZ to sports image!');
  }
}

updateAagaaz();
