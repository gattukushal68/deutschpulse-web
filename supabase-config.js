const SUPABASE_URL = "https://ncqarisucuvwjyardkvmi.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Koa-gtxJAyqZWZyXhk1npw_cmnfs8Xb";

window.dpSupabase = (window.supabase && SUPABASE_URL.startsWith("https://"))
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
