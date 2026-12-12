'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadData, saveData, money } from '../../../lib/db';

export default function StorePage({ params }) {
  const [data, setData] = useState(null);
  useEffect(() => { setData(loadData()); }, []);
  if (!data) return <main><p>Loading store…</p></main>;
  const store = data.stores.find((s) => s.id === params.id);
  if (!store) return <main><h1>Store not found</h1><p><Link href="/">← Back to Discover</Link></p></main>;
  const products = data.products.filter((p) => p.store_id === store.id && p.status === 'published');
  const cols = data.collections.filter((c) => c.store_id === store.id);
  const following = data.follows.includes(store.id);

  function addToBag(productId) {
    const cart = [...data.cart];
    const found = cart.find((c) => c.product_id === productId);
    if (found) found.quantity += 1; else cart.push({ id: productId + Date.now(), product_id: productId, quantity: 1 });
    const next = { ...data, cart };
    setData(next); saveData(next);
  }
  function toggleFollow() {
    const follows = following ? data.follows.filter((f) => f !== store.id) : [...data.follows, store.id];
    const next = { ...data, follows };
    setData(next); saveData(next);
  }
  function toggleSave(productId) {
    const saved = data.saved.includes(productId) ? data.saved.filter((s) => s !== productId) : [...data.saved, productId];
    const next = { ...data, saved };
    setData(next); saveData(next);
  }

  return (
    <main>
      <p><Link href="/">← Discover</Link></p>
      <h1 style={{ marginBottom: 4 }}>{store.name}</h1>
      <p className="lead">{store.tagline || store.niche || ''}</p>
      <p className="muted">Template: {store.template_key}</p>
      <button className="btn" onClick={toggleFollow}>{following ? 'Following ✓' : 'Follow store'}</button>
      {cols.length > 0 && (
        <>
          <h2 style={{ marginTop: 36 }}>Collections</h2>
          <div className="chips">{cols.map((c) => <span key={c.id} className="chip">{c.name}</span>)}</div>
        </>
      )}
      <h2 style={{ marginTop: 36 }}>Products</h2>
      {products.length === 0 ? <p className="muted">This store has no products yet.</p> : (
        <div className="grid3">
          {products.map((p) => (
            <div key={p.id} className="card">
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <p><strong>{money(p.price_cents)}</strong></p>
              <button className="btn small" onClick={() => addToBag(p.id)}>Add to bag</button>{' '}
              <button className="btn ghost small" onClick={() => toggleSave(p.id)}>{data.saved.includes(p.id) ? 'Saved ✓' : 'Save'}</button>
            </div>
          ))}
        </div>
      )}
      <p style={{ marginTop: 28 }}><Link href="/bag" className="btn">Go to bag →</Link></p>
    </main>
  );
}
