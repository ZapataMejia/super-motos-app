-- Migración: tabla repuestos (Fase 2 – Inventario)
-- Ejecutar en SQL Editor de Supabase si ya tenías el proyecto creado.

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

DROP TRIGGER IF EXISTS repuestos_updated_at ON repuestos;
CREATE TRIGGER repuestos_updated_at
  BEFORE UPDATE ON repuestos
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
