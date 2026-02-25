export interface Database {
  public: {
    Tables: {
      motos: {
        Row: {
          id: string;
          placa: string;
          propietario_nombre: string | null;
          propietario_telefono: string | null;
          marca: string | null;
          modelo: string | null;
          color: string | null;
          kilometraje: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          placa: string;
          propietario_nombre?: string | null;
          propietario_telefono?: string | null;
          marca?: string | null;
          modelo?: string | null;
          color?: string | null;
          kilometraje?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['motos']['Insert']>;
      };
      categorias_servicio: {
        Row: {
          id: string;
          nombre: string;
          es_custom: boolean;
          orden: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          nombre: string;
          es_custom?: boolean;
          orden?: number | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['categorias_servicio']['Insert']>;
      };
      ingresos: {
        Row: {
          id: string;
          moto_id: string;
          categoria_servicio_id: string | null;
          descripcion_custom: string | null;
          descripcion: string | null;
          costo_estimado: number | null;
          costo_real: number | null;
          estado: string;
          kilometraje_ingreso: number | null;
          fecha_ingreso: string;
          fecha_entrega: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          moto_id: string;
          categoria_servicio_id?: string | null;
          descripcion_custom?: string | null;
          descripcion?: string | null;
          costo_estimado?: number | null;
          costo_real?: number | null;
          estado: string;
          kilometraje_ingreso?: number | null;
          fecha_ingreso?: string;
          fecha_entrega?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['ingresos']['Insert']>;
      };
    };
  };
}
