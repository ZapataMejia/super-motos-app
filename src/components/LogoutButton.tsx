import { supabase } from '../lib/supabase';

export default function LogoutButton() {
  const handleClick = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="px-3 py-2 rounded-lg text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
    >
      Cerrar sesión
    </button>
  );
}
