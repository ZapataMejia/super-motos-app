-- Migración: ingreso_repuestos, mano_obra en ingresos, propietario_email en motos (Fases 3, 4, 6)
-- Ejecutar en SQL Editor de Supabase si ya tenías el proyecto creado.

-- Mano de obra en ingresos
ALTER TABLE ingresos ADD COLUMN IF NOT EXISTS mano_obra numeric(10,2);

-- Email del propietario (para notificación)
ALTER TABLE motos ADD COLUMN IF NOT EXISTS propietario_email text;

-- Líneas de repuestos por ingreso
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
