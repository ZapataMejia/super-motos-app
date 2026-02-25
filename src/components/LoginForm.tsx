import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
        const returnTo = params.get('returnTo');
        window.location.href = returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//') ? decodeURIComponent(returnTo) : '/';
      }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (err) {
        console.error('Supabase login error:', err.code, err.message);
        setError(err.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos.' : `${err.message} (${err.code || 'auth'})`);
        return;
      }
      const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
      const returnTo = params.get('returnTo');
      window.location.href = returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//') ? decodeURIComponent(returnTo) : '/';
    } catch (e) {
      console.error('Login exception:', e);
      const msg = e instanceof Error ? e.message : 'Error inesperado al conectar. Revisa la consola.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full max-w-sm">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-input px-3 py-2" role="alert">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="login-email" className="label-field">
          Correo electrónico
        </label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-field w-full"
          required
          autoComplete="email"
          placeholder="tu@correo.com"
        />
      </div>
      <div>
        <label htmlFor="login-password" className="label-field">
          Contraseña
        </label>
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input-field w-full"
          required
          autoComplete="current-password"
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
