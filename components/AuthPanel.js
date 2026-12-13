'use client';
// Email sign-in / create-account panel (Supabase Auth), dark JDORA style.
import { useEffect, useState } from 'react';
import { supabaseConfigured, getCurrentUser, onAuthChange, signIn, signUp, signOut } from '../lib/db';

export default function AuthPanel({ title = 'Sign in to JDORA', lead }) {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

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

  if (!supabaseConfigured) return null;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setErr('');
    try {
      if (mode === 'signup') {
        const { needsEmailConfirmation } = await signUp(email.trim(), password);
        setMsg(
          needsEmailConfirmation
            ? 'Account created. Check your email to confirm, then sign in here.'
            : 'Account created — you are signed in.'
        );
        if (needsEmailConfirmation) setMode('signin');
      } else {
        await signIn(email.trim(), password);
        setMsg('Signed in.');
      }
      setPassword('');
    } catch (error) {
      setErr(error?.message || 'That did not work. Check your email and password and try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    setErr('');
    try {
      await signOut();
      setMsg('Signed out.');
    } catch {
      setErr('Sign-out did not work. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div className="panel" id="sign-in" style={{ padding: '18px 22px' }}>
        <p style={{ margin: '0 0 10px' }}>
          Signed in as <strong>{user.email}</strong>
        </p>
        {msg && <p className="muted">{msg}</p>}
        {err && <p>{err}</p>}
        <button className="btn ghost small" onClick={handleSignOut} disabled={busy}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="panel" id="sign-in">
      <h2 style={{ marginTop: 0 }}>{mode === 'signup' ? 'Create your JDORA account' : title}</h2>
      <p className="lead" style={{ marginTop: 0 }}>
        {lead || 'Sign in so your store, bag and orders belong to you on every device.'}
      </p>
      <form onSubmit={submit}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
          autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          minLength={6}
          required
        />
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
      </form>
      {msg && <p style={{ marginTop: 14 }}>{msg}</p>}
      {err && <p style={{ marginTop: 14 }}>{err}</p>}
      <p className="muted" style={{ marginTop: 16 }}>
        {mode === 'signup' ? (
          <>
            Already have an account?{' '}
            <button className="btn ghost small" onClick={() => setMode('signin')}>
              Sign in
            </button>
          </>
        ) : (
          <>
            New to JDORA?{' '}
            <button className="btn ghost small" onClick={() => setMode('signup')}>
              Create account
            </button>
          </>
        )}
      </p>
    </div>
  );
}
