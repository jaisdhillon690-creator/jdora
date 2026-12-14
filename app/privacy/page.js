export const metadata = { title: 'Privacy Policy — JDORA' };

export default function PrivacyPage() {
  return (
    <main>
      <section className="block legal">
        <p className="eyebrow">JDORA</p>
        <h2>Privacy Policy</h2>
        <p className="muted">Last updated: 13 December 2026</p>
        <div className="panel">
          <p>14904567 CANADA INC. operates JDORA. This policy explains what personal information we collect and why, under Canada&apos;s PIPEDA and Quebec&apos;s privacy law (Law 25).</p>

          <h3>What we collect</h3>
          <ul>
            <li>Account information: name, email, password (stored hashed by our auth provider).</li>
            <li>Store information: store name, products, prices, and anything you publish.</li>
            <li>Order information: what was ordered, delivery details, and order status. Card details go directly to our payment provider; we do not store full card numbers.</li>
            <li>Usage information: pages visited, device/browser type, and cookies needed to keep you signed in and remember your bag and saved items.</li>
          </ul>

          <h3>Why we use it</h3>
          <p>To run your account and store, process orders, pay sellers, prevent fraud and abuse, provide support, and improve JDORA. We send marketing email only with consent, and every marketing email has an unsubscribe link (CASL).</p>

          <h3>Who we share it with</h3>
          <p>Service providers who run JDORA for us: hosting (Vercel), database and sign-in (Supabase), and payments (Stripe). A customer&apos;s order details are shared with the seller fulfilling that order. We do not sell personal information. We disclose information if the law requires it.</p>

          <h3>Where it is stored</h3>
          <p>Our providers may store data outside Quebec/Canada (including the United States). We use providers with recognized security practices and limit access to what is needed.</p>

          <h3>Your rights</h3>
          <p>You may ask to see, correct, or delete your personal information, and withdraw consent where consent is the basis for using it. Contact <a href="mailto:support@jdora.ca">support@jdora.ca</a>. If you are in Quebec, you may also contact the Commission d&apos;accès à l&apos;information.</p>

          <h3>Retention and security</h3>
          <p>We keep account and order records as long as needed to run the service and meet legal and tax obligations, then delete or anonymize them. We use encryption in transit, hashed passwords, and access controls. No system is perfectly secure; if a breach creates a real risk of serious harm, we will notify affected people and regulators as the law requires.</p>

          <h3>Children</h3>
          <p>JDORA accounts are for people old enough to contract. We do not knowingly collect information from children under 14 without a parent&apos;s consent.</p>
        </div>
      </section>
    </main>
  );
}
