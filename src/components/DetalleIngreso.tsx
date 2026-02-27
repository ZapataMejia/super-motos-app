import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Ingreso, Moto, Repuesto } from '../lib/types';
import type { IngresoRepuestoConRepuesto } from '../lib/types';

export default function DetalleIngreso() {
  const [ingresoId, setIngresoId] = useState<string | null>(null);
  const [ingreso, setIngreso] = useState<Ingreso | null>(null);
  const [moto, setMoto] = useState<Moto | null>(null);
  const [lineas, setLineas] = useState<IngresoRepuestoConRepuesto[]>([]);
  const [repuestos, setRepuestos] = useState<Repuesto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [repuestoId, setRepuestoId] = useState('');
  const [cantidad, setCantidad] = useState('1');
  const [adding, setAdding] = useState(false);

  const cargar = async () => {
    if (!ingresoId) return;
    const [ingRes, lineasRes, repRes] = await Promise.all([
      supabase.from('ingresos').select('*').eq('id', ingresoId).single(),
      supabase.from('ingreso_repuestos').select('*, repuestos(nombre, precio_unitario, stock)').eq('ingreso_id', ingresoId),
      supabase.from('repuestos').select('*').order('nombre'),
    ]);
    if (ingRes.data) setIngreso(ingRes.data as Ingreso);
    if (ingRes.error) setError('No se encontró el ingreso.');
    if (lineasRes.data) setLineas(lineasRes.data as IngresoRepuestoConRepuesto[]);
    if (repRes.data) setRepuestos(repRes.data as Repuesto[]);
    if (ingRes.data && (ingRes.data as Ingreso).moto_id) {
      const { data: m } = await supabase.from('motos').select('*').eq('id', (ingRes.data as Ingreso).moto_id).single();
      if (m) setMoto(m as Moto);
    }
    setLoading(false);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('ingreso_id');
    if (!id) {
      setLoading(false);
      setError('Falta ingreso_id en la URL.');
      return;
    }
    setIngresoId(id);
  }, []);

  useEffect(() => {
    if (ingresoId) cargar();
  }, [ingresoId]);

  const añadirRepuesto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingresoId || !repuestoId) return;
    const cant = parseInt(cantidad, 10);
    if (!Number.isInteger(cant) || cant < 1) {
      setError('Cantidad debe ser al menos 1.');
      return;
    }
    const rep = repuestos.find((r) => r.id === repuestoId);
    if (!rep || rep.stock < cant) {
      setError(`Stock insuficiente. Disponible: ${rep?.stock ?? 0}.`);
      setAdding(false);
      return;
    }
    setError(null);
    setAdding(true);
    const lineaExistente = lineas.find((l) => l.repuesto_id === repuestoId);
    const precio = rep.precio_unitario;
    if (lineaExistente) {
      const { error: updErr } = await supabase
        .from('ingreso_repuestos')
        .update({
          cantidad: lineaExistente.cantidad + cant,
          precio_unitario: precio,
        })
        .eq('id', lineaExistente.id);
      if (updErr) {
        setError(updErr.message || 'Error al actualizar.');
        setAdding(false);
        return;
      }
    } else {
      const { error: insErr } = await supabase.from('ingreso_repuestos').insert({
        ingreso_id: ingresoId,
        repuesto_id: repuestoId,
        cantidad: cant,
        precio_unitario: precio,
      });
      if (insErr) {
        setError(insErr.message || 'Error al agregar.');
        setAdding(false);
        return;
      }
    }
    await supabase.from('repuestos').update({ stock: rep.stock - cant }).eq('id', repuestoId);
    setRepuestoId('');
    setCantidad('1');
    setAdding(false);
    cargar();
  };

  const quitarRepuesto = async (linea: IngresoRepuestoConRepuesto) => {
    const nombreRep = (linea.repuesto ?? linea.repuestos)?.nombre ?? 'repuesto';
    if (!confirm(`¿Quitar ${nombreRep} (${linea.cantidad}) de la orden? Se devolverá el stock.`)) return;
    const { error: delErr } = await supabase.from('ingreso_repuestos').delete().eq('id', linea.id);
    if (delErr) {
      setError(delErr.message || 'Error al quitar.');
      return;
    }
    const { data: rep } = await supabase.from('repuestos').select('stock').eq('id', linea.repuesto_id).single();
    const stockActual = (rep as { stock: number } | null)?.stock ?? 0;
    await supabase.from('repuestos').update({ stock: stockActual + linea.cantidad }).eq('id', linea.repuesto_id);
    setError(null);
    cargar();
  };

  const formatDateTime = (s: string) => new Date(s).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });
  const formatMoneda = (n: number) =>
    Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  if (loading) return <p className="text-soft-slate">Cargando…</p>;
  if (error && !ingreso) return <p className="text-soft-slate" role="alert">{error}</p>;
  if (!ingreso) return null;

  const repuestosDisponibles = repuestos.filter((r) => r.stock > 0);
  const subtotalRepuestos = lineas.reduce((s, l) => s + l.cantidad * Number(l.precio_unitario), 0);

  return (
    <div className="space-y-6">
      <div className="card rounded-card p-4 max-w-2xl">
        <h2 className="text-lg font-semibold text-soft-ink">Detalle del ingreso</h2>
        {moto && (
          <p className="text-sm text-soft-slate mt-1">
            Placa <strong className="font-mono">{moto.placa}</strong>
            {moto.propietario_nombre && ` · ${moto.propietario_nombre}`}
          </p>
        )}
        <dl className="grid gap-2 text-sm mt-3">
          <div><dt className="text-soft-slate">Fecha ingreso</dt><dd className="font-medium text-soft-ink">{formatDateTime(ingreso.fecha_ingreso)}</dd></div>
          {(ingreso.descripcion_custom || ingreso.descripcion) && (
            <div><dt className="text-soft-slate">Descripción</dt><dd className="text-soft-ink">{ingreso.descripcion_custom || ingreso.descripcion}</dd></div>
          )}
        </dl>
      </div>

      <div className="card rounded-card p-4 max-w-2xl">
        <h3 className="font-semibold text-soft-ink mb-3">Repuestos en esta orden</h3>
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-input px-3 py-2 mb-3" role="alert">{error}</p>
        )}
        <form onSubmit={añadirRepuesto} className="flex flex-wrap gap-2 items-end mb-4">
          <div className="min-w-[180px]">
            <label htmlFor="repuesto-select" className="label-field block mb-1">Repuesto</label>
            <select
              id="repuesto-select"
              value={repuestoId}
              onChange={(e) => setRepuestoId(e.target.value)}
              className="input-field"
            >
              <option value="">Seleccionar…</option>
              {repuestosDisponibles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre} (stock: {r.stock})
                </option>
              ))}
            </select>
          </div>
          <div className="w-20">
            <label htmlFor="cantidad-rep" className="label-field block mb-1">Cant.</label>
            <input
              id="cantidad-rep"
              type="number"
              min={1}
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={adding || !repuestoId} className="btn-primary">
            {adding ? 'Agregando…' : 'Añadir'}
          </button>
        </form>

        {lineas.length === 0 ? (
          <p className="text-soft-slate text-sm">No hay repuestos en esta orden.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-soft-stone text-left">
                <th className="py-2 pr-2 font-semibold text-soft-ink">Repuesto</th>
                <th className="py-2 pr-2 font-semibold text-soft-ink text-right">Cant.</th>
                <th className="py-2 pr-2 font-semibold text-soft-ink text-right">Precio unitario</th>
                <th className="py-2 font-semibold text-soft-ink text-right">Subtotal</th>
                <th className="w-16" />
              </tr>
            </thead>
            <tbody>
                {lineas.map((l) => (
                <tr key={l.id} className="border-b border-soft-stone/60">
                  <td className="py-2 pr-2 text-soft-ink">{(l.repuesto ?? l.repuestos)?.nombre ?? '—'}</td>
                  <td className="py-2 pr-2 text-right">{l.cantidad}</td>
                  <td className="py-2 pr-2 text-right">{formatMoneda(Number(l.precio_unitario))}</td>
                  <td className="py-2 text-right font-medium">{formatMoneda(l.cantidad * Number(l.precio_unitario))}</td>
                  <td className="py-2">
                    <button
                      type="button"
                      onClick={() => quitarRepuesto(l)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {lineas.length > 0 && (
          <p className="text-sm font-medium text-soft-ink mt-2">Subtotal repuestos: {formatMoneda(subtotalRepuestos)}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <a href={ingreso.moto_id ? `/historial?moto_id=${ingreso.moto_id}` : '/buscar'} className="text-sm text-soft-sage hover:underline font-medium">
          ← Volver al historial
        </a>
        <a href={`/ingresos/dar-salida?ingreso_id=${ingresoId}`} className="text-sm text-soft-sage hover:underline font-medium">
          Dar salida
        </a>
      </div>
    </div>
  );
}
