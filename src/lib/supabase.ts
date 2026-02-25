import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const url = (import.meta.env.PUBLIC_SUPABASE_URL as string) || 'https://placeholder.supabase.co';
const anonKey = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string) || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder';

if (!import.meta.env.PUBLIC_SUPABASE_URL || !import.meta.env.PUBLIC_SUPABASE_ANON_KEY) {
  console.warn('Supabase: faltan PUBLIC_SUPABASE_URL o PUBLIC_SUPABASE_ANON_KEY. Usa .env y configura las variables.');
}

export const supabase = createClient<Database>(url, anonKey);
