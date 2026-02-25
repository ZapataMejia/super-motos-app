import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Moto, Ingreso } from '../lib/types';
import { ESTADOS_INGRESO } from '../lib/types';
import { generarPdfHistorial, generarPdfFactura, generarPdfOrdenTrabajo } from '../lib/generar-pdf';
import type { LineaFactura } from '../lib/generar-pdf';

export default function HistorialMoto() {
  const [motoId, setMotoId] = useState<string | null>(null);
  const [moto, setMoto] = useState<Moto | null>(null);
  const [ingresos, setIngresos] = useState<Ingreso[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exportandoPdf, setExportandoPdf] = useState(false);
  const [generandoFacturaId, setGenerandoFacturaId] = useState<string | null>(null);
  const [generandoOrdenId, setGenerandoOrdenId] = useState<string | null>(null);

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
      const [motoRes, ingRes] = await Promise.all([
        supabase.from('motos').select('*').eq('id', motoId).single(),
        supabase.from('ingresos').select('*').eq('moto_id', motoId).order('fecha_ingreso', { ascending: false }),
      ]);
      if (motoRes.data) setMoto(motoRes.data as Moto);
      if (motoRes.error) setError('No se encontró la moto.');
      if (ingRes.data) setIngresos((ingRes.data as Ingreso[]));
      setLoading(false);
    })();
  }, [motoId]);

  const estadoLabel = (estado: string) => ESTADOS_INGRESO.find((e) => e.value === estado)?.label ?? estado;
  const formatDate = (s: string) => new Date(s).toLocaleDateString('es', { dateStyle: 'short' });
  const formatDateTime = (s: string) => new Date(s).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });
  const formatDateTimeLong = (s: string) =>
    new Date(s).toLocaleString('es', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const exportarPdf = async () => {
    setExportandoPdf(true);
    try {
      await generarPdfHistorial(
        { moto, ingresos },
        '/img/Logo.jpeg'
      );
    } finally {
      setExportandoPdf(false);
    }
  };

  const imprimir = () => window.print();

  const onGenerarFactura = async (i: Ingreso) => {
    setGenerandoFacturaId(i.id);
    try {
      const { data } = await supabase
        .from('ingreso_repuestos')
        .select('*, repuestos(nombre)')
        .eq('ingreso_id', i.id);
      const lineas: LineaFactura[] = (data ?? []).map((l: { cantidad: number; precio_unitario: number; repuestos?: { nombre: string } | null }) => ({
        nombre: l.repuestos?.nombre ?? '—',
        cantidad: l.cantidad,
        precio_unitario: l.precio_unitario,
      }));
      await generarPdfFactura(i, moto, lineas, '/img/Logo.jpeg');
    } finally {
      setGenerandoFacturaId(null);
    }
  };

  const onGenerarOrden = async (i: Ingreso) => {
    setGenerandoOrdenId(i.id);
    try {
      await generarPdfOrdenTrabajo(i, moto, '/img/Logo.jpeg');
    } finally {
      setGenerandoOrdenId(null);
    }
  };

  const notificarCliente = (i: Ingreso) => {
    const email = moto.propietario_email?.trim();
    if (!email) {
      alert('No hay correo del propietario para notificar. Agrégalo en el registro de la moto.');
      return;
    }
    const asunto = encodeURIComponent('Su moto está lista — Super Motos de Occidente');
    const cuerpo = encodeURIComponent(
      `Buenos días,\n\nLe informamos que su moto (placa ${moto.placa}) está lista para recoger.\n\nSaludos,\nSuper Motos de Occidente`
    );
    window.location.href = `mailto:${email}?subject=${asunto}&body=${cuerpo}`;
  };

  if (loading) return <p className="text-soft-slate">Cargando…</p>;
  if (error && !moto) return <p className="text-soft-slate" role="alert">{error}</p>;
  if (!moto) return null;

  return (
    <div className="space-y-6">
      <div className="card rounded-card p-4 max-w-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-soft-ink">Historial</h2>
            <p className="text-sm text-soft-slate mt-1">
              Placa <strong className="font-mono">{moto.placa}</strong>
              {moto.propietario_nombre && ` · ${moto.propietario_nombre}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button type="button" onClick={imprimir} className="btn-secondary text-sm">
              Imprimir
            </button>
            {ingresos.length > 0 && (
              <button
                type="button"
                onClick={exportarPdf}
                disabled={exportandoPdf}
                className="btn-primary text-sm"
              >
                {exportandoPdf ? 'Generando PDF…' : 'Exportar PDF'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3 max-w-2xl">
        {ingresos.length === 0 ? (
          <div className="card rounded-card p-8 text-center text-soft-slate">
            Aún no hay ingresos registrados para esta moto.
          </div>
        ) : (
          <ul className="space-y-3">
            {ingresos.map((i) => (
              <li key={i.id} className="card rounded-card p-4">
                <div className="flex flex-wrap items-center gap-2 text-sm mb-1">
                  <span className="text-soft-slate">Fecha y hora de ingreso:</span>
                  <span className="font-medium text-soft-ink" title={formatDateTimeLong(i.fecha_ingreso)}>
                    {formatDateTime(i.fecha_ingreso)}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-soft-sand text-soft-slate">{estadoLabel(i.estado)}</span>
                  <a
                    href={`/ingresos/detalle?ingreso_id=${i.id}`}
                    className="text-soft-sage font-medium hover:underline text-sm"
                  >
                    Repuestos
                  </a>
                  {i.estado !== 'entregado' && (
                    <a
                      href={`/ingresos/dar-salida?ingreso_id=${i.id}`}
                      className="text-soft-sage font-medium hover:underline text-sm"
                    >
                      Dar salida
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onGenerarFactura(i)}
                    disabled={generandoFacturaId !== null}
                    className="text-soft-sage font-medium hover:underline text-sm disabled:opacity-50"
                  >
                    {generandoFacturaId === i.id ? 'Generando…' : 'Factura'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onGenerarOrden(i)}
                    disabled={generandoOrdenId !== null}
                    className="text-soft-sage font-medium hover:underline text-sm disabled:opacity-50"
                  >
                    {generandoOrdenId === i.id ? 'Generando…' : 'Orden de trabajo'}
                  </button>
                  {(i.estado === 'listo_entrega' || i.estado === 'entregado') && (
                    <button
                      type="button"
                      onClick={() => notificarCliente(i)}
                      className="text-soft-sage font-medium hover:underline text-sm"
                    >
                      Notificar al cliente
                    </button>
                  )}
                </div>
                {(i.descripcion_custom || i.descripcion) && (
                  <p className="text-soft-slate mt-2 text-sm">{i.descripcion_custom || i.descripcion}</p>
                )}
                {(i.costo_real != null || i.costo_estimado != null) && (
                  <p className="text-soft-slate mt-1 text-sm">
                    {i.costo_estimado != null ? `Estimado: ${i.costo_estimado.toLocaleString('es-ES')}` : ''}
                    {i.costo_real != null && i.costo_estimado != null ? ' · ' : ''}
                    {i.costo_real != null ? `Real: ${i.costo_real.toLocaleString('es-ES')}` : ''}
                  </p>
                )}
                {i.mano_obra != null && i.mano_obra > 0 && (
                  <p className="text-soft-slate mt-1 text-sm">Mano de obra: {i.mano_obra.toLocaleString('es-ES')}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-3 print:hidden">
        <a href="/buscar" className="inline-flex text-sm text-soft-sage hover:underline font-medium">← Buscar otra placa</a>
      </div>
    </div>
  );
}
