import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { MotoInsert } from '../lib/types';

/** Solo dígitos con comas: "20000" → "20,000" */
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

export interface FormRegistrarMotoProps {
  placaInicial: string;
  onGuardado?: (motoId: string) => void;
}

export default function FormRegistrarMoto({ placaInicial, onGuardado }: FormRegistrarMotoProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kilometrajeDisplay, setKilometrajeDisplay] = useState<string>('');
  const [form, setForm] = useState<MotoInsert & { placa: string }>({
    placa: placaInicial,
    propietario_nombre: '',
    propietario_telefono: '',
    propietario_cedula: '',
    propietario_email: '',
    numero_chasis: '',
    marca: '',
    modelo: '',
    color: '',
    kilometraje: null,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'kilometraje') return;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const payload: MotoInsert = {
      placa: form.placa.trim(),
      propietario_nombre: form.propietario_nombre?.trim() || null,
      propietario_telefono: form.propietario_telefono?.trim() || null,
      propietario_cedula: form.propietario_cedula?.trim() || null,
      propietario_email: form.propietario_email?.trim() || null,
      numero_chasis: form.numero_chasis?.trim() || null,
      marca: form.marca?.trim() || null,
      modelo: form.modelo?.trim() || null,
      color: form.color?.trim() || null,
      kilometraje: parseInteger(kilometrajeDisplay) ?? null,
    };
    const { data, error: err } = await supabase.from('motos').insert(payload).select('id').single();
    setLoading(false);
    if (err) {
      setError(err.message || 'Error al guardar');
      return;
    }
    if (data?.id && onGuardado) onGuardado(data.id);
    else if (data?.id) window.location.href = `/ingresos/nuevo?moto_id=${data.id}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <h2 className="text-lg font-semibold text-soft-ink">Registrar moto nueva</h2>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-input px-3 py-2" role="alert">
          {error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="placa" className="label-field">Placa</label>
          <input id="placa" name="placa" type="text" value={form.placa} onChange={handleChange} className="input-field" required autoComplete="off" />
        </div>
        <div>
          <label htmlFor="propietario_nombre" className="label-field">Nombre del propietario</label>
          <input id="propietario_nombre" name="propietario_nombre" type="text" value={form.propietario_nombre ?? ''} onChange={handleChange} className="input-field" autoComplete="name" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="propietario_cedula" className="label-field">Cédula del propietario</label>
          <input id="propietario_cedula" name="propietario_cedula" type="text" value={form.propietario_cedula ?? ''} onChange={handleChange} className="input-field" placeholder="Ej: 12345678" autoComplete="off" />
        </div>
        <div>
          <label htmlFor="numero_chasis" className="label-field">Número de chasis</label>
          <input id="numero_chasis" name="numero_chasis" type="text" value={form.numero_chasis ?? ''} onChange={handleChange} className="input-field" placeholder="Ej: JH2SC6540YK123456" autoComplete="off" />
        </div>
      </div>
      <div>
        <label htmlFor="propietario_telefono" className="label-field">Teléfono del propietario</label>
        <input id="propietario_telefono" name="propietario_telefono" type="tel" value={form.propietario_telefono ?? ''} onChange={handleChange} className="input-field" autoComplete="tel" />
      </div>
      <div>
        <label htmlFor="propietario_email" className="label-field">Correo del propietario</label>
        <input id="propietario_email" name="propietario_email" type="email" value={form.propietario_email ?? ''} onChange={handleChange} className="input-field" placeholder="Para notificar cuando esté lista" autoComplete="email" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="marca" className="label-field">Marca</label>
          <input id="marca" name="marca" type="text" value={form.marca ?? ''} onChange={handleChange} className="input-field" />
        </div>
        <div>
          <label htmlFor="modelo" className="label-field">Modelo</label>
          <input id="modelo" name="modelo" type="text" value={form.modelo ?? ''} onChange={handleChange} className="input-field" />
        </div>
        <div>
          <label htmlFor="color" className="label-field">Color</label>
          <input id="color" name="color" type="text" value={form.color ?? ''} onChange={handleChange} className="input-field" />
        </div>
      </div>
      <div className="max-w-[12rem]">
        <label htmlFor="kilometraje" className="label-field">Kilometraje</label>
        <input
          id="kilometraje"
          name="kilometraje"
          type="text"
          inputMode="numeric"
          value={kilometrajeDisplay}
          onChange={(e) => setKilometrajeDisplay(formatIntegerLive(e.target.value))}
          className="input-field"
          placeholder="Ej: 20,000"
        />
      </div>
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'Guardando…' : 'Guardar y dar ingreso'}
      </button>
    </form>
  );
}
