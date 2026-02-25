/**
 * Normaliza una placa para búsqueda: mayúsculas y sin espacios.
 */
export function normalizarPlaca(placa: string): string {
  return placa.toUpperCase().replace(/\s/g, '').trim();
}
