import Link from 'next/link';

export const PLANS = [
  { name: 'Start', price: 19, launch: 13.30, blurb: 'For a first store, just starting out.', features: ['1 store', '50 products', 'AI store builder', '6 templates'] },
  { name: 'Grow', price: 39, launch: 27.30, popular: true, blurb: 'For most young sellers. Our most popular plan.', features: ['Unlimited products', 'All templates', 'AI store builder', 'Discounts, blog & courses', 'Sell everywhere'] },
  { name: 'Pro', price: 79, launch: 55.30, blurb: 'For stores already selling a lot.', features: ['Everything in Grow', 'Lower fees', 'Staff accounts', 'Advanced reports'] },
];

export default function Pricing() {
  return (
    <section className="block" id="pricing">
      <p className="eyebrow">Pricing</p>
      <h2>3 months free. Then 30% off for 2 years.</h2>
      <p className="lead">First 100 stores only. No platform fee on sales at launch — only the payment fee, about 2.9% + 30¢.</p>
      <div className="grid3">
        {PLANS.map((p) => (
          <div key={p.name} className={`price-card${p.popular ? ' popular' : ''}`}>
            {p.popular && <span className="pill">MOST POPULAR</span>}
            <h3 style={{ margin: '10px 0 4px' }}>{p.name}</h3>
            <p style={{ margin: '0 0 12px', opacity: .85 }}>{p.blurb}</p>
            <div className="amount">C${p.launch.toFixed(2)}<span style={{ fontSize: '1rem' }}>/mo</span></div>
            <div className="strike">C${p.price}/mo</div>
            <p className="muted" style={{ fontSize: '.9rem' }}>Launch price, 30% off for 2 years after 3 months free.</p>
            <ul style={{ textAlign: 'left', paddingLeft: 18 }}>
              {p.features.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <Link href="/studio" className="btn dark" style={{ marginTop: 12 }}>Start free</Link>
          </div>
        ))}
      </div>
    </section>
  );
}
