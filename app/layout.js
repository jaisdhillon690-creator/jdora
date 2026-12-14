import './globals.css';
import Link from 'next/link';
import Background from '../components/Background';
import Header from '../components/Header';

export const metadata = {
  title: 'JDORA — Create your store with AI',
  description: 'JDORA is a seller platform for everyone. Create your store with ChatGPT, Claude or JDORA AI. No code needed.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Background />
        <div className="page">
          <div className="wrap">
            <Header />
            {children}
            <footer className="site">
              <div className="logo">JD<span className="o" />RΛ</div>
              <p className="muted">JDORA — a one-stop shop for everyone. Create your store with AI. No code, no fuss.</p>
              <p className="muted legal-links"><Link href="/terms">Terms of Service</Link> · <Link href="/privacy">Privacy Policy</Link> · <Link href="/refunds">Refund Policy</Link> · <a href="mailto:support@jdora.ca">support@jdora.ca</a></p>
              <p className="muted">© 2026 JDORA. Pricing in Canadian dollars. Demo checkout — no real payment is taken yet.</p>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
