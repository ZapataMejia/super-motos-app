import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Ingreso, Moto } from '../lib/types';
import { ESTADOS_INGRESO } from '../lib/types';

function formatMoneda(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '';
  return n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function parseMoneda(s: string): number | null {
  const t = s.trim();
  if (t === '') return null;
  if (t.includes(',')) {
    const n = parseFloat(t.replace(/,/g, ''));
    if (!Number.isNaN(n)) return n;
  }
  const n = parseFloat(t.replace(/,/g, ''));
  return Number.isNaN(n) ? null : n;
}

function filterMonedaInput(value: string): string {
  let out = value.replace(/[^\d,.]/g, '');
  if ((out.match(/,/g) || []).length > 1) out = out.replace(/,/g, '');
  if ((out.match(/\./g) || []).length > 1) out = out.replace(/\./g, '');
  return out;
}

function formatMonedaLive(value: string): string {
  const cleaned = value.replace(/,/g, '');
  const dotIdx = cleaned.indexOf('.');
  const intPart = (dotIdx >= 0 ? cleaned.slice(0, dotIdx) : cleaned).replace(/\D/g, '');
  const decPart = dotIdx >= 0 ? cleaned.slice(dotIdx + 1).replace(/\D/g, '').slice(0, 2) : '';
  const formattedInt = intPart === '' ? '' : intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart ? `${formattedInt}.${decPart}` : formattedInt;
}

const estadoLabel = (estado: string) => ESTADOS_INGRESO.find((e) => e.value === estado)?.label ?? estado;
const formatDateTime = (s: string) => new Date(s).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });

