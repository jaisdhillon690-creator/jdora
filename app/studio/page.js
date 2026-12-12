'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { loadData, saveData, uid, money } from '../../lib/db';
import { parseAiAnswer, TEMPLATES, MAGIC_PROMPT } from '../../lib/ai';

export default function Studio() {
  const [data, setData] = useState(() => loadData());
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [niche, setNiche] = useState('');
  const [template, setTemplate] = useState('boutique');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiDraft, setAiDraft] = useState(null);
  const [selectedStore, setSelectedStore] = useState('');
  // product form
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const d = loadData();
    setData(d);
    if (d.stores[0]) setSelectedStore(d.stores[0].id);
    try {
      const pasted = sessionStorage.getItem('jdora-ai-answer');
      if (pasted) {
        setAiAnswer(pasted);
        setAiDraft(parseAiAnswer(pasted));
        sessionStorage.removeItem('jdora-ai-answer');
      }
    } catch {}
  }, []);

  function update(next) { setData(next); saveData(next); }

  function createStore(e) {
    e.preventDefault();
    const draft = aiDraft || {};
    const storeName = (name || draft.name || '').trim();
    if (!storeName) { setMsg('Give your store a name first.'); return; }
    const store = {
      id: uid(), name: storeName.slice(0, 60),
      tagline: (tagline || draft.tagline || '').slice(0, 140),
      niche: niche || draft.niche || '', owner_name: '', template_key: template,
      created_at: new Date().toISOString(),
    };
    const cols = (draft.collections || []).slice(0, 6).map((c, i) => ({ id: uid(), store_id: store.id, name: c, position: i }));
    const next = { ...data, stores: [...data.stores, store], collections: [...data.collections, ...cols] };
    update(next);
    setSelectedStore(store.id);
    setMsg(`Store “${store.name}” created. Now add your first product below.`);
    setName(''); setTagline(''); setNiche(''); setAiDraft(null);
  }

  function addProduct(e) {
    e.preventDefault();
    if (!selectedStore) { setMsg('Create a store first.'); return; }
    if (!pName.trim() || !pPrice) { setMsg('Give the product a name and a price.'); return; }
    const product = {
      id: uid(), store_id: selectedStore, collection_id: null,
      name: pName.trim().slice(0, 120), description: pDesc.slice(0, 600),
      price_cents: Math.round(parseFloat(pPrice) * 100), cost_cents: null,
      status: 'published', tile: 0,
    };
    update({ ...data, products: [...data.products, product] });
    setPName(''); setPPrice(''); setPDesc('');
    setMsg(`Product “${product.name}” added and published.`);
  }

  function useAiDraft() {
    if (!aiAnswer.trim()) return;
    const d = parseAiAnswer(aiAnswer);
    setAiDraft(d);
    setName(d.name || name);
    setTagline(d.tagline || tagline);
    setNiche(d.niche || niche);
  }

  const myProducts = data.products.filter((p) => p.store_id === selectedStore);
  const myOrders = data.orders.filter((o) => o.store_id === selectedStore);

  return (
    <main>
      <p className="eyebrow">Studio</p>
      <h1 style={{ marginTop: 0 }}>Your Studio</h1>
      <p className="lead">Create your store, add products, and see your orders. This is the working AI store builder.</p>
      {msg && <p className="panel" style={{ padding: '12px 18px' }}>{msg}</p>}

      <section className="block" style={{ paddingTop: 20 }}>
        <h2>Create a store with AI</h2>
        <div className="panel">
          <p><strong>Magic prompt:</strong> {MAGIC_PROMPT}</p>
          <label>Paste your AI&rsquo;s answer here</label>
          <textarea rows={4} value={aiAnswer} onChange={(e) => setAiAnswer(e.target.value)} placeholder="Paste the answer from ChatGPT or Claude here…" />
          <button className="btn" onClick={useAiDraft}>Build store draft from my answer</button>
          {aiDraft && (
            <p style={{ marginTop: 12 }}>Draft ready: <strong>{aiDraft.name}</strong> — {aiDraft.tagline} · Collections: {aiDraft.collections.join(', ')}</p>
          )}
        </div>
      </section>

      <section className="block" style={{ paddingTop: 0 }}>
        <h2>Create your store</h2>
        <form onSubmit={createStore} className="panel">
          <label>Store name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maya's Closet" maxLength={60} />
          <label>Tagline</label>
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="What your store is about" maxLength={140} />
          <label>What do you sell? (niche)</label>
          <input value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="e.g. handmade bags" />
          <label>Template</label>
          <select value={template} onChange={(e) => setTemplate(e.target.value)}>
            {TEMPLATES.map((t) => <option key={t.key} value={t.key}>{t.name} — {t.blurb}</option>)}
          </select>
          <button className="btn" type="submit">Create store</button>
        </form>
      </section>

      {data.stores.length > 0 && (
        <section className="block" style={{ paddingTop: 0 }}>
          <h2>My stores</h2>
          <div className="grid3">
            {data.stores.map((s) => (
              <div key={s.id} className="card">
                <h3>{s.name}</h3>
                <p>{s.tagline || s.niche || ''}</p>
                <p className="muted">Template: {s.template_key}</p>
                <Link href={`/store/${s.id}`} className="btn small">View storefront</Link>{' '}
                <button className="btn ghost small" onClick={() => setSelectedStore(s.id)}>Select in Studio</button>
              </div>
            ))}
          </div>

          <h2 style={{ marginTop: 36 }}>Add a product</h2>
          <form onSubmit={addProduct} className="panel">
            <label>Store</label>
            <select value={selectedStore} onChange={(e) => setSelectedStore(e.target.value)}>
              {data.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <label>Product name</label>
            <input value={pName} onChange={(e) => setPName(e.target.value)} placeholder="e.g. Leather tote" maxLength={120} />
            <label>Price (CAD)</label>
            <input value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="e.g. 49.99" inputMode="decimal" />
            <label>Description</label>
            <textarea rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} placeholder="What makes it special?" maxLength={600} />
            <button className="btn" type="submit">Add product</button>
          </form>

          <h2 style={{ marginTop: 36 }}>Products in this store</h2>
          {myProducts.length === 0 ? <p className="muted">No products yet.</p> : (
            <div className="grid3">
              {myProducts.map((p) => <div key={p.id} className="card"><h3>{p.name}</h3><p>{p.description}</p><p><strong>{money(p.price_cents)}</strong> · {p.status}</p></div>)}
            </div>
          )}

          <h2 style={{ marginTop: 36 }}>Orders</h2>
          {myOrders.length === 0 ? <p className="muted">No orders yet — demo checkout creates orders here.</p> : (
            <div className="grid3">
              {myOrders.map((o) => <div key={o.id} className="card"><h3>Order {o.id.slice(0, 8)}</h3><p>{o.customer_name || 'Customer'} · {money(o.total_cents)}</p><p className="muted">{new Date(o.created_at).toLocaleString()}</p></div>)}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
