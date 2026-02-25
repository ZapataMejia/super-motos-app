import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BuscadorPlaca from './BuscadorPlaca';

describe('BuscadorPlaca', () => {
  it('C1: render inicial con input vacío, label de búsqueda y botón Buscar', () => {
    render(<BuscadorPlaca />);
    expect(screen.getByLabelText(/placa.*cédula.*chasis/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/placa.*cédula.*chasis/i)).toHaveValue('');
    expect(screen.getByRole('button', { name: /buscar/i })).toBeInTheDocument();
  });

  it('C2: permite escribir término de búsqueda (placa, cédula o chasis)', async () => {
    const user = userEvent.setup();
    render(<BuscadorPlaca />);
    const input = screen.getByLabelText(/placa.*cédula.*chasis/i);
    await user.type(input, 'ldv25g');
    expect(input).toHaveValue('ldv25g');
  });

  it('C3: submit con input vacío no llama onBuscar', async () => {
    const onBuscar = vi.fn();
    const user = userEvent.setup();
    render(<BuscadorPlaca onBuscar={onBuscar} />);
    const form = screen.getByRole('button', { name: /buscar/i }).closest('form');
    if (form) fireEvent.submit(form);
    expect(onBuscar).not.toHaveBeenCalled();
  });

  it('C4: submit con término llama onBuscar con valor sanitizado', async () => {
    const onBuscar = vi.fn();
    const user = userEvent.setup();
    render(<BuscadorPlaca onBuscar={onBuscar} />);
    await user.type(screen.getByLabelText(/placa.*cédula.*chasis/i), 'abc123');
    await user.click(screen.getByRole('button', { name: /buscar/i }));
    expect(onBuscar).toHaveBeenCalledTimes(1);
    expect(onBuscar).toHaveBeenCalledWith('abc123');
  });
});
