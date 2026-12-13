'use client';
import { useState } from 'react';
import Link from 'next/link';
import { money } from '../lib/db';
import { useJdoraData } from '../lib/useJdoraData';
import { MAGIC_PROMPT, TEMPLATES, BUSINESS_NAMES } from '../lib/ai';
import Pricing from '../components/Pricing';

function CreateWithAI() {
  const [copied, setCopied] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [answer, setAnswer] = useState('');
  const [built, setBuilt] = useState(null);

  function copyPrompt() {
    navigator.clipboard?.writeText(MAGIC_PROMPT).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }
  function buildFromAnswer() {
    if (!answer.trim()) return;
    // Parse is done in Studio; here we hand the answer over via sessionStorage.
    try { sessionStorage.setItem('jdora-ai-answer', answer); } catch {}
    setBuilt(true);
  }

  return (
    <section className="block" id="create-with-ai">
      <p className="eyebrow">Create with AI</p>
      <h2>Create with AI — your own design.</h2>
      <p className="lead">Create with ChatGPT, Claude, JDORA AI and many more. Ask your AI, copy its answer, paste it below. JDORA builds your store in minutes. No code, no account linking, no passwords.</p>
      <div className="panel">
        <p><strong>THE MAGIC PROMPT — COPY IT INTO YOUR AI</strong></p>
        <pre className="prompt">{MAGIC_PROMPT}</pre>
        <button className="btn" onClick={copyPrompt}>{copied ? 'Copied!' : 'Copy the magic prompt'}</button>{' '}
        <button className="btn ghost" onClick={() => setShowPaste(!showPaste)}>Continue — paste its answer</button>
        {showPaste && (
          <div style={{ marginTop: 18 }}>
            <label>Paste your AI&rsquo;s answer here</label>
            <textarea rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Paste the answer from ChatGPT or Claude here…" />
            <button className="btn" onClick={buildFromAnswer}>Build my store</button>
            {built && (
              <p style={{ marginTop: 12 }}>Done — your answer is ready. <Link href="/studio"><strong>Open the Studio →</strong></Link> your store draft is waiting there.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const { data, loading, error } = useJdoraData('public');
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const shownTemplates = showAllTemplates ? TEMPLATES : TEMPLATES.slice(0, 4);
  const published = data.products.filter((p) => p.status === 'published');

  return (
    <main>
      <div className="hero">
        <p className="eyebrow">JDORA — a one-stop shop for everyone</p>
        <h1>Be the next big brand.</h1>
        <p>Create your store with AI, sell what people love, and grow — no code, no fuss. JDORA builds your store in minutes.</p>
        <Link href="/studio" className="btn">Start free — 3 months free</Link>{' '}
        <a href="#pricing" className="btn ghost">See pricing</a>
      </div>

      <div className="trust">
        <span>Beautiful Design</span><span>Premium Templates</span><span>Built with Care</span><span>Made to Sell</span><span>Real Support</span>
      </div>

      {error && <p className="panel" style={{ padding: '12px 18px', marginTop: 20 }}>{error}</p>}

      <CreateWithAI />

      <section className="block">
        <p className="eyebrow">Featured categories</p>
        <h2>What people love to sell</h2>
        <p className="lead">Fashion, beauty, food &amp; drink, home &amp; living — the products people actually love and buy.</p>
        <div className="chips">
          {['Fashion', 'Beauty', 'Home & Living', 'Food & Drink', 'Bags', 'Jewellery', 'Skincare', 'Handmade'].map((c) => (
            <span key={c} className="chip">{c}</span>
          ))}
        </div>
      </section>

      <section className="block">
        <p className="eyebrow">Best sellers</p>
        <h2>Best sellers from real stores</h2>
        {loading && published.length === 0 ? (
          <p className="lead">Loading stores…</p>
        ) : published.length === 0 ? (
          <p className="lead">No products yet — be the first store on JDORA. <Link href="/studio"><strong>Create your store →</strong></Link></p>
        ) : (
          <div className="grid3">
            {published.slice(0, 6).map((p) => {
              const store = data.stores.find((s) => s.id === p.store_id);
              return (
                <div key={p.id} className="card">
                  <h3>{p.name}</h3>
                  <p>{p.description || ''}</p>
                  <p style={{ marginTop: 10 }}><strong>{money(p.price_cents)}</strong> <span className="muted">· {store?.name || 'JDORA store'}</span></p>
                  <Link href={`/store/${p.store_id}`} className="btn small" style={{ marginTop: 10 }}>View store</Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="block">
        <p className="eyebrow">Templates</p>
        <h2>6 templates. Make one your own.</h2>
        <p className="lead">Pick a template, or create your own template with AI. Every template works for any kind of business.</p>
        <div className="grid3">
          {shownTemplates.map((t) => (
            <div key={t.key} className="template-tile" style={{ background: t.bg, color: t.accent }}>
              <h3>{t.name}</h3>
              <p>{t.blurb}</p>
            </div>
          ))}
          <Link href="/studio" className="template-tile" style={{ background: 'rgba(255,255,255,.08)', border: '1px dashed rgba(255,255,255,.5)', color: '#fff' }}>
            <h3>+ Create your own template</h3>
            <p>Describe it to your AI and build it in minutes.</p>
          </Link>
        </div>
        {!showAllTemplates && (
          <p style={{ marginTop: 16 }}><button className="btn ghost" onClick={() => setShowAllTemplates(true)}>Click to see more templates</button></p>
        )}
        <p className="muted" style={{ marginTop: 18 }}>For every kind of business:</p>
        <div className="chips">{BUSINESS_NAMES.map((b) => <span key={b} className="chip">{b}</span>)}<span className="chip">and more</span></div>
      </section>

      <section className="block">
        <div className="grid3">
          <div className="card"><h3>Sell everywhere</h3><p>Your store, your products, on every screen — phone, tablet and laptop. Share it anywhere.</p></div>
          <div className="card"><h3>Grow around the world</h3><p>Start in Canada, sell to the world. JDORA grows with you, from your first sale to your hundredth store.</p></div>
          <div className="card"><h3>Your brand has entered the chat</h3><p>AI helps you write, design and launch — you stay in charge of your brand.</p></div>
        </div>
      </section>

      <section className="block">
        <p className="eyebrow">Stores</p>
        <h2>Stores on JDORA</h2>
        {loading && data.stores.length === 0 ? (
          <p className="lead">Loading stores…</p>
        ) : data.stores.length === 0 ? (
          <p className="lead">No stores yet. <Link href="/studio"><strong>Be the first →</strong></Link></p>
        ) : (
          <div className="grid3">
            {data.stores.map((s) => (
              <div key={s.id} className="card">
                <h3>{s.name}</h3>
                <p>{s.tagline || s.niche || ''}</p>
                <Link href={`/store/${s.id}`} className="btn small" style={{ marginTop: 10 }}>Visit store</Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <Pricing />
    </main>
  );
}
