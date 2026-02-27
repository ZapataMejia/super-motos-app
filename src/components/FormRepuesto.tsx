import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Repuesto, RepuestoInsert } from '../lib/types';

function formatMonedaLive(value: string): string {
  const cleaned = value.replace(/,/g, '');
  const dotIdx = cleaned.indexOf('.');
  const intPart = (dotIdx >= 0 ? cleaned.slice(0, dotIdx) : cleaned).replace(/\D/g, '');
  const decPart = dotIdx >= 0 ? cleaned.slice(dotIdx + 1).replace(/\D/g, '').slice(0, 2) : '';
  const formattedInt = intPart === '' ? '' : intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return decPart ? `${formattedInt}.${decPart}` : formattedInt;
}

function parseMoneda(s: string): number | null {
  let t = s.trim().replace(/\s/g, '');
  if (t === '') return null;
  // Quitar punto como separador de miles (ej. 25.000 o 1.234.567)
  while (/\d\.\d{3}(?:\D|$)/.test(t)) t = t.replace(/(\d)\.(\d{3})(?=\D|$)/, '$1$2');
  t = t.replace(',', '.');
  const n = parseFloat(t);
  return Number.isNaN(n) ? null : n;
}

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

export interface FormRepuestoProps {
  repuesto?: Repuesto | null;
  onGuardado: () => void;
  onCancelar: () => void;
}

export default function FormRepuesto({ repuesto, onGuardado, onCancelar }: FormRepuestoProps) {
  const isEdit = !!repuesto;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codigoBarras, setCodigoBarras] = useState(repuesto?.codigo_barras ?? '');
  const [nombre, setNombre] = useState(repuesto?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(repuesto?.descripcion ?? '');
  const [precioDisplay, setPrecioDisplay] = useState(
    repuesto != null ? repuesto.precio_unitario.toLocaleString('es-ES') : ''
  );
  const [stockDisplay, setStockDisplay] = useState(
    repuesto != null ? repuesto.stock.toLocaleString('es-ES') : ''
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const payload: RepuestoInsert = {
      codigo_barras: codigoBarras.trim() || null,
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      precio_unitario: parseMoneda(precioDisplay) ?? 0,
      stock: parseInteger(stockDisplay) ?? 0,
    };
    if (isEdit && repuesto) {
      const { error: err } = await supabase.from('repuestos').update(payload).eq('id', repuesto.id);
      setLoading(false);
      if (err) {
        setError(err.message || 'Error al actualizar');
        return;
      }
      onGuardado();
    } else {
      const { error: err } = await supabase.from('repuestos').insert(payload);
      setLoading(false);
      if (err) {
        setError(err.message || 'Error al guardar');
        return;
      }
      onGuardado();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-input px-3 py-2" role="alert">
          {error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="repuesto-codigo" className="label-field">Código de barras</label>
          <input
            id="repuesto-codigo"
            type="text"
            value={codigoBarras}
            onChange={(e) => setCodigoBarras(e.target.value)}
            className="input-field"
            placeholder="Opcional"
            autoComplete="off"
          />
        </div>
        <div>
          <label htmlFor="repuesto-nombre" className="label-field">Nombre *</label>
          <input
            id="repuesto-nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="input-field"
            required
            autoComplete="off"
          />
        </div>
      </div>
      <div>
        <label htmlFor="repuesto-descripcion" className="label-field">Descripción</label>
        <input
          id="repuesto-descripcion"
          type="text"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          className="input-field"
          placeholder="Opcional"
          autoComplete="off"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="repuesto-precio" className="label-field">Precio unitario</label>
          <input
            id="repuesto-precio"
            type="text"
            inputMode="decimal"
            value={precioDisplay}
            onChange={(e) => setPrecioDisplay(formatMonedaLive(e.target.value))}
            className="input-field"
            placeholder="Ej: 25,000"
          />
        </div>
        <div>
          <label htmlFor="repuesto-stock" className="label-field">Stock</label>
          <input
            id="repuesto-stock"
            type="text"
            inputMode="numeric"
            value={stockDisplay}
            onChange={(e) => setStockDisplay(formatIntegerLive(e.target.value))}
            className="input-field"
            placeholder="Ej: 10"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Agregar repuesto'}
        </button>
        <button type="button" onClick={onCancelar} className="btn-secondary">
          Cancelar
        </button>
      </div>
    </form>
  );
}
