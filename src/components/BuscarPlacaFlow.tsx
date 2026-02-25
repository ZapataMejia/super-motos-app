import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Moto } from '../lib/types';
import BuscadorPlaca from './BuscadorPlaca';
import FormRegistrarMoto from './FormRegistrarMoto';

type Estado = 'idle' | 'loading' | 'not_found' | 'found' | 'error';

const SUPABASE_PLACEHOLDER =
  typeof import.meta.env.PUBLIC_SUPABASE_URL === 'string' &&
  (import.meta.env.PUBLIC_SUPABASE_URL.includes('placeholder') || !import.meta.env.PUBLIC_SUPABASE_URL);

/** Moto de ejemplo para modo demo cuando no hay Supabase configurado */
function motoDemo(placa: string): Moto {
  const now = new Date().toISOString();
  return {
    id: 'demo-moto-id',
    placa,
    propietario_nombre: 'Cliente demo',
    propietario_cedula: '12345678',
    propietario_telefono: '+34 600 000 000',
    propietario_email: 'cliente@ejemplo.com',
    numero_chasis: 'JH2SC6540YK123456',
    marca: 'Honda',
    modelo: 'CB 500',
    color: 'Rojo',
    kilometraje: 15000,
    created_at: now,
    updated_at: now,
  };
}

