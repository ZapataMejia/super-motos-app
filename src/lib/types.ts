export interface Moto {
  id: string;
  placa: string;
  propietario_nombre: string | null;
  propietario_cedula: string | null;
  propietario_telefono: string | null;
  propietario_email: string | null;
  numero_chasis: string | null;
  marca: string | null;
  modelo: string | null;
  color: string | null;
  kilometraje: number | null;
  created_at: string;
  updated_at: string;
}

export interface CategoriaServicio {
  id: string;
  nombre: string;
  es_custom: boolean;
  orden: number | null;
  created_at: string;
}

export type EstadoIngreso =
  | 'en_espera'
  | 'en_reparacion'
  | 'listo_entrega'
  | 'entregado';

export const ESTADOS_INGRESO: { value: EstadoIngreso; label: string }[] = [
  { value: 'en_espera', label: 'En espera' },
  { value: 'en_reparacion', label: 'En reparación' },
  { value: 'listo_entrega', label: 'Listo para entrega' },
  { value: 'entregado', label: 'Entregado' },
];

export interface Ingreso {
  id: string;
  moto_id: string;
  categoria_servicio_id: string | null;
  descripcion_custom: string | null;
  descripcion: string | null;
  costo_estimado: number | null;
  costo_real: number | null;
  mano_obra: number | null;
  estado: EstadoIngreso;
  kilometraje_ingreso: number | null;
  fecha_ingreso: string;
  fecha_entrega: string | null;
  created_at: string;
  updated_at: string;
}

export interface IngresoInsert {
  moto_id: string;
  categoria_servicio_id?: string | null;
  descripcion_custom?: string | null;
  descripcion?: string | null;
  costo_estimado?: number | null;
  costo_real?: number | null;
  mano_obra?: number | null;
  estado: EstadoIngreso;
  kilometraje_ingreso?: number | null;
  fecha_ingreso?: string;
}

export interface MotoInsert {
  placa: string;
  propietario_nombre?: string | null;
  propietario_cedula?: string | null;
  propietario_telefono?: string | null;
  propietario_email?: string | null;
  numero_chasis?: string | null;
  marca?: string | null;
  modelo?: string | null;
  color?: string | null;
  kilometraje?: number | null;
}

export interface Repuesto {
  id: string;
  codigo_barras: string | null;
  nombre: string;
  descripcion: string | null;
  precio_unitario: number;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface RepuestoInsert {
  codigo_barras?: string | null;
  nombre: string;
  descripcion?: string | null;
  precio_unitario?: number;
  stock?: number;
}

export interface IngresoRepuesto {
  id: string;
  ingreso_id: string;
  repuesto_id: string;
  cantidad: number;
  precio_unitario: number;
  created_at: string;
}

export interface IngresoRepuestoConRepuesto extends IngresoRepuesto {
  repuestos?: Repuesto | null;
  repuesto?: Repuesto | null;
}

/** Fila del registro de salidas de inventario (repuesto usado en una orden) */
export interface SalidaRepuesto {
  id: string;
  cantidad: number;
  precio_unitario: number;
  created_at: string;
  repuestos?: { nombre: string } | null;
  ingresos?: {
    descripcion: string | null;
    descripcion_custom: string | null;
    fecha_ingreso: string;
    motos?: { placa: string; propietario_nombre: string | null } | null;
  } | null;
}
