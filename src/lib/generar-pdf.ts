import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DATOS_TALLER, fechaGeneracion } from './datos-taller';
import type { Moto, Ingreso } from './types';

const ESTADOS_LABEL: Record<string, string> = {
  en_espera: 'En espera',
  en_reparacion: 'En reparación',
  listo_entrega: 'Listo para entrega',
  entregado: 'Entregado',
};

function formatDateTime(s: string): string {
  return new Date(s).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });
}

function toDataUrl(url: string): Promise<string> {
  if (url.startsWith('data:')) return Promise.resolve(url);
  const fullUrl = url.startsWith('http') ? url : `${typeof window !== 'undefined' ? window.location.origin : ''}${url}`;
  return fetch(fullUrl)
    .then((r) => r.blob())
    .then(
      (blob) =>
        new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result as string);
          r.onerror = reject;
          r.readAsDataURL(blob);
        })
    )
    .catch(() => '');
}

export type HistorialPdfData = { moto: Moto; ingresos: Ingreso[] };

export async function generarPdfHistorial(
  data: HistorialPdfData,
  logoUrl?: string
): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 15;

  // Logo (si hay URL y se pudo cargar)
  if (logoUrl) {
    try {
      const dataUrl = await toDataUrl(logoUrl);
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', 15, 10, 22, 22);
        y = 35;
      }
    } catch {
      // seguir sin logo
    }
  }

  // Encabezado – Portada
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(DATOS_TALLER.nombre, pageW / 2, y, { align: 'center' });
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(DATOS_TALLER.eslogan, pageW / 2, y, { align: 'center' });
  y += 6;
  doc.text(`${DATOS_TALLER.ciudad} – ${DATOS_TALLER.departamento}`, pageW / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(9);
  doc.text(`Fecha de generación: ${fechaGeneracion()}`, pageW / 2, y, { align: 'center' });
  y += 12;

  // Información general del negocio (resumida)
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Datos del taller', 15, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Dirección: ${DATOS_TALLER.direccion}`, 15, y);
  y += 5;
  doc.text(`Ciudad: ${DATOS_TALLER.ciudadDosquebradas}`, 15, y);
  y += 5;
  doc.text(`Teléfono: ${DATOS_TALLER.telefono}`, 15, y);
  y += 5;
  doc.text(`Horario: ${DATOS_TALLER.horario.semana} | ${DATOS_TALLER.horario.sabado}`, 15, y);
  y += 10;

  // Historial de la moto
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Historial de la moto', 15, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Placa: ${data.moto.placa}`, 15, y);
  y += 5;
  if (data.moto.propietario_nombre) {
    doc.text(`Propietario: ${data.moto.propietario_nombre}`, 15, y);
    y += 5;
  }
  y += 3;

  if (data.ingresos.length === 0) {
    doc.text('Sin ingresos registrados.', 15, y);
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Fecha ingreso', 'Estado', 'Descripción', 'Costo est.', 'Costo real']],
      body: data.ingresos.map((i) => [
        formatDateTime(i.fecha_ingreso),
        ESTADOS_LABEL[i.estado] ?? i.estado,
        (i.descripcion_custom || i.descripcion || '').slice(0, 40) + ((i.descripcion_custom || i.descripcion || '').length > 40 ? '…' : ''),
        i.costo_estimado != null ? i.costo_estimado.toLocaleString('es-ES') : '—',
        i.costo_real != null ? i.costo_real.toLocaleString('es-ES') : '—',
      ]),
      margin: { left: 15 },
      styles: { fontSize: 8 },
      headStyles: { fillColor: [45, 90, 74], textColor: 255 },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;
  }

  // Footer en todas las páginas
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128, 128, 128);
    doc.text(
      `${DATOS_TALLER.nombre} — Documento generado el ${fechaGeneracion()} — Pág. ${p} de ${totalPages}`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    );
    doc.setTextColor(0, 0, 0);
  }

  doc.save(`historial-${data.moto.placa}.pdf`);
}

export type UltimosIngresosPdfItem = Ingreso & { moto?: { placa: string } | null };

