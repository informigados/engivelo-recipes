'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

export function SignIn() {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/auth/sign-in/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        setError('Sign-in failed. Check your email and password and try again.');
        return;
      }
      router.refresh();
    } catch {
      setError('The sign-in service is unavailable. Try again.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <form className="action-form" method="post" onSubmit={submit} aria-label="Sign in" aria-busy={pending}>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      <button type="submit" aria-disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
      <p className="feedback" role="alert">{error}</p>
    </form>
  );
}
