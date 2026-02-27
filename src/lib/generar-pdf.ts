import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DATOS_TALLER, fechaGeneracion } from './datos-taller';
import type { Moto, Ingreso } from './types';

const MARGIN = 20;
const LOGO_SIZE = 28;
const LOGO_TOP = 18;
const SPACE_AFTER_LOGO = 8;
const HEADER_LINE_COLOR: [number, number, number] = [45, 90, 74];

/** Devuelve la posición Y después del encabezado (logo + espacio). Si hay logo, deja margen; si no, empieza más arriba. */
async function drawHeader(
  doc: jsPDF,
  logoUrl: string | undefined,
  options?: { titulo?: string; subtitulo?: string }
): Promise<number> {
  const pageW = doc.internal.pageSize.getWidth();
  let y = MARGIN;

  if (logoUrl) {
    try {
      const dataUrl = await toDataUrl(logoUrl);
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', MARGIN, LOGO_TOP, LOGO_SIZE, LOGO_SIZE);
        y = LOGO_TOP + LOGO_SIZE + SPACE_AFTER_LOGO;
        if (options?.titulo) {
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(30, 30, 30);
          doc.text(options.titulo, pageW - MARGIN, LOGO_TOP + LOGO_SIZE / 2 + 2, { align: 'right' });
          if (options.subtitulo) {
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(80, 80, 80);
            doc.text(options.subtitulo, pageW - MARGIN, LOGO_TOP + LOGO_SIZE / 2 + 8, { align: 'right' });
          }
          doc.setTextColor(0, 0, 0);
        }
      } else {
        y = MARGIN + 8;
      }
    } catch {
      y = MARGIN + 8;
    }
  } else {
    y = MARGIN + 8;
  }

  doc.setDrawColor(...HEADER_LINE_COLOR);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y + 2, pageW - MARGIN, y + 2);
  return y + 8;
}

const ESTADOS_LABEL: Record<string, string> = {
  en_espera: 'En espera',
  en_reparacion: 'En reparación',
  listo_entrega: 'Listo para entrega',
  entregado: 'Entregado',
};

function formatDateTime(s: string): string {
  return new Date(s).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' });
}

