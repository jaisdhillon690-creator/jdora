// Supabase-ready data layer.
// v1 runs on browser localStorage, so JDORA works today with no keys.
// When NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY are set
// (in Vercel > Settings > Environment Variables), the same tables live in
// Supabase Postgres — see supabase/schema.sql. The db functions below are
// the single place to swap the storage backend; pages never touch
// localStorage directly.
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

export function getSupabase() {
  if (!supabaseConfigured) return null;
  return createClient(url, anonKey);
}

// Local-storage store (v1). Shape mirrors the Supabase tables in schema.sql.
const KEY = 'jdora-data-v1';

export function emptyData() {
  return { stores: [], collections: [], products: [], orders: [], cart: [], saved: [], follows: [] };
}

export function loadData() {
  if (typeof window === 'undefined') return emptyData();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyData();
    const d = JSON.parse(raw);
    return { ...emptyData(), ...d };
  } catch {
    return emptyData();
  }
}

export function saveData(data) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(KEY, JSON.stringify(data));
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function money(cents) {
  return 'C$' + (cents / 100).toFixed(2);
}
