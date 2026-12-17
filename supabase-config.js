const SUPABASE_URL = "https://ncqarisucuvwjyadkvmi.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Koa-gtxJAyqZWZyXhk1npw_cmnfs8Xb";

window.dpSupabase = (window.supabase && SUPABASE_URL.indexOf("https://") === 0)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