export async function generarPdfUltimosIngresos(
  items: UltimosIngresosPdfItem[],
  logoUrl?: string
): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 15;

  if (logoUrl) {
    try {
      const dataUrl = await toDataUrl(logoUrl);
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', 15, 10, 22, 22);
        y = 35;
      }
    } catch {
      //
    }
  }

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(DATOS_TALLER.nombre, pageW / 2, y, { align: 'center' });
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(DATOS_TALLER.eslogan, pageW / 2, y, { align: 'center' });
  y += 6;
  doc.text(`${DATOS_TALLER.ciudad} – ${DATOS_TALLER.departamento}`, pageW / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(9);
  doc.text(`Fecha de generación: ${fechaGeneracion()}`, pageW / 2, y, { align: 'center' });
  y += 12;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Datos del taller', 15, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Dirección: ${DATOS_TALLER.direccion}`, 15, y);
  y += 5;
  doc.text(`Teléfono: ${DATOS_TALLER.telefono}`, 15, y);
  y += 8;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Últimos ingresos', 15, y);
  y += 7;

  if (items.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.text('No hay ingresos para mostrar.', 15, y);
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Placa', 'Fecha', 'Estado', 'Descripción', 'Costo est.', 'Costo real']],
      body: items.map((i) => [
        i.moto?.placa ?? '—',
        formatDateTime(i.fecha_ingreso),
        ESTADOS_LABEL[i.estado] ?? i.estado,
        (i.descripcion_custom || i.descripcion || '').slice(0, 35) + ((i.descripcion_custom || i.descripcion || '').length > 35 ? '…' : ''),
        i.costo_estimado != null ? i.costo_estimado.toLocaleString('es-ES') : '—',
        i.costo_real != null ? i.costo_real.toLocaleString('es-ES') : '—',
      ]),
      margin: { left: 15 },
      styles: { fontSize: 8 },
      headStyles: { fillColor: [45, 90, 74], textColor: 255 },
    });
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(128, 128, 128);
    doc.text(
      `${DATOS_TALLER.nombre} — Documento generado el ${fechaGeneracion()} — Pág. ${p} de ${totalPages}`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    );
    doc.setTextColor(0, 0, 0);
  }

  doc.save(`ultimos-ingresos-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export type LineaFactura = { nombre: string; cantidad: number; precio_unitario: number };

export async function generarPdfFactura(
  ingreso: Ingreso,
  moto: Moto,
  lineas: LineaFactura[],
  logoUrl?: string
): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 15;

  if (logoUrl) {
    try {
      const dataUrl = await toDataUrl(logoUrl);
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', 15, 10, 22, 22);
        y = 35;
      }
    } catch {
      //
    }
  }

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURA', 15, y);
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(DATOS_TALLER.nombre, 15, y);
  y += 5;
  doc.text(`Fecha: ${fechaGeneracion()}`, 15, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.text('Cliente / Moto', 15, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.text(`Placa: ${moto.placa}`, 15, y);
  y += 5;
  if (moto.propietario_nombre) {
    doc.text(`Propietario: ${moto.propietario_nombre}`, 15, y);
    y += 5;
  }
  doc.text(`Fecha ingreso: ${formatDateTime(ingreso.fecha_ingreso)}`, 15, y);
  y += 8;

  const subtotalRep = lineas.reduce((s, l) => s + l.cantidad * l.precio_unitario, 0);
  const manoObra = ingreso.mano_obra ?? 0;
  const total = subtotalRep + manoObra;

  if (lineas.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Repuesto', 'Cant.', 'P. unit.', 'Subtotal']],
      body: lineas.map((l) => [
        l.nombre.slice(0, 35) + (l.nombre.length > 35 ? '…' : ''),
        String(l.cantidad),
        l.precio_unitario.toLocaleString('es-ES'),
        (l.cantidad * l.precio_unitario).toLocaleString('es-ES'),
      ]),
      margin: { left: 15 },
      styles: { fontSize: 9 },
      headStyles: { fillColor: [45, 90, 74], textColor: 255 },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;
  }
  doc.setFont('helvetica', 'normal');
  if (lineas.length > 0) {
    doc.text(`Subtotal repuestos: ${subtotalRep.toLocaleString('es-ES')}`, 15, y);
    y += 6;
  }
  if (manoObra > 0) {
    doc.text(`Mano de obra: ${manoObra.toLocaleString('es-ES')}`, 15, y);
    y += 6;
  }
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL: ${total.toLocaleString('es-ES')}`, 15, y + 2);

  y = doc.internal.pageSize.getHeight() - 20;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(128, 128, 128);
  doc.text(`${DATOS_TALLER.nombre} — ${fechaGeneracion()}`, pageW / 2, y, { align: 'center' });
  doc.setTextColor(0, 0, 0);

  doc.save(`factura-${moto.placa}-${ingreso.id.slice(0, 8)}.pdf`);
}

export async function generarPdfOrdenTrabajo(
  ingreso: Ingreso,
  moto: Moto,
  logoUrl?: string
): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  let y = 15;

  if (logoUrl) {
    try {
      const dataUrl = await toDataUrl(logoUrl);
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', 15, 10, 22, 22);
        y = 35;
      }
    } catch {
      //
    }
  }

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('ORDEN DE TRABAJO', 15, y);
  y += 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(DATOS_TALLER.nombre, 15, y);
  y += 5;
  doc.text(`Fecha: ${fechaGeneracion()}`, 15, y);
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.text('Datos del cliente y moto', 15, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.text(`Placa: ${moto.placa}`, 15, y);
  y += 5;
  if (moto.propietario_nombre) {
    doc.text(`Propietario: ${moto.propietario_nombre}`, 15, y);
    y += 5;
  }
  if (moto.propietario_telefono) {
    doc.text(`Teléfono: ${moto.propietario_telefono}`, 15, y);
    y += 5;
  }
  if (moto.marca || moto.modelo) {
    doc.text(`Moto: ${[moto.marca, moto.modelo].filter(Boolean).join(' ')}`, 15, y);
    y += 5;
  }
  y += 5;

  doc.setFont('helvetica', 'bold');
  doc.text('Trabajos a realizar', 15, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  const desc = ingreso.descripcion_custom || ingreso.descripcion || 'Sin descripción detallada.';
  const lineasDesc = doc.splitTextToSize(desc, pageW - 30);
  doc.text(lineasDesc, 15, y);
  y += lineasDesc.length * 5 + 8;

  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(`${DATOS_TALLER.nombre} — Orden de trabajo — ${fechaGeneracion()}`, pageW / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
  doc.setTextColor(0, 0, 0);

  doc.save(`orden-trabajo-${moto.placa}-${ingreso.id.slice(0, 8)}.pdf`);
}
