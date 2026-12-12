'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadData, money } from '../../lib/db';

export default function Saved() {
  const [data, setData] = useState(() => loadData());
  useEffect(() => { setData(loadData()); }, []);
  const savedProducts = data.products.filter((p) => data.saved.includes(p.id));
  return (
    <main>
      <h1>Saved</h1>
      <p className="lead">Products you saved.</p>
      {savedProducts.length === 0 ? <p className="muted">Nothing saved yet. Visit a store and tap Save.</p> : (
        <div className="grid3">
          {savedProducts.map((p) => {
            const store = data.stores.find((s) => s.id === p.store_id);
            return <div key={p.id} className="card"><h3>{p.name}</h3><p>{p.description}</p><p><strong>{money(p.price_cents)}</strong> · {store?.name || ''}</p><Link href={`/store/${p.store_id}`} className="btn small">View store</Link></div>;
          })}
        </div>
      )}
    </main>
  );
}
