/*
 * Supabase settings. Leave both empty to run the portal in demo mode (no server).
 * Use the publishable key (or the legacy anon key). NEVER put a secret / service_role key here.
 */
const SUPABASE_URL = '';
const SUPABASE_KEY = '';

const ONLINE = Boolean(SUPABASE_URL && SUPABASE_KEY) && !SUPABASE_KEY.startsWith('sb_secret_');
