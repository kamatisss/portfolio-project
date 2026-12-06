import { useState } from 'react';
import { supabase } from './supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('password'); // password | link
  const [status, setStatus] = useState({ state: 'idle' });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'busy' });
    if (mode === 'password') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setStatus(error ? { state: 'error', text: 'That email and password don’t match an editor account.' } : { state: 'idle' });
    } else {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` },
      });
      setStatus(
        error
          ? { state: 'error', text: 'The sign-in link couldn’t be sent. Check the address, or sign in with your password.' }
          : { state: 'sent' },
      );
    }
  };

  return (
    <main className="admin-center">
      <form className="login" onSubmit={submit}>
        <h1>Sign in to edit your portfolio</h1>
        {status.state === 'sent' ? (
          <p role="status">Check {email} for a sign-in link. It opens this editor.</p>
        ) : (
          <>
            <div className="field">
              <label htmlFor="login-email">Email</label>
              <input id="login-email" className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {mode === 'password' && (
              <div className="field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  className="input"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            )}
            {status.state === 'error' && (
              <p className="form-error" role="alert">
                {status.text}
              </p>
            )}
            <button type="submit" className="button" disabled={status.state === 'busy'}>
              {status.state === 'busy' ? 'Signing in…' : mode === 'password' ? 'Sign in' : 'Email me a sign-in link'}
            </button>
            <button type="button" className="text-link" onClick={() => setMode(mode === 'password' ? 'link' : 'password')}>
              {mode === 'password' ? 'Email me a sign-in link instead' : 'Sign in with a password instead'}
            </button>
          </>
        )}
      </form>
    </main>
  );
}
