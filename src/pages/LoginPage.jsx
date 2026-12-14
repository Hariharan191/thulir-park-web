import {useState} from 'react';
import {GoogleLogin} from '@react-oauth/google';
import {api} from '../api/client';
import {useAuth} from '../auth/AuthContext';
import {isNative, nativeGoogleSignIn} from '../auth/nativeGoogle';
import {config, googleConfigured} from '../config';

export default function LoginPage() {
  const {acceptLogin} = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dev, setDev] = useState({name: '', email: ''});

  async function run(task) {
    setBusy(true);
    setError('');
    try {
      acceptLogin(await task());
    } catch (e) {
      setError(e.message || 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  const googleReady = googleConfigured();

  return (
    <main className="login">
      <div className="login-card">
        <h1>🌱 Thulir Park</h1>
        <p className="tagline">Fun learning games for little sprouts.</p>
        <p>Ask a grown-up to sign in with Google to save your stars.</p>

        {!googleReady && <p className="warn">Google sign-in is not set up yet. Add VITE_GOOGLE_CLIENT_ID to web/.env.local.</p>}
        {googleReady && (isNative() ? (
          <button className="google" disabled={busy} onClick={() => run(async () => api.googleLogin(await nativeGoogleSignIn()))}>
            Sign in with Google
          </button>
        ) : (
          <div className="google-wrap">
            <GoogleLogin
              onSuccess={cred => run(() => api.googleLogin(cred.credential))}
              onError={() => setError('Google sign-in was cancelled or failed.')}
              shape="pill" size="large" text="signin_with"
            />
          </div>
        ))}

        {config.devLogin && (
          <form className="dev" onSubmit={e => { e.preventDefault(); run(() => api.devLogin(dev.name, dev.email)); }}>
            <p><small>Developer sign-in (API must run in Development)</small></p>
            <input placeholder="Name" value={dev.name} onChange={e => setDev({...dev, name: e.target.value})} required />
            <input placeholder="Email" type="email" value={dev.email} onChange={e => setDev({...dev, email: e.target.value})} required />
            <button disabled={busy}>Play as tester</button>
          </form>
        )}
        <p role="alert" className="error">{error}</p>
      </div>
    </main>
  );
}
