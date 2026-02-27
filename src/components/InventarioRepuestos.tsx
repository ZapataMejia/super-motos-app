import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Repuesto, RepuestoInsert, SalidaRepuesto } from '../lib/types';
import FormRepuesto from './FormRepuesto';

function formatMoneda(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function formatDateTime(s: string) {
  return new Date(s).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });
}

function formatDate(s: string) {
  return new Date(s).toLocaleDateString('es', { dateStyle: 'short' });
}

export default function InventarioRepuestos() {
  const [repuestos, setRepuestos] = useState<Repuesto[]>([]);
  const [salidas, setSalidas] = useState<SalidaRepuesto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSalidas, setLoadingSalidas] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [verRegistroSalidas, setVerRegistroSalidas] = useState(true);
  // Filtros del registro de salidas
  const [filtroDesde, setFiltroDesde] = useState('');
  const [filtroHasta, setFiltroHasta] = useState('');
  const [filtroRepuesto, setFiltroRepuesto] = useState('');
  const [filtroPlaca, setFiltroPlaca] = useState('');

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

  const cargarSalidas = async () => {
    setLoadingSalidas(true);
    const { data, err } = await supabase
      .from('ingreso_repuestos')
      .select(`
        id, cantidad, precio_unitario, created_at,
        repuestos(nombre),
        ingresos(descripcion, descripcion_custom, fecha_ingreso, motos(placa, propietario_nombre))
      `)
      .order('created_at', { ascending: false })
      .limit(200);
    setLoadingSalidas(false);
    if (!err) setSalidas((data ?? []) as SalidaRepuesto[]);
  };

  useEffect(() => {
    cargar();
    cargarSalidas();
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

  const motoDeIngreso = (s: SalidaRepuesto) =>
    (s.ingresos as { motos?: { placa: string; propietario_nombre: string | null } | null } | undefined)?.motos ??
    (s.ingresos as { moto?: { placa: string; propietario_nombre: string | null } | null } | undefined)?.moto;
  const descripcionOrden = (s: SalidaRepuesto) =>
    (s.ingresos?.descripcion_custom || s.ingresos?.descripcion || '—').toString();

  // Filtrar salidas por fecha, repuesto y placa (consulta clara para el usuario)
  const salidasFiltradas = salidas.filter((s) => {
    const fecha = new Date(s.created_at);
    const nombreRep = (s.repuestos?.nombre ?? '').toLowerCase();
    const placa = (motoDeIngreso(s)?.placa ?? '').toLowerCase();
    const termRep = filtroRepuesto.trim().toLowerCase();
    const termPlaca = filtroPlaca.trim().toLowerCase();
    if (filtroDesde) {
      const desde = new Date(filtroDesde);
      desde.setHours(0, 0, 0, 0);
      if (fecha < desde) return false;
    }
    if (filtroHasta) {
      const hasta = new Date(filtroHasta);
      hasta.setHours(23, 59, 59, 999);
      if (fecha > hasta) return false;
    }
    if (termRep && !nombreRep.includes(termRep)) return false;
    if (termPlaca && !placa.includes(termPlaca)) return false;
    return true;
  });

  const hayFiltros = !!(filtroDesde || filtroHasta || filtroRepuesto.trim() || filtroPlaca.trim());
  const limpiarFiltrosSalidas = () => {
    setFiltroDesde('');
    setFiltroHasta('');
    setFiltroRepuesto('');
    setFiltroPlaca('');
  };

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
    <div className="space-y-8">
      <div className="flex flex-wrap items-end gap-6">
        <div className="flex-1 min-w-[240px] max-w-xl">
          <label htmlFor="busqueda-repuesto" className="label-field block mb-2">
            Buscar por código de barras o nombre
          </label>
          <input
            id="busqueda-repuesto"
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ej: 7501234567890 o Aceite"
            className="input-field w-full"
            autoComplete="off"
          />
        </div>
        <div className="pb-0.5">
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
                        <td className="py-3 px-4 text-right text-soft-ink">{formatMoneda(r.precio_unitario)}</td>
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

      {/* Registro de salidas: cuándo salió, en qué se gastó, con filtros para consultar */}
      <div className="card rounded-card overflow-hidden">
        <button
          type="button"
          onClick={() => setVerRegistroSalidas(!verRegistroSalidas)}
          className="w-full flex items-center justify-between p-4 text-left hover:bg-soft-sand/30 transition-colors"
        >
          <div>
            <h2 className="text-lg font-semibold text-soft-ink">
              Registro de salidas
            </h2>
            <p className="text-sm text-soft-slate mt-0.5">
              Cuándo salió cada repuesto del inventario y en qué orden se usó. Puedes filtrar por fecha, repuesto o placa.
            </p>
          </div>
          <span className="text-soft-slate text-sm shrink-0 ml-2">
            {verRegistroSalidas ? 'Ocultar' : 'Ver'}
          </span>
        </button>
        {verRegistroSalidas && (
          <div className="border-t border-soft-stone">
            {loadingSalidas ? (
              <p className="py-6 text-center text-soft-slate text-sm">Cargando registro…</p>
            ) : salidas.length === 0 ? (
              <div className="py-8 px-4 text-center text-soft-slate">
                <p className="font-medium text-soft-ink mb-1">Aún no hay salidas registradas</p>
                <p className="text-sm">
                  Cuando añadas repuestos a una orden (desde el detalle del ingreso), aquí aparecerá cada salida con fecha, repuesto y orden.
                </p>
              </div>
            ) : (
              <>
                {/* Filtros para consultar */}
                <div className="p-4 bg-soft-sand/30 border-b border-soft-stone/60 flex flex-wrap gap-3 items-end">
                  <div>
                    <label htmlFor="salidas-desde" className="label-field block mb-1 text-xs">Desde (fecha salida)</label>
                    <input
                      id="salidas-desde"
                      type="date"
                      value={filtroDesde}
                      onChange={(e) => setFiltroDesde(e.target.value)}
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="salidas-hasta" className="label-field block mb-1 text-xs">Hasta (fecha salida)</label>
                    <input
                      id="salidas-hasta"
                      type="date"
                      value={filtroHasta}
                      onChange={(e) => setFiltroHasta(e.target.value)}
                      className="input-field text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="salidas-repuesto" className="label-field block mb-1 text-xs">Repuesto</label>
                    <input
                      id="salidas-repuesto"
                      type="text"
                      value={filtroRepuesto}
                      onChange={(e) => setFiltroRepuesto(e.target.value)}
                      placeholder="Nombre del repuesto"
                      className="input-field text-sm w-40"
                      autoComplete="off"
                    />
                  </div>
                  <div>
                    <label htmlFor="salidas-placa" className="label-field block mb-1 text-xs">Placa</label>
                    <input
                      id="salidas-placa"
                      type="text"
                      value={filtroPlaca}
                      onChange={(e) => setFiltroPlaca(e.target.value)}
                      placeholder="Ej: LDV25G"
                      className="input-field text-sm w-32 font-mono"
                      autoComplete="off"
                    />
                  </div>
                  {hayFiltros && (
                    <button
                      type="button"
                      onClick={limpiarFiltrosSalidas}
                      className="btn-secondary text-sm"
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>

                {/* Resumen: cuántas se muestran */}
                <div className="px-4 py-2 border-b border-soft-stone/60 flex flex-wrap items-center gap-2 text-sm text-soft-slate">
                  <span className="font-medium text-soft-ink">
                    {salidasFiltradas.length === 0
                      ? 'Ninguna salida coincide con los filtros'
                      : `Mostrando ${salidasFiltradas.length} salida${salidasFiltradas.length !== 1 ? 's' : ''}`}
                  </span>
                  {hayFiltros && salidas.length > 0 && (
                    <span>
                      {salidasFiltradas.length === 0
                        ? ''
                        : ` de ${salidas.length} en total`}
                    </span>
                  )}
                  {filtroDesde && (
                    <span> desde {formatDate(filtroDesde)}</span>
                  )}
                  {filtroHasta && (
                    <span> hasta {formatDate(filtroHasta)}</span>
                  )}
                </div>

                {salidasFiltradas.length === 0 ? (
                  <div className="py-8 px-4 text-center text-soft-slate">
                    <p className="text-sm">
                      {hayFiltros
                        ? 'Ninguna salida coincide con los filtros. Prueba con otra fecha, repuesto o placa, o limpia los filtros.'
                        : 'No hay salidas que mostrar.'}
                    </p>
                    {hayFiltros && (
                      <button type="button" onClick={limpiarFiltrosSalidas} className="btn-secondary mt-3 text-sm">
                        Limpiar filtros
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-soft-stone bg-soft-sand/50">
                          <th className="text-left py-3 px-4 font-semibold text-soft-ink">Cuándo salió</th>
                          <th className="text-left py-3 px-4 font-semibold text-soft-ink">Repuesto</th>
                          <th className="text-right py-3 px-4 font-semibold text-soft-ink">Cant.</th>
                          <th className="text-right py-3 px-4 font-semibold text-soft-ink hidden sm:table-cell">P. unit.</th>
                          <th className="text-right py-3 px-4 font-semibold text-soft-ink">Subtotal</th>
                          <th className="text-left py-3 px-4 font-semibold text-soft-ink">Placa</th>
                          <th className="text-left py-3 px-4 font-semibold text-soft-ink hidden md:table-cell">Cliente</th>
                          <th className="text-left py-3 px-4 font-semibold text-soft-ink max-w-[180px]">En qué orden se usó</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salidasFiltradas.map((s) => {
                          const moto = motoDeIngreso(s);
                          const nombreRep = s.repuestos?.nombre ?? '—';
                          const subtotal = s.cantidad * s.precio_unitario;
                          return (
                            <tr key={s.id} className="border-b border-soft-stone/60 hover:bg-soft-sand/20">
                              <td className="py-2 px-4 text-soft-slate whitespace-nowrap" title="Fecha y hora en que se registró la salida">
                                {formatDateTime(s.created_at)}
                              </td>
                              <td className="py-2 px-4 font-medium text-soft-ink">{nombreRep}</td>
                              <td className="py-2 px-4 text-right">{s.cantidad}</td>
                              <td className="py-2 px-4 text-right hidden sm:table-cell">{formatMoneda(s.precio_unitario)}</td>
                              <td className="py-2 px-4 text-right font-medium">{formatMoneda(subtotal)}</td>
                              <td className="py-2 px-4 font-mono text-soft-ink">{moto?.placa ?? '—'}</td>
                              <td className="py-2 px-4 text-soft-slate hidden md:table-cell">{moto?.propietario_nombre ?? '—'}</td>
                              <td className="py-2 px-4 text-soft-slate max-w-[180px] truncate" title={descripcionOrden(s)}>
                                {descripcionOrden(s)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
