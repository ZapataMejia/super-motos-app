import { describe, it, expect } from 'vitest';
import { normalizarPlaca } from './placa';

describe('normalizarPlaca', () => {
  it('U1: convierte a mayúsculas', () => {
    expect(normalizarPlaca('ldv25g')).toBe('LDV25G');
  });

  it('U2: elimina espacios', () => {
    expect(normalizarPlaca(' LDV 25 G ')).toBe('LDV25G');
  });

  it('U3: vacío devuelve vacío', () => {
    expect(normalizarPlaca('')).toBe('');
  });

  it('U4: solo espacios devuelve vacío', () => {
    expect(normalizarPlaca('   ')).toBe('');
  });
});
