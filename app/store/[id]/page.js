'use client';
import { useState } from 'react';
import Link from 'next/link';
import { money } from '../../../lib/db';
import { useJdoraData } from '../../../lib/useJdoraData';

export default function StorePage({ params }) {
  const { data, loading, error, addToBag, toggleSave, toggleFollow } = useJdoraData('public');
  const [msg, setMsg] = useState('');
  if (loading && !data.stores.length) return <main><p>Loading store…</p></main>;
  const store = data.stores.find((s) => s.id === params.id);
  if (!store) return <main><h1>Store not found</h1><p><Link href="/">← Back to Discover</Link></p></main>;
  const products = data.products.filter((p) => p.store_id === store.id && p.status === 'published');
  const cols = data.collections.filter((c) => c.store_id === store.id);
  const following = data.follows.includes(store.id);

  async function handleAdd(product) {
    await addToBag(product.id);
    setMsg(`“${product.name}” added to your bag.`);
  }

  return (
    <main>
      <p><Link href="/">← Discover</Link></p>
      <h1 style={{ marginBottom: 4 }}>{store.name}</h1>
      <p className="lead">{store.tagline || store.niche || ''}</p>
      <p className="muted">Template: {store.template_key}</p>
      <button className="btn" onClick={() => toggleFollow(store.id)}>{following ? 'Following ✓' : 'Follow store'}</button>
      {msg && <p className="panel" style={{ padding: '12px 18px', marginTop: 18 }}>{msg}</p>}
      {error && <p className="panel" style={{ padding: '12px 18px', marginTop: 18 }}>{error}</p>}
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
              <button className="btn small" onClick={() => handleAdd(p)}>Add to bag</button>{' '}
              <button className="btn ghost small" onClick={() => toggleSave(p.id)}>{data.saved.includes(p.id) ? 'Saved ✓' : 'Save'}</button>
            </div>
          ))}
        </div>
      )}
      <p style={{ marginTop: 28 }}><Link href="/bag" className="btn">Go to bag →</Link></p>
    </main>
  );
}
