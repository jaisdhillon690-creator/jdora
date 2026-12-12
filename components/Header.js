import Link from 'next/link';

export default function Header() {
  return (
    <header className="site">
      <Link href="/" className="logo">JD<span className="o" />RΛ</Link>
      <nav className="site">
        <Link href="/">Discover</Link>
        <Link href="/studio">Studio</Link>
        <Link href="/saved">Saved</Link>
        <Link href="/bag">Bag</Link>
        <Link href="/studio" className="btn small" style={{ marginLeft: 22 }}>Start free</Link>
      </nav>
    </header>
  );
}
