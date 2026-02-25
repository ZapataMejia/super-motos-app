import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Ingreso, Moto } from '../lib/types';
import { ESTADOS_INGRESO } from '../lib/types';
import { generarPdfUltimosIngresos } from '../lib/generar-pdf';

type Stats = {
  ingresosHoy: number;
  ingresosSemana: number;
  motosEnTaller: number;
  ultimosIngresos: (Ingreso & { moto?: Moto | null })[];
};

const estadoLabel = (estado: string) => ESTADOS_INGRESO.find((e) => e.value === estado)?.label ?? estado;
const formatDate = (s: string) => new Date(s).toLocaleDateString('es', { dateStyle: 'short' });
const formatDateTime = (s: string) => new Date(s).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportandoPdf, setExportandoPdf] = useState(false);

  useEffect(() => {
    (async () => {
      const now = new Date();
      const hoyInicio = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const hoyFin = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).toISOString();
      const hace7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const [ingresosHoyRes, ingresosSemanaRes, ingresosAbiertosRes, ultimosRes] = await Promise.all([
        supabase.from('ingresos').select('id', { count: 'exact', head: true }).gte('fecha_ingreso', hoyInicio).lte('fecha_ingreso', hoyFin),
        supabase.from('ingresos').select('id', { count: 'exact', head: true }).gte('fecha_ingreso', hace7d),
        supabase.from('ingresos').select('id', { count: 'exact', head: true }).neq('estado', 'entregado'),
        supabase.from('ingresos').select('*').order('fecha_ingreso', { ascending: false }).limit(8),
      ]);

      if (ingresosHoyRes.error || ingresosSemanaRes.error || ingresosAbiertosRes.error || ultimosRes.error) {
        setError('No se pudo cargar el dashboard. Revisa la conexión.');
        setLoading(false);
        return;
      }

      const ingresosConMoto = ultimosRes.data || [];
      const motoIds = [...new Set((ingresosConMoto as Ingreso[]).map((i) => i.moto_id))];
      const motosRes = motoIds.length
        ? await supabase.from('motos').select('id, placa, propietario_nombre').in('id', motoIds)
        : { data: [] };
      const motosMap = new Map((motosRes.data || []).map((m: { id: string; placa: string; propietario_nombre: string | null }) => [m.id, m]));

      const ultimos = (ingresosConMoto as Ingreso[]).map((row) => ({
        ...row,
        moto: motosMap.get(row.moto_id) ?? null,
      }));

      setStats({
        ingresosHoy: ingresosHoyRes.count ?? 0,
        ingresosSemana: ingresosSemanaRes.count ?? 0,
        motosEnTaller: ingresosAbiertosRes.count ?? 0,
        ultimosIngresos: ultimos as (Ingreso & { moto?: Moto | null })[],
      });
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card rounded-card h-24 animate-pulse bg-soft-sand/50" />
          ))}
        </div>
        <div className="card rounded-card h-64 animate-pulse bg-soft-sand/50" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card rounded-card p-6 border-amber-200 bg-amber-50">
        <p className="text-amber-800">{error}</p>
        <p className="text-sm text-amber-700 mt-1">Configura Supabase o usa la app en modo demo desde Buscar placa.</p>
      </div>
    );
  }

  const s = stats!;

  const exportarPdf = async () => {
    setExportandoPdf(true);
    try {
      await generarPdfUltimosIngresos(s.ultimosIngresos, '/img/Logo.jpeg');
    } finally {
      setExportandoPdf(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card rounded-card p-5 sm:p-6">
          <p className="text-sm font-medium text-soft-slate">Ingresos hoy</p>
          <p className="text-2xl sm:text-3xl font-bold text-soft-ink mt-1">{s.ingresosHoy}</p>
        </div>
        <div className="card rounded-card p-5 sm:p-6">
          <p className="text-sm font-medium text-soft-slate">Esta semana</p>
          <p className="text-2xl sm:text-3xl font-bold text-soft-ink mt-1">{s.ingresosSemana}</p>
        </div>
        <div className="card rounded-card p-5 sm:p-6">
          <p className="text-sm font-medium text-soft-slate">Motos en taller</p>
          <p className="text-2xl sm:text-3xl font-bold text-soft-sage mt-1">{s.motosEnTaller}</p>
        </div>
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold text-soft-ink">Últimos ingresos</h2>
          {s.ultimosIngresos.length > 0 && (
            <button
              type="button"
              onClick={exportarPdf}
              disabled={exportandoPdf}
              className="btn-secondary text-sm"
            >
              {exportandoPdf ? 'Generando PDF…' : 'Exportar PDF'}
            </button>
          )}
        </div>
        {s.ultimosIngresos.length === 0 ? (
          <div className="card rounded-card p-8 text-center text-soft-slate">
            Aún no hay ingresos. Busca una placa y registra el primero.
          </div>
        ) : (
          <ul className="space-y-3">
            {s.ultimosIngresos.map((i) => {
              const moto = i.moto;
              const placa = moto?.placa ?? '—';
              return (
                <li key={i.id}>
                  <a
                    href={`/historial?moto_id=${i.moto_id}`}
                    className="card-hover flex flex-wrap items-center gap-3 p-4 rounded-card"
                  >
                    <span className="font-mono font-medium text-soft-ink">{placa}</span>
                    <span className="px-2 py-0.5 rounded-md bg-soft-sand text-soft-slate text-sm">{estadoLabel(i.estado)}</span>
                    <span className="text-sm text-soft-slate">{formatDateTime(i.fecha_ingreso)}</span>
                    {i.descripcion_custom || i.descripcion ? (
                      <span className="text-sm text-soft-slate truncate max-w-[200px]">{i.descripcion_custom || i.descripcion}</span>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
