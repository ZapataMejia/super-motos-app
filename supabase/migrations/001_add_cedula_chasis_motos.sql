-- Migración: añadir cédula y chasis a motos (Fase 1 – Requisitos nuevos)
-- Ejecutar en SQL Editor de Supabase si ya tenías la tabla motos creada.

ALTER TABLE motos
  ADD COLUMN IF NOT EXISTS propietario_cedula text,
  ADD COLUMN IF NOT EXISTS numero_chasis text;

CREATE INDEX IF NOT EXISTS idx_motos_propietario_cedula ON motos (propietario_cedula);
CREATE INDEX IF NOT EXISTS idx_motos_numero_chasis ON motos (numero_chasis);
