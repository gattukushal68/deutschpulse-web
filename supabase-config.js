const SUPABASE_URL = "https://ncqarisucuvwjyardkvmi.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5jcWFyaXN1Y3V2d2p5YWRrdm1pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0OTM3MDcsImV4cCI6MjExMzA2OTcwN30.nnX6BNye25uZENIMrVX_CPN3TdAtvNfz3-wAtNJepUQ";
const KEY_STUDENTS_CACHE = "deutschpulse_candidates_v1";

window.dpSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
