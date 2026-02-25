import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setAutorizado(true);
      } else {
        const returnTo = typeof window !== 'undefined' ? encodeURIComponent(window.location.pathname + window.location.search) : '';
        window.location.href = returnTo ? `/login?returnTo=${returnTo}` : '/login';
        return;
      }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-soft-slate">
        <p className="text-lg">Comprobando sesión…</p>
      </div>
    );
  }

  if (!autorizado) return null;

  return <>{children}</>;
}
