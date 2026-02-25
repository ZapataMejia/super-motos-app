# Despliegue en Netlify y base de datos

Guía para publicar la app en Netlify y que la base de datos (Supabase) funcione en producción.

---

## 1. Carpeta que publica Netlify: `dist`

Netlify no publica una carpeta que tú crees a mano. La carpeta que se sube es **`dist`**, generada al ejecutar:

```bash
npm run build
```

El archivo **`netlify.toml`** en la raíz ya está configurado:

- **Build command:** `npm run build`
- **Publish directory:** `dist`

Si conectas el repo a Netlify, Netlify ejecutará el build y publicará `dist` automáticamente.

---

## 2. Cómo desplegar

### Opción A: Conectar el repositorio (recomendado)

1. En [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
2. Conecta GitHub/GitLab/Bitbucket y elige el repo **super-motos-app**.
3. Netlify detectará `netlify.toml` y usará:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Configura las variables de entorno (paso 3) y haz **Deploy**.

En cada push a la rama que elijas, Netlify volverá a hacer build y a publicar.

### Opción B: Deploy manual (drag and drop)

1. En la raíz del proyecto ejecuta: `npm run build`.
2. Se genera/actualiza la carpeta **`dist`**.
3. En Netlify → tu sitio → **Deploys** → **Drag and drop your site output folder**.
4. Arrastra la carpeta **`dist`** (o su contenido, según lo que indique Netlify).
5. Configura las variables de entorno (paso 3) para que la base de datos funcione.

---

## 3. Variables de entorno para la base de datos

Para que la app en Netlify use Supabase, no hace falta “mover” archivos. Hay que **configurar las mismas variables que en local** en el panel de Netlify.

### Qué configurar en Netlify

1. En Netlify: **Site configuration** (o **Site settings**) → **Environment variables**.
2. Añade estas dos variables (mismos nombres y valores que en tu `.env` local):

| Nombre                     | Valor                                                                 |
|----------------------------|-----------------------------------------------------------------------|
| `PUBLIC_SUPABASE_URL`      | `https://tu-proyecto.supabase.co` (URL de tu proyecto en Supabase)   |
| `PUBLIC_SUPABASE_ANON_KEY` | La clave **anon public** de tu proyecto (Supabase → Project Settings → API) |

3. Guarda y **trigger a new deploy** (o haz un nuevo push) para que el build use estas variables.

### Dónde sacar los valores

- En [supabase.com](https://supabase.com) → tu proyecto → **Project Settings** → **API**:
  - **Project URL** → `PUBLIC_SUPABASE_URL`
  - **anon public** → `PUBLIC_SUPABASE_ANON_KEY`

### En local

- Copia **`.env.example`** a **`.env`** en la raíz del proyecto.
- Rellena `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY` con los mismos valores.
- El archivo `.env` no se sube a git (está en `.gitignore`).

---

## 4. Base de datos en Supabase (solo la primera vez)

Para que la app funcione con datos reales:

1. Crea un proyecto en [supabase.com](https://supabase.com) si aún no lo tienes.
2. En el proyecto → **SQL Editor**: ejecuta el contenido del archivo **`supabase/schema.sql`** del repo. Así se crean las tablas (`motos`, `categorias_servicio`, `ingresos`) y los datos iniciales.
3. Configura las variables en Netlify (y en `.env` local) como en el apartado anterior.

Más detalle en **`docs/SUPABASE-SETUP.md`**.

---

## Resumen

| Qué quieres hacer              | Dónde / qué hacer |
|--------------------------------|-------------------|
| Carpeta para subir a Netlify   | Es **`dist`**. Generarla con `npm run build`. |
| Deploy automático              | Conectar el repo en Netlify; ya usa `netlify.toml`. |
| Que funcione la base de datos  | En Netlify → Environment variables: `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY`. No hay que mover archivos de DB. |
| Tener la DB creada             | Ejecutar **`supabase/schema.sql`** en el SQL Editor de Supabase. |
