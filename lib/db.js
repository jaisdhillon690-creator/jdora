// JDORA data layer.
//
// When NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY are set
// (Vercel > Settings > Environment Variables), stores, collections,
// published products, orders, bag, saved items and follows live in
// Supabase Postgres (see supabase/migration-v1.sql) and sellers sign in
// with Supabase Auth (email + password).
//
// When the env vars are absent, JDORA falls back to browser localStorage
// with exactly the same data shapes, so local build/preview still works
// with no keys. No key is ever hardcoded here.
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anonKey);

let client = null;
export function getSupabase() {
  if (!supabaseConfigured) return null;
  if (!client) {
    try {
      client = createClient(url, anonKey);
    } catch {
      return null;
    }
  }
  return client;
}

// ---------------------------------------------------------------------------
// Local-storage fallback (same shapes as the Supabase tables).
// cart:    [{ id, product_id, quantity }]
// saved:   [product_id, ...]
// follows: [store_id, ...]
// ---------------------------------------------------------------------------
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
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage full/blocked: the in-memory state still works for this visit.
  }
}

// Persist only the shopper lists locally (anonymous bag/saved/follows while
// Supabase is configured) without overwriting any local stores/products.
export function saveLocalShopperLists({ cart, saved, follows }) {
  const local = loadData();
  saveData({ ...local, cart, saved, follows });
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function money(cents) {
  return 'C$' + ((cents || 0) / 100).toFixed(2);
}

// ---------------------------------------------------------------------------
// Auth (Supabase Auth, email + password)
// ---------------------------------------------------------------------------
export async function getCurrentUser() {
  const sb = getSupabase();
  if (!sb) return null;
  try {
    const { data } = await sb.auth.getSession();
    return data?.session?.user || null;
  } catch {
    return null;
  }
}

export function onAuthChange(callback) {
  const sb = getSupabase();
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_event, session) => {
    callback(session?.user || null);
  });
  return () => data?.subscription?.unsubscribe();
}

export async function signIn(email, password) {
  const sb = getSupabase();
  if (!sb) throw new Error('Sign-in is not configured yet.');
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signUp(email, password) {
  const sb = getSupabase();
  if (!sb) throw new Error('Sign-in is not configured yet.');
  const redirectTo =
    typeof window !== 'undefined' ? `${window.location.origin}/studio` : undefined;
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
  });
  if (error) throw error;
  // data.session is null when the project requires email confirmation.
  return { user: data.user, needsEmailConfirmation: !data.session };
}

export async function signOut() {
  const sb = getSupabase();
  if (!sb) return;
  await sb.auth.signOut();
}

// ---------------------------------------------------------------------------
// Remote reads. Each returns rows already in the UI's local shapes
// (price_cents stays price_cents, etc.) and throws on error so callers
// can fall back gracefully instead of crashing.
// ---------------------------------------------------------------------------
function must(result) {
  if (result.error) throw result.error;
  return result.data || [];
}

export async function fetchPublicData() {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const [stores, collections, products] = await Promise.all([
    sb.from('stores').select('*').order('created_at', { ascending: true }),
    sb.from('collections').select('*').order('position', { ascending: true }),
    sb.from('products').select('*').eq('status', 'published').order('created_at', { ascending: false }),
  ]);
  return { stores: must(stores), collections: must(collections), products: must(products) };
}

export async function fetchStudioData(userId) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const stores = must(
    await sb.from('stores').select('*').eq('owner_id', userId).order('created_at', { ascending: true })
  );
  const storeIds = stores.map((s) => s.id);
  if (!storeIds.length) return { stores, collections: [], products: [], orders: [] };
  const [collections, products, orders] = await Promise.all([
    sb.from('collections').select('*').in('store_id', storeIds).order('position', { ascending: true }),
    sb.from('products').select('*').in('store_id', storeIds).order('created_at', { ascending: false }),
    sb.from('orders').select('*').in('store_id', storeIds).order('created_at', { ascending: false }),
  ]);
  return { stores, collections: must(collections), products: must(products), orders: must(orders) };
}

