# Configuración de Supabase

Pasos para tener la base de datos lista y conectar la app.

---

## 1. Crear proyecto

1. Entra en [supabase.com](https://supabase.com) e inicia sesión.
2. **New project**: elige organización, nombre (ej. `taller-motos`), contraseña de DB y región.
3. Espera a que termine el aprovisionamiento.

---

## 2. Ejecutar el esquema SQL

1. En el proyecto, abre **SQL Editor**.
2. Crea una nueva query y pega el contenido de **`supabase/schema.sql`** (desde la raíz de este repo).
3. Ejecuta la query. Debe crear las tablas `motos`, `categorias_servicio`, `ingresos` e insertar las categorías predefinidas.

---

## 3. Variables de entorno

1. En Supabase: **Project Settings** → **API**.
2. Copia:
   - **Project URL** → `PUBLIC_SUPABASE_URL`
   - **anon public** (key) → `PUBLIC_SUPABASE_ANON_KEY`
3. En la raíz del proyecto crea un archivo **`.env`** (no se sube a git) con:

```env
PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

4. Para Netlify: en **Site settings** → **Environment variables** añade las mismas dos variables.

---

## 4. Probar la app

- `npm run dev`: en **Buscar placa** escribe una placa y pulsa Buscar.
- Si la placa no existe, se mostrará el formulario para registrar la moto y luego dar ingreso.
- Si existe, se mostrarán los datos y la opción **Dar ingreso**.

---

## RLS (más adelante)

Cuando añadas **Auth** (login), conviene activar Row Level Security en las tablas y políticas para que solo usuarios autenticados lean/escriban. En el propio `schema.sql` hay comentarios al final con un ejemplo.
