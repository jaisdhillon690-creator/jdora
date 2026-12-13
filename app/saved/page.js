'use client';
import Link from 'next/link';
import { money } from '../../lib/db';
import { useJdoraData } from '../../lib/useJdoraData';

export default function Saved() {
  const { data, loading, error, toggleSave } = useJdoraData('public');
  const savedProducts = data.products.filter((p) => data.saved.includes(p.id));
  return (
    <main>
      <h1>Saved</h1>
      <p className="lead">Products you saved.</p>
      {error && <p className="panel" style={{ padding: '12px 18px' }}>{error}</p>}
      {loading && savedProducts.length === 0 ? <p className="muted">Loading saved products…</p> : savedProducts.length === 0 ? <p className="muted">Nothing saved yet. Visit a store and tap Save.</p> : (
        <div className="grid3">
          {savedProducts.map((p) => {
            const store = data.stores.find((s) => s.id === p.store_id);
            return (
              <div key={p.id} className="card">
                <h3>{p.name}</h3><p>{p.description}</p>
                <p><strong>{money(p.price_cents)}</strong> · {store?.name || ''}</p>
                <Link href={`/store/${p.store_id}`} className="btn small">View store</Link>{' '}
                <button className="btn ghost small" onClick={() => toggleSave(p.id)}>Remove</button>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
