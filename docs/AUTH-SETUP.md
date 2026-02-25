# Login y autenticación

La app usa **Supabase Auth** con correo y contraseña.

## Configuración en Supabase

1. En el panel de Supabase (supabase.com) → tu proyecto → **Authentication**.
2. En **Providers** deja **Email** activado (por defecto suele estarlo).
3. **Crear el primer usuario:**
   - Ve a **Authentication** → **Users** → **Add user** → **Create new user**.
   - Introduce el **email** (ej. `admin@tallermotos.com`) y una **contraseña**.
   - Ese correo y contraseña serán los que uses en la pantalla de login de la app.

No hace falta activar “Confirm email” si solo usas el sistema tú en el taller; si lo activas, el usuario debe confirmar el correo antes de poder entrar.

## En la app

- **URL de login:** `/login`.
- Si intentas entrar a cualquier otra ruta sin sesión, se redirige a `/login`.
- Tras iniciar sesión se redirige a la página principal (`/`) o a la URL que tenías (parámetro `returnTo`).
- **Cerrar sesión:** botón “Cerrar sesión” en la barra de navegación.

## RLS (opcional)

Con Auth activo puedes proteger los datos con **Row Level Security** en Supabase: en el SQL Editor puedes ejecutar políticas que limiten lectura/escritura a usuarios autenticados. El `schema.sql` actual no incluye RLS para que funcione también en desarrollo; si quieres activarlo, añade algo como:

```sql
ALTER TABLE motos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow_authenticated" ON motos FOR ALL USING (auth.role() = 'authenticated');
-- y lo mismo para ingresos, repuestos, etc.
```
