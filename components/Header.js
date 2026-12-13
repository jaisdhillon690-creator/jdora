'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabaseConfigured, getCurrentUser, onAuthChange, signOut } from '../lib/db';

export default function Header() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!supabaseConfigured) return undefined;
    let alive = true;
    getCurrentUser().then((u) => {
      if (alive) setUser(u);
    });
    const unsubscribe = onAuthChange(setUser);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);

  return (
    <header className="site">
      <Link href="/" className="logo">JD<span className="o" />RΛ</Link>
      <nav className="site">
        <Link href="/">Discover</Link>
        <Link href="/studio">Studio</Link>
        <Link href="/saved">Saved</Link>
        <Link href="/bag">Bag</Link>
        {supabaseConfigured &&
          (user ? (
            <>
              <span className="muted auth-email" style={{ marginLeft: 22, fontSize: '.92rem' }}>
                {user.email}
              </span>
              <button
                className="btn ghost small"
                style={{ marginLeft: 12 }}
                onClick={() => signOut().catch(() => {})}
              >
                Sign out
              </button>
            </>
          ) : (
            <Link href="/studio">Sign in</Link>
          ))}
        <Link href="/studio" className="btn small" style={{ marginLeft: 22 }}>Start free</Link>
      </nav>
    </header>
  );
}