function formatMonedaPdf(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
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
  let y = MARGIN;

  if (logoUrl) {
    try {
      const dataUrl = await toDataUrl(logoUrl);
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', MARGIN, LOGO_TOP, LOGO_SIZE, LOGO_SIZE);
        y = LOGO_TOP + LOGO_SIZE + SPACE_AFTER_LOGO;
      } else {
        y = MARGIN + 8;
      }
    } catch {
      y = MARGIN + 8;
    }
  } else {
    y = MARGIN + 8;
  }

  doc.setDrawColor(...HEADER_LINE_COLOR);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y + 2, pageW - MARGIN, y + 2);
  y += 10;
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
  y += 14;

  // Información general del negocio (resumida)
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Datos del taller', MARGIN, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Dirección: ${DATOS_TALLER.direccion}`, MARGIN, y);
  y += 5;
  doc.text(`Ciudad: ${DATOS_TALLER.ciudadDosquebradas}`, MARGIN, y);
  y += 5;
  doc.text(`Teléfono: ${DATOS_TALLER.telefono}`, MARGIN, y);
  y += 5;
  doc.text(`Horario: ${DATOS_TALLER.horario.semana} | ${DATOS_TALLER.horario.sabado}`, MARGIN, y);
  y += 12;

  // Historial de la moto
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Historial de la moto', MARGIN, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Placa: ${data.moto.placa}`, MARGIN, y);
  y += 5;
  if (data.moto.propietario_nombre) {
    doc.text(`Propietario: ${data.moto.propietario_nombre}`, MARGIN, y);
    y += 5;
  }
  y += 5;

  if (data.ingresos.length === 0) {
    doc.text('Sin ingresos registrados.', MARGIN, y);
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Fecha ingreso', 'Estado', 'Descripción', 'Costo est.', 'Costo real']],
      body: data.ingresos.map((i) => [
        formatDateTime(i.fecha_ingreso),
        ESTADOS_LABEL[i.estado] ?? i.estado,
        (i.descripcion_custom || i.descripcion || '').slice(0, 40) + ((i.descripcion_custom || i.descripcion || '').length > 40 ? '…' : ''),
        i.costo_estimado != null ? formatMonedaPdf(i.costo_estimado) : '—',
        i.costo_real != null ? formatMonedaPdf(i.costo_real) : '—',
      ]),
      margin: { left: MARGIN },
      styles: { fontSize: 8 },
      headStyles: { fillColor: [45, 90, 74], textColor: 255 },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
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
      doc.internal.pageSize.getHeight() - 10,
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
  let y = MARGIN;

  if (logoUrl) {
    try {
      const dataUrl = await toDataUrl(logoUrl);
      if (dataUrl) {
        doc.addImage(dataUrl, 'JPEG', MARGIN, LOGO_TOP, LOGO_SIZE, LOGO_SIZE);
        y = LOGO_TOP + LOGO_SIZE + SPACE_AFTER_LOGO;
      } else {
        y = MARGIN + 8;
      }
    } catch {
      y = MARGIN + 8;
    }
  } else {
    y = MARGIN + 8;
  }

  doc.setDrawColor(...HEADER_LINE_COLOR);
  doc.setLineWidth(0.5);
  doc.line(MARGIN, y + 2, pageW - MARGIN, y + 2);
  y += 10;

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
  y += 14;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Datos del taller', MARGIN, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Dirección: ${DATOS_TALLER.direccion}`, MARGIN, y);
  y += 5;
  doc.text(`Teléfono: ${DATOS_TALLER.telefono}`, MARGIN, y);
  y += 10;

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Últimos ingresos', MARGIN, y);
  y += 7;

  if (items.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.text('No hay ingresos para mostrar.', MARGIN, y);
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Placa', 'Fecha', 'Estado', 'Descripción', 'Costo est.', 'Costo real']],
      body: items.map((i) => [
        i.moto?.placa ?? '—',
        formatDateTime(i.fecha_ingreso),
        ESTADOS_LABEL[i.estado] ?? i.estado,
        (i.descripcion_custom || i.descripcion || '').slice(0, 35) + ((i.descripcion_custom || i.descripcion || '').length > 35 ? '…' : ''),
        i.costo_estimado != null ? formatMonedaPdf(i.costo_estimado) : '—',
        i.costo_real != null ? formatMonedaPdf(i.costo_real) : '—',
      ]),
      margin: { left: MARGIN },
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
      doc.internal.pageSize.getHeight() - 10,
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
  let y = await drawHeader(doc, logoUrl, {
    titulo: 'FACTURA',
    subtitulo: DATOS_TALLER.nombre,
  });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(90, 90, 90);
  doc.text(`Fecha: ${fechaGeneracion()}`, pageW - MARGIN, y, { align: 'right' });
  y += 14;

  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Cliente / Moto', MARGIN, y);
  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Placa: ${moto.placa}`, MARGIN, y);
  y += 6;
  if (moto.propietario_nombre) {
    doc.text(`Propietario: ${moto.propietario_nombre}`, MARGIN, y);
    y += 6;
  }
  doc.text(`Fecha ingreso: ${formatDateTime(ingreso.fecha_ingreso)}`, MARGIN, y);
  y += 12;

  const subtotalRep = lineas.reduce((s, l) => s + l.cantidad * l.precio_unitario, 0);
  const manoObra = ingreso.mano_obra ?? 0;
  const total = subtotalRep + manoObra;

  if (lineas.length > 0) {
    autoTable(doc, {
      startY: y,
      head: [['Repuesto', 'Cant.', 'Precio unitario', 'Subtotal']],
      body: lineas.map((l) => [
        l.nombre.slice(0, 38) + (l.nombre.length > 38 ? '…' : ''),
        String(l.cantidad),
        formatMonedaPdf(l.precio_unitario),
        formatMonedaPdf(l.cantidad * l.precio_unitario),
      ]),
      margin: { left: MARGIN, right: MARGIN },
      tableWidth: pageW - 2 * MARGIN,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [45, 90, 74], textColor: 255 },
      columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' } },
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  }

  doc.setFont('helvetica', 'normal');
  if (lineas.length > 0) {
    doc.text(`Subtotal repuestos: ${formatMonedaPdf(subtotalRep)}`, MARGIN, y);
    y += 7;
  }
  if (manoObra > 0) {
    doc.text(`Mano de obra: ${formatMonedaPdf(manoObra)}`, MARGIN, y);
    y += 7;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`TOTAL: ${formatMonedaPdf(total)}`, MARGIN, y + 2);

  const footerY = doc.internal.pageSize.getHeight() - 18;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(128, 128, 128);
  doc.text(`${DATOS_TALLER.nombre} — ${fechaGeneracion()}`, pageW / 2, footerY, { align: 'center' });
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
  let y = await drawHeader(doc, logoUrl, {
    titulo: 'ORDEN DE TRABAJO',
    subtitulo: DATOS_TALLER.nombre,
  });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(90, 90, 90);
  doc.text(`Fecha: ${fechaGeneracion()}`, pageW - MARGIN, y, { align: 'right' });
  y += 14;

  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Datos del cliente y moto', MARGIN, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Placa: ${moto.placa}`, MARGIN, y);
  y += 6;
  if (moto.propietario_nombre) {
    doc.text(`Propietario: ${moto.propietario_nombre}`, MARGIN, y);
    y += 6;
  }
  if (moto.propietario_telefono) {
    doc.text(`Teléfono: ${moto.propietario_telefono}`, MARGIN, y);
    y += 6;
  }
  if (moto.marca || moto.modelo) {
    doc.text(`Moto: ${[moto.marca, moto.modelo].filter(Boolean).join(' ')}`, MARGIN, y);
    y += 6;
  }
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Trabajos a realizar', MARGIN, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  const desc = ingreso.descripcion_custom || ingreso.descripcion || 'Sin descripción detallada.';
  const lineasDesc = doc.splitTextToSize(desc, pageW - 2 * MARGIN);
  doc.text(lineasDesc, MARGIN, y);
  y += lineasDesc.length * 5 + 12;

  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text(
    `${DATOS_TALLER.nombre} — Orden de trabajo — ${fechaGeneracion()}`,
    pageW / 2,
    doc.internal.pageSize.getHeight() - 14,
    { align: 'center' }
  );
  doc.setTextColor(0, 0, 0);

  doc.save(`orden-trabajo-${moto.placa}-${ingreso.id.slice(0, 8)}.pdf`);
}
