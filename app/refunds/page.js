export const metadata = { title: 'Refund Policy — JDORA' };

export default function RefundsPage() {
  return (
    <main>
      <section className="block legal">
        <p className="eyebrow">JDORA</p>
        <h2>Refund Policy</h2>
        <p className="muted">Last updated: 13 December 2026</p>
        <div className="panel">
          <h3>Buying from a JDORA store</h3>
          <p>Each store is run by its seller, and the seller sets their store&apos;s return policy, shown on their store page. Contact the seller first about a return or refund. Sellers on JDORA must at minimum: refund or replace items that arrive damaged, defective, or materially different from the description, and honour consumer-protection rights that cannot be waived.</p>
          <p>If a seller does not respond within 7 days, contact JDORA at <a href="mailto:support@jdora.ca">support@jdora.ca</a> with your order details and we will help reach the seller. Refunds go back to the original payment method through our payment provider.</p>

          <h3>JDORA subscriptions (sellers)</h3>
          <p>Cancel any time; your plan runs to the end of the paid period. Subscription fees already paid are not refunded for partial periods, except where the law requires or where JDORA charged you by mistake — in that case contact us and we will fix it. The launch offer&apos;s 3 free months have no cash value.</p>

          <h3>Demo checkout</h3>
          <p>Until real payments launch, checkout on jdora.ca is a demo: no payment is taken and no order is fulfilled.</p>
        </div>
      </section>
    </main>
  );
}
