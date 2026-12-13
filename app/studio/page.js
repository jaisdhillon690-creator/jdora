'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { uid, money } from '../../lib/db';
import { useJdoraData } from '../../lib/useJdoraData';
import { parseAiAnswer, TEMPLATES, MAGIC_PROMPT } from '../../lib/ai';
import AuthPanel from '../../components/AuthPanel';

export default function Studio() {
  const {
    data, user, authReady, loading, error, configured,
    createStore, saveStore, addProduct, setProductStatus,
  } = useJdoraData('studio');
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [niche, setNiche] = useState('');
  const [template, setTemplate] = useState('boutique');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiDraft, setAiDraft] = useState(null);
  const [selectedStore, setSelectedStore] = useState('');
  // edit-store form
  const [editName, setEditName] = useState('');
  const [editTagline, setEditTagline] = useState('');
  // product form
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCollection, setPCollection] = useState('');
  const [pStatus, setPStatus] = useState('published');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const pasted = sessionStorage.getItem('jdora-ai-answer');
      if (pasted) {
        setAiAnswer(pasted);
        setAiDraft(parseAiAnswer(pasted));
        sessionStorage.removeItem('jdora-ai-answer');
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!selectedStore && data.stores[0]) setSelectedStore(data.stores[0].id);
  }, [data.stores, selectedStore]);

  const selected = data.stores.find((s) => s.id === selectedStore) || null;
  useEffect(() => {
    if (selected) {
      setEditName(selected.name || '');
      setEditTagline(selected.tagline || '');
    }
    setPCollection('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStore]);

  async function handleCreateStore(e) {
    e.preventDefault();
    if (busy) return;
    const draft = aiDraft || {};
    const storeName = (name || draft.name || '').trim();
    if (!storeName) { setMsg('Give your store a name first.'); return; }
    const store = {
      id: uid(), name: storeName.slice(0, 60),
      tagline: (tagline || draft.tagline || '').slice(0, 140),
      niche: niche || draft.niche || '',
      owner_name: user?.email ? user.email.split('@')[0] : '',
      template_key: template,
      created_at: new Date().toISOString(),
    };
    const cols = (draft.collections || []).slice(0, 6).map((c, i) => ({ id: uid(), store_id: store.id, name: c.slice(0, 60), position: i }));
    setBusy(true);
    try {
      await createStore(store, cols);
      setSelectedStore(store.id);
      setMsg(`Store “${store.name}” created. Now add your first product below.`);
      setName(''); setTagline(''); setNiche(''); setAiDraft(null);
    } catch (err) {
      setMsg(err?.message || 'Your store could not be created. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveStore(e) {
    e.preventDefault();
    if (!selected || busy) return;
    if (!editName.trim()) { setMsg('Give your store a name first.'); return; }
    setBusy(true);
    try {
      await saveStore(selected.id, {
        name: editName.trim().slice(0, 60),
        tagline: editTagline.slice(0, 140),
      });
      setMsg('Store saved.');
    } catch (err) {
      setMsg(err?.message || 'Your store could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddProduct(e) {
    e.preventDefault();
    if (busy) return;
    if (!selectedStore) { setMsg('Create a store first.'); return; }
    const price = parseFloat(pPrice);
    if (!pName.trim() || !pPrice || Number.isNaN(price) || price < 0) {
      setMsg('Give the product a name and a valid price.');
      return;
    }
    const product = {
      id: uid(), store_id: selectedStore, collection_id: pCollection || null,
      name: pName.trim().slice(0, 120), description: pDesc.slice(0, 600),
      price_cents: Math.round(price * 100), cost_cents: null,
      status: pStatus, tile: 0,
    };
    setBusy(true);
    try {
      await addProduct(product);
      setPName(''); setPPrice(''); setPDesc('');
      setMsg(`Product “${product.name}” added${pStatus === 'published' ? ' and published' : ' as a draft'}.`);
    } catch (err) {
      setMsg(err?.message || 'Your product could not be added. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleProductStatus(product) {
    const next = product.status === 'published' ? 'draft' : 'published';
    try {
      await setProductStatus(product.id, next);
      setMsg(`“${product.name}” is now ${next === 'published' ? 'published' : 'a draft'}.`);
    } catch (err) {
      setMsg(err?.message || 'That change could not be saved. Please try again.');
    }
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
  const myCollections = data.collections.filter((c) => c.store_id === selectedStore);
  const myOrders = data.orders.filter((o) => o.store_id === selectedStore);
  const needsSignIn = configured && authReady && !user;

  return (
    <main>
      <p className="eyebrow">Studio</p>
      <h1 style={{ marginTop: 0 }}>Your Studio</h1>
      <p className="lead">Create your store, add products, and see your orders. This is the working AI store builder.</p>
      {msg && <p className="panel" style={{ padding: '12px 18px' }}>{msg}</p>}
      {error && <p className="panel" style={{ padding: '12px 18px' }}>{error}</p>}

      {configured && !authReady ? (
        <p className="lead">Checking your sign-in…</p>
      ) : needsSignIn ? (
        <section className="block" style={{ paddingTop: 20 }}>
          <AuthPanel
            title="Sign in to open your Studio"
            lead="Sellers sign in so their store belongs to them. Browsing JDORA stays free for everyone — no sign-in needed to shop."
          />
        </section>
      ) : (
        <>
          {configured && user && (
            <div style={{ marginBottom: 8 }}>
              <AuthPanel />
            </div>
          )}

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
            <form onSubmit={handleCreateStore} className="panel">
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
              <button className="btn" type="submit" disabled={busy}>{busy ? 'Please wait…' : 'Create store'}</button>
            </form>
          </section>

          {loading && data.stores.length === 0 ? (
            <p className="muted">Loading your stores…</p>
          ) : data.stores.length > 0 && (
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

              {selected && (
                <>
                  <h2 style={{ marginTop: 36 }}>Edit selected store</h2>
                  <form onSubmit={handleSaveStore} className="panel">
                    <label>Store name</label>
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={60} />
                    <label>Tagline</label>
                    <input value={editTagline} onChange={(e) => setEditTagline(e.target.value)} maxLength={140} />
                    <button className="btn" type="submit" disabled={busy}>Save store</button>
                  </form>
                </>
              )}

              <h2 style={{ marginTop: 36 }}>Add a product</h2>
              <form onSubmit={handleAddProduct} className="panel">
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
                {myCollections.length > 0 && (
                  <>
                    <label>Collection</label>
                    <select value={pCollection} onChange={(e) => setPCollection(e.target.value)}>
                      <option value="">No collection</option>
                      {myCollections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </>
                )}
                <label>Status</label>
                <select value={pStatus} onChange={(e) => setPStatus(e.target.value)}>
                  <option value="published">Published — shoppers can see it</option>
                  <option value="draft">Draft — only you can see it</option>
                </select>
                <button className="btn" type="submit" disabled={busy}>{busy ? 'Please wait…' : 'Add product'}</button>
              </form>

              <h2 style={{ marginTop: 36 }}>Products in this store</h2>
              {myProducts.length === 0 ? <p className="muted">No products yet.</p> : (
                <div className="grid3">
                  {myProducts.map((p) => (
                    <div key={p.id} className="card">
                      <h3>{p.name}</h3><p>{p.description}</p>
                      <p><strong>{money(p.price_cents)}</strong> · {p.status}</p>
                      <button className="btn ghost small" style={{ marginTop: 10 }} onClick={() => toggleProductStatus(p)}>
                        {p.status === 'published' ? 'Move to draft' : 'Publish'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <h2 style={{ marginTop: 36 }}>Orders</h2>
              {myOrders.length === 0 ? <p className="muted">No orders yet — demo checkout creates orders here.</p> : (
                <div className="grid3">
                  {myOrders.map((o) => <div key={o.id} className="card"><h3>Order {o.id.slice(0, 8)}</h3><p>{o.customer_name || 'Customer'} · {money(o.total_cents)}</p><p className="muted">{o.created_at ? new Date(o.created_at).toLocaleString() : ''}</p></div>)}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
}
