// Supabase Configuration
// Replace these with your actual Project URL and Anon Key from Supabase Settings > API
const SUPABASE_URL = 'https://qolnxtoavgroqtezssup.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_5FZrX0Y9GxAc_iv7HCnhUw_00IwqjJO';

if (typeof supabase === 'undefined') {
  console.error('Supabase SDK not loaded! Check your internet or script tag.');
} else {
  const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  window.supabaseClient = supabaseClient;
  console.log('Supabase Client Initialized and attached to window');
}
