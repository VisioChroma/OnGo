import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// TODO: REPLACE WITH YOUR ACTUAL SUPABASE CREDENTIALS
const SUPABASE_URL = 'https://lftmpnukqavqwcgksfvy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxmdG1wbnVrcWF2cXdjZ2tzZnZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzMDcwODQsImV4cCI6MjA3ODg4MzA4NH0.99mufsx6Pf3PtxJtqkeGazj7EmWYamZw4tleKDsnWok';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});