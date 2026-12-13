'use client';
import { useState } from 'react';
import Link from 'next/link';
import { money } from '../../lib/db';
import { useJdoraData } from '../../lib/useJdoraData';
import AuthPanel from '../../components/AuthPanel';

export default function Checkout() {
  const { data, loading, error, user, authReady, configured, placeOrder } = useJdoraData('public');
  const [name, setName] = useState('');
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const items = data.cart.map((c) => ({ ...c, product: data.products.find((p) => p.id === c.product_id) })).filter((i) => i.product);
  const total = items.reduce((s, i) => s + i.product.price_cents * i.quantity, 0);
  const needsSignIn = configured && authReady && !user;

  async function handlePlaceOrder(e) {
    e.preventDefault();
    if (!items.length || busy) return;
    setBusy(true);
    setMsg('');
    try {
      const order = await placeOrder(items, name);
      setDone(order);
    } catch (err) {
      setMsg(err?.message || 'Your order could not be placed. Please try again.');
    } finally {
      setBusy(false);
    }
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
  if (loading && !items.length) return <main><h1>Checkout</h1><p>Loading your bag…</p></main>;
  if (!items.length) return <main><h1>Checkout</h1><p>Your bag is empty. <Link href="/">Discover stores →</Link></p></main>;

  return (
    <main>
      <h1>Checkout</h1>
      <p className="lead">Demo checkout — no real payment is taken yet.</p>
      {error && <p className="panel" style={{ padding: '12px 18px' }}>{error}</p>}
      <div className="panel">
        {items.map((i) => <p key={i.product_id}>{i.product.name} × {i.quantity} — <strong>{money(i.product.price_cents * i.quantity)}</strong></p>)}
        <p style={{ fontSize: '1.2rem' }}>Total: <strong>{money(total)}</strong></p>
      </div>
      {needsSignIn && (
        <div style={{ marginTop: 20 }}>
          <AuthPanel title="Sign in to place your order" lead="Sign in so the seller can see your order and it stays saved to your account." />
        </div>
      )}
      <form onSubmit={handlePlaceOrder} style={{ marginTop: 20 }}>
        <label>Your name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={80} required />
        <button className="btn" type="submit" disabled={busy || needsSignIn}>
          {busy ? 'Placing order…' : needsSignIn ? 'Sign in above to order' : 'Place demo order'}
        </button>
      </form>
      {msg && <p className="panel" style={{ padding: '12px 18px', marginTop: 18 }}>{msg}</p>}
    </main>
  );
}