export async function fetchShopperData(userId) {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const [cart, saved, follows] = await Promise.all([
    sb.from('cart_items').select('id, product_id, quantity').eq('shopper_id', userId),
    sb.from('saved_items').select('product_id').eq('shopper_id', userId),
    sb.from('follows').select('store_id').eq('shopper_id', userId),
  ]);
  return {
    cart: must(cart),
    saved: must(saved).map((r) => r.product_id),
    follows: must(follows).map((r) => r.store_id),
  };
}

// ---------------------------------------------------------------------------
// Remote writes (RLS enforces ownership; owner_id/customer_id/shopper_id
// must be the signed-in user's id).
// ---------------------------------------------------------------------------
export async function insertStore(store, collections) {
  const sb = getSupabase();
  must(await sb.from('stores').insert(store).select().single());
  if (collections.length) must(await sb.from('collections').insert(collections).select());
  return store;
}

export async function updateStore(storeId, fields) {
  const sb = getSupabase();
  const rows = must(await sb.from('stores').update(fields).eq('id', storeId).select());
  return rows[0] || null;
}

export async function insertProduct(product) {
  const sb = getSupabase();
  const rows = must(await sb.from('products').insert(product).select());
  return rows[0] || product;
}

export async function updateProduct(productId, fields) {
  const sb = getSupabase();
  const rows = must(await sb.from('products').update(fields).eq('id', productId).select());
  return rows[0] || null;
}

export async function upsertCartItem(userId, productId, quantity) {
  const sb = getSupabase();
  must(
    await sb
      .from('cart_items')
      .upsert(
        { id: `${userId}-${productId}`, shopper_id: userId, product_id: productId, quantity },
        { onConflict: 'shopper_id,product_id' }
      )
      .select()
  );
}

export async function deleteCartItem(userId, productId) {
  const sb = getSupabase();
  must(await sb.from('cart_items').delete().eq('shopper_id', userId).eq('product_id', productId).select());
}

export async function clearRemoteCart(userId) {
  const sb = getSupabase();
  must(await sb.from('cart_items').delete().eq('shopper_id', userId).select());
}

export async function setSavedRemote(userId, productId, saved) {
  const sb = getSupabase();
  if (saved) {
    must(await sb.from('saved_items').upsert({ shopper_id: userId, product_id: productId }).select());
  } else {
    must(await sb.from('saved_items').delete().eq('shopper_id', userId).eq('product_id', productId).select());
  }
}

export async function setFollowRemote(userId, storeId, following) {
  const sb = getSupabase();
  if (following) {
    must(await sb.from('follows').upsert({ shopper_id: userId, store_id: storeId }).select());
  } else {
    must(await sb.from('follows').delete().eq('shopper_id', userId).eq('store_id', storeId).select());
  }
}

// items: [{ product, quantity }] — grouped into one order per store.
export async function createRemoteOrders(userId, items, customerName) {
  const sb = getSupabase();
  const byStore = new Map();
  for (const item of items) {
    const storeId = item.product.store_id;
    if (!byStore.has(storeId)) byStore.set(storeId, []);
    byStore.get(storeId).push(item);
  }
  const orders = [];
  for (const [storeId, storeItems] of byStore) {
    const total = storeItems.reduce((s, i) => s + i.product.price_cents * i.quantity, 0);
    const order = {
      id: uid(),
      store_id: storeId,
      customer_id: userId,
      customer_name: (customerName || '').slice(0, 80),
      total_cents: total,
      status: 'new',
    };
    must(await sb.from('orders').insert(order).select().single());
    must(
      await sb
        .from('order_items')
        .insert(
          storeItems.map((i) => ({
            id: uid(),
            order_id: order.id,
            product_id: i.product.id,
            quantity: i.quantity,
            price_cents: i.product.price_cents,
          }))
        )
        .select()
    );
    orders.push({ ...order, created_at: new Date().toISOString() });
  }
  await clearRemoteCart(userId);
  return orders;
}
