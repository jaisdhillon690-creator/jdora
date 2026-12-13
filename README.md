# JDORA — standalone app for jdora.ca

JDORA is a seller platform for everyone, like Shopify. Anyone can create a
store with AI, add products, and sell. No code needed.

**Design:** dark video-style moving background (working young sellers,
deep espresso wash), white text, white JDORA logo. One small Create with AI
panel only — ChatGPT / Claude / JDORA AI, with the magic prompt.
6 templates (4 shown, click to see more), Sell everywhere, Grow around the
world, Stores, and Pricing.

**Pricing (CAD):** Start C$19/mo, Grow C$39/mo (most popular), Pro C$79/mo.
Launch: 3 months free, then 30% off for 2 years — C$13.30 / C$27.30 / C$55.30,
first 100 stores only. No platform fee on sales at launch.

**Checkout is demo only in v1** — no real payment is taken. Stripe comes later.

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Deploy it — GitHub + Vercel (free)

1. **GitHub:** create a new repo called `jdora`, push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "JDORA v1"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/jdora.git
   git push -u origin main
   ```
2. **Vercel:** sign in at vercel.com (free Hobby plan), click **Add New →
   Project**, import the `jdora` repo. Leave the build settings as they are
   (Next.js is detected automatically). Click **Deploy**.
3. **Test:** Vercel gives you a temporary `jdora-xxx.vercel.app` link.
   Open it, create a store in the Studio, add a product, add it to the bag
   and check out (demo). If that works, the app works.
4. **Supabase (shared data + seller sign-in):**
   in the Supabase project's SQL Editor run `supabase/migration-v1.sql`
   (already run for the JDORA project), then in Vercel → Settings →
   Environment Variables add `NEXT_PUBLIC_SUPABASE_URL` (the project URL)
   and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the publishable/anon key — never
   the service-role key), and redeploy. With these set, browsing is
   public, sellers sign in with email + password to create/publish
   stores, and stores/products/orders/bag/saved/follows are shared.
   Without these, JDORA falls back to each visitor's browser
   (localStorage), which is fine for local testing. In Supabase →
   Authentication → URL Configuration, set the Site URL to
   `https://jdora.ca` so email-confirmation links return to JDORA.
5. **Connect jdora.ca (Namecheap):**
   - In Vercel → Project → Settings → Domains, add `jdora.ca` and `www.jdora.ca`.
     Vercel will show the DNS records it needs (do not guess them).
   - In Namecheap → jdora.ca → Advanced DNS, add the records Vercel gave you
     (normally a CNAME for `www` to `cname.vercel-dns.com`, and an A record
     for `@` to Vercel's IP), and remove any parking records that conflict.
   - SSL is automatic from Vercel. DNS can take minutes to a few hours.
   - Then open https://jdora.ca and check it loads JDORA.
6. **Turn on auto-renewal** for jdora.ca in Namecheap (done 2026-12-12;
   domain expires Dec 4, 2027, renewal $11.98/year).

## Later steps (not in v1)

- **Stripe:** create a Stripe account, add `STRIPE_SECRET_KEY` and
  `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` in Vercel, then wire real checkout
  and seller payouts. No monthly Stripe fee; it takes a % per payment.
- **App stores:** wrap for Apple App Store ($99/year) and Google Play
  ($25 one-time). That is JDORA's internal launch cost — never show it on
  the public pages.

## What is NOT in this app

- No JD Finds as the main store. No example chair. No duplicate AI builder.
- No Curated Collections section. No $25/$99 app-store fees on public pages.
- No real payments yet.
