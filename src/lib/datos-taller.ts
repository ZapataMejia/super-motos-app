/**
 * Datos del negocio para PDF y documentos.
 * SúperMotos de Occidente – Pereira.
 */
export const DATOS_TALLER = {
  nombre: 'SúperMotos de Occidente',
  nombreComercial: 'SúperMotos de Occidente',
  tipoNegocio: 'Taller mecánico de motocicletas',
  eslogan: 'Taller especializado en mantenimiento y reparación de motocicletas en Pereira.',
  ciudad: 'Pereira',
  departamento: 'Risaralda',
  direccion: 'Cra 16 #19-25 local 2',
  ciudadDosquebradas: 'Pereira / Dosquebradas',
  telefono: '+57 314 791 7658',
  horario: {
    semana: 'Lunes a viernes: 8:00 am – 6:00 pm',
    sabado: 'Sábados: 8:00 am – 2:30 pm',
  },
  estado: 'Activo',
  descripcion:
    'SúperMotos de Occidente es un taller especializado en mantenimiento preventivo y correctivo de motocicletas, ofreciendo servicio técnico, diagnóstico, reparación y venta de repuestos en la ciudad de Pereira.',
  servicios: [
    'Mantenimiento preventivo y correctivo',
    'Diagnóstico general',
    'Reparación de motor, frenos, suspensión, sistema eléctrico',
    'Cambio de aceite y ajustes generales',
    'Revisión de seguridad',
    'Venta de repuestos y accesorios',
  ],
} as const;

export function fechaGeneracion(): string {
  return new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
