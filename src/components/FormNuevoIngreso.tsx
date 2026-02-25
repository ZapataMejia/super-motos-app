import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Moto, CategoriaServicio, IngresoInsert, EstadoIngreso } from '../lib/types';
import { ESTADOS_INGRESO } from '../lib/types';


const OtraCategoria = '__otra__';

/** Formato español: 1.500,50 */
function formatMoneda(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '';
  return n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

/** Parsea string en formato español (coma decimal, punto miles) o número con punto a número */
function parseMoneda(s: string): number | null {
  const t = s.trim();
  if (t === '') return null;
  // Formato US: comas como miles (50,000 o 50,000.5)
  if (t.includes(',')) {
    const withoutCommas = t.replace(/,/g, '');
    const n = parseFloat(withoutCommas);
    if (!Number.isNaN(n)) return n;
  }
  if (t.includes(',')) {
    const n = parseFloat(t.replace(/\./g, '').replace(',', '.'));
    return Number.isNaN(n) ? null : n;
  }
  if (t.includes('.')) {
    const parts = t.split('.');
    if (parts.length === 2 && /^\d{3}$/.test(parts[1])) return parseInt(parts[0] + parts[1], 10);
  }
  const n = parseFloat(t.replace(/,/g, ''));
  return Number.isNaN(n) ? null : n;
}

/** Solo dígitos, un punto o una coma */
function filterMonedaInput(value: string): string {
  const hasComma = value.includes(',');
  const hasDot = value.includes('.');
  let out = value.replace(/[^\d,.]/g, '');
  if (hasComma && hasDot) out = out.replace('.', '');
  if ((out.match(/,/g) || []).length > 1) out = out.replace(/,/g, '');
  if ((out.match(/\./g) || []).length > 1) out = out.replace(/\./g, '');
  return out;
}

/** Formatea con comas en tiempo real (miles): "50000" → "50,000", "50000.5" → "50,000.5" */
function formatMonedaLive(value: string): string {
  const cleaned = value.replace(/,/g, '');
  const dotIdx = cleaned.indexOf('.');
  const intPart = (dotIdx >= 0 ? cleaned.slice(0, dotIdx) : cleaned).replace(/\D/g, '');
  const decPart = dotIdx >= 0 ? cleaned.slice(dotIdx + 1).replace(/\D/g, '').slice(0, 2) : '';
  const formattedInt = intPart === '' ? '' : intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart ? `${formattedInt}.${decPart}` : formattedInt;
}

/** Solo dígitos, formateado con comas (para kilometraje): "20000" → "20,000" */
function formatIntegerLive(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits === '' ? '' : digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function parseInteger(s: string): number | null {
  const t = s.trim().replace(/,/g, '');
  if (t === '') return null;
  const n = parseInt(t, 10);
  return Number.isNaN(n) ? null : n;
}

export default function FormNuevoIngreso() {
  const [motoId, setMotoId] = useState<string | null>(null);
  const [moto, setMoto] = useState<Moto | null>(null);
  const [categorias, setCategorias] = useState<CategoriaServicio[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [categoriaId, setCategoriaId] = useState<string>('');
  const [otraCategoriaNombre, setOtraCategoriaNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [costoEstimado, setCostoEstimado] = useState<string>('');
  const [editingCostoEstimado, setEditingCostoEstimado] = useState<string | null>(null);
  const [estado, setEstado] = useState<EstadoIngreso>('en_espera');
  const [kilometrajeIngreso, setKilometrajeIngreso] = useState<string>('');
  const [editingKilometraje, setEditingKilometraje] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('moto_id');
    if (!id) {
      setLoading(false);
      setError('Falta el ID de la moto en la URL.');
      return;
    }
    setMotoId(id);
  }, []);

  useEffect(() => {
    if (!motoId) return;
    (async () => {
      const [motoRes, catRes] = await Promise.all([
        supabase.from('motos').select('*').eq('id', motoId).single(),
        supabase.from('categorias_servicio').select('*').order('orden', { ascending: true }),
      ]);
      if (motoRes.data) setMoto(motoRes.data as Moto);
      if (motoRes.error) setError('No se encontró la moto.');
      if (catRes.data) setCategorias((catRes.data as CategoriaServicio[]));
      setLoading(false);
    })();
  }, [motoId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motoId) return;
    setError(null);
    setSaving(true);

    let categoria_servicio_id: string | null = null;
    let descripcion_custom: string | null = null;
    if (categoriaId === OtraCategoria) {
      descripcion_custom = otraCategoriaNombre.trim() || null;
      if (descripcion_custom) {
        const { data: nuevaCat } = await supabase
          .from('categorias_servicio')
          .insert({ nombre: descripcion_custom, es_custom: true })
          .select('id')
          .single();
        if (nuevaCat?.id) categoria_servicio_id = nuevaCat.id;
      }
    } else if (categoriaId) {
      categoria_servicio_id = categoriaId;
    }

    const payload: IngresoInsert = {
      moto_id: motoId,
      categoria_servicio_id: categoria_servicio_id || null,
      descripcion_custom: descripcion_custom || null,
      descripcion: descripcion.trim() || null,
      costo_estimado: parseMoneda(editingCostoEstimado ?? costoEstimado) ?? null,
      estado,
      kilometraje_ingreso: kilometrajeIngreso === '' ? null : parseInteger(editingKilometraje ?? kilometrajeIngreso),
    };

    const { error: err } = await supabase.from('ingresos').insert(payload);
    setSaving(false);
    if (err) {
      setError(err.message || 'Error al guardar el ingreso');
      return;
    }
    window.location.href = '/buscar';
  };

  if (loading) return <p className="text-soft-slate">Cargando…</p>;
  if (error && !moto) return <p className="text-soft-slate" role="alert">{error}</p>;
  if (!moto) return null;

  return (
    <div className="space-y-6">
      <div className="card rounded-card p-4 max-w-md">
        <h2 className="text-lg font-semibold text-soft-ink">Nuevo ingreso</h2>
        <p className="text-sm text-soft-slate mt-1">
          Placa <strong className="font-mono">{moto.placa}</strong>
          {moto.propietario_nombre && ` · ${moto.propietario_nombre}`}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') e.preventDefault();
        }}
        className="space-y-4 max-w-md"
      >
        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-input px-3 py-2" role="alert">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="categoria" className="label-field">Tipo de servicio</label>
          <select id="categoria" value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className="input-field">
            <option value="">Seleccionar…</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
            <option value={OtraCategoria}>Otra (escribir abajo)</option>
          </select>
          {categoriaId === OtraCategoria && (
            <input type="text" value={otraCategoriaNombre} onChange={(e) => setOtraCategoriaNombre(e.target.value)} placeholder="Nombre del servicio" className="input-field mt-2" />
          )}
        </div>

        <div>
          <label htmlFor="descripcion" className="label-field">Descripción del trabajo</label>
          <textarea id="descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} className="input-field" placeholder="Qué se hizo o se hará" />
        </div>

        <div>
          <label htmlFor="costo_estimado" className="label-field">Costo estimado</label>
          <input
            id="costo_estimado"
            type="text"
            inputMode="decimal"
            value={editingCostoEstimado !== null ? editingCostoEstimado : (costoEstimado === '' ? '' : formatMoneda(Number(costoEstimado)))}
            onFocus={() => setEditingCostoEstimado(costoEstimado === '' ? '' : formatMonedaLive(String(costoEstimado).replace(/,/g, '')))}
            onChange={(e) => setEditingCostoEstimado(formatMonedaLive(filterMonedaInput(e.target.value)))}
            onBlur={() => {
              const n = parseMoneda(editingCostoEstimado ?? costoEstimado);
              setCostoEstimado(n != null ? String(n) : '');
              setEditingCostoEstimado(null);
            }}
            className="input-field"
            placeholder="0"
          />
          <p className="text-xs text-soft-slate mt-1">El costo real se registra al dar salida a la moto, para comparar.</p>
        </div>

        <div>
          <label htmlFor="estado" className="label-field">Estado</label>
          <select id="estado" value={estado} onChange={(e) => setEstado(e.target.value as EstadoIngreso)} className="input-field">
            {ESTADOS_INGRESO.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="kilometraje_ingreso" className="label-field">Kilometraje al ingreso</label>
          <input
            id="kilometraje_ingreso"
            type="text"
            inputMode="numeric"
            value={editingKilometraje !== null ? editingKilometraje : (kilometrajeIngreso === '' ? '' : formatIntegerLive(kilometrajeIngreso))}
            onFocus={() => setEditingKilometraje(kilometrajeIngreso === '' ? '' : formatIntegerLive(kilometrajeIngreso.replace(/,/g, '')))}
            onChange={(e) => setEditingKilometraje(formatIntegerLive(e.target.value.replace(/\D/g, '')))}
            onBlur={() => {
              const n = parseInteger(editingKilometraje ?? kilometrajeIngreso);
              setKilometrajeIngreso(n != null ? String(n) : '');
              setEditingKilometraje(null);
            }}
            className="input-field"
            placeholder="Ej: 20,000"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Guardando…' : 'Guardar ingreso'}
          </button>
          <a href="/buscar" className="btn-secondary">
            Cancelar
          </a>
        </div>
      </form>
    </div>
  );
}
