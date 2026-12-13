'use client';
import Link from 'next/link';
import { money } from '../../lib/db';
import { useJdoraData } from '../../lib/useJdoraData';

export default function Bag() {
  const { data, loading, error, removeFromBag } = useJdoraData('public');
  const items = data.cart.map((c) => ({ ...c, product: data.products.find((p) => p.id === c.product_id) })).filter((i) => i.product);
  const total = items.reduce((s, i) => s + i.product.price_cents * i.quantity, 0);
  return (
    <main>
      <h1>Your bag</h1>
      {error && <p className="panel" style={{ padding: '12px 18px' }}>{error}</p>}
      {loading && items.length === 0 ? (
        <p className="lead">Loading your bag…</p>
      ) : items.length === 0 ? (
        <p className="lead">Your bag is empty. <Link href="/"><strong>Discover stores →</strong></Link></p>
      ) : (
        <>
          <div className="grid3">
            {items.map((i) => (
              <div key={i.product_id} className="card">
                <h3>{i.product.name}</h3>
                <p>Qty: {i.quantity} · <strong>{money(i.product.price_cents * i.quantity)}</strong></p>
                <button className="btn ghost small" onClick={() => removeFromBag(i.product_id)}>Remove</button>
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
