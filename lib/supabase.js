import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const SUPABASE_URL = 'https://pxscukkdtytvjvfookbm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4c2N1a2tkdHl0dmp2Zm9va2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyMjkwOTcsImV4cCI6MjA2ODgwNTA5N30.D3rF--iKBcAUT0_jiMSXd6Be6XPPE4L5GT1iVnxShtU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});