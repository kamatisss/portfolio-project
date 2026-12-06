import { useState } from 'react';
import { supabase } from './supabase';

/**
 * Turns a Supabase Auth error into a message that says what actually went wrong.
 * Codes: https://supabase.com/docs/guides/auth/debugging/error-codes
 */
function signInMessage(error, mode) {
  const code = error?.code || '';
  const status = error?.status;
  const text = error?.message || '';

  // Never reached Supabase: offline, blocked, or a malformed URL/key in the site's settings.
  if (status === 0 || error?.name === 'AuthRetryableFetchError' || /fetch|network|header/i.test(text)) {
    return navigator.onLine === false
      ? 'You’re offline. Reconnect to the internet and try again.'
      : 'Couldn’t reach the sign-in service. If your connection is fine, check that VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY on your host are each a single value, then redeploy.';
  }
  if (code === 'invalid_credentials') return 'That email and password don’t match an editor account. Check for typos, or reset the password in Supabase.';
  if (code === 'email_not_confirmed') return 'This email address hasn’t been confirmed yet. Confirm the user in Supabase → Authentication → Users.';
  if (code === 'user_banned') return 'This account is blocked. Unblock it in Supabase → Authentication → Users.';
  if (code === 'over_email_send_rate_limit') return 'Too many sign-in emails were sent. Wait about an hour, or sign in with your password.';
  if (code === 'over_request_rate_limit' || status === 429) return 'Too many sign-in attempts. Wait a few minutes and try again.';
  if (code === 'otp_disabled' || code === 'signup_disabled' || /signups not allowed/i.test(text)) {
    return 'No editor account uses that email. Check the address, or sign in with your password.';
  }
  if (code === 'email_address_invalid' || code === 'validation_failed') return 'Enter a valid email address.';
  if (code === 'invalid_api_key' || /invalid api key/i.test(text)) {
    return 'The site’s Supabase key is wrong. Check VITE_SUPABASE_ANON_KEY on your host, then redeploy.';
  }
  if (status >= 500) return 'The sign-in service had a problem. Try again in a minute.';
  return mode === 'password'
    ? `Sign-in failed: ${text || 'unknown error'}.`
    : `The sign-in link couldn’t be sent: ${text || 'unknown error'}.`;
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('password'); // password | link
  const [status, setStatus] = useState({ state: 'idle' });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'busy' });
    let error;
    try {
      ({ error } =
        mode === 'password'
          ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
          : await supabase.auth.signInWithOtp({
              email: email.trim(),
              options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/admin` },
            }));
    } catch (thrown) {
      error = thrown;
    }
    if (error) {
      console.error('Sign-in failed:', error);
      setStatus({ state: 'error', text: signInMessage(error, mode) });
    } else {
      setStatus({ state: mode === 'password' ? 'idle' : 'sent' });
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
              {status.state === 'busy' ? (mode === 'password' ? 'Signing in…' : 'Sending link…') : mode === 'password' ? 'Sign in' : 'Email me a sign-in link'}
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