export default function BuscarPlacaFlow() {
  const [estado, setEstado] = useState<Estado>('idle');
  const [moto, setMoto] = useState<Moto | null>(null);
  const [motosEncontradas, setMotosEncontradas] = useState<Moto[]>([]);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [mensajeError, setMensajeError] = useState('');

  const handleBuscar = async (termino: string) => {
    setTerminoBusqueda(termino);
    setEstado('loading');
    setMensajeError('');
    const t = termino.trim().replace(/\*/g, '').replace(/"/g, '');
    if (!t) return;

    if (SUPABASE_PLACEHOLDER) {
      await new Promise((r) => setTimeout(r, 400));
      if (t.toUpperCase() === 'LDV25G' || t.toUpperCase() === 'DEMO' || t === '12345678' || t === 'JH2SC6540YK123456') {
        setMoto(motoDemo(t.toUpperCase() === 'LDV25G' || t.toUpperCase() === 'DEMO' ? t : 'LDV25G'));
        setMotosEncontradas([]);
        setEstado('found');
      } else {
        setMoto(null);
        setMotosEncontradas([]);
        setEstado('not_found');
      }
      return;
    }

    const pattern = `*${t}*`;
    const { data, error } = await supabase
      .from('motos')
      .select('*')
      .or(`placa.ilike."${pattern}",propietario_cedula.ilike."${pattern}",numero_chasis.ilike."${pattern}"`);

    if (error) {
      setMensajeError(error.message || 'No se pudo conectar. Revisa la consola.');
      setEstado('error');
      return;
    }
    const lista = (data ?? []) as Moto[];
    if (lista.length === 0) {
      setMoto(null);
      setMotosEncontradas([]);
      setEstado('not_found');
    } else if (lista.length === 1) {
      setMoto(lista[0]);
      setMotosEncontradas([]);
      setEstado('found');
    } else {
      setMoto(null);
      setMotosEncontradas(lista);
      setEstado('found');
    }
  };

  const handleGuardado = (motoId: string) => {
    window.location.href = `/ingresos/nuevo?moto_id=${motoId}`;
  };

  const volver = () => {
    setEstado('idle');
    setMoto(null);
    setMotosEncontradas([]);
    setTerminoBusqueda('');
    setMensajeError('');
  };

  /** Usar modo demo con el término ya buscado (cuando falla la conexión a Supabase) */
  const probarModoDemo = () => {
    setEstado('loading');
    setMensajeError('');
    const t = terminoBusqueda.trim();
    setTimeout(() => {
      if (t === 'LDV25G' || t === 'DEMO' || t === '12345678' || t === 'JH2SC6540YK123456') {
        setMoto(motoDemo(t === 'LDV25G' || t === 'DEMO' ? t : 'LDV25G'));
        setMotosEncontradas([]);
        setEstado('found');
      } else {
        setMoto(null);
        setMotosEncontradas([]);
        setEstado('not_found');
      }
    }, 300);
  };

  const seleccionarMoto = (m: Moto) => {
    setMoto(m);
    setMotosEncontradas([]);
    setEstado('found');
  };

  return (
    <div className="space-y-6">
      {estado === 'idle' && (
        <>
          <BuscadorPlaca onBuscar={handleBuscar} />
          {SUPABASE_PLACEHOLDER && (
            <p className="text-sm text-soft-slate rounded-input bg-soft-sand/60 border border-soft-stone/80 p-3">
              <strong className="text-soft-ink">Modo demo</strong> (sin base de datos). Prueba: <kbd className="px-1.5 py-0.5 rounded bg-white border border-soft-stone text-soft-ink font-mono text-xs">LDV25G</kbd>, <kbd className="px-1.5 py-0.5 rounded bg-white border border-soft-stone text-soft-ink font-mono text-xs">DEMO</kbd>, <kbd className="px-1.5 py-0.5 rounded bg-white border border-soft-stone text-soft-ink font-mono text-xs">12345678</kbd> (cédula) o <kbd className="px-1.5 py-0.5 rounded bg-white border border-soft-stone text-soft-ink font-mono text-xs">JH2SC6540YK123456</kbd> (chasis) para ver una moto; cualquier otro valor para registrar nueva.
            </p>
          )}
        </>
      )}

      {estado === 'loading' && (
        <p className="text-soft-slate">Buscando placa…</p>
      )}

      {estado === 'error' && (
        <div className="rounded-card border border-red-200 bg-red-50 p-5 space-y-3">
          <h2 className="font-semibold text-red-800">Error al buscar</h2>
          <p className="text-sm text-red-700">{mensajeError}</p>
          {mensajeError.includes('fetch') ? (
            <p className="text-sm text-soft-slate">
              Suele deberse a: URL o clave de Supabase incorrectas en <code className="text-soft-ink bg-white px-1 rounded">.env</code>, proyecto en supabase.com pausado, o sin conexión a internet. Revisa <code className="text-soft-ink bg-white px-1 rounded">.env.example</code> y el panel de Supabase.
            </p>
          ) : (
            <p className="text-sm text-soft-slate">
              Revisa <code className="text-soft-ink bg-white px-1 rounded">.env</code> (<code className="text-soft-ink bg-white px-1 rounded">PUBLIC_SUPABASE_URL</code>, <code className="text-soft-ink bg-white px-1 rounded">PUBLIC_SUPABASE_ANON_KEY</code>).
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" onClick={probarModoDemo} className="btn-primary text-sm">
              Probar en modo demo
            </button>
            <button
              type="button"
              onClick={volver}
              className="text-sm text-soft-sage hover:underline font-medium"
            >
              ← Volver a buscar
            </button>
          </div>
        </div>
      )}

      {estado === 'not_found' && (
        <div className="space-y-4">
          <p className="text-soft-slate">
            No hay ninguna moto con ese criterio (<strong className="text-soft-ink font-mono">{terminoBusqueda}</strong>). Regístrala para dar ingreso.
          </p>
          <FormRegistrarMoto placaInicial={terminoBusqueda} onGuardado={handleGuardado} />
          <button type="button" onClick={volver} className="text-sm text-soft-sage hover:underline font-medium">
            ← Buscar otra
          </button>
        </div>
      )}

      {estado === 'found' && motosEncontradas.length > 0 && (
        <div className="space-y-4">
          <p className="text-soft-slate">
            Se encontraron <strong>{motosEncontradas.length}</strong> moto(s). Elige una:
          </p>
          <ul className="space-y-2 max-w-md">
            {motosEncontradas.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => seleccionarMoto(m)}
                  className="card-hover w-full text-left p-4 rounded-card flex flex-wrap items-center gap-3"
                >
                  <span className="font-mono font-medium text-soft-ink">{m.placa}</span>
                  {m.propietario_nombre && <span className="text-soft-slate text-sm">{m.propietario_nombre}</span>}
                  {m.propietario_cedula && <span className="text-soft-slate text-sm">CC {m.propietario_cedula}</span>}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={volver} className="text-sm text-soft-sage hover:underline font-medium">
            ← Buscar otra
          </button>
        </div>
      )}

      {estado === 'found' && moto && motosEncontradas.length === 0 && (
        <div className="space-y-4">
          <div className="card rounded-card p-5 sm:p-6 max-w-md">
            <h2 className="text-lg font-semibold text-soft-ink mb-4">Moto encontrada</h2>
            <dl className="grid gap-3 text-sm">
              <div><dt className="text-soft-slate">Placa</dt><dd className="font-medium text-soft-ink font-mono">{moto.placa}</dd></div>
              {moto.propietario_nombre && <div><dt className="text-soft-slate">Propietario</dt><dd className="text-soft-ink">{moto.propietario_nombre}</dd></div>}
              {moto.propietario_cedula && <div><dt className="text-soft-slate">Cédula</dt><dd className="text-soft-ink">{moto.propietario_cedula}</dd></div>}
              {moto.propietario_telefono && <div><dt className="text-soft-slate">Teléfono</dt><dd className="text-soft-ink">{moto.propietario_telefono}</dd></div>}
              {moto.propietario_email && <div><dt className="text-soft-slate">Correo</dt><dd className="text-soft-ink">{moto.propietario_email}</dd></div>}
              {moto.numero_chasis && <div><dt className="text-soft-slate">Chasis</dt><dd className="text-soft-ink font-mono text-xs">{moto.numero_chasis}</dd></div>}
              {moto.marca && <div><dt className="text-soft-slate">Marca / modelo</dt><dd className="text-soft-ink">{moto.marca} {moto.modelo ?? ''}</dd></div>}
              {moto.color && <div><dt className="text-soft-slate">Color</dt><dd className="text-soft-ink">{moto.color}</dd></div>}
              {moto.kilometraje != null && <div><dt className="text-soft-slate">Kilometraje</dt><dd className="text-soft-ink">{moto.kilometraje.toLocaleString()}</dd></div>}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={`/ingresos/nuevo?moto_id=${moto.id}`} className="btn-primary">
                Dar ingreso
              </a>
              <a href={`/historial?moto_id=${moto.id}`} className="btn-secondary">
                Ver historial
              </a>
            </div>
          </div>
          <button type="button" onClick={volver} className="text-sm text-soft-sage hover:underline font-medium">
            ← Buscar otra
          </button>
        </div>
      )}
    </div>
  );
}
