import { useState } from 'react';

export interface BuscadorPlacaProps {
  /** Callback al buscar por placa */
  onBuscar?: (termino: string) => void;
}

/** Quita caracteres que en PostgREST actúan como comodín en ilike (*) */
function sanitizeSearch(term: string): string {
  return term.trim().replace(/\*/g, '');
}

export default function BuscadorPlaca({ onBuscar }: BuscadorPlacaProps) {
  const [termino, setTermino] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = sanitizeSearch(termino);
    if (!t) return;
    onBuscar?.(t);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="busqueda-moto" className="label-field">
          Placa
        </label>
        <input
          id="busqueda-moto"
          type="text"
          value={termino}
          onChange={(e) => setTermino(e.target.value)}
          aria-label="Buscar por placa"
          placeholder="Ej: LDV25G"
          className="input-field max-w-xs"
          autoComplete="off"
        />
      </div>
      <div className="pt-1">
        <button type="submit" className="btn-primary">
          Buscar
        </button>
      </div>
    </form>
  );
}