export default function FormDarSalida() {
  const [ingresoId, setIngresoId] = useState<string | null>(null);
  const [ingreso, setIngreso] = useState<Ingreso | null>(null);
  const [moto, setMoto] = useState<Moto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [costoReal, setCostoReal] = useState<string>('');
  const [editingCostoReal, setEditingCostoReal] = useState<string | null>(null);
  const [manoObra, setManoObra] = useState<string>('');
  const [editingManoObra, setEditingManoObra] = useState<string | null>(null);
  const [estado, setEstado] = useState<string>('entregado');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('ingreso_id');
    if (!id) {
      setLoading(false);
      setError('Falta el ID del ingreso en la URL.');
      return;
    }
    setIngresoId(id);
  }, []);

  useEffect(() => {
    if (!ingresoId) return;
    (async () => {
      const { data: ing, error: ingErr } = await supabase
        .from('ingresos')
        .select('*')
        .eq('id', ingresoId)
        .single();
      if (ingErr || !ing) {
        setError('No se encontró el ingreso.');
        setLoading(false);
        return;
      }
      setIngreso(ing as Ingreso);
      if (ing.costo_real != null) setCostoReal(String(ing.costo_real));
      if ((ing as Ingreso).mano_obra != null) setManoObra(String((ing as Ingreso).mano_obra));
      setEstado(ing.estado);

      const { data: m } = await supabase.from('motos').select('*').eq('id', (ing as Ingreso).moto_id).single();
      if (m) setMoto(m as Moto);
      setLoading(false);
    })();
  }, [ingresoId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingresoId) return;
    setError(null);
    setSaving(true);
    const costoRealNum = parseMoneda(editingCostoReal ?? costoReal);
    const manoObraNum = parseMoneda(editingManoObra ?? manoObra);
    const updates: { costo_real: number | null; mano_obra: number | null; estado: string; fecha_entrega?: string } = {
      costo_real: costoRealNum,
      mano_obra: manoObraNum,
      estado,
    };
    if (estado === 'entregado') updates.fecha_entrega = new Date().toISOString();

    const { error: err } = await supabase.from('ingresos').update(updates).eq('id', ingresoId);
    setSaving(false);
    if (err) {
      setError(err.message || 'Error al guardar.');
      return;
    }
    if (moto) window.location.href = `/historial?moto_id=${ingreso.moto_id}`;
    else window.location.href = '/buscar';
  };

  if (loading) return <p className="text-soft-slate">Cargando…</p>;
  if (error && !ingreso) return <p className="text-soft-slate" role="alert">{error}</p>;
  if (!ingreso) return null;

  return (
    <div className="space-y-6">
      <div className="card rounded-card p-4 max-w-lg">
        <h2 className="text-lg font-semibold text-soft-ink">Dar salida a la moto</h2>
        <p className="text-sm text-soft-slate mt-1">
          Registra el costo real para comparar con el estimado y cerrar el ingreso.
        </p>
      </div>

      <div className="card rounded-card p-4 max-w-lg space-y-3">
        {moto && (
          <p className="text-sm text-soft-slate">
            Placa <strong className="font-mono text-soft-ink">{moto.placa}</strong>
            {moto.propietario_nombre && ` · ${moto.propietario_nombre}`}
          </p>
        )}
        <dl className="grid gap-2 text-sm">
          <div><dt className="text-soft-slate">Fecha de ingreso</dt><dd className="font-medium text-soft-ink">{formatDateTime(ingreso.fecha_ingreso)}</dd></div>
          {(ingreso.descripcion_custom || ingreso.descripcion) && (
            <div><dt className="text-soft-slate">Descripción</dt><dd className="text-soft-ink">{ingreso.descripcion_custom || ingreso.descripcion}</dd></div>
          )}
          <div><dt className="text-soft-slate">Costo estimado</dt><dd className="font-medium text-soft-ink">{ingreso.costo_estimado != null ? formatMoneda(ingreso.costo_estimado) : '—'}</dd></div>
        </dl>
      </div>

      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        className="space-y-4 max-w-lg"
      >
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-input px-3 py-2" role="alert">{error}</p>
        )}

        <div>
          <label htmlFor="costo_real" className="label-field">Costo real</label>
          <input
            id="costo_real"
            type="text"
            inputMode="decimal"
            value={editingCostoReal !== null ? editingCostoReal : (costoReal === '' ? '' : formatMoneda(Number(costoReal)))}
            onFocus={() => setEditingCostoReal(costoReal === '' ? '' : formatMonedaLive(String(costoReal).replace(/,/g, '')))}
            onChange={(e) => setEditingCostoReal(formatMonedaLive(filterMonedaInput(e.target.value)))}
            onBlur={() => {
              const n = parseMoneda(editingCostoReal ?? costoReal);
              setCostoReal(n != null ? String(n) : '');
              setEditingCostoReal(null);
            }}
            className="input-field"
            placeholder="Ej: 50,000"
          />
          <p className="text-xs text-soft-slate mt-1">Para comparar con el costo estimado.</p>
        </div>

        <div>
          <label htmlFor="estado" className="label-field">Estado</label>
          <select id="estado" value={estado} onChange={(e) => setEstado(e.target.value)} className="input-field">
            {ESTADOS_INGRESO.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mano_obra" className="label-field">Mano de obra</label>
          <input
            id="mano_obra"
            type="text"
            inputMode="decimal"
            value={editingManoObra !== null ? editingManoObra : (manoObra === '' ? '' : formatMoneda(Number(manoObra)))}
            onFocus={() => setEditingManoObra(manoObra === '' ? '' : formatMonedaLive(String(manoObra).replace(/,/g, '')))}
            onChange={(e) => setEditingManoObra(formatMonedaLive(filterMonedaInput(e.target.value)))}
            onBlur={() => {
              const n = parseMoneda(editingManoObra ?? manoObra);
              setManoObra(n != null ? String(n) : '');
              setEditingManoObra(null);
            }}
            className="input-field"
            placeholder="Ej: 30,000"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Guardando…' : 'Guardar y dar salida'}
          </button>
          <a href={moto ? `/historial?moto_id=${ingreso.moto_id}` : '/buscar'} className="btn-secondary">
            Cancelar
          </a>
        </div>
      </form>
    </div>
  );
}
