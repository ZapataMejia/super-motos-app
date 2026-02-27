-- Tablas para Taller de motos (Supabase)
-- Ejecutar en SQL Editor del proyecto Supabase

-- Motos (vehículos)
CREATE TABLE IF NOT EXISTS motos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  placa text NOT NULL UNIQUE,
  propietario_nombre text,
  propietario_cedula text,
  propietario_telefono text,
  propietario_email text,
  numero_chasis text,
  marca text,
  modelo text,
  color text,
  kilometraje integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Si la tabla motos ya existía sin estas columnas, añadirlas
ALTER TABLE motos ADD COLUMN IF NOT EXISTS propietario_cedula text;
ALTER TABLE motos ADD COLUMN IF NOT EXISTS numero_chasis text;
ALTER TABLE motos ADD COLUMN IF NOT EXISTS propietario_email text;

CREATE INDEX IF NOT EXISTS idx_motos_placa ON motos (placa);
CREATE INDEX IF NOT EXISTS idx_motos_propietario_cedula ON motos (propietario_cedula);
CREATE INDEX IF NOT EXISTS idx_motos_numero_chasis ON motos (numero_chasis);

-- Categorías de servicio (predefinidas + custom)
CREATE TABLE IF NOT EXISTS categorias_servicio (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL UNIQUE,
  es_custom boolean NOT NULL DEFAULT false,
  orden integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Ingresos (cada visita al taller)
CREATE TABLE IF NOT EXISTS ingresos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  moto_id uuid NOT NULL REFERENCES motos(id) ON DELETE CASCADE,
  categoria_servicio_id uuid REFERENCES categorias_servicio(id) ON DELETE SET NULL,
  descripcion_custom text,
  descripcion text,
  costo_estimado numeric(10,2),
  costo_real numeric(10,2),
  mano_obra numeric(10,2),
  estado text NOT NULL CHECK (estado IN ('en_espera', 'en_reparacion', 'listo_entrega', 'entregado')),
  kilometraje_ingreso integer,
  fecha_ingreso timestamptz NOT NULL DEFAULT now(),
  fecha_entrega timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Si la tabla ingresos ya existía sin mano_obra, añadirla
ALTER TABLE ingresos ADD COLUMN IF NOT EXISTS mano_obra numeric(10,2);

CREATE INDEX IF NOT EXISTS idx_ingresos_moto_id ON ingresos (moto_id);
CREATE INDEX IF NOT EXISTS idx_ingresos_fecha_ingreso ON ingresos (fecha_ingreso);
CREATE INDEX IF NOT EXISTS idx_ingresos_estado ON ingresos (estado);

-- Repuestos (inventario)
CREATE TABLE IF NOT EXISTS repuestos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_barras text UNIQUE,
  nombre text NOT NULL,
  descripcion text,
  precio_unitario numeric(10,2) NOT NULL DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_repuestos_codigo_barras ON repuestos (codigo_barras);
CREATE INDEX IF NOT EXISTS idx_repuestos_nombre ON repuestos (nombre);

-- Líneas de repuestos por ingreso (descuenta stock al añadir, devuelve al quitar)
CREATE TABLE IF NOT EXISTS ingreso_repuestos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ingreso_id uuid NOT NULL REFERENCES ingresos(id) ON DELETE CASCADE,
  repuesto_id uuid NOT NULL REFERENCES repuestos(id) ON DELETE RESTRICT,
  cantidad integer NOT NULL CHECK (cantidad > 0),
  precio_unitario numeric(10,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(ingreso_id, repuesto_id)
);

CREATE INDEX IF NOT EXISTS idx_ingreso_repuestos_ingreso_id ON ingreso_repuestos (ingreso_id);
CREATE INDEX IF NOT EXISTS idx_ingreso_repuestos_repuesto_id ON ingreso_repuestos (repuesto_id);

-- Trigger para updated_at en motos
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS motos_updated_at ON motos;
CREATE TRIGGER motos_updated_at
  BEFORE UPDATE ON motos
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS ingresos_updated_at ON ingresos;
CREATE TRIGGER ingresos_updated_at
  BEFORE UPDATE ON ingresos
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS repuestos_updated_at ON repuestos;
CREATE TRIGGER repuestos_updated_at
  BEFORE UPDATE ON repuestos
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Seed: categorías predefinidas
INSERT INTO categorias_servicio (nombre, es_custom, orden) VALUES
  ('Cambio de aceite', false, 1),
  ('Problemas eléctricos', false, 2),
  ('Frenos', false, 3),
  ('Transmisión', false, 4),
  ('Suspensión', false, 5),
  ('Pintura', false, 6),
  ('General', false, 7)
ON CONFLICT (nombre) DO NOTHING;

-- RLS: desactivado por defecto para desarrollo. Cuando añadas Auth:
-- ALTER TABLE motos ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "allow_authenticated" ON motos FOR ALL USING (auth.role() = 'authenticated');
-- (y similar para categorias_servicio e ingresos)
