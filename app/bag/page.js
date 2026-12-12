'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadData, saveData, money } from '../../lib/db';

export default function Bag() {
  const [data, setData] = useState(() => loadData());
  useEffect(() => { setData(loadData()); }, []);
  const items = data.cart.map((c) => ({ ...c, product: data.products.find((p) => p.id === c.product_id) })).filter((i) => i.product);
  const total = items.reduce((s, i) => s + i.product.price_cents * i.quantity, 0);
  function removeItem(productId) {
    const next = { ...data, cart: data.cart.filter((c) => c.product_id !== productId) };
    setData(next); saveData(next);
  }
  return (
    <main>
      <h1>Your bag</h1>
      {items.length === 0 ? (
        <p className="lead">Your bag is empty. <Link href="/"><strong>Discover stores →</strong></Link></p>
      ) : (
        <>
          <div className="grid3">
            {items.map((i) => (
              <div key={i.product_id} className="card">
                <h3>{i.product.name}</h3>
                <p>Qty: {i.quantity} · <strong>{money(i.product.price_cents * i.quantity)}</strong></p>
                <button className="btn ghost small" onClick={() => removeItem(i.product_id)}>Remove</button>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 20, fontSize: '1.2rem' }}>Total: <strong>{money(total)}</strong></p>
          <Link href="/checkout" className="btn">Checkout →</Link>
          <p className="muted">Demo checkout — no real payment is taken yet. Stripe comes later.</p>
        </>
      )}
    </main>
  );
}
