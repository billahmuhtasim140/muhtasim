/* ==========================================================================
   MUHTASIM — Supabase client
   ========================================================================== */
const SUPABASE_URL = 'https://ysavomrxhevotgpnzgbu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlzYXZvbXJ4aGV2b3RncG56Z2J1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgwODA5MjEsImV4cCI6MjEwMzY1NjkyMX0.zgPadbEmW6-1e4-q0wu7514Zo9XpyHx2EEjvolI6k9I';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* ---------- admin auth helpers ---------- */
async function adminSignIn(email, password){
  return sb.auth.signInWithPassword({ email, password });
}
async function adminSignOut(){
  return sb.auth.signOut();
}
async function getAdminSession(){
  const { data } = await sb.auth.getSession();
  return data.session;
}
