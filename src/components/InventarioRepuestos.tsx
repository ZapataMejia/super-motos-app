import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Repuesto, RepuestoInsert } from '../lib/types';
import FormRepuesto from './FormRepuesto';

export default function InventarioRepuestos() {
  const [repuestos, setRepuestos] = useState<Repuesto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [mostrarNuevo, setMostrarNuevo] = useState(false);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    const { data, err } = await supabase
      .from('repuestos')
      .select('*')
      .order('nombre');
    setLoading(false);
    if (err) {
      setError(err.message || 'Error al cargar inventario');
      return;
    }
    setRepuestos((data ?? []) as Repuesto[]);
  };

  useEffect(() => {
    cargar();
  }, []);

  const termino = busqueda.trim().replace(/\*/g, '').replace(/"/g, '');
  const filtrados = termino
    ? repuestos.filter(
        (r) =>
          (r.codigo_barras && r.codigo_barras.toLowerCase().includes(termino.toLowerCase())) ||
          r.nombre.toLowerCase().includes(termino.toLowerCase())
      )
    : repuestos;

  const handleCreado = () => {
    setMostrarNuevo(false);
    cargar();
  };

  const handleActualizado = () => {
    setEditandoId(null);
    cargar();
  };

  const handleCancelarNuevo = () => setMostrarNuevo(false);
  const handleCancelarEditar = () => setEditandoId(null);

  if (loading && repuestos.length === 0) {
    return (
      <div className="card rounded-card p-8 text-center text-soft-slate">
        Cargando inventario…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-card border border-red-200 bg-red-50 p-5">
        <p className="text-red-700">{error}</p>
        <button type="button" onClick={cargar} className="btn-primary mt-3 text-sm">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px]">
          <label htmlFor="busqueda-repuesto" className="label-field block mb-1">
            Buscar por código de barras o nombre
          </label>
          <input
            id="busqueda-repuesto"
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ej: 7501234567890 o Aceite"
            className="input-field w-full max-w-sm"
            autoComplete="off"
          />
        </div>
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => { setMostrarNuevo(true); setEditandoId(null); }}
            className="btn-primary"
          >
            Nuevo repuesto
          </button>
        </div>
      </div>

      {mostrarNuevo && (
        <div className="card rounded-card p-5">
          <h2 className="text-lg font-semibold text-soft-ink mb-4">Nuevo repuesto</h2>
          <FormRepuesto onGuardado={handleCreado} onCancelar={handleCancelarNuevo} />
        </div>
      )}

      {repuestos.length === 0 && !mostrarNuevo ? (
        <div className="card rounded-card p-8 text-center text-soft-slate">
          <p className="mb-4">Aún no hay repuestos en el inventario.</p>
          <button type="button" onClick={() => setMostrarNuevo(true)} className="btn-primary">
            Agregar primer repuesto
          </button>
        </div>
      ) : (
        <div className="card rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-soft-stone bg-soft-sand/50">
                  <th className="text-left py-3 px-4 font-semibold text-soft-ink">Código</th>
                  <th className="text-left py-3 px-4 font-semibold text-soft-ink">Nombre</th>
                  <th className="text-left py-3 px-4 font-semibold text-soft-ink hidden sm:table-cell">Descripción</th>
                  <th className="text-right py-3 px-4 font-semibold text-soft-ink">Precio</th>
                  <th className="text-right py-3 px-4 font-semibold text-soft-ink">Stock</th>
                  <th className="w-24 py-3 px-4" aria-label="Acciones" />
                </tr>
              </thead>
              <tbody>
                {filtrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-soft-slate">
                      {termino ? 'Ningún repuesto coincide con la búsqueda.' : 'No hay repuestos.'}
                    </td>
                  </tr>
                ) : (
                  filtrados.map((r) =>
                    editandoId === r.id ? (
                      <tr key={r.id} className="border-b border-soft-stone/60 bg-soft-sand/30">
                        <td colSpan={6} className="p-4">
                          <FormRepuesto
                            repuesto={r}
                            onGuardado={handleActualizado}
                            onCancelar={handleCancelarEditar}
                          />
                        </td>
                      </tr>
                    ) : (
                      <tr key={r.id} className="border-b border-soft-stone/60 hover:bg-soft-sand/20">
                        <td className="py-3 px-4 font-mono text-soft-ink">{r.codigo_barras ?? '—'}</td>
                        <td className="py-3 px-4 font-medium text-soft-ink">{r.nombre}</td>
                        <td className="py-3 px-4 text-soft-slate hidden sm:table-cell max-w-[180px] truncate" title={r.descripcion ?? ''}>
                          {r.descripcion ?? '—'}
                        </td>
                        <td className="py-3 px-4 text-right text-soft-ink">{r.precio_unitario.toLocaleString('es-ES')}</td>
                        <td className="py-3 px-4 text-right">
                          <span className={r.stock === 0 ? 'text-amber-600 font-medium' : 'text-soft-ink'}>
                            {r.stock}
                          </span>
                          {r.stock === 0 && (
                            <span className="ml-1 text-xs text-soft-slate">(sin stock)</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => { setEditandoId(r.id); setMostrarNuevo(false); }}
                            className="text-soft-sage font-medium hover:underline text-sm"
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
