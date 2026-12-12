'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadData, saveData, uid, money } from '../../lib/db';

export default function Checkout() {
  const [data, setData] = useState(() => loadData());
  const [name, setName] = useState('');
  const [done, setDone] = useState(null);
  useEffect(() => { setData(loadData()); }, []);
  const items = data.cart.map((c) => ({ ...c, product: data.products.find((p) => p.id === c.product_id) })).filter((i) => i.product);
  const total = items.reduce((s, i) => s + i.product.price_cents * i.quantity, 0);

  function placeOrder(e) {
    e.preventDefault();
    if (!items.length) return;
    const storeId = items[0].product.store_id;
    const order = { id: uid(), store_id: storeId, customer_name: name.slice(0, 80), total_cents: total, created_at: new Date().toISOString() };
    const next = { ...data, orders: [...data.orders, order], cart: [] };
    setData(next); saveData(next);
    setDone(order);
  }

  if (done) {
    return (
      <main>
        <h1>Thank you! Your order is placed.</h1>
        <p className="lead">Order {done.id.slice(0, 8)} · Total {money(done.total_cents)}</p>
        <p>Demo checkout — no money was taken. The seller can see this order in their Studio.</p>
        <Link href="/" className="btn">Back to Discover</Link>
      </main>
    );
  }
  if (!items.length) return <main><h1>Checkout</h1><p>Your bag is empty. <Link href="/">Discover stores →</Link></p></main>;

  return (
    <main>
      <h1>Checkout</h1>
      <p className="lead">Demo checkout — no real payment is taken yet.</p>
      <div className="panel">
        {items.map((i) => <p key={i.product_id}>{i.product.name} × {i.quantity} — <strong>{money(i.product.price_cents * i.quantity)}</strong></p>)}
        <p style={{ fontSize: '1.2rem' }}>Total: <strong>{money(total)}</strong></p>
      </div>
      <form onSubmit={placeOrder} style={{ marginTop: 20 }}>
        <label>Your name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={80} required />
        <button className="btn" type="submit">Place demo order</button>
      </form>
    </main>
  );
}
