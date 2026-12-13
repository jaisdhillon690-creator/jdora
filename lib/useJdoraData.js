'use client';
// Shared JDORA data hook.
//
// mode 'public': stores/collections/published products from Supabase
//   (Discover, storefront, bag, saved, checkout). Browsing stays public.
// mode 'studio': only the signed-in seller's own stores, collections,
//   products (including drafts) and orders.
//
// Bag/saved/follows come from Supabase when signed in, from localStorage
// otherwise. When Supabase env vars are absent everything is localStorage,
// exactly as v1. If Supabase is configured but unreachable, we show the
// local fallback plus a gentle error instead of crashing.
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  supabaseConfigured,
  emptyData,
  loadData,
  saveData,
  saveLocalShopperLists,
  uid,
  getCurrentUser,
  onAuthChange,
  fetchPublicData,
  fetchStudioData,
  fetchShopperData,
  insertStore,
  updateStore,
  insertProduct,
  updateProduct,
  upsertCartItem,
  deleteCartItem,
  setSavedRemote,
  setFollowRemote,
  createRemoteOrders,
} from './db';

export function useJdoraData(mode = 'public') {
  const [data, setData] = useState(emptyData);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!supabaseConfigured);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const migratedFor = useRef(null);

  useEffect(() => {
    if (!supabaseConfigured) return undefined;
    let alive = true;
    getCurrentUser().then((u) => {
      if (!alive) return;
      setUser(u);
      setAuthReady(true);
    });
    const unsubscribe = onAuthChange((u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  const refresh = useCallback(
    async (currentUser) => {
      if (!supabaseConfigured) {
        setData(loadData());
        setLoading(false);
        setError('');
        return;
      }
      setLoading(true);
      try {
        const local = loadData();
        let next;
        if (mode === 'studio') {
          const studio = currentUser
            ? await fetchStudioData(currentUser.id)
            : { stores: [], collections: [], products: [], orders: [] };
          next = { ...emptyData(), ...studio };
        } else {
          const pub = await fetchPublicData();
          next = { ...emptyData(), ...pub, cart: local.cart, saved: local.saved, follows: local.follows };
        }
        if (currentUser) {
          let shopper = await fetchShopperData(currentUser.id);
          // One-time migration: carry an anonymous local bag/saved/follows
          // into the account, but only for products/stores that really
          // exist in Supabase (foreign keys would reject stale local ids).
          if (mode !== 'studio' && migratedFor.current !== currentUser.id) {
            migratedFor.current = currentUser.id;
            const productIds = new Set(next.products.map((p) => p.id));
            const storeIds = new Set(next.stores.map((s) => s.id));
            const localCart = (local.cart || []).filter((c) => productIds.has(c.product_id));
            const localSaved = (local.saved || []).filter((id) => productIds.has(id));
            const localFollows = (local.follows || []).filter((id) => storeIds.has(id));
            const hasLocal = localCart.length || localSaved.length || localFollows.length;
            const remoteEmpty = !shopper.cart.length && !shopper.saved.length && !shopper.follows.length;
            if (hasLocal && remoteEmpty) {
              try {
                for (const c of localCart) await upsertCartItem(currentUser.id, c.product_id, c.quantity);
                for (const id of localSaved) await setSavedRemote(currentUser.id, id, true);
                for (const id of localFollows) await setFollowRemote(currentUser.id, id, true);
                shopper = await fetchShopperData(currentUser.id);
              } catch {
                // Migration is best-effort; remote lists still load below.
              }
            }
          }
          next = { ...next, cart: shopper.cart, saved: shopper.saved, follows: shopper.follows };
        }
        setData(next);
        setError('');
      } catch (e) {
        // Supabase unreachable / bad key / tables not ready: never crash.
        setData(loadData());
        setError('Live store data could not load right now — showing this device\u2019s saved copy.');
      } finally {
        setLoading(false);
      }
    },
    [mode]
  );

  useEffect(() => {
    if (authReady) refresh(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.id, refresh]);

  const remote = supabaseConfigured && Boolean(user);

  function persistLocal(next) {
    if (!supabaseConfigured) saveData(next);
    else if (!user) saveLocalShopperLists(next);
  }

  async function mutateShopper(next, remoteWrite) {
    setData(next);
    persistLocal(next);
    if (remote && remoteWrite) {
      try {
        await remoteWrite();
      } catch (e) {
        setError('That change could not be saved to your account. Please try again.');
        refresh(user);
      }
    }
  }

  async function addToBag(productId) {
    const cart = data.cart.map((c) => ({ ...c }));
    const found = cart.find((c) => c.product_id === productId);
    if (found) found.quantity += 1;
    else cart.push({ id: uid(), product_id: productId, quantity: 1 });
    const quantity = cart.find((c) => c.product_id === productId).quantity;
    await mutateShopper({ ...data, cart }, () => upsertCartItem(user.id, productId, quantity));
  }

  async function removeFromBag(productId) {
    const next = { ...data, cart: data.cart.filter((c) => c.product_id !== productId) };
    await mutateShopper(next, () => deleteCartItem(user.id, productId));
  }

  async function toggleSave(productId) {
    const savedNow = !data.saved.includes(productId);
    const saved = savedNow ? [...data.saved, productId] : data.saved.filter((s) => s !== productId);
    await mutateShopper({ ...data, saved }, () => setSavedRemote(user.id, productId, savedNow));
  }

  async function toggleFollow(storeId) {
    const followingNow = !data.follows.includes(storeId);
    const follows = followingNow ? [...data.follows, storeId] : data.follows.filter((f) => f !== storeId);
    await mutateShopper({ ...data, follows }, () => setFollowRemote(user.id, storeId, followingNow));
  }

  async function createStore(store, collections) {
    if (supabaseConfigured) {
      if (!user) throw new Error('Sign in first to create your store.');
      const withOwner = { ...store, owner_id: user.id };
      await insertStore(withOwner, collections);
      setData((d) => ({
        ...d,
        stores: [...d.stores, withOwner],
        collections: [...d.collections, ...collections],
      }));
      return withOwner;
    }
    const next = { ...data, stores: [...data.stores, store], collections: [...data.collections, ...collections] };
    setData(next);
    saveData(next);
    return store;
  }

  async function saveStore(storeId, fields) {
    if (supabaseConfigured) {
      if (!user) throw new Error('Sign in first to edit your store.');
      const updated = await updateStore(storeId, fields);
      setData((d) => ({
        ...d,
        stores: d.stores.map((s) => (s.id === storeId ? { ...s, ...(updated || fields) } : s)),
      }));
      return updated;
    }
    const next = { ...data, stores: data.stores.map((s) => (s.id === storeId ? { ...s, ...fields } : s)) };
    setData(next);
    saveData(next);
    return next.stores.find((s) => s.id === storeId);
  }

  async function addProduct(product) {
    if (supabaseConfigured) {
      if (!user) throw new Error('Sign in first to add products.');
      const saved = await insertProduct(product);
      setData((d) => ({ ...d, products: [saved, ...d.products] }));
      return saved;
    }
    const next = { ...data, products: [...data.products, product] };
    setData(next);
    saveData(next);
    return product;
  }

  async function setProductStatus(productId, status) {
    if (supabaseConfigured) {
      if (!user) throw new Error('Sign in first to edit products.');
      const updated = await updateProduct(productId, { status });
      setData((d) => ({
        ...d,
        products: d.products.map((p) => (p.id === productId ? { ...p, ...(updated || { status }) } : p)),
      }));
      return updated;
    }
    const next = {
      ...data,
      products: data.products.map((p) => (p.id === productId ? { ...p, status } : p)),
    };
    setData(next);
    saveData(next);
    return next.products.find((p) => p.id === productId);
  }

  // items: [{ product, quantity }]. Returns { id, total_cents, orders }.
  async function placeOrder(items, customerName) {
    if (!items.length) throw new Error('Your bag is empty.');
    if (supabaseConfigured) {
      if (!user) throw new Error('Sign in first to place your order.');
      const orders = await createRemoteOrders(user.id, items, customerName);
      setData((d) => ({ ...d, cart: [], orders: [...orders, ...d.orders] }));
      saveLocalShopperLists({ cart: [], saved: data.saved, follows: data.follows });
      return {
        id: orders[0].id,
        total_cents: orders.reduce((s, o) => s + o.total_cents, 0),
        orders,
      };
    }
    const byStore = new Map();
    for (const item of items) {
      const storeId = item.product.store_id;
      if (!byStore.has(storeId)) byStore.set(storeId, []);
      byStore.get(storeId).push(item);
    }
    const orders = [...byStore.entries()].map(([storeId, storeItems]) => ({
      id: uid(),
      store_id: storeId,
      customer_name: (customerName || '').slice(0, 80),
      total_cents: storeItems.reduce((s, i) => s + i.product.price_cents * i.quantity, 0),
      status: 'new',
      created_at: new Date().toISOString(),
    }));
    const next = { ...data, orders: [...data.orders, ...orders], cart: [] };
    setData(next);
    saveData(next);
    return {
      id: orders[0].id,
      total_cents: orders.reduce((s, o) => s + o.total_cents, 0),
      orders,
    };
  }

  return {
    data,
    setData,
    user,
    authReady,
    loading,
    error,
    configured: supabaseConfigured,
    refresh: () => refresh(user),
    addToBag,
    removeFromBag,
    toggleSave,
    toggleFollow,
    createStore,
    saveStore,
    addProduct,
    setProductStatus,
    placeOrder,
  };
}
